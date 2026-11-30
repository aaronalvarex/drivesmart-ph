# DriveSmart PH (Web Application)

A web-based driving simulator and reviewer for Philippine traffic rules, with accounts, a MySQL database, and four AI features.
Final project for IT 105 (Application Development and Emerging Technologies), BSIT 2B.

## 1. Features

| Area | What it does |
|---|---|
| Accounts | Sign-up (first name, last name, username, password, security question), Login, **Forgot Password**, Logout, Edit Profile (name and security question), Clear Data, Delete Account |
| Simulator | 4 modules (Traffic Light, Pedestrian Crossing, Right-of-Way, Lane Use), 10 random questions per round, shuffled choices, a timer per question, Previous / Next, a Result screen, and a Review screen |
| Road Signs / Traffic Rules | Searchable road signs and 13 groups of traffic rules |
| FAQ | 20 questions and answers about accounts, the simulator, the AI features, and using the app (works before login too) |
| AI 1: Adaptive Practice | Picks more questions from the topics you recently got wrong |
| AI 2: AI Coach | Weak areas, recommended next module, Driver Readiness Level, and a "How is this computed?" guide |
| AI 3: AI Explanation | "Explain why (AI)" for every question in the Review, always in English, whether the answer was correct, incorrect, or timed out (uses Google Gemini, with a saved cache and an offline fallback) |
| AI 4: Ask DriveSmart | Chatbot for traffic rules and road signs |
| Phone and responsive | Works on phones, tablets, and desktops. Can be added to the Home screen (PWA). Settings shows the address and a QR code for the phone |
| Login protection | 5 wrong passwords lock login, and the Log In page shows a live 5:00 countdown |

## 2. What you need

- **Node.js 18 or newer** (https://nodejs.org, LTS)
- **XAMPP** with **MySQL** (or any MySQL / MariaDB server)
- A modern browser (Chrome, Edge, Firefox, Safari)
- Optional: a free **Gemini API key** from https://aistudio.google.com (the app still works without it, using the offline fallback)

## 3. Setup (first time only)

1. Open the **XAMPP Control Panel** and click **Start** next to **MySQL**.
2. Open a terminal inside this folder (in File Explorer type `cmd` in the address bar and press Enter).
3. Install the packages: `npm install`
4. Copy `.env.example` to `.env` (Windows: `copy .env.example .env`) and open it in Notepad.
   - Put your Gemini key in `LLM_API_KEY=`. Leave it as is to use the offline fallback.
   - The database values already match the XAMPP default (user `root`, empty password).
5. Start the app: `npm start`
6. Open http://localhost:3000

The server creates the database (`drivesmart_ph`), all tables, and loads the questions by itself the first time it starts. You do not have to import anything. (If you prefer phpMyAdmin, you can import `database/schema.sql` first. The server fills in the questions afterwards.)

Next time you only need steps 1, 2 and 5.

## 4. Use it on a phone

A phone cannot open `localhost` (on a phone that means the phone itself). The phone has to open the **network address of the computer** that runs the app.

1. Start the app (`npm start`). Keep the black window open.
2. Connect the phone and the computer to the **same Wi-Fi** (not mobile data).
3. `npm start` prints the addresses, for example `Phone : http://192.168.1.5:3000 (Wi-Fi - try this one first)`. Open that address in the phone browser. You can also open **Settings > Use on your phone** in the app on the computer and scan the QR code.
4. Type `http://` at the front of the address. If the browser says the site is not secure, choose to continue (it is your own computer).

**If the phone cannot open it** (the most common reasons):

| Cause | Fix |
|---|---|
| Windows Firewall blocks the connection | In this folder, right-click **allow-phone-access.bat** and choose **Run as administrator** (it adds one firewall rule for port 3000). Run it once. If you changed `PORT`, edit the number inside the file first |
| Wrong address | Computers with XAMPP, VirtualBox, or WSL have extra "virtual" addresses. Use the one marked "try this one first", or the one that starts with `192.168.` that belongs to Wi-Fi. `ipconfig` shows it as "IPv4 Address" under "Wireless LAN adapter Wi-Fi" |
| Phone is on mobile data or on a different Wi-Fi | Join the same Wi-Fi as the computer |
| The Wi-Fi blocks devices from seeing each other (common in schools and public places) | Turn on the phone's **hotspot** and connect the computer to it (or use the Windows **Mobile hotspot** and connect the phone to the computer). Run `npm start` again and use the new address |
| The server is not running | Run `npm start` again and keep the window open |

**Add to Home screen:** in the phone browser menu choose **Add to Home screen**. A full app install needs HTTPS, so on a local network it is added as a shortcut.

**People on other networks:** while the app runs on one computer, only devices on the same Wi-Fi can open it. For everyone else to open it from anywhere, the app has to be hosted online (see section 14).

## 5. Project structure

```
server.js              Starts the web server, security headers, and routes
allow-phone-access.bat Windows helper: allows phones on the same Wi-Fi through the firewall
server/
  config.js            Reads the .env settings
  db.js                MySQL connection, creates tables, loads questions
  auth.js              Sign-up, login, sessions, password hashing, rate limits
  quiz.js              Rounds, answers, results, review, AI explanation, chatbot, progress
  coach.js             All AI Coach and Adaptive Practice formulas
  knowledge.js         Built-in explanations (offline fallback)
  llm.js               Calls the Gemini API (with model fallback)
database/
  schema.sql           The database tables (for phpMyAdmin or reference)
  questions.json       The simulator questions (loaded into the database)
public/                What the browser loads
  index.html, css/, img/, icons/, manifest.webmanifest, sw.js
  js/core.js           Shared helpers (server calls, dialogs, routing)
  js/auth.js           Login, Sign-up, Forgot Password, Edit Profile screens
  js/sim.js            Simulator round, timer, Result, Review
  js/pages.js          Home, Simulator menu, Road Signs, Rules, FAQ, Settings, Profile, formulas
  js/chat.js, ai.js    Ask DriveSmart chatbot
  js/content.js        Help, Privacy Policy, Terms, About text, and the FAQ
  js/data.js           Road signs and traffic rules
test/                  coach.test.js (formulas) and api.test.js (server + database)
docs/screenshots/      Mobile, tablet, and desktop screenshots
```

## 6. Database (MySQL)

| Table | What it stores |
|---|---|
| `users` | username (unique), first name, last name, password hash, security question and the hash of its answer, created and last login time |
| `sessions` | login sessions (only a hash of the cookie token) with an expiry time |
| `questions` | all simulator questions: module, category, text, choices, correct answer |
| `rounds` | each round: user, module, status, score, percent, start and finish time |
| `round_questions` | which questions were given in a round, and the order of the shuffled choices |
| `answers` | every answer: choice, correct or not, timed out or not, seconds used. The AI Coach is calculated from this table |
| `ai_explanations` | saved AI explanations so the same question and answer is not asked twice |

Relations: `users` 1 to many `rounds`, `rounds` 1 to many `round_questions` and `answers`, `questions` 1 to many `round_questions`. Deleting a user also deletes their sessions, rounds, and answers (foreign keys with `ON DELETE CASCADE`).

To look at the data: open http://localhost/phpmyadmin and choose `drivesmart_ph`.

## 7. Accounts and security

- Passwords are never saved. Only a salted **scrypt** hash is stored (built into Node.js, no extra package).
- **Forgot Password** uses a security question: username, then the security answer, then a new password. The answer is saved only as a hash and is not case sensitive. 5 wrong answers lock the reset for 15 minutes, and a successful reset logs the account out on every device. (No email service is needed. Accounts created before this feature can set a question in Profile > Edit Profile.)
- Login uses a random session token in an **HttpOnly, SameSite=Lax** cookie. Only its SHA-256 hash is stored. Sessions expire after 7 days.
- 5 wrong passwords for the same username and device lock login for 5 minutes. Sign-up, chat, and explanations are also rate limited.
- The server decides if an answer is correct. The correct answer is never sent to the browser during a round, only after the round is finished (Review).
- All SQL uses prepared statements. User text is escaped before it is shown. A Content-Security-Policy and other security headers are set.
- Keep your `.env` private. It is listed in `.gitignore`.

## 8. How the AI Coach works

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

## 9. Simulator rules

- 10 questions per round, picked at random with Adaptive Practice weights. The choices are shuffled, and the position of the correct answer is balanced (about the same number of A, B, C, D, never the same letter twice in a row).
- **Every question has its own countdown timer** (20 seconds by default, change `QUESTION_SECONDS`). The time does not carry over to the next question. When time runs out the question counts as incorrect.
- After you answer, only your pressed button changes color (green correct, red incorrect). The correct answer is not shown.
- Previous / Next and the numbered buttons let you look at earlier answers. They are view-only. The timer pauses while you look back.
- After the last question, the Result screen opens. **Review Answers** shows the correct answer and an **Explain why (AI)** button for every question.

## 10. Settings in `.env`

| Name | Meaning | Default |
|---|---|---|
| `LLM_API_KEY` | Gemini API key | none (offline fallback) |
| `LLM_MODEL` | Main Gemini model | `gemini-3.5-flash-lite` |
| `DB_HOST`, `DB_PORT` | MySQL address | `127.0.0.1`, `3306` |
| `DB_USER`, `DB_PASSWORD` | MySQL login | `root`, empty |
| `DB_NAME` | Database name | `drivesmart_ph` |
| `PORT` | Web server port | `3000` |
| `HOST` | `0.0.0.0` lets phones on the same Wi-Fi connect. `127.0.0.1` allows this computer only | `0.0.0.0` |
| `QUESTION_SECONDS` | Seconds per question (5 to 120) | `20` |
| `COOKIE_SECURE`, `TRUST_PROXY` | Set to `true` only when hosted online with HTTPS | off |

## 11. API (for reference)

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
| `GET /api/health`, `GET /api/server-info` | Status, phone addresses and QR codes |

## 12. Tests

- `npm test` checks the AI Coach formulas.
- `npm run test:api` checks accounts, rounds, answers, review, and the database (start the server first).
- `npm run test-ai` checks your Gemini key, model, and internet connection.

## 13. Editing questions

Add or change a question in `database/questions.json` (module, category, question, options, answer) and restart the server. New questions are added to the database automatically. To change or hide an existing question, edit the `questions` table in phpMyAdmin (`is_active = 0` hides it).

## 14. Putting it online (Vercel)

The app is ready for **Vercel** (Express app in `server.js`, static files in `public/`). It needs a hosted MySQL database, because Vercel does not run MySQL. The full step-by-step guide is in **`docs/DEPLOY-VERCEL.md`**.

Short version: push the folder to GitHub, create a free **TiDB Cloud Starter** database, import the repository in Vercel, add the environment variables (`DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`, `DB_SSL=true`, `LLM_API_KEY`), and click **Deploy**. HTTPS cookies and the proxy setting are turned on automatically on Vercel. The tables and questions are created by the app on the first request.

## 15. Troubleshooting

| Problem | What to do |
|---|---|
| `Cannot connect to MySQL` | Start MySQL in the XAMPP Control Panel, then run `npm start` again. Check `DB_*` in `.env` |
| `port 3000 already in use` | Change `PORT` in `.env`, or close the other program |
| The AI shows "Offline mode" | Check `LLM_API_KEY`, then run `npm run test-ai` |
| AI error 503 | Google is busy. The server tries other models by itself. Wait a few minutes |
| Phone cannot open the page | See section 4: same Wi-Fi, correct address (not localhost), run `allow-phone-access.bat` as administrator, server still running |
| Old page after updating files | Press `Ctrl + F5` |

## 16. Credits

Font: Plus Jakarta Sans (SIL Open Font License, in `public/fonts/`). AI: Google Gemini API.
