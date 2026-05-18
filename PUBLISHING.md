# Publishing checklist

End-to-end steps to ship this extension publicly **without a credit card**, via:

1. **Open VSX Registry** — covers Cursor, VSCodium, Gitpod, Theia (the open-source VS Code forks)
2. **GitHub Releases** — covers official VS Code users (one-click `.vsix` install)

> **Microsoft Marketplace** (`marketplace.visualstudio.com`) requires Azure DevOps + a credit card on file in some regions. If you ever get a card, see the appendix at the bottom — the package.json is already configured for it.

---

## Step 1 — Push to GitHub

The Open VSX listing and `.vsix` releases both live in your GitHub repo. Push the project first.

### Install the GitHub CLI

```bash
sudo snap install gh
gh auth login
# choose: GitHub.com → HTTPS → Yes (authenticate Git) → Login with web browser
# follow the link, paste the one-time code, authorize
```

### Push the repo

```bash
cd ~/Documents/md-view-toggle
git init
git add .
git commit -m "Initial commit — Markdown View Toggle v0.1.0"
gh repo create yetesfa/Markdown-View-Toggle --public --source=. --remote=origin --push
```

You should now see your code at `https://github.com/yetesfa/Markdown-View-Toggle`.

---

## Step 2 — Open VSX Registry (free, GitHub login, no card)

### Sign in

1. Go to https://open-vsx.org
2. Click **Log in** (top right) → **GitHub** → authorize
3. Open VSX uses your GitHub username (`YetesfaAlemayehu`) automatically

### Generate a publish token

1. Click your avatar (top right) → **Settings**
2. **Access Tokens** → **Generate New Token**
3. Description: `vsce-publish`
4. Click **Generate** — copy the token immediately (you only see it once)

Store it somewhere safe — a password manager or a scratch file. You'll need it again for future releases.

### Create your namespace (one-time)

Open VSX requires you to "claim" your publisher name once before you can publish under it:

```bash
npx ovsx create-namespace YetesfaAlemayehu --pat <YOUR_OPEN_VSX_TOKEN>
```

Expected output: `Created namespace YetesfaAlemayehu`. If it says "already exists" — that's fine too, you own it.

### Publish

```bash
cd ~/Documents/md-view-toggle
npx ovsx publish md-view-toggle-0.1.0.vsix --pat <YOUR_OPEN_VSX_TOKEN>
```

After ~30 seconds your extension is live at:

```
https://open-vsx.org/extension/yetesfa/Markdown-View-Toggle
```

Cursor / VSCodium users can now search "Markdown View Toggle" in their Extensions sidebar.

---

## Step 3 — GitHub Release (for official VS Code users)

The official VS Code app doesn't read from Open VSX. To reach those users, attach the `.vsix` to a GitHub Release:

```bash
cd ~/Documents/md-view-toggle
git tag v0.1.0
git push --tags

gh release create v0.1.0 \
  md-view-toggle-0.1.0.vsix \
  --title "v0.1.0 — Initial release" \
  --notes "Adds toggle icons to the editor title bar for .md files. See README for usage."
```

This creates a public release page at `github.com/yetesfa/Markdown-View-Toggle/releases/tag/v0.1.0` with the `.vsix` attached. Users install it with:

```bash
code --install-extension md-view-toggle-0.1.0.vsix
```

The README already links to this page.

---

## Releasing future versions

```bash
# 1. Bump version in package.json, commit
npm version patch    # 0.1.0 → 0.1.1  (or: minor / major)
git push

# 2. Rebuild the .vsix
vsce package

# 3. Publish to Open VSX
npx ovsx publish md-view-toggle-0.1.1.vsix --pat <YOUR_OPEN_VSX_TOKEN>

# 4. Cut a GitHub release
git push --tags
gh release create v0.1.1 md-view-toggle-0.1.1.vsix --generate-notes
```

---

## Appendix — Microsoft Marketplace (if you ever get a card)

The `package.json` is already configured. When ready:

```bash
# 1. Get an Azure DevOps PAT (Marketplace: Manage scope, All accessible orgs)
vsce login YetesfaAlemayehu

# 2. Publish
vsce publish
```

That's the only difference. Same `.vsix`, additional registry. Users would then install via `ext install YetesfaAlemayehu.md-view-toggle` in official VS Code.

---

## Troubleshooting

- **`npx ovsx create-namespace` says "unauthorized"** — token was generated for a different GitHub account, or scope expired. Generate a new one.
- **GitHub Release shows the `.vsix` but `code --install-extension` fails** — make sure the user downloads the raw file, not the GitHub page HTML. The asset URL ends in `.vsix`.
- **Open VSX listing has no icon** — verify `icon.png` is at the project root and not in `.vscodeignore`. Repackage with `vsce package` and re-upload.
