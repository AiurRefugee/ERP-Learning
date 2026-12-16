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
assert.equal((c.match(/<learning-note\b/g)||[]).length,2);
console.log('21 committed static chapters, local scripts and MRP component verified');
