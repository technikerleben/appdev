'use strict';
// Abgleich mit den Quellen im Repository. Keine Medien dekodieren.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const book=read('dramaturgie.md'),map=read('bild-und-ton.md');
const scenes=[...book.matchAll(/^### ([A-Z]\d\d) · /gm)].map(m=>m[1]);
const rows=map.split('\n').filter(line=>/^\| [A-Z]\d\d \|/.test(line));
const covered=[],sources=new Set();
for(const row of rows){
 const cols=row.split('|').slice(1,-1).map(s=>s.trim());
 assert(cols.length===4 && cols.every(Boolean),row);
 covered.push(cols[0]);
 for(const token of cols[1].split(', ')){
  const file=token.endsWith('.js')?token:token.startsWith('K4/')?'kapitel-4/'+token.slice(3)+'.webp':'art/'+(token.includes('.')?token:token+'.webp');
  sources.add(file)
 }
}
assert.deepEqual(covered.sort(),scenes.sort(),'Szenenliste weicht vom Drehbuch ab');
for(const [,file] of map.matchAll(/\]\(([^)#]+)\)/g))if(!file.includes('://'))sources.add(file);
// Für einen Teil-Checkout kann die rekursive Git-Baumliste des Projektordners
// mitgegeben werden. Nur die Existenz der nicht heruntergeladenen Pfade prüfen.
const tree=process.argv[2]?JSON.parse(fs.readFileSync(process.argv[2],'utf8')):[];
const paths=new Set((tree.tree??tree).map(entry=>entry.path));
const remote=[];
for(const file of sources){
 if(fs.existsSync(path.join(root,file)))continue;
 assert(paths.has(file),file+' fehlt');
 remote.push(file)
}
if(remote.length)console.log('Nur im Git-Baum geprüft',remote);
console.log(rows.length+' Szenen vollständig, '+sources.size+' Projektverweise geprüft.');
