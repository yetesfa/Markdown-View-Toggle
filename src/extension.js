const vscode = require('vscode');
const viewToggle = require('./view-toggle');
const githubTheme = require('./github-theme');
const exportCmds = require('./export');
const mdRender = require('./markdown-render');

let exportStatusBarItem = null;

function createExportStatusBar(context) {
  exportStatusBarItem = vscode.window.createStatusBarItem(
    vscode.StatusBarAlignment.Right,
    98
  );
  exportStatusBarItem.command = 'mdViewToggle.pickExport';
  exportStatusBarItem.text = '$(export) Export';
  exportStatusBarItem.tooltip = 'Export markdown as HTML, PDF, PNG, or JPEG';
  context.subscriptions.push(exportStatusBarItem);
}

function updateExportStatusBar() {
  if (!exportStatusBarItem) return;
  if (!viewToggle.isMarkdownContext()) {
    exportStatusBarItem.hide();
    return;
  }
  exportStatusBarItem.show();
}

async function pickExport(context) {
  const choice = await vscode.window.showQuickPick(
    [
      { label: '$(file-code) HTML', value: 'html' },
      { label: '$(file-pdf) PDF', value: 'pdf' },
      { label: '$(file-media) PNG', value: 'png' },
      { label: '$(file-media) JPEG', value: 'jpeg' },
      { label: '$(files) All formats', value: 'all' },
    ],
    { title: 'Export markdown as…', placeHolder: 'Choose an output format' }
  );
  if (!choice) return;
  if (choice.value === 'html') return exportCmds.exportHtml(vscode, context);
  if (choice.value === 'pdf') return exportCmds.exportPdf(vscode, context);
  if (choice.value === 'png') return exportCmds.exportPng(vscode, context);
  if (choice.value === 'jpeg') return exportCmds.exportJpeg(vscode, context);
  if (choice.value === 'all') return exportCmds.exportAll(vscode, context);
}

function activate(context) {
  viewToggle.createStatusBar(context);
  githubTheme.createThemeStatusBar(context);
  createExportStatusBar(context);

  context.subscriptions.push(
    vscode.commands.registerCommand('mdViewToggle.showRendered', () => viewToggle.showRendered(context)),
    vscode.commands.registerCommand('mdViewToggle.showDefault', () => viewToggle.showDefault(context)),
    vscode.commands.registerCommand('mdViewToggle.showSplit', () => viewToggle.showSplit(context)),
    vscode.commands.registerCommand('mdViewToggle.cycleView', () => viewToggle.cycleView(context)),
    vscode.commands.registerCommand('mdViewToggle.openAllAsRendered', () => viewToggle.openAllAsRendered(context)),
    vscode.commands.registerCommand('mdViewToggle.pickGithubTheme', () => githubTheme.pickGithubTheme(context)),
    vscode.commands.registerCommand('mdViewToggle.pickExport', () => pickExport(context)),
    vscode.commands.registerCommand('mdViewToggle.exportHtml', () => exportCmds.exportHtml(vscode, context)),
    vscode.commands.registerCommand('mdViewToggle.exportPdf', () => exportCmds.exportPdf(vscode, context)),
    vscode.commands.registerCommand('mdViewToggle.exportPng', () => exportCmds.exportPng(vscode, context)),
    vscode.commands.registerCommand('mdViewToggle.exportJpeg', () => exportCmds.exportJpeg(vscode, context)),
    vscode.commands.registerCommand('mdViewToggle.exportAll', () => exportCmds.exportAll(vscode, context)),

    vscode.window.onDidChangeActiveTextEditor((editor) => {
      viewToggle.applyRememberedView(context, editor);
      viewToggle.updateStatusBar();
      githubTheme.updateThemeStatusBar();
      updateExportStatusBar();
    }),
    vscode.window.tabGroups.onDidChangeTabs(() => {
      viewToggle.updateStatusBar();
      githubTheme.updateThemeStatusBar();
      updateExportStatusBar();
    }),
    vscode.window.onDidChangeActiveColorTheme(() => githubTheme.updateThemeStatusBar()),
    vscode.workspace.onDidChangeConfiguration((e) => {
      if (e.affectsConfiguration('mdViewToggle.githubTheme')) {
        githubTheme.updateThemeStatusBar();
      }
    })
  );

  viewToggle.applyRememberedView(context, vscode.window.activeTextEditor);
  viewToggle.updateStatusBar();
  githubTheme.updateThemeStatusBar();
  updateExportStatusBar();

  return mdRender.extendBuiltinPreview(vscode);
}

function deactivate() {}

module.exports = { activate, deactivate };
