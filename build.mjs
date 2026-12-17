import { build } from 'esbuild';
import { gzipSync } from 'node:zlib';
import { readFileSync, rmSync, writeFileSync, mkdirSync } from 'node:fs';

rmSync('dist', { recursive: true, force: true });
const pkg = JSON.parse(readFileSync('package.json', 'utf8'));
const common = { bundle: true, minify: true, target: 'es2019', legalComments: 'none', charset: 'utf8', define: { __VERSION__: JSON.stringify(pkg.version) } };
const CORE = ['en', 'id', 'ar'];
const ALL = JSON.parse(readFileSync('src/i18n/index.ts', 'utf8').match(/export const ALL = (\[.*\]);/)[1]);
const EXTRA = ALL.filter((c) => !CORE.includes(c));

// Default build: en, id, ar bundled; other languages load on demand from dist/i18n/ (about 1 KB each).
await build({ ...common, entryPoints: ['src/auto.ts'], format: 'iife', outfile: 'dist/padiway.min.js' });
await build({ ...common, entryPoints: ['src/index.ts'], format: 'esm', outfile: 'dist/padiway.esm.js' });
// React wrapper reuses padiway.esm.js instead of bundling a second copy of the core.
const coreExternal = { name: 'core-external', setup(b) { b.onResolve({ filter: /^\.\/index$/ }, () => ({ path: './padiway.esm.js', external: true })); } };
await build({ ...common, entryPoints: ['src/react.ts'], format: 'esm', outfile: 'dist/react.js', external: ['react'], plugins: [coreExternal], banner: { js: "'use client';" } });

// Pro add-on: loaded on demand only when the script tag has data-key.
await build({ ...common, entryPoints: ['src/pro.ts'], format: 'iife', outfile: 'dist/pro.js' });

// One small file per extra language: registers itself with window.Padiway.
for (const c of EXTRA) {
  await build({
    ...common, format: 'iife', outfile: `dist/i18n/${c}.js`,
    stdin: { contents: `import d from './src/i18n/${c}.json'; (window.Padiway && window.Padiway.addLanguage('${c}', d));`, resolveDir: '.', loader: 'js' },
  });
}

// All-in-one build: every language bundled, no extra requests (offline / self-hosted).
const allSrc = `import './src/auto.ts'; ${EXTRA.map((c, i) => `import d${i} from './src/i18n/${c}.json';`).join(' ')}
${EXTRA.map((c, i) => `window.Padiway.addLanguage('${c}', d${i});`).join(' ')}
window.padiway && window.padiway.setLanguage(window.padiway.state.lang);`;
await build({ ...common, format: 'iife', outfile: 'dist/padiway.all.min.js', stdin: { contents: allSrc, resolveDir: '.', loader: 'ts' } });

const size = (f) => { const b = readFileSync(f); return `${(b.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(b).length / 1024).toFixed(1)} KB`; };
console.log(`padiway.min.js (en,id,ar + on demand) ${size('dist/padiway.min.js')}`);
console.log(`padiway.all.min.js (27 languages)    ${size('dist/padiway.all.min.js')}`);
console.log(`pro.js              ${size('dist/pro.js')}`);
console.log(`i18n/hi.js          ${size('dist/i18n/hi.js')}`);

mkdirSync('dist/types', { recursive: true });
writeFileSync('dist/types/react.d.ts', `import { Padiway, type Options } from './index';
export declare function PadiwayToolbar(props: Options): null;
export { Padiway };
export type { Options, State } from './index';
`);
