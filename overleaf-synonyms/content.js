const CONNECTOR_CATEGORIES = [
  {
    name: "Addition",
    keywords: ["and", "also", "more", "plus", "add"],
    items: ["moreover", "furthermore", "in addition", "additionally", "besides", "also", "what is more", "not only ... but also"],
  },
  {
    name: "Contrast",
    keywords: ["but", "however", "opposite", "difference", "yet", "although"],
    items: ["however", "nevertheless", "nonetheless", "on the other hand", "in contrast", "conversely", "on the contrary", "yet", "still", "even so", "that said", "having said that", "whereas", "while"],
  },
  {
    name: "Cause and effect",
    keywords: ["because", "therefore", "so", "result", "consequence", "reason"],
    items: ["therefore", "thus", "hence", "consequently", "as a result", "accordingly", "for this reason", "because of this", "so", "thereby"],
  },
  {
    name: "Emphasis",
    keywords: ["important", "indeed", "especially", "really"],
    items: ["indeed", "in fact", "especially", "particularly", "notably", "above all", "certainly", "undoubtedly", "clearly"],
  },
  {
    name: "Example",
    keywords: ["example", "instance", "illustration"],
    items: ["for example", "for instance", "such as", "namely", "to illustrate", "as an example", "e.g."],
  },
  {
    name: "Sequence",
    keywords: ["order", "first", "then", "next", "time"],
    items: ["first", "second", "third", "next", "then", "meanwhile", "subsequently", "afterwards", "finally", "lastly"],
  },
  {
    name: "Conclusion",
    keywords: ["summary", "end", "conclude", "finally"],
    items: ["in conclusion", "to conclude", "to sum up", "overall", "in short", "ultimately", "all in all", "in summary"],
  },
  {
    name: "Comparison",
    keywords: ["similar", "same", "likewise", "compare"],
    items: ["similarly", "likewise", "in the same way", "equally", "just as", "comparably"],
  },
  {
    name: "Concession",
    keywords: ["admit", "although", "despite", "however"],
    items: ["admittedly", "although", "even though", "while it is true that", "granted", "despite this", "in spite of that"],
  },
  {
    name: "Condition",
    keywords: ["if", "otherwise", "then", "case"],
    items: ["otherwise", "in that case", "if so", "if not", "then", "under these conditions"],
  },
  {
    name: "Clarification",
    keywords: ["clarify", "explain", "namely", "mean"],
    items: ["in other words", "that is", "namely", "more precisely", "to put it differently", "i.e."],
  },
  {
    name: "Time",
    keywords: ["when", "then", "later", "before", "after"],
    items: ["meanwhile", "afterwards", "previously", "eventually", "since then", "at the same time", "before that", "later"],
  },
];

const POPOVER_CSS = `
  .popover {
    position: fixed;
    visibility: hidden;
    box-sizing: border-box;
    min-width: 200px;
    max-width: 340px;
    max-height: 360px;
    overflow: auto;
    padding: 12px 14px 14px;
    border: 1px solid rgba(255, 255, 255, 0.55);
    border-radius: 14px;
    background: rgba(250, 250, 252, 0.6);
    -webkit-backdrop-filter: saturate(180%) blur(16px);
    backdrop-filter: saturate(180%) blur(16px);
    color: #1c1c1e;
    box-shadow:
      0 12px 40px rgba(0, 0, 0, 0.18),
      0 2px 8px rgba(0, 0, 0, 0.08),
      inset 0 1px 0 rgba(255, 255, 255, 0.7);
    font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
    user-select: text;
    animation: pop 120ms ease-out;
  }
  .popover.connectors {
    max-width: 380px;
    max-height: 420px;
  }
  @keyframes pop {
    from { opacity: 0; transform: scale(0.97) translateY(-2px); }
    to { opacity: 1; transform: none; }
  }
  @media (prefers-reduced-motion: reduce) {
    .popover { animation: none; }
  }
  .head {
    display: flex;
    align-items: center;
    gap: 8px;
    margin-bottom: 8px;
  }
  .word {
    flex: 1;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
    font-weight: 600;
    font-size: 15px;
  }
  .close {
    flex: none;
    width: 20px;
    height: 20px;
    padding: 0;
    border: 0;
    border-radius: 50%;
    background: none;
    color: inherit;
    opacity: 0.55;
    font-size: 16px;
    line-height: 1;
    cursor: pointer;
  }
  .close:hover { opacity: 1; background: rgba(0, 0, 0, 0.06); }
  .group + .group { margin-top: 10px; }
  .meaning {
    font-size: 11.5px;
    line-height: 1.35;
    color: rgba(28, 28, 30, 0.62);
  }
  .pos {
    display: inline-block;
    margin-right: 5px;
    padding: 0 5px;
    border-radius: 4px;
    background: rgba(10, 132, 255, 0.12);
    color: #0a6bd0;
    font-size: 9.5px;
    font-weight: 700;
    letter-spacing: 0.05em;
    text-transform: uppercase;
  }
  .words {
    display: flex;
    flex-wrap: wrap;
    gap: 4px;
    margin-top: 5px;
  }
  .synonym, .connector {
    padding: 2px 8px;
    border-radius: 999px;
    font: inherit;
    line-height: 1.5;
  }
  .synonym {
    border: 0;
    background: rgba(120, 120, 128, 0.12);
    color: inherit;
    cursor: pointer;
  }
  .synonym:hover { background: rgba(10, 132, 255, 0.18); }
  .synonym:focus-visible { outline: 2px solid #0a84ff; outline-offset: 1px; }
  .connector {
    border: 0;
    background: rgba(120, 120, 128, 0.12);
    color: inherit;
    cursor: pointer;
  }
  .connector:hover { background: rgba(10, 132, 255, 0.18); }
  .connector:focus-visible { outline: 2px solid #0a84ff; outline-offset: 1px; }
  .section-label {
    margin: 12px 0 2px;
    color: rgba(28, 28, 30, 0.5);
    font-size: 10px;
    font-weight: 700;
    letter-spacing: 0.06em;
    text-transform: uppercase;
  }
  .group:first-child .section-label { margin-top: 2px; }
  .popover > .section-label:first-child { margin-top: 2px; }
  .search {
    box-sizing: border-box;
    width: 100%;
    margin: 2px 0 8px;
    padding: 5px 9px;
    border: 1px solid rgba(0, 0, 0, 0.12);
    border-radius: 8px;
    background: rgba(255, 255, 255, 0.5);
    color: inherit;
    font: inherit;
    outline: none;
  }
  .search:focus {
    border-color: #0a84ff;
    box-shadow: 0 0 0 3px rgba(10, 132, 255, 0.15);
  }
  .empty { margin: 0; opacity: 0.65; }
  @media (prefers-color-scheme: dark) {
    .popover {
      background: rgba(28, 28, 30, 0.55);
      color: #f2f2f7;
      border-color: rgba(255, 255, 255, 0.1);
      box-shadow:
        0 12px 40px rgba(0, 0, 0, 0.55),
        inset 0 1px 0 rgba(255, 255, 255, 0.08);
    }
    .close:hover { background: rgba(255, 255, 255, 0.12); }
    .meaning { color: rgba(242, 242, 247, 0.6); }
    .pos { background: rgba(10, 132, 255, 0.22); color: #9ccaff; }
    .synonym, .connector { background: rgba(255, 255, 255, 0.1); }
    .synonym:hover { background: rgba(10, 132, 255, 0.3); }
    .connector:hover { background: rgba(10, 132, 255, 0.3); }
    .section-label { color: rgba(242, 242, 247, 0.5); }
    .search {
      background: rgba(255, 255, 255, 0.08);
      border-color: rgba(255, 255, 255, 0.15);
    }
  }
`;

let host = null;
let lastContextPoint = null;
let lastContext = null;
let lastRange = null;
let connectorInsertRange = null;
let menuSeen = false;

document.addEventListener(
  "contextmenu",
  (event) => {
    lastContextPoint = { x: event.clientX, y: event.clientY };
    lastRange = selectionRange();
    const word = selectedWord();
    lastContext = word
      ? { word, anchor: selectionAnchor() ?? lastContextPoint }
      : null;
    menuSeen = false;
  },
  true
);

const menuObserver = new MutationObserver(() => {
  syncConnectorsButton();
  syncFloatingButtons();
  syncContextMenu();
});
menuObserver.observe(document.documentElement, { childList: true, subtree: true });

function syncConnectorsButton() {
  const aiButton = document.querySelector(
    '.ol-toolbar-layout-left button[aria-label*="AI assistant"]'
  );
  const group = aiButton?.closest(".ol-cm-toolbar-button-group");
  if (!group || group.querySelector("[data-overleaf-connectors-toolbar]")) return;

  const button = document.createElement("button");
  button.type = "button";
  button.className = "ol-cm-toolbar-button";
  button.setAttribute("aria-label", "Show connectors");
  button.title = "Connectors";
  button.dataset.overleafConnectorsToolbar = "";

  const icon = document.createElement("span");
  icon.className = "material-symbols";
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("translate", "no");
  icon.textContent = "compare_arrows";
  button.append(icon);

  let query = "";
  button.addEventListener("mousedown", (event) => {
    event.preventDefault();
    connectorInsertRange = currentRange();
    query = selectedWord();
  });
  button.addEventListener("click", () => {
    const rect = button.getBoundingClientRect();
    showConnectors({ x: rect.left, y: rect.bottom }, query);
  });

  group.append(button);
}

function syncFloatingButtons() {
  const toolbar = document.querySelector(".editor-floating-menu");
  if (!toolbar) return;

  if (!toolbar.querySelector('[data-overleaf-floating="synonyms"]')) {
    const button = createFloatingButton("synonyms", "Synonyms", "menu_book");

    // Capture the selection before the button can take focus, then keep it.
    let picked = null;
    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
      picked = {
        word: selectedWord(),
        anchor: selectionAnchor(),
        range: selectionRange(),
      };
    });
    button.addEventListener("click", async () => {
      if (!picked?.word) return;
      lastRange = picked.range;
      const result = await lookup(picked.word);
      showPopover(picked.word, result, picked.anchor ?? lastContextPoint);
      picked = null;
    });

    toolbar.append(createFloatingDivider(), button);
  }

  if (!toolbar.querySelector('[data-overleaf-floating="connectors"]')) {
    const button = createFloatingButton("connectors", "Connectors", "compare_arrows");

    let picked = null;
    button.addEventListener("mousedown", (event) => {
      event.preventDefault();
      picked = { query: selectedWord(), range: currentRange() };
    });
    button.addEventListener("click", () => {
      connectorInsertRange = picked?.range ?? currentRange();
      const rect = button.getBoundingClientRect();
      showConnectors({ x: rect.left, y: rect.bottom }, picked?.query ?? "");
      picked = null;
    });

    toolbar.append(createFloatingDivider(), button);
  }
}

function createFloatingDivider() {
  const divider = document.createElement("div");
  divider.className = "editor-floating-menu-divider";
  return divider;
}

function createFloatingButton(kind, label, iconName) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "editor-floating-menu-button";
  button.setAttribute("aria-label", label);
  button.title = label;
  button.dataset.overleafFloating = kind;

  const icon = document.createElement("span");
  icon.className = "material-symbols";
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("translate", "no");
  icon.textContent = iconName;
  button.append(icon);
  return button;
}

// Overleaf replaces Safari's context menu with its own React menu, so the
// browser.contextMenus entry never shows in the editor. Add ours to the real
// menu whenever it opens with a selection.
function syncContextMenu() {
  if (!lastContext) return;

  const container = document.querySelector(".editor-context-menu-container");
  if (!container) {
    if (menuSeen) {
      lastContext = null;
      menuSeen = false;
    }
    return;
  }

  menuSeen = true;
  const menu = container.querySelector("ul[role='menu']");
  if (menu && !menu.querySelector("[data-overleaf-synonyms]")) {
    addMenuItem(menu, lastContext);
  }
}

function addMenuItem(menu, context) {
  const divider = document.createElement("li");
  divider.className = "dropdown-divider";
  divider.setAttribute("role", "separator");

  const item = document.createElement("li");
  item.setAttribute("role", "none");
  item.dataset.overleafSynonyms = "";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "dropdown-item";
  button.setAttribute("role", "menuitem");
  button.textContent = `Synonyms for “${shorten(context.word, 40)}”`;
  button.addEventListener("click", async (event) => {
    event.preventDefault();
    event.stopPropagation();
    dismissOverleafMenu();
    showPopover(context.word, await lookup(context.word), context.anchor);
  });

  item.append(button);
  menu.append(divider, item);
}

async function dismissOverleafMenu() {
  const menu = document.querySelector(".editor-context-menu-container [role='menu']");
  menu?.dispatchEvent(
    new KeyboardEvent("keydown", { key: "Escape", code: "Escape", bubbles: true })
  );
  await Promise.resolve();
  if (document.querySelector(".editor-context-menu-container")) {
    document.body.dispatchEvent(new MouseEvent("mousedown", { bubbles: true }));
  }
}

async function lookup(word) {
  try {
    const response = await browser.runtime.sendMessage({ type: "lookup-synonyms", word });
    return response?.result ?? { groups: [], more: [], notice: "" };
  } catch {
    return { groups: [], more: [], notice: "" };
  }
}

browser.runtime.onMessage.addListener((message) => {
  if (message?.type === "show-synonyms") {
    showPopover(message.word, message.result, selectionAnchor() ?? lastContextPoint);
  }
});

function createPopoverShell(titleText) {
  closePopover();

  host = document.createElement("div");
  host.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = POPOVER_CSS;

  const popover = document.createElement("div");
  popover.className = "popover";

  const head = document.createElement("div");
  head.className = "head";
  const title = document.createElement("span");
  title.className = "word";
  title.textContent = titleText;
  const close = document.createElement("button");
  close.className = "close";
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";
  close.addEventListener("click", closePopover);
  head.append(title, close);
  popover.append(head);

  shadow.append(style, popover);
  document.documentElement.append(host);
  return { popover, close };
}

function positionPopover(popover, anchor) {
  const margin = 8;
  const box = popover.getBoundingClientRect();
  const left = Math.min(
    Math.max(margin, anchor.x),
    Math.max(margin, window.innerWidth - box.width - margin)
  );
  let top = anchor.y + 8;
  if (top + box.height > window.innerHeight - margin) {
    top = Math.max(margin, anchor.y - box.height - 8);
  }

  popover.style.left = `${left}px`;
  popover.style.top = `${top}px`;
  popover.style.visibility = "visible";
}

function showPopover(word, result, anchor) {
  anchor = anchor ?? { x: window.innerWidth / 2, y: window.innerHeight / 3 };
  const { popover, close } = createPopoverShell(word);

  const groups = result?.groups ?? [];
  const more = result?.more ?? [];

  if (groups.length) {
    for (const group of groups) {
      popover.append(renderGroup(group));
    }
    for (const group of more) {
      popover.append(
        sectionLabel(group.pos ? `More · ${group.pos}` : "More"),
        renderWords(group.words)
      );
    }
  } else if (more.length) {
    for (const group of more) {
      if (group.pos) popover.append(sectionLabel(group.pos));
      popover.append(renderWords(group.words));
    }
  } else {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No synonyms found.";
    popover.append(empty);
  }

  if (result?.notice) {
    const notice = document.createElement("p");
    notice.className = "empty";
    notice.textContent = result.notice;
    popover.append(notice);
  }

  positionPopover(popover, anchor);
  close.focus({ preventScroll: true });
}

function showConnectors(anchor, query = "") {
  if (host?.dataset.kind === "connectors") {
    closePopover();
    return;
  }

  const { popover } = createPopoverShell("Connectors");
  host.dataset.kind = "connectors";
  popover.classList.add("connectors");

  const search = document.createElement("input");
  search.className = "search";
  search.type = "search";
  search.placeholder = "Search connectors…";
  search.setAttribute("aria-label", "Search connectors");
  search.value = query;

  const list = document.createElement("div");
  search.addEventListener("input", () => renderConnectorResults(list, search.value));

  popover.append(search, list);
  renderConnectorResults(list, query);
  positionPopover(popover, anchor);
  search.focus({ preventScroll: true });
  search.setSelectionRange(query.length, query.length);
}

function filterConnectors(query) {
  const q = query.trim().toLowerCase();
  if (!q) return CONNECTOR_CATEGORIES;

  return CONNECTOR_CATEGORIES.filter((category) => {
    const label = `${category.name} ${category.keywords.join(" ")}`.toLowerCase();
    return (
      label.includes(q) ||
      category.items.some((item) => item.toLowerCase().includes(q))
    );
  });
}

function renderConnectorResults(container, query) {
  container.textContent = "";
  const categories = filterConnectors(query);

  if (!categories.length) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No connectors found.";
    container.append(empty);
    return;
  }

  for (const category of categories) {
    const section = document.createElement("div");
    section.className = "group";

    const label = document.createElement("div");
    label.className = "section-label";
    label.textContent = category.name;

    const words = document.createElement("div");
    words.className = "words";
    for (const item of category.items) {
      const chip = document.createElement("button");
      chip.type = "button";
      chip.className = "connector";
      chip.textContent = item;
      chip.title = `Insert “${capitalize(item)}”`;
      chip.addEventListener("click", () => {
        insertAtRange(capitalize(item), connectorInsertRange);
        closePopover();
      });
      words.append(chip);
    }

    section.append(label, words);
    container.append(section);
  }
}

function sectionLabel(text) {
  const label = document.createElement("div");
  label.className = "section-label";
  label.textContent = text;
  return label;
}

function renderGroup(group) {
  const section = document.createElement("div");
  section.className = "group";

  const meaning = document.createElement("div");
  meaning.className = "meaning";
  if (group.pos) {
    const pos = document.createElement("span");
    pos.className = "pos";
    pos.textContent = group.pos;
    meaning.append(pos);
  }
  const text = document.createElement("span");
  text.textContent = shorten(group.meaning || "", 110);
  meaning.append(text);
  if (group.meaning) meaning.title = group.meaning;

  section.append(meaning, renderWords(group.synonyms));
  return section;
}

function renderWords(words) {
  const list = document.createElement("div");
  list.className = "words";
  for (const synonym of words) {
    const action = document.createElement("button");
    action.type = "button";
    action.className = "synonym";
    action.textContent = synonym;
    action.title = `Replace selection with “${synonym}”`;
    action.addEventListener("click", () => {
      replaceSelection(synonym);
      closePopover();
    });
    list.append(action);
  }
  return list;
}

function selectedWord() {
  const selection = window.getSelection();
  if (!selection || selection.isCollapsed) return "";
  return selection.toString().trim().replace(/\s+/g, " ").slice(0, 120);
}

function selectionAnchor() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return null;
  return { x: rect.left, y: rect.bottom };
}

function selectionRange() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  return selection.getRangeAt(0).cloneRange();
}

function replaceSelection(text) {
  return insertAtRange(text, lastRange);
}

function insertAtRange(text, range) {
  if (!range || !range.startContainer.isConnected) return false;

  const container = range.startContainer;
  const element =
    container.nodeType === Node.ELEMENT_NODE ? container : container.parentElement;
  const editor = element?.closest(".cm-editor") ?? document.querySelector(".cm-editor");
  (editor?.querySelector(".cm-content") ?? editor)?.focus();

  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(range);
  return document.execCommand("insertText", false, text);
}

function currentRange() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0) return null;
  return selection.getRangeAt(0).cloneRange();
}

function capitalize(text) {
  return text.charAt(0).toUpperCase() + text.slice(1);
}

function shorten(text, max) {
  return text.length > max ? `${text.slice(0, max - 1)}…` : text;
}

function closePopover() {
  if (host) {
    host.remove();
    host = null;
  }
}

document.addEventListener(
  "mousedown",
  (event) => {
    if (!host || event.target === host) return;
    const target = event.target instanceof Element ? event.target : null;
    if (target?.closest("[data-overleaf-connectors-toolbar]")) return;
    closePopover();
  },
  true
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePopover();
});
