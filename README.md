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
