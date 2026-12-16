from app.models.base import db, now

STATUSES = ("new", "quoted", "confirmed", "in_production", "completed", "closed")


class Enquiry(db.Model):
    """A quote, teamwear or contact request. Its status carries it through to a finished order."""

    __tablename__ = "enquiries"
    id = db.Column(db.Integer, primary_key=True)
    ref = db.Column(db.String(24), unique=True, nullable=False)
    kind = db.Column(db.String(40), nullable=False)
    message = db.Column(db.Text, default="", nullable=False)
    summary = db.Column(db.Text, default="", nullable=False)
    status = db.Column(db.String(20), default="new", nullable=False)
    delivered = db.Column(db.Boolean, default=False, nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=now, nullable=False, index=True)
    customer_id = db.Column(db.ForeignKey("customers.id"), nullable=False)
    customer = db.relationship("Customer", back_populates="enquiries")
    files = db.relationship("EnquiryFile", cascade="all, delete-orphan")

    def to_dict(self) -> dict:
        return {
            "ref": self.ref, "kind": self.kind, "status": self.status, "message": self.message, "summary": self.summary,
            "createdAt": self.created_at.isoformat(), "delivered": self.delivered, "customer": self.customer.to_dict(),
            "files": [f.stored_name for f in self.files],
        }


class EnquiryFile(db.Model):
    __tablename__ = "enquiry_files"
    id = db.Column(db.Integer, primary_key=True)
    stored_name = db.Column(db.String(80), nullable=False)
    content_type = db.Column(db.String(40), nullable=False)
    enquiry_id = db.Column(db.ForeignKey("enquiries.id"), nullable=False)
