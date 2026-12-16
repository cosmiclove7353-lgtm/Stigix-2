from flask import Blueprint, abort, jsonify, request

from app.middleware.security import rate_limited
from app.services.auth import TOKEN_SECONDS, sign_in

bp = Blueprint("auth", __name__)


@bp.post("/auth/login")
@rate_limited
def login():
    body = request.get_json(silent=True) or {}
    token = sign_in(str(body.get("email", "")), str(body.get("password", "")))
    return jsonify(token=token, expiresIn=TOKEN_SECONDS) if token else abort(401, "Email or password is wrong.")
