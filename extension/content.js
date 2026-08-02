(() => {
  const isCedilUrl = value => {
    try { return new URL(value, location.href).hostname === "cedil.cesa.or.jp"; }
    catch (_) { return false; }
  };
  if (!isCedilUrl(location.href)) return;

  const title = () => {
    const heading = document.querySelector("h1, [role='heading']");
    return (heading?.textContent || document.title || "").replace(/\s+/g, " ").trim();
  };

  function send(urls = []) {
    const value = title();
    if (value) chrome.runtime.sendMessage({ type: "talk-title", title: value, downloadUrls: urls }).catch(() => {});
  }

  const materialLinks = () => [...document.querySelectorAll("a[href]")]
    .filter(a => isCedilUrl(a.href))
    .filter(a => a.hasAttribute("download") || /\/cedil_sessions\/download(?:[?#]|$)/i.test(a.href) || /\.(pdf|pptx?|key|zip|docx?|xlsx?|csv)(?:[?#]|$)/i.test(a.href))
    .map(a => a.href);

  send(materialLinks());
  document.addEventListener("click", event => {
    const anchor = event.target.closest?.("a[href]");
    if (!anchor) return;
    const url = anchor.href;
    if (!isCedilUrl(url)) return;
    if (anchor.hasAttribute("download") || /\/cedil_sessions\/download(?:[?#]|$)/i.test(url) || /\.(pdf|pptx?|key|zip|docx?|xlsx?|csv)(?:[?#]|$)/i.test(url)) send([url]);
  }, true);
})();
