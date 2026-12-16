import pytest

from app import create_app
from app.models import db
from app.services.catalogue import seed_catalogue


@pytest.fixture
def app(tmp_path):
    app = create_app({"TESTING": True, "SQLALCHEMY_DATABASE_URI": f"sqlite:///{tmp_path}/t.db", "UPLOAD_DIR": str(tmp_path / "up"), "ENQUIRY_WEBHOOK_URL": "", "RATE_LIMIT": 50})
    with app.app_context():
        db.create_all()
        seed_catalogue()
        yield app


@pytest.fixture
def client(app):
    return app.test_client()
