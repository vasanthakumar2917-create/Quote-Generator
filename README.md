# Quote Generator with History

A simple full-stack app that fetches random quotes from an external API,
displays them, and saves every generated quote into a local database as history.

- **Backend:** Node.js + Express
- **Database:** SQLite via Node's built-in `node:sqlite` module (no native/compiled dependency — requires Node.js 22.5+) — stored in `history.db`, created automatically
- **External API:** [dummyjson.com/quotes/random](https://dummyjson.com/docs/quotes) (free, no API key needed)
- **Frontend:** plain HTML, CSS, JS (no framework, no build step)

## Features

- Click **"New Quote"** → fetches a fresh random quote from the external API
- Every fetched quote is automatically saved to the database
- Click the **History** icon (top right) → see every quote generated so far, newest first
- "Clear History" button to wipe the saved history

## Folder structure

```
quote-generator/
├── server.js          # Express server + API routes + SQLite setup
├── package.json
├── public/
│   ├── index.html
│   ├── style.css
│   └── script.js
├── .gitignore
└── README.md
```

## How to run locally (VS Code)

1. **Unzip** this project and open the folder in VS Code.
2. Open a terminal in VS Code (`` Ctrl + ` ``) and install dependencies:
   ```bash
   npm install
   ```
3. Start the server:
   ```bash
   npm start
   ```
   You should see:
   ```
   Quote Generator running at http://localhost:3000
   ```
4. Open your browser at **http://localhost:3000**
5. Click **New Quote** to fetch quotes. Click the **History** icon to see everything you've generated.

The database file `history.db` will be created automatically in the project folder the first time you fetch a quote — no setup needed.

## Pushing to GitHub

```bash
cd quote-generator
git init
git add .
git commit -m "Initial commit: Quote Generator with History"
git branch -M main
git remote add origin https://github.com/<your-username>/<your-repo-name>.git
git push -u origin main
```

(`node_modules/` and `history.db` are already excluded via `.gitignore`, so your repo stays clean.)

## API Endpoints (backend)

| Method | Route          | Description                                      |
|--------|----------------|---------------------------------------------------|
| GET    | `/api/quote`   | Fetches a new random quote, saves it, returns it   |
| GET    | `/api/history` | Returns all saved quotes, newest first             |
| DELETE | `/api/history` | Clears all saved history                            |

## Note about the console warning

When you start the server, you'll see:
```
ExperimentalWarning: SQLite is an experimental feature and might change at any time
```
This is just an informational message from Node.js — it's not an error, and the app works normally. It appears because `node:sqlite` is a relatively new built-in module.

## Notes

- If you'd rather use a different quote API, just change `QUOTE_API_URL` in `server.js`
  and adjust the field names (`data.quote` / `data.author`) to match that API's response shape.
- No `.env` or API key is required for the default API used here.
