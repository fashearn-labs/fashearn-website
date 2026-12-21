// Local review overlay. Does not invoke deployment, write dist-release, or contact providers.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const repo=path.resolve(__dirname,'..'),baseline=path.join(repo,'dist-release'),work=path.join(repo,'work'),out=path.join(work,'gold-live-private-review');
const page='gold-live.html',route='/'+page;
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
function inventory(dir,base=dir){const files={};for(const entry of fs.readdirSync(dir,{withFileTypes:true})){
 const absolute=path.join(dir,entry.name),rel=path.relative(base,absolute).split(path.sep).join('/');
 if(entry.isSymbolicLink())throw Error('Unexpected symbolic link: '+rel);
 if(entry.isDirectory())Object.assign(files,inventory(absolute,base));else if(entry.isFile())files[rel]=hash(fs.readFileSync(absolute));
 }return files;}
function replaceOnce(text,needle,replacement,label){if(text.split(needle).length!==2)throw Error('Expected exactly one '+label);return text.replace(needle,()=>replacement);}
if(!fs.existsSync(path.join(baseline,'market-intelligence.html')))throw Error('Run the existing website build first.');
if(fs.existsSync(path.join(baseline,page)))throw Error('Gold Live unexpectedly exists in release output.');
const before=inventory(baseline);
if(fs.existsSync(work)&&fs.lstatSync(work).isSymbolicLink())throw Error('Work folder is a symlink');
if(fs.existsSync(out)){if(fs.lstatSync(out).isSymbolicLink())throw Error('Review folder is a symlink');throw Error('Review folder already exists; preserve it and move it aside before another local review.');}
fs.mkdirSync(work,{recursive:true});fs.cpSync(baseline,out,{recursive:true,errorOnExist:true,force:false});
const read=f=>fs.readFileSync(path.join(out,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(out,f),s);
const files=Object.keys(before).filter(f=>f.endsWith('.html'));
const navPattern=/<nav aria-label="Main">[\s\S]*?<\/nav>/;
const navLink='<a href="'+route+'">Gold Live</a>';
let count=0;
for(const f of files){
 let h=read(f);const match=h.match(navPattern);
 if(!match||!match[0].includes('/market-intelligence.html'))continue;
 const nav=match[0];
 if(nav.includes(route))throw Error('Unexpected existing Gold Live link in '+f);
 const newer=nav.replace(/(<a href="\/market-intelligence\.html"[^>]*>Market Intelligence<\/a>)/,(_all,link)=>link+navLink);
 if(newer===nav)throw Error('Navigation anchor missing: '+f);
 h=replaceOnce(h,nav,newer,'shared navigation in '+f);
 // Mark shared review pages noindex; do not modify existing production metadata.
 h=h.replace('</head>','<meta name="robots" content="noindex,nofollow"></head>');write(f,h);count++;
}
if(count<7)throw Error('Expected at least seven shared website pages; found '+count);
const marketFile='market-intelligence.html',market=read(marketFile),header=market.match(/<header\b[\s\S]*?<\/header>/)?.[0];
if(!header||!header.includes(navLink))throw Error('Shared Market Intelligence header not found');
let reviewHeader=header.replace(/ aria-current="(?:page|location)"/g,'').replace(navLink,'<a href="'+route+'" aria-current="page">Gold Live</a>');
let gold=fs.readFileSync(path.join(repo,'gold-live-review/gold-live.html'),'utf8');
gold=gold.replace(/<header\b[\s\S]*?<\/header>/,()=>reviewHeader);
gold=gold.replace('</head>','<link rel="stylesheet" href="/assets/shared-polish.css"><style>body.fl-gold-live>main{max-width:1600px}</style></head>');
if(!gold.includes('LOCAL REVIEW ONLY')||!gold.includes('noindex,nofollow'))throw Error('Private review guards missing');
write(page,gold);
// Make the feature discoverable from the existing Market Intelligence workspace, without replacing its chart.
let m=read(marketFile);const top=m.match(/<div class="top">[\s\S]*?<\/div><\/div>/);
if(!top)throw Error('Market Intelligence top section missing');
const newTop=top[0].slice(0,-6)+'<a href="'+route+'" style="border:1px solid #518d79;border-radius:8px;padding:9px 12px;color:#9af4d4;background:#16352f;font-weight:650">Open Gold Live →</a></div>';
write(marketFile,replaceOnce(m,top[0],newTop,'market intelligence intro'));
const privacy=read('privacy/index.html');write('privacy/index.html',replaceOnce(privacy,'</main>','<section class="legal-copy" aria-label="Gold Live private review"><h2>Gold Live private review</h2><p>Gold Live connects directly to Biquote only after you choose Connect. Biquote receives ordinary network request metadata, such as IP address, request time, endpoint and browser user agent. This private review does not send form inputs, connect to a trading account or expose the Fashearn Labs private database. Automatic checks pause while the tab is hidden. See <a href="https://biquote.io/terms.html">Biquote terms</a>.</p></section></main>','privacy main'));
const headerFile=path.join(out,'_headers');const existing=fs.existsSync(headerFile)?fs.readFileSync(headerFile,'utf8'):'';
fs.writeFileSync(headerFile,existing+'\n/*\n  X-Robots-Tag: noindex, nofollow\n');
const after=inventory(baseline);
if(JSON.stringify(before)!==JSON.stringify(after))throw Error('Release output changed during local overlay');
console.log('GOLD LIVE REVIEW READY: '+count+' navigation pages; baseline '+Object.keys(before).length+' files unchanged; review '+path.relative(repo,out));
