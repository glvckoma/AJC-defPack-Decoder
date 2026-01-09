export interface DefpackInfo {
  id: string;
  filename: string;
}

export interface DecodeProgress {
  current: number;
  total: number;
  filename: string;
  status: 'decoding' | 'saving' | 'complete' | 'error';
  error?: string;
}

export interface Config {
  version: string;
  outputDirectory: string;
}

export interface DecodeResult {
  success: boolean;
  filename?: string;
  itemCount?: number;
  error?: string;
}

