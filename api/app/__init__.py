"""STIGIX API application factory."""
import click
from flask import Flask, jsonify
from werkzeug.exceptions import HTTPException

from app.config.settings import Settings
from app.middleware.security import register_security
from app.models import db, migrate


def create_app(overrides: dict | None = None) -> Flask:
    app = Flask(__name__)
    app.config.from_object(Settings())
    app.config.update(overrides or {})
    if not app.config["SECRET_KEY"]:
        if not (app.debug or app.config.get("TESTING") or app.config["IS_DEVELOPMENT"]):
            raise RuntimeError("SECRET_KEY must be set outside development.")
        app.config["SECRET_KEY"] = "development-only"
    app.url_map.strict_slashes = False

    db.init_app(app)
    migrate.init_app(app, db, render_as_batch=True)
    register_security(app)

    from app.routes import auth, catalogue, enquiries, health

    for module in (health, catalogue, enquiries, auth):
        app.register_blueprint(module.bp, url_prefix="/api")

    @app.errorhandler(HTTPException)
    def http_error(error: HTTPException):
        return jsonify(ok=False, error=error.description), error.code

    @app.cli.command("seed")
    def seed():
        """Load categories and products from the website's catalogue files."""
        from app.services.catalogue import seed_catalogue

        click.echo("Seeded {} categories and {} products.".format(*seed_catalogue()))

    @app.cli.command("create-staff")
    @click.argument("email")
    @click.password_option()
    def create_staff(email: str, password: str):
        """Add a staff login for the enquiry endpoints."""
        from app.services.auth import create_staff as create

        create(email, password)
        click.echo(f"Staff login created for {email}.")

    return app
