const vscode = require('vscode');

const STATE_PREFIX = 'mdViewToggle.';
const seenInSession = new Set();
let statusBarItem = null;
let themeStatusBarItem = null;

const THEME_OPTIONS = [
  { value: 'auto', label: 'Auto', detail: 'Follow VS Code color theme' },
  { value: 'light', label: 'Light', detail: 'GitHub light' },
  { value: 'dark', label: 'Dark', detail: 'GitHub dark' },
  { value: 'dark_dimmed', label: 'Dark Dimmed', detail: 'Reduced-contrast dark' },
  { value: 'dark_high_contrast', label: 'Dark High Contrast', detail: 'Maximum contrast dark' },
  { value: 'dark_colorblind', label: 'Dark Colorblind', detail: 'Protanopia & Deuteranopia (dark)' },
  { value: 'light_colorblind', label: 'Light Colorblind', detail: 'Protanopia & Deuteranopia (light)' },
];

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

function createThemeStatusBar(context) {
  themeStatusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    99
  );
  themeStatusBarItem.command = 'mdViewToggle.pickGithubTheme';
  themeStatusBarItem.tooltip = 'Click to change GitHub preview theme';
  context.subscriptions.push(themeStatusBarItem);
}

function currentThemeChoice() {
  return vscode.workspace
    .getConfiguration('mdViewToggle')
    .get('githubTheme', 'auto');
}

function resolveAutoVariant() {
  const kind = vscode.window.activeColorTheme?.kind;
  if (kind === vscode.ColorThemeKind.Dark || kind === vscode.ColorThemeKind.HighContrast) {
    return 'dark';
  }
  return 'light';
}

function themeLabel(choice) {
  const option = THEME_OPTIONS.find((o) => o.value === choice);
  if (choice === 'auto') return `Auto (${resolveAutoVariant()})`;
  return option ? option.label : choice;
}

function updateThemeStatusBar() {
  if (!themeStatusBarItem) return;
  if (!isMarkdownContext()) {
    themeStatusBarItem.hide();
    return;
  }
  themeStatusBarItem.text = `$(symbol-color) GitHub: ${themeLabel(currentThemeChoice())}`;
  themeStatusBarItem.show();
}

async function applyThemeChoice(context, value) {
  const target = vscode.workspace.workspaceFolders?.length
    ? vscode.ConfigurationTarget.Workspace
    : vscode.ConfigurationTarget.Global;

  await vscode.workspace
    .getConfiguration('mdViewToggle')
    .update('githubTheme', value, target);

  const mdConfig = vscode.workspace.getConfiguration('markdown');
  const current = mdConfig.get('styles') || [];
  const ourPrefix = context.asAbsolutePath('themes');
  const filtered = current.filter((p) => !String(p).startsWith(ourPrefix));
  if (value !== 'auto') {
    filtered.push(context.asAbsolutePath(`themes/${value}.css`));
  }
  await mdConfig.update('styles', filtered, target);
}

async function pickGithubTheme(context) {
  const current = currentThemeChoice();
  const items = THEME_OPTIONS.map((opt) => ({
    label: opt.label,
    detail: opt.detail,
    description: opt.value === current ? '(current)' : '',
    value: opt.value,
  }));

  const choice = await vscode.window.showQuickPick(items, {
    title: 'Pick GitHub Preview Theme',
    placeHolder: 'Choose a markdown preview theme',
    matchOnDetail: true,
  });
  if (!choice) return;

  await applyThemeChoice(context, choice.value);
  updateThemeStatusBar();
}

function activate(context) {
  createStatusBar(context);
  createThemeStatusBar(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('mdViewToggle.showRendered', () => showRendered(context)),
    vscode.commands.registerCommand('mdViewToggle.showDefault', () => showDefault(context)),
    vscode.commands.registerCommand('mdViewToggle.showSplit', () => showSplit(context)),
    vscode.commands.registerCommand('mdViewToggle.cycleView', () => cycleView(context)),
    vscode.commands.registerCommand('mdViewToggle.openAllAsRendered', () => openAllAsRendered(context)),
    vscode.commands.registerCommand('mdViewToggle.pickGithubTheme', () => pickGithubTheme(context)),
    vscode.window.onDidChangeActiveTextEditor((editor) => {
      applyRememberedView(context, editor);
      updateStatusBar();
      updateThemeStatusBar();
    }),
    vscode.window.tabGroups.onDidChangeTabs(() => {
      updateStatusBar();
      updateThemeStatusBar();
    }),
    vscode.window.onDidChangeActiveColorTheme(() => updateThemeStatusBar()),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('mdViewToggle.githubTheme')) {
        updateThemeStatusBar();
      }
    })
  );

  applyRememberedView(context, vscode.window.activeTextEditor);
  updateStatusBar();
  updateThemeStatusBar();
}

function deactivate() {}

module.exports = { activate, deactivate };
