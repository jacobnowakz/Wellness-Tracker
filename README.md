# Wellness Tracker

A full-stack Python Flask web application for tracking personal health metrics, productivity, and providing AI-powered insights. Built with a modern Apple-inspired design.

## Features

### Health Dashboard
- **Sleep Tracking** — Log bedtime, wake time, and get sleep consistency scores
- **Stress Monitoring** — Rate daily stress on a 1-10 scale with trend visualization
- **Screen Time** — Track total screen time and per-app breakdowns
- **Step Counter** — Log daily steps with goal tracking (10,000/day)
- **Calorie Intake** — Record daily calorie consumption
- **Exercise Logging** — Track weight training, cardio, and outdoor activity
- **Hydration Levels** — Rate daily hydration on a 1-10 scale
- **Weight Tracking** — Log weight and body fat percentage

### Productivity
- **Pomodoro Timer** — Built-in timer for focused work sessions
- **Session Logging** — Track time spent on different activities
- **Weekly Overview** — Visual charts of productivity patterns

### Insights & Trends
- **Weekly Insights** — AI-powered health summaries and recommendations
- **30-Day Trend Charts** — Correlate steps, sleep, stress, and more over time

### Customization
- **Multiple Themes** — Sage (green), Blue, Dark, Light, and Pink themes
- **Responsive Design** — Works on desktop and mobile browsers

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Backend | Python 3, Flask, SQLAlchemy |
| Database | SQLite (auto-created on first run) |
| Frontend | Vanilla JavaScript, Chart.js |
| Styling | CSS with custom properties (theming) |

## Prerequisites

- **Python 3.8+** installed
- **pip** package manager
- A modern web browser (Chrome, Firefox, Safari, Edge)

## Installation & Setup

### 1. Clone the Repository

```bash
git clone https://github.com/<your-username>/Wellness-Tracker.git
cd Wellness-Tracker
```

### 2. Create a Virtual Environment (recommended)

```bash
# Windows
python -m venv .venv
.venv\Scripts\activate

# macOS/Linux
python3 -m venv .venv
source .venv/bin/activate
```

### 3. Install Dependencies

```bash
pip install -r requirements.txt
```

### 4. Run the Application

```bash
python app.py
```

The app will start at **http://localhost:5000**

## First-Time Use

1. Open your browser and navigate to `http://localhost:5000`
2. Create an account via the **Register** page
3. Log in to access your dashboard
4. Start logging health data by clicking any tracker card
5. Switch between tabs (Health, Productivity, Insights, Settings) using the sidebar

## Project Structure

```
Wellness-Tracker/
├── app.py                  # Flask application entry point
├── config.py               # Configuration settings
├── requirements.txt        # Python dependencies
├── .gitignore              # Git ignore rules
├── README.md               # This file
├── backend/
│   ├── __init__.py         # Database initialization
│   ├── auth.py             # Authentication (login/register)
│   ├── models.py           # SQLAlchemy ORM models
│   └── routes.py           # API route handlers
├── frontend/
│   ├── templates/
│   │   ├── base.html       # Base template with script includes
│   │   ├── dashboard.html  # Main dashboard page
│   │   ├── login.html      # Login form
│   │   └── register.html   # Registration form
│   └── static/
│       ├── css/
│       │   └── style.css   # All styles (Apple-inspired design)
│       └── js/
│           ├── main.js     # Global utilities, tab switching, theme
│           ├── dashboard.js # Tracker modals, save/delete functions
│           └── charts.js   # Chart.js wrappers for all charts
└── data/
    ├── wellness.db         # SQLite database (auto-created, gitignored)
    └── photos/             # Photo uploads (gitignored)
```

## API Endpoints

### Health Metrics

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/health/<metric>` | Get today's entry for a metric |
| POST | `/api/health/<metric>` | Log a new entry for a metric |
| DELETE | `/api/health/<metric>` | Delete today's entry |
| GET | `/api/health/history/<metric>?days=N` | Get N-day history for chart data |

Supported metrics: `sleep`, `stress`, `screen_time`, `steps`, `calories`, `exercise`, `hydration`, `weight`

### Productivity

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/productivity/today` | Get today's productivity logs |
| POST | `/api/productivity/today` | Stop a timer session |
| GET | `/api/productivity/weekly` | Get weekly productivity data |

### Authentication

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/auth/register` | Register a new account |
| POST | `/api/auth/login` | Login |
| POST | `/api/auth/logout` | Logout |

### User Settings

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/user/goals` | Get current goals |
| PUT | `/api/user/goals` | Update goals |

## Database

The SQLite database is created automatically on first run. It contains:

- **User** — Account data (username, hashed password)
- **HealthLog** — All health metric entries (one per user per day per metric)
- **ProductivityLog** — Productivity timer sessions

To reset the database, delete `data/wellness.db` and restart the app.

## Customization

### Changing Themes
Go to Settings → Appearance and choose from: Sage (default), Blue, Dark, Light, or Pink.

### Setting Goals
Click any tracker card on the Health tab to set daily goals for sleep, steps, screen time, etc.

## Making This Project Portable

To share or deploy this project elsewhere:

1. **Push to GitHub** — All source code is already tracked by Git
2. **Include this README** — Covers all setup instructions
3. **Keep `requirements.txt`** — Lists all Python dependencies
4. **Exclude `data/wellness.db`** — Each user gets their own DB on first run
5. **Cline chat files are NOT needed** — They're stored in VS Code's global storage (`%APPDATA%\Code\User\globalStorage\saoudrizwan.claude-dev\`) and are just local conversation logs

## Troubleshooting

- **Port 5000 already in use** — Change the port in `app.py`: `app.run(port=5001)`
- **Database errors** — Delete `data/wellness.db` and restart; it will recreate automatically
- **Charts not loading** — Check that Chart.js CDN is accessible (requires internet on first load)

## License

MIT