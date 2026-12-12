#!/usr/bin/env bun
/**
 * Validates that block input placeholders such as [MOTOR_ID] present in the
 * English extension strings are preserved in every translation.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import assert from 'node:assert';
import locales from '../src/supported-locales.ts';

const JSON_DIR = path.join(process.cwd(), 'editor/extensions');
const source = JSON.parse(fs.readFileSync(path.join(JSON_DIR, 'en.json'), 'utf8')) as Record<string, string>;

// Matches everything inside brackets, and the brackets themselves.
// e.g. matches '[MOTOR_ID]', '[POWER]' in 'sets [MOTOR_ID] power to [POWER]'
const blockInputRegex = /\[.+?\]/g;

let numTotalErrors = 0;

const validateExtensionInputs = (translationData: Record<string, string>, locale: string): void => {
    let numLocaleErrors = 0;
    for (const block of Object.keys(translationData)) {
        const sourceText = source[block];
        if (typeof sourceText !== 'string') continue;
        const englishBlockInputs = sourceText.match(blockInputRegex);
        if (!englishBlockInputs) continue;

        const translation = translationData[block] as string;
        const translatedBlockInputs: string[] = translation.match(blockInputRegex) ?? [];

        for (const input of englishBlockInputs) {
            try {
                assert(
                    translatedBlockInputs.includes(input),
                    `Block '${block}' in locale '${locale}' does not include input ${input}:\n` + translation
                );
            } catch (error) {
                numLocaleErrors++;
                console.error(error instanceof Error ? error.message : String(error));
            }
        }
    }

    if (numLocaleErrors > 0) {
        numTotalErrors += numLocaleErrors;
        throw new Error(`${numLocaleErrors} total error(s) for locale '${locale}'`);
    }
};

for (const locale of Object.keys(locales)) {
    const localePath = path.join(JSON_DIR, `${locale}.json`);
    try {
        const data = JSON.parse(fs.readFileSync(localePath, 'utf8')) as Record<string, string>;
        validateExtensionInputs(data, locale);
    } catch (error) {
        console.error(error instanceof Error ? error.message : String(error));
    }
}

if (numTotalErrors > 0) {
    console.error(`${numTotalErrors} total extension input error(s)`);
    process.exit(1);
}
