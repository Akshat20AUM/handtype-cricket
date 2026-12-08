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
