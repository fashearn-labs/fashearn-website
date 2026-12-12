// Owner review only: homepage layout prototype. No production deployment.
module.exports=function({fs,path,repo,out,write}){
 const home='index.html',read=f=>fs.readFileSync(path.join(out,f),'utf8');
 let h=read(home);
 const oldMain=h.match(/<main\b[^>]*>([\s\S]*?)<\/main>/);
 const oldHeader=h.match(/<header\b[\s\S]*?<\/header>/);
 if(!oldMain||!oldHeader)throw Error('Missing homepage baseline');
 const logo=oldHeader[0].match(/<a class="brand-lockup"[\s\S]*?<\/a>/);
 if(!logo)throw Error('Missing approved brand lockup');
 const nav=[['/','Home'],['/market-intelligence.html','Market Intelligence'],['/tested-strategies.html','Tested Strategies'],['/tools.html','Free tools'],['/research.html','Research &amp; analysis'],['/software.html','Software &amp; indicators'],['/strategy-studio.html','Strategy Studio']];
 const header='<header class="fl-home-header"><div class="fl-home-header-inner">'+logo[0]+'<nav aria-label="Main">'+nav.map(([url,label])=>'<a href="'+url+'"'+(url==='/'?' aria-current="page"':'')+'>'+label+'</a>').join('')+'</nav></div></header>';
 const app='/trading-v16/assets/images/studio-main.png',gold='/assets/images/gold-2027-documentary.jpg',chart='/assets/tested-strategies/case-004/case004-independent-balance.png',atr='/assets/tested-strategies/case-007/case007-results.png';
 for(const asset of [app,chart,atr])if(!fs.existsSync(path.join(out,asset.slice(1))))throw Error('Missing existing visual '+asset);
 write(gold.slice(1),fs.readFileSync(path.join(repo,gold.slice(1))));
 const card=(href,kicker,title,desc,art,alt)=>'<article class="fl-feature-card"><a class="fl-feature-image" href="'+href+'"><img src="'+art+'" alt="'+alt+'" loading="lazy"></a><div class="fl-feature-copy"><p class="eyebrow">'+kicker+'</p><h3><a href="'+href+'">'+title+'</a></h3><p>'+desc+'</p><a class="fl-text-link" href="'+href+'">Explore the investigation <span aria-hidden="true">→</span></a></div></article>';
 const iconPaths={
 market:'<path d="M3 4v16h18M7 14l4-5 4 3 5-7" />',
 test:'<path d="M8 3h8M10 3v7l-5 8a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-8V3M8 15h8"/>',
 tools:'<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8 7h8M8 11h2m4 0h2m-8 4h2m4 0h2m-8 3h2m4 0h2"/>',
 analysis:'<path d="M4 20h16M7 16v-5m5 5V5m5 11V8"/>'};
 const route=(key,url,label,desc,cta)=>'<article class="fl-route"><svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+iconPaths[key]+'</svg><h3>'+label+'</h3><p>'+desc+'</p><a href="'+url+'" class="fl-text-link">'+cta+' <span aria-hidden="true">→</span></a></article>';
 const newMain='<main id="main-content" class="fl-home"><section class="fl-hero"><div class="fl-hero-copy"><p class="eyebrow"><span class="fl-dot"></span> INDEPENDENT TRADING RESEARCH &amp; SOFTWARE</p><h1>Research smarter.<br><span>Build your own strategy.</span></h1><p class="fl-lead">Question what you see. Capture the evidence. Test what you believe. Explore independent market research and practical tools that complement the trading platform you already use.</p><div class="fl-actions"><a class="primary" href="https://apps.microsoft.com/detail/9N9ZDQQ6VQWB">Get Strategy Studio free <span aria-hidden="true">↗</span></a><a class="outline" href="/tested-strategies.html">Explore our research <span aria-hidden="true">→</span></a></div><div class="fl-trust"><span>Free Windows app</span><span>Independent evidence</span><span>No paid AI subscription required</span></div></div><div class="fl-product"><div class="fl-product-top"><div><p class="eyebrow">OUR FLAGSHIP APPLICATION</p><h2>Strategy Studio</h2></div><span class="fl-product-status"><span class="fl-dot"></span> Available now</span></div><div class="fl-product-screen"><img src="'+app+'" alt="Strategy Studio earlier guided workflow screenshot" width="1066" height="730" fetchpriority="high"></div><p class="fl-small" style="margin:7px 0 0">Earlier guided workflow shown · see the official demonstration for the released app.</p><div class="fl-product-bottom"><div><strong>Watch it. Capture it. Understand it. Test it.</strong><p>Timestamped transcripts, original chart evidence and research packages for your AI assistant.</p></div><a class="fl-play" href="/strategy-studio.html#demo" aria-label="Watch the official Strategy Studio demonstration"><span aria-hidden="true">▶</span> Watch demo</a></div></div></section>'+
 '<section class="fl-hub" aria-labelledby="hub-title"><div class="fl-section-heading"><div><p class="eyebrow">YOUR RESEARCH WORKSPACE</p><h2 id="hub-title">Everything around your charts.</h2></div><p>Explore, investigate, measure and understand — without replacing your existing platform.</p></div><div class="fl-route-grid">'+route('market','/market-intelligence.html','Market Intelligence','Interactive market charts, financial news and economic calendar.','Open workspace')+route('test','/tested-strategies.html','Tested Strategies','Independent investigations, actual evidence and documented test results.','Browse investigations')+route('tools','/tools.html','Free trading tools','Position sizing, risk/reward, profit and loss, and drawdown recovery.','Open calculators')+route('analysis','/research.html','Research &amp; analysis','Analyse and compare supported MT5 HTML reports locally in your browser.','Analyse a report')+'</div></section>'+
 '<section class="fl-research" aria-labelledby="research-title"><div class="fl-section-heading"><div><p class="eyebrow">FASHEARN LABS ORIGINAL RESEARCH</p><h2 id="research-title">Follow the evidence.</h2></div><a class="outline" href="/tested-strategies.html">All investigations →</a></div><div class="fl-research-grid"><article class="fl-flagship"><a class="fl-feature-image" href="https://youtu.be/VnQ9rndMaX4" target="_blank" rel="noopener noreferrer"><img src="'+gold+'" width="1280" height="720" alt="Approved Gold 2027 documentary artwork featuring Heart and the previous-close discovery"></a><div class="fl-feature-copy"><p class="eyebrow">GOLD 2027 · DOCUMENTARY · 26 DECEMBER 2026</p><h3>We studied gold for six months. Here’s what we discovered.</h3><p>1,574,319 historical minute bars. 971 of 1,011 qualifying sessions revisited the previous daily close — a historical observation, not a trading win rate.</p><a class="fl-text-link" href="https://youtu.be/VnQ9rndMaX4" target="_blank" rel="noopener noreferrer">Watch the documentary · from 26 Dec ↗</a><p style="margin-top:12px"><a class="outline" href="/tested-strategies/gold-2027-research.html">Read the evidence report →</a></p></div></article><div class="fl-research-side">'+card('/tested-strategies/004-gold-h4-breakout.html','CASE 004 · HISTORICAL SIMULATION','Can a breakout withstand the evidence?','Independent H4 breakout replay, including drawdown and losing streaks.',chart,'Independent H4 breakout simulated balance chart')+card('/tested-strategies/007-gold-atr-retest.html','CASE 007 · EXPLORATORY TEST','Does volatility change the result?','ATR-based retest tests and spread sensitivity.',atr,'Independent ATR retest results comparison chart')+'</div></div></section>'+
 '<section class="fl-brand-band"><div><p class="eyebrow">OUR PHILOSOPHY</p><h2>The market evolves.<br><span>Your research should evolve with it.</span></h2><p>We study both favourable and unfavourable findings. Historical simulations are not a guarantee of future performance.</p></div><a class="outline" href="/tested-strategies.html">See our research approach →</a></section>'+
 '<section class="fl-details" aria-labelledby="more-title"><h2 id="more-title">More about our tools and approach</h2><details><summary>Strategy Studio workflow, trading tools and supported platforms</summary><div class="fl-preserved">'+oldMain[1]+'</div></details><p class="fl-small">Independent research and education, not investment advice. Fashearn Labs is not affiliated with the trading platforms named on this site.</p></section></main>';
 h=h.replace(oldHeader[0],header).replace(oldMain[0],newMain);
 h=h.replace(/<body>/,'<body class="fl-home-page">').replace('</head>','<link rel="stylesheet" href="/assets/home-polish.css"></head>');
 // Preserve the existing legal/business footer and links; provide support explicitly.
 h=h.replace(/<footer\b[^>]*>([\s\S]*?)<\/footer>/,(full,body)=>'<footer class="fl-home-footer">'+body+(!body.includes('href="/about.html"')?' · <a href="/about.html">About &amp; support</a>':'')+'</footer>');
 const css=`
body.fl-home-page{background:radial-gradient(ellipse 85% 600px at 76% 6%,#163a41 0,transparent 73%),radial-gradient(ellipse 65% 500px at 14% 20%,#102b3d 0,transparent 75%),#0b141d}
.fl-home-page>header.fl-home-header{padding:0;max-width:none;min-height:0;background:rgba(8,14,19,.9);border-bottom:1px solid #2b414e}
.fl-home-header-inner{width:min(100%,1680px);padding:18px clamp(24px,4vw,76px);margin:auto;display:flex;align-items:center;justify-content:space-between;gap:24px;flex-wrap:wrap}
.fl-home-header-inner nav{display:flex;gap:clamp(5px,1vw,14px);align-items:center;flex-wrap:wrap}
.fl-home-page .fl-home-header nav a,.fl-home-page .fl-home-header nav a[href="/strategy-studio.html"]{border:1px solid transparent;border-radius:8px;padding:8px 10px;color:#b8cad2;white-space:nowrap;font-size:13px;text-decoration:none;background:transparent}
.fl-home-page .fl-home-header nav a:hover{color:#79e4bd;background:#14292e}
.fl-home-page .fl-home-header nav a[aria-current="page"]{color:#9af4d4;background:#16352f;border-color:#518d79;font-weight:650;text-decoration:none}
main.fl-home{max-width:1680px;padding:0 clamp(24px,4vw,76px) 40px;margin:auto}
.fl-home .eyebrow{font-size:11px;letter-spacing:.14em;font-weight:750;color:#79e4bd;margin:0 0 10px}
.fl-hero{display:grid;grid-template-columns:minmax(0,.94fr) minmax(0,1.06fr);gap:clamp(30px,4vw,76px);align-items:center;padding:clamp(48px,6vw,105px) 0 clamp(38px,5vw,75px)}
.fl-hero h1{font-size:clamp(42px,4.8vw,78px);font-weight:800;line-height:1.07;letter-spacing:-.055em;margin:14px 0 20px}
.fl-hero h1 span,.fl-brand-band h2 span{color:#79e4bd;background:linear-gradient(96deg,#79e4bd 20%,#64b9ee);background-clip:text;-webkit-background-clip:text;-webkit-text-fill-color:transparent}
.fl-lead{font-size:clamp(17px,1.5vw,22px);max-width:660px;line-height:1.6;color:#c0d0d8;margin-bottom:24px}
.fl-dot{display:inline-block;width:7px;height:7px;border-radius:50%;background:#79e4bd;margin-right:6px;vertical-align:1px}
.fl-actions{display:flex;flex-wrap:wrap;gap:10px;align-items:center}
.fl-home .primary,.fl-home .outline{font-weight:700;border-radius:9px;line-height:1.35;padding:13px 17px;margin:0;text-decoration:none;display:inline-flex;align-items:center;gap:10px}
.fl-home .primary:hover{background:#a3f4d9}
.fl-home .outline{color:#e6f0f3;border-color:#49606c}
.fl-home .outline:hover{border-color:#79e4bd;color:#79e4bd}
.fl-trust{display:flex;flex-wrap:wrap;gap:7px 18px;color:#a6bac4;font-size:12px;margin-top:24px}
.fl-trust span:before{content:"✓";color:#79e4bd;margin-right:6px}
.fl-product{min-width:0;padding:clamp(14px,2vw,24px);border:1px solid #42616a;border-radius:20px;background:linear-gradient(140deg,#1b333d,#111f2a 55%);box-shadow:0 22px 70px #050d1480}
.fl-product-top,.fl-product-bottom{display:flex;justify-content:space-between;align-items:center;gap:16px}
.fl-product-top h2{font-size:clamp(21px,2vw,30px);margin:0 0 13px;letter-spacing:-.03em}
.fl-product-top .eyebrow{margin-bottom:3px}
.fl-product-status{font-size:12px;color:#b6e8d5;white-space:nowrap}
.fl-product-screen{background:#0a121a;border:1px solid #3f5665;border-radius:11px;overflow:hidden;line-height:0}
.fl-product-screen img{display:block;width:100%;height:auto;object-fit:contain}
.fl-product-bottom{padding-top:16px}
.fl-product-bottom strong{font-size:clamp(15px,1.2vw,19px);color:#f1f6f7}
.fl-product-bottom p{font-size:13px;margin:5px 0 0;max-width:460px;line-height:1.5}
.fl-play{border:1px solid #496b70;border-radius:8px;white-space:nowrap;padding:9px 12px;font-size:13px;font-weight:650;color:#79e4bd}
.fl-hub,.fl-research{padding:clamp(28px,3.5vw,54px) 0;border-top:1px solid #2c414e}
.fl-section-heading{display:flex;align-items:end;justify-content:space-between;gap:24px;margin-bottom:24px}
.fl-section-heading h2,.fl-brand-band h2{font-size:clamp(29px,3vw,46px);line-height:1.12;letter-spacing:-.04em;margin:0}
.fl-section-heading>p{max-width:360px;margin:0;line-height:1.55;font-size:15px}
.fl-route-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:16px}
.fl-route{min-width:0;border:1px solid #304753;border-radius:14px;background:linear-gradient(160deg,#162b35,#111f2a);padding:clamp(18px,2vw,27px);display:flex;flex-direction:column;align-items:flex-start}
.fl-route svg{color:#79e4bd;margin-bottom:16px}
.fl-route h3{font-size:clamp(17px,1.4vw,21px);letter-spacing:-.02em;margin:0 0 8px}
.fl-route p{font-size:14px;line-height:1.55;margin:0 0 17px}
.fl-route .fl-text-link{margin-top:auto}
.fl-text-link{font-size:14px;font-weight:650;color:#79e4bd;text-decoration:none}
.fl-text-link:hover{text-decoration:underline;text-underline-offset:3px}
.fl-research-grid{display:grid;grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);gap:18px}
.fl-flagship,.fl-feature-card{background:#14232e;border:1px solid #344b57;border-radius:15px;overflow:hidden;min-width:0}
.fl-feature-image{display:block;background:#0a141c;overflow:hidden;line-height:0}
.fl-feature-image img{width:100%;height:auto;display:block}
.fl-flagship .fl-feature-image img{aspect-ratio:16/9;object-fit:contain}
.fl-feature-copy{padding:clamp(16px,2vw,25px)}
.fl-feature-copy .eyebrow{font-size:10px;letter-spacing:.10em;margin:0 0 6px}
.fl-feature-copy h3{font-size:clamp(19px,2vw,29px);line-height:1.25;letter-spacing:-.025em;margin:0 0 10px;color:#f0f5f6}
.fl-feature-copy h3 a{color:inherit}
.fl-feature-copy p:not(.eyebrow){font-size:15px;line-height:1.55;margin:0 0 13px}
.fl-research-side{display:grid;grid-template-rows:1fr 1fr;gap:16px}
.fl-feature-card{display:grid;grid-template-columns:minmax(0,.95fr) minmax(0,1fr);align-items:center}
.fl-feature-card .fl-feature-image{height:100%;display:flex;align-items:center}
.fl-feature-card .fl-feature-image img{object-fit:contain;height:auto}
.fl-feature-card h3{font-size:clamp(18px,1.5vw,24px)}
.fl-feature-card .fl-feature-copy p:not(.eyebrow){font-size:13px}
.fl-brand-band{display:flex;align-items:center;justify-content:space-between;gap:30px;padding:clamp(24px,4vw,60px);margin:25px 0;background:linear-gradient(100deg,#17343d,#14232e 65%,#1c292a);border:1px solid #3d595e;border-radius:17px}
.fl-brand-band p:not(.eyebrow){margin:14px 0 0;max-width:720px}
.fl-details{padding:30px 0}
.fl-details h2{font-size:22px;margin-bottom:14px}
.fl-details details{background:#12232e;border:1px solid #344b57;border-radius:10px;padding:14px 18px}
.fl-details summary{cursor:pointer;color:#d5e2e8;font-weight:650}
.fl-preserved{margin-top:20px;max-width:100%}
.fl-preserved .hero{padding:22px 0}
.fl-small{font-size:13px;color:#aabdc7;margin-top:18px}
.fl-home-page .fl-home-footer{max-width:1680px;padding:24px clamp(24px,4vw,76px)}
.fl-home a:focus-visible,.fl-home summary:focus-visible,.fl-home-header a:focus-visible{outline:2px solid #79e4bd;outline-offset:4px}
@media(max-width:1100px){.fl-home-header-inner{gap:12px}.fl-home-header-inner nav{gap:3px}.fl-home-page .fl-home-header nav a{padding:7px 8px}.fl-hero{gap:28px}.fl-route-grid{grid-template-columns:repeat(2,minmax(0,1fr))}.fl-feature-card{grid-template-columns:1fr}.fl-feature-card .fl-feature-image img{max-height:180px;object-fit:contain}.fl-research-side{grid-template-rows:auto}.fl-product-bottom{flex-wrap:wrap}}
@media(max-width:760px){.fl-home-header-inner{padding:14px 20px}.fl-home-header-inner nav{width:100%;gap:3px 5px}.fl-home-page .fl-home-header nav a{white-space:normal;font-size:12px;padding:6px 7px}.fl-home{padding-inline:20px!important}.fl-hero,.fl-research-grid{grid-template-columns:1fr}.fl-hero{padding:38px 0 30px;gap:25px}.fl-hero h1{font-size:clamp(38px,8.3vw,58px)}.fl-section-heading,.fl-brand-band{align-items:flex-start;flex-direction:column;gap:14px}.fl-feature-card{grid-template-columns:minmax(0,.9fr) minmax(0,1.1fr)}.fl-route-grid{gap:10px}.fl-route{padding:16px}.fl-feature-copy{padding:16px}.fl-brand-band{padding:24px}.fl-product-screen img{width:100%;height:auto}}
@media(max-width:420px){.fl-route-grid,.fl-feature-card{grid-template-columns:1fr}.fl-product-top{flex-wrap:wrap;gap:3px}.fl-actions a{width:100%;justify-content:center}.fl-trust{gap:4px 10px}.fl-hero h1{font-size:39px}.fl-feature-card .fl-feature-image img{max-height:none}.fl-home .fl-preserved .tiles{grid-template-columns:1fr}.fl-home-header-inner nav{gap:2px}}
@media(forced-colors:active){.fl-hero h1 span,.fl-brand-band h2 span{background:none;-webkit-text-fill-color:CanvasText;color:CanvasText}}`;
 write('assets/home-polish.css',css);
 write(home,h);
};
