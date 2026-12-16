from flask import Blueprint, abort, current_app, jsonify, request
from pydantic import ValidationError

from app.middleware.security import rate_limited, staff_only
from app.models import Enquiry, db
from app.models.enquiry import STATUSES
from app.schemas.enquiry import EnquiryIn
from app.services.enquiries import create_enquiry
from app.utils.files import MAX_BYTES, MAX_FILES, real_type

bp = Blueprint("enquiries", __name__)


@bp.post("/enquiries")
@rate_limited
def create():
    if request.form.get("website"):  # hidden field that only bots fill in
        return jsonify(ok=True, ref="SX-0", mode="stored")
    try:
        data = EnquiryIn(**request.form.to_dict())
    except ValidationError:
        return jsonify(ok=False, error="Some of the text is too long."), 422
    problems = data.problems()
    if problems:
        return jsonify(ok=False, error="Check the highlighted fields.", fields=problems), 422
    uploads = [f for f in request.files.getlist("files") if f.filename]
    if len(uploads) > MAX_FILES:
        return jsonify(ok=False, error=f"Attach up to {MAX_FILES} files."), 422
    files = []
    for upload in uploads:
        content = upload.read(MAX_BYTES + 1)
        kind = real_type(content)
        if len(content) > MAX_BYTES or not kind:
            return jsonify(ok=False, error="Attach PNG, JPG, WebP or PDF files up to 5 MB each."), 422
        files.append((content, kind))
    enquiry = create_enquiry(data, files)
    mode = "delivered" if enquiry.delivered else "sandbox" if current_app.config["IS_DEVELOPMENT"] else "stored"
    return jsonify(ok=True, ref=enquiry.ref, mode=mode), 201


@bp.get("/enquiries")
@staff_only
def index():
    query = Enquiry.query.order_by(Enquiry.created_at.desc())
    if request.args.get("status"):
        query = query.filter_by(status=request.args["status"])
    page = query.paginate(page=request.args.get("page", 1, int), per_page=25, error_out=False)
    return jsonify(items=[e.to_dict() for e in page.items], total=page.total, page=page.page, pages=page.pages)


@bp.patch("/enquiries/<ref>")
@staff_only
def update(ref: str):
    enquiry = Enquiry.query.filter_by(ref=ref).first() or abort(404, "No request with that reference.")
    status = (request.get_json(silent=True) or {}).get("status")
    if status not in STATUSES:
        abort(422, f"Status must be one of: {', '.join(STATUSES)}.")
    enquiry.status = status
    db.session.commit()
    return jsonify(enquiry.to_dict())
