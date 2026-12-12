import {describe, expect, it} from 'vitest';
import locales, {isRtl, localeData, localeMap} from '../src/index.ts';

describe('@sailfish/i18n', () => {
    it('exports the supported locale map as the default export', () => {
        expect(Object.keys(locales).length).toBeGreaterThan(50);
        expect(locales['en']).toEqual({name: 'English'});
        expect(locales['zh-cn']).toEqual({name: '简体中文'});
    });

    it('exports react-intl locale data', () => {
        expect(Array.isArray(localeData)).toBe(true);
        expect(localeData.length).toBeGreaterThan(10);
    });

    it('maps scratch locales to transifex locales', () => {
        expect(localeMap['pt-br']).toBe('pt_BR');
        expect(localeMap['zh-cn']).toBe('zh_CN');
    });

    it('detects right-to-left locales', () => {
        expect(isRtl('ar')).toBe(true);
        expect(isRtl('he')).toBe(true);
        expect(isRtl('en')).toBe(false);
        expect(isRtl('zh-cn')).toBe(false);
    });
});
