const vscode = require('vscode');

function isMarkdownPreviewActive() {
  const tab = vscode.window.tabGroups?.activeTabGroup?.activeTab;
  if (!tab) return false;
  const input = tab.input;
  if (input && typeof input === 'object' && 'viewType' in input) {
    return String(input.viewType).includes('markdown.preview');
  }
  return false;
}

async function showRendered() {
  if (isMarkdownPreviewActive()) return;
  const editor = vscode.window.activeTextEditor;
  if (editor && editor.document.languageId === 'markdown') {
    await vscode.commands.executeCommand('markdown.showPreview');
    return;
  }
  await vscode.commands.executeCommand('markdown.showPreview');
}

async function showDefault() {
  if (isMarkdownPreviewActive()) {
    await vscode.commands.executeCommand('markdown.showSource');
    return;
  }
  const editor = vscode.window.activeTextEditor;
  if (editor && editor.document.languageId === 'markdown') {
    return;
  }
  await vscode.commands.executeCommand('markdown.showSource');
}

function activate(context) {
  context.subscriptions.push(
    vscode.commands.registerCommand('mdViewToggle.showRendered', showRendered),
    vscode.commands.registerCommand('mdViewToggle.showDefault', showDefault)
  );
}

function deactivate() {}

module.exports = { activate, deactivate };
