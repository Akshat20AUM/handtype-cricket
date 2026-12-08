### `README.md`

```markdown
# 🏏 The HandType Cricket

A browser-based, single-player hand cricket game built from the ground up with vanilla HTML, CSS, and JavaScript—designed with clean separation of concerns, zero external frameworks, and a full cloud-native deployment roadmap.

> **Status:** Active Development (Phase 1 — Core Browser Engine)

---

## 📖 Overview

Inspired by the classic playground finger game, **The HandType Cricket** pits you against a fair, independent CPU opponent in a battle of nerve and prediction. Instead of showing fingers, you type or click numbers from `0` to `6`. Both picks lock in and reveal simultaneously—no hidden bias, no rubber-banding.

Built as an end-to-end portfolio project, the codebase starts as a modular static web app and scales into a containerized full-stack application with automated CI/CD, managed authentication, persistent match telemetry, and Infrastructure as Code.

---

## 🎮 Game Rules & Modes

### Core Rules
1. **The Toss:** Call **Heads** or **Tails**. The coin flips randomly, and the winner chooses to **Bat** or **Bowl** first.
2. **Simultaneous Picks:** Every ball, you and the CPU independently select an integer from `0` to `6`. Both numbers are revealed together after a brief countdown.
3. **Scoring & Outs:**
   - **Numbers Match (e.g., `4` vs `4`, or `0` vs `0`):** The batter is **OUT**.
   - **Numbers Differ:** The batter's chosen number is added to their innings total.
4. **Two-Innings Chase:** The 1st innings sets the target. Roles then swap for the 2nd innings, which runs until the chasing side surpasses the target or gets bowled out.

### Game Modes
| Mode | Rules & Win Condition |
| :--- | :--- |
| **Classic** | Endless innings until the batter gets out. Highest total across two innings wins. |
| **Timed (60s)** | Score as many runs as possible before the 60-second clock expires. |
| **Super Over** | High-pressure 6-ball shootout to maximize your score. |

---

## ✨ Planned Features

- **Tactile Game Feel:** Countdown pick reveals, screen shake and red flash on `OUT`, ticking score counters, `6`-run celebrations, dynamic commentary, and synthesized/sampled Web Audio effects.
- **Stadium Themes:** Switch between **Day Stadium**, **Night Stadium**, and **Street Cricket** visual themes.
- **Granular Telemetry & Stats:** Every ball is recorded (`ball #`, `player pick`, `CPU pick`, `outcome`, `innings role`) to compute win rates, highest/average scores, most-picked numbers, and not-out streaks.
- **Review & Social Sharing:** Post-match ball-by-ball timeline strip and an HTML5 `<canvas>` score card generator downloadable as a PNG.
- **Cloud-Synced Accounts & Daily Challenge:** Managed authentication, persistent match history, and a server-generated daily target shared across all players.

---

## 🏗️ Architecture & Tech Stack

### Current (Frontend Core)
- **Markup & Styling:** Semantic HTML5 (`<section>`-based screen routing), modular CSS3 with custom properties for theming, and responsive mobile-first layouts.
- **Logic & State:** ES6+ JavaScript modules (`js/gameLogic.js` kept 100% pure and DOM-free for deterministic unit testing).
- **Audio & Graphics:** Browser Web Audio API with persistent mute state; HTML5 Canvas for shareable match cards.

### Target Cloud Architecture (Upcoming Phases)
- **Backend API:** Python (`FastAPI`) or `Node.js` REST service
- **Auth & Database:** Managed Auth (`AWS Cognito` / `Firebase Auth` / `Google Sign-In`) + `SQLite` (dev) $\rightarrow$ `PostgreSQL` / `DynamoDB` (prod)
- **DevOps & Infrastructure:** `Docker`, `GitHub Actions` (CI/CD), static frontend hosting + containerized API, `Terraform` (IaC), and cloud monitoring/cost alerts

---

## 📂 Project Structure

```text
handtype-cricket/
├── index.html              # Single-page screen containers (Start, Loading, Menu, Game, Result, History, Settings)
├── README.md               # Project overview, rules, architecture, and setup guide
├── ROADMAP.md              # Phased engineering checklist from MVP to Cloud/DevOps
├── .gitignore              # Excludes OS files, secrets, local DBs, and build artifacts
├── css/
│   ├── reset.css           # Cross-browser style normalization
│   ├── themes.css          # CSS variables for Day, Night, and Street themes
│   └── main.css            # Responsive grid/flex layouts, HUD, and keyframe animations
├── js/
│   ├── gameLogic.js        # Pure functions for RNG (0–6), toss, and run/out evaluation
│   ├── state.js            # Single source of truth for active match state & ball logs
│   ├── audio.js            # Asset preloader, SFX triggers, and persistent mute controller
│   ├── storage.js          # LocalStorage persistence layer (pre-backend)
│   └── app.js              # DOM bindings, screen router, and 0–6 keyboard listeners
├── assets/
│   ├── audio/              # Royalty-free SFX (bat hit, crowd cheer, OUT groan) & BGM
│   └── images/             # Custom badges, theme visuals, and UI icons
└── tests/
    └── gameLogic.test.js   # Unit tests verifying core rules and edge cases (e.g., 0 vs 0 = OUT)

```

---

## 🚀 Local Setup & Running

Because the app uses native ES Modules (`<script type="module">`), open it through a local HTTP server rather than `file://`:

```bash
# 1. Clone the repository
git clone [https://github.com/Akshat20AUM/handtype-cricket.git](https://github.com/Akshat20AUM/handtype-cricket.git)
cd handtype-cricket

# 2. Start a local server (pick one)
python -m http.server 8000
# OR using Node
npx serve .

```

Visit **`http://localhost:8000`** in your browser. Use on-screen buttons or keys **`0`–`6**` on your keyboard to play.

---

## 📄 Assets & Licensing

All audio and visual assets are sourced from royalty-free, commercial-safe libraries (Pixabay, Freesound, Kenney, Google Fonts) using original, non-trademarked team names and emblems.

```

---

### `ROADMAP.md`

```markdown
# 🗺️ Project Roadmap — The HandType Cricket

This roadmap tracks the end-to-end engineering lifecycle of **The HandType Cricket**, organized from a standalone playable browser MVP to a cloud-deployed, CI/CD-automated full-stack application.

---

## Phase 1: Pure Core Game Engine (Browser MVP)
*Goal: Build a complete, bug-free Classic match loop in the browser with zero login or backend dependencies.*

- [ ] **Pure Logic Module (`js/gameLogic.js`):**
  - [ ] Uniform random number generator (`0–6`) independent of player input
  - [ ] Coin toss generator (`heads` / `tails`)
  - [ ] Ball outcome evaluator (matching numbers = `OUT`, including `0 === 0`; non-matching = runs scored)
- [ ] **Match State Machine (`js/state.js`):**
  - [ ] Toss flow (call Heads/Tails $\rightarrow$ winner selects Bat or Bowl)
  - [ ] 1st Innings target setting & automatic role swap for 2nd Innings
  - [ ] Chase win/loss/tie resolution logic
- [ ] **Basic Playable UI:**
  - [ ] Number input buttons (`0–6`), live HUD (Score, Target, Innings, Balls), and simultaneous pick reveal display

---

## Phase 2: Screen Architecture, Controls & Responsiveness
*Goal: Deliver complete screen navigation, asset preloading, keyboard accessibility, and mobile support.*

- [ ] **Screen Router (`index.html` & `js/app.js`):**
  - [ ] Start screen, Loading screen, Main Menu, Game screen, Result screen, History screen, and Settings screen
- [ ] **Asset Preloader:**
  - [ ] Preload audio and image assets on startup with a live progress bar (`0–100%`)
- [ ] **Input & Layout Ergonomics:**
  - [ ] Keyboard event listeners (`0–6` number keys) synced with on-screen buttons
  - [ ] Mobile-first responsive layout (thumb-friendly number pad, clean portrait/landscape scaling)
  - [ ] Global Mute toggle persisted in `localStorage`

---

## Phase 3: Game Feel ("Juice") & Alternate Modes
*Goal: Elevate user experience with tactile feedback, audio-visual polish, and high-replayability modes.*

- [ ] **Reveal & Feedback Animations:**
  - [ ] Input lock-in with short countdown before simultaneous number reveal
  - [ ] Button press glow, ticking score counter, screen shake + red flash on `OUT`, and celebration burst on `6`
  - [ ] Smooth transitions between screens (CSS keyframes / optional GSAP)
- [ ] **Web Audio & Commentary (`js/audio.js`):**
  - [ ] Looping background music track
  - [ ] Contextual SFX: bat hit on pick, crowd cheer on `6`, groan on `OUT`
  - [ ] Dynamic commentary banner (e.g., *"What a shot!"*, *"Clean bowled!"*, *"Nervous nineties!"*)
- [ ] **Visual Themes (`css/themes.css`):**
  - [ ] Day Stadium, Night Stadium, and Street Cricket themes selectable in Settings
- [ ] **Additional Game Modes:**
  - [ ] **Timed Mode:** 60-second countdown timer reusing core ball logic
  - [ ] **Super Over Mode:** Strict 6-ball innings cap reusing core ball logic

---

## Phase 4: Telemetry, Analytics & Social Sharing
*Goal: Capture ball-level data locally to power stats, milestones, timelines, and shareable score cards.*

- [ ] **Granular Data Recording (`js/storage.js`):**
  - [ ] Ball log schema: `{ ballNumber, playerPick, cpuPick, runs, isOut, role }`
  - [ ] Match log schema: `{ id, mode, playerScore, cpuScore, target, result, timestamp, balls[] }`
- [ ] **Stats, Streaks & Achievements Engine:**
  - [ ] Match History list (e.g., `You 34 — CPU 28 | Won`)
  - [ ] Career stats: highest score, batting average, win rate %, most-used number (`0–6`)
  - [ ] Milestones & streaks: Half-century (`50`), Century (`100`), longest not-out streak
  - [ ] Unlockable badges: *Hat-trick of Sixes* (three `6`s in a row), *Veteran* (10 wins), *Duck Out* (`0` vs `0`)
- [ ] **Review & Export Features:**
  - [ ] Post-match scrollable ball-by-ball timeline strip
  - [ ] HTML5 `<canvas>` Score Share Card renderer with one-click PNG download/share

---

## Phase 5: Backend API, Auth & Daily Challenge
*Goal: Persist user profiles and match histories in the cloud and introduce server-driven daily challenges.*

- [ ] **REST API Service:**
  - [ ] Scaffold backend using Python (`FastAPI` / `Flask`) or `Node.js`
  - [ ] Endpoints: `POST /matches`, `GET /matches`, `GET /stats`, `GET /daily-challenge`
- [ ] **Authentication & Database:**
  - [ ] Integrate managed auth (`AWS Cognito`, `Firebase Auth`, or `Google Sign-In`)
  - [ ] Design relational/document schema for `Users`, `Matches`, and `Balls` (`SQLite` local $\rightarrow$ `PostgreSQL` / `DynamoDB` in cloud)
- [ ] **Daily Challenge:**
  - [ ] Server-generated daily target seed (e.g., *"Chase 42 in Classic Mode"*) consistent for all players each UTC day

---

## Phase 6: Automated Testing, Cloud Deployment & DevOps
*Goal: Package, test, deploy, and monitor the application using industry-standard cloud practices.*

- [ ] **Automated Testing:**
  - [ ] Unit test suite (`tests/gameLogic.test.js`) covering toss, run accumulation, target chase termination, and `0–6` matching `OUT` rules
- [ ] **Containerization & Cloud Hosting:**
  - [ ] Write `Dockerfile` for the backend API
  - [ ] Deploy static frontend to cloud object storage / CDN and backend container to cloud compute
- [ ] **CI/CD Pipeline:**
  - [ ] Configure `GitHub Actions` workflow to run automated tests on every PR/push and auto-deploy `main`
- [ ] **Infrastructure & Observability (Bonus Polish):**
  - [ ] Provision cloud resources reproducibly using `Terraform`
  - [ ] Configure structured logging, health checks, billing/cost alerts, and basic load testing
  - [ ] Add gameplay demo GIF and architecture diagram to `README.md`

---

## 🔮 Future Backlog (v2.0+)
- [ ] **Real-Time Multiplayer:** WebSocket server holding both players' picks in escrow until reveal, with disconnect/timeout handling
- [ ] **Social & Leaderboards:** Friends list, friends-only leaderboard, and global high-score rankings
- [ ] **Webcam Gesture Input:** Computer-vision finger counting (`0–6`) via OpenCV + MediaPipe
- [ ] **Advanced Analytics:** Interactive heatmap of player number frequency and dismissal patterns
- [ ] **Accessibility & Localization:** Tournament bracket mode, Hindi & Marathi translations, Progressive Web App (PWA) offline install, and high-contrast/screen-reader modes

```
