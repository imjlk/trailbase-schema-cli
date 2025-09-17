#!/usr/bin/env node

/**
 * TrailBase CLI entry point
 * This is the binary that gets executed when running "trailbase-schema-cli"
 * 
 * For published npm package, this points to the built dist file
 */

import('../dist/index.js').catch(console.error);