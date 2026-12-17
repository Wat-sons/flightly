from __future__ import annotations

import tempfile
import unittest
from pathlib import Path

from collector.store import append_history, load_jsonl


class StoreTests(unittest.TestCase):
    def test_append_history_deduplicates_observation_ids(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "history.jsonl"
            record = {
                "observationId": "obs-1",
                "capturedAt": "2026-12-01T00:00:00Z",
                "routeId": "a",
                "lowestPrice": 100,
            }
            self.assertEqual(append_history(path, [record]), 1)
            self.assertEqual(append_history(path, [record]), 0)
            self.assertEqual(append_history(path, [{**record, "observationId": "obs-2"}]), 1)
            records = load_jsonl(path)
            self.assertEqual(len(records), 2)

    def test_append_history_adds_missing_newline(self) -> None:
        with tempfile.TemporaryDirectory() as directory:
            path = Path(directory) / "history.jsonl"
            path.write_text('{"observationId":"old"}', encoding="utf-8")
            append_history(path, [{"observationId": "new"}])
            self.assertEqual(len(load_jsonl(path)), 2)


if __name__ == "__main__":
    unittest.main()

