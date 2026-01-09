const versionInput = document.getElementById('version');
const outputDirInput = document.getElementById('outputDir');
const browseBtn = document.getElementById('browseBtn');
const detectVersionBtn = document.getElementById('detectVersionBtn');
const downloadBtn = document.getElementById('downloadBtn');
const progressText = document.getElementById('progressText');
const progressPercent = document.getElementById('progressPercent');
const progressBar = document.getElementById('progressBar');
const logArea = document.getElementById('logArea');

let isDownloading = false;
let currentConfig = null;

async function init() {
  try {
    currentConfig = await window.electronAPI.getConfig();
    versionInput.value = currentConfig.version || '1811';
    outputDirInput.value = currentConfig.outputDirectory || '';
    
    addLog('Application initialized', 'info');
  } catch (error) {
    addLog(`Error loading config: ${error.message}`, 'error');
  }
}

function addLog(message, type = 'info') {
  const entry = document.createElement('div');
  entry.className = `log-entry ${type}`;
  entry.textContent = message;
  logArea.appendChild(entry);
  logArea.scrollTop = logArea.scrollHeight;
}

function updateProgress(current, total, filename) {
  const percent = total > 0 ? Math.round((current / total) * 100) : 0;
  progressBar.style.width = `${percent}%`;
  progressPercent.textContent = `${percent}%`;
  
  if (filename) {
    progressText.textContent = `Processing: ${filename}`;
  } else {
    progressText.textContent = 'Ready';
  }
}

browseBtn.addEventListener('click', async () => {
  if (isDownloading) return;
  
  try {
    const selectedPath = await window.electronAPI.selectDirectory();
    if (selectedPath) {
      outputDirInput.value = selectedPath;
      currentConfig.outputDirectory = selectedPath;
      await window.electronAPI.setConfig(currentConfig);
      addLog(`Output directory set to: ${selectedPath}`, 'info');
    }
  } catch (error) {
    addLog(`Error selecting directory: ${error.message}`, 'error');
  }
});

detectVersionBtn.addEventListener('click', async () => {
  if (isDownloading) return;
  
  detectVersionBtn.disabled = true;
  detectVersionBtn.textContent = 'Detecting...';
  
  try {
    window.electronAPI.onLog((message) => {
      const type = message.startsWith('✓') ? 'success' : 
                   message.startsWith('✗') ? 'error' : 'info';
      addLog(message, type);
    });
    
    const latest = await window.electronAPI.detectLatestVersion();
    versionInput.value = latest.toString();
    currentConfig.version = latest.toString();
    await window.electronAPI.setConfig(currentConfig);
    addLog(`Latest version detected and set: ${latest}`, 'success');
  } catch (error) {
    addLog(`Failed to detect latest version: ${error.message}`, 'error');
  } finally {
    detectVersionBtn.disabled = false;
    detectVersionBtn.textContent = 'Auto-Detect Latest';
    window.electronAPI.removeLogListener();
  }
});

versionInput.addEventListener('change', async () => {
  if (currentConfig && versionInput.value.trim() !== currentConfig.version) {
    currentConfig.version = versionInput.value.trim();
    await window.electronAPI.setConfig(currentConfig);
  }
});

downloadBtn.addEventListener('click', async () => {
  if (isDownloading) return;
  
  const version = versionInput.value.trim();
  const outputDir = outputDirInput.value.trim();
  
  if (!version) {
    addLog('Please enter a version number', 'error');
    return;
  }
  
  if (!outputDir) {
    addLog('Please select an output directory', 'error');
    return;
  }
  
  isDownloading = true;
  downloadBtn.disabled = true;
  browseBtn.disabled = true;
  detectVersionBtn.disabled = true;
  versionInput.disabled = true;
  
  progressBar.style.width = '0%';
  progressPercent.textContent = '0%';
  progressText.textContent = 'Starting...';
  logArea.innerHTML = '';
  
  addLog(`Starting download for version ${version}...`, 'info');
  addLog(`Output directory: ${outputDir}`, 'info');
  
  try {
    currentConfig.version = version;
    currentConfig.outputDirectory = outputDir;
    await window.electronAPI.setConfig(currentConfig);
    
    window.electronAPI.onProgress((progress) => {
      updateProgress(progress.current, progress.total, progress.filename);
      
      if (progress.status === 'error') {
        addLog(`Error: ${progress.filename} - ${progress.error}`, 'error');
      }
    });
    
    window.electronAPI.onLog((message) => {
      const type = message.startsWith('✓') ? 'success' : 
                   message.startsWith('✗') ? 'error' : 'info';
      addLog(message, type);
    });
    
    await window.electronAPI.decodeDefpacks(version, outputDir);
    
    progressText.textContent = 'Complete';
  } catch (error) {
    addLog(`Download failed: ${error.message}`, 'error');
    progressText.textContent = 'Error';
  } finally {
    isDownloading = false;
    downloadBtn.disabled = false;
    browseBtn.disabled = false;
    detectVersionBtn.disabled = false;
    versionInput.disabled = false;
    
    window.electronAPI.removeProgressListener();
    window.electronAPI.removeLogListener();
  }
});

versionInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter' && !isDownloading) {
    downloadBtn.click();
  }
});

const authorLink = document.getElementById('authorLink');
authorLink.addEventListener('click', async (e) => {
  e.preventDefault();
  await window.electronAPI.openExternal('https://github.com/glvckoma');
});

init();

