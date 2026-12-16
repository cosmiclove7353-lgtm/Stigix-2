"""Local development server: `python app.py`. In production run `gunicorn "app:create_app()"`."""
from app import create_app

if __name__ == "__main__":
    create_app().run(port=5000, debug=True)
