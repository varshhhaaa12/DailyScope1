# DailyScope — AI-Powered Current Affairs Hub

DailyScope is a comprehensive, production-grade, full-stack web application tailored for students, researchers, and competitive-examination aspirants (such as UPSC, State PSC, SSC, and Banking). It aggregates and categorizes daily current affairs, provides a personalized learning dashboard, rich-text note taking with **QuillJS** and **jsPDF** export, interactive daily quizzes with immediate evaluation and explanations, a study calendar planner, and in-depth learning analytics powered by **Chart.js**.

---

## 1. Project Overview

Competitive exam aspirants struggle with scattered current affairs sources, disorganised notes, and a lack of systematic self-testing. **DailyScope** unifies the preparation journey into a single platform:
- **Intelligent News Aggregation**: Categorized headlines across National, International, Governance, Economy, Science & Tech, Environment, and Sports.
- **Study Notes Workspace**: Rich-text editing with headings, lists, quotes, and instant client-side PDF export.
- **Timed Daily Quizzes**: Benchmark questions with answer palettes, score calculations, and detailed post-quiz answer explanations.
- **Notes Calendar & Planner**: Monthly calendar linking revision targets and notes with completion tracking.
- **Analytics & Progress**: Real-time score trend tracking, category strength breakdowns, and study activity graphs.

---

## 2. Features

### 👤 Authentication & User Isolation
- Secure session-based authentication with parameterized queries.
- Password hashing via Werkzeug (`scrypt` / `pbkdf2`).
- Protected API endpoints ensuring complete data isolation per user.
- User profile management, password updates, theme preference, and notification settings.
- Pre-seeded evaluation demo credentials (`demo_aspirant` / `password123`) with one-click autofill.

### 📰 News Aggregation & Categorization
- Live headlines fetched through external news API providers (e.g. NewsAPI) with in-memory caching to respect rate limits.
- Graceful educational demonstration mode with curated current affairs when an API key is not configured.
- Dedicated category browsing for 8 core examination domains:
  1. National Affairs
  2. International Affairs
  3. Politics and Governance
  4. Economy and Finance
  5. Business
  6. Science and Technology
  7. Environment
  8. Sports
- Global keyword search across headlines with debouncing and clear controls.
- Article thumbnails, publisher attribution, publication timestamps, and direct links to original sources.

### 🔖 Bookmark Management
- One-click bookmarking of articles directly from news cards.
- Search and category filtering for saved bookmarks.
- Duplicate prevention at both API and database levels.
- Permanent persistence in MySQL.

### 📝 Rich-Text Notes & PDF Export
- Rich-text editor powered by **QuillJS** supporting headings (H1–H3), bold, italic, underline, bullet lists, numbered lists, blockquotes, and code snippets.
- HTML sanitization using `bleach` to protect against stored XSS attacks.
- Note categorization and date association.
- Client-side PDF export powered by **jsPDF**:
  - Clean page margins, headers, and page numbering.
  - Formatted paragraphs, headings, bullet lists, and blockquotes without text clipping.
  - Zero server transfer of private study notes during PDF creation.

### 🎯 Daily Current Affairs Quiz
- Multiple-choice questions with 4 options and single correct answer.
- Interactive quiz interface with progress tracking, question palette, previous/next controls.
- Submission confirmation dialog to prevent accidental early submission.
- Comprehensive Results Page:
  - Final score, accuracy percentage, correct/incorrect/unanswered breakdown.
  - Accordion review of every question, showing the selected answer, correct answer, and in-depth conceptual explanation.
- Quiz attempt history stored in MySQL for long-term revision.

### 📅 Notes Calendar & Study Planner
- Full monthly interactive calendar grid.
- Navigate months (Previous / Next / Today).
- Create, edit, delete, and mark milestones as completed.
- Associated study notes automatically plotted onto their respective dates.

### 🔔 In-App Notifications & Reminders
- Daily quiz availability alerts and event reminders for milestones due today.
- Read / unread status, mark single read, mark all read, delete notifications.
- Background task scheduling ready via **APScheduler**.

### 📊 Learning Progress Dashboard
- Progress cards: Total quizzes, average score, highest score, total bookmarks, notes count, and completed goals.
- **Chart.js** Visualizations:
  1. *Score Accuracy Trend*: Line chart tracking quiz percentages over time.
  2. *Topical Accuracy*: Bar chart visualizing performance across categories.
  3. *Study Composition*: Doughnut chart breaking down bookmarks, notes, and tests.
- Recent quiz attempt audit table with direct scores and dates.

### 🌓 Modern Responsive UI/UX
- Light and Dark mode toggle with persistent theme preference.
- Sidebar navigation and top navbar with notifications bell and profile drawer.
- Designed with Bootstrap 5.3, Bootstrap Icons, and clean CSS variables.

---

## 3. Technology Stack

### Frontend
- **Framework**: React 18
- **Build Tool**: Vite
- **Styling**: Bootstrap 5.3, Bootstrap Icons, Custom CSS Design System
- **Routing**: React Router 6
- **HTTP Client**: Axios
- **Rich-Text Editor**: QuillJS 2
- **PDF Generation**: jsPDF
- **Data Visualization**: Chart.js 4 & react-chartjs-2

### Backend
- **Framework**: Python 3.10+, Flask 3
- **CORS**: Flask-CORS
- **Database Connector**: mysql-connector-python
- **Scheduler**: APScheduler
- **Security & Hashing**: Werkzeug (`generate_password_hash`, `check_password_hash`)
- **Sanitization**: Bleach
- **Testing**: Pytest

### Database
- **Engine**: MySQL 8.0 / MariaDB
- **Storage Engine**: InnoDB with UTF-8 (`utf8mb4_unicode_ci`)
- Parameterized SQL queries and foreign keys with cascading deletes.

---

## 4. Architecture & Design

```
                     ┌──────────────────────────────────────────┐
                     │          React + Vite Frontend           │
                     │  (Bootstrap 5, Chart.js, Quill, jsPDF)   │
                     └────────────────────┬─────────────────────┘
                                          │ HTTP / REST (Axios)
                                          │ Credentials / Cookies
                     ┌────────────────────▼─────────────────────┐
                     │               Flask Backend              │
                     │  - Session Auth & Role Protection        │
                     │  - REST API Blueprints (Auth, News, etc) │
                     │  - Bleach HTML Sanitizer                 │
                     │  - APScheduler Background Jobs           │
                     └─────────────┬───────────────────┬────────┘
                                   │                   │
                  External NewsAPI │                   │ Parameterized SQL
                     (with Cache)  │                   │ (Socket / TCP)
                     ┌─────────────▼──────┐     ┌──────▼──────────────────┐
                     │ External News API  │     │   MySQL Database 8.0    │
                     │ / Curated Fallback │     │  (dailyscope database)  │
                     └────────────────────┘     └─────────────────────────┘
```

---

## 5. Folder Structure

```
DailyScope/
├── backend/
│   ├── app/
│   │   ├── __init__.py               # Flask app factory, CORS, Blueprints, error handlers
│   │   ├── config.py                 # Configuration loader from environment variables
│   │   ├── db.py                     # MySQL connection manager & parameterized queries
│   │   ├── routes/
│   │   │   ├── auth_routes.py        # Registration, login, logout, profile, preferences
│   │   │   ├── dashboard_routes.py   # Aggregated metrics, activity stream, headlines
│   │   │   ├── news_routes.py        # Headlines feed, category filters, global search
│   │   │   ├── bookmark_routes.py    # Bookmark CRUD, duplicate validation, check status
│   │   │   ├── notes_routes.py       # Study notes CRUD, category listing, sanitization
│   │   │   ├── quiz_routes.py        # Question delivery, grading, attempt review
│   │   │   ├── calendar_routes.py    # Planner milestones CRUD, completion toggle
│   │   │   ├── notification_routes.py# In-app alerts, read status, clear notifications
│   │   │   └── progress_routes.py    # Progress metrics and Chart.js datasets
│   │   ├── services/
│   │   │   ├── news_service.py       # NewsAPI integration, caching, curated demo mode
│   │   │   ├── quiz_service.py       # Question selector, evaluation algorithm, scoring
│   │   │   └── notification_service.py # Alert generator, reminder scheduler logic
│   │   └── utils/
│   │       ├── auth_helpers.py       # Hash helpers, login_required decorator
│   │       └── sanitizer.py          # Bleach HTML sanitizer for Quill notes
│   ├── tests/
│   │   ├── conftest.py               # Test client & authentication fixtures
│   │   ├── test_auth.py              # Auth, duplicate check, route protection tests
│   │   ├── test_news.py              # Headline feed, category filtering, search tests
│   │   ├── test_bookmarks.py         # Bookmark CRUD, duplicate prevention tests
│   │   ├── test_notes.py             # Notes CRUD, sanitization, search tests
│   │   ├── test_quiz.py              # Quiz question delivery, grading tests
│   │   └── test_calendar_notifications.py # Planner, notification & chart tests
│   ├── init_db.py                    # One-command database initializer & seeder
│   ├── run.py                        # Backend server entry point
│   ├── requirements.txt              # Python dependencies
│   └── .env                          # Local backend environment variables
├── database/
│   ├── schema.sql                    # MySQL DDL table schema definitions
│   └── seed.sql                      # Pre-seeded users, 16 quiz questions, sample notes
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/
│   │   │   ├── Sidebar.jsx           # App sidebar with brand, navigation, badges
│   │   │   ├── Navbar.jsx            # Top navbar, search, notifications, dark toggle
│   │   │   ├── NewsCard.jsx          # Article card with thumbnail & bookmark toggle
│   │   │   ├── CategoryCard.jsx      # Domain card with icon & article counts
│   │   │   ├── StatCard.jsx          # Metric cards with icons & progress
│   │   │   ├── LoadingSpinner.jsx    # Polished loading state
│   │   │   ├── EmptyState.jsx        # Standardized empty states with action triggers
│   │   │   └── QuillEditor.jsx       # Quill rich-text editor wrapper
│   │   ├── context/
│   │   │   ├── AuthContext.jsx       # Global user session context & state
│   │   │   └── ThemeContext.jsx      # Global light/dark theme manager
│   │   ├── pages/
│   │   │   ├── Dashboard.jsx         # Primary personalized student dashboard
│   │   │   ├── News.jsx              # News feed with search, category pills, pagination
│   │   │   ├── Categories.jsx        # Syllabus categories browsing page
│   │   │   ├── Bookmarks.jsx         # Saved articles repository
│   │   │   ├── Notes.jsx             # Notes manager with Quill editor & jsPDF export
│   │   │   ├── Quiz.jsx              # Interactive multiple-choice quiz session
│   │   │   ├── QuizResults.jsx       # Accuracy score, breakdown & detailed explanations
│   │   │   ├── Calendar.jsx          # Study planner monthly matrix & milestones
│   │   │   ├── Notifications.jsx     # Notifications center
│   │   │   ├── Progress.jsx          # Accuracy analytics & Chart.js visualizations
│   │   │   ├── Profile.jsx           # User settings, password, notification preferences
│   │   │   ├── Login.jsx             # Login screen with demo autofill button
│   │   │   └── Register.jsx          # Account registration with validation
│   │   ├── services/
│   │   │   ├── api.js                # Axios instance with credentials & interceptors
│   │   │   ├── authService.js        # Authentication API calls
│   │   │   ├── newsService.js        # News and bookmark API calls
│   │   │   ├── notesService.js       # Notes CRUD API calls
│   │   │   └── quizService.js        # Quiz, calendar, notification, progress API calls
│   │   ├── index.css                 # Custom CSS design system, dark mode variables
│   │   ├── App.jsx                   # React Router switchboard & protected routes
│   │   └── main.jsx                  # Application entry point
│   ├── index.html                    # Root HTML document
│   ├── package.json                  # Node dependencies and scripts
│   └── vite.config.js                # Vite build and development proxy configuration
├── .env.example                      # Template environment variables
├── .gitignore                        # Git exclusion rules
├── package.json                      # Root workspace scripts
└── README.md                         # Project documentation
```

---

## 6. Ubuntu Installation & Setup Instructions

Follow these step-by-step instructions to set up and run DailyScope on an Ubuntu machine.

### Prerequisites
Ensure standard build packages, Python 3.10+, Node.js (v18+), npm, and MySQL 8.0 are installed:
```bash
sudo apt update
sudo apt install -y python3 python3-pip python3-venv nodejs npm mysql-server
```

---

## 7. MySQL Setup & Database Initialization

1. Start the MySQL service:
```bash
sudo systemctl start mysql
```

2. Initialize the DailyScope schema and seed data using the automated initializer:
```bash
cd /home/user/Projects/DailyScope
python3 -m venv venv
source venv/bin/activate
pip install -r backend/requirements.txt
python backend/init_db.py
```

*Alternatively, initialize directly using the MySQL CLI:*
```bash
mysql -u root -p < database/schema.sql
mysql -u root -p < database/seed.sql
```

---

## 8. News API Configuration

DailyScope supports live news retrieval from **NewsAPI.org**:
1. Register for a free API key at [NewsAPI.org](https://newsapi.org).
2. Open `backend/.env` (or export the environment variable):
```bash
NEWS_API_KEY=your_actual_newsapi_key_here
```
3. Restart the backend server. The application will immediately switch to live external headline retrieval.

> [!NOTE]
> If `NEWS_API_KEY` is not provided, DailyScope automatically operates in **Curated Demonstration Mode**. It serves verified current affairs articles across all 8 domains without inventing fake news, clearly tagged with an informational banner.

---

## 9. Environment Variables

Create `.env` from `.env.example`:
```bash
cp .env.example backend/.env
```

| Variable | Default Value | Description |
|---|---|---|
| `SECRET_KEY` | `dailyscope-secret-key-dev-2026` | Flask session cookie encryption secret |
| `FLASK_ENV` | `development` | Flask runtime environment (`development` or `production`) |
| `FLASK_PORT` | `5000` | Port for the backend REST API |
| `MYSQL_HOST` | `127.0.0.1` | MySQL server host address |
| `MYSQL_PORT` | `3306` | MySQL server port |
| `MYSQL_UNIX_SOCKET` | `/tmp/mysqlrun/mysql.sock` | Optional Unix domain socket path |
| `MYSQL_USER` | `root` | Database username |
| `MYSQL_PASSWORD` | *(empty)* | Database password |
| `MYSQL_DB` | `dailyscope` | Database name |
| `NEWS_API_KEY` | *(empty)* | Optional NewsAPI.org API key |
| `CORS_ORIGINS` | `http://localhost:5173,http://127.0.0.1:5173` | Allowed frontend origins for CORS credentials |

---

## 10. How to Run the Backend

Activate your virtual environment and start the Flask API:
```bash
cd /home/user/Projects/DailyScope
source venv/bin/activate
python backend/run.py
```
Expected output:
```
Starting DailyScope Backend API server on port 5000 (debug=True)...
 * Running on http://127.0.0.1:5000
```

Verify backend health:
```bash
curl http://127.0.0.1:5000/api/health
# Returns: {"service": "DailyScope API", "status": "healthy", "version": "1.0.0"}
```

---

## 11. How to Run the Frontend

In a new terminal window, start the Vite development server:
```bash
cd /home/user/Projects/DailyScope/frontend
npm run dev
```
Expected output:
```
  VITE v5.4.21  ready in 611 ms

  ➜  Local:   http://localhost:5173/
  ➜  Network: http://10.49.88.119:5173/
```

Open your browser and navigate to:
**`http://localhost:5173/`**

### Pre-Configured Demo Credentials:
- **Username / Email**: `demo_aspirant` or `aspirant@dailyscope.edu`
- **Password**: `password123`
*(A convenient "Auto-fill Demo Credentials" button is present on the login screen for one-click authentication during evaluation).*

---

## 12. How to Run Automated Tests

DailyScope includes a comprehensive automated test suite covering authentication, news aggregation, bookmarking, rich-text note operations, quiz grading algorithms, calendar events, and notifications.

Run the test suite with `pytest`:
```bash
cd /home/user/Projects/DailyScope
source venv/bin/activate
PYTHONPATH=backend pytest backend/tests -v
```

All 23 automated tests should pass:
```
backend/tests/test_auth.py ................. [ 30%]
backend/tests/test_bookmarks.py ....         [ 39%]
backend/tests/test_calendar_notifications.py  [ 52%]
backend/tests/test_news.py .........         [ 78%]
backend/tests/test_notes.py ...              [ 86%]
backend/tests/test_quiz.py .....             [100%]
======================== 23 passed in 1.35s ========================
```

---

## 13. Known Limitations & Production Recommendations

1. **Free Tier NewsAPI Restrictions**:
   - The free Developer Tier of NewsAPI restricts requests strictly to `localhost` and limits requests to articles published within the last 30 days. DailyScope includes caching and fallback to prevent hitting free rate limits.
2. **Session Security in Production**:
   - In production deployments under HTTPS, ensure `SESSION_COOKIE_SECURE = True` in `config.py` and serve Flask through a production WSGI server such as `gunicorn -w 4 -b 0.0.0.0:5000 "app:create_app()"`.
3. **Database Migration Tooling**:
   - For expanding schema changes over long-term iterations, consider integrating Alembic or Flask-Migrate.

---

## 14. License

This project is developed for portfolio and academic demonstration. Open for educational and non-commercial usage.
