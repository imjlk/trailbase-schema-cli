/**
 * Generate TypeScript types from JSON schemas using quicktype
 */

import { readFile, writeFile, readdir, mkdir } from 'fs/promises';
import { existsSync } from 'fs';
import { spawn } from 'child_process';
import { join, basename, extname } from 'path';
import type { CLIConfig, SchemaConfig } from '../types';

/**
 * Convert JSON schema to TypeScript types using quicktype
 */
async function convertSchemaToTypes(schemaPath: string, typeName: string, verbose: boolean): Promise<string> {
  try {
    if (verbose) {
      console.log(`🔄 Converting ${basename(schemaPath)} → ${typeName}`);
    }
    
    return new Promise((resolve, reject) => {
      const proc = spawn('npx', ['quicktype', '--src-lang', 'schema', '--lang', 'typescript', 
            '--top-level', typeName, '--just-types', '--prefer-unions',
            schemaPath], {
        stdio: ['ignore', 'pipe', 'pipe']
      });
      
      let stdout = '';
      let stderr = '';
      
      proc.stdout?.on('data', (data) => {
        stdout += data.toString();
      });
      
      proc.stderr?.on('data', (data) => {
        stderr += data.toString();
      });
      
      proc.on('close', (code) => {
        if (code !== 0) {
          reject(new Error(`quicktype failed with exit code ${code}: ${stderr}`));
          return;
        }
        
        // Clean up quicktype output - remove [property: string]: any;
        const cleanedResult = stdout
          .replace(/\s*\[property: string\]: any;\s*/g, '')
          .trim();
        
        resolve(cleanedResult);
      });
      
      proc.on('error', (error) => {
        reject(error);
      });
    });
  } catch (error) {
    console.error(`❌ quicktype conversion failed (${schemaPath}):`, error);
    throw error;
  }
}

/**
 * Remove duplicate type definitions from generated types
 */
function removeDuplicateTypeDefinitions(typeDefinitions: string): string {
  const lines = typeDefinitions.split('\n');
  const seenInterfaces = new Set<string>();
  const filteredLines: string[] = [];
  let currentInterface = '';
  let skipCurrentInterface = false;
  let interfaceDepth = 0;
  
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];
    
    // Detect interface start
    const interfaceMatch = line.match(/^export interface (\w+)/);
    if (interfaceMatch) {
      currentInterface = interfaceMatch[1];
      interfaceDepth = 1;
      
      // Skip if we've seen this interface already
      if (seenInterfaces.has(currentInterface)) {
        skipCurrentInterface = true;
        continue;
      } else {
        seenInterfaces.add(currentInterface);
        skipCurrentInterface = false;
      }
    }
    
    // Track braces inside interface
    if (interfaceDepth > 0) {
      const openBraces = (line.match(/\{/g) || []).length;
      const closeBraces = (line.match(/\}/g) || []).length;
      interfaceDepth += openBraces - closeBraces;
      
      // Check if interface is complete
      if (interfaceDepth === 0) {
        if (!skipCurrentInterface) {
          filteredLines.push(line);
        }
        skipCurrentInterface = false;
        currentInterface = '';
        continue;
      }
    }
    
    // Add line if not skipping
    if (!skipCurrentInterface) {
      filteredLines.push(line);
    }
  }
  
  return filteredLines.join('\n');
}

/**
 * Parse schema filename to extract table name and mode
 */
function parseSchemaFileName(fileName: string): { tableName: string; mode: string } | null {
  const nameWithoutExt = basename(fileName, extname(fileName));
  let parts = nameWithoutExt.split('-');
  
  if (parts.length < 2) {
    return null;
  }
  
  // Remove -standard suffix if present
  if (parts[parts.length - 1] === 'standard') {
    parts = parts.slice(0, -1);
  }
  
  if (parts.length < 2) {
    return null;
  }
  
  // Last part is mode
  const mode = parts[parts.length - 1];
  if (!['select', 'insert', 'update'].includes(mode)) {
    return null;
  }
  
  // Combine remaining parts into table name (PascalCase)
  const tableNameParts = parts.slice(0, -1);
  const tableName = tableNameParts
    .map(part => part.charAt(0).toUpperCase() + part.slice(1))
    .join('');
  
  return { tableName, mode };
}

/**
 * Generate type name from table name and mode
 */
function generateTypeName(tableName: string, mode: string): string {
  const modePrefix = mode.charAt(0).toUpperCase() + mode.slice(1);
  return `${tableName}${modePrefix}`;
}

/**
 * Process schema directory and find all JSON schema files
 */
async function processSchemaDirectory(schemaDir: string): Promise<SchemaConfig[]> {
  try {
    const files = await readdir(schemaDir);
    const jsonFiles = files.filter(f => f.endsWith('.json'));
    
    if (jsonFiles.length === 0) {
      console.log(`⚠️  No JSON schema files found in ${schemaDir}`);
      return [];
    }
    
    console.log(`📁 Found ${jsonFiles.length} schema files in ${schemaDir}`);
    
    const configs: SchemaConfig[] = [];
    
    for (const fileName of jsonFiles) {
      const parsed = parseSchemaFileName(fileName);
      if (parsed) {
        const config: SchemaConfig = {
          file: join(schemaDir, fileName),
          tableName: parsed.tableName,
          mode: parsed.mode,
          typeName: generateTypeName(parsed.tableName, parsed.mode)
        };
        configs.push(config);
      }
    }
    
    return configs;
  } catch (error) {
    console.error(`❌ Failed to read schema directory (${schemaDir}):`, error);
    throw error;
  }
}

/**
 * Generate TypeScript types from JSON schemas
 */
export async function generateTypes(config: CLIConfig): Promise<void> {
  console.log('🎯 Generating TypeScript types from JSON schemas...');
  
  try {
    // Process schema directory
    const configs = await processSchemaDirectory(config.outputDir);
    
    if (configs.length === 0) {
      console.log('❌ No schema files to process. Run "extract-schemas" first.');
      return;
    }
    
    // Remove duplicates and sort
    const uniqueConfigs = Array.from(
      new Map(configs.map(config => [`${config.tableName}-${config.mode}`, config])).values()
    ).sort((a, b) => {
      if (a.tableName !== b.tableName) {
        return a.tableName.localeCompare(b.tableName);
      }
      const modeOrder = ['insert', 'select', 'update'];
      return modeOrder.indexOf(a.mode) - modeOrder.indexOf(b.mode);
    });
    
    console.log(`📊 Processing ${uniqueConfigs.length} schema configurations`);
    if (config.verbose) {
      for (const cfg of uniqueConfigs) {
        console.log(`  • ${cfg.tableName} (${cfg.mode}) → ${cfg.typeName}`);
      }
    }
    
    // Generate types output directory
    const typesDir = join(process.cwd(), 'src', 'types');
    await mkdir(typesDir, { recursive: true });
    
    let allTypes = '// Auto-generated TypeScript types from TrailBase JSON schemas\n';
    allTypes += `// Generated at: ${new Date().toISOString()}\n`;
    allTypes += '// DO NOT EDIT - This file is automatically generated\n\n';
    
    const generatedTypes: string[] = [];
    
    // Generate types for each schema
    for (const schemaConfig of uniqueConfigs) {
      try {
        if (config.verbose) {
          console.log(`⚙️  Processing ${schemaConfig.tableName} (${schemaConfig.mode})`);
        }
        
        // Check if schema file exists and is valid
        if (!existsSync(schemaConfig.file)) {
          console.log(`⚠️  Schema file not found: ${schemaConfig.file}`);
          continue;
        }
        
        const schemaContent = await readFile(schemaConfig.file, 'utf-8');
        
        if (!schemaContent.trim()) {
          console.log(`⚠️  Empty schema file: ${schemaConfig.file}`);
          continue;
        }
        
        // Validate JSON
        try {
          JSON.parse(schemaContent);
        } catch (e) {
          console.error(`❌ Invalid JSON in ${schemaConfig.file}`);
          continue;
        }
        
        // Generate TypeScript types
        const typeDefinition = await convertSchemaToTypes(
          schemaConfig.file, 
          schemaConfig.typeName, 
          config.verbose
        );
        
        if (!typeDefinition.trim()) {
          console.log(`⚠️  Empty type definition for ${schemaConfig.typeName}`);
          continue;
        }
        
        // Clean up and add to output
        const cleanedTypeDefinition = removeDuplicateTypeDefinitions(typeDefinition);
        allTypes += `// ${schemaConfig.tableName} - ${schemaConfig.mode} mode\n`;
        allTypes += cleanedTypeDefinition;
        allTypes += '\n\n';
        
        generatedTypes.push(schemaConfig.typeName);
        
        if (config.verbose) {
          console.log(`✅ Generated ${schemaConfig.typeName}`);
        }
        
      } catch (error) {
        console.error(`❌ Failed to generate types for ${schemaConfig.tableName} (${schemaConfig.mode}):`, error);
      }
    }
    
    if (generatedTypes.length === 0) {
      console.error('❌ No types were generated');
      return;
    }
    
    // Remove final duplicate types
    const finalCleanedTypes = removeDuplicateTypeDefinitions(allTypes);
    
    // Write types to file
    const outputFile = join(typesDir, 'index.ts');
    await writeFile(outputFile, finalCleanedTypes, 'utf-8');
    
    // Summary
    console.log('\n🎉 Type generation completed!');
    console.log(`📄 Output file: ${outputFile}`);
    console.log(`📊 Generated types: ${generatedTypes.length}`);
    
    if (config.verbose) {
      console.log('\n📋 Generated types:');
      const uniqueGeneratedTypes = [...new Set(generatedTypes)].sort();
      for (const typeName of uniqueGeneratedTypes) {
        console.log(`  • ${typeName}`);
      }
    }
    
  } catch (error) {
    console.error('❌ Type generation failed:', error);
    throw error;
  }
}