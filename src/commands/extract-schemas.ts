/**
 * Extract JSON schemas from TrailBase configuration
 */

import { join } from 'path';
import { mkdir } from 'fs/promises';
import type { CLIConfig, TableInfo } from '../types';
import { parseConfigTextproto, checkTrailCliAvailable, toKebabCase } from '../utils/config-parser';

/**
 * Generate TrailBase schema extraction command
 */
async function generateSchemaCommand(table: TableInfo, mode: string, outputPath: string): Promise<string> {
  const cliAvailable = await checkTrailCliAvailable();

  if (cliAvailable) {
    // Use TrailBase CLI directly
    return `trail schema ${table.name} --mode ${mode} > ${outputPath}`;
  } else {
    // Use Docker
    const dockerCmd = 'docker run --network host --mount type=bind,source="$PWD"/traildepot,target=/app/traildepot trailbase/trailbase:latest /app/trail';
    return `${dockerCmd} schema ${table.name} --mode ${mode} > ${outputPath}`;
  }
}

/**
 * Execute schema extraction for a single table and mode
 */
async function extractTableSchema(table: TableInfo, mode: string, outputDir: string, verbose: boolean): Promise<boolean> {
  try {
    const kebabName = toKebabCase(table.name);
    const outputPath = join(outputDir, `${kebabName}-${mode}.json`);
    const command = await generateSchemaCommand(table, mode, outputPath);

    if (verbose) {
      console.log(`🔄 Extracting ${table.name} (${mode}): ${command}`);
    }

    return new Promise((resolve) => {
      const { spawn } = require('child_process');
      const proc = spawn('sh', ['-c', command], {
        stdio: ['ignore', 'pipe', 'pipe']
      });

      let stderr = '';

      proc.stderr?.on('data', (data: Buffer) => {
        stderr += data.toString();
      });

      proc.on('close', (code: number) => {
        if (code !== 0) {
          console.error(`❌ Failed to extract ${table.name} (${mode}):`, stderr);
          resolve(false);
          return;
        }

        if (verbose) {
          console.log(`✅ Extracted ${table.name} (${mode}) -> ${outputPath}`);
        }

        resolve(true);
      });

      proc.on('error', (error: Error) => {
        console.error(`❌ Error extracting ${table.name} (${mode}):`, error);
        resolve(false);
      });
    });
  } catch (error) {
    console.error(`❌ Error extracting ${table.name} (${mode}):`, error);
    return false;
  }
}

/**
 * Extract all schemas from TrailBase configuration
 */
export async function extractSchemas(config: CLIConfig): Promise<void> {
  console.log('🔍 Extracting JSON schemas from TrailBase configuration...');

  try {
    // Parse configuration
    const tables = await parseConfigTextproto(config.configPath);

    if (tables.length === 0) {
      console.log('⚠️  No tables found in configuration');
      return;
    }

    console.log(`📊 Found ${tables.length} tables:`);
    tables.forEach((table, index) => {
      console.log(`  ${index + 1}. ${table.name} -> ${table.tableName}`);
    });

    // Create output directory
    await mkdir(config.outputDir, { recursive: true });

    // Check which extraction method will be used
    const cliAvailable = await checkTrailCliAvailable();
    const method = cliAvailable ? 'TrailBase CLI' : 'Docker';
    console.log(`🛠️ Using ${method} for schema extraction`);

    // Extract schemas for each table and mode
    const modes = ['select', 'insert', 'update'];
    let successCount = 0;
    let totalCount = 0;

    for (const table of tables) {
      for (const mode of modes) {
        totalCount++;
        const success = await extractTableSchema(table, mode, config.outputDir, config.verbose);
        if (success) successCount++;
      }
    }

    // Summary
    console.log(`\n🎉 Schema extraction completed!`);
    console.log(`📊 Success: ${successCount}/${totalCount} schemas extracted`);
    console.log(`📁 Output directory: ${config.outputDir}`);

    if (successCount < totalCount) {
      console.log(`⚠️  Some schemas failed to extract. Check the logs above.`);
      process.exit(1);
    }

  } catch (error) {
    console.error('❌ Schema extraction failed:', error);
    throw error;
  }
}