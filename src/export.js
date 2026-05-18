const fs = require('fs');
const path = require('path');
const os = require('os');

const chromium = require('./chromium');
const mdRender = require('./markdown-render');

function readExportConfig(vscode) {
  const cfg = vscode.workspace.getConfiguration('mdViewToggle.export');
  return {
    outputDirectory: cfg.get('outputDirectory', ''),
    pdfFormat: cfg.get('pdfFormat', 'A4'),
    pdfMargin: cfg.get('pdfMargin', '1cm'),
    pdfDisplayHeaderFooter: cfg.get('pdfDisplayHeaderFooter', true),
    imageQuality: cfg.get('imageQuality', 90),
  };
}

function readMermaidConfig(vscode) {
  return {
    enabled: vscode.workspace.getConfiguration('mdViewToggle.preview').get('mermaid', true),
    serverUrl: vscode.workspace.getConfiguration('mdViewToggle.preview').get(
      'mermaidServer',
      'https://unpkg.com/mermaid/dist/mermaid.min.js'
    ),
  };
}

function resolveOutputPath(vscode, sourceUri, ext) {
  const sourcePath = sourceUri.fsPath;
  const sourceDir = path.dirname(sourcePath);
  const sourceBase = path.basename(sourcePath, path.extname(sourcePath));
  const cfg = readExportConfig(vscode).outputDirectory;

  let outDir;
  if (!cfg) {
    outDir = sourceDir;
  } else if (cfg.startsWith('~')) {
    outDir = path.join(os.homedir(), cfg.slice(1));
  } else if (path.isAbsolute(cfg)) {
    outDir = cfg;
  } else {
    const workspaceFolder = vscode.workspace.getWorkspaceFolder(sourceUri);
    outDir = workspaceFolder
      ? path.join(workspaceFolder.uri.fsPath, cfg)
      : path.join(sourceDir, cfg);
  }
  fs.mkdirSync(outDir, { recursive: true });
  return path.join(outDir, `${sourceBase}.${ext}`);
}

function buildHtml(markdown, themeCssPath, mermaid, vscode) {
  const md = mdRender.createInstance(mdRender.readPreviewConfig(vscode));
  const body = md.render(markdown);
  const css = fs.readFileSync(themeCssPath, 'utf8');

  const mermaidScript = mermaid.enabled
    ? `<script src="${mermaid.serverUrl}"></script>
<script>document.addEventListener('DOMContentLoaded',()=>{
  if(!window.mermaid)return;
  document.querySelectorAll('pre > code.language-mermaid').forEach((el,i)=>{
    const div=document.createElement('div');div.className='mermaid';div.id='mermaid-'+i;
    div.textContent=el.textContent;el.parentElement.replaceWith(div);
  });
  window.mermaid.initialize({startOnLoad:true});
});</script>`
    : '';

  return `<!doctype html>
<html><head><meta charset="utf-8">
<style>
${css}
.markdown-body{box-sizing:border-box;max-width:980px;margin:0 auto;padding:45px;}
@media(max-width:767px){.markdown-body{padding:15px;}}
</style>
${mermaidScript}
</head>
<body><article class="markdown-body">${body}</article></body></html>`;
}

async function exportHtml(vscode, context) {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a markdown file to export.');
    return;
  }
  const themePath = context.asAbsolutePath('themes/auto.css');
  const html = buildHtml(
    editor.document.getText(),
    themePath,
    readMermaidConfig(vscode),
    vscode
  );
  const outPath = resolveOutputPath(vscode, editor.document.uri, 'html');
  fs.writeFileSync(outPath, html, 'utf8');
  vscode.window.showInformationMessage(`Exported HTML: ${outPath}`);
  return outPath;
}

async function withBrowser(vscode, context, fn) {
  const puppeteer = require('puppeteer-core');
  const executablePath = await chromium.resolve(vscode, context);
  const browser = await puppeteer.launch({
    executablePath,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
  });
  try {
    return await fn(browser);
  } finally {
    await browser.close();
  }
}

async function exportViaPuppeteer(vscode, context, ext) {
  const editor = vscode.window.activeTextEditor;
  if (!editor || editor.document.languageId !== 'markdown') {
    vscode.window.showWarningMessage('Open a markdown file to export.');
    return;
  }

  const themePath = context.asAbsolutePath('themes/auto.css');
  const html = buildHtml(
    editor.document.getText(),
    themePath,
    readMermaidConfig(vscode),
    vscode
  );
  const outPath = resolveOutputPath(vscode, editor.document.uri, ext);
  const cfg = readExportConfig(vscode);

  await vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: `Exporting ${ext.toUpperCase()}`,
      cancellable: false,
    },
    async () => {
      await withBrowser(vscode, context, async (browser) => {
        const page = await browser.newPage();
        await page.setContent(html, { waitUntil: 'networkidle0' });

        if (ext === 'pdf') {
          await page.pdf({
            path: outPath,
            format: cfg.pdfFormat,
            displayHeaderFooter: cfg.pdfDisplayHeaderFooter,
            margin: {
              top: cfg.pdfMargin,
              right: cfg.pdfMargin,
              bottom: cfg.pdfMargin,
              left: cfg.pdfMargin,
            },
            printBackground: true,
          });
        } else {
          await page.screenshot({
            path: outPath,
            type: ext === 'jpeg' ? 'jpeg' : 'png',
            fullPage: true,
            ...(ext === 'jpeg' ? { quality: cfg.imageQuality } : {}),
          });
        }
      });
    }
  );

  vscode.window
    .showInformationMessage(`Exported ${ext.toUpperCase()}: ${outPath}`, 'Open Folder')
    .then((choice) => {
      if (choice === 'Open Folder') {
        vscode.commands.executeCommand('revealFileInOS', vscode.Uri.file(outPath));
      }
    });
  return outPath;
}

async function exportPdf(vscode, context) {
  return exportViaPuppeteer(vscode, context, 'pdf');
}
async function exportPng(vscode, context) {
  return exportViaPuppeteer(vscode, context, 'png');
}
async function exportJpeg(vscode, context) {
  return exportViaPuppeteer(vscode, context, 'jpeg');
}

async function exportAll(vscode, context) {
  await exportHtml(vscode, context);
  await exportPdf(vscode, context);
  await exportPng(vscode, context);
  await exportJpeg(vscode, context);
}

module.exports = { exportHtml, exportPdf, exportPng, exportJpeg, exportAll };
