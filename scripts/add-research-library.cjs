'use strict';
module.exports=({fs,path,repo,out,write,researchPage,escape:e})=>{
 const root=path.join(repo,'research/gold'),read=f=>fs.readFileSync(path.join(out,f),'utf8');
 const studies=JSON.parse(fs.readFileSync(path.join(root,'studies.json'),'utf8'));
 const lib='tested-strategies.html',css='assets/gold-library.css';
 const withCss=s=>s.replace('</head>','<link rel="stylesheet" href="/'+css+'"></head>');
 const video=(id,title)=> {
  if(!/^[a-zA-Z0-9_-]{11}$/.test(id))throw Error('Invalid video ID');
  return '<a class="outline" target="_blank" rel="noopener noreferrer" href="https://youtu.be/'+id+'">'+title+' ↗</a>';
 };
 let map=read('sitemap.xml'),html=read(lib);
 const cards=studies.map((s,i)=>{
  const file='tested-strategies/'+s.slug+'.html',art='assets/tested-strategies/'+s.id+'.webp';
  if(!/^[a-z0-9-]+$/.test(s.slug)||!/^[a-z]+$/.test(s.id)||map.includes('/'+file+'<')||fs.existsSync(path.join(out,file))||fs.existsSync(path.join(out,art)))throw Error('Invalid or duplicate study '+s.id);
  write(art,fs.readFileSync(path.join(root,s.id+'.webp')));
  const pic='<img src="/'+art+'" alt="" width="960" height="540" '+(i?'loading="lazy"':'fetchpriority="high"')+'>';
  const label='<div class="gl-label">'+e(s.category)+'</div>';
  const watch=s.video?video(s.video,s.schedule?'View on YouTube':'Watch our documentary'):'';
  const release=s.schedule?'<p class="rc-small">'+e(s.schedule)+'</p>':'';
  const table='<div class="rc-table"><table><caption>'+e(s.caption)+'</caption><thead><tr>'+s.columns.map(x=>'<th scope="col">'+e(x)+'</th>').join('')+'</tr></thead><tbody>'+s.rows.map(([name,...r])=>'<tr><th scope="row">'+e(name)+'</th>'+r.map(x=>'<td>'+e(x)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
  const next=studies[(i+1)%studies.length];
  const body='<article class="research-case gl-report"><a href="/tested-strategies">← All investigations</a><section class="gl-lead"><div>'+label+'<h1>'+e(s.title)+'</h1><p>'+e(s.summary)+'</p>'+release+'<div class="rc-actions">'+watch+(s.source?video(s.source,'Original tutorial'):'')+'</div></div>'+pic+'</section>'+
    '<h2>What we found</h2><p>'+e(s.finding)+'</p>'+table+'<h2>'+e(s.question)+'</h2><p>'+e(s.answer)+'</p><h2>How we tested it</h2><p>'+e(s.method)+'</p><aside class="rc-callout"><h3>Limits of the evidence</h3><p>'+e(s.limits)+'</p><p class="rc-small">Independent historical research. No affiliation or endorsement. Past results cannot predict future returns.</p></aside><div class="rc-actions"><a class="primary" href="/gold-live">Explore Gold Live</a><a class="outline" href="/tested-strategies/'+next.slug+'">Next study · '+e(next.category.split(' · ')[0])+' →</a></div></article>';
  researchPage(file,s.category+' — '+s.title,s.summary,body);
  write(file,withCss(read(file).replace('</head>','<link rel="stylesheet" href="/assets/tested-strategies.css"></head>')));
  map=map.replace('</urlset>','  <url><loc>https://fashearn.io/'+file+'</loc><lastmod>'+(s.updated||'2026-12-27')+'</lastmod></url>\n</urlset>');
  return '<article class="gl-study">'+pic+'<div>'+label+'<h3><a href="/'+file+'">'+e(s.title)+'</a></h3><p>'+e(s.summary)+'</p>'+release+'<div class="rc-actions"><a class="primary" href="/'+file+'">Read the study →</a>'+watch+'</div></div></article>';
 });
 const mark='<h2>Research library</h2>';
 if(html.split(mark).length!==2)throw Error('Missing research library');
 html=html.replace(mark,'<h2>Featured investigation</h2><div class="gl-studies">'+cards.join('')+'</div>'+mark)
  .replace(/Evidence report · (?:research )?video (?:pending|not yet published)/g,'Independent evidence report')
  .replace('Scheduled 26 December 2026 · 12:15','Gold 2027 documentary · 26 December 2026')
  .replace('<link rel="stylesheet" href="/assets/tested-strategies-library-v2.css">','');
 write(lib,withCss(html));
 write(css,fs.readFileSync(path.join(root,'library.css')));
 write('sitemap.xml',map.replace(/(tested-strategies\.html<\/loc><lastmod>)[^<]+/,'$12026-12-30'));
};
