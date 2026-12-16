"""Catalogue queries, and seeding from the same JSON files the website uses."""
import json
from pathlib import Path

from flask import current_app

from app.models import Category, Product, db


def seed_catalogue() -> tuple[int, int]:
    """Safe to run again: existing rows are updated, nothing is deleted."""
    folder = Path(current_app.config["CATALOGUE_DIR"])
    tree = json.loads((folder / "categories.json").read_text("utf-8"))
    items = json.loads((folder / "products.json").read_text("utf-8"))
    known = {c.slug: c for c in Category.query.all()}

    def save(entry: dict, position: int, parent: Category | None) -> Category:
        row = known.setdefault(entry["slug"], Category(slug=entry["slug"]))
        row.name, row.intro, row.position, row.parent_id = entry["name"], entry.get("intro", ""), position, parent.id if parent else None
        db.session.add(row)
        db.session.flush()
        return row

    for i, entry in enumerate(tree):
        top = save(entry, i, None)
        for j, sub in enumerate(entry["subs"]):
            save(sub, j, top)
    rows = {p.slug: p for p in Product.query.all()}
    for i, item in enumerate(items):
        row = rows.get(item["slug"]) or Product(slug=item["slug"])
        row.key, row.name, row.garment_type, row.position = item["key"], item["name"], item["type"], i
        row.spec, row.colours, row.sized = item["spec"], item["colours"], item["sized"]
        row.categories = [known[s] for s in item["cats"]]
        db.session.add(row)
    db.session.commit()
    return len(known), len(items)


def list_products(category: str | None, page: int, size: int):
    query = Product.query.order_by(Product.position)
    if category:
        slugs = [category] + [c.slug for c in Category.query.filter(Category.parent_id == db.select(Category.id).filter_by(slug=category).scalar_subquery())]
        query = query.filter(Product.categories.any(Category.slug.in_(slugs)))
    return query.paginate(page=page, per_page=size, max_per_page=200, error_out=False)
