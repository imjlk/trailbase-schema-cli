#!/usr/bin/env bun

/**
 * TrailBase CLI - JSON Schema and TypeScript Type Generator
 * 
 * A standalone CLI tool for generating JSON schemas from TrailBase configs
 * and converting them to TypeScript types using quicktype.
 */

import { parseArgs } from 'util';
import { join } from 'path';
import { extractSchemas } from './commands/extract-schemas';
import { generateTypes } from './commands/generate-types';
import { buildAll } from './commands/build';
import { initProject } from './commands/init';

const COMMANDS = {
  'extract-schemas': extractSchemas,
  'generate-types': generateTypes,
  'build': buildAll,
  'init': initProject,
} as const;

type CommandName = keyof typeof COMMANDS;

interface CLIOptions {
  help?: boolean;
  version?: boolean;
  config?: string;
  output?: string;
  verbose?: boolean;
}

function printHelp() {
  console.log(`
TrailBase CLI - Schema & Type Generator

USAGE:
  trailbase-schema-cli <command> [options]

COMMANDS:
  extract-schemas    Extract JSON schemas from TrailBase config
  generate-types     Generate TypeScript types from schemas
  build             Run full pipeline (extract + generate)
  init              Initialize CLI configuration in current project

OPTIONS:
  --config <path>   Path to TrailBase config.textproto (default: ./traildepot/config.textproto)
  --output <dir>    Output directory for schemas/types (default: ./schemas)
  --verbose         Enable verbose logging
  --help           Show this help message
  --version        Show version

EXAMPLES:
  trailbase-schema-cli build                           # Full pipeline with defaults
  trailbase-schema-cli extract-schemas --verbose       # Extract schemas with verbose output
  trailbase-schema-cli generate-types --output ./types # Generate types to custom directory
  `);
}

function printVersion() {
  // In a real package, you'd read from package.json
  console.log('TrailBase CLI v1.0.0');
}

async function main() {
  try {
    const { values, positionals } = parseArgs({
      args: process.argv.slice(2),
      options: {
        help: { type: 'boolean', short: 'h' },
        version: { type: 'boolean', short: 'v' },
        config: { type: 'string', short: 'c' },
        output: { type: 'string', short: 'o' },
        verbose: { type: 'boolean' },
      },
      allowPositionals: true,
    });

    const options = values as CLIOptions;
    const [commandName] = positionals;

    // Handle help and version flags
    if (options.help || !commandName) {
      printHelp();
      return;
    }

    if (options.version) {
      printVersion();
      return;
    }

    // Validate command
    if (!(commandName in COMMANDS)) {
      console.error(`❌ Unknown command: ${commandName}`);
      console.error('Run "trailbase-schema-cli --help" for available commands.');
      process.exit(1);
    }

    // Set default options
    const config = {
      configPath: options.config || join(process.cwd(), 'traildepot', 'config.textproto'),
      outputDir: options.output || join(process.cwd(), 'schemas'),
      verbose: options.verbose || false,
    };

    if (config.verbose) {
      console.log(`🔧 Running command: ${commandName}`);
      console.log(`📄 Config: ${config.configPath}`);
      console.log(`📁 Output: ${config.outputDir}`);
    }

    // Execute command
    const command = COMMANDS[commandName as CommandName];
    await command(config);

  } catch (error) {
    console.error('❌ CLI Error:', error);
    process.exit(1);
  }
}

if (import.meta.main) {
  await main();
}