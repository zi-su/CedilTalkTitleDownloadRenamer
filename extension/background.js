const pending = new Map();
const latestByTab = new Map();

function key(url) {
  try {
    const u = new URL(url);
    u.hash = "";
    return u.href;
  } catch (_) { return url; }
}

function isCedilUrl(value) {
  try { return new URL(value).hostname === "cedil.cesa.or.jp"; }
  catch (_) { return false; }
}

function cleanTitle(value) {
  return String(value || "")
    .replace(/[\\/:*?"<>|\x00-\x1F]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .replace(/[. ]+$/, "")
    .slice(0, 180);
}

function extensionOf(filename, url) {
  const source = filename || url || "";
  const match = source.match(/\.([a-z0-9]{1,8})(?:[?#].*)?$/i);
  return match ? `.${match[1]}` : "";
}

chrome.runtime.onMessage.addListener((message, sender) => {
  if (message?.type !== "talk-title" || !message.title) return;
  if (!sender.tab?.url || !isCedilUrl(sender.tab.url)) return;
  if (sender.tab?.id !== undefined) latestByTab.set(sender.tab.id, cleanTitle(message.title));
  for (const url of message.downloadUrls || []) {
    if (isCedilUrl(url)) pending.set(key(url), cleanTitle(message.title));
  }
});

chrome.downloads.onDeterminingFilename.addListener((item, suggest) => {
  const title = pending.get(key(item.finalUrl || item.url));
  if (!title) { suggest(); return; }
  const ext = extensionOf(item.filename, item.finalUrl || item.url);
  pending.delete(key(item.finalUrl || item.url));
  suggest({ filename: `${title}${ext}`, conflictAction: "uniquify" });
});

chrome.tabs?.onRemoved.addListener((tabId) => latestByTab.delete(tabId));
