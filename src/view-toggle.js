const vscode = require('vscode');

const STATE_PREFIX = 'mdViewToggle.';
const seenInSession = new Set();
let statusBarItem = null;

function isMarkdownPreviewActive() {
  const tab = vscode.window.tabGroups?.activeTabGroup?.activeTab;
  if (!tab) return false;
  const input = tab.input;
  if (input && typeof input === 'object' && 'viewType' in input) {
    return String(input.viewType).includes('markdown.preview');
  }
  return false;
}

function activeMarkdownUri() {
  const editor = vscode.window.activeTextEditor;
  if (editor && editor.document.languageId === 'markdown') {
    return editor.document.uri.toString();
  }
  const tab = vscode.window.tabGroups?.activeTabGroup?.activeTab;
  const input = tab?.input;
  if (input && typeof input === 'object' && 'uri' in input && input.uri) {
    return input.uri.toString();
  }
  return null;
}

function isMarkdownContext() {
  const editor = vscode.window.activeTextEditor;
  if (editor && editor.document.languageId === 'markdown') return true;
  return isMarkdownPreviewActive();
}

function currentMode() {
  if (!isMarkdownContext()) return null;
  const groups = vscode.window.tabGroups?.all || [];
  if (groups.length > 1) {
    const anyPreview = groups.some((g) =>
      g.tabs.some((t) => {
        const input = t.input;
        return input && typeof input === 'object' && 'viewType' in input
          && String(input.viewType).includes('markdown.preview');
      })
    );
    if (anyPreview) return 'split';
  }
  if (isMarkdownPreviewActive()) return 'rendered';
  return 'source';
}

function rememberMode(context, mode) {
  const uri = activeMarkdownUri();
  if (uri) context.workspaceState.update(STATE_PREFIX + uri, mode);
}

async function showRendered(context) {
  if (!isMarkdownPreviewActive()) {
    await vscode.commands.executeCommand('markdown.showPreview');
  }
  rememberMode(context, 'rendered');
  updateStatusBar();
}

async function showDefault(context) {
  if (isMarkdownPreviewActive()) {
    await vscode.commands.executeCommand('markdown.showSource');
  }
  rememberMode(context, 'source');
  updateStatusBar();
}

async function showSplit(context) {
  await vscode.commands.executeCommand('markdown.showPreviewToSide');
  rememberMode(context, 'split');
  updateStatusBar();
}

async function cycleView(context) {
  const mode = currentMode();
  if (mode === 'source') {
    await showRendered(context);
  } else if (mode === 'rendered') {
    await showSplit(context);
  } else {
    await showDefault(context);
  }
}

function autoOpenPatterns() {
  return vscode.workspace
    .getConfiguration('mdViewToggle')
    .get('autoOpenRenderedFor', []);
}

function matchesAutoPattern(uriString) {
  const patterns = autoOpenPatterns();
  if (!patterns.length) return false;
  const basename = decodeURIComponent(uriString).split('/').pop().toLowerCase();
  return patterns.some((p) => String(p).toLowerCase() === basename);
}

function applyRememberedView(context, editor) {
  if (!editor || editor.document.languageId !== 'markdown') return;
  const uri = editor.document.uri.toString();
  if (seenInSession.has(uri)) return;
  seenInSession.add(uri);

  const pref = context.workspaceState.get(STATE_PREFIX + uri);
  if (pref === 'rendered') {
    vscode.commands.executeCommand('markdown.showPreview');
  } else if (pref === 'split') {
    vscode.commands.executeCommand('markdown.showPreviewToSide');
  } else if (!pref && matchesAutoPattern(uri)) {
    vscode.commands.executeCommand('markdown.showPreview');
  }
}

async function openAllAsRendered(context) {
  const HARD_CAP = 50;
  const found = await vscode.workspace.findFiles(
    '**/*.md',
    '**/node_modules/**',
    HARD_CAP + 1
  );
  const targets = found.slice(0, HARD_CAP);
  for (const file of targets) {
    await context.workspaceState.update(STATE_PREFIX + file.toString(), 'rendered');
  }

  seenInSession.clear();
  const editor = vscode.window.activeTextEditor;
  if (editor?.document.languageId === 'markdown' && !isMarkdownPreviewActive()) {
    await vscode.commands.executeCommand('markdown.showPreview');
  }

  const overCap = found.length > HARD_CAP;
  const msg = overCap
    ? `Set ${HARD_CAP} markdown files to default to rendered view. (capped at ${HARD_CAP} — re-run to process more.)`
    : `Set ${targets.length} markdown files to default to rendered view.`;
  vscode.window.showInformationMessage(msg);
}

function createStatusBar(context) {
  statusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    100
  );
  statusBarItem.command = 'mdViewToggle.cycleView';
  statusBarItem.tooltip = 'Click to cycle Markdown view: Source → Rendered → Split';
  context.subscriptions.push(statusBarItem);
}

function updateStatusBar() {
  if (!statusBarItem) return;
  if (!isMarkdownContext()) {
    statusBarItem.hide();
    return;
  }
  const mode = currentMode();
  if (mode === 'split') {
    statusBarItem.text = '$(layout-sidebar-right) Split';
  } else if (mode === 'rendered') {
    statusBarItem.text = '$(preview) Rendered';
  } else {
    statusBarItem.text = '$(code) Source';
  }
  statusBarItem.show();
}

module.exports = {
  isMarkdownPreviewActive,
  isMarkdownContext,
  activeMarkdownUri,
  showRendered,
  showDefault,
  showSplit,
  cycleView,
  applyRememberedView,
  openAllAsRendered,
  createStatusBar,
  updateStatusBar,
};
