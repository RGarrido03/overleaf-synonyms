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
  const [merriam, groups, flat] = await Promise.all([
    merriamGroups(word),
    dictionaryGroups(word),
    datamuseWords(word),
  ]);

  // Prefer Merriam-Webster's curated senses, then fill in from the free dictionary.
  const merged = [];
  const seen = new Set();
  for (const group of [...merriam.groups, ...groups]) {
    const synonyms = group.synonyms.filter((synonym) => {
      const key = synonym.toLowerCase();
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });
    if (!synonyms.length) continue;
    merged.push({ ...group, synonyms });
    if (merged.length === 6) break;
  }

  const byPos = new Map();
  for (const entry of flat) {
    if (seen.has(entry.word.toLowerCase())) continue;
    const pos = primaryPos(entry.tags);
    if (!byPos.has(pos)) byPos.set(pos, []);
    const words = byPos.get(pos);
    if (words.length < 8) words.push(entry.word);
  }

  const more = [...byPos.entries()].map(([pos, words]) => ({ pos, words }));
  return { groups: merged, more, notice: merriam.notice };
}

function primaryPos(tags = []) {
  const names = { n: "noun", v: "verb", adj: "adjective", adv: "adverb" };
  for (const tag of tags) {
    if (names[tag]) return names[tag];
  }
  return "";
}

// Optional Merriam-Webster Thesaurus key. It is injected into the built app
// from a local file and never committed.
function mwKey() {
  return globalThis.MW_API_KEY ?? "";
}

const MW_CACHE_TTL = 30 * 24 * 60 * 60 * 1000;

async function merriamGroups(word) {
  const key = mwKey();
  if (!key) return { groups: [], notice: "" };

  const cacheKey = `mw:${word.toLowerCase()}`;
  const cached = await readMwCache(cacheKey);
  if (cached && Date.now() - cached.at < MW_CACHE_TTL) {
    return { groups: cached.groups, notice: "" };
  }

  const url = `https://www.dictionaryapi.com/api/v3/references/thesaurus/json/${encodeURIComponent(word)}?key=${encodeURIComponent(key)}`;
  try {
    const response = await fetch(url);
    const text = await response.text();
    let entries = null;
    try {
      entries = JSON.parse(text);
    } catch {
      // M-W reports bad keys and rate limits as plain text.
    }
    if (!response.ok || !Array.isArray(entries)) {
      if (cached) return { groups: cached.groups, notice: "" };
      const notice = /key/i.test(text)
        ? "Merriam-Webster key rejected — showing free sources."
        : "Merriam-Webster unavailable (daily limit?) — showing free sources.";
      return { groups: [], notice };
    }

    const groups = parseMerriam(entries);
    await writeMwCache(cacheKey, groups);
    return { groups, notice: "" };
  } catch {
    if (cached) return { groups: cached.groups, notice: "" };
    return { groups: [], notice: "Merriam-Webster unreachable — showing free sources." };
  }
}

async function readMwCache(cacheKey) {
  try {
    return (await browser.storage.local.get(cacheKey))[cacheKey] ?? null;
  } catch {
    return null;
  }
}

async function writeMwCache(cacheKey, groups) {
  try {
    await browser.storage.local.set({ [cacheKey]: { at: Date.now(), groups } });
  } catch {
    // Caching is best effort.
  }
}

function parseMerriam(entries) {
  const groups = [];
  for (const entry of entries) {
    if (!entry || typeof entry !== "object" || !Array.isArray(entry.def)) continue;
    for (const definition of entry.def) {
      for (const sequence of definition.sseq ?? []) {
        for (const [type, sense] of sequence) {
          if (type !== "sense" || !sense) continue;
          const synonyms = [];
          for (const list of sense.syn_list ?? []) {
            for (const item of list) {
              if (item?.wd) synonyms.push(item.wd);
            }
          }
          if (!synonyms.length) continue;
          groups.push({
            pos: entry.fl ?? "",
            meaning: senseText(sense) || definition.vd || "",
            synonyms: synonyms.slice(0, 8),
          });
          if (groups.length === 8) return groups;
        }
      }
    }
  }
  return groups;
}

function senseText(sense) {
  for (const [type, value] of sense.dt ?? []) {
    if (type !== "text") continue;
    return String(value)
      .replace(/\{[^}]*\}/g, " ")
      .replace(/\s+/g, " ")
      .trim();
  }
  return "";
}

// Sense-aware groups from dictionaryapi.dev, one group per definition, using
// the synonyms that source actually attaches to that sense.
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
        for (const definition of meaning.definitions ?? []) {
          const synonyms = [];
          for (const synonym of definition.synonyms ?? []) {
            const key = synonym.toLowerCase();
            if (key === word.toLowerCase() || seen.has(key)) continue;
            seen.add(key);
            synonyms.push(synonym);
          }
          if (!synonyms.length) continue;
          groups.push({
            pos: meaning.partOfSpeech ?? "",
            meaning: definition.definition ?? "",
            synonyms: synonyms.slice(0, 8),
          });
          if (groups.length === 6) return groups;
        }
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
