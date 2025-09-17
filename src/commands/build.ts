/**
 * Build command - runs the full pipeline (extract schemas + generate types)
 */

import type { CLIConfig } from '../types';
import { extractSchemas } from './extract-schemas';
import { generateTypes } from './generate-types';

/**
 * Run the full build pipeline
 */
export async function buildAll(config: CLIConfig): Promise<void> {
  console.log('🚀 Running full TrailBase schema & type generation pipeline...\n');

  const startTime = Date.now();

  try {
    // Step 1: Extract schemas
    console.log('📋 Step 1: Extracting JSON schemas');
    console.log('========================================');
    await extractSchemas(config);

    console.log('\n📋 Step 2: Generating TypeScript types');
    console.log('========================================');
    await generateTypes(config);

    const duration = Date.now() - startTime;
    console.log('\n🎉 Build pipeline completed successfully!');
    console.log(`⏱️ Total time: ${(duration / 1000).toFixed(2)}s`);

  } catch (error) {
    console.error('\n❌ Build pipeline failed:', error);
    process.exit(1);
  }
}