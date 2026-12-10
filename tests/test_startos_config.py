"""Run against the v0.4.3 application backend, not a mock of its lock."""
import json
import os
from pathlib import Path
import stat
import subprocess
import sys
import tempfile
import unittest
from unittest.mock import patch

from backend import config, ui_password
import startos_config as writer

PASSWORD = "aB" * 16


class ConfigWriterTests(unittest.TestCase):
    def setUp(self):
        directory = self.enterContext(tempfile.TemporaryDirectory())
        self.path = Path(directory) / "config.json"
        self.enterContext(patch.object(config, "CONFIG_PATH", str(self.path)))

    def raw(self):
        return json.loads(self.path.read_text())

    def seed(self, value):
        self.path.write_text(json.dumps(value))

    def command(self, operation):
        env = dict(os.environ, APP_CONFIG_PATH=str(self.path))
        return [sys.executable, *([] if not sys.flags.no_site else ["-S"]), writer.__file__, operation], env

    def cli(self, operation, password=None):
        cmd, env = self.command(operation)
        return subprocess.run(cmd, input=password, env=env, capture_output=True, text=True, timeout=10)

    def test_missing_config_seeds_backend_and_locks_ui(self):
        writer.ensure_locked_password()
        raw = self.raw()
        self.assertIs(raw["lightning_backend"]["lnd"]["access_requested"], False)
        self.assertTrue(raw["address_privacy"]["show_standard_receiving_qr"])
        self.assertFalse(raw["address_privacy"]["public_listing"])
        self.assertFalse(raw["address_privacy"]["lnurl_wildcard"])
        self.assertTrue(raw[writer.PENDING])
        self.assertTrue(ui_password.is_argon_hash(raw["ui_password_hash"]))

    def test_password_initialization_preserves_existing_privacy(self):
        self.seed({"address_privacy": {"show_standard_receiving_qr": False}})
        writer.ensure_locked_password()
        self.assertFalse(self.raw()["address_privacy"]["show_standard_receiving_qr"])
        self.assertTrue(self.raw()[writer.PENDING])

    def test_bootstrap_is_idempotent_and_pending_survives_restore(self):
        writer.ensure_locked_password()
        first = self.raw()
        self.path.unlink()
        self.seed(first)
        writer.ensure_locked_password()
        self.assertTrue(self.raw()[writer.PENDING])
        self.assertEqual(self.raw(), first)

    def test_existing_legacy_and_argon_hashes_unchanged(self):
        for encoded in (config.hash_ui_password(PASSWORD), ui_password.create_ui_password_hash(PASSWORD)):
            self.seed({"ui_password_hash": encoded, "custom": {"keep": True}})
            before = self.path.read_bytes()
            writer.ensure_locked_password()
            self.assertEqual(self.path.read_bytes(), before)

    def test_legacy_pending_migration_preserves_hash_and_never_marks_a_reset(self):
        legacy = config.hash_ui_password("legacy-placeholder")
        self.seed({"ui_password_hash": legacy, "custom": {"keep": True}})
        result = self.cli("mark-legacy-pending")
        self.assertEqual(result.returncode, 0, result.stderr)
        writer.ensure_locked_password()
        self.assertEqual(self.raw(), {
            "ui_password_hash": legacy, "custom": {"keep": True}, writer.PENDING: True,
        })
        writer.reset_password(PASSWORD)
        before = self.path.read_bytes()
        writer.mark_legacy_pending()
        self.assertEqual(self.path.read_bytes(), before)
        self.assertNotIn(writer.PENDING, self.raw())

    def test_reset_preserves_raw_config_and_rotates_binding(self):
        original = {"ui_password_hash": config.hash_ui_password("old"), "custom": {"keep": True},
                    "lightning_backend": {"lnd": {"revision": "123"}}, writer.PENDING: True}
        self.seed(original)
        writer.reset_password(PASSWORD)
        first = self.raw()
        self.assertTrue(ui_password.verify_ui_password(PASSWORD, first["ui_password_hash"]))
        self.assertFalse(ui_password.verify_ui_password("old", first["ui_password_hash"]))
        self.assertEqual(first["custom"], original["custom"])
        self.assertEqual(first["lightning_backend"], original["lightning_backend"])
        self.assertNotIn(writer.PENDING, first)
        writer.reset_password(PASSWORD)
        self.assertNotEqual(first["ui_password_hash"], self.raw()["ui_password_hash"])
        self.assertEqual(stat.S_IMODE(self.path.stat().st_mode), 0o600)
        self.assertNotIn(PASSWORD, self.path.read_text())

    def test_external_reset_and_application_writer_share_lock(self):
        self.seed({"ui_password_hash": config.hash_ui_password("old"), "custom": 0})
        cmd, env = self.command("reset")
        with config.config_write_transaction():
            process = subprocess.Popen(cmd, env=env, stdin=subprocess.PIPE,
                                       stdout=subprocess.PIPE, stderr=subprocess.PIPE, text=True)
            # If the helper ignores the lock, it can finish before the app writer.
            try:
                with self.assertRaises(subprocess.TimeoutExpired):
                    process.communicate(PASSWORD, timeout=0.5)
                current = self.raw()
                current["custom"] = {"concurrent": True}
                config._atomic_write_config(self.path, current)
            except BaseException:
                process.kill()
                process.communicate()
                raise
        stdout, stderr = process.communicate(timeout=10)
        self.assertEqual(process.returncode, 0, stderr)
        self.assertEqual(stdout, "")
        self.assertEqual(self.raw()["custom"], {"concurrent": True})
        self.assertTrue(ui_password.verify_ui_password(PASSWORD, self.raw()["ui_password_hash"]))

    def test_busy_lock_fails_without_writing(self):
        self.seed({"ui_password_hash": config.hash_ui_password("old")})
        before = self.path.read_bytes()
        with config.config_write_transaction():
            result = self.cli("reset", PASSWORD)
            self.assertNotEqual(result.returncode, 0)
            self.assertEqual(self.path.read_bytes(), before)
        self.assertNotIn(PASSWORD, result.stdout + result.stderr)

    def test_stale_migration_cannot_overwrite_reset(self):
        legacy = config.hash_ui_password("old")
        self.seed({"ui_password_hash": legacy, "custom": "keep"})
        candidate = ui_password.create_ui_password_hash("old")
        result = self.cli("reset", PASSWORD)
        self.assertEqual(result.returncode, 0, result.stderr)
        before = self.path.read_bytes()
        self.assertFalse(config.migrate_ui_password_hash(legacy, candidate))
        self.assertEqual(self.path.read_bytes(), before)

    def test_bad_json_and_invalid_password_fail_closed(self):
        self.path.write_text('{"secret":"not-for-logs",')
        before = self.path.read_bytes()
        result = self.cli("reset", PASSWORD)
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(before, self.path.read_bytes())
        self.assertNotIn("not-for-logs", result.stdout + result.stderr)
        self.assertNotIn(PASSWORD, result.stdout + result.stderr)
        self.seed({"custom": "keep"})
        before = self.path.read_bytes()
        result = self.cli("reset", "too-short")
        self.assertNotEqual(result.returncode, 0)
        self.assertEqual(before, self.path.read_bytes())

    def test_pre_replace_failure_preserves_previous_configuration(self):
        self.seed({"ui_password_hash": config.hash_ui_password("old"), "custom": "keep"})
        before = self.path.read_bytes()
        with patch.object(config.os, "replace", side_effect=OSError("synthetic")):
            with self.assertRaises(OSError):
                writer.reset_password(PASSWORD)
        self.assertEqual(self.path.read_bytes(), before)
        self.assertEqual(list(self.path.parent.glob(".config-*")), [])

    def test_cli_secret_free_output(self):
        result = self.cli("ensure")
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "", ""))
        result = self.cli("reset", PASSWORD)
        self.assertEqual((result.returncode, result.stdout, result.stderr), (0, "", ""))
        writer.ensure_locked_password()
        self.assertNotIn(writer.PENDING, self.raw())


if __name__ == "__main__":
    unittest.main()
