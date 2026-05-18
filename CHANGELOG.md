# Changelog

## 0.5.0 — 2026-05-16

### Export
- **HTML / PDF / PNG / JPEG export.** Commands: `Markdown: Export as HTML / PDF / PNG / JPEG`, and `Markdown: Export…` for a picker. Available from Command Palette, the new **Export** status-bar item, and right-click on any `.md` file.
- **Chromium auto-resolution.** Uses your installed Chrome / Edge / Chromium if found; otherwise downloads a managed Chromium on first PDF/image export (~150 MB, one-time per machine). Override the binary with `mdViewToggle.export.executablePath`.
- **Export settings**: `outputDirectory`, `executablePath`, `pdfFormat` (A4 / Letter / etc.), `pdfMargin`, `pdfDisplayHeaderFooter`, `imageQuality`.

### Preview enhancements (markdown-it plugins)
- **GitHub-style task lists.** `- [ ] task` / `- [x] done` render as checkboxes in the preview AND in exports.
- **Emoji shortcodes.** `:smile:`, `:rocket:`, etc.
- **Admonition containers.** `::: warning … :::` (also `note`, `tip`, `danger`, `info`) render as styled callout blocks.
- **Mermaid diagrams.** Fenced ` ```mermaid ` blocks render as SVG via mermaid.js (loaded from `mdViewToggle.preview.mermaidServer`, defaults to unpkg.com).
- Each plugin toggleable: `mdViewToggle.preview.taskLists`, `.emoji`, `.containers`, `.mermaid`.

### Internals
- Source restructured into `src/*.js` modules; bundled with `esbuild` into `dist/extension.js` for distribution. Build script: `npm run build`.

## 0.4.0 — 2026-05-16

- **GitHub-styled preview by default.** Every markdown preview gets GitHub's rendering applied (fonts, colors, code blocks, tables). Auto-switches between light and dark to match VS Code's theme.
- **7 theme variants:** Auto, Light, Dark, Dark Dimmed, Dark High Contrast, Dark Colorblind (Protanopia/Deuteranopia), Light Colorblind. Switch via the new status-bar item or the `Markdown: Pick GitHub Preview Theme` command.
- **Theme status-bar item** alongside the existing mode indicator. Shows current variant; click to open the theme picker.
- **New setting** `mdViewToggle.githubTheme` — persists your theme choice in workspace settings.
- CSS sourced from [`github-markdown-css`](https://github.com/sindresorhus/github-markdown-css) (Sindre Sorhus, MIT).

## 0.3.0 — 2026-05-16

- **Split view toggle.** Third icon in the editor title bar — opens preview alongside source in a side-by-side layout. Remembered per file like the other two modes.
- **Status-bar indicator.** Bottom-right status bar shows the current mode (`Source` / `Rendered` / `Split`) when a markdown file or preview is active. Click to cycle.
- **Auto-open important docs as rendered.** `README.md`, `CHANGELOG.md`, `LICENSE.md`, `CONTRIBUTING.md`, `CODE_OF_CONDUCT.md` default to rendered view. Configurable via `mdViewToggle.autoOpenRenderedFor`.
- **Workspace command:** `Markdown: Set All Workspace .md to Open as Rendered` — marks every `.md` in the workspace (up to 50) to open as rendered. Great for docs folders.
- `Ctrl+Alt+M` / `Cmd+Alt+M` now cycles **Source → Rendered → Split → Source** (was 2-state in v0.2.0).

## 0.2.0 — 2026-05-16

- **Remember last view per file.** Whichever mode you last picked (rendered or source) for a `.md` file is restored automatically the next time you open it.
- **Toggle keybinding: `Ctrl+Alt+M` / `Cmd+Alt+M`.** Cycle between rendered and source from either the editor or the preview, without reaching for the mouse.
- **New command palette entry:** `Markdown: Toggle View (Rendered ↔ Source)`.

## 0.1.0 — 2026-05-14

- Initial release.
- Adds **Rendered** and **Default (Source)** icons to the editor title bar for `.md` files.
- Wraps the built-in `markdown.showPreview` and `markdown.showSource` commands.
