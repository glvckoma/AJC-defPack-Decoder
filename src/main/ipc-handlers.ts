import { BrowserWindow, ipcMain, dialog, shell } from 'electron';
import * as fs from 'fs/promises';
import * as path from 'path';
import { loadConfig, saveConfig } from '../backend/config.js';
import { decodeDefpack, DEFPACK_IDS, detectLatestVersion } from '../backend/decoder.js';
import { DecodeProgress } from '../backend/types.js';

export function registerIpcHandlers(mainWindow: BrowserWindow): void {
  ipcMain.handle('get-config', async () => {
    return await loadConfig();
  });

  ipcMain.handle('set-config', async (_event, config) => {
    await saveConfig(config);
  });

  ipcMain.handle('select-directory', async () => {
    const result = await dialog.showOpenDialog(mainWindow, {
      properties: ['openDirectory'],
      title: 'Select Output Directory'
    });

    if (result.canceled) {
      return null;
    }

    return result.filePaths[0];
  });

  ipcMain.handle('detect-latest-version', async () => {
    const sendLog = (message: string) => {
      mainWindow?.webContents.send('decode-log', message);
    };
    
    try {
      const currentConfig = await loadConfig();
      const startVersion = parseInt(currentConfig.version) || 1811;
      
      sendLog(`Detecting latest version (starting from ${startVersion})...`);
      const latest = await detectLatestVersion(startVersion);
      sendLog(`Latest version detected: ${latest}`);
      return latest;
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      sendLog(`Failed to detect latest version: ${errorMsg}`);
      throw error;
    }
  });

  ipcMain.handle('decode-defpacks', async (_event, version: string, outputDir: string) => {
    const defpackIds = Object.keys(DEFPACK_IDS);
    const total = defpackIds.length;
    let current = 0;
    let successCount = 0;
    let failureCount = 0;

    const sendProgress = (progress: DecodeProgress) => {
      mainWindow?.webContents.send('decode-progress', progress);
    };

    const sendLog = (message: string) => {
      mainWindow?.webContents.send('decode-log', message);
    };

    try {
      await fs.mkdir(outputDir, { recursive: true });
      sendLog(`Output directory: ${outputDir}`);

      sendLog('Loading default defpack (10230)...');
      sendProgress({ current: 0, total, filename: '10230-enstrings.json', status: 'decoding' });
      
      let defaultDefpack: any;
      try {
        defaultDefpack = await decodeDefpack(version, '10230');
        current++;
        successCount++;
        sendProgress({ current, total, filename: '10230-enstrings.json', status: 'complete' });
        sendLog(`✓ Loaded default defpack (${Object.keys(defaultDefpack).length} items)`);
      } catch (error) {
        const errorMsg = error instanceof Error ? error.message : String(error);
        current++;
        failureCount++;
        sendProgress({ current, total, filename: '10230-enstrings.json', status: 'error', error: errorMsg });
        sendLog(`✗ Failed to load default defpack: ${errorMsg}`);
        throw error;
      }

      for (const number of defpackIds) {
        if (number === '10230') continue;

        const filename = DEFPACK_IDS[number];
        current++;
        
        sendProgress({ current, total, filename, status: 'decoding' });
        sendLog(`Decoding ${number}...`);

        try {
          const defpack = await decodeDefpack(version, number);

          if (typeof defpack !== 'object' || defpack === null) {
            throw new Error(`Decoded defpack is not an object: ${typeof defpack}`);
          }

          for (const obj in defpack) {
            if (defpack[obj]?.hasOwnProperty('titleStrRef') && defaultDefpack && typeof defaultDefpack === 'object') {
              defpack[obj].name = defaultDefpack[defpack[obj].titleStrRef];
            }
          }

          sendProgress({ current, total, filename, status: 'saving' });
          const filePath = path.join(outputDir, filename);
          await fs.writeFile(filePath, JSON.stringify(defpack, null, 2), 'utf-8');
          
          successCount++;
          sendProgress({ current, total, filename, status: 'complete' });
          sendLog(`✓ Saved ${filename} (${Object.keys(defpack).length} items)`);
        } catch (error) {
          failureCount++;
          const errorMsg = error instanceof Error ? error.message : String(error);
          const is404 = errorMsg.includes('HTTP 404') || errorMsg.includes('NoSuchKey');
          
          sendProgress({ current, total, filename, status: 'error', error: errorMsg });
          
          if (is404) {
            sendLog(`⚠ ${filename} not available for version ${version} (may not exist for this version)`);
          } else {
            sendLog(`✗ Failed to decode ${number}: ${errorMsg}`);
          }
        }
      }

      sendLog('');
      if (failureCount === 0) {
        sendLog(`✓ All defpacks downloaded successfully! (${successCount}/${total})`);
      } else {
        sendLog(`Download complete: ${successCount} succeeded, ${failureCount} failed (${failureCount === 1 ? 'this defpack may not exist for this version' : 'some defpacks may not exist for this version'})`);
      }
    } catch (error) {
      const errorMsg = error instanceof Error ? error.message : String(error);
      sendLog(`✗ Fatal error: ${errorMsg}`);
      throw error;
    }
  });

  ipcMain.handle('open-external', async (_event, url: string) => {
    await shell.openExternal(url);
  });
}

