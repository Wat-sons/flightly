from __future__ import annotations

import json
import os
from pathlib import Path
from typing import Any, Iterable


def load_json(path: Path, default: Any) -> Any:
    try:
        return json.loads(path.read_text(encoding="utf-8"))
    except FileNotFoundError:
        return default
    except json.JSONDecodeError as exc:
        raise ValueError(
            f"{path}: invalid JSON at line {exc.lineno}, column {exc.colno}"
        ) from exc


def load_jsonl(path: Path) -> list[dict[str, Any]]:
    records: list[dict[str, Any]] = []
    try:
        lines = path.read_text(encoding="utf-8").splitlines()
    except FileNotFoundError:
        return records
    for line_number, line in enumerate(lines, start=1):
        if not line.strip():
            continue
        try:
            value = json.loads(line)
        except json.JSONDecodeError as exc:
            raise ValueError(
                f"{path}:{line_number}: invalid JSON at column {exc.colno}"
            ) from exc
        if not isinstance(value, dict):
            raise ValueError(f"{path}:{line_number}: expected a JSON object")
        records.append(value)
    return records


def write_text_if_changed(path: Path, text: str) -> bool:
    """Atomically write text only when the file's content would change."""
    try:
        if path.read_text(encoding="utf-8") == text:
            return False
    except FileNotFoundError:
        pass
    path.parent.mkdir(parents=True, exist_ok=True)
    temporary = path.with_name(f".{path.name}.tmp")
    temporary.write_text(text, encoding="utf-8", newline="\n")
    os.replace(temporary, path)
    return True


def write_json_if_changed(path: Path, value: Any) -> bool:
    text = json.dumps(value, ensure_ascii=False, indent=2) + "\n"
    return write_text_if_changed(path, text)


def append_history(path: Path, records: Iterable[dict[str, Any]]) -> int:
    """Append observations, ignoring any observationId already on disk."""
    existing = load_jsonl(path)
    known_ids = {
        record.get("observationId")
        for record in existing
        if isinstance(record.get("observationId"), str)
    }
    new_records = []
    for record in records:
        observation_id = record.get("observationId")
        if not isinstance(observation_id, str):
            raise ValueError("history record is missing observationId")
        if observation_id in known_ids:
            continue
        known_ids.add(observation_id)
        new_records.append(record)
    if not new_records:
        return 0

    path.parent.mkdir(parents=True, exist_ok=True)
    prefix = ""
    if path.exists() and path.stat().st_size > 0:
        current = path.read_text(encoding="utf-8")
        if not current.endswith("\n"):
            prefix = "\n"
    with path.open("a", encoding="utf-8", newline="\n") as handle:
        if prefix:
            handle.write(prefix)
        for record in new_records:
            handle.write(json.dumps(record, ensure_ascii=False, separators=(",", ":")))
            handle.write("\n")
    return len(new_records)

