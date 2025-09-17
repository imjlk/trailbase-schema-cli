/**
 * Initialize TrailBase CLI configuration in a project
 */

import { readFile, writeFile } from 'fs/promises';
import { existsSync } from 'fs';
import { join } from 'path';
import type { CLIConfig } from '../types';

/**
 * Initialize CLI configuration and setup
 */
export async function initProject(config: CLIConfig): Promise<void> {
  console.log('🔧 Initializing TrailBase CLI configuration...');

  try {
    const cwd = process.cwd();
    const packageJsonPath = join(cwd, 'package.json');
    if (!existsSync(packageJsonPath)) {
      console.log('❌ No package.json found. Please run this in a Node.js/Bun project root.');
      return;
    }

    // Read and update package.json
    const packageJson = JSON.parse(await readFile(packageJsonPath, 'utf-8'));

    // Add CLI scripts
    if (!packageJson.scripts) {
      packageJson.scripts = {};
    }

    // Add TrailBase CLI scripts
    const cliScripts = {
      'schemas:extract': 'trailbase-schema-cli extract-schemas',
      'schemas:types': 'trailbase-schema-cli generate-types',
      'schemas:build': 'trailbase-schema-cli build',
      'schemas:clean': 'rm -rf schemas/ src/types/index.ts',
    };

    let addedScripts = 0;
    for (const [scriptName, command] of Object.entries(cliScripts)) {
      if (!packageJson.scripts[scriptName]) {
        packageJson.scripts[scriptName] = command;
        addedScripts++;
        console.log(`Added script: ${scriptName}`);
      } else {
        console.log(`Script already exists: ${scriptName}`);
      }
    }

    // Add CLI as dev dependency if not present
    if (!packageJson.devDependencies) {
      packageJson.devDependencies = {};
    }

    const cliPackageName = 'trailbase-schema-cli';
    if (!packageJson.devDependencies[cliPackageName] && !packageJson.dependencies?.[cliPackageName]) {
      packageJson.devDependencies[cliPackageName] = '^1.0.0';
      console.log(`✅ Added dev dependency: ${cliPackageName}`);
    }

    // Add quicktype-core dependency
    if (!packageJson.dependencies) {
      packageJson.dependencies = {};
    }

    if (!packageJson.dependencies['quicktype-core'] && !packageJson.devDependencies['quicktype-core']) {
      packageJson.devDependencies['quicktype-core'] = '^23.2.6';
      console.log(`✅ Added dev dependency: quicktype-core`);
    }

    // Write updated package.json
    if (addedScripts > 0) {
      await writeFile(packageJsonPath, JSON.stringify(packageJson, null, 2) + '\n', 'utf-8');
      console.log('✅ Updated package.json');
    }

    // Create .gitignore entries if needed
    const gitignorePath = join(cwd, '.gitignore');
    let gitignoreContent = '';

    if (existsSync(gitignorePath)) {
      gitignoreContent = await readFile(gitignorePath, 'utf-8');
    }

    const entriesToAdd = [
      '# TrailBase generated files',
      'schemas/',
      'src/types/index.ts'
    ];

    let gitignoreUpdated = false;
    for (const entry of entriesToAdd) {
      if (!gitignoreContent.includes(entry)) {
        gitignoreContent += '\n' + entry;
        gitignoreUpdated = true;
      }
    }

    if (gitignoreUpdated) {
      await writeFile(gitignorePath, gitignoreContent + '\n', 'utf-8');
      console.log('✅ Updated .gitignore');
    }

    // Success message
    console.log('\n🎉 TrailBase CLI initialization completed!');
    console.log('\n📋 Next steps:');
    console.log('1. Ensure your TrailBase configuration is at ./traildepot/config.textproto');
    console.log('2. Run "bun run schemas:build" to generate schemas and types');
    console.log('3. Import types from "./src/types" in your code');

    console.log('\n💡 Available commands:');
    console.log('  bun run schemas:extract  - Extract JSON schemas only');
    console.log('  bun run schemas:types    - Generate TypeScript types only');
    console.log('  bun run schemas:build    - Run full pipeline');
    console.log('  bun run schemas:clean    - Clean generated files');

  } catch (error) {
    console.error('❌ Initialization failed:', error);
    throw error;
  }
}