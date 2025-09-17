/**
 * TrailBase config.textproto parser utilities
 */

import { readFile } from 'fs/promises';
import { existsSync } from 'fs';
import type { TableInfo } from '../types';

/**
 * Parse TrailBase config.textproto file to extract table information
 */
export async function parseConfigTextproto(configPath: string): Promise<TableInfo[]> {
  try {
    if (!existsSync(configPath)) {
      throw new Error(`Config file does not exist: ${configPath}`);
    }

    const content = await readFile(configPath, 'utf-8');
    const tables: TableInfo[] = [];

    // Find record_apis section
    const recordApisStartIndex = content.indexOf('record_apis:');
    if (recordApisStartIndex === -1) {
      console.log('⚠️  No record_apis section found in config');
      return tables;
    }

    const recordApisSection = content.substring(recordApisStartIndex);

    // Extract API blocks ({ ... })
    const apiBlockRegex = /\{\s*name:\s*"([^"]+)"\s*table_name:\s*"([^"]+)"[\s\S]*?\}/g;
    let match;

    while ((match = apiBlockRegex.exec(recordApisSection)) !== null) {
      const name = match[1];
      const tableName = match[2];

      if (name && tableName) {
        tables.push({ name, tableName });
      }
    }

    return tables;
  } catch (error) {
    console.error('❌ Failed to parse config.textproto:', error);
    throw error;
  }
}

/**
 * Check if TrailBase CLI is available in system PATH
 */
export async function checkTrailCliAvailable(): Promise<boolean> {
  try {
    const { spawn } = await import('child_process');
    return new Promise((resolve) => {
      const proc = spawn('which', ['trail'], {
        stdio: ['ignore', 'pipe', 'pipe']
      });

      proc.on('close', (code) => {
        resolve(code === 0);
      });

      proc.on('error', () => {
        resolve(false);
      });
    });
  } catch {
    return false;
  }
}

/**
 * Convert PascalCase to kebab-case
 */
export function toKebabCase(str: string): string {
  return str.replace(/([A-Z])/g, (_, p1, offset) =>
    offset > 0 ? '-' + p1.toLowerCase() : p1.toLowerCase()
  );
}