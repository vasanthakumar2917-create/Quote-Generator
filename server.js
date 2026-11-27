// server.js
// Quote Generator with History
// - Fetches a random quote from an external API (dummyjson.com)
// - Saves every fetched quote into a SQLite database (history.db)
// - Exposes endpoints for the frontend to get a new quote and view history

const express = require("express");
const path = require("path");
const { DatabaseSync } = require("node:sqlite"); // built into Node.js 22.5+ / 24 — no native install needed

const app = express();
const PORT = process.env.PORT || 3000;

// ---------- Database setup ----------
const db = new DatabaseSync(path.join(__dirname, "history.db"));

db.exec(`
  CREATE TABLE IF NOT EXISTS quote_history (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    quote_id INTEGER,
    text TEXT NOT NULL,
    author TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  )
`);

const insertQuote = db.prepare(
  "INSERT INTO quote_history (quote_id, text, author) VALUES (?, ?, ?)"
);
const getAllHistory = db.prepare(
  "SELECT id, quote_id, text, author, created_at FROM quote_history ORDER BY id DESC"
);

// ---------- Middleware ----------
app.use(express.json());
app.use(express.static(path.join(__dirname, "public")));

// ---------- External Quote API ----------
// Using dummyjson.com — free, no API key required.
// Docs: https://dummyjson.com/docs/quotes
const QUOTE_API_URL = "https://dummyjson.com/quotes/random";

// GET /api/quote  -> fetch a new random quote from external API, save to history, return it
app.get("/api/quote", async (req, res) => {
  try {
    const response = await fetch(QUOTE_API_URL);

    if (!response.ok) {
      throw new Error(`External API returned status ${response.status}`);
    }

    const data = await response.json();

    // dummyjson.com returns: { id, quote, author }
    const quoteText = data.quote;
    const quoteAuthor = data.author || "Unknown";
    const quoteId = data.id || null;

    // Save this quote into history (this is what "each quote saved as history" means)
    insertQuote.run(quoteId, quoteText, quoteAuthor);

    res.json({
      id: quoteId,
      text: quoteText,
      author: quoteAuthor,
    });
  } catch (err) {
    console.error("Error fetching quote:", err.message);
    res.status(500).json({ error: "Failed to fetch a new quote. Please try again." });
  }
});

// GET /api/history -> return all previously generated quotes, newest first
app.get("/api/history", (req, res) => {
  try {
    const rows = getAllHistory.all();
    res.json(rows);
  } catch (err) {
    console.error("Error reading history:", err.message);
    res.status(500).json({ error: "Failed to load history." });
  }
});

// DELETE /api/history -> clear history (handy extra, optional to use)
app.delete("/api/history", (req, res) => {
  try {
    db.prepare("DELETE FROM quote_history").run();
    res.json({ success: true });
  } catch (err) {
    console.error("Error clearing history:", err.message);
    res.status(500).json({ error: "Failed to clear history." });
  }
});

app.listen(PORT, () => {
  console.log(`Quote Generator running at http://localhost:${PORT}`);
});
