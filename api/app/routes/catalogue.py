from flask import Blueprint, abort, jsonify, request

from app.models import Category, Product
from app.services.catalogue import list_products

bp = Blueprint("catalogue", __name__)


@bp.get("/categories")
def categories():
    rows = Category.query.filter_by(parent_id=None).order_by(Category.position).all()
    return jsonify([c.to_dict() for c in rows])


@bp.get("/products")
def products():
    page = list_products(request.args.get("category"), request.args.get("page", 1, int), request.args.get("size", 24, int))
    return jsonify(items=[p.to_dict() for p in page.items], total=page.total, page=page.page, pages=page.pages)


@bp.get("/products/<slug>")
def product(slug: str):
    row = Product.query.filter_by(slug=slug).first()
    return jsonify(row.to_dict()) if row else abort(404, "No design with that address.")
