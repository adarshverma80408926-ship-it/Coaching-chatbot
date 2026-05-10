"""
Coaching Institute Chatbot — Flask Backend
JWT-protected routes + Google GSI token verification.
"""

import csv
import os
from datetime import datetime, timedelta

from flask import Flask, request, jsonify, send_from_directory
from flask_cors import CORS
from flask_jwt_extended import JWTManager, jwt_required

from chatbot import ChatBot
from auth import auth_bp, init_db


# ─────────────────────────────────────────────
# APP
# ─────────────────────────────────────────────

app = Flask(__name__, static_folder='../frontend', static_url_path='')
CORS(app, supports_credentials=True)

# JWT
app.config['JWT_SECRET_KEY']           = os.environ.get('JWT_SECRET_KEY', 'bf-coaching-super-secret-key-2024')
app.config['JWT_ACCESS_TOKEN_EXPIRES'] = timedelta(days=7)

# ── Google Client ID ─────────────────────────
# Paste your Google OAuth Client ID here (or set env var GOOGLE_CLIENT_ID).
# Get one free at: https://console.cloud.google.com/apis/credentials
# Authorised JavaScript origins: http://localhost:5000
# No redirect URI needed for GSI.
app.config['GOOGLE_CLIENT_ID'] = os.environ.get('GOOGLE_CLIENT_ID', '432402190143-lse7f4i759nuf49tamsn1jc8d7gs221k.apps.googleusercontent.com')

app.config['SECRET_KEY'] = os.environ.get('SECRET_KEY', 'bf-session-secret-2024')

jwt = JWTManager(app)
app.register_blueprint(auth_bp)

bot = ChatBot()

LEADS_FILE   = 'data/leads.csv'
QUERIES_FILE = 'data/queries.csv'
os.makedirs('data', exist_ok=True)


def init_csv_files():
    if not os.path.exists(LEADS_FILE):
        with open(LEADS_FILE, 'w', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow(['id', 'name', 'phone', 'query', 'timestamp'])
    if not os.path.exists(QUERIES_FILE):
        with open(QUERIES_FILE, 'w', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow(['id', 'user_message', 'bot_response', 'timestamp'])


# ── JWT error handlers ───────────────────────

@jwt.unauthorized_loader
def missing_token(_):
    return jsonify({'error': 'Authentication required. Please log in.', 'code': 'UNAUTHORIZED'}), 401

@jwt.invalid_token_loader
def invalid_token(_):
    return jsonify({'error': 'Invalid or expired token. Please log in again.', 'code': 'INVALID_TOKEN'}), 401

@jwt.expired_token_loader
def expired_token(h, p):
    return jsonify({'error': 'Session expired. Please log in again.', 'code': 'TOKEN_EXPIRED'}), 401


# ─────────────────────────────────────────────
# STATIC PAGES
# ─────────────────────────────────────────────

@app.route('/')
def index():
    return send_from_directory('../frontend', 'index.html')

@app.route('/login.html')
def login_page():
    return send_from_directory('../frontend', 'login.html')


# ─────────────────────────────────────────────
# PROTECTED API ROUTES
# ─────────────────────────────────────────────

@app.route('/api/chat', methods=['POST'])
@jwt_required()
def chat():
    data         = request.get_json(silent=True) or {}
    user_message = data.get('message', '').strip()
    if not user_message:
        return jsonify({'error': 'No message provided.'}), 400

    response, response_type = bot.get_response(user_message)

    try:
        with open(QUERIES_FILE, 'a', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow([
                datetime.now().strftime('%Y%m%d%H%M%S%f'),
                user_message, response, datetime.now().isoformat()
            ])
    except Exception as e:
        app.logger.warning(f"Could not log query: {e}")

    return jsonify({'response': response, 'type': response_type, 'timestamp': datetime.now().isoformat()})


@app.route('/api/lead', methods=['POST'])
@jwt_required()
def save_lead():
    data  = request.get_json(silent=True) or {}
    name  = data.get('name', '').strip()
    phone = data.get('phone', '').strip()
    query = data.get('query', '').strip()

    if not name or not phone:
        return jsonify({'error': 'Name and phone are required.'}), 400
    if not phone.isdigit() or len(phone) < 10:
        return jsonify({'error': 'Please enter a valid 10-digit phone number.'}), 400

    try:
        with open(LEADS_FILE, 'a', newline='', encoding='utf-8') as f:
            csv.writer(f).writerow([
                datetime.now().strftime('%Y%m%d%H%M%S%f'),
                name, phone, query, datetime.now().isoformat()
            ])
    except Exception as e:
        return jsonify({'error': f'Failed to save lead: {e}'}), 500

    return jsonify({'success': True, 'message': f'Thank you {name}! We will contact you at {phone} shortly.'})


@app.route('/api/admin/stats', methods=['GET'])
@jwt_required()
def admin_stats():
    stats = {'total_leads': 0, 'recent_queries': [], 'leads': []}
    try:
        with open(LEADS_FILE, 'r', encoding='utf-8') as f:
            leads = list(csv.DictReader(f))
            stats['total_leads'] = len(leads)
            stats['leads']       = leads[-10:]
    except Exception:
        pass
    try:
        with open(QUERIES_FILE, 'r', encoding='utf-8') as f:
            stats['recent_queries'] = list(csv.DictReader(f))[-10:]
    except Exception:
        pass
    return jsonify(stats)


# ─────────────────────────────────────────────
# STARTUP
# ─────────────────────────────────────────────

if __name__ == '__main__':
    init_csv_files()
    init_db()
    gid = app.config['GOOGLE_CLIENT_ID']
    google_ok = gid and gid not in ('YOUR_GOOGLE_CLIENT_ID', 'YAHAN_APNA_CLIENT_ID_PASTE_KARO', '')
    print("🚀 Coaching Chatbot Server starting...")
    print("📍 Chat:   http://localhost:5000")
    print("🔐 Login:  http://localhost:5000/login.html")
    print(f"🔵 Google: {'✅ Configured' if google_ok else '⚠️  Not configured (set GOOGLE_CLIENT_ID)'}")
    app.run(debug=True, host='0.0.0.0', port=5000)
