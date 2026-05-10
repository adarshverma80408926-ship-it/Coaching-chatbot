"""
Coaching Institute Chatbot — Authentication Module
Handles: user registration, login (email/phone + password), Google OAuth (GSI token verify),
         JWT token issuance, and token verification.
Storage: SQLite database (data/users.db)

Google Sign-In uses the modern Google Identity Services (GSI) approach:
  - Frontend loads the GSI script and gets a credential (ID token) from Google
  - Frontend sends that ID token to POST /api/auth/google/verify
  - Backend verifies it with Google's tokeninfo endpoint (no client secret needed for this)
  - Backend issues our own JWT and returns it
"""

import sqlite3
import os
import re
import requests as http_requests
from datetime import datetime, timezone

import bcrypt
from flask import Blueprint, request, jsonify, current_app
from flask_jwt_extended import (
    create_access_token,
    jwt_required,
    get_jwt_identity,
    get_jwt,
)

# ─────────────────────────────────────────────
# BLUEPRINT
# ─────────────────────────────────────────────

auth_bp = Blueprint('auth', __name__, url_prefix='/api/auth')

# ─────────────────────────────────────────────
# DATABASE HELPERS
# ─────────────────────────────────────────────

DB_PATH = os.path.join(os.path.dirname(__file__), 'data', 'users.db')


def get_db():
    """Open a SQLite connection with row_factory for dict-like access."""
    conn = sqlite3.connect(DB_PATH)
    conn.row_factory = sqlite3.Row
    conn.execute("PRAGMA journal_mode=WAL")
    conn.execute("PRAGMA foreign_keys=ON")
    return conn


def init_db():
    """Create the users table if it doesn't exist."""
    os.makedirs(os.path.dirname(DB_PATH), exist_ok=True)
    with get_db() as conn:
        conn.execute("""
            CREATE TABLE IF NOT EXISTS users (
                id          INTEGER PRIMARY KEY AUTOINCREMENT,
                name        TEXT    NOT NULL,
                email       TEXT    UNIQUE,
                phone       TEXT    UNIQUE,
                password    TEXT,
                google_id   TEXT    UNIQUE,
                avatar      TEXT,
                provider    TEXT    NOT NULL DEFAULT 'local',
                created_at  TEXT    NOT NULL,
                last_login  TEXT
            )
        """)
        conn.commit()


# ─────────────────────────────────────────────
# VALIDATION & PASSWORD HELPERS
# ─────────────────────────────────────────────

EMAIL_RE = re.compile(r'^[^\s@]+@[^\s@]+\.[^\s@]+$')
PHONE_RE = re.compile(r'^\d{10}$')


def is_email(value: str) -> bool:
    return bool(EMAIL_RE.match(value.strip()))


def is_phone(value: str) -> bool:
    return bool(PHONE_RE.match(value.strip()))


def hash_password(plain: str) -> str:
    return bcrypt.hashpw(plain.encode('utf-8'), bcrypt.gensalt()).decode('utf-8')


def check_password(plain: str, hashed: str) -> bool:
    return bcrypt.checkpw(plain.encode('utf-8'), hashed.encode('utf-8'))


def make_token(user_id: int, name: str, email: str = None, phone: str = None) -> str:
    identity   = str(user_id)
    additional = {'name': name, 'email': email, 'phone': phone}
    return create_access_token(identity=identity, additional_claims=additional)


# ─────────────────────────────────────────────
# AUTH ROUTES — REGISTER / LOGIN / VERIFY
# ─────────────────────────────────────────────

@auth_bp.route('/register', methods=['POST'])
def register():
    """
    Register with email OR 10-digit phone + password.
    Body: { name, identifier, password }
    """
    data       = request.get_json(silent=True) or {}
    identifier = data.get('identifier', '').strip()
    password   = data.get('password', '').strip()
    name       = data.get('name', '').strip()

    if not name or len(name) < 2:
        return jsonify({'error': 'Name must be at least 2 characters.'}), 400
    if not identifier:
        return jsonify({'error': 'Email or phone number is required.'}), 400
    if not password or len(password) < 6:
        return jsonify({'error': 'Password must be at least 6 characters.'}), 400

    use_email = is_email(identifier)
    use_phone = is_phone(identifier)

    if not use_email and not use_phone:
        return jsonify({'error': 'Enter a valid email address or 10-digit phone number.'}), 400

    hashed = hash_password(password)
    now    = datetime.now(timezone.utc).isoformat()

    try:
        with get_db() as conn:
            if use_email:
                conn.execute(
                    "INSERT INTO users (name, email, password, provider, created_at) VALUES (?,?,?,?,?)",
                    (name, identifier.lower(), hashed, 'local', now)
                )
            else:
                conn.execute(
                    "INSERT INTO users (name, phone, password, provider, created_at) VALUES (?,?,?,?,?)",
                    (name, identifier, hashed, 'local', now)
                )
            conn.commit()

        with get_db() as conn:
            if use_email:
                user = conn.execute("SELECT * FROM users WHERE email=?", (identifier.lower(),)).fetchone()
            else:
                user = conn.execute("SELECT * FROM users WHERE phone=?", (identifier,)).fetchone()

        token = make_token(user['id'], user['name'], user['email'], user['phone'])
        return jsonify({
            'success': True,
            'token': token,
            'user': {'id': user['id'], 'name': user['name'],
                     'email': user['email'], 'phone': user['phone']}
        }), 201

    except sqlite3.IntegrityError:
        field = 'Email' if use_email else 'Phone number'
        return jsonify({'error': f'{field} is already registered. Please log in.'}), 409
    except Exception as e:
        current_app.logger.error(f"Register error: {e}")
        return jsonify({'error': 'Registration failed. Please try again.'}), 500


@auth_bp.route('/login', methods=['POST'])
def login():
    """
    Login with email/phone + password.
    Body: { identifier, password }
    """
    data       = request.get_json(silent=True) or {}
    identifier = data.get('identifier', '').strip()
    password   = data.get('password', '').strip()

    if not identifier or not password:
        return jsonify({'error': 'Email/phone and password are required.'}), 400

    use_email = is_email(identifier)
    use_phone = is_phone(identifier)

    if not use_email and not use_phone:
        return jsonify({'error': 'Enter a valid email address or 10-digit phone number.'}), 400

    try:
        with get_db() as conn:
            if use_email:
                user = conn.execute("SELECT * FROM users WHERE email=?", (identifier.lower(),)).fetchone()
            else:
                user = conn.execute("SELECT * FROM users WHERE phone=?", (identifier,)).fetchone()

        if not user:
            return jsonify({'error': 'No account found with this email/phone.'}), 401
        if not user['password']:
            return jsonify({'error': 'This account uses Google Sign-In. Please use the Google button.'}), 401
        if not check_password(password, user['password']):
            return jsonify({'error': 'Incorrect password. Please try again.'}), 401

        with get_db() as conn:
            conn.execute("UPDATE users SET last_login=? WHERE id=?",
                         (datetime.now(timezone.utc).isoformat(), user['id']))
            conn.commit()

        token = make_token(user['id'], user['name'], user['email'], user['phone'])
        return jsonify({
            'success': True,
            'token': token,
            'user': {'id': user['id'], 'name': user['name'],
                     'email': user['email'], 'phone': user['phone']}
        })

    except Exception as e:
        current_app.logger.error(f"Login error: {e}")
        return jsonify({'error': 'Login failed. Please try again.'}), 500


@auth_bp.route('/verify', methods=['GET'])
@jwt_required()
def verify():
    """Verify JWT and return user info."""
    user_id = get_jwt_identity()
    try:
        with get_db() as conn:
            user = conn.execute("SELECT * FROM users WHERE id=?", (int(user_id),)).fetchone()
        if not user:
            return jsonify({'error': 'User not found.'}), 404
        return jsonify({
            'valid': True,
            'user': {'id': user['id'], 'name': user['name'],
                     'email': user['email'], 'phone': user['phone'],
                     'avatar': user['avatar']}
        })
    except Exception as e:
        current_app.logger.error(f"Verify error: {e}")
        return jsonify({'error': 'Verification failed.'}), 500


# ─────────────────────────────────────────────
# GOOGLE SIGN-IN — Modern GSI (client-side token)
# ─────────────────────────────────────────────

@auth_bp.route('/google/status', methods=['GET'])
def google_status():
    """
    Tell the frontend whether Google Sign-In is configured.
    Returns the client_id so the GSI script can be initialised.
    """
    client_id = current_app.config.get('GOOGLE_CLIENT_ID', '')
    configured = bool(client_id and client_id not in ('YOUR_GOOGLE_CLIENT_ID', 'YAHAN_APNA_CLIENT_ID_PASTE_KARO', ''))
    return jsonify({'configured': configured, 'client_id': client_id if configured else ''})


@auth_bp.route('/google/verify', methods=['POST'])
def google_verify():
    """
    Verify a Google ID token sent from the frontend (GSI credential).
    Body: { credential: "<google_id_token>" }

    Google's tokeninfo endpoint validates the token without needing
    the client secret — only the client_id is required for verification.
    """
    data       = request.get_json(silent=True) or {}
    credential = data.get('credential', '').strip()

    if not credential:
        return jsonify({'error': 'Google credential is required.'}), 400

    client_id = current_app.config.get('GOOGLE_CLIENT_ID', '')
    if not client_id or client_id in ('YOUR_GOOGLE_CLIENT_ID', 'YAHAN_APNA_CLIENT_ID_PASTE_KARO', ''):
        return jsonify({'error': 'Google Sign-In is not configured on this server.'}), 503

    # ── Verify the ID token with Google ──────
    try:
        resp = http_requests.get(
            'https://oauth2.googleapis.com/tokeninfo',
            params={'id_token': credential},
            timeout=10
        )
        if resp.status_code != 200:
            return jsonify({'error': 'Google token verification failed. Please try again.'}), 401

        info = resp.json()

        # Validate audience matches our client_id
        if info.get('aud') != client_id:
            return jsonify({'error': 'Token audience mismatch. Please try again.'}), 401

        google_id = info.get('sub')
        email     = (info.get('email') or '').lower()
        name      = info.get('name') or email.split('@')[0]
        avatar    = info.get('picture', '')
        now       = datetime.now(timezone.utc).isoformat()

        if not google_id or not email:
            return jsonify({'error': 'Could not retrieve account info from Google.'}), 400

    except Exception as e:
        current_app.logger.error(f"Google token verify error: {e}")
        return jsonify({'error': 'Could not verify Google token. Please try again.'}), 500

    # ── Upsert user in DB ─────────────────────
    try:
        with get_db() as conn:
            user = conn.execute(
                "SELECT * FROM users WHERE google_id=? OR email=?", (google_id, email)
            ).fetchone()

            if user:
                conn.execute(
                    "UPDATE users SET google_id=?, avatar=?, last_login=? WHERE id=?",
                    (google_id, avatar, now, user['id'])
                )
                conn.commit()
                user_id   = user['id']
                user_name = user['name']
            else:
                cur = conn.execute(
                    """INSERT INTO users (name, email, google_id, avatar, provider, created_at, last_login)
                       VALUES (?,?,?,?,?,?,?)""",
                    (name, email, google_id, avatar, 'google', now, now)
                )
                conn.commit()
                user_id   = cur.lastrowid
                user_name = name

        jwt_token = make_token(user_id, user_name, email)
        return jsonify({
            'success': True,
            'token': jwt_token,
            'user': {'id': user_id, 'name': user_name, 'email': email, 'avatar': avatar}
        })

    except Exception as e:
        current_app.logger.error(f"Google upsert error: {e}")
        return jsonify({'error': 'Account creation failed. Please try again.'}), 500
