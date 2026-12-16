import io

import pytest
import requests

from app.models import Customer, Enquiry
from app.services.auth import create_staff
from app.services.catalogue import seed_catalogue

GOOD = {"kind": "Quote request", "name": "Sam Test", "email": "Sam@Example.com", "message": "20 shirts"}
PNG = b"\x89PNG\r\n\x1a\n" + b"0" * 40


def test_health(client):
    assert client.get("/api/health/").json == {"ok": True}


def test_catalogue_matches_website(client):
    tree = client.get("/api/categories").json
    assert [c["slug"] for c in tree][0] == "cricket" and len(tree) == 7
    assert client.get("/api/products?size=200").json["total"] == 107
    assert client.get("/api/products?category=cricket").json["total"] == 14
    assert client.get("/api/products?category=socks").json["total"] == 1
    assert client.get("/api/products/csp-f").json["name"] == "Cricket Shirt & Pant-F"
    assert client.get("/api/products/nope").status_code == 404


def test_seed_twice_changes_nothing(client):
    assert seed_catalogue() == seed_catalogue()
    assert client.get("/api/products").json["total"] == 107


def test_enquiry_is_stored(client):
    r = client.post("/api/enquiries/", data=GOOD)
    assert r.status_code == 201 and r.json["mode"] == "sandbox"
    client.post("/api/enquiries/", data=GOOD)
    assert Enquiry.query.count() == 2 and Customer.query.one().email == "sam@example.com"


@pytest.mark.parametrize("change,field", [({"name": "x"}, "name"), ({"email": "bad"}, "email"), ({"phone": "12"}, "phone"), ({"message": ""}, "message")])
def test_bad_fields(client, change, field):
    r = client.post("/api/enquiries", data=GOOD | change)
    assert r.status_code == 422 and list(r.json["fields"]) == [field]


def test_uploads_are_checked_by_content(client, app):
    def up(data, name):
        return client.post("/api/enquiries", data=GOOD | {"files": (io.BytesIO(data), name)})
    assert up(b"<script>", "logo.png").status_code == 422
    assert up(PNG + b"0" * (5 * 1024 * 1024), "big.png").status_code == 422
    assert up(PNG, "../../evil.png").status_code == 201
    assert Enquiry.query.one().files[0].stored_name.endswith(".png") and "evil" not in Enquiry.query.one().files[0].stored_name


def test_bot_field_and_foreign_origin(client):
    assert client.post("/api/enquiries", data=GOOD | {"website": "spam"}).json["ref"] == "SX-0"
    assert client.post("/api/enquiries", data=GOOD, headers={"Origin": "https://evil.test"}).status_code == 403
    assert Enquiry.query.count() == 0


def test_rate_limit(client, app):
    app.config["RATE_LIMIT"] = 2
    assert [client.post("/api/enquiries", data=GOOD).status_code for _ in range(3)] == [201, 201, 429]


def test_failed_delivery_keeps_the_request(client, app, monkeypatch):
    app.config["ENQUIRY_WEBHOOK_URL"] = "https://hook.test"
    monkeypatch.setattr(requests, "post", lambda *a, **k: (_ for _ in ()).throw(requests.ConnectionError()))
    assert client.post("/api/enquiries", data=GOOD).status_code == 201
    assert Enquiry.query.one().delivered is False


def test_staff_access(client):
    create_staff("desk@stigix.test", "a long password 1")
    client.post("/api/enquiries", data=GOOD)
    assert client.get("/api/enquiries").status_code == 401
    assert client.post("/api/auth/login", json={"email": "desk@stigix.test", "password": "wrong"}).status_code == 401
    token = client.post("/api/auth/login", json={"email": "desk@stigix.test", "password": "a long password 1"}).json["token"]
    auth = {"Authorization": f"Bearer {token}"}
    ref = client.get("/api/enquiries", headers=auth).json["items"][0]["ref"]
    assert client.patch(f"/api/enquiries/{ref}", headers=auth, json={"status": "quoted"}).json["status"] == "quoted"
    assert client.patch(f"/api/enquiries/{ref}", headers=auth, json={"status": "??"}).status_code == 422
    assert client.get("/api/enquiries", headers={"Authorization": "Bearer junk"}).status_code == 401
