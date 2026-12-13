/**
 * On-demand loading of generated message bundles.
 *
 * The monolithic `locales/*-msgs.js` files are multi-megabyte and include every
 * supported locale. Importing them statically forces all translations into the
 * initial bundle, so this module exposes per-locale loaders backed by the split
 * `locales/editor-msgs/<locale>.js` files. Loaded bundles (and in-flight
 * requests) are cached, and `en` is exported statically so the first screen does
 * not need a network/async round-trip.
 */
import editorMessagesEnFile from '../locales/editor-msgs/en.js';
import editorMessagesLoaders from '../locales/editor-msgs/index.js';
import interfaceMessagesEnFile from '../locales/interface-msgs/en.js';
import interfaceMessagesLoaders from '../locales/interface-msgs/index.js';

/** A flat message bundle: message id -> translated text. */
export type Messages = Record<string, string>;

type MessagesModule = {default: Messages};
type MessagesLoader = () => Promise<MessagesModule>;
type LoaderMap = Record<string, MessagesLoader>;

/** English editor messages, statically available for the first render. */
export const editorMessagesEn: Messages = editorMessagesEnFile;
/** English interface messages, statically available for the first render. */
export const interfaceMessagesEn: Messages = interfaceMessagesEnFile;

/** Locales that have a split editor message bundle. */
export const editorMessageLocales: string[] = Object.keys(editorMessagesLoaders);
/** Locales that have a split interface message bundle. */
export const interfaceMessageLocales: string[] = Object.keys(interfaceMessagesLoaders);

const editorMessagesCache = new Map<string, Promise<Messages>>();
const interfaceMessagesCache = new Map<string, Promise<Messages>>();

const loadMessages = (
    bundleName: string,
    loaders: LoaderMap,
    cache: Map<string, Promise<Messages>>,
    locale: string,
    builtinEn: Messages
): Promise<Messages> => {
    if (locale === 'en') {
        return Promise.resolve(builtinEn);
    }

    const cached = cache.get(locale);
    if (cached) {
        return cached;
    }

    const loader = loaders[locale];
    if (!loader) {
        return Promise.reject(new Error(`Unsupported ${bundleName} locale: ${locale}`));
    }

    // Cache the promise so concurrent calls share a single dynamic import.
    const promise = loader().then(module => module.default);
    cache.set(locale, promise);
    return promise;
};

/**
 * Loads the editor message bundle for a locale.
 *
 * ```js
 * const messages = await loadEditorMessages('fr');
 * ```
 *
 * @param locale Scratch-style locale code (e.g. "en", "pt-br", "zh-cn")
 * @throws if the locale has no generated bundle
 */
export const loadEditorMessages = (locale: string): Promise<Messages> =>
    loadMessages('editor', editorMessagesLoaders, editorMessagesCache, locale, editorMessagesEn);

/**
 * Loads the interface message bundle for a locale.
 *
 * @param locale Scratch-style locale code (e.g. "en", "pt-br", "zh-cn")
 * @throws if the locale has no generated bundle
 */
export const loadInterfaceMessages = (locale: string): Promise<Messages> =>
    loadMessages('interface', interfaceMessagesLoaders, interfaceMessagesCache, locale, interfaceMessagesEn);
