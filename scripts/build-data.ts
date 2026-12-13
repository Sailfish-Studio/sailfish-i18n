#!/usr/bin/env bun
/**
 * Generates locales/<component>-msgs.js for each editor component from the
 * per-language translation JSON files under editor/<component>/.
 *
 * Besides the monolithic per-component bundles (kept for backwards
 * compatibility), this also emits per-locale bundles for the two largest
 * bundles so consumers can load translations on demand instead of pulling the
 * whole multi-megabyte file into their initial chunk:
 *
 *   locales/editor-msgs/<locale>.js     default export: messages for that locale
 *   locales/editor-msgs/index.js        default export: {locale: () => import(...)}
 *   locales/interface-msgs/<locale>.js
 *   locales/interface-msgs/index.js
 *
 * Locale data files are generated from checked-in sources and are expected to be
 * byte-for-byte reproducible: `bun scripts/build-data.ts` regenerates the exact
 * same files that are committed to `locales/`.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import {fileURLToPath} from 'node:url';
import locales from '../src/supported-locales.ts';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const MSGS_DIR = path.join(__dirname, '..', 'locales');
const EDITOR_DIR = path.join(__dirname, '..', 'editor');

type Messages = Record<string, string>;
type MessagesByLocale = Record<string, Messages>;

const allUsedIds: string[] = JSON.parse(
    fs.readFileSync(path.join(__dirname, 'tw-all-used-ids.json'), 'utf8')
) as string[];

fs.mkdirSync(MSGS_DIR, {recursive: true});

const missingLocales: string[] = [];

const combineJson = (component: string): MessagesByLocale => {
    const collection: MessagesByLocale = {};
    for (const lang of Object.keys(locales)) {
        const translationPath = path.join(EDITOR_DIR, component, lang + '.json');
        try {
            const langData = JSON.parse(fs.readFileSync(translationPath, 'utf8')) as Messages;
            // Remove messages that we don't use.
            for (const key of Object.keys(langData)) {
                if (!allUsedIds.includes(key)) {
                    delete langData[key];
                }
            }
            collection[lang] = langData;
        } catch {
            missingLocales.push(component + ':' + lang + '\n');
        }
    }
    return collection;
};

const serialize = (messages: unknown): string =>
    '// GENERATED FILE:\n' + 'export default ' + JSON.stringify(messages, null, 2) + ';\n';

const serializeLoaderIndex = (localeNames: string[]): string =>
    '// GENERATED FILE:\n' +
    '/** @type {Record<string, () => Promise<{default: Record<string, string>}>>} */\n' +
    'const loaders = {\n' +
    localeNames
        .map(locale => `  ${JSON.stringify(locale)}: () => import(${JSON.stringify(`./${locale}.js`)}),`)
        .join('\n') +
    '\n};\n' +
    'export default loaders;\n';

/**
 * Writes `locales/<component>-msgs/<locale>.js` for every locale plus an
 * `index.js` loader map. Replaces the directory contents so stale locales that
 * were removed upstream disappear.
 */
const writeSplitBundle = (component: string, messagesByLocale: MessagesByLocale): void => {
    const directory = path.join(MSGS_DIR, component + '-msgs');
    fs.rmSync(directory, {recursive: true, force: true});
    fs.mkdirSync(directory, {recursive: true});

    const localeNames = Object.keys(messagesByLocale).sort();
    for (const locale of localeNames) {
        fs.writeFileSync(path.join(directory, locale + '.js'), serialize(messagesByLocale[locale]));
    }
    fs.writeFileSync(path.join(directory, 'index.js'), serializeLoaderIndex(localeNames));
};

/** Deep merge `source` into `target` the same way lodash.defaultsDeep does. */
const defaultsDeep = (target: Record<string, unknown>, source: Record<string, unknown>): void => {
    for (const [key, value] of Object.entries(source)) {
        const existing = target[key];
        if (isPlainObject(existing) && isPlainObject(value)) {
            defaultsDeep(existing, value);
        } else if (existing === undefined) {
            target[key] = value;
        }
    }
};

const isPlainObject = (value: unknown): value is Record<string, unknown> =>
    typeof value === 'object' && value !== null && !Array.isArray(value);

// Blocks messages are plain key-value JSON files.
const blocksMessages = combineJson('blocks');
fs.writeFileSync(path.join(MSGS_DIR, 'blocks-msgs.js'), serialize(blocksMessages));

// GUI components are also plain key-value JSON files.
const components = ['interface', 'extensions', 'paint-editor'];
const componentMessages: Record<string, MessagesByLocale> = {};
const editorMsgs: Record<string, unknown> = {};
for (const component of components) {
    const messages = combineJson(component);
    // Snapshot before defaultsDeep() merges later components into these objects.
    componentMessages[component] = structuredClone(messages);
    fs.writeFileSync(path.join(MSGS_DIR, component + '-msgs.js'), serialize(messages));
    defaultsDeep(editorMsgs, messages);
}

// Combined editor messages file.
fs.writeFileSync(path.join(MSGS_DIR, 'editor-msgs.js'), serialize(editorMsgs));

// Split per-locale bundles for the two biggest bundles. The monolithic files
// above stay for backwards compatibility.
writeSplitBundle('editor', editorMsgs as MessagesByLocale);
writeSplitBundle('interface', componentMessages['interface'] as MessagesByLocale);

if (missingLocales.length > 0) {
    process.stdout.write('missing locales:\n' + missingLocales.toString());
    process.exit(1);
}
