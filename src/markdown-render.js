const MarkdownIt = require('markdown-it');
const taskLists = require('markdown-it-task-lists');
const emojiPlugin = require('markdown-it-emoji').full || require('markdown-it-emoji');
const container = require('markdown-it-container');

function readPreviewConfig(vscode) {
  const cfg = vscode.workspace.getConfiguration('mdViewToggle.preview');
  return {
    taskLists: cfg.get('taskLists', true),
    emoji: cfg.get('emoji', true),
    containers: cfg.get('containers', true),
  };
}

function applyPlugins(md, opts) {
  if (opts.taskLists) md.use(taskLists);
  if (opts.emoji) md.use(emojiPlugin);
  if (opts.containers) {
    for (const name of ['warning', 'note', 'tip', 'danger', 'info']) {
      md.use(container, name);
    }
  }
  return md;
}

function createInstance(opts) {
  const md = new MarkdownIt({
    html: true,
    linkify: true,
    breaks: false,
  });
  return applyPlugins(md, opts);
}

function extendBuiltinPreview(vscode) {
  return {
    extendMarkdownIt(md) {
      return applyPlugins(md, readPreviewConfig(vscode));
    },
  };
}

module.exports = { createInstance, extendBuiltinPreview, readPreviewConfig };
