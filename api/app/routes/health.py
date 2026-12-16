from flask import Blueprint, jsonify
from sqlalchemy import text

from app.models import db

bp = Blueprint("health", __name__)


@bp.get("/health")
def health():
    db.session.execute(text("select 1"))
    return jsonify(ok=True)
