/* Render original game stage as an SVG with embedded assets. Rasterize using Inkscape. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { szene } from '../js/kunst.js';
import { neu } from '../js/logik.js';
const here=path.dirname(fileURLToPath(import.meta.url));
let svg=szene('flur',neu('leicht'),(id,name,art)=>'<g data-film-id="'+id+'">'+art+'</g>');
svg=svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="5200" height="1200" ');
// Inkscape does not clip nested SVG viewports the way the browser does.
svg=svg.replace(/<svg x="22" y="14" width="206" height="347" viewBox="784 113 206 347">([\s\S]*?)<\/svg>/,'<clipPath id="intro-tapete"><rect x="22" y="14" width="206" height="347"/></clipPath><g clip-path="url(#intro-tapete)"><g transform="translate(-762 -99)">$1</g></g>');
svg=svg.replace(/<rect class="feld"[^>]*\/>/g,'');
for(const m of [...svg.matchAll(/<image href="([^"]+)"/g)]){
 const png=execFileSync('ffmpeg',['-v','error','-i',path.join(here,'..',m[1]),'-frames:v','1','-f','image2pipe','-vcodec','png','-'],{maxBuffer:24*1024*1024});
 svg=svg.replace(m[0],'<image xlink:href="data:image/png;base64,'+png.toString('base64')+'"');
}
const out=path.join(here,'stage.svg');
await fs.writeFile(out,svg);
execFileSync('inkscape',[out,'--export-type=png','--export-filename='+path.join(here,'stage.png'),'--export-width=5200'],{stdio:'inherit'});
await fs.unlink(out);
