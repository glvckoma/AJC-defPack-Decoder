import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcFile = path.join(__dirname, '../src/main/preload.cjs');
const destFile = path.join(__dirname, '../dist/main/preload.cjs');

async function copyPreload() {
  try {
    await fs.mkdir(path.dirname(destFile), { recursive: true });
    await fs.copyFile(srcFile, destFile);
    console.log('Copied preload.cjs');
  } catch (error) {
    console.error('Error copying preload file:', error);
    process.exit(1);
  }
}

copyPreload();

