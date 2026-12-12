import {defineConfig} from 'vite';

// Library build: the TypeScript sources are bundled to ESM + CJS for consumers
// that cannot consume .ts directly. Everything is self-contained (no runtime deps).
export default defineConfig({
    build: {
        lib: {
            entry: 'src/index.ts',
            formats: ['es', 'cjs'],
            fileName: (format) => 'i18n.' + (format === 'es' ? 'mjs' : 'cjs')
        },
        rollupOptions: {
            external: []
        }
    }
});
