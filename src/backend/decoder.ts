import { AnimalJamClient } from 'animaljam.js';
import zlib from 'zlib';
import { promisify } from 'util';
import { Readable } from 'stream';
import fetch from 'node-fetch';
import { createHash } from 'node:crypto';

const inflateRaw = promisify(zlib.inflateRaw);

const HASH_KEY = 'W3 7r4Ck h4X0r3rs';
const API_URL = 'https://ajcontent.akamaized.net';

export function hash(input: string): string {
  let increment = 0;
  let output = '';
  input = `${HASH_KEY}${input}`;
  while (increment < input.length) {
    if (increment % 2 == 0) {
      output = output + input.charAt(increment);
    } else {
      output = input.charAt(increment) + output;
    }
    increment++;
  }
  return createHash('md5')
    .update(output)
    .digest('hex');
}

export async function decodeDefpack(version: string, id: string): Promise<any> {
  const hashedId = hash(id);
  const url = `${API_URL}/${version}/defPacks/${hashedId}`;
  
  const response = await fetch(url, {
    headers: {
      'Host': 'ajcontent.akamaized.net',
    }
  });

  if (response.status !== 200) {
    const errorText = await response.text();
    throw new Error(`HTTP ${response.status}: ${errorText.substring(0, 200)}`);
  }

  const contentType = response.headers.get('Content-Type');
  
  if (contentType === 'application/json; charset=utf-8') {
    return await response.json();
  }
  
  if (contentType === 'application/octet-stream' || contentType === 'binary/octet-stream') {
    const buffer = Buffer.from(await response.arrayBuffer());
    
    if (buffer.length === 0) {
      throw new Error('Received empty buffer');
    }
    
    let decompressed: Buffer;
    try {
      decompressed = await inflateRaw(buffer);
    } catch (error) {
      throw new Error(`Decompression failed: ${error instanceof Error ? error.message : String(error)}`);
    }
    
    if (decompressed.length === 0) {
      throw new Error('Decompression resulted in empty buffer');
    }
    
    const firstByte = decompressed[0];
    if (firstByte !== 0x0A && firstByte !== 0x11) {
      throw new Error(`Invalid AMF3 marker: 0x${firstByte.toString(16)}, expected 0x0A or 0x11`);
    }
    
    const amfjs = await import('amfjs');
    const { AMF3, AMFDecoder } = amfjs.default ?? amfjs;
    
    const stream = new Readable();
    stream.push(decompressed);
    stream.push(null);
    const decoder = new AMFDecoder(stream);
    let result: any;
    
    try {
      result = decoder.decode(AMF3);
    } catch (error) {
      throw new Error(`AMF3 decode failed: ${error instanceof Error ? error.message : String(error)}`);
    }
    
    if (typeof result === 'string') {
      throw new Error(`AMF3 decode returned a string instead of an object. String length: ${result.length}`);
    }
    
    if (typeof result !== 'object' || result === null) {
      throw new Error(`AMF3 decode returned unexpected type: ${typeof result}`);
    }
    
    return result;
  }
  
  const text = await response.text();
  if (text.startsWith('{') || text.startsWith('[')) {
    try {
      return JSON.parse(text);
    } catch (e) {
      throw new Error(`Failed to parse JSON response: ${e instanceof Error ? e.message : String(e)}`);
    }
  }
  
  throw new Error(`Unsupported content type: ${contentType}`);
}

export async function detectLatestVersion(startVersion: number = 1811): Promise<number> {
  const testDefpackId = '1000';
  const hashedId = hash(testDefpackId);
  
  const checkVersion = async (version: number): Promise<boolean> => {
    try {
      const url = `${API_URL}/${version}/defPacks/${hashedId}`;
      const response = await fetch(url, {
        headers: { 'Host': 'ajcontent.akamaized.net' }
      });
      return response.status === 200;
    } catch {
      return false;
    }
  };

  let currentVersion = startVersion;
  let lastGoodVersion = startVersion;
  let upperBound: number | null = null;

  for (let step = 10; step <= 100 && !upperBound; step += 10) {
    const testVersion = currentVersion + step;
    const exists = await checkVersion(testVersion);
    
    if (exists) {
      lastGoodVersion = testVersion;
      currentVersion = testVersion;
    } else {
      upperBound = testVersion;
      break;
    }
  }

  if (!upperBound) {
    upperBound = lastGoodVersion + 100;
  }

  let low = lastGoodVersion;
  let high = upperBound;
  let latest = lastGoodVersion;

  while (low <= high) {
    const mid = Math.floor((low + high) / 2);
    const exists = await checkVersion(mid);
    
    if (exists) {
      latest = mid;
      low = mid + 1;
    } else {
      high = mid - 1;
    }
  }

  return latest;
}

export const DEFPACK_IDS: { [key: string]: string } = {
  1000: '1000-clothing.json',
  1003: '1003-animals.json',
  1011: '1011-rooms.json',
  1024: '1024-game.json',
  1025: '1025-npcs.json',
  1027: '1027-layers.json',
  1029: '1029-imageArrays.json',
  1030: '1030-denitems.json',
  1036: '1036-holdables.json',
  1038: '1038-genericlists.json',
  1040: '1040-dens.json',
  1042: '1042-achievements.json',
  1046: '1046-pets.json',
  1047: '1047-parties.json',
  1049: '1049-namebadges.json',
  1050: '1050-battlecards.json',
  1051: '1051-ticketstogems.json',
  1052: '1052-adventures.json',
  1053: '1053-movies.json',
  1054: '1054-diamonds.json',
  1057: '1057-customanimals.json',
  1058: '1058-ebooks.json',
  1060: '1060-combined.json',
  1061: '1061-adoptapets.json',
  1062: '1062-petfoods.json',
  1063: '1063-pettoys.json',
  1064: '1064-bottles.json',
  1065: '1065-jamaajournals.json',
  10230: '10230-enstrings.json',
  10550: '10550-enexit.json'
};

