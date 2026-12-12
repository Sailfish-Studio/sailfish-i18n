#!/usr/bin/env bun
/**
 * Validates the downloaded translation JSON files for one editor component.
 *
 * Usage: bun scripts/validate-translations.ts <path>
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {validateTranslations} from '../lib/validate.ts';
import locales from '../src/supported-locales.ts';

const args = process.argv.slice(2);
const usage = `
 Validate translation json. Usage:
   bun scripts/validate-translations.ts path
     path: where to find the downloaded json files
 `;
if (args.length < 1) {
    process.stdout.write(usage);
    process.exit(1);
}

const JSON_DIR = path.resolve(args[0] as string);
const source = JSON.parse(fs.readFileSync(path.join(JSON_DIR, 'en.json'), 'utf8')) as Record<string, string>;

let failures = 0;
for (const locale of Object.keys(locales)) {
    const localePath = path.join(JSON_DIR, `${locale}.json`);
    try {
        const data = JSON.parse(fs.readFileSync(localePath, 'utf8')) as Record<string, string>;
        validateTranslations({locale, translations: data}, source);
    } catch (error) {
        failures++;
        console.error(error instanceof Error ? error.message : String(error));
    }
}

if (failures > 0) {
    console.error(`${failures} locale(s) failed validation`);
    process.exit(1);
}
