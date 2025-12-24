#!/usr/bin/env node

/**
 * API Type Generation Script
 * 
 * Generates TypeScript types from contract/openapi.yaml
 * Output: lib/api/schema.ts
 * 
 * Usage: npm run gen:api
 */

import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import openapiTS, { astToString } from 'openapi-typescript';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

const CONTRACT_PATH = path.join(rootDir, 'contract', 'openapi.yaml');
const OUTPUT_DIR = path.join(rootDir, 'lib', 'api');
const OUTPUT_FILE = path.join(OUTPUT_DIR, 'schema.ts');

async function generateTypes() {
    console.log('📄 Reading OpenAPI contract from:', CONTRACT_PATH);

    // Check if contract file exists
    if (!fs.existsSync(CONTRACT_PATH)) {
        console.error('❌ Contract file not found:', CONTRACT_PATH);
        process.exit(1);
    }

    // Ensure output directory exists
    if (!fs.existsSync(OUTPUT_DIR)) {
        fs.mkdirSync(OUTPUT_DIR, { recursive: true });
        console.log('📁 Created output directory:', OUTPUT_DIR);
    }

    try {
        // Generate TypeScript types
        console.log('⚙️  Generating TypeScript types...');
        const ast = await openapiTS(new URL(`file://${CONTRACT_PATH}`));
        const output = astToString(ast);

        // Write output file
        fs.writeFileSync(OUTPUT_FILE, output, 'utf-8');
        console.log('✅ Generated types written to:', OUTPUT_FILE);
    } catch (error) {
        console.error('❌ Error generating types:', error);
        process.exit(1);
    }
}

generateTypes();
