import {build} from 'esbuild';
import {statSync,readFileSync,writeFileSync,cpSync} from 'node:fs';
import {gzipSync} from 'node:zlib';
const ziel=new URL('../lib/grafik.js',import.meta.url).pathname;
await build({entryPoints:[new URL('grafik.js',import.meta.url).pathname],bundle:true,minify:true,format:'esm',target:'es2022',plugins:[{name:'eine-three-fassung',setup(b){b.onResolve({filter:/^three$/},a=>b.resolve('three/webgpu',{kind:a.kind,resolveDir:a.resolveDir}))}}],outfile:ziel,legalComments:'none',logLevel:'warning'});
const lies=p=>readFileSync(new URL('node_modules/'+p,import.meta.url),'utf8').trim();
writeFileSync(new URL('../lib/LIZENZEN.txt',import.meta.url),['three.js 0.187.0\n'+lies('three/LICENSE'),'@casmo/tree.js 1.1.0\n'+lies('@casmo/tree.js/LICENSE'),'three-mesh-bvh\n'+lies('three-mesh-bvh/LICENSE')].join('\n\n----------\n\n')+'\n');
// Blatt- und Rindenbilder von tree.js. Neue Pflanzenart von tree.js? Dann im Browser prüfen, ob ein Bild fehlt (404).
for(const n of['bark-furrowed','bark-papery','bark-fibrous','spray-broad','spray-lobed'])cpSync(new URL(`node_modules/@casmo/tree.js/dist/textures/painterly/${n}.png`,import.meta.url),new URL(`../lib/textures/painterly/${n}.png`,import.meta.url));
console.log('lib/grafik.js',(statSync(ziel).size/1024).toFixed(0)+' KB, gepackt übertragen',(gzipSync(readFileSync(ziel)).length/1024).toFixed(0)+' KB');
