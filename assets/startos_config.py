"""Privileged StartOS-only configuration operations (not an HTTP endpoint)."""
import os
import secrets
import sys

from backend import config, ui_password

PENDING = "startos_ui_password_pending"


def seed_backend():
    def mutate(raw, existed):
        if existed:
            return False
        raw["address_privacy"] = dict(config.NEW_ADDRESS_PRIVACY)
        raw["lightning_backend"] = {
            "lifecycle_version": 1,
            "active": None,
            "lnd": {"enabled": False, "removed": True, "access_requested": False},
        }
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)


def ensure_locked_password():
    """Return True when the operator still needs to create a password."""
    pending = False

    def mutate(raw, existed):
        nonlocal pending
        encoded = raw.get("ui_password_hash")
        if encoded is not None and not isinstance(encoded, str):
            raise ValueError("Invalid UI credential")
        if encoded and encoded.strip():
            pending = raw.get(PENDING) is True
            return False
        if not existed:
            raw["address_privacy"] = dict(config.NEW_ADDRESS_PRIVACY)
        # The generated credential is deliberately never disclosed or stored.
        raw["ui_password_hash"] = ui_password.create_ui_password_hash(
            secrets.token_urlsafe(32)
        )
        raw[PENDING] = True
        pending = True
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)
    return pending


def reset_password(password):
    if not password or len(password) != 32 or not password.isascii() or not password.isalnum():
        raise ValueError("Invalid generated credential")

    def mutate(raw, existed):
        # Serialize external KDF calls under the same lock as the app's writes.
        # The action does not start the app or invoke an HTTP endpoint.
        raw["ui_password_hash"] = ui_password.create_ui_password_hash(password)
        raw.pop(PENDING, None)
        return True

    config.update_raw_config(config.CONFIG_PATH, mutate)


def main():
    try:
        # Never pass credentials as command arguments or print them.
        if len(sys.argv) != 2:
            raise ValueError("Invalid command")
        command = sys.argv[1]
        if command == "seed":
            seed_backend()
        elif command == "ensure":
            # Only a nonsecret status is returned to the SDK.
            print("pending" if ensure_locked_password() else "existing")
        elif command == "reset":
            reset_password(os.environ.pop("BOLT12_PAY_STARTOS_RESET_PASSWORD", ""))
        else:
            raise ValueError("Invalid command")
        return 0
    except Exception:
        # Do not expose JSON contents, credentials, or tracebacks to action logs.
        print("BOLT12 Pay configuration operation failed. Retry or check configuration.", file=sys.stderr)
        return 1


if __name__ == "__main__":
    sys.exit(main())
