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

  const result = await lookup(word);
  try {
    await browser.tabs.sendMessage(tab.id, { type: "show-synonyms", word, result });
  } catch {
    // No content script in this tab.
  }
});

browser.runtime.onMessage.addListener((message, _sender, sendResponse) => {
  if (message?.type !== "lookup-synonyms") return;
  lookup(message.word).then((result) => sendResponse({ result }));
  return true;
});

async function lookup(word) {
  const [groups, flat] = await Promise.all([dictionaryGroups(word), datamuseWords(word)]);
  const grouped = new Set(
    groups.flatMap((group) => group.synonyms.map((synonym) => synonym.toLowerCase()))
  );

  const byPos = new Map();
  for (const entry of flat) {
    if (grouped.has(entry.word.toLowerCase())) continue;
    const pos = primaryPos(entry.tags);
    if (!byPos.has(pos)) byPos.set(pos, []);
    const words = byPos.get(pos);
    if (words.length < 8) words.push(entry.word);
  }

  const more = [...byPos.entries()].map(([pos, words]) => ({ pos, words }));
  return { groups, more };
}

function primaryPos(tags = []) {
  const names = { n: "noun", v: "verb", adj: "adjective", adv: "adverb" };
  for (const tag of tags) {
    if (names[tag]) return names[tag];
  }
  return "";
}

// Sense-aware groups from dictionaryapi.dev: one group per meaning, labelled
// with its part of speech and first definition.
async function dictionaryGroups(word) {
  const url = `https://api.dictionaryapi.dev/api/v2/entries/en/${encodeURIComponent(word)}`;
  try {
    const response = await fetch(url);
    if (!response.ok) return [];
    const entries = await response.json();

    const groups = [];
    const seen = new Set();
    for (const entry of Array.isArray(entries) ? entries : []) {
      for (const meaning of entry.meanings ?? []) {
        const synonyms = [];
        for (const definition of meaning.definitions ?? []) {
          for (const synonym of [...(definition.synonyms ?? []), ...(meaning.synonyms ?? [])]) {
            const key = synonym.toLowerCase();
            if (key === word.toLowerCase() || seen.has(key)) continue;
            seen.add(key);
            synonyms.push(synonym);
          }
        }
        if (!synonyms.length) continue;
        groups.push({
          pos: meaning.partOfSpeech ?? "",
          meaning: meaning.definitions?.[0]?.definition ?? "",
          synonyms: synonyms.slice(0, 8),
        });
        if (groups.length === 5) return groups;
      }
    }
    return groups;
  } catch {
    return [];
  }
}

async function datamuseWords(word) {
  const found = [];

  // Direct synonyms first; for phrases or rare words fall back to "means like".
  for (const param of ["rel_syn", "ml"]) {
    const url = `https://api.datamuse.com/words?${param}=${encodeURIComponent(word)}&md=p&max=20`;
    try {
      const response = await fetch(url);
      if (!response.ok) continue;
      for (const entry of await response.json()) {
        const candidate = entry.word;
        if (
          candidate &&
          candidate.toLowerCase() !== word.toLowerCase() &&
          !found.some((existing) => existing.word.toLowerCase() === candidate.toLowerCase())
        ) {
          found.push({ word: candidate, tags: entry.tags ?? [] });
        }
      }
    } catch {
      // Network hiccup; try the next lookup.
    }
    if (found.length >= 8) break;
  }

  return found;
}
