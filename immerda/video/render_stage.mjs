/* Render original game stage as an SVG with embedded assets. Rasterize using Inkscape. */
import fs from 'node:fs/promises';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { szene } from '../js/kunst.js';
import { neu } from '../js/logik.js';
import { RAEUME } from '../js/raeume.js';
const here=path.dirname(fileURLToPath(import.meta.url));
const width=2*RAEUME.flur.breite;
let svg=szene('flur',neu('leicht'),(id,name,art)=>'<g data-film-id="'+id+'">'+art+'</g>');
svg=svg.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="'+width+'" height="1200" ');
// Outline the game’s Bangers numerals directly from its WOFF2 font.
// The browser uses that font; SVG rasterizers may otherwise substitute it.
const digits = JSON.parse(execFileSync(process.env.PYTHON_FONTTOOLS || '/usr/bin/python3', ['-c', `
import json,sys
from fontTools.ttLib import TTFont
from fontTools.pens.svgPathPen import SVGPathPen
f=TTFont(sys.argv[1]); gs=f.getGlyphSet()
out={}
for c in '0123456789':
    n=f.getBestCmap()[ord(c)]
    pen=SVGPathPen(gs); gs[n].draw(pen)
    out[c]={'path':pen.getCommands(),'advance':f['hmtx'][n][0]}
print(json.dumps({'upem':f['head'].unitsPerEm,'digits':out}))
`, path.join(here,'../fonts/bangers-latin-400-normal.woff2')],{encoding:'utf8'}));
svg=svg.replace(/<text([^>]*font-family="Bangers"[^>]*)>([0-9]+)<\/text>/g, (_,attrs,word)=>{
 const a=k=>attrs.match(new RegExp('(?:^| )'+k+'="([^"]*)"'))?.[1];
 const scale=+a('font-size')/digits.upem, spacing=+a('letter-spacing') || 0;
 const total=[...word].reduce((sum,c)=>sum+digits.digits[c].advance*scale+spacing,0);
 let x=+a('x')-(a('text-anchor')==='middle'?total/2:a('text-anchor')==='end'?total:0), y=+a('y');
 const paths=[...word].map(c=>{const d=digits.digits[c],p='<path d="'+d.path+'" transform="translate('+x+' '+y+') scale('+scale+' '+(-scale)+')"/>';x+=d.advance*scale+spacing;return p;}).join('');
 return '<g fill="'+a('fill')+'" transform="'+(a('transform')||'')+'">'+paths+'</g>';
});
// Inkscape does not clip nested SVG viewports the way the browser does.
svg=svg.replace(/<svg x="22" y="14" width="206" height="347" viewBox="784 113 206 347">([\s\S]*?)<\/svg>/,'<clipPath id="intro-tapete"><rect x="22" y="14" width="206" height="347"/></clipPath><g clip-path="url(#intro-tapete)"><g transform="translate(-762 -99)">$1</g></g>');
svg=svg.replace(/<rect class="feld"[^>]*\/>/g,'');
for(const m of [...svg.matchAll(/<image href="([^"]+)"/g)]){
 const png=execFileSync('ffmpeg',['-v','error','-i',path.join(here,'..',m[1]),'-frames:v','1','-f','image2pipe','-vcodec','png','-'],{maxBuffer:24*1024*1024});
 svg=svg.replace(m[0],'<image xlink:href="data:image/png;base64,'+png.toString('base64')+'"');
}
const out=path.join(here,'stage.svg');
await fs.writeFile(out,svg);
execFileSync('inkscape',[out,'--export-type=png','--export-filename='+path.join(here,'stage.png'),'--export-width='+width],{stdio:'inherit'});
await fs.unlink(out);
