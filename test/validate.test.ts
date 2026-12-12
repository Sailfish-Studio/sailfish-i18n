import {describe, expect, it} from 'vitest';
import {countPlaceholders, validMessage, validateTranslations} from '../lib/validate.ts';

describe('lib/validate', () => {
    it('counts simple and formatted placeholders', () => {
        expect(countPlaceholders('hello {name}')).toBe(1);
        expect(countPlaceholders('{count, plural, one {# item} other {# items}}')).toBe(1);
        expect(countPlaceholders('no placeholders')).toBe(0);
        expect(countPlaceholders("l'année {year}")).toBe(1);
    });

    it('accepts translations that keep their placeholders', () => {
        expect(validMessage('bonjour {name}', 'hello {name}')).toBe(true);
    });

    it('rejects translations that drop or invent placeholders', () => {
        expect(validMessage('bonjour', 'hello {name}')).toBe(false);
        expect(validMessage('bonjour {name} {extra}', 'hello {name}')).toBe(false);
    });

    it('validates a full translation object', () => {
        expect(() =>
            validateTranslations(
                {locale: 'fr', translations: {a: 'a {x}', b: 'b'}},
                {a: 'a {x}', b: 'b'}
            )
        ).not.toThrow();
        expect(() =>
            validateTranslations({locale: 'fr', translations: {a: 'a', b: 'b'}}, {a: 'a {x}', b: 'b'})
        ).toThrow();
        expect(() => validateTranslations({locale: 'fr', translations: {a: 'a {x}'}}, {a: 'a {x}', b: 'b'})).toThrow();
    });
});
