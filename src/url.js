// Address-bar logic: turn typed text into a URL or a search query.
// Pure functions so they can be unit-tested without Electron.
function normalizeInput(input, searchEngine = "https://duckduckgo.com/?q=") {
  const text = String(input || "").trim();
  if (!text) return "about:blank";
  if (/^https?:\/\//i.test(text)) return text;
  // Looks like a domain (has a dot, no spaces).
  if (/^[^\s]+\.[^\s]{2,}(\/\S*)?$/.test(text)) return "https://" + text;
  return searchEngine + encodeURIComponent(text);
}

if (typeof module !== "undefined") module.exports = { normalizeInput };
