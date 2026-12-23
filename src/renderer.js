// Adi Browser renderer: tabs, address bar, bookmarks, history.
const isPrivate = new URLSearchParams(location.search).get("private") === "1";
const tabsEl = document.getElementById("tabs");
const viewEl = document.getElementById("view");
const addressEl = document.getElementById("address");
let tabs = [];
let activeId = null;
let nextId = 1;

function store(key, value) {
  if (!isPrivate) localStorage.setItem(key, JSON.stringify(value));
}
function load(key, fallback) {
  if (isPrivate) return fallback;
  try {
    return JSON.parse(localStorage.getItem(key)) ?? fallback;
  } catch {
    return fallback;
  }
}
let bookmarks = load("bookmarks", []);
let history = load("history", []);

function renderTabs() {
  tabsEl.innerHTML = "";
  for (const tab of tabs) {
    const el = document.createElement("button");
    el.className = "tab" + (tab.id === activeId ? " active" : "");
    el.textContent = tab.title || "تبويب جديد";
    el.title = tab.url;
    el.onclick = () => activate(tab.id);
    const close = document.createElement("span");
    close.textContent = " ×";
    close.onclick = (e) => {
      e.stopPropagation();
      closeTab(tab.id);
    };
    el.appendChild(close);
    tabsEl.appendChild(el);
  }
}

function newTab(url = "https://duckduckgo.com") {
  const tab = { id: nextId++, url, title: "تبويب جديد" };
  tabs.push(tab);
  activate(tab.id);
  viewEl.src = url;
}

function activate(id) {
  activeId = id;
  const tab = tabs.find((t) => t.id === id);
  if (tab) {
    addressEl.value = tab.url;
    if (viewEl.src !== tab.url) viewEl.src = tab.url;
  }
  renderTabs();
}

function closeTab(id) {
  tabs = tabs.filter((t) => t.id !== id);
  if (!tabs.length) return newTab();
  if (activeId === id) activate(tabs[tabs.length - 1].id);
  renderTabs();
}

function navigate() {
  const url = normalizeInput(addressEl.value);
  const tab = tabs.find((t) => t.id === activeId);
  if (tab) tab.url = url;
  viewEl.src = url;
}

viewEl.addEventListener("did-navigate", (e) => {
  const tab = tabs.find((t) => t.id === activeId);
  if (tab) tab.url = e.url;
  addressEl.value = e.url;
  history = [{ url: e.url, at: Date.now() }, ...history].slice(0, 200);
  store("history", history);
});
viewEl.addEventListener("page-title-updated", (e) => {
  const tab = tabs.find((t) => t.id === activeId);
  if (tab) tab.title = e.title;
  renderTabs();
});

document.getElementById("go").onclick = navigate;
addressEl.addEventListener("keydown", (e) => {
  if (e.key === "Enter") navigate();
});
document.getElementById("back").onclick = () => viewEl.goBack();
document.getElementById("forward").onclick = () => viewEl.goForward();
document.getElementById("reload").onclick = () => viewEl.reload();
document.getElementById("newtab").onclick = () => newTab();
document.getElementById("private").onclick = () =>
  window.adiBrowser.openPrivateWindow();
document.getElementById("bookmark").onclick = () => {
  const tab = tabs.find((t) => t.id === activeId);
  if (tab && !bookmarks.some((b) => b.url === tab.url)) {
    bookmarks.push({ url: tab.url, title: tab.title });
    store("bookmarks", bookmarks);
  }
  alert(
    bookmarks.length
      ? bookmarks.map((b) => `${b.title}\n${b.url}`).join("\n\n")
      : "لا علامات بعد"
  );
};

if (isPrivate) document.title = "Adi Browser — وضع خاص";
newTab();
