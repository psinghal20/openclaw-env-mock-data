#!/usr/bin/env python3
"""Generate static JSON data from openclaw skills directory."""

import csv
import json
import os
from pathlib import Path

SKILLS_SRC = os.path.expanduser("~/scaleapi/server/docker/openclaw/skills")
MOCK_DATA = os.path.join(os.path.dirname(__file__), "..", "public", "data", "mock-data")
SKILLS_OUT = os.path.join(os.path.dirname(__file__), "..", "public", "skills")

# Mapping from skill directory name to mock-data directory name
SKILL_DATA_MAP = {
    "amazon": "amazon-shop",
    "amazon-fresh": "amazon-fresh-shop",
    "freshdirect": "fresh-direct-shop",
    "instacart": "grocery-shop",
    "walmart": "walmart",
    "ticketmaster": "ticketmaster",
    "strava": "strava",
    "zillow": "zillow",
    "target-store": "target",
}


def count_csv_rows(csv_path: Path) -> int:
    try:
        with open(csv_path, "r", newline="", encoding="utf-8") as f:
            return sum(1 for _ in f) - 1  # subtract header
    except Exception:
        return 0


def generate():
    skills_dir = Path(SKILLS_SRC)
    mock_data_dir = Path(MOCK_DATA)
    out_dir = Path(SKILLS_OUT)
    out_dir.mkdir(parents=True, exist_ok=True)

    index = []

    for skill_path in sorted(skills_dir.iterdir()):
        if not skill_path.is_dir():
            continue

        meta_file = skill_path / "_meta.json"
        if not meta_file.exists():
            continue

        meta = json.loads(meta_file.read_text())
        slug = meta["slug"]
        dir_name = skill_path.name

        # Collect all files (excluding _meta.json and references dir)
        files = []
        for f in sorted(skill_path.iterdir()):
            if f.name == "_meta.json" or f.name == "references" or f.is_dir():
                continue
            try:
                content = f.read_text()
                files.append({
                    "name": f.name,
                    "extension": f.suffix,
                    "content": content,
                })
            except (UnicodeDecodeError, PermissionError):
                files.append({
                    "name": f.name,
                    "extension": f.suffix,
                    "content": "(binary file)",
                })

        # Collect references
        references = []
        refs_dir = skill_path / "references"
        if refs_dir.exists() and refs_dir.is_dir():
            for ref in sorted(refs_dir.iterdir()):
                if ref.is_file():
                    try:
                        content = ref.read_text()
                        references.append({
                            "name": ref.name,
                            "extension": ref.suffix,
                            "content": content,
                        })
                    except (UnicodeDecodeError, PermissionError):
                        pass

        # Count mock data rows for index stats
        data_dir_name = SKILL_DATA_MAP.get(dir_name)
        catalog_file_count = 0
        catalog_row_count = 0
        if data_dir_name:
            data_dir = mock_data_dir / data_dir_name
            if data_dir.exists():
                for csv_file in data_dir.glob("*.csv"):
                    rows = count_csv_rows(csv_file)
                    if rows > 0:
                        catalog_file_count += 1
                        catalog_row_count += rows

        # Write individual skill JSON (no catalog data - read from CSV at build time)
        skill_data = {
            "slug": slug,
            "displayName": meta["displayName"],
            "description": meta["description"],
            "version": meta.get("latest", {}).get("version", ""),
            "owner": meta.get("owner", ""),
            "files": files,
            "references": references,
        }

        skill_out = out_dir / f"{slug}.json"
        skill_out.write_text(json.dumps(skill_data, indent=2))

        # Add to index
        index.append({
            "slug": slug,
            "displayName": meta["displayName"],
            "description": meta["description"],
            "version": meta.get("latest", {}).get("version", ""),
            "fileCount": len(files),
            "referenceCount": len(references),
            "catalogFileCount": catalog_file_count,
            "catalogRowCount": catalog_row_count,
        })

    # Write index
    index_out = out_dir / "index.json"
    index_out.write_text(json.dumps({"skills": index, "total": len(index)}, indent=2))
    print(f"Generated {len(index)} skills to {out_dir}")


if __name__ == "__main__":
    generate()
