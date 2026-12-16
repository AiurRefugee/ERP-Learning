// Dependency-free checks for committed static site (Node built-ins only).
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const root=path.join(__dirname,'../docs');
const chapters=fs.readdirSync(root).filter(x=>/^chapter-\d+\.html$/.test(x));
assert.equal(chapters.length,21);
assert.ok(fs.existsSync(path.join(root,'index.html')));
for(const name of [...chapters,'index.html']){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 assert.ok(/<article[ >]/.test(html),name);
 for(const m of html.matchAll(/<script\b[^>]*\bsrc=["']([^"']+)["']/gi)){
  assert.ok(!/^(https?:|\/\/)/i.test(m[1]),name+': external script');
  assert.ok(fs.existsSync(path.join(root,m[1])),name+': missing script '+m[1]);
 }
 for(const m of html.matchAll(/<(?:img|link)\b[^>]*\b(?:src|href)=["']([^"']+)["']/gi)){
  if(/^(https?:|\/\/)/i.test(m[1])) throw Error(name+': remote asset '+m[1]);
 }
}
const c=fs.readFileSync(path.join(root,'chapter-02.html'),'utf8');
assert.ok(c.includes('<mrp-demo'));
assert.ok(c.includes('src="mrp.js"'));
for(const anchor of ['s-2-2-2','s-2-2-3','h-19']){
  assert.ok(c.includes('id="'+anchor+'"'));
  assert.ok(c.includes('<learning-note data-anchor="'+anchor+'"'));
}
assert.ok(c.includes('ERP is Dead—Long Live ERP II</span><learning-note data-anchor="h-19"'));
console.log('21 committed static chapters, local scripts and MRP component verified');

const manifest=JSON.parse(fs.readFileSync(path.join(root,'manifest.webmanifest'),'utf8'));
assert.equal(manifest.display,'standalone');
assert.equal(manifest.scope,'./');
assert.ok(fs.existsSync(path.join(root,manifest.start_url)));
for(const n of [180,192,512]){
 const icon=fs.readFileSync(path.join(root,'icons','icon-'+n+'.png'));
 assert.equal(icon.subarray(0,8).toString('hex'),'89504e470d0a1a0a');
 assert.equal(icon.readUInt32BE(16),n);
 assert.equal(icon.readUInt32BE(20),n);
 if(n!==180)assert.ok(manifest.icons.some(i=>i.src==='icons/icon-'+n+'.png'&&i.sizes===n+'x'+n));
}
for(const name of [...chapters,'index.html']){
 const html=fs.readFileSync(path.join(root,name),'utf8');
 assert.ok(html.includes('rel="manifest" href="manifest.webmanifest"'),name+': missing manifest');
 assert.ok(html.includes('rel="apple-touch-icon" sizes="180x180" href="icons/icon-180.png"'),name+': missing touch icon');
}
console.log('PWA manifest and icons verified for all 22 pages');

