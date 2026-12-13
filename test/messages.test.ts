import {describe, expect, it} from 'vitest';
import {
    editorMessageLocales,
    editorMessagesEn,
    interfaceMessageLocales,
    interfaceMessagesEn,
    loadEditorMessages,
    loadInterfaceMessages
} from '../src/index.ts';
import editorMessages from '../locales/editor-msgs.js';
import interfaceMessages from '../locales/interface-msgs.js';

describe('async message loading', () => {
    it('statically exports the English editor bundle', () => {
        expect(Object.keys(editorMessagesEn).length).toBeGreaterThan(100);
        expect(editorMessagesEn).toEqual(editorMessages.en);
    });

    it('statically exports the English interface bundle', () => {
        expect(Object.keys(interfaceMessagesEn).length).toBeGreaterThan(100);
        expect(interfaceMessagesEn).toEqual(interfaceMessages.en);
    });

    it('loads a non-English locale on demand matching the monolithic bundle', async () => {
        const french = await loadEditorMessages('fr');
        expect(french).toEqual(editorMessages.fr);
    });

    it('loads locale codes containing dashes', async () => {
        expect(await loadEditorMessages('zh-cn')).toEqual(editorMessages['zh-cn']);
        expect(await loadEditorMessages('ja-Hira')).toEqual(editorMessages['ja-Hira']);
    });

    it('caches loaded bundles', async () => {
        const first = loadEditorMessages('de');
        const second = loadEditorMessages('de');
        expect(second).toBe(first);
        expect(await first).toEqual(editorMessages.de);
    });

    it('rejects unsupported locales', async () => {
        await expect(loadEditorMessages('not-a-locale')).rejects.toThrow(/Unsupported editor locale/);
        await expect(loadInterfaceMessages('not-a-locale')).rejects.toThrow(/Unsupported interface locale/);
    });

    it('exposes the same locales as the monolithic bundles', () => {
        expect([...editorMessageLocales].sort()).toEqual(Object.keys(editorMessages).sort());
        expect([...interfaceMessageLocales].sort()).toEqual(Object.keys(interfaceMessages).sort());
    });

    it('loads the interface bundle independently of the editor bundle', async () => {
        const german = await loadInterfaceMessages('de');
        expect(german).toEqual(interfaceMessages.de);
        expect(german).not.toEqual(editorMessages.de);
    });
});
