#!/usr/bin/env python3
"""Wellness Tracker - Main Application Entry Point"""

import os
import sys
from flask import Flask
from backend import db, login_manager
from backend.models import User
from config import Config


def create_app():
    """Application factory for creating the Flask app."""
    from backend.auth import auth
    from backend.routes import main

    app = Flask(__name__, 
        template_folder='frontend/templates',
        static_folder='frontend/static'
    )
    app.config.from_object(Config)

    # Ensure upload directories exist
    os.makedirs(app.config.get("UPLOAD_FOLDER", "data/photos"), exist_ok=True)

    # Initialize extensions
    db.init_app(app)
    login_manager.init_app(app)

    # Register blueprints
    app.register_blueprint(auth)
    app.register_blueprint(main)

    # Create tables
    with app.app_context():
        db.create_all()

    return app


if __name__ == "__main__":
    app = create_app()
    port = int(os.environ.get("PORT", 5000))
    print(f"🌿 Wellness Tracker running at http://0.0.0.0:{port}")
    print(f"   Access locally: http://localhost:{port}")
    print(f"   Press Ctrl+C to stop")
    app.run(host="0.0.0.0", port=port, debug=True)