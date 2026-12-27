'use strict';
const fs=require('fs'),path=require('path'),assert=require('assert');
const root=path.resolve(__dirname,'../dist-release');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
const studies=require('../research/gold/studies.json');
const library=read('tested-strategies.html'),map=read('sitemap.xml');
assert(!/video (pending|not yet published)/i.test(library));
assert.strictEqual((library.match(/class="gl-study"/g)||[]).length,studies.length);
for(const s of studies){
 const file='tested-strategies/'+s.slug+'.html',page=read(file);
 assert(library.includes('/tested-strategies/'+s.slug+'"'));
 assert.strictEqual(map.split('/tested-strategies/'+s.slug+'</loc>').length,2);
 assert.strictEqual((page.match(/<h1>/g)||[]).length,1);
 assert(!/noindex|private review/i.test(page));
 assert(page.includes('href="/gold-live"'));
 assert(s.rows.every(row=>row.length===s.columns.length));
 assert(!s.video||(s.video!==s.source&&page.includes('youtu.be/'+s.video)&&library.includes('youtu.be/'+s.video)));
 if(s.schedule) for(const html of [page,library]){
  assert(html.includes(s.schedule));
  if(s.video) assert(html.includes('youtu.be/'+s.video+'">View on YouTube'));
 }
 for(const [,url] of page.matchAll(/(?:href|src)="(\/[^"#?]*)"/g)){
  const f=path.join(root,url);
  assert(fs.existsSync(f)||fs.existsSync(f+'.html'),url);
 }
}
console.log('Checked',studies.length,'reports and library entries');
