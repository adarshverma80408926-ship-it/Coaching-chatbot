# 🎓 Bright Future Coaching Institute — AI Chatbot

A modern, professional chatbot web application for a coaching institute. Features a ChatGPT-like interface, lead generation, admin analytics, and dark/light mode.

---

## 📁 Project Structure

```
coaching-chatbot/
├── backend/
│   ├── app.py           # Flask server — API routes
│   ├── chatbot.py       # Intent detection & response logic
│   ├── responses.py     # All predefined responses & quick replies
│   ├── requirements.txt # Python dependencies
│   └── data/            # Auto-created: leads.csv, queries.csv
│
├── frontend/
│   ├── index.html       # Main HTML page
│   ├── style.css        # Complete stylesheet (light + dark themes)
│   └── app.js           # Frontend JavaScript
│
└── README.md
```

---

## 🚀 How to Run

### Prerequisites
- Python 3.8 or higher
- pip (Python package manager)

### Step 1 — Install Dependencies

```bash
cd coaching-chatbot/backend
pip install -r requirements.txt
```

### Step 2 — Start the Backend Server

```bash
cd coaching-chatbot/backend
python app.py
```

You should see:
```
🚀 Coaching Chatbot Server starting...
📍 Visit: http://localhost:5000
```

### Step 3 — Open the App

Open your browser and go to:
```
http://localhost:5000
```

That's it! The Flask server serves both the API and the frontend.

---

## ✨ Features

### Chatbot
- Answers FAQs: courses, fees, timings, admission, contact, faculty, results, facilities
- Case-insensitive intent detection with keyword scoring
- Typing animation (bouncing dots) before each response
- Markdown rendering in bot responses (bold, lists, tables)
- Graceful fallback for unknown queries

### UI / UX
- ChatGPT-like chat bubbles (user right, bot left)
- Dark / Light mode toggle (persisted in localStorage)
- Responsive design — works on mobile and desktop
- Sidebar with course list, contact info, and analytics
- Quick reply buttons for common questions
- Smooth animations and transitions throughout
- Fixed input area at the bottom

### Lead Generation
- "Get Callback" button opens a modal form
- Collects name, phone number, and query
- Validates phone number (10 digits)
- Saves leads to `backend/data/leads.csv`
- Shows success message in chat after submission

### Admin Analytics
- Sidebar shows total leads count
- "View Details" opens admin panel modal
- Displays recent leads table (name, phone, query, date)
- Displays recent queries table (user message, bot response, time)
- All queries logged to `backend/data/queries.csv`

---

## 🎨 Customization

### Change Institute Name / Info
Edit `backend/responses.py` — update the text in each response string.

### Add New Intents
1. Add keywords to `intent_keywords` dict in `backend/chatbot.py`
2. Add the response to `RESPONSES` dict in `backend/responses.py`

### Change Colors
Edit the CSS variables at the top of `frontend/style.css` under `[data-theme="light"]` and `[data-theme="dark"]`.

### Change Quick Reply Buttons
Edit `QUICK_REPLIES` list in `backend/responses.py`.

---

## 🔧 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/chat` | Send a message, get bot response |
| POST | `/api/lead` | Submit lead (name, phone, query) |
| GET | `/api/admin/stats` | Get analytics data |

### POST /api/chat
```json
Request:  { "message": "What are the fees?" }
Response: { "response": "...", "type": "fees", "timestamp": "..." }
```

### POST /api/lead
```json
Request:  { "name": "Rahul", "phone": "9876543210", "query": "NEET 2-year" }
Response: { "success": true, "message": "Thank you Rahul! We will contact you..." }
```

---

## 📦 Tech Stack

- **Frontend**: HTML5, CSS3, Vanilla JavaScript
- **Backend**: Python, Flask, Flask-CORS
- **Data Storage**: CSV files (easily replaceable with SQLite/PostgreSQL)
- **Markdown**: marked.js (CDN)
- **Icons**: Font Awesome 6 (CDN)
- **Fonts**: Inter (Google Fonts CDN)

---

## 🌐 Deployment Tips

### Deploy to a VPS / Cloud Server
1. Install Python and pip on the server
2. Clone/upload the project
3. Install dependencies: `pip install -r requirements.txt`
4. Run with gunicorn for production: `pip install gunicorn && gunicorn -w 4 app:app`
5. Set up Nginx as a reverse proxy

### Deploy to Render / Railway (Free)
1. Push to GitHub
2. Connect repo to Render/Railway
3. Set start command: `cd backend && python app.py`
4. Set port to 5000

---

*Built with ❤️ for freelancing and client projects.*
