const MENU_ID = "overleaf-synonyms";
const OVERLEAF_URLS = ["https://overleaf.com/*", "https://*.overleaf.com/*"];

// The service worker can start more than once, so clear before creating.
void browser.contextMenus.removeAll().then(() => {
  browser.contextMenus.create({
    id: MENU_ID,
    title: "Synonyms for “%s”",
    contexts: ["selection"],
    documentUrlPatterns: OVERLEAF_URLS,
  });
});

browser.contextMenus.onClicked.addListener(async (info, tab) => {
  if (info.menuItemId !== MENU_ID || !tab?.id) return;

  const word = (info.selectionText || "").trim().replace(/\s+/g, " ").slice(0, 120);
  if (!word) return;

  const synonyms = await lookup(word);
  try {
    await browser.tabs.sendMessage(tab.id, { type: "show-synonyms", word, synonyms });
  } catch {
    // No content script in this tab (for example, Overleaf running as a docked web app).
  }
});

browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "lookup-synonyms") return;
  lookup(message.word).then((synonyms) => sendResponse({ synonyms }));
  return true;
});

async function lookup(word) {
  const found = [];

  // Direct synonyms first; for phrases or rare words fall back to "means like".
  for (const param of ["rel_syn", "ml"]) {
    const url = `https://api.datamuse.com/words?${param}=${encodeURIComponent(word)}&max=20`;
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      for (const entry of await response.json()) {
        const candidate = entry.word;
        if (
          candidate &&
          candidate.toLowerCase() !== word.toLowerCase() &&
          !found.includes(candidate)
        ) {
          found.push(candidate);
        }
      }
    } catch {
      // Network hiccup; try the next lookup.
    }
    if (found.length >= 8) break;
  }

  return found.slice(0, 18);
}
