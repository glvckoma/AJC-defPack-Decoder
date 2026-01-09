import * as os from 'os';
import * as path from 'path';

export function getDesktopPath(): string {
  return path.join(os.homedir(), 'Desktop');
}

export function getDefaultOutputDirectory(): string {
  return path.join(getDesktopPath(), 'AJC-defPacks');
}

export function validateDirectory(dir: string): boolean {
  try {
    const fs = require('fs');
    const stats = fs.statSync(dir);
    return stats.isDirectory();
  } catch {
    return false;
  }
}

