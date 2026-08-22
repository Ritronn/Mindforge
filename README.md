# MindForge Focus System (Onigiri)

MindForge is an advanced, AI-powered productivity ecosystem designed to help students and professionals conquer digital distractions, build habits, and focus intensely on their goals.

## Architecture Workflow
The application operates across multiple interconnected platforms:
- **Web App (Vite/React)**: The central dashboard for analytics, habits, and focus rooms.
- **Browser Extension (Chrome API)**: Runs locally to analyze page content and enforce blocklists.
- **Mobile PWA (Django/Capacitor)**: A companion web app that tracks mobile usage and distraction signals.
- **Node.js/Express Backend**: Acts as the central nervous system, connecting the React web app, browser extension, and mobile Django app via WebSockets.

---

## 1. Machine Learning Models & Unique Concepts

### KNN Classifier (K-Nearest Neighbors)
- **Where it is used**: `extension/ml/knnClassifier.js`
- **What it does**: Learns from user feedback. When a user marks a page as a "distraction" or "productive", the KNN model stores the feature vector. Future pages are comparaed using **distance-weighted voting (Cosine Similarity)**.
- **Unique Concept**: **Goal-Contextual Weighting**. The model gives 2x weight to historical examples that were labeled under a similar session goal (e.g., studying "cybersecurity" vs "math").

### Multinomial Naive Bayes Classifier
- **Where it is used**: `extension/ml/naiveBayes.js`
- **What it does**: Pre-trained on a curated dataset to immediately classify text/webpage content into `productive`, `distraction`, or `neutral` categories using Laplace smoothing.

### Meta Feature Extraction (TF-IDF + Heuristics)
- **Where it is used**: `extension/ml/featureExtractor.js`
- **What it does**: Instead of relying purely on word frequencies, the system builds a sparse TF vector and appends **10 Meta Features**.
- **Unique Concept**: It uses heuristics to classify media types (`video`, `audio`, `interactive`) and computes **Goal Relevance** using fuzzy substring and prefix matching.

### LLM-Based Zero-Shot Classification
- **Where it is used**: `core/server.js` (Backend API `/ai-classify-content` and `/ai-classify-tasks`)
- **What it does**: Uses Groq (LLaMA 3.1) / Gemini APIs. 
  - For web content: It evaluates if a specific page directly aligns with the *current session goal* (`GOAL_RELEVANT`), is just educational (`STUDY_RELATED`), or is a pure `DISTRACTION`.
  - For tasks: Automatically categorizes tasks into the Eisenhower Matrix.

---

## 2. Mobile Connection (Progressive Web App - PWA)

A major highlight is the seamless Mobile integration via a PWA.

**How does the QR open the web app on mobile?**
1. The desktop web app generates a QR code containing a unique **Session ID**.
2. When the user scans the QR code with their mobile phone, it opens the **Django-served PWA URL**.
3. The PWA immediately establishes a WebSocket connection to the Django backend.
4. Django then alerts the Node.js Express server (`core/server.js` starts a Bridge), which broadcasts the `mobile_connected_notification` to the desktop web app. The desktop UI instantly updates to show the phone is connected.

**How does the website know if the phone's connection is foreground or background?**
The PWA uses mobile web APIs (like the Page Visibility API or Service Workers) to monitor its state. When the user switches apps or minimizes the browser, the PWA sends a `raw_mobile_signal` or a `device_disconnected` event over its WebSocket. The Django bridge forwards this to the desktop app, which immediately registers the phone as "distracted" or "backgrounded" and triggers a distraction alert (e.g., desktop notification).

---

## 3. The PIP Window & Cross-Component Communication

The **PIP (Picture-in-Picture) Window** (`renderer/src/components/FocusPiP.jsx`) is a small, always-on-top floating timer that displays the current session elapsed time, goal, mode, and live focus score.

**What does it do exactly?**
It uses the modern Chrome **Document Picture-in-Picture API** (Chrome 116+) to open a borderless, floating HTML window that stays on top of all other desktop applications. It ensures the user always sees their focus score, even when navigating away from the main MindForge dashboard.

**How do the Extension, PIP window, and Mobile App communicate?**
1. **Mobile App → Server**: Phone sends WebSocket messages to the Django backend, bridged to the Express server.
2. **Extension → Server**: The extension tracks browsing and uses HTTP `POST` to send analytics and content classification requests to the Express server.
3. **Server → Web App**: The Express server aggregates mobile signals, extension data, and ML classifications, broadcasting a unified state (`tick`, `score`, `event`) via WebSockets to the React frontend.
4. **Web App → PIP Window**: The React frontend receives these updates and uses a native browser **BroadcastChannel API** (`mindforge-pip`) to seamlessly pass the live score, timer ticks, and progress to the isolated PIP window HTML document without needing a full server roundtrip.

---

## 4. Web App Features

### Focus Room
**What is it?** A virtual, collaborative study space where friends can join using a unique 6-character room code.
**Technologies & Creation:**
- **Creation Workflow**: A user enters their name and a room name in the React frontend (`FocusRoom.jsx`). An API call (`/room/create`) creates an entry in Supabase via the Express server.
- **Real-Time Sync**: Instead of heavy WebSockets, it uses an efficient 5-second polling interval (`startPolling`) to fetch updated member lists from Supabase.
- **Leaderboard & Engagement**: Members are ranked by their live focus score. Users can send quick emoji reactions (👍, 🔥) to encourage others, creating a gamified, social study environment.
- **Invites**: Users can share the room via an integrated `mailto:` email invite system.

### Daily Habits
**What is it?** A structured daily routine builder (`DailyHabits.jsx`) to enforce non-digital wellness.
- **Integrated Timers**: It includes circular, animated 5-minute timers for reading and guided breathing/meditation.
- **Ambient Audio**: Automatically plays soothing background rain audio when a timer starts.
- **AI-Curated Reading**: MindForge queries the top recorded session goal from analytics and uses a Web Scraper (`scraperApi` hitting Dev.to) to automatically fetch three fresh, relevant articles for the user's 5-minute reading habit.
- **Habit Streak (30-day)**: A visual GitHub-style contribution graph that lights up (and animates with an interactive "pop" when clicked) as daily requirements are met.

### Eisenhower Matrix
**What is it?** An intelligent task management system (`EisenhowerMatrix.jsx`) that sorts tasks into four quadrants: Do First, Schedule, Delegate, and Eliminate.
- **AI Auto-Classification**: Users can bulk-paste tasks. Clicking "Auto-Classify" sends the tasks to the backend, where an LLM (Gemini or Groq) categorizes them into the correct quadrant based on urgency and importance.
- **Interactive UI**: Supports drag-and-drop between quadrants.
- **Google Calendar Sync**: Integrates with the Google Calendar API to sync tasks, allowing users to export their "Schedule" tasks directly into their personal calendar.
