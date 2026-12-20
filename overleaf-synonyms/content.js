let host = null;
let lastContextPoint = null;

document.addEventListener(
  "contextmenu",
  (event) => {
    lastContextPoint = { x: event.clientX, y: event.clientY };
  },
  true
);

browser.runtime.onMessage.addListener((message) => {
  if (message?.type === "show-synonyms") {
    showPopover(message.word, message.synonyms);
  }
});

function showPopover(word, synonyms) {
  closePopover();

  const anchor = selectionAnchor() ?? lastContextPoint ?? {
    x: window.innerWidth / 2,
    y: window.innerHeight / 3,
  };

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
      min-width: 180px;
      max-width: 320px;
      max-height: 320px;
      overflow: auto;
      padding: 10px 12px 12px;
      border: 1px solid rgba(0, 0, 0, 0.14);
      border-radius: 10px;
      background: #fff;
      color: #1c1c1e;
      box-shadow: 0 8px 30px rgba(0, 0, 0, 0.2);
      font: 13px/1.45 -apple-system, BlinkMacSystemFont, "Segoe UI", sans-serif;
      user-select: text;
    }
    .head {
      display: flex;
      align-items: baseline;
      gap: 8px;
      margin-bottom: 6px;
    }
    .word {
      flex: 1;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      font-weight: 600;
      font-size: 14px;
    }
    .close {
      flex: none;
      border: 0;
      padding: 0 2px;
      background: none;
      color: inherit;
      opacity: 0.55;
      font-size: 18px;
      line-height: 1;
      cursor: pointer;
    }
    .close:hover { opacity: 1; }
    ul {
      margin: 0;
      padding: 0;
      list-style: none;
    }
    li {
      padding: 3px 6px;
      margin: 0 -6px;
      border-radius: 6px;
    }
    li:hover { background: rgba(0, 0, 0, 0.06); }
    .empty {
      margin: 0;
      opacity: 0.65;
    }
    @media (prefers-color-scheme: dark) {
      .popover {
        background: #2c2c2e;
        color: #f2f2f7;
        border-color: rgba(255, 255, 255, 0.16);
      }
      li:hover { background: rgba(255, 255, 255, 0.1); }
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

  if (synonyms.length === 0) {
    const empty = document.createElement("p");
    empty.className = "empty";
    empty.textContent = "No synonyms found.";
    popover.append(empty);
  } else {
    const list = document.createElement("ul");
    for (const synonym of synonyms) {
      const item = document.createElement("li");
      item.textContent = synonym;
      list.append(item);
    }
    popover.append(list);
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

function selectionAnchor() {
  const selection = window.getSelection();
  if (!selection || selection.rangeCount === 0 || selection.isCollapsed) return null;
  const rect = selection.getRangeAt(0).getBoundingClientRect();
  if (!rect || (rect.width === 0 && rect.height === 0)) return null;
  return { x: rect.left, y: rect.bottom };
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
