import * as fs from 'fs/promises';
import * as path from 'path';
import { app } from 'electron';
import { Config } from './types.js';
import { getDefaultOutputDirectory } from '../utils/paths.js';

const CONFIG_FILE = 'config.json';

export function getConfigPath(): string {
  const userDataPath = app.getPath('userData');
  return path.join(userDataPath, CONFIG_FILE);
}

export async function loadConfig(): Promise<Config> {
  try {
    const configPath = getConfigPath();
    const data = await fs.readFile(configPath, 'utf-8');
    const config = JSON.parse(data) as Config;
    
    if (!config.version || !config.outputDirectory) {
      return getDefaultConfig();
    }
    
    return config;
  } catch {
    return getDefaultConfig();
  }
}

export async function saveConfig(config: Config): Promise<void> {
  const configPath = getConfigPath();
  await fs.writeFile(configPath, JSON.stringify(config, null, 2), 'utf-8');
}

export function getDefaultConfig(): Config {
  return {
    version: '1811',
    outputDirectory: getDefaultOutputDirectory()
  };
}

