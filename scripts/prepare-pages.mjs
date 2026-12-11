import {cpSync, mkdirSync, readFileSync, readdirSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';

const [destination, repository, revision, branch] = process.argv.slice(2);
if (!destination || !/^[\w.-]+$/.test(repository) || !/^[a-f0-9]{7,40}$/.test(revision) || !branch) {
 throw new Error('Uso: node scripts/prepare-pages.mjs <destinazione> <repo> <sha> <branch>');
}
const sha = revision.slice(0,7);
mkdirSync(destination,{recursive:true});
for (const path of ['index.html','studio']) cpSync(path,join(destination,path),{recursive:true});

function stamp(directory) {
 for (const entry of readdirSync(directory,{withFileTypes:true})) {
  const path = join(directory,entry.name);
  if (entry.isDirectory()) { stamp(path); continue; }
  if (!/\.(?:js|html|css|webmanifest)$/.test(entry.name)) continue;
  let source = readFileSync(path,'utf8');
  source = source.replace(/(^|[^\w./-])\/studio\//g,'$1/'+repository+'/studio/');
  // Use one revision for entry points, static and dynamic imports, and worker URLs.
  source = source.replace(/(["'`])(\.\/[\w./-]+\.(?:js|css))(?:\?[^"'`\s]*)?\1/g,
   (_,quote,path)=>quote+path+'?v='+sha+quote);
  if(entry.name==='index.html') source=source.replace('__KORE_BUILD__',sha);
  writeFileSync(path,source);
 }
}
stamp(join(destination,'studio'));
const entry = join(destination,'index.html');
writeFileSync(entry,readFileSync(entry,'utf8').replace(/(^|[^\w./-])\/studio\//g,'$1/'+repository+'/studio/'));
writeFileSync(join(destination,'.nojekyll'),'');
writeFileSync(join(destination,'studio','build.json'),JSON.stringify({sha,branch,time:new Date().toISOString()}));
