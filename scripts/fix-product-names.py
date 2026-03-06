#!/usr/bin/env python3
"""Fix product names in store order data using mock-data product catalogs."""

import csv
import json
import os
from pathlib import Path

DATA_DIR = Path(os.path.dirname(__file__)) / ".." / "public" / "data"
MOCK_DATA_DIR = DATA_DIR / "mock-data"

# Map store_id to mock-data directory and product ID field
STORE_PRODUCT_MAP = {
    "target": {"dir": "target", "id_field": "product_id", "name_field": "name"},
    "amazon": {"dir": "amazon-shop", "id_field": "product_id", "name_field": "name"},
    "amazon_fresh": {"dir": "amazon-fresh-shop", "id_field": "product_id", "name_field": "name"},
    "fresh_direct": {"dir": "fresh-direct-shop", "id_field": "product_id", "name_field": "name"},
    "walmart": {"dir": "walmart", "id_field": "product_id", "name_field": "name"},
    "grocery": {"dir": "grocery-shop", "id_field": "product_id", "name_field": "name"},
}


def load_products(store_config):
    """Load product ID -> name mapping from CSV."""
    csv_path = MOCK_DATA_DIR / store_config["dir"] / "products.csv"
    if not csv_path.exists():
        return {}

    products = {}
    with open(csv_path, "r", encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for row in reader:
            pid = row.get(store_config["id_field"], "")
            name = row.get(store_config["name_field"], "")
            if pid and name:
                products[pid] = name
    return products


def fix_store(persona_dir, store_id, products):
    """Fix product names in a store's index.json and order JSONs."""
    store_dir = persona_dir / "stores" / store_id
    if not store_dir.exists():
        return 0

    fixed = 0

    # Fix index.json item_preview fields
    index_path = store_dir / "index.json"
    if index_path.exists():
        data = json.loads(index_path.read_text())
        changed = False

        for cat in data.get("categories", []):
            for item in cat.get("items", []):
                preview = item.get("item_preview", "")
                if preview and "Product " in preview:
                    # Replace "Product XXX" with actual names
                    parts = preview.split(", ")
                    new_parts = []
                    for part in parts:
                        part = part.rstrip(", ...")
                        if part.startswith("Product "):
                            pid = part.replace("Product ", "")
                            name = products.get(pid, part)
                            new_parts.append(name)
                        else:
                            new_parts.append(part)

                    has_more = preview.endswith(", ...")
                    new_preview = ", ".join(new_parts)
                    if has_more:
                        new_preview += ", ..."

                    if new_preview != preview:
                        item["item_preview"] = new_preview
                        changed = True

        # Also fix top-level items array if present
        for item in data.get("items", []):
            preview = item.get("item_preview", "")
            if preview and "Product " in preview:
                parts = preview.split(", ")
                new_parts = []
                for part in parts:
                    part = part.rstrip(", ...")
                    if part.startswith("Product "):
                        pid = part.replace("Product ", "")
                        name = products.get(pid, part)
                        new_parts.append(name)
                    else:
                        new_parts.append(part)

                has_more = preview.endswith(", ...")
                new_preview = ", ".join(new_parts)
                if has_more:
                    new_preview += ", ..."

                if new_preview != preview:
                    item["item_preview"] = new_preview
                    changed = True

        if changed:
            index_path.write_text(json.dumps(data, indent=4))
            fixed += 1

    # Fix individual order JSONs
    orders_dir = store_dir / "orders"
    if orders_dir.exists():
        for order_file in orders_dir.glob("*.json"):
            order = json.loads(order_file.read_text())
            changed = False

            for item in order.get("items", []):
                pid = item.get("product_id", "")
                name = item.get("name", "")
                if pid and name and name.startswith("Product "):
                    real_name = products.get(pid)
                    if real_name:
                        item["name"] = real_name
                        changed = True

            if changed:
                order_file.write_text(json.dumps(order, indent=4))
                fixed += 1

    return fixed


def main():
    total_fixed = 0

    for store_id, config in STORE_PRODUCT_MAP.items():
        products = load_products(config)
        if not products:
            continue

        print(f"Loaded {len(products)} products for {store_id}")

        # Process each persona
        for persona_dir in sorted(DATA_DIR.iterdir()):
            if not persona_dir.is_dir() or persona_dir.name in ("mock-data", "skills"):
                continue

            fixed = fix_store(persona_dir, store_id, products)
            if fixed:
                total_fixed += fixed
                print(f"  Fixed {fixed} files in {persona_dir.name}/{store_id}")

    print(f"\nTotal files fixed: {total_fixed}")


if __name__ == "__main__":
    main()
