'use strict';
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),crypto=require('node:crypto'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),site=path.resolve(process.argv[2]||path.join(root,'site')),mf=path.join(site,'offline-manifest.json');
const first=fs.readFileSync(mf),manifest=JSON.parse(first),sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const files=[];const excluded=new Set(['offline-manifest.json','offline-worker.js','README.md','share.png']); // not used by playable runtime
function walk(folder=''){
 for(const e of fs.readdirSync(path.join(site,folder),{withFileTypes:true})){
  const rel=folder?folder+'/'+e.name:e.name;if(e.isSymbolicLink())throw Error('Unexpected staging symlink '+rel);
  if(e.isDirectory())walk(rel);else if(e.isFile()&&!excluded.has(rel)){const b=fs.readFileSync(path.join(site,rel));files.push({path:rel,bytes:b.length,sha256:sha(b)});}
 }
}
walk();files.sort((a,b)=>a.path<b.path?-1:a.path>b.path?1:0);
assert.deepEqual(manifest,{schemaVersion:1,gameId:'far-lantern',version:sha(JSON.stringify(files)),entry:'index.html',files,totalBytes:files.reduce((n,f)=>n+f.bytes,0)});
for(const f of ['index.html','js/game.mjs','hub.config.json','assets/clay/ship-wren.webp','assets/rooms/title.webp','assets/people/people.bin','assets/people/visitors.bin','assets/places/places.bin','assets/fighters/f1.bin','assets/warships/carrier.bin','vendor/three/three.module.min.js','assets/AtkinsonNext.ttf','assets/fighters/LICENCE.txt'])assert(files.some(x=>x.path===f),`Missing runtime file ${f}`);
assert.deepEqual(fs.readFileSync(path.join(site,'offline-worker.js')),fs.readFileSync(path.join(root,'offline-worker.js')));
execFileSync(process.execPath,[path.join(__dirname,'generate-offline-manifest.cjs'),site,'far-lantern',...files.map(f=>f.path).reverse()],{stdio:'inherit'});
assert.deepEqual(fs.readFileSync(mf),first,'Same staged release gives deterministic manifest');
console.log('Verified entire staged Far Lantern offline runtime:',files.length,manifest.totalBytes,manifest.version);
