const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm');
const read=name=>fs.readFileSync(__dirname+'/../docs/'+name,'utf8');
const [terms,cases,links]=vm.runInNewContext(read('study-data.js')+';[studyTerms,studyCases,studyLinks]');
assert.equal(cases.length,21);
assert.equal(links.length,21);
for(const c of cases){assert.equal(c.length,5);assert.notEqual(c[1],c[2])}
for(const n of links.flat(2))assert(n>0&&n<=21);
for(const t of terms)assert(read('chapter-21.html').includes('id="h-'+t[4]+'"'));
const data=JSON.parse(require('node:zlib').gunzipSync(Buffer.from(read('local-index.js').split('"')[1],'base64')));
assert.equal(data.length,21);
for(const page of data)assert(page.includes('<h1'));
console.log(cases.length,'chapter cases, quiz keys, links, glossary anchors and file search data verified');
