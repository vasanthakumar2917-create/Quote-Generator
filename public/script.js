// script.js — frontend logic for Quote Generator with History

const newQuoteBtn = document.getElementById("newQuoteBtn");
const quoteText = document.getElementById("quoteText");
const quoteAuthor = document.getElementById("quoteAuthor");
const statusMsg = document.getElementById("statusMsg");

const historyToggleBtn = document.getElementById("historyToggleBtn");
const historyPanel = document.getElementById("historyPanel");
const historyOverlay = document.getElementById("historyOverlay");
const closeHistoryBtn = document.getElementById("closeHistoryBtn");
const clearHistoryBtn = document.getElementById("clearHistoryBtn");
const historyList = document.getElementById("historyList");

// Fetch a brand-new quote from our backend (which fetches from the external API)
async function fetchNewQuote() {
  statusMsg.textContent = "";
  newQuoteBtn.disabled = true;
  newQuoteBtn.textContent = "Loading...";

  try {
    const res = await fetch("/api/quote");
    if (!res.ok) throw new Error("Request failed");

    const data = await res.json();

    quoteText.textContent = `"${data.text}"`;
    quoteAuthor.textContent = data.author;
  } catch (err) {
    console.error(err);
    statusMsg.textContent = "Couldn't fetch a new quote. Please try again.";
  } finally {
    newQuoteBtn.disabled = false;
    newQuoteBtn.textContent = "New Quote";
  }
}

// Load history list from backend
async function loadHistory() {
  historyList.innerHTML = "<p class='history-empty'>Loading...</p>";

  try {
    const res = await fetch("/api/history");
    if (!res.ok) throw new Error("Request failed");

    const items = await res.json();

    if (items.length === 0) {
      historyList.innerHTML = "<p class='history-empty'>No quotes generated yet.</p>";
      return;
    }

    historyList.innerHTML = "";
    items.forEach((item) => {
      const li = document.createElement("li");
      li.className = "history-item";

      const time = new Date(item.created_at).toLocaleString();

      li.innerHTML = `
        <div class="h-text">"${escapeHtml(item.text)}"</div>
        <div class="h-author">${escapeHtml(item.author || "Unknown")}</div>
        <div class="h-time">${time}</div>
      `;
      historyList.appendChild(li);
    });
  } catch (err) {
    console.error(err);
    historyList.innerHTML = "<p class='history-empty'>Failed to load history.</p>";
  }
}

function escapeHtml(str) {
  const div = document.createElement("div");
  div.textContent = str;
  return div.innerHTML;
}

function openHistory() {
  historyPanel.classList.add("active");
  historyOverlay.classList.add("active");
  loadHistory();
}

function closeHistory() {
  historyPanel.classList.remove("active");
  historyOverlay.classList.remove("active");
}

// Event listeners
newQuoteBtn.addEventListener("click", fetchNewQuote);
historyToggleBtn.addEventListener("click", openHistory);
closeHistoryBtn.addEventListener("click", closeHistory);
historyOverlay.addEventListener("click", closeHistory);

clearHistoryBtn.addEventListener("click", async () => {
  if (!confirm("Clear all quote history?")) return;
  try {
    await fetch("/api/history", { method: "DELETE" });
    loadHistory();
  } catch (err) {
    console.error(err);
  }
});

// Load the very first quote automatically on page load
fetchNewQuote();
