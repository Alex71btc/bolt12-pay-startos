"""Privileged StartOS-only configuration operations (not an HTTP endpoint)."""
from pathlib import Path
import secrets
import sys

from backend import config, ui_password

# A locked bootstrap credential remains pending across backup and restore.
PENDING = "startos_ui_password_pending"


def ensure_locked_password():
    defaults = Path(config.__file__).parent.parent / "defaults/config.default.json"
    config.initialize_backend_lifecycle(defaults)

    def mutate(raw, _):
        encoded = raw.get("ui_password_hash")
        if encoded is not None and not isinstance(encoded, str):
            raise ValueError("Invalid UI credential")
        if encoded and encoded.strip():
            return False
        # The generated credential is deliberately never disclosed or stored.
        raw["ui_password_hash"] = ui_password.create_ui_password_hash(
            secrets.token_urlsafe(32)
        )
        raw[PENDING] = True
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)


def mark_legacy_pending():
    def mutate(raw, _):
        encoded = raw.get("ui_password_hash")
        if not isinstance(encoded, str) or not ui_password.is_legacy_hash(encoded):
            return False
        if raw.get(PENDING) is True:
            return False
        raw[PENDING] = True
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)


def reset_password(password):
    if len(password) != 32 or not password.isascii() or not password.isalnum():
        raise ValueError("Invalid generated credential")

    def mutate(raw, _):
        # Serialize external KDF calls under the same lock as the app's writes.
        raw["ui_password_hash"] = ui_password.create_ui_password_hash(password)
        raw.pop(PENDING, None)
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)


def main():
    try:
        command, = sys.argv[1:]
        if command == "ensure":
            ensure_locked_password()
        elif command == "mark-legacy-pending":
            mark_legacy_pending()
        elif command == "reset":
            reset_password(sys.stdin.read())
        else:
            raise ValueError("Invalid command")
        return 0
    except Exception:
        # Do not expose JSON contents, credentials, or tracebacks to action logs.
        print("BOLT12 Pay configuration operation failed. Retry or check configuration.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
