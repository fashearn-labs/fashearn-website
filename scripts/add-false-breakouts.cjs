// Integrate the owner's approved V2 report without rewriting its research evidence.
module.exports=function({fs,path,repo,out,write,researchPage,escape}){
 const file='tested-strategies/gold-false-breakouts.html',img='assets/tested-strategies/false-breakouts/documentary.jpg',css='assets/false-breakouts.css';
 const raw=fs.readFileSync(path.join(repo,'assets/images/false-breakout-report-v2.html'),'utf8');
 const read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const title='The Hidden Price of Breakout Confirmation',description='Independent historical gold research: 501 crossings, confirmation distance and subsequent price movement. No proven trading edge.';
 const original=raw.match(/<article class="research-case g27">[\s\S]*?<\/article>/);
 const styles=raw.match(/<style>([\s\S]*?)<\/style>/);
 if(!original||!styles)throw Error('Approved V2 structure missing');
 const replace=(s,a,b)=>{if(!s.includes(a))throw Error('Approved report marker missing: '+a);return s.replace(a,b)};
 let body=original[0].replaceAll('href="https://fashearn.io/','href="/');
 body=replace(body,'href="/market-intelligence"','href="/market-intelligence.html"');
 body=replace(body,'href="/tested-strategies/gold-2027-research"','href="/tested-strategies/gold-2027-research.html"');
 body=replace(body,'Historical research complete · video in preparation','Historical research complete · documentary scheduled');
 body=replace(body,'<div class="hero-stat">','<div class="fb-hero-media"><figure class="fb-art"><a href="https://youtu.be/gueGNvkTZD4" target="_blank" rel="noopener noreferrer"><img src="/'+img+'" width="1280" height="720" alt="Approved False Breakouts documentary artwork"></a><figcaption>Official documentary artwork · scheduled 29 December 2026, 15:00 GMT</figcaption></figure><div class="hero-stat">');
 body=replace(body,'not a trading win rate</small></div></section>','not a trading win rate</small></div></div></section>');
 body=replace(body,'Our Heart-led video explanation is planned after this report is approved. No video has been published for this investigation yet.','Our Heart-led documentary is scheduled for 29 December 2026 at 15:00 GMT. <a href="https://youtu.be/gueGNvkTZD4" target="_blank" rel="noopener noreferrer">Watch on YouTube when released ↗</a>.');
 body=replace(body,'in this preview.','in this report.');
 // Keep approved preview styling on this route only; shared header/footer applied by final overlay.
 write(css,styles[1]+'\n.fb-hero-media{min-width:0;display:grid;gap:12px}.fb-art{margin:0;min-width:0}.fb-art img{display:block;width:100%;height:auto;border:1px solid var(--line);border-radius:12px}.fb-art figcaption{padding:8px 0 0}.research-case.g27 .grid>*,.research-case.g27 .chartscroll{min-width:0}.research-case.g27 .chartscroll{max-width:100%;overflow-x:auto}.research-case.g27 .tablewrap{max-width:100%;overflow-x:auto}.research-case.g27 .grid{gap:12px}@media(max-width:720px){.research-case.g27 .grid:not(.metrics){grid-template-columns:1fr}.research-case.g27 .barrow{grid-template-columns:minmax(70px,108px) minmax(20px,1fr) 55px}}');
 write(img,fs.readFileSync(path.join(repo,'assets/images/false-breakout-documentary.jpg')));
 researchPage(file,title,description,body);
 write(file,read(file).replace('</head>','<link rel="stylesheet" href="/'+css+'"></head>'));
 const card='<div class="rc-panel rc-library-card"><div class="rc-meta"><span class="rc-step">GOLD · BREAKOUT RESEARCH</span><span class="rc-status">Historical research complete</span></div><h3><a href="/'+file+'">'+title+'</a></h3><div class="rc-library-previews"><figure class="rc-library-thumb"><a href="/'+file+'"><img src="/'+img+'" width="1280" height="720" alt="Approved False Breakouts documentary artwork" loading="lazy"></a><figcaption><strong>Our investigation · Fashearn Labs</strong><br>Full evidence report</figcaption></figure></div><p>501 initial crossings. 49.3% finished on the opposite side of the daily level at the defined 24-H1-bar endpoint. Closing confirmation changed measured frequency and distance, but no reliable trading advantage was established.</p><div class="rc-actions"><a class="primary" href="/'+file+'">Read the investigation →</a><a class="outline" href="https://youtu.be/gueGNvkTZD4" target="_blank" rel="noopener noreferrer">Documentary · 29 Dec ↗</a><a class="outline" href="https://www.youtube.com/watch?v=eNDa1rDtdLg" target="_blank" rel="noopener noreferrer">Original ST Finance video ↗</a></div></div>';
 const lib='tested-strategies.html',marker='<h2>Research library</h2>';
 const library=read(lib);
 if(library.includes(file))throw Error('Duplicate report');
 write(lib,replace(library,marker,marker+card));
 const map=read('sitemap.xml');
 if(map.includes(file))throw Error('Duplicate sitemap entry');
 write('sitemap.xml',replace(map,'</urlset>','  <url><loc>https://fashearn.io/'+file+'</loc><lastmod>2026-12-13</lastmod></url>\n</urlset>'));
};
