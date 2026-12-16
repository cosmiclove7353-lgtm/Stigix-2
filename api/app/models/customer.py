from app.models.base import db, now


class Customer(db.Model):
    """Created or updated from the contact details on a request."""

    __tablename__ = "customers"
    id = db.Column(db.Integer, primary_key=True)
    email = db.Column(db.String(200), unique=True, nullable=False)
    name = db.Column(db.String(200), nullable=False)
    phone = db.Column(db.String(40), default="", nullable=False)
    team = db.Column(db.String(200), default="", nullable=False)
    created_at = db.Column(db.DateTime(timezone=True), default=now, nullable=False)
    enquiries = db.relationship("Enquiry", back_populates="customer")

    def to_dict(self) -> dict:
        return {"email": self.email, "name": self.name, "phone": self.phone, "team": self.team}
