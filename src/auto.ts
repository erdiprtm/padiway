// Script-tag build: <script src="https://cdn.jsdelivr.net/npm/padiway" data-lang="id"></script>
import { Padiway, init, optionsFromScript, setI18nBase } from './index';

window.Padiway = Padiway;
const me = document.currentScript as HTMLScriptElement | null;
// Load extra languages from the same place this file came from (CDN or self-hosted).
const src = (me?.src || '').split('?')[0];
if (/\/dist\/[^/]+$/.test(src)) setI18nBase(src.replace(/[^/]+$/, 'i18n/'));
const opts = optionsFromScript(me);
if (opts) init(opts);
