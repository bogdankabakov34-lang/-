const {app, BrowserWindow} = require('electron');
const path = require('path');
app.whenReady().then(async () => {
  const win = new BrowserWindow({show: true, webPreferences: {preload: path.join(__dirname, '../preload.js'), contextIsolation: true, nodeIntegration: false}});
  let errors = [];
  win.webContents.on('console-message', (_e, level, message) => { if (level >= 2) errors.push(message); });
  try {
    await win.loadFile(path.join(__dirname, '../index.html'));
    await new Promise(r => setTimeout(r, 1500));
    const result = await win.webContents.executeJavaScript(`(() => {
      const range = document.getElementById('opacity'); range.value = 45; range.dispatchEvent(new Event('input', {bubbles:true}));
      document.getElementById('channel').value = '!'; document.getElementById('connect').click();
      return {opacity: document.getElementById('opacity-value').textContent, status: document.getElementById('connection').textContent, desktop: !!window.desktop};
    })()`);
    if (result.opacity !== '45%' || !result.status.includes('Проверь') || !result.desktop) throw Error(JSON.stringify(result));
    console.log('Smoke test passed: '+JSON.stringify(result)); app.exit(0);
  } catch(e) { console.error('::error::Smoke failure: '+e.message+' Console: '+errors.join(' | ')); app.exit(1); }
});
