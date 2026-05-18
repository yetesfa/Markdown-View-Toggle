# Markdown View Toggle

One-click switching between **rendered preview**, **source**, and **split view** for Markdown files in VS Code — inspired by [Warp](https://www.warp.dev/)'s markdown behavior.

Three small icons in the top-right of every `.md` editor tab:

- **Code icon** — raw markdown source
- **Preview icon** — rendered preview
- **Sidebar icon** — split view (source + preview side-by-side)

That's it. No bloat, no opinionated rewrites of the preview, no editor surgery.

## Features

- **GitHub-styled preview.** Every markdown preview gets GitHub's rendering styles by default — fonts, colors, code blocks, tables, blockquotes. Auto-switches between light and dark to match your VS Code theme.
- **7 theme variants** picker. Auto (default), Light, Dark, Dark Dimmed, Dark High Contrast, Dark Colorblind, Light Colorblind. Switch via the status bar or `Markdown: Pick GitHub Preview Theme` command.
- **Three view modes** in the editor title bar — flip between source, rendered, and split with one click.
- **Status-bar indicators.** One shows the current view (`$(code) Source` / `$(preview) Rendered` / `$(layout-sidebar-right) Split`), the other shows the current GitHub theme (`$(symbol-color) GitHub: Auto`). Both are clickable.
- **Remembers per file.** Whichever mode you last picked for a file is restored automatically next time you open it.
- **Auto-open important docs as rendered.** `README.md`, `CHANGELOG.md`, `LICENSE.md`, `CONTRIBUTING.md`, and `CODE_OF_CONDUCT.md` default to rendered view (configurable).
- **Workspace command** to set every `.md` in the workspace to default to rendered (great for docs folders).
- **Keyboard shortcut:** `Ctrl+Alt+M` (Windows/Linux) / `Cmd+Alt+M` (Mac) cycles **Source → Rendered → Split → Source**.

## Install

### Cursor, VSCodium, Gitpod, Theia (uses Open VSX)

Search **"Markdown View Toggle"** in the Extensions sidebar, or:

```
ext install YetesfaAlemayehu.md-view-toggle
```

### VS Code (official Microsoft build)

Search **"Markdown View Toggle"** in the Extensions sidebar, or:

```
ext install YetesfaAlemayehu.md-view-toggle
```

Alternatively, download the latest `md-view-toggle-X.Y.Z.vsix` from the [Releases page](https://github.com/yetesfa/Markdown-View-Toggle/releases) and install via:

```bash
code --install-extension md-view-toggle-X.Y.Z.vsix
```

## Usage

Open any `.md` file. Look at the top-right of the tab — you'll see three icons. Click to switch. The bottom status bar also shows the current mode and acts as a one-click cycle.

## Commands

| Command | Default keybinding |
|---------|--------------------|
| `Markdown: Show Rendered` | — |
| `Markdown: Show Default (Source)` | — |
| `Markdown: Show Split View (Source + Preview)` | — |
| `Markdown: Toggle View (Source → Rendered → Split)` | `Ctrl+Alt+M` / `Cmd+Alt+M` |
| `Markdown: Set All Workspace .md to Open as Rendered` | — |
| `Markdown: Pick GitHub Preview Theme` | — |

All commands are available from the Command Palette (`Ctrl/Cmd + Shift + P`). Rebind the toggle shortcut in **File → Preferences → Keyboard Shortcuts** if `Ctrl+Alt+M` conflicts with something on your system.

## GitHub Preview Themes

The extension applies GitHub's markdown styles to every preview by default. Click the **`GitHub: Auto`** status-bar item (bottom right) to switch variants:

| Variant | Description |
|---------|-------------|
| **Auto** (default) | Follows your VS Code theme — light when VS Code is light, dark when VS Code is dark |
| **Light** | Force GitHub light |
| **Dark** | Force GitHub dark |
| **Dark Dimmed** | GitHub's reduced-contrast dark |
| **Dark High Contrast** | Maximum-contrast dark for accessibility |
| **Dark Colorblind** | Protanopia & Deuteranopia palette (dark) |
| **Light Colorblind** | Protanopia & Deuteranopia palette (light) |

Picking a non-Auto variant writes a path into your workspace's `markdown.styles` setting. Removing or changing that entry (or running the picker again with "Auto") reverts to auto-switching.

CSS comes from [`github-markdown-css`](https://github.com/sindresorhus/github-markdown-css) (MIT, by Sindre Sorhus). Inspired by [`bierner.markdown-preview-github-styles`](https://marketplace.visualstudio.com/items?itemName=bierner.markdown-preview-github-styles) — which you can use alongside or instead if you prefer their packaging.

## Configuration

| Setting | Default | Description |
|---------|---------|-------------|
| `mdViewToggle.autoOpenRenderedFor` | `["README.md", "CHANGELOG.md", "LICENSE.md", "CONTRIBUTING.md", "CODE_OF_CONDUCT.md"]` | Filenames (case-insensitive basename match) that auto-open in rendered view. Per-file preferences set by clicking the icons override this list. Set to `[]` to disable. |
| `mdViewToggle.githubTheme` | `"auto"` | GitHub theme variant for the markdown preview. Easier to set via the status-bar picker than to edit by hand. |

To switch all workspace markdown to rendered, run `Markdown: Set All Workspace .md to Open as Rendered` from the palette.

## Why?

VS Code already has `Open Preview` and `Open Preview to the Side`, but switching modes takes multiple clicks through the command palette or keyboard shortcuts you have to remember. This extension makes every mode one click in a place you're already looking, and remembers your choice per file so you don't have to repeat it.

## License

MIT © [Yetesfa Alemayehu](https://github.com/yetesfa)
