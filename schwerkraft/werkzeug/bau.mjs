import {build} from 'esbuild';
import {copyFileSync,readFileSync,writeFileSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const hier=p=>new URL(p,import.meta.url).pathname, lies=p=>readFileSync(hier('node_modules/'+p),'utf8').trim();
await build({entryPoints:[hier('grafik.js')],bundle:true,minify:true,format:'esm',target:'es2022',outfile:hier('../lib/grafik.js'),legalComments:'none',logLevel:'warning'});
for(const e of['js','wasm'])copyFileSync(hier(`node_modules/jolt-physics/dist/jolt-physics.wasm.${e}`),hier(`../lib/jolt-physics.wasm.${e}`));
writeFileSync(hier('../lib/LIZENZEN.txt'),['three.js 0.188.0\n'+lies('three/LICENSE'),'JoltPhysics.js 1.1.2\n'+lies('jolt-physics/LICENSE')].join('\n\n----------\n\n')+'\n');
for(const f of['grafik.js','jolt-physics.wasm.js','jolt-physics.wasm.wasm'])console.log(f,(gzipSync(readFileSync(hier('../lib/'+f))).length/1024).toFixed(0)+' KB gepackt');
