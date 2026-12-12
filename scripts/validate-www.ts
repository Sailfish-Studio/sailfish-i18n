#!/usr/bin/env bun
/**
 * Validates the www translation JSON files.
 *
 * Usage: bun scripts/validate-www.ts <root folder for all the www resource folders>
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {validateTranslations} from '../lib/validate.ts';
import locales from '../src/supported-locales.ts';

const args = process.argv.slice(2);
const usage = `
 Validate translation json. Usage:
   bun scripts/validate-www.ts path
     path: root folder for all the www resource folders
 `;
if (args.length < 1) {
    process.stdout.write(usage);
    process.exit(1);
}

const WWW_DIR = path.resolve(args[0] as string);
const RESOURCES = fs
    .readdirSync(WWW_DIR, {withFileTypes: true})
    .filter(entry => entry.isDirectory())
    .map(entry => path.join(WWW_DIR, entry.name));

let failures = 0;
const report = (error: unknown): void => {
    failures++;
    console.error(error instanceof Error ? error.message : String(error));
};

for (const resource of RESOURCES) {
    const source = JSON.parse(fs.readFileSync(path.join(resource, 'en.json'), 'utf8')) as Record<string, string>;
    for (const locale of Object.keys(locales)) {
        try {
            const data = JSON.parse(fs.readFileSync(path.join(resource, `${locale}.json`), 'utf8')) as Record<
                string,
                string
            >;
            validateTranslations({locale, translations: data}, source);
        } catch (error) {
            report(error);
        }
    }
}

if (failures > 0) {
    console.error(`${failures} translation file(s) failed validation`);
    process.exit(1);
}
