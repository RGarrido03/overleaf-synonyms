let host = null;
let lastContextPoint = null;
let lastContext = null;
let lastRange = null;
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

// Overleaf replaces Safari's context menu with its own React menu, so the
// browser.contextMenus entry never shows in the editor. Add ours to the real
// menu whenever it opens with a selection.
const menuObserver = new MutationObserver(() => {
  syncFloatingButton();
  syncContextMenu();
});
menuObserver.observe(document.documentElement, { childList: true, subtree: true });

function syncFloatingButton() {
  const toolbar = document.querySelector(".editor-floating-menu");
  if (!toolbar || toolbar.querySelector("[data-overleaf-synonyms-floating]")) return;

  const divider = document.createElement("div");
  divider.className = "editor-floating-menu-divider";

  const button = document.createElement("button");
  button.type = "button";
  button.className = "editor-floating-menu-button";
  button.setAttribute("aria-label", "Synonyms");
  button.title = "Synonyms";
  button.dataset.overleafSynonymsFloating = "";

  const icon = document.createElement("span");
  icon.className = "material-symbols";
  icon.setAttribute("aria-hidden", "true");
  icon.setAttribute("translate", "no");
  icon.textContent = "menu_book";
  button.append(icon);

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

  toolbar.append(divider, button);
}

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
    return response?.result ?? { groups: [], more: [] };
  } catch {
    return { groups: [], more: [] };
  }
}

browser.runtime.onMessage.addListener((message) => {
  if (message?.type === "show-synonyms") {
    showPopover(message.word, message.result, selectionAnchor() ?? lastContextPoint);
  }
});

function showPopover(word, result, anchor) {
  closePopover();
  anchor = anchor ?? { x: window.innerWidth / 2, y: window.innerHeight / 3 };

  host = document.createElement("div");
  host.style.cssText =
    "position:fixed;top:0;left:0;width:0;height:0;z-index:2147483647;";
  const shadow = host.attachShadow({ mode: "open" });

  const style = document.createElement("style");
  style.textContent = `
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
    .synonym {
      padding: 2px 8px;
      border: 0;
      border-radius: 999px;
      background: rgba(120, 120, 128, 0.12);
      color: inherit;
      font: inherit;
      line-height: 1.5;
      cursor: pointer;
    }
    .synonym:hover { background: rgba(10, 132, 255, 0.18); }
    .synonym:focus-visible { outline: 2px solid #0a84ff; outline-offset: 1px; }
    .section-label {
      margin: 12px 0 2px;
      color: rgba(28, 28, 30, 0.5);
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 0.06em;
      text-transform: uppercase;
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
      .synonym { background: rgba(255, 255, 255, 0.1); }
      .synonym:hover { background: rgba(10, 132, 255, 0.3); }
      .section-label { color: rgba(242, 242, 247, 0.5); }
    }
  `;

  const popover = document.createElement("div");
  popover.className = "popover";

  const head = document.createElement("div");
  head.className = "head";
  const title = document.createElement("span");
  title.className = "word";
  title.textContent = word;
  const close = document.createElement("button");
  close.className = "close";
  close.type = "button";
  close.setAttribute("aria-label", "Close");
  close.textContent = "×";
  close.addEventListener("click", closePopover);
  head.append(title, close);
  popover.append(head);

  const groups = result?.groups ?? [];
  const more = result?.more ?? [];

  if (groups.length) {
    for (const group of groups) {
      popover.append(renderGroup(group));
    }
    if (more.length) {
      const label = document.createElement("div");
      label.className = "section-label";
      label.textContent = "More";
      popover.append(label, renderWords(more));
    }
  } else if (more.length) {
    popover.append(renderWords(more));
  } else {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No synonyms found.";
    popover.append(empty);
  }

  shadow.append(style, popover);
  document.documentElement.append(host);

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
  close.focus({ preventScroll: true });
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
  if (!lastRange || !lastRange.startContainer.isConnected) return false;

  const container = lastRange.startContainer;
  const element =
    container.nodeType === Node.ELEMENT_NODE ? container : container.parentElement;
  const editor = element?.closest(".cm-editor") ?? document.querySelector(".cm-editor");
  (editor?.querySelector(".cm-content") ?? editor)?.focus();

  const selection = window.getSelection();
  selection.removeAllRanges();
  selection.addRange(lastRange);
  return document.execCommand("insertText", false, text);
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
    if (host && event.target !== host) closePopover();
  },
  true
);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") closePopover();
});
