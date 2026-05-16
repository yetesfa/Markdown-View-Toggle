# Publishing checklist

End-to-end steps to ship this extension to the VS Code Marketplace (and Open VSX for VSCodium/Cursor users).

---

## Prerequisites (one-time, ~30 min)

### 1. Install the publish CLIs

```bash
npm install -g @vscode/vsce ovsx
```

### 2. Get a Personal Access Token (PAT) from Azure DevOps

1. Go to [dev.azure.com](https://dev.azure.com/) — sign in with the same Microsoft account you used to register the `YetesfaAlemayehu` publisher.
2. Top-right user icon → **Personal access tokens** → **+ New Token**.
3. Set:
   - **Name:** `vsce-publish`
   - **Organization:** ⚠️ **All accessible organizations** (NOT the default single org — single-org PATs fail to publish with a confusing error)
   - **Expiration:** 1 year (max)
   - **Scopes:** click **Show all scopes**, then under **Marketplace** check **Manage**
4. Click **Create** and copy the token immediately — you can't see it again.

### 3. Log in

```bash
vsce login YetesfaAlemayehu
# paste the PAT when prompted
```

### 4. (Optional but recommended) Open VSX setup

VSCodium, Cursor, Gitpod, and Theia don't use the official marketplace — they use [Open VSX](https://open-vsx.org/). One-time setup:

1. Sign in to [open-vsx.org](https://open-vsx.org/) with GitHub.
2. Click your avatar → **Settings** → **Access Tokens** → **Generate new token**.
3. Create the namespace once:
   ```bash
   npx ovsx create-namespace YetesfaAlemayehu --pat <OPEN_VSX_TOKEN>
   ```

---

## Create the GitHub repo

The marketplace listing links to a `repository` URL in `package.json`. You haven't pushed yet — do it now:

```bash
cd ~/Documents/md-view-toggle

# init local repo
git init
git add .
git commit -m "Initial commit — Markdown View Toggle v0.1.0"

# create the repo on GitHub (requires gh CLI logged in)
gh repo create YetesfaAlemayehu/md-view-toggle --public --source=. --remote=origin --push

# OR manually: create the repo on github.com, then:
# git remote add origin https://github.com/YetesfaAlemayehu/md-view-toggle.git
# git branch -M main
# git push -u origin main
```

If you don't have `gh` installed: `sudo apt install gh && gh auth login` (Linux), or grab it from [cli.github.com](https://cli.github.com/).

---

## Publish

### Smoke-test the package first

```bash
vsce package
# produces md-view-toggle-0.1.0.vsix
code --install-extension md-view-toggle-0.1.0.vsix
# reload window, open a .md file, confirm the two icons appear
```

If anything looks off, fix it and re-run `vsce package`. **Do not publish without smoke-testing locally first** — once a version is published you cannot overwrite it; you'd have to bump to 0.1.1.

### Publish to VS Code Marketplace

```bash
vsce publish
```

That's it. The extension appears at:
- `https://marketplace.visualstudio.com/items?itemName=YetesfaAlemayehu.md-view-toggle`

Indexing for search takes ~5-15 minutes. Install via `ext install YetesfaAlemayehu.md-view-toggle` works almost immediately.

### Publish to Open VSX (same .vsix)

```bash
npx ovsx publish md-view-toggle-0.1.0.vsix --pat <OPEN_VSX_TOKEN>
```

---

## Releasing future versions

```bash
# auto-bumps package.json version, commits, tags
vsce publish patch   # 0.1.0 → 0.1.1
vsce publish minor   # 0.1.0 → 0.2.0
vsce publish major   # 0.1.0 → 1.0.0

# then re-publish the new .vsix to Open VSX
npx ovsx publish *.vsix --pat <OPEN_VSX_TOKEN>

# push the version bump commit and tag
git push && git push --tags
```

---

## Troubleshooting

- **"ERR Invalid publisher name"** — your PAT was created with single-org scope. Re-create with "All accessible organizations".
- **"Make sure to edit the README.md before publishing"** — the README still contains placeholder text vsce dislikes; ours is clean so this shouldn't trigger.
- **Icon doesn't show up** — confirm `icon.png` is in the project root, listed in `package.json`, and NOT excluded by `.vscodeignore`.
- **CHANGELOG.md missing warning** — non-blocking. Add one later if you want a release log on the marketplace page.
