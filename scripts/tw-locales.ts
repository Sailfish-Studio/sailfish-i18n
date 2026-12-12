import vanillaLocales, {localeMap} from '../src/supported-locales.ts';

const SKIP_LOCALES = [
    // For es-419, we just use normal Spanish.
    'es-419'
];

const supportedLocales: Record<string, {name: string}> = {};
for (const locale of Object.keys(vanillaLocales).sort()) {
    if (!SKIP_LOCALES.includes(locale)) {
        supportedLocales[locale] = JSON.parse(JSON.stringify(vanillaLocales[locale])) as {name: string};
    }
}

export {supportedLocales, localeMap as scratchToTransifex};
