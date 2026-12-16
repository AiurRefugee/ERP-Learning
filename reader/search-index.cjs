// Optional refresh for file:// copies. The hosted site reads live chapters.
const fs=require('node:fs'),zlib=require('node:zlib');
const pages=Array.from({length:21},(_,i)=>fs.readFileSync(__dirname+'/../docs/chapter-'+String(i+1).padStart(2,'0')+'.html','utf8').match(/<article[^>]*>([\s\S]*?)<\/article>/)[1]);
fs.writeFileSync(__dirname+'/../docs/local-index.js','window.localBook="'+zlib.gzipSync(JSON.stringify(pages)).toString('base64')+'";\n');
