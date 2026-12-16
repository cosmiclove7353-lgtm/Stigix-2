from flask import current_app
from itsdangerous import BadData, URLSafeTimedSerializer
from werkzeug.security import check_password_hash, generate_password_hash

from app.models import Staff, db

TOKEN_SECONDS = 8 * 3600
_DUMMY = generate_password_hash("no such account")


def _signer() -> URLSafeTimedSerializer:
    return URLSafeTimedSerializer(current_app.config["SECRET_KEY"], salt="staff-token")


def create_staff(email: str, password: str) -> Staff:
    if len(password) < 12:
        raise ValueError("Use a password of at least 12 characters.")
    staff = Staff(email=email.strip().lower(), password_hash=generate_password_hash(password))
    db.session.add(staff)
    db.session.commit()
    return staff


def sign_in(email: str, password: str) -> str | None:
    staff = Staff.query.filter_by(email=email.strip().lower()).first()
    # Always check a hash, so response time does not reveal which emails exist.
    valid = check_password_hash(staff.password_hash if staff else _DUMMY, password)
    return _signer().dumps(staff.id) if staff and valid else None


def staff_from_token(token: str) -> Staff | None:
    try:
        return db.session.get(Staff, _signer().loads(token, max_age=TOKEN_SECONDS))
    except BadData:
        return None
