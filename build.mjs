import { build } from 'esbuild';
import { rmSync } from 'node:fs';
rmSync('dist', { recursive: true, force: true });
import { gzipSync } from 'node:zlib';
import { readFileSync } from 'node:fs';

const common = { bundle: true, minify: true, target: 'es2019', legalComments: 'none' };
await build({ ...common, entryPoints: ['src/auto.ts'], format: 'iife', outfile: 'dist/padiway.min.js' });
await build({ ...common, entryPoints: ['src/index.ts'], format: 'esm', outfile: 'dist/padiway.esm.js' });
await build({ ...common, entryPoints: ['src/react.ts'], format: 'esm', outfile: 'dist/react.js', external: ['react'] });
const f = readFileSync('dist/padiway.min.js');
console.log(`padiway.min.js ${(f.length / 1024).toFixed(1)} KB, gzip ${(gzipSync(f).length / 1024).toFixed(1)} KB`);

import { writeFileSync, mkdirSync } from 'node:fs';
mkdirSync('dist/types', { recursive: true });
writeFileSync('dist/types/react.d.ts', `import { Padiway, type Options } from './index';
export declare function PadiwayToolbar(props: Options): null;
export { Padiway };
export type { Options, State } from './index';
`);
