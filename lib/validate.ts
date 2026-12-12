/**
 * Translation validation helpers.
 *
 * A message is considered valid if it has the same number of ICU placeholders
 * (arguments) as its English source string. This catches translations that
 * dropped or invented `{value}` / `{count, plural, ...}` arguments.
 */
import assert from 'node:assert';

/**
 * Returns the number of ICU placeholders (arguments) in a message.
 *
 * The check is intentionally syntax-light: it counts `{name}` and
 * `{name, <format> ...}` argument headers anywhere in the message, including
 * inside plural/select options. Single quotes are stripped first because they
 * are used as apostrophes in many translations and would otherwise quote text.
 */
export const countPlaceholders = (message: string): number => {
    const source = message.replace(/'/g, '');
    const matches = source.match(/\{\s*[A-Za-z0-9_.-]+\s*[,}]/g);
    return matches ? matches.length : 0;
};

/** Returns true when `message` has the same placeholders as `source`. */
export const validMessage = (message: string, source: string): boolean => {
    return countPlaceholders(message.toString()) === countPlaceholders(source.toString());
};

export interface TranslationData {
    locale: string;
    translations: Record<string, string>;
}

export const validateTranslations = (
    translation: TranslationData,
    source: Record<string, string>
): void => {
    const locale = translation.locale;
    const translations = translation.translations;
    const transKeys = Object.keys(translations);
    const sourceKeys = Object.keys(source);
    assert.strictEqual(
        transKeys.length,
        sourceKeys.length,
        `locale ${locale} has a different number of message keys`
    );
    transKeys.map(item => assert(sourceKeys.includes(item), `locale ${locale} has key ${item} not in the source`));
    sourceKeys.map(item => assert(transKeys.includes(item), `locale ${locale} is missing key ${item}`));
    sourceKeys.map(item =>
        assert(
            validMessage(translations[item] as string, source[item] as string),
            `locale ${locale}: "${translations[item]}" is not a valid translation for "${source[item]}"`
        )
    );
};
