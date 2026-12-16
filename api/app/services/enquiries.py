"""Store a request, then deliver it if a destination is configured."""
import base64
import secrets
from pathlib import Path

import requests
from flask import current_app

from app.models import Customer, Enquiry, EnquiryFile, db
from app.schemas.enquiry import EnquiryIn
from app.utils.files import store


def create_enquiry(data: EnquiryIn, files: list[tuple[bytes, str]]) -> Enquiry:
    email = data.email.lower()
    customer = Customer.query.filter_by(email=email).first() or Customer(email=email)
    customer.name = data.name
    customer.phone = data.phone or customer.phone or ""
    customer.team = data.team or customer.team or ""
    enquiry = Enquiry(ref=f"SX-{secrets.token_hex(4).upper()}", kind=data.kind, message=data.message, summary=data.summary, customer=customer)
    folder = current_app.config["UPLOAD_DIR"]
    for content, kind in files:
        enquiry.files.append(EnquiryFile(stored_name=store(content, kind, folder), content_type=kind))
    db.session.add(enquiry)
    db.session.commit()
    _deliver(enquiry)
    return enquiry


def _deliver(enquiry: Enquiry) -> None:
    url = current_app.config["ENQUIRY_WEBHOOK_URL"]
    if not url:
        return
    folder = Path(current_app.config["UPLOAD_DIR"])
    body = enquiry.to_dict() | {"files": [{"name": f.stored_name, "type": f.content_type, "base64": base64.b64encode((folder / f.stored_name).read_bytes()).decode()} for f in enquiry.files]}
    try:
        requests.post(url, json=body, timeout=10).raise_for_status()
        enquiry.delivered = True
        db.session.commit()
    except requests.RequestException:
        # The request is already stored. Staff see it as undelivered.
        current_app.logger.exception("Enquiry %s was stored but not delivered", enquiry.ref)
