'use strict';
// Run only AFTER assembling and compressing the Pages staging directory.
// Never hash source art: the offline version must use the exact online bytes.
const fs=require('node:fs'),path=require('node:path'),{execFileSync}=require('node:child_process');
const root=path.join(__dirname,'..'),site=path.resolve(process.argv[2]||path.join(root,'site'));
if(site===path.resolve(root)||!fs.existsSync(path.join(site,'hub.config.json')))throw Error('Pass the assembled Pages directory, not the source repository');
const runtime=['index.html','hub.config.json','site.webmanifest','cover.webp','favicon.svg','favicon-48.png','apple-touch-icon.png','icon-512.png','style.css','js','assets','vendor','CREDITS.md'];
fs.copyFileSync(path.join(root,'offline-worker.js'),path.join(site,'offline-worker.js'));
execFileSync(process.execPath,[path.join(__dirname,'generate-offline-manifest.cjs'),site,'far-lantern',...runtime],{stdio:'inherit'});
