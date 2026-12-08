# DriveSmart PH (Web Application)

A web-based driving simulator and reviewer for Philippine traffic rules, with accounts, a MySQL database, and four AI features.
Final project for IT 105 (Application Development and Emerging Technologies), BSIT 2B. Version 2.3.0.

**Live app: https://drivesmart-ph.vercel.app/**
Open the link on any phone, tablet, or computer. Nothing to install. Create an account and start practicing.

| Home | Simulator menu |
|---|---|
| ![Home](docs/images/02-home.png) | ![Simulator menu](docs/images/03-simulator.png) |

| Right-of-Way simulator | Lane Use simulator |
|---|---|
| ![Right-of-Way](docs/images/04-right-of-way.png) | ![Lane Use](docs/images/05-lane-use.png) |

| Result with AI Coach | Review with AI explanations |
|---|---|
| ![Result](docs/images/06-result.png) | ![Review](docs/images/07-review.png) |

| On a phone | On a phone |
|---|---|
| ![Phone home](docs/images/09-mobile-home.png) | ![Phone simulator](docs/images/10-mobile-simulator.png) |

## Contents

1. [Features](#1-features)
2. [Use the app online](#2-use-the-app-online)
3. [Run it on your own computer (for developers)](#3-run-it-on-your-own-computer-for-developers)
4. [Open the local app on a phone (same Wi-Fi)](#4-open-the-local-app-on-a-phone-same-wi-fi)
5. [Put your changes online (GitHub and Vercel)](#5-put-your-changes-online-github-and-vercel)
6. [Project structure](#6-project-structure)
7. [Database](#7-database)
8. [Accounts and security](#8-accounts-and-security)
9. [How the AI features work](#9-how-the-ai-features-work)
10. [Simulator rules](#10-simulator-rules)
11. [Settings in `.env`](#11-settings-in-env)
12. [API (for reference)](#12-api-for-reference)
13. [Tests](#13-tests)
14. [Editing questions](#14-editing-questions)
15. [Troubleshooting](#15-troubleshooting)
16. [Original Android version (Midterm)](#16-original-android-version-midterm)
17. [Credits](#17-credits)

## 1. Features

| Area | What it does |
|---|---|
| Accounts | Sign-up (first name, last name, username, password, security question), Login, **Forgot Password**, Logout, Edit Profile (name and security question), Clear Data, Delete Account |
| Simulator | 4 modules (Traffic Light, Pedestrian Crossing, Right-of-Way, Lane Use), 10 random questions per round, shuffled choices, a timer per question, Previous / Next, a Result screen, and a Review screen |
| Road Signs / Traffic Rules | Searchable road signs and 13 groups of traffic rules |
| FAQ | 30 questions and answers about accounts, the simulator, the AI features, and using the app (works before login too) |
| AI 1: Adaptive Practice | Picks more questions from the topics you recently got wrong |
| AI 2: AI Coach | Weak areas, recommended next module, Driver Readiness Level, and a "How is this computed?" guide |
| AI 3: AI Explanation | "Explain why (AI)" for every question in the Review, always in English, whether the answer was correct, incorrect, or timed out (uses Google Gemini, with a saved cache and an offline fallback) |
| AI 4: Ask DriveSmart | Chatbot for traffic rules and road signs |
| Phone and responsive | Works on phones, tablets, and desktops. Can be added to the Home screen (PWA). Settings shows the address of the website and a QR code that opens it |
| Login protection | 5 wrong passwords lock login, and the Log In page shows a live 5:00 countdown |

## 2. Use the app online

1. Open https://drivesmart-ph.vercel.app/ in any browser (Chrome, Edge, Firefox, Safari, or Samsung Internet).
2. Click **Create an account** and fill in the form (or log in if you already have an account).
3. Open **Simulator**, choose a module, and answer the 10 questions of the round.
4. Open **Review Answers** after the round and use **Explain why (AI)**. Ask **DriveSmart** anything about traffic rules and road signs.
5. Your progress is saved in your account. Log in on any other device to continue.

**Add to Home screen:** Android Chrome or Edge: menu > **Install app** (or **Add to Home screen**). iPhone Safari: **Share** > **Add to Home Screen**.

Good to know: if nobody used the app for a while, the first page load can take a few seconds because the server and the database wake up. After that it is fast. You need internet to log in, play, and save progress.

## 3. Run it on your own computer (for developers)

You do not need this to use the app. Use it when you want to run or edit the project on your own computer.

**What you need**

- **Node.js 18 or newer** (https://nodejs.org, LTS)
- **XAMPP** with **MySQL** (or any MySQL / MariaDB server)
- A modern browser
- Optional: a free **Gemini API key** from https://aistudio.google.com (the app still works without it, using the offline fallback)

**Setup (first time only)**

1. Open the **XAMPP Control Panel** and click **Start** next to **MySQL**.
2. Open a terminal inside this folder (in File Explorer type `cmd` in the address bar and press Enter).
3. Install the packages: `npm install`
4. Copy `.env.example` to `.env` (Windows: `copy .env.example .env`) and open it in Notepad.
   - Put your Gemini key in `LLM_API_KEY=`. Leave it empty to use the offline fallback.
   - The database values already match the XAMPP default (user `root`, empty password).
5. Start the app: `npm start`
6. Open http://localhost:3000

The server creates the database (`drivesmart_ph`), all tables, and loads the questions by itself the first time it starts. You do not have to import anything. (If you prefer phpMyAdmin, you can import `database/schema.sql` first. The server fills in the questions afterwards.)

Next time you only need steps 1, 2 and 5.

## 4. Open the local app on a phone (same Wi-Fi)

This section is only for the app that runs on your own computer. The online app opens on any phone with its link.

A phone cannot open `localhost` (on a phone that means the phone itself). It has to open the **network address of the computer**.

1. Start the app (`npm start`) and keep the black window open.
2. Connect the phone and the computer to the **same Wi-Fi** (not mobile data).
3. `npm start` prints the addresses, for example `Phone : http://192.168.1.5:3000 (Wi-Fi - try this one first)`. Open that address in the phone browser, or open **Settings > Share the app** and scan the QR code.

If the phone cannot open it, the usual causes are the Windows Firewall (right-click **allow-phone-access.bat** and choose **Run as administrator**, once), a wrong or virtual address (use the one marked "try this one first"), mobile data or a different Wi-Fi, a Wi-Fi that blocks devices from seeing each other (use the phone's hotspot), or a server that is not running.

## 5. Put your changes online (GitHub and Vercel)

The live app is deployed from the GitHub repository. Vercel hosts the website and the API, and a hosted MySQL-compatible database (TiDB Cloud Starter) stores the data. Vercel does not run MySQL.

**Update the live app (when the app is already deployed)**

1. In the GitHub repository, upload or edit the changed files (**Add file > Upload files**, then **Commit changes**).
2. Vercel deploys again by itself. Open the project in Vercel > **Deployments** and wait for **Ready** (about 1 to 2 minutes).
3. Open the live link and press `Ctrl + F5` to see the new version.

**First deployment (new Vercel project)**

1. Push this folder to a GitHub repository (do not upload `.env` or `node_modules`; `.gitignore` already skips them).
2. Create a **Starter** cluster on https://tidbcloud.com. Click **Connect**, set Connection Type to **Public**, click **Generate Password**, and copy the host, port (`4000`), user (with its prefix), and password.
3. On https://vercel.com, click **Add New > Project** and import the repository. Leave the framework and build settings as detected.
4. Add these environment variables, then click **Deploy**:

| Name | Value |
|---|---|
| `DB_HOST` | host from TiDB |
| `DB_PORT` | `4000` |
| `DB_USER` | user from TiDB (with the prefix, for example `abc123.root`) |
| `DB_PASSWORD` | password from TiDB |
| `DB_NAME` | `test` |
| `DB_SSL` | `true` |
| `LLM_API_KEY` | your Gemini API key (optional) |

HTTPS cookies and the proxy setting are turned on automatically on Vercel. The tables and the questions are created by the app on the first request. After you change an environment variable, redeploy (Deployments > the three dots > **Redeploy**). The full guide, with troubleshooting, is in **`docs/DEPLOY-VERCEL.md`**.

## 6. Project structure

```
server.js              Express app (exported for Vercel; npm start runs it locally)
vercel.json            Security headers for the static files on Vercel
.vercelignore          Files that Vercel does not need
.gitignore             Keeps .env and node_modules out of GitHub
allow-phone-access.bat Windows helper for the LOCAL app: allows phones on the same Wi-Fi through the firewall
server/
  config.js            Reads the .env settings
  db.js                MySQL connection (SSL for cloud databases), creates tables, loads questions
  auth.js              Sign-up, login, sessions, password hashing, login locks (saved in the database)
  quiz.js              Rounds, answers, results, review, AI explanation, chatbot, progress
  coach.js             All AI Coach and Adaptive Practice formulas
  knowledge.js         Built-in explanations (offline fallback)
  llm.js               Calls the Gemini API (with model fallback)
database/
  schema.sql           The database tables (for phpMyAdmin or reference)
  questions.json       The simulator questions (loaded into the database)
public/                What the browser loads (Vercel serves this folder directly)
  index.html, css/, img/, icons/, fonts/, manifest.webmanifest, sw.js
  js/core.js           Shared helpers (server calls, dialogs, routing)
  js/auth.js           Login, Sign-up, Forgot Password, Edit Profile screens
  js/sim.js            Simulator round, timer, scenes and animations, Result, Review
  js/pages.js          Home, Simulator menu, Road Signs, Rules, FAQ, Settings, Profile, formulas
  js/chat.js, ai.js    Ask DriveSmart chatbot
  js/content.js        Help, Privacy Policy, Terms, About text, and the FAQ
  js/data.js           Road signs and traffic rules
test/                  coach.test.js (formulas) and api.test.js (server + database)
docs/
  DEPLOY-VERCEL.md     Step-by-step guide for GitHub, TiDB Cloud, and Vercel
  images/              Screenshots of the web app used in this README
  android/             Screenshots of the original Android version
```

## 7. Database

The app uses MySQL (XAMPP on your computer, TiDB Cloud Starter online). It creates everything by itself.

| Table | What it stores |
|---|---|
| `users` | username (unique), first name, last name, password hash, security question and the hash of its answer, created and last login time |
| `sessions` | login sessions (only a hash of the cookie token) with an expiry time |
| `questions` | all simulator questions: module, category, text, choices, correct answer |
| `rounds` | each round: user, module, status, score, percent, start and finish time |
| `round_questions` | which questions were given in a round, and the order of the shuffled choices |
| `answers` | every answer: choice, correct or not, timed out or not, seconds used. The AI Coach is calculated from this table |
| `ai_explanations` | saved AI explanations so the same question and answer is not asked twice |
| `login_locks` | counters for wrong passwords (and wrong security answers), so the lock works on every server |
| `app_meta` | small internal flags (for example, that old saved explanations were cleaned once) |

Relations: `users` 1 to many `rounds`, `rounds` 1 to many `round_questions` and `answers`, `questions` 1 to many `round_questions`. Deleting a user also deletes their sessions, rounds, and answers (foreign keys with `ON DELETE CASCADE`).

To look at the data locally: open http://localhost/phpmyadmin and choose `drivesmart_ph`. Online: use the **SQL Editor** of your TiDB Cloud cluster.

## 8. Accounts and security

- Passwords are never saved. Only a salted **scrypt** hash is stored (built into Node.js, no extra package).
- **Forgot Password** uses a security question: username, then the security answer, then a new password. The answer is saved only as a hash and is not case sensitive. 5 wrong answers lock the reset for 15 minutes, and a successful reset logs the account out on every device. (No email service is needed. Accounts created before this feature can set a question in Profile > Edit Profile.)
- Login uses a random session token in an **HttpOnly, SameSite=Lax** cookie (and **Secure** on HTTPS). Only its SHA-256 hash is stored. Sessions expire after 7 days.
- 5 wrong passwords for the same username and device lock login for 5 minutes, with a live countdown on the Log In page. The counters are kept in the database, so the lock also works when the app runs on several servers. Sign-up, chat, and explanations are also rate limited.
- The server decides if an answer is correct. The correct answer is never sent to the browser during a round, only after the round is finished (Review).
- All SQL uses prepared statements. User text is escaped before it is shown. A Content-Security-Policy and other security headers are set (by Express locally, by `vercel.json` for the static files on Vercel).
- Keep your `.env` and your API keys private. `.env` is listed in `.gitignore`. On Vercel, secrets are saved as Environment Variables, not in the code.

## 9. How the AI features work

All formulas are in `server/coach.js`. Only the most recent answers count, so progress shows up.

| Value | Formula |
|---|---|
| Round accuracy | correct ÷ questions × 100 |
| Best Score | highest round accuracy in that simulator |
| Topic accuracy | correct ÷ answered in the last 10 answers of that topic |
| Weak area | topic accuracy below 80% (Focus tag below 70%) |
| Driver Readiness | correct ÷ answered in the last 50 answers of all simulators (needs at least 10). 85%+ Road-Ready, 60%+ Improving, otherwise Beginner |
| Adaptive weight | 1.5 for a new topic, otherwise 1 + 2 × (1 − topic accuracy) |
| Recommended module | a module not played yet, otherwise the lowest recent accuracy (last 20 answers) |

Adaptive Practice and the AI Coach are rule-based statistics, not machine learning. Explain why and Ask DriveSmart use a generative AI model. Example: 38 correct out of the last 50 answers is 76%, so the level is Improving.

## 10. Simulator rules

- 10 questions per round, picked at random with Adaptive Practice weights. The choices are shuffled, and the position of the correct answer is balanced (about the same number of A, B, C, D, never the same letter twice in a row).
- **Every question has its own countdown timer** (20 seconds by default, change `QUESTION_SECONDS`). The time does not carry over to the next question. When time runs out the question counts as incorrect.
- After you answer, only your pressed button changes color (green correct, red incorrect). The correct answer is not shown.
- Previous / Next and the numbered buttons let you look at earlier answers. They are view-only. The timer pauses while you look back.
- After the last question, the Result screen opens. **Review Answers** shows the correct answer and an **Explain why (AI)** button for every question.

## 11. Settings in `.env`

Locally these are in the `.env` file. On Vercel they are the **Environment Variables** of the project.

| Name | Meaning | Default |
|---|---|---|
| `LLM_API_KEY` | Gemini API key | none (offline fallback) |
| `LLM_MODEL` | Main Gemini model | `gemini-3.5-flash-lite` |
| `DB_HOST`, `DB_PORT` | MySQL address | `127.0.0.1`, `3306` |
| `DB_USER`, `DB_PASSWORD` | MySQL login | `root`, empty |
| `DB_NAME` | Database name | `drivesmart_ph` |
| `DB_SSL` | `true` for cloud databases such as TiDB Cloud (encrypted connection) | `false` |
| `PORT` | Web server port (local only) | `3000` |
| `HOST` | `0.0.0.0` lets phones on the same Wi-Fi connect. `127.0.0.1` allows this computer only (local only) | `0.0.0.0` |
| `QUESTION_SECONDS` | Seconds per question (5 to 120) | `20` |
| `COOKIE_SECURE`, `TRUST_PROXY` | Turned on automatically on Vercel. Set to `true` only on another host with HTTPS | off |

## 12. API (for reference)

| Method and path | Purpose |
|---|---|
| `POST /api/auth/signup`, `/login`, `/logout` | Account |
| `GET /api/auth/security-questions` | List of security questions |
| `POST /api/auth/forgot/question`, `/forgot/reset` | Forgot Password (step 1: show the question, step 2: answer and new password) |
| `GET` and `PATCH /api/profile/security` | Show or change the security question (needs the current password) |
| `GET /api/auth/me` | Who is logged in |
| `PATCH /api/profile` | Edit first and last name |
| `DELETE /api/progress`, `DELETE /api/account` | Clear Data, Delete Account |
| `GET /api/progress` | Scores, weak areas, Driver Readiness |
| `POST /api/quiz/start` | Start a round |
| `POST /api/quiz/:id/answer` | Save an answer (returns only true or false) |
| `POST /api/quiz/:id/finish`, `GET /api/quiz/:id/summary` | Result |
| `GET /api/quiz/:id/review` | Correct answers (only after finishing) |
| `POST /api/quiz/:id/explain` | Explain why (AI) |
| `POST /api/chat` | Ask DriveSmart |
| `GET /api/health`, `GET /api/server-info` | Status, and the address with a QR code (the website link when online, the Wi-Fi addresses when run locally) |

## 13. Tests

- `npm test` checks the AI Coach formulas.
- `npm run test:api` checks accounts, rounds, answers, review, security rules, and the database (90 checks). Start the server first (`npm start`).
- `npm run test-ai` checks your Gemini key, model, and internet connection.

## 14. Editing questions

Add or change a question in `database/questions.json` (module, category, question, options, answer) and restart the server. New questions are added to the database automatically. To change or hide an existing question, edit the `questions` table in phpMyAdmin or the TiDB SQL Editor (`is_active = 0` hides it). After you push the change to GitHub, Vercel deploys it again and new questions are added to the online database automatically.

## 15. Troubleshooting

**Online app**

| Problem | What to do |
|---|---|
| "The database is not reachable right now" | Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and that `DB_SSL` is `true` in Vercel > Settings > Environment Variables. Then redeploy |
| `Access denied for user` | `DB_USER` must include the TiDB prefix (for example `abc123.root`). Generate a new password in TiDB and update `DB_PASSWORD` |
| `Unknown database` | Set `DB_NAME` to `test`, or create the database in the TiDB SQL Editor |
| The AI shows "Offline mode" | Add `LLM_API_KEY` in Vercel > Environment Variables and redeploy |
| The page is slow the first time | The server and database are waking up. Wait a few seconds |
| Old design after an update | Press `Ctrl + F5` (or close and reopen the installed app) |
| Something fails on the live app | Open Vercel > your project > **Logs** and read the red lines |

**On your own computer**

| Problem | What to do |
|---|---|
| `Cannot connect to MySQL` | Start MySQL in the XAMPP Control Panel, then run `npm start` again. Check `DB_*` in `.env` |
| `port 3000 already in use` | Change `PORT` in `.env`, or close the other program |
| The AI shows "Offline mode" | Check `LLM_API_KEY`, then run `npm run test-ai` |
| AI error 503 | Google is busy. The server tries other models by itself. Wait a few minutes |
| Phone cannot open the local page | See section 4: same Wi-Fi, correct address (not localhost), run `allow-phone-access.bat` as administrator, server still running |

## 16. Original Android version (Midterm)

DriveSmart PH was first made as an **Android application** for the Midterm (Java in Android Studio, minimum Android 7.0 / API 24). This web application is its conversion. It keeps the purpose and the main functions of the Android app and adds online accounts, a database, and AI features.

| | Android (Midterm) | Web (Final) |
|---|---|---|
| Platform | Android app (APK), Java and XML layouts | Website (HTML, CSS, JavaScript) with a Node.js / Express server |
| Screens | Activities: Splash, Username, Home, Simulator, Result, Road Signs, Traffic Rules (13 topics), Profile, Edit Profile, Settings | Single-page screens opened by the browser address, same sections plus FAQ |
| Simulators | Traffic Light, Pedestrian Crossing, Right-of-Way, Lane Use; 10 questions per game, no timer | The same four, 10 questions per round with a 20-second timer, review, and scenes that follow each question |
| Data | On the phone only (SharedPreferences): name, sound setting, best scores | MySQL database: accounts and progress on every device |
| Account | Username only (saved on the phone), no password; Edit Profile, Clear Data, Sign Out | Sign-up, login, forgot password, profile, clear data, delete account |
| AI | None | Adaptive Practice, AI Coach, AI Explanation, Ask DriveSmart |
| How to open | Install the APK | Open the link; optional Add to Home screen |

### Screenshots of the Android version

| Splash | Username | Home | Simulator menu | Simulator question |
|---|---|---|---|---|
| ![Splash](docs/android/01-splash.png) | ![Username](docs/android/02-username.png) | ![Home](docs/android/03-home.png) | ![Simulator menu](docs/android/04-simulator.png) | ![Simulator question](docs/android/05-simulator-question.png) |

| Result | Road Signs | Traffic Rules | Profile | Settings |
|---|---|---|---|---|
| ![Result](docs/android/06-result.png) | ![Road Signs](docs/android/07-road-signs.png) | ![Traffic Rules](docs/android/08-traffic-rules.png) | ![Profile](docs/android/09-profile.png) | ![Settings](docs/android/10-settings.png) |

## 17. Credits

Developed by (BSIT 2B):

- Alvarez, Aaron A.
- Barena, Barbie Jane O.
- Bonum, Zainth Drika D.
- Getomo, John Joshua G.
- Villareal, Sherish D.

Instructor: Ronalyn B. Furio
Course: IT 105 - Application Development and Emerging Technologies

Font: Plus Jakarta Sans (SIL Open Font License, in `public/fonts/`). AI: Google Gemini API. Hosting: Vercel. Database online: TiDB Cloud Starter.
