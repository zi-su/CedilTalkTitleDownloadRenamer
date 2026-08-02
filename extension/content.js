(() => {
  const title = () => {
    const heading = document.querySelector("h1, [role='heading']");
    return (heading?.textContent || document.title || "").replace(/\s+/g, " ").trim();
  };

  function send(urls = []) {
    const value = title();
    if (value) chrome.runtime.sendMessage({ type: "talk-title", title: value, downloadUrls: urls }).catch(() => {});
  }

  function urlFrom(anchor) {
    try { return new URL(anchor.href, location.href).href; } catch (_) { return null; }
  }

  send([...document.querySelectorAll("a[href]")]
    .filter(a => a.hasAttribute("download") || /\.(pdf|pptx?|key|zip|docx?|xlsx?|csv)(?:[?#]|$)/i.test(a.href))
    .map(urlFrom).filter(Boolean));

  document.addEventListener("click", event => {
    const anchor = event.target.closest?.("a[href]");
    if (!anchor) return;
    const url = urlFrom(anchor);
    if (url && (anchor.hasAttribute("download") || /\.(pdf|pptx?|key|zip|docx?|xlsx?|csv)(?:[?#]|$)/i.test(url))) send([url]);
  }, true);

  new MutationObserver(() => send()).observe(document.documentElement, { childList: true, subtree: true });
})();
