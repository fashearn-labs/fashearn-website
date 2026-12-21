// Final Gold Live production overlay. Only generated release HTML and sitemap are changed.
// No network calls, data files, collectors, APIs, deployment credentials or private services.
'use strict';
module.exports=({fs,path,repo,out,write})=>{
const read=f=>fs.readFileSync(path.join(out,f),'utf8');
function walk(dir){const files=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,e.name);
 if(e.isSymbolicLink())throw Error('Unexpected release symlink: '+p);
 if(e.isDirectory())files.push(...walk(p));else if(e.isFile())files.push(path.relative(out,p).split(path.sep).join('/'));
 }return files;}
function replaceOnce(s,needle,replacement,label){if(s.split(needle).length!==2)throw Error('Expected exactly one '+label);return s.replace(needle,()=>replacement);}
const once=replaceOnce;
{
const page='gold-live.html',route='/'+page;
const files=walk(out).filter(f=>f.endsWith('.html')&&f!==page);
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
 write(f,h);count++;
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
console.log('GOLD LIVE PRODUCTION OVERLAY: '+count+' existing navigation pages');
}
{
const privacyLink='<a href="https://biquote.io/privacy.html" target="_blank" rel="noopener noreferrer">Biquote privacy policy</a>';
const termsLink='<a href="https://biquote.io/terms.html" target="_blank" rel="noopener noreferrer">Biquote terms</a>';
let page=read('gold-live.html');
const changes=[
 ['<title>Gold Live — private website review | Fashearn Labs</title>','<title>Gold Live — XAU/USD Chart &amp; Gold Research | Fashearn Labs</title><meta name="description" content="Explore indicative completed gold price candles, previous-close research, Asian range breaches and daily volatility in our independent research dashboard."><link rel="canonical" href="https://fashearn.io/gold-live.html"><meta property="og:title" content="Gold Live — Gold Research | Fashearn Labs"><meta property="og:description" content="Independent research around gold price structure, previous-close revisits and session ranges."><meta property="og:url" content="https://fashearn.io/gold-live.html">','page metadata'],
 ['<b>PRIVATE WEBSITE REVIEW · NOT PUBLISHED</b><span>Connect directly to Biquote. Auto refresh pauses when the tab is hidden.</span>','<b>INDICATIVE MARKET DATA · RESEARCH ONLY</b><span>Gold and dollar data by <a href="https://biquote.io/" target="_blank" rel="noopener noreferrer">Biquote</a> · auto refresh pauses when this tab is hidden.</span>','source banner'],
 ['Market data by Biquote · indicative · not tradable','Market data by <a href="https://biquote.io/" target="_blank" rel="noopener noreferrer">Biquote</a> · indicative · not executable prices','chart credit'],
 ["'PRIVATE TEST · M5 AS OF '","'COMPLETED M5 AS OF '",'chart freshness'],
 ["'Private connection passed. Only completed bars are used. '","'Connection checked. Only completed bars are used. '",'refresh status'],
 ['Private research rules require independent public-source validation.','Not available until the research rules are independently validated for this data source.','unvalidated indicator wording'],
 ['Public release is not yet approved. Connecting sends a direct request to Biquote; the provider receives ordinary network request metadata. <a href="https://biquote.io/terms.html">Provider terms</a>.','The free feed can be delayed, interrupted, inaccurate or unavailable. Biquote reported source labels ScoreCM.com (gold) and Broker 1 (dollar) in December 2026; sources can change. Prices are not guaranteed or presented as exchange-licensed, and the dollar quote is not the official ICE index. No endorsement by a data provider is implied. Connecting sends direct requests to Biquote, which receives network request metadata. '+termsLink+' · '+privacyLink+'.','data disclosure'],
 ['Proposed provider terms','Market data provider terms','footer terms']
];
for(const [a,b,label] of changes)page=once(page,a,b,label);
// Enable only the public Fashearn HTTPS origins, preserving the local review and direct-connection design.
if(!page.includes('if(!localReview||busy||document.hidden)return;')||!page.includes('LOCAL REVIEW ONLY')||!page.includes('noindex,nofollow'))throw Error('Candidate gate lost');
const market=read('market-intelligence.html');
const footer=market.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
if(!footer)throw Error('Shared site footer missing');
page=page.replace(/<footer\b[\s\S]*?<\/footer>/,()=>footer.replace('</footer>',' · <a href="https://biquote.io/terms.html" target="_blank" rel="noopener noreferrer">Market data terms</a> · Research only; no order execution.</footer>'));
page=once(page,"const localReview=location.protocol==='file:'||['127.0.0.1','localhost','[::1]'].includes(location.hostname);","const localReview=location.protocol==='file:'||['127.0.0.1','localhost','[::1]'].includes(location.hostname)||['https://fashearn.io','https://www.fashearn.io'].includes(location.origin);",'connection origin allowlist');
page=once(page,"'This review cannot connect when hosted. Use the local review only.','LOCAL REVIEW ONLY','Disabled'","'Connect on fashearn.io or a local review.','CONNECTION NOT AVAILABLE','Disabled'",'disabled connection status');
page=once(page,'<meta name="robots" content="noindex,nofollow">','','Gold Live review noindex');
if(page.includes('LOCAL REVIEW ONLY')||page.includes('PRIVATE WEBSITE REVIEW')||page.includes('PRIVATE TEST'))throw Error('Review wording remained');
write('gold-live.html',page);

const privacyNotice='<section class="legal-copy" aria-label="Gold Live data provider"><h2>Gold Live market data</h2><p>Gold Live does not request market data on page load. Selecting Connect sends read-only requests directly from your browser to Biquote for the displayed XAU/USD and indicative dollar index candles. Automatic checks run while the tab is visible; use Pause auto refresh to stop them. Our chart code does not send enquiry details, credentials or trading account information, and does not use persistent browser storage for market data. Biquote receives ordinary request information, including IP address, endpoint and requested symbols, time, response status and user agent, to operate and secure its service and apply rate limits. See the '+privacyLink+' and '+termsLink+'.</p><p>Fashearn Labs does not provide a public market-data API, raw-data download or order execution through Gold Live.</p></section>';
let privacy=read('privacy/index.html');
write('privacy/index.html',once(privacy,'</main>',privacyNotice+'</main>','Gold Live privacy notice'));

let cookies=read('cookies/index.html');
write('cookies/index.html',once(cookies,'</main>','<section class="legal-copy"><h2>Optional Gold Live market data</h2><p>Market-data requests begin only when you choose Connect in Gold Live. The Gold Live chart uses in-memory data, not persistent browser storage or advertising cookies. Requests are handled directly by Biquote; see the '+privacyLink+'. Pause automatic refresh at any time.</p></section></main>','cookies main'));

let terms=read('terms/index.html');
write('terms/index.html',once(terms,'</main>','<section class="legal-copy"><h2>Gold Live research workspace</h2><p>Gold Live presents indicative third-party market data from Biquote and independent descriptive calculations for education and research. Data may be incomplete, delayed, interrupted, inaccurate or different from executable prices. Biquote’s own terms and any applicable upstream provider terms apply. DXY is an indicative broker index quote, not the official ICE index. Daily candles use UTC calendar boundaries rather than a verified broker trading-session close. Observed breaches, touches, ranges and historical frequencies are not trade signals, guaranteed outcomes or personalised recommendations. We do not execute orders, provide raw feed downloads or offer market data for further redistribution. See '+termsLink+'. Nothing limits your statutory rights or liability where the law does not permit it.</p></section></main>','terms main'));

const map=read('sitemap.xml');
write('sitemap.xml',once(map,'</urlset>','  <url><loc>https://fashearn.io/gold-live.html</loc></url>\n</urlset>','sitemap end'));
}
};
