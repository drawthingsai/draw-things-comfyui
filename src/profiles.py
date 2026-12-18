"""Installation-local Draw Things profiles. Only public projections leave the backend."""

import ipaddress
import json
import os
import re
import tempfile
import threading
from contextlib import contextmanager
from dataclasses import dataclass
from pathlib import Path
from uuid import UUID, uuid4

import folder_paths  # pyright: ignore[reportMissingModuleSource]


class ProfileError(Exception):
    def __init__(self, code: str, message: str, status: int = 400):
        super().__init__(message)
        self.code = code
        self.status = status


def invalid(message: str = "Invalid server profile configuration."):
    return ProfileError("invalid_configuration", message)


def validate_user(user):
    if not isinstance(user, str) or not user.strip() or user.startswith("__"):
        raise ProfileError(
            "invalid_user", "Unable to determine the submitting user.", 403
        )
    return user


def validate_id(value):
    if isinstance(value, str):
        try:
            uid = UUID(value)
            if uid.version == 4 and str(uid) == value:
                return value
        except ValueError:
            pass
    raise invalid("Select a valid Draw Things server profile.")


def _host(value):
    if not isinstance(value, str) or not value or len(value) > 255:
        raise invalid("Expected a hostname or IP address.")
    if ":" in value:
        address = (
            value[1:-1] if value.startswith("[") and value.endswith("]") else value
        )
        if re.fullmatch(r"[0-9a-fA-F:.]+(?:%[a-zA-Z0-9_.-]+)?", address):
            try:
                ipaddress.IPv6Address(address)
                return f"[{address}]"
            except ValueError:
                pass
    else:
        try:
            host = value.encode("idna").decode("ascii")
        except UnicodeError:
            raise invalid("Invalid hostname.") from None
        if re.fullmatch(r"[0-9]+(?:\.[0-9]+){3}", host):
            try:
                ipaddress.IPv4Address(host)
            except ValueError:
                raise invalid("Invalid IPv4 address.") from None
        if len(host.removesuffix(".")) <= 253 and all(
            re.fullmatch(r"[a-zA-Z0-9_](?:[a-zA-Z0-9_-]*[a-zA-Z0-9_])?", label)
            for label in host.removesuffix(".").split(".")
        ):
            return host
    raise invalid("Expected a hostname or IP address without a scheme or port.")


@dataclass(frozen=True, repr=False)
class Connection:
    server: str
    port: int
    use_tls: bool

    @property
    def target(self):
        # Explicit DNS resolution keeps hostnames like "unix" from selecting
        # an alternative gRPC transport.
        return f"dns:///{self.server}:{self.port}"


_ENDPOINT = {"server", "port", "use_tls"}
_EDITABLE = _ENDPOINT | {"name", "global"}


def _connection(values):
    port = values.get("port")
    tls = values.get("use_tls")
    if type(port) is not int or not 1 <= port <= 65535:
        raise invalid("Port must be an integer from 1 to 65535.")
    if type(tls) is not bool:
        raise invalid("use_tls must be a boolean.")
    return Connection(_host(values.get("server")), port, tls)


def _validate_record(record):
    if not isinstance(record, dict) or record.keys() - {"revision"} != _EDITABLE | {
        "owner"
    }:
        raise invalid()
    if "revision" in record:
        validate_id(record["revision"])
    validate_user(record["owner"])
    name = record["name"]
    if (
        not isinstance(name, str)
        or not name.strip()
        or len(name) > 128
        or not name.isprintable()
    ):
        raise invalid("Provide a profile name of 1 to 128 printable characters.")
    if type(record["global"]) is not bool:
        raise invalid("global must be a boolean.")
    _connection(record)


def _public(user, uid, record):
    return {
        "id": uid,
        "revision": record.get("revision", uid),
        "name": record["name"],
        "server": record["server"],
        "port": record["port"],
        "use_tls": record["use_tls"],
        "global": record["global"],
        "owned": record["owner"] == user,
    }


def _visible(record, user):
    return record is not None and (record["global"] or record["owner"] == user)


def _lookup(data, user, uid, *, edit=False):
    record = data["profiles"].get(validate_id(uid))
    if not _visible(record, user):
        raise ProfileError("profile_unavailable", "Server profile unavailable.", 404)
    if edit and record["owner"] != user:
        raise ProfileError(
            "forbidden", "Only the profile owner can make this change.", 403
        )
    return record


def _validate_data(data):
    if not isinstance(data, dict) or data.keys() != {"version", "profiles", "defaults"}:
        raise invalid()
    if type(data["version"]) is not int or data["version"] != 1:
        raise invalid()
    if not isinstance(data["profiles"], dict) or not isinstance(data["defaults"], dict):
        raise invalid()
    for uid, record in data["profiles"].items():
        validate_id(uid)
        # Older version 1 files may still contain credentials. Strip them
        # only on disk reads so API writes continue to reject unknown fields.
        if isinstance(record, dict):
            record.pop("shared_secret", None)
            record.pop("has_shared_secret", None)
        _validate_record(record)
    for user, uid in data["defaults"].items():
        validate_user(user)
        validate_id(uid)


# HTTP and execution threads (including multiple service instances) share one lock.
_lock = threading.Lock()


class ProfileStore:
    def __init__(self, directory: Path):
        self.path = directory / "profiles.json"

    def _read(self):
        try:
            with self.path.open(encoding="utf-8") as stream:
                data = json.load(stream)
            _validate_data(data)
            return data
        except FileNotFoundError:
            return {"version": 1, "profiles": {}, "defaults": {}}
        except (ProfileError, ValueError, RecursionError):
            raise ProfileError(
                "storage_error", "Invalid or unsupported server profile file.", 500
            ) from None

    def _write(self, data):
        directory = self.path.parent
        directory.mkdir(mode=0o700, parents=True, exist_ok=True)
        stream = tempfile.NamedTemporaryFile(mode="w", dir=directory, delete=False)
        try:
            with stream:
                json.dump(data, stream, allow_nan=False)
                stream.flush()
                os.fsync(stream.fileno())
            os.replace(stream.name, self.path)
        finally:
            Path(stream.name).unlink(missing_ok=True)

    @contextmanager
    def _access(self, user, *, write=False):
        validate_user(user)
        with _lock:
            try:
                data = self._read()
                yield data
                if write:
                    data["defaults"] = {
                        key: uid
                        for key, uid in data["defaults"].items()
                        if _visible(data["profiles"].get(uid), key)
                    }
                    self._write(data)
            except OSError:
                raise ProfileError(
                    "storage_error", "Cannot access the server profile file.", 500
                ) from None

    def list(self, user):
        with self._access(user) as data:
            profiles = data["profiles"]
            default = data["defaults"].get(user)
            return {
                "profiles": [
                    _public(user, uid, p)
                    for uid, p in profiles.items()
                    if _visible(p, user)
                ],
                "default_profile": default
                if _visible(profiles.get(default), user)
                else None,
            }

    def revision(self, user, uid) -> str:
        with self._access(user) as data:
            return _lookup(data, user, uid).get("revision", uid)

    def resolve(self, user, uid) -> Connection:
        with self._access(user) as data:
            return _connection(_lookup(data, user, uid))

    def for_test(self, user, values) -> Connection:
        if values.keys() - (_ENDPOINT | {"profile_id"}):
            raise invalid()
        if "profile_id" not in values:
            validate_user(user)
            return _connection(values)
        with self._access(user) as data:
            saved = _lookup(data, user, values["profile_id"])
            return _connection(saved | values)

    def create(self, user, values):
        with self._access(user, write=True) as data:
            if values.keys() - _EDITABLE:
                raise invalid()
            record = {"owner": user, "global": False, **values}
            _validate_record(record)
            uid = str(uuid4())
            data["profiles"][uid] = record
            return _public(user, uid, record)

    def update(self, user, uid, values):
        with self._access(user, write=True) as data:
            record = _lookup(data, user, uid, edit=True)
            if not values or values.keys() - _EDITABLE:
                raise invalid()
            if _connection(record | values) != _connection(record):
                record["revision"] = str(uuid4())
            record.update(values)
            _validate_record(record)
            return _public(user, uid, record)

    def delete(self, user, uid):
        with self._access(user, write=True) as data:
            _lookup(data, user, uid, edit=True)
            del data["profiles"][uid]

    def set_default(self, user, uid):
        with self._access(user, write=True) as data:
            if uid is None:
                data["defaults"].pop(user, None)
            else:
                _lookup(data, user, uid)
                data["defaults"][user] = uid


profiles = ProfileStore(Path(folder_paths.get_system_user_directory("draw_things")))
