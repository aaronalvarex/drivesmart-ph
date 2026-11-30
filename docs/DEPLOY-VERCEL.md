# Deploy DriveSmart PH on Vercel (simple steps)

Live app: https://drivesmart-ph.vercel.app

The app is a Node.js + Express app with a MySQL database. Vercel hosts the app (the website and the `/api` server).
Vercel does **not** host MySQL, so the database is created separately (free) in **TiDB Cloud Starter**, which is MySQL-compatible.

## What you need
- A GitHub account, a Vercel account (log in with GitHub), a TiDB Cloud account
- Optional: a free Gemini API key from https://aistudio.google.com (without it the AI features use the offline fallback)

## Step 1. Put the project on GitHub
1. Create a new repository on GitHub (private or public).
2. In the project folder (the one with `server.js`), run:
   ```
   git init
   git add .
   git commit -m "DriveSmart PH"
   git branch -M main
   git remote add origin https://github.com/YOUR-USERNAME/YOUR-REPO.git
   git push -u origin main
   ```
   `.gitignore` already keeps `.env` and `node_modules` out of GitHub. Never upload your `.env` file.

## Step 2. Create the online database (TiDB Cloud Starter)
1. Sign in at https://tidbcloud.com and create a **Starter** cluster (free). Choose a region close to the Philippines (for example AWS Singapore).
2. Open the cluster and click **Connect**. Generate the password and copy: **Host**, **Port** (4000), **User** (looks like `abc123.root`), **Password**.
3. You can use the database that already exists, named `test`. You do not need to create or import anything. The app creates the tables and the questions by itself on the first request.
   (To use your own name instead, open **SQL Editor**, run `CREATE DATABASE IF NOT EXISTS drivesmart_ph;`, and set `DB_NAME` to `drivesmart_ph`.)

## Step 3. Import the project in Vercel
1. Go to https://vercel.com/new and import your GitHub repository.
2. Framework: leave it as detected (Express / Other). Root Directory: the folder that contains `server.js`. Do not set a build command.
3. Open **Environment Variables** and add:

| Name | Value |
|---|---|
| `DB_HOST` | the TiDB host |
| `DB_PORT` | `4000` |
| `DB_USER` | the TiDB user (with the prefix, for example `abc123.root`) |
| `DB_PASSWORD` | the TiDB password |
| `DB_NAME` | `test` (or `drivesmart_ph` if you created it) |
| `DB_SSL` | `true` |
| `LLM_API_KEY` | your Gemini API key (optional) |

   `COOKIE_SECURE` and `TRUST_PROXY` are turned on automatically on Vercel, so you do not add them.
4. Click **Deploy**. When it finishes, Vercel gives you a link like `https://your-project.vercel.app`.

## Step 4. Test it
1. Open the link on a computer and on a phone (any network, mobile data is fine).
2. Create an account, play a round, open Review Answers, and open Ask DriveSmart.
3. On the phone, choose **Add to Home screen / Install app** to use it like an app.

## Faster responses (recommended)
In Vercel: **Project > Settings > Functions > Function Region**, choose a region close to your database (for example Singapore, `sin1`), then redeploy.

## Updating the app later
Change the code, then `git add .`, `git commit -m "update"`, `git push`. Vercel deploys again by itself.

## If something does not work
Open **Vercel > your project > Logs** (Runtime Logs) and look at the red lines.

| What you see | What to do |
|---|---|
| "The database is not reachable right now" | Check `DB_HOST`, `DB_PORT`, `DB_USER`, `DB_PASSWORD`, and that `DB_SSL` is `true`. Redeploy after changing a variable |
| `Access denied for user` | The `DB_USER` must include the TiDB prefix (for example `abc123.root`). Re-generate the password and update `DB_PASSWORD` |
| `Unknown database` | Set `DB_NAME` to `test`, or run `CREATE DATABASE drivesmart_ph;` in the TiDB SQL Editor, then redeploy |
| AI shows "Offline" | Add `LLM_API_KEY` in the environment variables and redeploy |
| Old design after an update | Press `Ctrl + F5` (or close and reopen the installed app) |

## Notes
- Do not change the `public/` folder name. Vercel serves the website files from it.
- Environment variables are only read when a deployment starts. After you edit one, redeploy.
- The free (Hobby) plans of Vercel and TiDB Cloud are meant for personal and school projects. They have usage limits.
