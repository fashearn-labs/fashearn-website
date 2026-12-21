// Publication wording and disclosures only. Does not enable hosted data or deploy.
// Run after the existing isolated local review builder. Writes only work/.
'use strict';
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto');
const repo=path.resolve(__dirname,'..'),release=path.join(repo,'dist-release'),review=path.join(repo,'work','gold-live-private-review'),candidate=path.join(repo,'work','gold-live-publication-candidate');
const hash=x=>crypto.createHash('sha256').update(x).digest('hex');
function inventory(dir,base=dir){const entries={};for(const e of fs.readdirSync(dir,{withFileTypes:true})){
 const p=path.join(dir,e.name),r=path.relative(base,p);
 if(e.isSymbolicLink())throw Error('Symlink: '+r);
 if(e.isDirectory())Object.assign(entries,inventory(p,base));else if(e.isFile())entries[r]=hash(fs.readFileSync(p));
 }return entries;}
function once(s,needle,replacement,label){if(s.split(needle).length!==2)throw Error('Expected exactly one '+label);return s.replace(needle,()=>replacement);}
const privacyLink='<a href="https://biquote.io/privacy.html" target="_blank" rel="noopener noreferrer">Biquote privacy policy</a>';
const termsLink='<a href="https://biquote.io/terms.html" target="_blank" rel="noopener noreferrer">Biquote terms</a>';
if(!fs.existsSync(path.join(review,'gold-live.html')))throw Error('Build the isolated review first.');
if(fs.existsSync(path.join(release,'gold-live.html'))||fs.existsSync(candidate))throw Error('Production route present or candidate already exists; preserve the existing folders.');
const beforeRelease=inventory(release),beforeReview=inventory(review);
fs.cpSync(review,candidate,{recursive:true,errorOnExist:true,force:false});
const read=f=>fs.readFileSync(path.join(candidate,f),'utf8'),write=(f,s)=>fs.writeFileSync(path.join(candidate,f),s);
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
// Keep the local-only gate and noindex in the candidate; releasing them requires a separate approved change.
if(!page.includes('if(!localReview||busy||document.hidden)return;')||!page.includes('LOCAL REVIEW ONLY')||!page.includes('noindex,nofollow'))throw Error('Candidate gate lost');
const market=read('market-intelligence.html');
const footer=market.match(/<footer\b[\s\S]*?<\/footer>/)?.[0];
if(!footer)throw Error('Shared site footer missing');
page=page.replace(/<footer\b[\s\S]*?<\/footer>/,()=>footer.replace('</footer>',' · <a href="https://biquote.io/terms.html" target="_blank" rel="noopener noreferrer">Market data terms</a> · Research only; no order execution.</footer>'));
write('gold-live.html',page);

const privacyNotice='<section class="legal-copy" aria-label="Gold Live data provider"><h2>Gold Live market data</h2><p>Gold Live does not request market data on page load. Selecting Connect sends read-only requests directly from your browser to Biquote for the displayed XAU/USD and indicative dollar index candles. Automatic checks run while the tab is visible; use Pause auto refresh to stop them. Our chart code does not send enquiry details, credentials or trading account information, and does not use persistent browser storage for market data. Biquote receives ordinary request information, including IP address, endpoint and requested symbols, time, response status and user agent, to operate and secure its service and apply rate limits. See the '+privacyLink+' and '+termsLink+'.</p><p>Fashearn Labs does not provide a public market-data API, raw-data download or order execution through Gold Live.</p></section>';
let privacy=read('privacy/index.html');
const previous=privacy.match(/<section class="legal-copy" aria-label="Gold Live private review">[\s\S]*?<\/section>/)?.[0];
if(!previous)throw Error('Prior privacy review notice missing');
write('privacy/index.html',once(privacy,previous,privacyNotice,'Gold Live privacy notice'));

let cookies=read('cookies/index.html');
write('cookies/index.html',once(cookies,'</main>','<section class="legal-copy"><h2>Optional Gold Live market data</h2><p>Market-data requests begin only when you choose Connect in Gold Live. The Gold Live chart uses in-memory data, not persistent browser storage or advertising cookies. Requests are handled directly by Biquote; see the '+privacyLink+'. Pause automatic refresh at any time.</p></section></main>','cookies main'));

let terms=read('terms/index.html');
write('terms/index.html',once(terms,'</main>','<section class="legal-copy"><h2>Gold Live research workspace</h2><p>Gold Live presents indicative third-party market data from Biquote and independent descriptive calculations for education and research. Data may be incomplete, delayed, interrupted, inaccurate or different from executable prices. Biquote’s own terms and any applicable upstream provider terms apply. DXY is an indicative broker index quote, not the official ICE index. Daily candles use UTC calendar boundaries rather than a verified broker trading-session close. Observed breaches, touches, ranges and historical frequencies are not trade signals, guaranteed outcomes or personalised recommendations. We do not execute orders, provide raw feed downloads or offer market data for further redistribution. See '+termsLink+'. Nothing limits your statutory rights or liability where the law does not permit it.</p></section></main>','terms main'));

// Local candidate only. Keep existing noindex markings and never alter release or local-review output.
const map=read('sitemap.xml');
write('sitemap.xml',once(map,'</urlset>','  <url><loc>https://fashearn.io/gold-live.html</loc></url>\n</urlset>','sitemap end'));
const files=Object.keys(beforeRelease);
if(JSON.stringify(beforeRelease)!==JSON.stringify(inventory(release))||JSON.stringify(beforeReview)!==JSON.stringify(inventory(review)))throw Error('Existing review or release changed');
console.log('GOLD LIVE PUBLICATION CANDIDATE READY: '+files.length+' release files unchanged; local-only connection and noindex retained.');
