const fs = require('fs');
const path = require('path');
const os = require('os');

const PLATFORM_PROBES = {
  win32: [
    'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    'C:\\Program Files (x86)\\Google\\Chrome\\Application\\chrome.exe',
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Microsoft\\Edge\\Application\\msedge.exe'),
    process.env.LOCALAPPDATA && path.join(process.env.LOCALAPPDATA, 'Chromium\\Application\\chrome.exe'),
    process.env.PROGRAMFILES && path.join(process.env.PROGRAMFILES, 'Microsoft\\Edge\\Application\\msedge.exe'),
    process.env['PROGRAMFILES(X86)'] && path.join(process.env['PROGRAMFILES(X86)'], 'Microsoft\\Edge\\Application\\msedge.exe'),
  ],
  darwin: [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/Applications/Microsoft Edge.app/Contents/MacOS/Microsoft Edge',
  ],
  linux: [
    '/usr/bin/google-chrome',
    '/usr/bin/google-chrome-stable',
    '/usr/bin/chromium-browser',
    '/usr/bin/chromium',
    '/usr/bin/microsoft-edge',
    '/usr/bin/microsoft-edge-stable',
    '/snap/bin/chromium',
  ],
};

function findInstalled() {
  const probes = PLATFORM_PROBES[process.platform] || [];
  for (const p of probes) {
    if (p && fs.existsSync(p)) return p;
  }
  return null;
}

async function downloadManaged(globalStorageUri, onProgress) {
  const { install, computeExecutablePath, Browser } = require('@puppeteer/browsers');
  const cacheDir = path.join(globalStorageUri.fsPath, 'chromium');
  fs.mkdirSync(cacheDir, { recursive: true });

  const buildId = '131.0.6778.85';
  await install({
    browser: Browser.CHROME,
    buildId,
    cacheDir,
    downloadProgressCallback: (downloaded, total) => {
      if (onProgress && total) onProgress(downloaded, total);
    },
  });
  return computeExecutablePath({ browser: Browser.CHROME, buildId, cacheDir });
}

async function resolve(vscode, context) {
  const configured = vscode.workspace
    .getConfiguration('mdViewToggle.export')
    .get('executablePath', '');
  if (configured && fs.existsSync(configured)) return configured;

  const systemBrowser = findInstalled();
  if (systemBrowser) return systemBrowser;

  return vscode.window.withProgress(
    {
      location: vscode.ProgressLocation.Notification,
      title: 'Downloading Chromium for PDF/image export (~150 MB, one-time)',
      cancellable: false,
    },
    async (progress) => {
      let lastPct = 0;
      const exePath = await downloadManaged(context.globalStorageUri, (downloaded, total) => {
        const pct = Math.floor((downloaded / total) * 100);
        if (pct > lastPct) {
          progress.report({ increment: pct - lastPct, message: `${pct}%` });
          lastPct = pct;
        }
      });
      return exePath;
    }
  );
}

module.exports = { resolve, findInstalled };
