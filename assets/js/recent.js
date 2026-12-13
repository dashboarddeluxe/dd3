const RECENT_KEY = "dd4-recent";
const RECENT_MAX = 10;

function recentBlock() {
  return document.getElementById("recent-links");
}

function recentRowEl() {
  return recentBlock()?.querySelector("[data-recent-row]");
}

function recentStatusEl() {
  return document.querySelector("[data-recent-status]");
}

function announceRecent(count) {
  const status = recentStatusEl();
  if (!status) return;
  if (!count) {
    status.textContent = "";
    return;
  }
  const noun = count === 1 ? "link" : "links";
  status.textContent = `Recent updated. ${count} ${noun} shown.`;
}

function isAllowedRecentHref(href) {
  if (typeof href !== "string") return false;
  try {
    const protocol = new URL(href).protocol;
    return protocol === "https:" || protocol === "http:";
  } catch {
    return false;
  }
}

function sanitizeRecentItems(items) {
  return items.filter(
    (item) =>
      item &&
      typeof item.title === "string" &&
      item.title &&
      isAllowedRecentHref(item.href),
  );
}

function readRecent() {
  try {
    const raw = localStorage.getItem(RECENT_KEY);
    const items = raw ? JSON.parse(raw) : [];
    if (!Array.isArray(items)) return [];
    const clean = sanitizeRecentItems(items);
    if (clean.length !== items.length) writeRecent(clean);
    return clean;
  } catch {
    return [];
  }
}

function writeRecent(items) {
  localStorage.setItem(RECENT_KEY, JSON.stringify(items.slice(0, RECENT_MAX)));
}

function recordRecent(title, href) {
  if (!title || !isAllowedRecentHref(href)) return;
  const items = readRecent().filter((item) => item.href !== href);
  items.unshift({ title, href, at: Date.now() });
  writeRecent(items);
}

function renderRecent() {
  const section = recentBlock();
  const row = recentRowEl();
  if (!section || !row) return;

  const items = readRecent();
  row.replaceChildren();

  if (!items.length) {
    section.classList.add("hidden");
    delete section.dataset.hasLinks;
    announceRecent(0);
    return;
  }

  items.forEach((item, index) => {
    if (index > 0) {
      const sep = document.createElement("span");
      sep.className = "link-sep";
      sep.setAttribute("aria-hidden", "true");
      sep.textContent = "|";
      row.appendChild(sep);
    }
    const link = document.createElement("a");
    link.href = item.href;
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = item.title;
    row.appendChild(link);
  });

  section.dataset.hasLinks = "true";
  section.classList.remove("hidden");
  announceRecent(items.length);
}

document.addEventListener(
  "click",
  (e) => {
    const link = e.target.closest("main a[href^='http']");
    if (!link) return;
    recordRecent(link.textContent.trim(), link.href);
    renderRecent();
  },
  true,
);

renderRecent();
