const vscode = require('vscode');
const { isMarkdownContext } = require('./view-toggle');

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

module.exports = { createThemeStatusBar, updateThemeStatusBar, pickGithubTheme };
