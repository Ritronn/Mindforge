<div align="center">

# 🧠 MindForge

### AI-Powered Productivity Ecosystem

*Conquer digital distractions • Build focus habits • Study smarter*

[![Node.js](https://img.shields.io/badge/Node.js-18+-339933?logo=node.js&logoColor=white)](https://nodejs.org/)
[![React](https://img.shields.io/badge/React-19-61DAFB?logo=react&logoColor=black)](https://react.dev/)
[![Electron](https://img.shields.io/badge/Electron-Desktop-47848F?logo=electron&logoColor=white)](https://www.electronjs.org/)
[![Chrome Extension](https://img.shields.io/badge/Chrome-Extension_MV3-4285F4?logo=googlechrome&logoColor=white)](https://developer.chrome.com/docs/extensions/mv3/)
[![Django](https://img.shields.io/badge/Django-4.2-092E20?logo=django&logoColor=white)](https://www.djangoproject.com/)
[![Supabase](https://img.shields.io/badge/Supabase-PostgreSQL-3ECF8E?logo=supabase&logoColor=white)](https://supabase.com/)

<!-- Add a hero screenshot here -->
<!-- ![MindForge Dashboard](images/dashboard.png) -->

</div>

---

## 📖 Table of Contents

- [Overview](#-overview)
- [Key Features](#-key-features)
- [Tech Stack](#-tech-stack)
- [Architecture](#-architecture)
- [Project Structure](#-project-structure)
- [Getting Started](#-getting-started)
  - [Prerequisites](#prerequisites)
  - [Installation](#installation)
  - [Environment Variables](#environment-variables)
  - [Database Setup](#database-setup)
  - [Running the App](#running-the-app)
- [Chrome Extension Setup](#-chrome-extension-setup)
- [Mobile PWA Setup](#-mobile-pwa-setup)
- [How It Works](#-how-it-works)
  - [Focus Sessions & Scoring](#focus-sessions--scoring)
  - [ML Classification Pipeline](#ml-classification-pipeline)
  - [PiP Timer & Cross-Component Communication](#pip-timer--cross-component-communication)
- [Screenshots](#-screenshots)
- [API Reference](#-api-reference)
- [Troubleshooting](#-troubleshooting)
- [Contributing](#-contributing)
- [License](#-license)

---

## 🌟 Overview

**MindForge** is a multi-platform productivity system that combines real-time system monitoring, AI-powered content classification, and collaborative study rooms to help students and professionals maintain deep focus.

It operates across **five interconnected platforms**:

| Platform | Technology | Purpose |
|----------|-----------|---------|
| 🌐 **Web App** | React / Vite | Central dashboard — analytics, habits, rooms |
| 🖥️ **Desktop App** | Electron | Native OS features — system tray, app monitoring |
| 🔌 **Chrome Extension** | Manifest V3 | Browser-level content analysis & distraction blocking |
| 📱 **Mobile PWA** | Django / Channels | Phone tracking companion via QR code |
| ⚙️ **Backend Server** | Node.js / Express | Central nervous system — REST + WebSockets |

---

## ✨ Key Features

### 🎯 Focus Sessions
- **Two modes**: Basic (notifications) and Exam (force-kills distraction apps)
- **Real-time scoring** every 10 seconds (0–100) based on productive time, app switches, and idle time
- Session goal setting with AI-validated allowed app whitelist
- Break system with 20-minute cap and spiral detection alerts

### 🤖 AI/ML Integration
- **Server-side LLMs**: Groq (LLaMA 3.1 8B) and Google Gemini (2.0 Flash Lite) for content and task classification
- **Client-side ML**: Custom KNN classifier with goal-contextual weighting, Multinomial Naive Bayes, and TF-IDF feature extraction — all running locally in the Chrome extension
- **3-tier content classification**: `GOAL_RELEVANT` → `STUDY_RELATED` → `DISTRACTION`

### 🔌 Chrome Extension
- Manifest V3 service worker architecture
- Analyzes every page via Readability.js + custom DOM feature extraction
- Multi-model classification combining KNN, Naive Bayes, domain tiers, and LLM
- Injects visual blocking overlay on distraction pages
- Per-tab active time tracking

### 👥 Focus Rooms
- Virtual collaborative study rooms with 6-character join codes
- Real-time leaderboard ranked by live focus score
- Emoji reactions (👍, 🔥) for social encouragement
- Email invite system

### 📋 Eisenhower Matrix
- AI-powered task auto-classification into 4 quadrants (Do First, Schedule, Delegate, Eliminate)
- Bulk-paste tasks → LLM sorts them automatically
- Drag-and-drop task management
- **Google Calendar sync** via OAuth2

### 🧘 Daily Habits
- 3 daily habits: Reading, Meditation, Focus Session
- Animated 5-minute circular timers with ambient rain audio
- AI-curated reading articles scraped from Dev.to based on your top session goal
- 30-day GitHub-style habit streak visualization

### 🖼️ PiP (Picture-in-Picture) Timer
- Always-on-top floating timer using Chrome Document PiP API (Chrome 116+)
- Displays session timer, goal, mode, and live focus score
- Visible over **all desktop applications** including non-browser windows
- BroadcastChannel API for seamless React ↔ PiP communication

### 📱 Mobile Integration
- QR code scan → opens Django PWA on phone
- WebSocket bridge: Django ↔ Express for real-time phone state forwarding
- Detects phone background/foreground state for distraction alerts

### 📊 Analytics & Visualization
- 365-day GitHub-style contribution heatmap
- Deep Work Ramp with progressive daily targets
- Focus Debt tracking (carry-over from missed goals)
- Per-site and content-type breakdowns
- Session history with detailed analytics

### 📧 Daily Email Reports
- Automated at 6 PM IST via node-cron
- Beautiful HTML email with avg score, deep work minutes, focus vs distraction bars
- Day-over-day comparison with delta arrows
- Motivational messages based on performance

---

## 🛠️ Tech Stack

### Backend
| Technology | Version | Purpose |
|-----------|---------|---------|
| Node.js | 18+ | Runtime |
| Express.js | 4.18 | REST API server (port 39871) |
| WebSocket (`ws`) | 8.x | Real-time bidirectional communication |
| Supabase JS | 2.39 | Cloud PostgreSQL + Auth |
| Groq SDK | — | LLaMA 3.1 8B inference |
| Google Gemini | 2.0 Flash Lite | Task auto-classification |
| Google APIs | 171 | Calendar sync (OAuth2) |
| Nodemailer | 8.x | Gmail SMTP daily reports |
| node-cron | 4.x | Scheduled tasks |
| active-win | 7.x | Foreground app detection (Electron) |

### Frontend
| Technology | Version | Purpose |
|-----------|---------|---------|
| React | 19.2 | UI framework |
| Vite | 8.0 | Build tool & dev server (port 5174) |
| Tailwind CSS | 4.2 | Styling |
| Recharts | 3.8 | Charts & data visualization |
| react-router-dom | 7.13 | Client-side routing |
| tsparticles | 3.9 | Particle effects |

### Chrome Extension
| Technology | Purpose |
|-----------|---------|
| Manifest V3 | Extension architecture |
| KNN Classifier (custom) | Learns from user feedback with cosine similarity |
| Naive Bayes (custom) | Pre-trained text classification |
| TF-IDF + Heuristics | Feature extraction with 10 meta-features |
| Readability.js | Clean article text extraction |

### Mobile PWA
| Technology | Version | Purpose |
|-----------|---------|---------|
| Django | 4.2 | Web framework |
| Django Channels | 4.3 | WebSocket support (ASGI) |
| Daphne | 4.2 | ASGI server |
| Redis | 7.3 | Channel layer backend |

### Database
| Technology | Purpose |
|-----------|---------|
| Supabase (PostgreSQL) | Cloud database with Row Level Security |

---

## 🏗️ Architecture

![MindForge Architecture](images/Archi.png)

---




## 🚀 Getting Started

### Prerequisites

- **Node.js** 18+ and **npm**
- **Python** 3.10+ (for Mobile PWA — optional)
- **Redis** server (for Mobile PWA — optional)
- **Google Chrome** (for the extension)
- A **Supabase** project (free tier works)
- API keys for **Groq** and/or **Google Gemini** (for AI features)

### Installation

1. **Clone the repository**
   ```bash
   git clone https://github.com/yourusername/mindforge.git
   cd mindforge
   ```

2. **Install backend dependencies**
   ```bash
   npm install
   ```

3. **Install frontend dependencies**
   ```bash
   cd renderer
   npm install
   cd ..
   ```

4. **(Optional) Install mobile PWA dependencies**
   ```bash
   cd mindy/PWA\ 1/PWA2
   pip install -r requirements.txt
   cd ../../..
   ```

### Environment Variables

Create a `.env` file in the project root:

```env
# ─── Required ────────────────────────────────
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key

# ─── AI Classification ──────────────────────
GROQ_API_KEY=your-groq-api-key
GEMINI_API_KEY=your-gemini-api-key          # Optional (fallback to Groq)

# ─── Google Calendar Sync (Optional) ────────
GOOGLE_CLIENT_ID=your-client-id
GOOGLE_CLIENT_SECRET=your-client-secret

# ─── Daily Email Reports (Optional) ─────────
SMTP_USER=your-email@gmail.com
SMTP_PASS=your-gmail-app-password
```

> **Note**: For Gmail SMTP, you'll need to generate an [App Password](https://support.google.com/accounts/answer/185833) (requires 2FA enabled on your Google account).

### Database Setup

1. Create a new **Supabase** project at [supabase.com](https://supabase.com)

2. Run the schema SQL in the Supabase SQL Editor:
   ```
   Open supabase_schema.sql → Copy → Paste in Supabase SQL Editor → Run
   ```

3. **(Optional)** Seed demo data:
   ```bash
   npm run seed
   ```

4. **(Optional)** Run migrations if upgrading:
   ```bash
   node migrate.js
   node migrate-email.js
   ```

### Running the App

| Command | Description |
|---------|-------------|
| `npm start` | Run both frontend (Vite) and backend (Express) concurrently |
| `npm run server` | Backend server only (`node webServer.js`) |
| `npm run ui` | Frontend dev server only (`cd renderer && npm run dev`) |
| `npm run build` | Build frontend for production |
| `npm run seed` | Insert 7 days of demo data into Supabase |

**Default ports:**
- `http://localhost:5174` — Web App (Vite)
- `http://localhost:39871` — Backend API + WebSocket
- `http://localhost:8000` — Mobile PWA (Django, optional)

```bash
# Quick start (recommended)
npm start
```

Then open [http://localhost:5174](http://localhost:5174) in your browser.

---

## 🔌 Chrome Extension Setup

1. Open Chrome and navigate to `chrome://extensions/`
2. Enable **Developer mode** (top-right toggle)
3. Click **Load unpacked**
4. Select the `extension/` directory from this project
5. The MindForge extension icon will appear in your toolbar
6. Click the icon to connect to a running focus session

> **Important**: The backend server must be running (`npm run server` or `npm start`) for the extension to communicate with MindForge.

---

## 📱 Mobile PWA Setup

The mobile companion requires a running Django server with Redis:

1. **Start Redis**
   ```bash
   redis-server
   ```

2. **Start Django**
   ```bash
   cd mindy/PWA\ 1/PWA2
   daphne -b 0.0.0.0 -p 8000 pwa.asgi:application
   ```

3. **Connect from phone**: During an active focus session, the web app generates a QR code. Scan it with your phone to open the mobile PWA and begin phone tracking.

---

## 🔬 How It Works

### Focus Sessions & Scoring

Every **10 seconds** during an active session, the Focus Scorer calculates a real-time score (0–100):

```
Score = Base Score + Productive Bonus − App Switch Penalty − Idle Penalty

Where:
  Base Score       = (productive_time / total_time) × 100
  Productive Bonus = +5 points if productive ratio > 80%
  Switch Penalty   = −2 points per app switch (context switching cost)
  Idle Penalty     = −(idle_time / total_time) × 20
```

**Spiral Detection**: If the score drops ≥15 points for 2 consecutive cycles, MindForge triggers an alert.

**Exam Mode**: If a distraction app is in the foreground for >2 minutes, MindForge force-kills it via `taskkill`.

### ML Classification Pipeline

The Chrome extension uses a **multi-model ensemble** to classify web content:

```
Page Load → Readability.js extracts text
         → TF-IDF + 10 meta-features → Feature Vector
         → ┌─ KNN (user feedback history, goal-weighted)
           ├─ Naive Bayes (pre-trained)
           ├─ Domain Tier Lookup (hardcoded lists)
           └─ LLM Zero-Shot (Groq/Gemini, server-side)
         → Weighted vote → Final classification
         → If DISTRACTION → Inject blocking overlay
```

**Goal-Contextual Weighting**: The KNN classifier gives **2× weight** to historical examples labeled under a similar session goal (e.g., studying "cybersecurity" vs "math"), making it adapt to different study subjects.

### PiP Timer & Cross-Component Communication

```
📱 Phone → WS → Django → WS Bridge → Express Server
🔌 Extension → HTTP POST → Express Server
                              ↓
                    Express aggregates all data
                    Broadcasts via WebSocket
                              ↓
                    React Web App receives updates
                              ↓
                    BroadcastChannel API ("mindforge-pip")
                              ↓
                    PiP floating window updates
                    (visible over ALL desktop apps)
```

---

## 📸 Screenshots

### Dashboard
![Dashboard](images/dashboard.jpeg)

### Focus Session
![Focus Session](images/focus-session.jpeg)

### Chrome Extension Popup
![Extension Popup](images/extension-popup.jpeg)

### Focus Session — Mobile QR Connection
![Session QR](images/session-qr.jpeg)

### Pomodoro Timer
![Pomodoro Timer](images/pomodoro.jpeg)

### Daily Habits
![Daily Habits](images/daily-habits.jpeg)

### Analytics
![Analytics](images/analytics.jpeg)

### Eisenhower Matrix
![Eisenhower Matrix](images/eisenhower-matrix.jpeg)

### Daily Email Reports
![Email Reports](images/email-reports.jpeg)

---

## 📡 API Reference

The Express server runs on port **39871** and exposes the following endpoints:

### Session Management
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/start` | Start a new focus session |
| POST | `/stop` | Stop the active session |
| POST | `/pause` | Pause the current session |
| POST | `/resume` | Resume a paused session |
| GET | `/status` | Get current session status |

### AI Classification
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/ai-validate` | Validate if an app is productive for a goal |
| POST | `/ai-classify-content` | Classify web content (3-tier) |
| POST | `/ai-classify-tasks` | Auto-categorize Eisenhower Matrix tasks |

### Focus Rooms
| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/room/create` | Create a new focus room |
| POST | `/room/join` | Join an existing room by code |
| GET | `/room/:id/members` | Get room members and scores |

### Analytics & Data
| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/sessions` | Get session history |
| GET | `/analytics` | Get analytics data |
| GET | `/habits` | Get daily habits status |
| POST | `/events` | Log a system/browser event |

### WebSocket Events
| Event | Direction | Description |
|-------|-----------|-------------|
| `tick` | Server → Client | Session timer update |
| `score` | Server → Client | Updated focus score |
| `event` | Both | System/browser activity event |
| `mobile_connected_notification` | Server → Client | Phone connected via QR |
| `raw_mobile_signal` | Django → Server | Phone state change |

---

## 🔧 Troubleshooting

### Server won't start
- Ensure `.env` file exists with valid `SUPABASE_URL` and `SUPABASE_ANON_KEY`
- Check that port `39871` is not already in use
- Run `npm install` in both root and `renderer/` directories

### Vite dev server errors
```bash
cd renderer
npm install
npm run dev
```

### Extension not connecting
- Verify the backend server is running on port `39871`
- Check that the extension has permissions for `http://localhost:39871/*`
- Reload the extension from `chrome://extensions/`

### System Watcher not detecting apps
- Only works on **Windows** (uses PowerShell Win32 APIs)
- Requires desktop/Electron mode for `active-win` functionality

### Email reports not sending
- Ensure `SMTP_USER` and `SMTP_PASS` are set in `.env`
- Use a [Gmail App Password](https://support.google.com/accounts/answer/185833), not your regular password
- Check that 2FA is enabled on the Google account

---


