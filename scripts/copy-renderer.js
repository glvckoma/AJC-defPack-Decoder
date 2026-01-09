import * as fs from 'fs/promises';
import * as path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const srcDir = path.join(__dirname, '../src/renderer');
const destDir = path.join(__dirname, '../dist/renderer');

const filesToCopy = ['index.html', 'styles.css', 'app.js'];

async function copyRenderer() {
  try {
    await fs.mkdir(destDir, { recursive: true });
    
    for (const file of filesToCopy) {
      const srcPath = path.join(srcDir, file);
      const destPath = path.join(destDir, file);
      await fs.copyFile(srcPath, destPath);
      console.log(`Copied ${file}`);
    }
    
    console.log('Renderer files copied successfully');
  } catch (error) {
    console.error('Error copying renderer files:', error);
    process.exit(1);
  }
}

copyRenderer();

