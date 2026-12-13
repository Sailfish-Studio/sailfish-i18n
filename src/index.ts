import localeData from './locale-data.ts';
import locales, {localeMap, isRtl} from './supported-locales.ts';

export {locales as default, localeData, localeMap, isRtl};
export type {CustomLocale, LocaleInfo} from './supported-locales.ts';
export {
    editorMessageLocales,
    editorMessagesEn,
    interfaceMessageLocales,
    interfaceMessagesEn,
    loadEditorMessages,
    loadInterfaceMessages
} from './messages.ts';
export type {Messages} from './messages.ts';
