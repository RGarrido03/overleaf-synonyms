# Overleaf Synonyms

A Safari web extension for [Overleaf](https://overleaf.com): select a word or phrase in the editor, right-click, and pick **Synonyms for “…”** from Overleaf's own context menu.

The popover groups synonyms by meaning (part of speech + definition) using [dictionaryapi.dev](https://dictionaryapi.dev), complemented by [Datamuse](https://www.datamuse.com/api/) for extra words and expressions. Clicking a synonym replaces the selection in the editor.

It also adds a synonyms button to Overleaf's floating selection bar and a searchable, categorized connectors browser to the editor toolbar.

## Requirements

- macOS with Safari 27 (or a recent Safari that supports Manifest V3 extensions)
- Xcode 27 to build the Safari extension wrapper

## Build and install

```bash
xcrun safari-web-extension-converter overleaf-synonyms \
  --project-location OverleafSynonyms \
  --app-name "Overleaf Synonyms" \
  --bundle-identifier com.ruben.overleaf-synonyms \
  --macos-only --no-open --no-prompt --force
```

Then open the generated project in Xcode, select your signing team, and run it. Finally, in Safari:

1. Settings → Extensions → enable **Overleaf Synonyms**
2. Allow it on overleaf.com
3. Select text in Overleaf, right-click, choose **Synonyms for “…”**

## Notes

- Safari extensions do not run inside web apps added to the Dock, so use Overleaf in a Safari tab or window.
- The editor entry is injected into Overleaf's custom context menu, so a major Overleaf redesign could require selector updates.
- No API keys are needed; both thesaurus sources are free.

## Layout

- `overleaf-synonyms/` – the web extension (manifest, background service worker, content script)
- `OverleafSynonyms/` – the Xcode wrapper project
