const test = require("node:test");
const assert = require("node:assert");
const { normalizeInput } = require("../src/url.js");

test("full URL passes through", () => {
  assert.equal(normalizeInput("https://example.com/a"), "https://example.com/a");
});

test("domain gets https", () => {
  assert.equal(normalizeInput("youtube.com"), "https://youtube.com");
  assert.equal(normalizeInput("github.com/odya963"), "https://github.com/odya963");
});

test("words become search", () => {
  assert.equal(
    normalizeInput("قصص الصحابة"),
    "https://duckduckgo.com/?q=" + encodeURIComponent("قصص الصحابة")
  );
});

test("empty is blank", () => {
  assert.equal(normalizeInput("  "), "about:blank");
});
