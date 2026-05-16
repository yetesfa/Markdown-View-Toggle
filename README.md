# Markdown View Toggle

One-click toggle between **rendered preview** and **source** for Markdown files in VS Code — inspired by [Warp](https://www.warp.dev/)'s markdown behavior.

Two small icons are added to the top-right of every `.md` editor tab:

- **Code icon** — switch to the raw markdown source
- **Preview icon** — switch to the rendered preview

That's it. No configuration. No bloat.

## Features

- Adds toggle icons to the editor title bar for any `.md` file
- Works on both the source editor tab and the preview tab — the icons stay visible so you can flip back and forth
- Zero dependencies — wraps the built-in `markdown.showPreview` / `markdown.showSource` commands

## Install

### Cursor, VSCodium, Gitpod, Theia (uses Open VSX)

Search **"Markdown View Toggle"** in the Extensions sidebar, or:

```
ext install YetesfaAlemayehu.md-view-toggle
```

### VS Code (official Microsoft build)

Download the latest `md-view-toggle-X.Y.Z.vsix` from the [Releases page](https://github.com/yetesfa/md-view-toggle/releases), then:

```bash
code --install-extension md-view-toggle-X.Y.Z.vsix
```

Or in VS Code: `Ctrl+Shift+P` → **Extensions: Install from VSIX...** → pick the downloaded file.

## Usage

Open any `.md` file. Look at the top-right of the tab — you'll see the two icons. Click to toggle.

## Commands

| Command | Description |
|---------|-------------|
| `Markdown: Show Rendered` | Open the rendered preview |
| `Markdown: Show Default (Source)` | Open the raw markdown source |

Both commands are available from the Command Palette (`Ctrl/Cmd + Shift + P`).

## Why?

VS Code already has `Open Preview` and `Open Preview to the Side`, but switching back to the source from the preview takes an extra click through the command palette or a keyboard shortcut you have to remember. This extension makes the toggle one click in a place you're already looking.

## License

MIT © [Yetesfa Alemayehu](https://github.com/yetesfa)
