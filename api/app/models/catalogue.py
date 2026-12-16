from app.models.base import db

product_categories = db.Table(
    "product_categories",
    db.Column("product_id", db.ForeignKey("products.id"), primary_key=True),
    db.Column("category_id", db.ForeignKey("categories.id"), primary_key=True),
)


class Category(db.Model):
    __tablename__ = "categories"
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(120), unique=True, nullable=False)
    name = db.Column(db.String(120), nullable=False)
    intro = db.Column(db.Text, default="", nullable=False)
    position = db.Column(db.Integer, default=0, nullable=False)
    parent_id = db.Column(db.ForeignKey("categories.id"))
    children = db.relationship("Category", order_by="Category.position")

    def to_dict(self) -> dict:
        return {"slug": self.slug, "name": self.name, "intro": self.intro, "subs": [c.to_dict() for c in self.children]}


class Product(db.Model):
    """Every product is made to order, so there is no price column: prices come with a quote."""

    __tablename__ = "products"
    id = db.Column(db.Integer, primary_key=True)
    slug = db.Column(db.String(160), unique=True, nullable=False)
    key = db.Column(db.String(80), unique=True, nullable=False)
    name = db.Column(db.String(200), nullable=False)
    garment_type = db.Column(db.String(60), nullable=False)
    spec = db.Column(db.JSON, nullable=False)
    colours = db.Column(db.JSON, nullable=False)
    sized = db.Column(db.Boolean, default=True, nullable=False)
    position = db.Column(db.Integer, default=0, nullable=False)
    categories = db.relationship("Category", secondary=product_categories, lazy="selectin")

    def to_dict(self) -> dict:
        return {
            "slug": self.slug, "key": self.key, "name": self.name, "type": self.garment_type, "spec": self.spec,
            "colours": self.colours, "sized": self.sized, "categories": [c.slug for c in self.categories],
        }
