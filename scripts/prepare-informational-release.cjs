// Reproducible informational release. Does not deploy or contact any provider.
const fs=require('node:fs'),path=require('node:path'),cp=require('node:child_process'),crypto=require('node:crypto');
const repo=path.resolve(__dirname,'..'),stage=path.join(repo,'staging/company-site'),out=path.join(repo,'dist-release');
const shot='https://raw.githubusercontent.com/fashearn-labs/fashearn-website/main/assets/routeops-dashboard-v1.1.png';
const baseline='066b14eed5001289cd9b4e56095f761811cebfd2';
const localBusiness=path.join(repo,'release/business-details.local.json');
const business=JSON.parse(fs.readFileSync(fs.existsSync(localBusiness)?localBusiness:path.join(repo,'release/business-details.json'),'utf8'));
const detailsReady=Boolean(business.businessAddress&&typeof business.vatRegistered==='boolean'&&(!business.vatRegistered||typeof business.priceIncludesVat==='boolean'));
if(process.argv.includes('--require-business-details')&&!detailsReady)throw new Error('Business address and VAT treatment must be confirmed before deployment.');
cp.execFileSync(process.execPath,[path.join(repo,'scripts/build-staged-site.cjs')],{cwd:repo,stdio:'inherit'});
fs.mkdirSync(out,{recursive:true});
const baselineFiles=JSON.parse(fs.readFileSync(path.join(repo,'release/baseline-manifest.json'),'utf8'));
const original=p=>{let bytes=fs.readFileSync(path.join(repo,p));if(hash(bytes)!==baselineFiles.files[p]&&/\.(js|html|css)$/.test(p))bytes=Buffer.from(bytes.toString('utf8').replaceAll('\r\n','\n'));if(hash(bytes)!==baselineFiles.files[p])throw new Error('Protected baseline file changed: '+p);return bytes;};
const write=(p,content)=>{const target=path.join(out,p);fs.mkdirSync(path.dirname(target),{recursive:true});fs.writeFileSync(target,content);};
const hash=b=>crypto.createHash('sha256').update(b).digest('hex');
const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const originalFiles=Object.keys(baselineFiles.files);
const preserved={};
for(const p of originalFiles.filter(p=>p.startsWith('assets/')||p==='trial/success.html')){const b=original(p);write(p,b);preserved[p]=hash(b);}
// The homepage-only arrow mark is a new transparent asset, not a protected baseline replacement.
write('assets/images/fashearn-arrow.svg',fs.readFileSync(path.join(repo,'assets/images/fashearn-arrow.svg')));
// Self-hosted, owner-supplied image for the Home page client-website panel.
write('assets/images/rsmcr-homepage-card.avif',fs.readFileSync(path.join(repo,'assets/images/rsmcr-homepage-card.avif')));
// The complete customer-supplied RSMCR website capture for the two-card Home layout.
write('assets/images/rsmcr-homepage-full.avif',fs.readFileSync(path.join(repo,'assets/images/rsmcr-homepage-full.avif')));
for(const p of ['functions/api/trial.js','functions/verify.js']){const expected=original(p);if(!fs.readFileSync(path.join(repo,p)).equals(expected))throw new Error('Protected function differs from baseline: '+p);preserved[p]=hash(expected);}
for(const p of ['site.css','site.js'])write('assets/'+p,fs.readFileSync(path.join(stage,'assets',p)));
let formJS=original('assets/trial-form.js').toString('utf8');
formJS=formJS.replace('status.id = "trial-form-status";','status.id = "trial-form-status";\n  status.setAttribute("role", "status");\n  status.setAttribute("aria-live", "polite");');
formJS=formJS.replace("Thanks - your RouteOps trial request has been received. We'll contact you to arrange your private 14-day setup.","Thanks - your enquiry has been received. We will reply to the email address you provided.");
write('assets/trial-form.js',formJS);delete preserved['assets/trial-form.js'];
write('assets/website-enquiry-form.js',fs.readFileSync(path.join(repo,'assets/website-enquiry-form.js')));
write('assets/pilot-video.js',fs.readFileSync(path.join(repo,'assets/pilot-video.js')));
let siteJS=fs.readFileSync(path.join(out,'assets/site.js'),'utf8');
siteJS+='\n// Preserve existing public homepage anchors after the page split.\nif(location.pathname===\'/\'||location.pathname===\'/index.html\'){const old={\'#trial\':\'/pilot-enquiry/#enquiry\',\'#routeops\':\'/route-operations-dashboard/\',\'#routeops-proof\':\'/route-operations-dashboard/#overview\'};if(old[location.hash])location.replace(old[location.hash]);}\n';
write('assets/site.js',siteJS);
const extraCSS=`\n.legal-copy{max-width:900px}.legal-copy h2{font-size:1.6rem;margin-top:38px}.legal-copy h3{font-size:1.1rem}.legal-copy table{width:100%;border-collapse:collapse;margin:24px 0}.legal-copy th,.legal-copy td{text-align:left;padding:12px;border-bottom:1px solid var(--line);vertical-align:top}.legal-copy th{color:var(--text)}.legal-copy td{color:var(--muted)}.legal-copy a{color:var(--green);overflow-wrap:anywhere}.legal-copy li{color:var(--muted);margin:10px 0}.enquiry-form{margin-top:28px}.enquiry-form .inner{display:grid;gap:18px}.enquiry-form label{display:block;color:var(--text);font-weight:650;font-size:.9rem;margin-bottom:6px}.enquiry-form input:not([type=hidden]){width:100%;min-height:48px;padding:12px 14px;border:1px solid #ffffff30;border-radius:8px;background:#060d13;color:var(--text);font:inherit}.enquiry-form input:focus{outline:2px solid var(--green);outline-offset:2px}.form-privacy{font-size:.85rem;margin:18px 0;color:var(--muted)}.form-privacy a{color:var(--green)}.business-details{margin-top:18px;font-size:.8rem;color:var(--muted)}.business-details a{color:var(--green)}.business-details address{font-style:normal;margin-top:6px}.candidate-notice{border:1px solid #5bf0b44d;padding:18px;border-radius:10px}.legal-copy .review-date{font-size:.85rem}@media(max-width:700px){.legal-copy th,.legal-copy td{padding:9px 6px;font-size:.85rem}.cf-turnstile{max-width:100%;overflow:auto}}\n`;
const privacyCSS='\n.privacy-section{padding:40px 0 56px}.privacy-copy{max-width:760px;font-size:.9375rem;line-height:1.75}.privacy-copy h1{font-size:2rem;line-height:1.2;letter-spacing:-.025em;margin:0 0 8px}.privacy-copy .review-date{font-size:.78rem;color:var(--muted);padding-bottom:22px;margin-bottom:26px;border-bottom:1px solid var(--line)}.privacy-copy h2{font-size:1.125rem;line-height:1.4;letter-spacing:-.01em;margin:26px 0 10px}.privacy-copy p{margin-bottom:14px}.privacy-copy table{margin:16px 0;font-size:.875rem}.privacy-copy th,.privacy-copy td{padding:10px 12px}.privacy-copy a{color:#b5cfca;text-underline-offset:3px}.privacy-copy a:hover{color:var(--green)}.privacy-copy li{margin:6px 0}@media(max-width:700px){.privacy-section{padding:28px 0 40px}.privacy-copy h1{font-size:1.65rem}.privacy-copy th,.privacy-copy td{padding:8px 6px}}\n';
const websiteCSS='\n.enquiry-form select{width:100%;min-height:48px;padding:12px 14px;border:1px solid #ffffff30;border-radius:8px;background:#060d13;color:var(--text);font:inherit}.enquiry-form select:focus{outline:2px solid var(--green);outline-offset:2px}.enquiry-form textarea{width:100%;min-height:150px;padding:12px 14px;border:1px solid #ffffff30;border-radius:8px;background:#060d13;color:var(--text);font:inherit;resize:vertical}.enquiry-form textarea:focus{outline:2px solid var(--green);outline-offset:2px}\n';
const footerCSS='\nfooter .footer-business-line{box-sizing:border-box;display:block;width:min(1160px,calc(100% - 46px));margin:5px auto 0;padding:12px 0 4px;border-top:1px solid rgba(131,174,178,.15);color:#8fa3af;font-size:10.5px;line-height:1.65;text-align:center;font-weight:400;letter-spacing:.008em;overflow-wrap:anywhere}footer .footer-business-line a{color:#b0c6cb;text-underline-offset:2px}@media(max-width:650px){footer .footer-business-line{font-size:10px;line-height:1.7}}\n';
write('assets/site.css',fs.readFileSync(path.join(out,'assets/site.css'),'utf8')+extraCSS+privacyCSS+websiteCSS+footerCSS);
const pageFiles=[];function walk(dir){for(const e of fs.readdirSync(dir,{withFileTypes:true})){const p=path.join(dir,e.name);if(e.isDirectory() && e.name==='approved-reference')continue;else if(e.isDirectory())walk(p);else if(e.name.endsWith('.html'))pageFiles.push(path.relative(stage,p).replaceAll('\\','/'));}}walk(stage);
const pages=Object.fromEntries(pageFiles.map(p=>['/'+p.replace(/index\.html$/,''),fs.readFileSync(path.join(stage,p),'utf8')]));
const home=pages['/'];
const rootLinks=s=>s.replace(/\b(href|src)="([^\"]+)"/g,(all,attr,value)=>/^(?:[a-z]+:|\/|#)/i.test(value)?all:attr+'="'+new URL(value,'https://fashearn.io/').pathname+'"');
const header=rootLinks(home.match(/<header>[\s\S]*?<\/header>/)[0]).replace('<nav aria-label="Main navigation">','<nav aria-label="Main navigation"><a href="/services/">Services</a>'),footer=rootLinks(home.match(/<footer[\s\S]*?<\/footer>/)[0]).replace('<p>Company</p>','<p>Company</p><a href="/services/">Website services</a>');
function page(title,description,body){return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><meta name="color-scheme" content="dark"><title>'+title+' | Fashearn Labs</title><meta name="description" content="'+escape(description)+'"><link rel="icon" href="/assets/images/favicon.png"><link rel="stylesheet" href="/assets/site.css"><script src="/assets/site.js" defer></script></head><body><a class="skip" href="#main-content">Skip to content</a>'+header+'<main id="main-content" tabindex="-1">'+body+'</main>'+footer+'</body></html>';}
function md(text){let result='',para=[],table=false,list=false;const inline=s=>escape(s).replace(/\[([^\]]+)\]\((https?:\/\/[^)]+)\)/g,'<a href="$2">$1</a>').replace(/\*\*([^*]+)\*\*/g,'<strong>$1</strong>');const flush=()=>{if(para.length){result+='<p>'+inline(para.join(' '))+'</p>';para=[];}};for(const line of text.split('\n')){if(/^\|/.test(line)){flush();if(list){result+='</ul>';list=false;}if(/^\|\s*-/.test(line))continue;const cells=line.split('|').slice(1,-1);if(!table){result+='<table><thead><tr>'+cells.map(c=>'<th scope="col">'+inline(c.trim())+'</th>').join('')+'</tr></thead><tbody>';table=true;}else result+='<tr>'+cells.map(c=>'<td>'+inline(c.trim())+'</td>').join('')+'</tr>';continue;}if(table){result+='</tbody></table>';table=false;}if(line.startsWith('- ')){flush();if(!list){result+='<ul>';list=true;}result+='<li>'+inline(line.slice(2))+'</li>';continue;}if(list){result+='</ul>';list=false;}if(line.startsWith('### ')){flush();result+='<h2>'+inline(line.slice(4))+'</h2>';}else if(line.trim()==='')flush();else para.push(line.trim());}flush();if(table)result+='</tbody></table>';if(list)result+='</ul>';return result;}
const privacySource=fs.readFileSync(path.join(repo,'docs/PRIVACY-NOTICE-WORKING-DRAFT-2026-10-24.md'),'utf8');
let privacy=privacySource.split('## Draft notice — proposed wording for review')[1].split('## Internal assessment')[0].trim();
privacy=privacy.replace('Our proposed lawful basis','Our lawful basis').replace('The proposed basis','The basis').replace('The revised website','This website');
pages['/privacy/']=page('Privacy notice','How Harminder Singh Sekhon trading as Fashearn Labs handles website visits and enquiries.','<section class="privacy-section"><div class="shell legal-copy privacy-copy"><h1>Privacy notice</h1><p class="review-date">Last reviewed: 24 October 2026</p>'+md(privacy)+'</div></section>');
pages['/cookies/']=page('Cookies and video choices','Information about website security, cookies and optional YouTube video choices.','<section class="section"><div class="shell legal-copy"><p class="eyebrow">Fashearn Labs · Website information</p><h1>Cookies and video choices</h1><p>This website uses external services for hosting, form security and optional video content.</p><h2>Optional YouTube video</h2><p>The overview player stays unloaded until you choose Load YouTube video. Loading it connects your browser to YouTube, which may use cookies or similar technologies and receive device information. The page links to Google privacy information before you load it.</p><p>The choice is not saved in a site preference cookie or local storage. You can remove the player from the page. That stops the embedded player but does not erase information already received by YouTube. You may also watch directly on YouTube.</p><h2>Enquiry security</h2><p>Cloudflare Turnstile protects the enquiry form against automated misuse and can process technical signals such as IP address and browser information. <a href="https://www.cloudflare.com/turnstile-privacy-policy/">Read Cloudflare’s Turnstile privacy information</a>.</p><h2>Other services and links</h2><p>Application images may be served through GitHub. Following links to LinkedIn, Google or another external website takes you to that provider’s privacy arrangements.</p><p>See our <a href="/privacy/">privacy notice</a> for the enquiry data flow, service providers, retention and contact details.</p><h2>Questions</h2><p>Email <a href="mailto:info@fashearn.io">info@fashearn.io</a> about this website’s handling of information.</p></div></section>');
pages['/terms/']=page('Website terms','Terms for using the Fashearn Labs informational website.','<section class="section"><div class="shell legal-copy"><p class="eyebrow">Fashearn Labs · Website information</p><h1>Website terms</h1><p>Last reviewed: 24 October 2026</p><h2>Website operator</h2><p>This website is operated by Harminder Singh Sekhon, a sole trader trading as Fashearn Labs. Contact <a href="mailto:info@fashearn.io">info@fashearn.io</a>.</p><h2>Information and enquiries</h2><p>This is an informational website about Fashearn Labs and Fashearn Labs Route Operations Dashboard v1.1. Sending an enquiry does not create an account, start a trial or enter you into a paid subscription.</p><p>Dashboard enrolment and paid Checkout are not currently open. The pricing page describes the intended offer; any future enrolment must present the applicable terms before you commit.</p><h2>Operational resources</h2><p>Our resource articles provide general operational guidance. Review your own records, contracts and agreed rates when making operational or pay-run decisions.</p><h2>Website content</h2><p>Fashearn Labs branding, guides and application images identify our work. Other names and embedded services belong to their respective owners. Please contact us if you would like permission to reuse our materials.</p><h2>External services</h2><p>External websites and the YouTube player are provided by their operators. Their own terms and privacy arrangements apply when you use them.</p><h2>Privacy</h2><p>Read our <a href="/privacy/">privacy notice</a> and <a href="/cookies/">cookies and video information</a> for how website information is handled.</p><h2>Changes</h2><p>We may update website information and these terms as the site and Dashboard develop. Changes to future subscription terms will be addressed in the relevant enrolment journey.</p></div></section>');
const sitekey=original('index.html').toString('utf8').match(/data-sitekey="([^"]+)"/)[1];
const fields=[['name','Name','text','256'],['company','Company','text','256'],['email','Email','email','128'],['drivers','Approximate number of drivers','number','128'],['carriers','Carriers used','text','256']];
const form='<form enctype="multipart/form-data" id="form01" method="post" action="/api/trial" class="enquiry-form"><div class="inner">'+fields.map(([name,label,type,max])=>'<div class="field"><label for="form01-'+name+'">'+label+'</label><input type="'+type+'" name="'+name+'" id="form01-'+name+'" maxlength="'+max+'" required'+(type==='email'?' autocomplete="email"':'')+'></div>').join('')+'<p class="form-privacy">We use these details to answer your enquiry and provide the follow-up you request. You are not added to a general marketing list. Read our <a href="/privacy/">privacy notice</a>.</p><div class="cf-turnstile" data-sitekey="'+sitekey+'" data-theme="dark"></div><div class="actions"><button class="button primary" type="submit">Send enquiry</button></div></div><input type="hidden" name="id" value="form01"></form>';

const websiteFields=[
  ['name','Your name','text',120,'autocomplete="name" required'],
  ['email','Email address','email',200,'autocomplete="email" required'],
  ['company','Business name','text',150,'autocomplete="organization" required']
];
const websiteForm='<form enctype="multipart/form-data" id="website-enquiry-form" method="post" action="/api/website-enquiry" class="enquiry-form"><div class="inner">'+
  websiteFields.map(([name,label,type,max,options])=>'<div class="field"><label for="website-'+name+'">'+label+'</label><input id="website-'+name+'" name="'+name+'" type="'+type+'" maxlength="'+max+'" '+options+'></div>').join('')+
  '<div class="field"><label for="website-type">What website do you need?</label>'+
  '<select id="website-type" name="project_type" required><option value="">Select an option</option>'+
  '<option value="one-page">One-page Starter Website — from £249</option>'+
  '<option value="multi-page">Multi-page business website</option>'+
  '<option value="existing-site">Update an existing website</option>'+
  '<option value="unsure">Not sure yet</option></select></div>'+
  '<div class="field"><label for="website-details">Tell us a little about your project</label>'+
  '<textarea id="website-details" name="project_details" maxlength="1800" rows="5" required></textarea></div>'+
  '<p class="form-privacy">We use your details to respond to your website enquiry, not to add you to a marketing list. See our <a href="/privacy/">privacy notice</a>.</p>'+
  '<div class="cf-turnstile" data-sitekey="'+sitekey+'" data-theme="dark"></div>'+
  '<div class="actions"><button class="button primary" type="submit">Send website enquiry</button></div></div></form>';
pages['/services/']=page('Small Business Website Design & Development',
  'Responsive small business websites from £249 by Fashearn Labs. Optional website care at £49/month; larger projects quoted separately.',
  [
    '<section class="hero"><div class="shell pricing-grid"><div>',
    '<p class="eyebrow">Fashearn Labs · Website services</p>',
    '<h1>Professional websites<br><span class="gradient">for small businesses.</span></h1>',
    '<p class="lead">Modern, mobile-friendly websites that help customers understand what you do and how to contact you.</p>',
    '<p>Clear scope, straightforward communication and a practical handover. This is separate from our Route Operations Dashboard product.</p>',
    '<div class="actions"><a class="button primary" href="#website-enquiry">Ask about a website →</a><a class="button" href="/client-stories/rsmcr-logistics/">See our client work →</a></div>',
    '</div><aside class="offer"><p class="eyebrow">Small Business Starter Website</p>',
    '<h2>£249 <span>one-off.</span></h2>',
    '<p>One responsive page with up to five sections, using your approved text and images.</p>',
    '<p>Additional pages and complex features are quoted separately.</p>',
    '<p>Optional Website Care: <strong>£49/month</strong>.</p></aside></div></section>',
    '<section class="section"><div class="shell grid">',
    '<div class="card"><p class="eyebrow">Included</p><h2>A clear place<br><span>to start.</span></h2>',
    '<p>One-page responsive design, up to five sections, supplied text and images, basic search metadata, contact links, one revision round and a basic handover.</p></div>',
    '<div class="card"><p class="eyebrow">Larger projects</p><h2>Quoted to<br><span>your requirements.</span></h2>',
    '<p>Extra pages, online shops, bookings, custom forms or backends and CMS features are not included. We confirm scope and price in writing.</p></div>',
    '<div class="card"><p class="eyebrow">Optional Website Care</p><h2>£49<br><span>per month.</span></h2>',
    '<p>Monthly checks and up to 30 minutes of minor updates to existing pages using materials you provide. No 24/7 coverage or guaranteed uptime.</p></div>',
    '</div></section>',
    '<section class="section alt"><div class="shell contact-grid">',
    '<div class="card" id="website-enquiry"><p class="eyebrow">Website Services enquiries</p>',
    '<h2>Tell us about<br><span>your website.</span></h2>',
    '<p>This form is for website projects, not Dashboard private pilot applications. No payment or checkout is required to enquire.</p>',
    websiteForm,
    '</div><div>',
    '<div class="contact-detail"><p class="eyebrow">How we work</p>',
    '<h2>Simple steps.<br><span>Clear expectations.</span></h2>',
    '<p>Tell us what you need, agree the written quote, supply approved text and images, review the preview, agree one revision and arrange handover.</p>',
    '<p>Target around seven working days after complete agreed inputs, subject to an agreed schedule.</p></div>',
    '<div class="contact-detail"><p class="eyebrow">Route Operations private pilot</p>',
    '<p>Want to enquire about Fashearn Labs Route Operations Dashboard v1.1 instead?</p>',
    '<a class="text-link" href="/contact/#enquiry">Use the separate private pilot enquiry form →</a></div>',
    '</div></div></section>'
  ].join(''));
pages['/services/']=pages['/services/'].replace('</head>','<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><script src="/assets/website-enquiry-form.js" defer></script></head>');
pages['/contact/']=page('Contact Fashearn Labs','Enquire about Fashearn Labs Route Operations Dashboard v1.1 or contact info@fashearn.io.','<section class="hero"><div class="shell"><p class="eyebrow">Contact Fashearn Labs</p><h1>Tell us about<br><span class="gradient">your operation.</span></h1><p class="lead">For general Fashearn Labs questions, email <a class="text-link" href="mailto:info@fashearn.io">info@fashearn.io</a>.</p><p>Use the form below for enquiries about Fashearn Labs Route Operations Dashboard v1.1. It does not create an account or start a trial.</p></div></section><section class="section"><div class="shell contact-grid"><div class="card" id="enquiry"><p class="eyebrow">Dashboard enquiries</p><h2>Send your <span>enquiry.</span></h2>'+form+'</div><div><div class="contact-detail"><p class="eyebrow">Explore first</p><h2>See the <span>Dashboard.</span></h2><p>Watch the overview, view the application screens or open the approved 27-page User Guide.</p><div class="actions"><a class="button" href="/route-operations-dashboard/">Explore the Dashboard →</a><a class="text-link" href="/assets/Fashearn_Labs_Route_Operations_Dashboard_v1.1_Web_Square_Guide.pdf">Open the guide ↗</a></div></div><div class="contact-detail"><p class="eyebrow">Company channel</p><p><a class="text-link" href="https://www.linkedin.com/company/fashearn-labs/">Fashearn Labs on LinkedIn ↗</a></p></div></div></div></section>');
pages['/contact/']=pages['/contact/'].replace('</head>','<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><script src="/assets/trial-form.js" defer></script></head>');
pages['/']=pages['/'].replace('</main>','<section class="section" id="website-services"><div class="shell split"><div><p class="eyebrow">Website Services · Small businesses</p><h2>Professional websites.<br><span>Clear, practical results.</span></h2></div><div><p>A modern, mobile-friendly website that helps customers understand what you do and get in touch. Small Business Starter Website from <strong>£249 one-off</strong>. Optional Website Care at <strong>£49/month</strong>. Extra pages quoted separately.</p><a class="button primary" href="/services/">Ask about a website →</a></div></div></section><section class="section" id="trial"><div class="shell"><p class="eyebrow">Dashboard enquiries</p><h2>Have a question about<br><span>your operation?</span></h2><p>Enrolment is not currently open. You can explore the Dashboard or send an enquiry.</p><a class="button primary" href="/contact/#enquiry">Contact Fashearn Labs →</a></div></section></main>');
const address=business.businessAddress?'<address>'+escape(business.businessAddress).replaceAll('\n','<br>')+'</address>':'';
const legal='<div class="shell footer-business-line">'+escape(business.legalName)+' trading as '+escape(business.tradingName)+(business.businessAddress?' · '+escape(business.businessAddress).replaceAll('\n',', '):'')+' · <a href="mailto:'+escape(business.email)+'">'+escape(business.email)+'</a></div>';

// Approved visual design is applied only to new commercial review pages.
// Preserve legacy company/product pages and the protected /contact/ pilot handler.
write('assets/approved-commercial.css',fs.readFileSync(path.join(stage,'assets/approved-commercial.css')));
const visualSource=path.join(stage,'approved-reference');
const approvedNav=fs.readFileSync(path.join(visualSource,'header.html'),'utf8')
  .replace(/<!--[\s\S]*?-->/,'').trim();
const approvedPaths={
  home:'/',services:'/services/',pilot:'/private-pilot/',
  pricing:'/pricing/',about:'/about/',contact:'/pilot-enquiry/#enquiry',
  'website-enquiry':'/website-enquiry/','pilot-enquiry':'/pilot-enquiry/#enquiry'
};
function approvedVisualPage(title,description,name){
  let section=fs.readFileSync(path.join(visualSource,name+'.html'),'utf8')
    .replace(/<!--[\s\S]*?-->/,'').trim()
    .replace('<section class="screen"','<section class="screen active"');
  // Preview's data-go anchors become ordinary static, browser-accessible routes.
  const linkRoute=(html)=>html.replace(/data-go="([^"]+)"\s+href="#[^"]+"/g,(m,target)=>{
    if(!Object.hasOwn(approvedPaths,target))throw new Error('Unknown approved preview link '+target);
    return 'href="'+approvedPaths[target]+'"';
  });
  section=linkRoute(section);
  if(name==='website-enquiry'){
    section=section.replace('action="#" class="preview-enquiry" data-intended-endpoint="/api/website-enquiry"','action="/api/website-enquiry" enctype="multipart/form-data" class="preview-enquiry"');
    const button='<button class="button primary" type="submit">Send website enquiry →</button>';
    if(!section.includes(button))throw new Error('Approved Website Enquiry submit button missing');
    section=section.replace(button,'<div class="cf-turnstile" data-sitekey="'+sitekey+'" data-theme="dark"></div>'+button);
  }
  if(name==='pilot-enquiry'){
    // Reuse the protected RouteOps form and submission handler.
    if((section.match(/<form\b/g)||[]).length!==1)throw new Error('Expected one pilot preview form');
    section=section.replace(/<form\b[\s\S]*?<\/form>/,form);
    section=section.replace('<section class="section"><div class="shell enquiry-layout">','<section class="section" id="enquiry"><div class="shell enquiry-layout">');
    if(!section.includes('id="form01"')||!section.includes('action="/api/trial"')||!section.includes('id="enquiry"'))throw new Error('Pilot form wiring missing');
  }
  const nav=linkRoute(approvedNav).replace('Preview navigation','Main navigation');
  const footer='<footer><div class="shell footer"><a class="brand" href="/"><span class="mark">↗</span><span>FASHEARN LABS<small>INTELLIGENT SYSTEMS</small></span></a>'+
    '<div><a href="/privacy/">Privacy</a> · <a href="/cookies/">Cookies</a> · <a href="/terms/">Website terms</a> · '+
    '<a href="mailto:info@fashearn.io">info@fashearn.io</a></div></div>'+
    '</footer>';
  const scripts=name==='website-enquiry'
    ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><script src="/assets/website-enquiry-form.js" defer></script>'
    : name==='pilot' ? '<script src="/assets/pilot-video.js" defer></script>'
    : name==='pilot-enquiry' ? '<script src="https://challenges.cloudflare.com/turnstile/v0/api.js" async defer></script><script src="/assets/trial-form.js" defer></script>' : '';
  return '<!doctype html><html lang="en-GB"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">'+
    '<meta name="color-scheme" content="dark"><title>'+escape(title)+' | Fashearn Labs</title>'+
    '<meta name="description" content="'+escape(description)+'">'+
    '<link rel="icon" href="/assets/images/favicon.png"><link rel="stylesheet" href="/assets/approved-commercial.css">'+
    // Accessibility: visually hide skip link until keyboard focus (independent of cached CSS).
    scripts+'<style>.skip{position:fixed;top:12px;left:12px;z-index:10000;padding:10px 14px;border:2px solid #6bf4c0;border-radius:8px;background:#10222b;color:#fff;text-decoration:none;transform:translateY(calc(-100% - 24px))}.skip:focus{transform:none;outline:3px solid #6bf4c0;outline-offset:3px}</style>'+'</head><body><a class="skip" href="#main-content">Skip to content</a>'+
    // The navigation header now begins directly after the skip link.

    nav+'<main id="main-content">'+section+'</main>'+footer+'</body></html>';
}
pages['/']=approvedVisualPage(
  'Fashearn Labs — Websites and custom business systems',
  'Fashearn Labs designs professional websites and builds bespoke dashboards, reporting tools and business systems. Route Operations Dashboard v1.1 is an example, with a separate private pilot.',
  'home'
);
// Version the homepage CSS URL so existing visitors do not mix the new card markup
// with a previously cached stylesheet; all other pages retain their approved CSS link.
pages['/']=pages['/'].replace('href="/assets/approved-commercial.css"','href="/assets/approved-commercial.css?v=home-work-panels-20261101"');
// Keep existing homepage anchor journeys and approved resource routes working.
// Legacy trial/#routeops anchors redirect to their established destinations.
pages['/']=pages['/'].replace('</head>',
  '<script>if(location.hash==="#trial")location.replace("/pilot-enquiry/#enquiry");'+
  'else if(location.hash==="#routeops")location.replace("/route-operations-dashboard/");'+
  'else if(location.hash==="#routeops-proof")location.replace("/route-operations-dashboard/#overview");</script></head>');
pages['/services/']=approvedVisualPage(
  'Professional websites for small businesses',
  'Fashearn Labs builds modern small business websites from £249. Optional care £49/month; extra pages quoted separately.',
  'services'
);
pages['/website-enquiry/']=approvedVisualPage(
  'Website Services enquiry',
  'Tell Fashearn Labs about your website requirements. Website enquiry only; no checkout or payment.',
  'website-enquiry'
);
pages['/private-pilot/']=approvedVisualPage(
  'Route Operations Dashboard v1.1 — Private Pilot',
  'Apply for a manually arranged Route Operations Dashboard v1.1 private pilot. No instant signup or payments.',
  'pilot'
);
pages['/custom-systems/']=approvedVisualPage(
  'Custom Business Systems, Dashboards & Automation',
  'Fashearn Labs develops tailored business dashboards, internal tools, reporting and practical automation. Scope and quote agreed individually.',
  'systems'
);
// Only the Custom Systems page gets a versioned CSS link for the corrected image
// presentation, so visitors cannot see new markup with an old cached stylesheet.
pages['/custom-systems/']=pages['/custom-systems/'].replace(
  'href="/assets/approved-commercial.css"',
  'href="/assets/approved-commercial.css?v=custom-systems-screenshot-20261101"'
);
pages['/our-work/']=approvedVisualPage(
  'Our Work — Websites and In-house Software',
  'See Fashearn Labs client website work for RSMCR Logistics and our separate Route Operations Dashboard v1.1 product.',
  'work'
);
delete pages['/contact/'];
pages['/pilot-enquiry/']=approvedVisualPage(
  'Route Operations Dashboard v1.1 — Pilot Enquiry',
  'Apply to enquire about a manually arranged Dashboard v1.1 private pilot; no payment or instant signup.',
  'pilot-enquiry'
);
const tax=business.vatRegistered===false?'No VAT is charged.':business.vatRegistered===true?(business.priceIncludesVat?'Prices include VAT.':'Prices are exclusive of VAT.'):'VAT treatment awaiting owner confirmation in this release candidate.';
const manifest={baseline,sourceBranch:'release/informational-website-20261024',prepared:'2026-10-24',businessDetailsComplete:detailsReady,trialEnrolment:false,paidCheckout:false,preserved,files:[],routes:Object.keys(pages),limits:['No provider submission or hosted deployment tested.','Mailbox retention policy recorded; no email deletion configured.']};
for(let [route,html]of Object.entries(pages)){
  // Include Services navigation on both generated pages and legacy staged pages.
  if (!html.includes('<nav aria-label="Main navigation"><a href="/services/">Services</a>')) html=html.replace('<nav aria-label="Main navigation">','<nav aria-label="Main navigation"><a href="/services/">Services</a>');
  if (!html.includes('<p>Company</p><a href="/services/">Website services</a>')) html=html.replace('<p>Company</p>','<p>Company</p><a href="/services/">Website services</a>');
  // Keep legacy company pages connected to both new individual pages.
  const navigation=html.match(/<nav\b[^>]*aria-label="Main navigation"[^>]*>([\s\S]*?)<\/nav>/);
  if (!navigation)throw new Error('Main navigation missing: '+route);
  if (!navigation[1].includes('href="/custom-systems/"')) {
    const serviceNav='<nav aria-label="Main navigation"><a href="/services/">Services</a>';
    if(!html.includes(serviceNav))throw new Error('Expected legacy Services link missing: '+route);
    html=html.replace(serviceNav,serviceNav+'<a href="/custom-systems/">Custom Systems</a><a href="/our-work/">Our Work</a>');
  }
  // Header and footer on every page use the same transparent arrow-only brand asset.
  // Replace only the brand mark; the FASHEARN LABS / INTELLIGENT SYSTEMS text stays intact.
  const arrow='<img src="/assets/images/fashearn-arrow.svg" width="32" height="32" alt="" decoding="async" style="width:32px;height:32px;display:block;flex:none;object-fit:contain">';
  let marks=0;
  html=html.replace(/(<a\b[^>]*\bclass="brand"[^>]*>)\s*<span class="mark"(?:\s+aria-hidden="true")?>↗<\/span>/g,(_,opening)=>{marks++;return opening+arrow;});
  if(marks!==2)throw new Error('Expected header and footer brand marks on '+route+'; got '+marks);
  html=html.replace(/<meta name="robots" content="noindex,nofollow,noarchive">/g,'');
  html=html.replace(/<p class="review-state">[\s\S]*?<\/p>/g,'').replace(/<p class="note">This first resource[\s\S]*?<\/p>/,'');
  html=html.replace(/<p class="preview-note">[\s\S]*?<\/p>/,'<p class="preview-note">Dashboard enrolment is not currently open.</p>');
  html=html.replaceAll('Trial enrolment is not enabled in this preview.','Trial enrolment is not currently open.').replaceAll('Trial enrolment and Checkout are not enabled in this preview.','Trial enrolment and paid Checkout are not currently open.').replaceAll('This preview does not enable trial enrolment.','Trial enrolment is not currently open.').replaceAll('This preview does not accept signups or payments.','This website does not accept signups or payments.').replaceAll('This design preview does not create an account, collect card details or start a subscription.','This website does not create an account, collect card details or start a subscription.').replaceAll('Trial enrolment and Checkout are not enabled in this design preview.','Trial enrolment and Checkout are not currently open.');
  html=html.replace(/href="https:\/\/fashearn\.io\/#trial"/g,'href="/pilot-enquiry/#enquiry"').replaceAll('existing website enquiry route','website enquiry route').replaceAll('Enrolment is<br><span>not enabled here.</span>','Enrolment is<br><span>not currently open.</span>');
  // Legal links belong in the legacy footer's Company group, never the main navigation.
  if (html.includes('<div class="footer-links">')) html=html.replace(
    /(<div class="footer-group"><p>Company<\/p>[\s\S]*?<a href="[^"]*contact\/">Contact<\/a>)/,
    '$1<a href="/privacy/">Privacy</a><a href="/cookies/">Cookies &amp; video</a><a href="/terms/">Website terms</a>'
  );
  html=html.replace('</footer>',legal+'</footer>');
  html=html.replace(/\b(href|src)="([^"]+)"/g,(all,attr,value)=>{if(/^(https?:)?\/\//.test(value)){if(value.startsWith('https://fashearn.io/assets/'))return attr+'="'+new URL(value).pathname+'"';if(value===shot)return attr+'="/assets/routeops-dashboard-v1.1.png"';return all;}if(value.startsWith('#')||/^[a-z]+:/i.test(value)||value.startsWith('/'))return all;return attr+'="'+new URL(value,'https://fashearn.io'+route).pathname+'"';});
  // The old general Contact destination is retired. Retain discoverable pilot links.
  html=html.replaceAll('href="/contact/#enquiry"','href="/pilot-enquiry/#enquiry"')
    .replaceAll('href="/contact/"','href="/pilot-enquiry/#enquiry"')
    .replaceAll('>Contact</a>','>Pilot enquiry</a>');
  // Force updated footer styling without disturbing the approved page layouts.
  html=html.replace(/href="\/assets\/(site|approved-commercial)\.css(?:\?[^"]*)?"/g,
    (_,name)=>'href="/assets/'+name+'.css?v=pilot-footer-20261101"');
  const canonical='https://fashearn.io'+route,title=html.match(/<title>([^<]+)<\/title>/)[1],description=html.match(/<meta name="description" content="([^"]*)"/)[1];
  const image='https://fashearn.io/assets/routeops-dashboard-v1.1.png';
  html=html.replace('</head>','<link rel="canonical" href="'+canonical+'"><meta property="og:type" content="'+(route.includes('checklist')?'article':'website')+'"><meta property="og:url" content="'+canonical+'"><meta property="og:title" content="'+title+'"><meta property="og:description" content="'+description+'"><meta property="og:image" content="'+image+'"><meta name="twitter:card" content="summary_large_image"><meta name="twitter:title" content="'+title+'"><meta name="twitter:description" content="'+description+'"><meta name="twitter:image" content="'+image+'"></head>');
  if(['/', '/pricing/','/trial/','/route-operations-dashboard/'].includes(route))html=html.replace('</main>','<p class="shell caption">'+tax+'</p></main>');
  if(route==='/')html=html.replace('</head>','<script type="application/ld+json">'+JSON.stringify({'@context':'https://schema.org','@type':'Organization',name:business.tradingName,legalName:business.legalName,email:business.email,url:'https://fashearn.io/',...(business.businessAddress?{address:business.businessAddress}:{})})+'</script></head>');
  const file=route==='/'?'index.html':route.slice(1)+'index.html';write(file,html);manifest.files.push(file);
}
write('_redirects','/contact /pilot-enquiry/ 301\n/contact/ /pilot-enquiry/ 301\n');
write('robots.txt','User-agent: *\nAllow: /\nDisallow: /api/\nDisallow: /verify\nDisallow: /trial/success\nSitemap: https://fashearn.io/sitemap.xml\n');
// Keep sitemap dates tied to meaningful page edits, never the build clock.
// Update these values when a changed page is approved for publication.
const pageLastModified={
  '/':'2026-11-01',
  '/pilot-enquiry/':'2026-11-01',
  '/custom-systems/':'2026-11-01',
  '/our-work/':'2026-11-01',
  '/route-operations-dashboard/':'2026-10-28',
  '/courier-delivery-operations/':'2026-10-28',
  '/client-stories/rsmcr-logistics/':'2026-10-28',
  '/about/':'2026-10-27',
};
const defaultPageLastModified='2026-10-24';
write('sitemap.xml','<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'+Object.keys(pages).map(p=>'  <url><loc>https://fashearn.io'+p+'</loc><lastmod>'+(pageLastModified[p]||defaultPageLastModified)+'</lastmod></url>').join('\n')+'\n</urlset>\n');
write('_routes.json',JSON.stringify({version:1,include:['/api/trial','/verify','/api/website-enquiry'],exclude:[]},null,2)+'\n');
write('_headers','/*\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n/trial/success\n  X-Robots-Tag: noindex, nofollow\n/trial/success.html\n  X-Robots-Tag: noindex, nofollow\n');
fs.mkdirSync(path.join(repo,'work'),{recursive:true});fs.writeFileSync(path.join(repo,'work/release-manifest.json'),JSON.stringify(manifest,null,2));
console.log(JSON.stringify({releaseDirectory:out,pages:Object.keys(pages).length,businessDetailsComplete:detailsReady,protectedFunctions:'unchanged',paidCheckout:false},null,2));


 // Trading V16 overlay: retain the original generated legacy routes and functions.
 const tradingSource=path.join(repo,'fashearn-preview-v16-hero');
 const tradingPages=['index','strategy-studio','tools','research','software','about','market-intelligence'];
 const tradingAssets=['style.css','tools.js','research.js'];
 for(const name of tradingAssets)write('trading-v16/'+name,fs.readFileSync(path.join(tradingSource,name)));
 fs.cpSync(path.join(tradingSource,'assets'),path.join(out,'trading-v16/assets'),{recursive:true});
 const privacyPath=path.join(out,'privacy/index.html');
 let existingPrivacy=fs.readFileSync(privacyPath,'utf8');
 existingPrivacy=existingPrivacy.replace('</main>','<section class="shell legal-copy"><h2>Trading research tools</h2><p>Calculator inputs and selected MT5 reports are processed locally in your browser, not uploaded by the trading tools. Currency selections are session-only. The trading tools do not use advertising trackers or persistent browser storage.</p><p>ICO registration reference: ZC262710.</p></section></main>');
 write('privacy/index.html',existingPrivacy);
 for(const name of tradingPages){
   let html=fs.readFileSync(path.join(tradingSource,name+'.html'),'utf8');
   html=html.replace(/<meta name="robots" content="noindex,nofollow">/g,'').replace(/<div class="preview">[^<]*<\/div>/g,'');
   if(name!=='market-intelligence') { const link='<a href="market-intelligence.html">Market Intelligence</a>'; const before=html; html=html.replace(/(<a href="index.html"(?: aria-current="page")?>Home<\/a>)/,'$1'+link); if(html===before)throw new Error('Market Intelligence navigation insertion failed: '+name); }
   html=html.replace(/href="market-intelligence.html"/g,'href="/market-intelligence.html"');
   html=html.replace(/href="index.html"/g,'href="/"').replace(/(href|src)="(style\.css|tools\.js|research\.js|assets\/[^"]+)"/g,'$1="/trading-v16/$2"');
   // Keep header selector compatibility for Strategy Studio; use root-relative destinations.
   html=html.replace(/href="(strategy-studio|tools|research|software|about)\.html(?=[#"])/g,'href="/$1.html');
   html=html.replace(/href="\/about.html#privacy"/g,'href="/privacy/"').replace(/href="\/about.html#terms"/g,'href="/about.html#terms"');
   html=html.replace('This private preview reads selected reports locally and has no server uploads, payments or external connections.','Selected reports are processed locally by the trading tools. No purchases or software downloads are offered.').replace('This private preview processes selected reports in your browser.','The trading tools process selected reports in your browser.').replace('in this preview.','at present.');
   if(name==='about')html=html.replace(/<section class="section" id="privacy">[\s\S]*?<\/section>/,'<section class="section" id="privacy"><h2>Privacy notice</h2><p>Read our <a href="/privacy/">website privacy notice</a> and <a href="/cookies/">cookie and video information</a>. ICO registration reference: ZC262710.</p></section>');
   html=html.replace('</footer>',' · <a href="/cookies/">Cookies</a> · <a href="/terms/">General website terms</a>'+legal+'</footer>');
   html=html.replace('</head>','<link rel="icon" href="/assets/images/favicon.png"><style>header nav a[href="/strategy-studio.html"]{border:1px solid #236657;border-radius:8px;padding:7px 11px;color:var(--mint)}.footer-business-line{font-size:11px;margin-top:12px;overflow-wrap:anywhere}</style></head>');
   write(name+'.html',html);
 }
 const newMap=fs.readFileSync(path.join(tradingSource,'sitemap.launch.xml'),'utf8');
 const oldMap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
 const legacy=Array.from(oldMap.matchAll(/<url><loc>([^<]+)<\/loc>.*?<\/url>/g)).filter(m=>m[1]!=='https://fashearn.io/').map(m=>m[0]).join('\n');
 // Submit current trading and legal pages only; legacy routes remain accessible.
 write('sitemap.xml',newMap.replace('</urlset>','  <url><loc>https://fashearn.io/privacy/</loc></url>\n  <url><loc>https://fashearn.io/cookies/</loc></url>\n  <url><loc>https://fashearn.io/terms/</loc></url>\n</urlset>'));

// Market Intelligence privacy disclosure; preserve all existing notices.
for(const file of ['privacy/index.html','cookies/index.html']){const p=path.join(out,file);const html=fs.readFileSync(p,'utf8');if(!html.includes('</main>'))throw new Error('Missing legal content '+file);write(file,html.replace('</main>',"<section class=\"shell legal-copy\"><h2>Market Intelligence widgets</h2><p>The Market Intelligence page automatically loads financial widgets hosted by TradingView. According to its widget documentation, these do not set cookies, but TradingView receives the embedding page URL, widget type, displayed symbol and IP address for providing and protecting the service. TradingView describes short-term IP retention for protection against denial-of-service attacks. Links to its news and market pages take you to its own website, where its privacy and cookie arrangements apply. See <a href=\"https://www.tradingview.com/privacy-policy/\">TradingView privacy policy</a> and <a href=\"https://www.tradingview.com/widget-docs/faq/general/\">widget privacy information</a>.</p></section>"+'</main>'));}

// Trading V16 legal-page shell: retain legal text and protected legacy routes,
// but never send visitors from current legal pages into the retired navigation.
const currentHome=fs.readFileSync(path.join(out,'index.html'),'utf8');
const currentHeader=currentHome.match(/<header\b[\s\S]*?<\/header>/)[0].replace(/ aria-current="page"/g,'');
const currentFooter='<footer>Fashearn Labs · Independent research and software · <a href="/about.html">About &amp; support</a> · <a href="/privacy/">Privacy</a> · <a href="/cookies/">Cookies</a> · <a href="/terms/">Website terms</a>'+legal+'</footer>';
const legalStyle='<style>main{max-width:900px;padding:32px 24px}.legal-copy{max-width:760px;margin:auto}.legal-copy h1{font-size:clamp(32px,4vw,44px);letter-spacing:-1px}.legal-copy h2{font-size:21px;margin:26px 0 10px}.legal-copy p,.legal-copy li{line-height:1.75}.legal-copy table{width:100%;border-collapse:collapse;margin:16px 0}.legal-copy th,.legal-copy td{text-align:left;padding:9px;border-bottom:1px solid var(--line);vertical-align:top}.legal-copy a{overflow-wrap:anywhere}.footer-business-line{font-size:11px;margin-top:12px;overflow-wrap:anywhere}header nav a[href="/strategy-studio.html"]{border:1px solid #236657;border-radius:8px;padding:7px 11px;color:var(--mint)}.skip{position:absolute;left:12px;top:-100px;background:#14232e;padding:10px;z-index:999}.skip:focus{top:10px}</style>';
for(const [file,title] of [['privacy/index.html','Privacy notice'],['cookies/index.html','Cookies and external content'],['terms/index.html','Website terms']]){
 const p=path.join(out,file),old=fs.readFileSync(p,'utf8');
 let body=old.match(/<main\b[\s\S]*?<\/main>/)[0];
 if(file==='privacy/index.html'){
   body=body.replace('Last reviewed: 24 October 2026','Last updated: 30 November 2026')
   .replace('Our website enquiry form asks for your name, company, email address, approximate number of drivers and the carriers your operation uses.','If you use one of our legacy business enquiry forms, it may ask for your name, company, email address and relevant business details such as driver numbers and carriers.')
   .replace('We use enquiry details to answer your questions, understand your operation and provide the Dashboard follow-up or access arrangements you request.','We use enquiry details to answer your questions and provide the support or follow-up you request, including any legacy business enquiries.');
 }
 if(file==='terms/index.html'){
   body=body.replace('<p>Last reviewed: 24 October 2026</p>','<p>Last updated: 30 November 2026</p>')
   .replace('<h2>Information and enquiries</h2><p>This is an informational website about Fashearn Labs and Fashearn Labs Route Operations Dashboard v1.1.','<h2>Information and enquiries</h2><p>Fashearn Labs provides independent trading research resources, free analytical tools and information about its software. Legacy business resources may also remain accessible.')
   .replace('</main>','<section class="section"><div class="legal-copy"><h2>Trading research and market information</h2><p>Market Intelligence displays third-party market information through TradingView widgets. Quotes may be delayed, indicative or unavailable and may differ from your broker. The website does not execute trades or provide personal investment recommendations. Check information independently before making decisions. Trading involves risk of loss; historical results do not predict future performance. Strategy Studio is not yet publicly available.</p><p>Nothing in these terms limits statutory rights or liability where the law does not permit it.</p></div></section></main>');
 }
 // Keep the original legal content and canonical metadata; use only current navigation and styling.
 const head=old.match(/<head>[\s\S]*?<\/head>/)[0]
   .replace(/<link\b[^>]*rel="stylesheet"[^>]*>/g,'')
   .replace(/<script\b[^>]*src="\/assets\/site.js"[^>]*><\/script>/g,'')
   .replace(/<meta property="og:image"[^>]*>/g,'').replace(/<meta name="twitter:image"[^>]*>/g,'')
   .replace('</head>','<link rel="stylesheet" href="/trading-v16/style.css">'+legalStyle+'</head>');
 write(file,'<!doctype html><html lang="en-GB">'+head+'<body><a class="skip" href="#main-content">Skip to content</a>'+currentHeader+body+currentFooter+'</body></html>');
}


// Strategy Studio release preparation: independent app-specific notices,
// with existing website notices, legacy routes and protected functions preserved.
const appPolicies=[
 ['strategy-studio-privacy.html','Strategy Studio privacy notice','How Strategy Studio handles recordings, transcripts, local research and optional online services.'],
 ['strategy-studio-terms.html','Strategy Studio software terms','Responsible use and software terms for independent trading education and research.']
];
const appPolicyLinks='<a href="/strategy-studio-privacy.html">Strategy Studio privacy notice</a> · <a href="/strategy-studio-terms.html">Strategy Studio software terms</a>';
for(const [file,title,description] of appPolicies){
 const source=fs.readFileSync(path.join(tradingSource,file.replace('.html','.md')),'utf8');
 const body=md(source);
 const head='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' | Fashearn Labs</title><meta name="description" content="'+escape(description)+'"><link rel="canonical" href="https://fashearn.io/'+file+'"><link rel="icon" href="/assets/images/favicon.png"><link rel="stylesheet" href="/trading-v16/style.css">'+legalStyle+'</head>';
 write(file,'<!doctype html><html lang="en-GB">'+head+'<body><a class="skip" href="#main-content">Skip to content</a>'+currentHeader+'<main id="main-content"><article class="legal-copy"><h1>'+escape(title)+'</h1><p>Public edition · Pre-release information</p>'+body+'<p>'+appPolicyLinks+'</p></article></main>'+currentFooter+'</body></html>');
}
for(const [file,heading,copy] of [
 ['privacy/index.html','Strategy Studio desktop application','The separate application privacy notice explains local processing of educational recordings, transcripts, chart evidence, optional online imports and user-controlled external AI sharing.'],
 ['terms/index.html','Strategy Studio desktop application','Strategy Studio is intended for learning from trading courses, tutorials and recorded analysis. The separate software terms explain responsible use, permissions and research limitations.']
]){
 const original=fs.readFileSync(path.join(out,file),'utf8');
 if(!original.includes('</main>'))throw new Error('Missing legal page main: '+file);
 write(file,original.replace('</main>','<section class="section"><div class="legal-copy"><h2>'+heading+'</h2><p>'+copy+'</p><p>'+appPolicyLinks+'</p></div></section></main>'));
}
const studioPath='strategy-studio.html';
let studioPage=fs.readFileSync(path.join(out,studioPath),'utf8');
const oldIntro='Any market. Any timeframe. Your strategy. Turn trading tutorials, market commentary and chart demonstrations into evidence-led research. Capture what was said, what was shown and when it happened — then explore the strategy with your preferred AI assistant.';
if(!studioPage.includes(oldIntro))throw new Error('Product introduction changed; review required');
studioPage=studioPage.replace(oldIntro,'Any market. Any timeframe. Your strategy. Learn from trading courses, tutorials, webinars and recorded market analysis. Turn spoken explanations into timestamped transcripts where needed, capture the relevant charts and graphs, and explore the tutor’s strategy with your preferred AI assistant.');
studioPage=studioPage.replace('Use material you own or have permission to process, respecting applicable rights and platform terms.','Use supported local and online recordings you have the necessary rights or lawful authority to access, download and process, respecting applicable laws and platform terms. Source availability varies.');
studioPage=studioPage.replace('</main>','<section class="section"><h2>Responsible use and privacy</h2><p>Strategy Studio is an independent learning and research tool. It does not supply third-party recordings or grant permission to download them. '+appPolicyLinks+'</p></section></main>');
write(studioPath,studioPage);
const policySitemap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
write('sitemap.xml',policySitemap.replace('</urlset>',appPolicies.map(([file])=>'  <url><loc>https://fashearn.io/'+file+'</loc></url>').join('\n')+'\n</urlset>'));


// 5 December: certified Store release, still under the owner's publishing hold.
const releaseStatus='Microsoft Store certification passed. Free Windows edition awaiting publication.';
const tutorialPath='turn-trading-tutorial-into-strategy.html';
const tutorialLink='<a href="/'+tutorialPath+'">How to turn a trading tutorial into a testable strategy</a>';
for(const file of ['index.html','strategy-studio.html','software.html','about.html','research.html','tools.html','market-intelligence.html']){
 let html=fs.readFileSync(path.join(out,file),'utf8');
 html=html.replace(/Strategy Studio for Windows is coming soon\./g,'Strategy Studio for Windows has passed Microsoft Store certification.')
 .replace(/Strategy Studio is coming soon\./g,releaseStatus)
 .replace(/Public edition coming soon\./g,'Microsoft Store certification passed; publication pending.')
 .replace(/<strong>Coming soon<\/strong> · Private Windows installer and AI-assisted research workflow tested\. Final public release preparations are underway\. No purchase or download available yet\./g,'<strong>'+releaseStatus+'</strong> No public download is available yet.')
 .replace(/Strategy Studio, coming soon,/g,'Strategy Studio, certified for the Microsoft Store,')
 .replace(/A separate public Windows edition is under review\. There is no public download, purchase or release date at present\./g,'The Windows edition has passed Microsoft Store certification. Publication is pending; no public download is available yet.')
 .replace(/Public edition under consideration\./g,'Microsoft Store certification passed; publication pending.')
 .replace(/Public edition under preparation\./g,'Microsoft Store certification passed; publication pending.')
 .replace(/Strategy Studio is coming soon; no software purchase, licence or download is offered at this stage\./g,'Strategy Studio has passed Microsoft Store certification; no public download or purchase is offered yet.')
 .replace(/Strategy Studio is being developed to help/g,'Strategy Studio is designed to help');
 if(file==='index.html'||file==='strategy-studio.html'||file==='software.html'){
   const intro='<section class="section" aria-label="Release status"><h2>Strategy Studio — Windows edition</h2><p><strong>'+releaseStatus+'</strong></p><p>Turn authorised trading courses, tutorials and recorded analysis into timestamped transcripts and original chart evidence. Internet access is needed to set up the speech recognition runtime and download models. No paid AI subscription is required by Strategy Studio.</p><p>'+tutorialLink+'</p></section>';
   if(!html.includes('</main>'))throw new Error('Missing page main: '+file);
   if(file==='index.html'){
     const cta='<a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a>';
     if(!html.includes(cta))throw new Error('Homepage product link missing');
     html=html.replace(cta,'<p class="note"><strong>'+releaseStatus+'</strong></p>'+cta);
   }
   html=html.replace('</main>',intro+'</main>');
 }
 if(file==='research.html')html=html.replace('</main>','<section class="section"><h2>Trading research guide</h2><p>'+tutorialLink+'</p></section></main>');
 write(file,html);
}
const articleTitle='How to turn a trading tutorial into a testable strategy';
const articleDesc='A practical four-step workflow for preserving spoken trading rules and original chart evidence, checking uncertainty and planning an independent test.';
const articleHead='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+articleTitle+' | Fashearn Labs</title><meta name="description" content="'+articleDesc+'"><link rel="canonical" href="https://fashearn.io/'+tutorialPath+'"><link rel="icon" href="/assets/images/favicon.png"><link rel="stylesheet" href="/trading-v16/style.css">'+legalStyle+'</head>';
const articleBody='<article class="legal-copy"><h1>'+articleTitle+'</h1><p>A trading tutorial can contain an interesting idea without specifying every rule needed to test it. Keep the evidence separate from your interpretation.</p><h2>1. Preserve the explanation</h2><p>Choose an authorised recording or course. Create a timestamped transcript of the spoken explanation, then note where the tutor describes a setup, entry, exit or invalidation. Review unclear speech against the recording.</p><h2>2. Capture the matching chart</h2><p>Keep the original chart frames around each important timestamp. Record the instrument, timeframe and visible price context where available. Do not infer unreadable values or treat a later chart as evidence of what was known earlier.</p><h2>3. Separate stated rules from assumptions</h2><p>For an illustrative breakout-and-retest setup, ask whether the tutor defines the breakout level, how a retest is recognised, the entry trigger, stop placement and exit condition. Mark missing rules as unknown instead of inventing them. If using an AI assistant, ask it to cite the transcript times and chart frames for each proposed rule.</p><h2>4. Plan an independent test</h2><p>Define the rules before reviewing outcomes. Use historical data appropriate to the instrument, account for spread, fees and slippage, and reserve unseen data to check whether results generalise. A few selected examples or a successful backtest do not demonstrate a lasting edge.</p><h2>How Strategy Studio helps</h2><p>Strategy Studio for Windows brings transcription, original chart evidence and an exportable research package into one guided workflow. Use supported recordings that you have lawful authority to process. Review the evidence with your preferred AI assistant; nothing is automatically uploaded to an external AI assistant. The application has passed Microsoft Store certification and is awaiting publication.</p><p><a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a> <a href="/research.html">Research and analysis tools</a></p><p>Independent educational information, not a trading recommendation.</p></article>';
write(tutorialPath,'<!doctype html><html lang="en-GB">'+articleHead+'<body><a class="skip" href="#main-content">Skip to content</a>'+currentHeader+'<main id="main-content">'+articleBody+'</main>'+currentFooter+'</body></html>');
const analyticsText='<section class="section"><div class="legal-copy"><h2>Website analytics</h2><p>We use Cloudflare Web Analytics to understand website visits, referring websites, page popularity, approximate country, browser and performance. Cloudflare describes this service as privacy-first and does not use cookies or local storage for analytics. Browser-based measurements are sent to Cloudflare for aggregated reporting. See <a href="https://www.cloudflare.com/privacypolicy/">Cloudflare privacy policy</a> and <a href="https://developers.cloudflare.com/web-analytics/">Web Analytics information</a>. These measurements are separate from locally processed Strategy Studio research files.</p></div></section>';
for(const file of ['privacy/index.html','cookies/index.html']){
 const html=fs.readFileSync(path.join(out,file),'utf8');write(file,html.replace('</main>',analyticsText+'</main>'));
}
const releaseMap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
write('sitemap.xml',releaseMap.replace('</urlset>','  <url><loc>https://fashearn.io/'+tutorialPath+'</loc><lastmod>2026-12-05</lastmod></url>\n</urlset>'));
// Preserve legacy business routes; never blanket-redirect them to unrelated trading pages.


// Public launch overlay. Merge ONLY after the owner publishes and the Store listing is available.
const storeURL='https://apps.microsoft.com/detail/9N9ZDQQ6VQWB';
const liveStatus='Available free on the Microsoft Store for Windows.';
const storeButton='<a class="primary" href="'+storeURL+'">Get Strategy Studio free</a>';
for(const file of ['index.html','strategy-studio.html','software.html','about.html','research.html','tools.html','market-intelligence.html',tutorialPath,'terms/index.html','strategy-studio-privacy.html','strategy-studio-terms.html']){
 let html=fs.readFileSync(path.join(out,file),'utf8');
 html=html.replaceAll(releaseStatus,liveStatus)
 .replaceAll('Microsoft Store certification passed; publication pending.',liveStatus)
 .replaceAll('Strategy Studio for Windows has passed Microsoft Store certification.','Strategy Studio for Windows is available free on the Microsoft Store.')
 .replaceAll('Strategy Studio, certified for the Microsoft Store,','Strategy Studio, available on the Microsoft Store,')
 .replaceAll('The Windows edition has passed Microsoft Store certification. Publication is pending; no public download is available yet.',liveStatus)
 .replaceAll('The application has passed Microsoft Store certification and is awaiting publication.',liveStatus)
 .replaceAll('Strategy Studio has passed Microsoft Store certification; no public download or purchase is offered yet.','Strategy Studio is available free through the Microsoft Store.')
 .replaceAll(' No public download is available yet.','')
 .replaceAll('Strategy Studio is not yet publicly available.','Strategy Studio is available free through the Microsoft Store.')
 .replaceAll('No purchases or software downloads are offered.','Software downloads are provided through the Microsoft Store; no purchases are processed on this website.')
 .replaceAll('Public edition · Pre-release information','Windows public edition')
 .replaceAll('A demonstration is planned.','');
 if(['index.html','strategy-studio.html','software.html'].includes(file)){
   const marker='<strong>'+liveStatus+'</strong></p>';
   if(!html.includes(marker))throw new Error('Launch status missing: '+file);
   html=html.replace(marker,marker+storeButton);
 }
 if(file===tutorialPath)html=html.replace('<a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a>',storeButton+' <a href="/strategy-studio.html">Explore Strategy Studio</a>');
 write(file,html);
}



// 5 December: owner verified the corrected Store app opens and authorized download restoration.
// Full workflow case-study acceptance remains in progress.
const testedPath='tested-strategies.html';
const casePath='tested-strategies/001-gold-golden-cross.html';
const testedLink='<a href="/'+testedPath+'">Tested Strategies</a>';
const caseLink='<a href="/'+casePath+'">001 · Gold futures — 50/200 SMA crossover</a>';
const researchHeader=currentHeader.replace('</nav>',testedLink+'</nav>');
if(researchHeader===currentHeader)throw Error('Research navigation insertion failed');
const researchPage=(file,title,description,body)=>{
 const head='<head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+escape(title)+' | Fashearn Labs</title><meta name="description" content="'+escape(description)+'"><link rel="canonical" href="https://fashearn.io/'+file+'"><link rel="icon" href="/assets/images/favicon.png"><link rel="stylesheet" href="/trading-v16/style.css">'+legalStyle+'</head>';
 write(file,'<!doctype html><html lang="en-GB">'+head+'<body><a class="skip" href="#main-content">Skip to content</a>'+researchHeader+'<main id="main-content">'+body+'</main>'+currentFooter+'</body></html>');
};
researchPage(testedPath,'Tested Strategies — independent trading research','Independent investigations of trading strategies, reported claims, documented test conditions and actual results.',
'<section class="page-intro"><div class="eyebrow">STRATEGY STUDIO · INDEPENDENT RESEARCH</div><h1>Tested Strategies</h1><p>Don’t just watch trading strategies. Investigate them.</p><p>We examine published trading ideas and our own research using documented rules, market data and reproducible tests. Our aim is to publish two or three investigations a week when the evidence is ready.</p><a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a></section><section class="section"><h2>Research investigations</h2><div class="studio-grid"><article class="card"><div class="eyebrow">CASE 001 · RESEARCH IN PROGRESS</div><h3>'+caseLink+'</h3><p>Source: CodeTrading. A published gold futures moving-average strategy, with reported backtest results to investigate. No independent result yet.</p></article></div></section><section class="section"><h2>Our research standard</h2><p>Each investigation will identify the original source, distinguish the presenter’s stated rules from our assumptions, record the instrument, period, data source and costs, and report both favourable and unfavourable outcomes. Where possible, we will compare strategies using equivalent conditions and separate backtests from forward demo results. Missing data and incomplete rules remain explicitly unresolved.</p><p>We assess the evidence, not the person. We welcome corrections and will update findings transparently. Published research is educational, not a recommendation to trade. Past performance does not guarantee future results.</p><p><a href="/turn-trading-tutorial-into-strategy.html">Read our research workflow</a> · <a href="/about.html">Contact and corrections</a></p></section>');
researchPage(casePath,'Case 001 — Gold futures 50/200 SMA crossover','Research in progress: independent investigation of a published gold futures moving-average strategy.',
'<article class="legal-copy"><p><a href="/tested-strategies.html">← All investigations</a></p><div class="eyebrow">CASE 001 · RESEARCH IN PROGRESS</div><h1>Gold futures — 50/200 SMA crossover</h1><p>Opened 5 December 2026. No independent backtest results are available yet.</p><h2>Original source</h2><p>CodeTrading, <a href="https://www.youtube.com/watch?v=6l2irMURKzQ">I Tested 5 AI Trading Models. A Simple Rule Beat Them All</a>, published 16 October 2026. The following details are attributed to the video’s published description, not yet verified against a Strategy Studio evidence package.</p><h2>Published rules</h2><p>Gold futures (GC), hourly bars, long only. Enter when the 50-period simple moving average crosses above the 200-period average; exit on the reverse crossover. No stop-loss or take-profit rule is specified.</p><h2>Reported results — not our findings</h2><p>The source describes a test from October 2023 to October 2026, starting at $10,000, with modeled fees. It reports a 67.1% return, 51 trades, 45.1% winning trades, a 2.23 profit factor and a 25% maximum drawdown.</p><h2>Independent test plan</h2><p>Review the source rules and identify sizing, execution, contract rollover, cost and data assumptions. Obtain appropriate GC historical data; spot gold XAU/USD is a different instrument and must be labeled as a separate comparison. Freeze the rules before testing and report the actual coverage, assumptions and limitations. Compare to a suitable baseline and our own research only under equivalent conditions.</p><h2>Our findings</h2><p>Pending. No strategy performance, replication success, or conclusion about the presenter has been established.</p><h2>Evidence and corrections</h2><p>Strategy Studio evidence and our test methodology will be documented when available. We will use original charts and analysis, with source references and any necessary permissions for reproduced material. Research is educational and does not constitute a recommendation to trade.</p><p><a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a></p></article>');
for(const file of ['index.html','strategy-studio.html','software.html','about.html','research.html','tools.html','market-intelligence.html',tutorialPath,'privacy/index.html','cookies/index.html','terms/index.html','strategy-studio-privacy.html','strategy-studio-terms.html']){
 let html=fs.readFileSync(path.join(out,file),'utf8');
 if(!html.includes('</nav>'))throw Error('Missing page navigation: '+file);
 html=html.replace('</nav>',testedLink+'</nav>');
 if(['index.html','research.html','strategy-studio.html'].includes(file)){
  html=html.replace('</main>','<section class="section"><h2>Tested Strategies</h2><p>Follow our independent investigations of trading ideas, published claims and our own strategies. See the evidence and actual findings as each investigation is completed.</p><p><a href="/tested-strategies.html">Explore Tested Strategies →</a></p></section></main>');
 }
 write(file,html);
}
const testedMap=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
write('sitemap.xml',testedMap.replace('</urlset>',[testedPath,casePath].map(f=>'  <url><loc>https://fashearn.io/'+f+'</loc><lastmod>2026-12-05</lastmod></url>').join('\n')+'\n</urlset>'));


// 7 December 2026: owner confirmed full Microsoft Store workflow acceptance.
// Keep the public launch overlay active, including the official Store download buttons.
for(const file of ['index.html','strategy-studio.html','software.html',tutorialPath]){
 const html=fs.readFileSync(path.join(out,file),'utf8');
 if(!html.includes(storeButton))throw Error('Missing official Store button: '+file);
 if(html.includes('Downloads temporarily paused'))throw Error('Stale maintenance notice: '+file);
}

// 7 December: official launch video, with compact layout and opt-in YouTube player.
write('assets/studio-demo.js',"document.addEventListener('DOMContentLoaded',()=>{const button=document.getElementById('studio-video-load'),region=document.getElementById('studio-video-frame');if(!button||!region)return;let frame=null;button.addEventListener('click',()=>{if(frame){frame.remove();frame=null;button.textContent='Play demonstration';button.setAttribute('aria-expanded','false');return;}frame=document.createElement('iframe');frame.title='Strategy Studio official demonstration';frame.src='https://www.youtube-nocookie.com/embed/BdMRQBs19cI?rel=0&autoplay=1';frame.style.cssText='display:block;width:100%;aspect-ratio:16/9;border:0;border-radius:10px;margin-top:16px';frame.allow='accelerometer; autoplay; encrypted-media; gyroscope; picture-in-picture; web-share';frame.allowFullscreen=true;frame.referrerPolicy='strict-origin-when-cross-origin';region.appendChild(frame);button.textContent='Close video';button.setAttribute('aria-expanded','true');});});\n");
write('assets/studio-demo.css',".launch-actions{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:12px 0 16px}.launch-actions a,.studio-demo-actions a,.studio-demo-actions button{display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;margin:0;line-height:1.4;text-decoration:none}.studio-demo-panel{scroll-margin-top:24px;margin:26px 0 30px;padding:clamp(18px,3vw,30px);background:var(--panel);border:1px solid var(--line);border-radius:16px}.studio-demo-panel h2{margin:8px 0}.studio-demo-panel p{margin:8px 0}.studio-demo-actions{display:flex;flex-wrap:wrap;align-items:center;gap:10px;margin:16px 0 10px}.studio-demo-actions button{cursor:pointer;border:0;font:inherit;font-weight:700}.studio-demo-privacy{font-size:12px;line-height:1.6;opacity:.85}.studio-demo-panel .eyebrow{letter-spacing:.09em}@media(max-width:390px){.launch-actions a{white-space:normal;text-align:center}.studio-demo-actions a,.studio-demo-actions button{white-space:normal}}");
{
 const file='strategy-studio.html';
 let html=fs.readFileSync(path.join(out,file),'utf8');
 const marker='<figure class="product-shot">';
 if(!html.includes(marker))throw Error('Strategy Studio demo placement missing');
 html=html.replace(marker,"<section class=\"studio-demo-panel\" id=\"demo\" aria-labelledby=\"studio-demo-heading\"><div class=\"eyebrow\">OFFICIAL DEMONSTRATION · 1 MINUTE 10 SECONDS</div><h2 id=\"studio-demo-heading\">See Strategy Studio in action</h2><p>From a trading presentation to a structured, AI-assisted research package.</p><div class=\"studio-demo-actions\"><button type=\"button\" id=\"studio-video-load\" class=\"primary\" aria-controls=\"studio-video-frame\" aria-expanded=\"false\"><span aria-hidden=\"true\">▶&nbsp; </span>Play demonstration</button><a class=\"outline\" href=\"https://youtu.be/BdMRQBs19cI\" target=\"_blank\" rel=\"noopener noreferrer\">Watch on YouTube ↗</a></div><div id=\"studio-video-frame\"></div><p class=\"studio-demo-privacy\">Playing connects to YouTube, which may use cookies or similar technologies and receive device information. <a href=\"/cookies/\">Video choices</a> · <a href=\"https://policies.google.com/privacy\">Google privacy</a>.</p></section>"+marker);
 html=html.replace('</head>','<link rel="stylesheet" href="/assets/studio-demo.css"></head>');
 html=html.replace('</body>','<script src="/assets/studio-demo.js" defer></script></body>');
 if(!html.includes(storeButton))throw Error('Store CTA missing on product page');
 write(file,html);
 const home='index.html';
 let homepage=fs.readFileSync(path.join(out,home),'utf8');
 const cta='<a class="primary" href="/strategy-studio.html">Explore Strategy Studio</a>';
 const freeTool='<a class="outline" href="/tools.html">Try a free tool</a>';
 const original=storeButton+cta+freeTool;
 if(!homepage.includes(original))throw Error('Missing homepage CTA group');
 homepage=homepage.replace(original,'<div class="launch-actions">'+storeButton+cta+'<a class="outline" href="/strategy-studio.html#demo">▶ Watch the demo</a>'+freeTool+'</div>');
 homepage=homepage.replace('</head>','<link rel="stylesheet" href="/assets/studio-demo.css"></head>');
 write(home,homepage);
}

// 8 December 2026: independent ORB evidence review. Preserve the previous case and publish no untested performance numbers.
write('assets/tested-strategies.css',"\n.research-case{max-width:880px;margin:auto}.research-case h1{font-size:clamp(30px,4vw,46px);line-height:1.14;letter-spacing:-.035em;margin:12px 0}.research-case h2{font-size:clamp(21px,2.5vw,27px);margin:0 0 14px}.research-case h3{font-size:17px;margin:0 0 8px}.research-case p{line-height:1.65;margin:8px 0}.research-case .section{padding:28px 0}.research-case .rc-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px}.research-case .rc-metrics{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px;margin:20px 0}.research-case .rc-metric,.research-case .rc-panel{border:1px solid var(--line);background:var(--panel);border-radius:12px;padding:18px;min-width:0}.research-case .rc-metric strong{display:block;color:var(--mint);font-size:25px;line-height:1.2}.research-case .rc-small{font-size:13px;color:#aabcc8}.research-case .rc-status{font-size:12px;letter-spacing:.04em;padding:5px 9px;border:1px solid #776944;border-radius:6px;color:#efce91;display:inline-block}.research-case .rc-meta{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;margin:12px 0;color:#aabcc8;font-size:13px}.research-case .rc-actions{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:14px 0}.research-case .rc-actions a{margin:0;display:inline-block;text-decoration:none}.research-case .rc-step{color:var(--mint);font-size:12px;font-weight:700;letter-spacing:.1em}.research-case .rc-evidence{display:grid;grid-template-columns:80px 1fr;gap:12px;padding:14px 0;border-top:1px solid var(--line)}.research-case .rc-time{font-weight:700;color:var(--mint);font-variant-numeric:tabular-nums}.research-case .rc-evidence p{margin:0 0 6px}.research-case .rc-table{overflow-x:auto}.research-case table{width:100%;border-collapse:collapse;font-size:14px}.research-case th,.research-case td{text-align:left;vertical-align:top;border-bottom:1px solid var(--line);padding:11px 8px}.research-case .rc-good{color:var(--mint)}.research-case .rc-unknown{color:#efce91}.research-case .rc-callout{border-left:3px solid var(--mint);padding:4px 16px;margin:18px 0}.research-case details{border-top:1px solid var(--line);padding:12px 0}.research-case summary{cursor:pointer;font-weight:700}.research-case .rc-library-card{margin:14px 0}.research-case .rc-library-card h3{font-size:22px}.research-case .rc-library-card a{overflow-wrap:anywhere}.research-case .rc-archive{margin-top:18px}.research-case .rc-progress{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:10px;margin:18px 0}.research-case .rc-progress div{border-top:2px solid var(--line);padding:9px 0;font-size:13px}.research-case .rc-progress .rc-done{border-color:var(--mint)}.research-case .rc-progress .rc-next{border-color:#d5af68}@media(max-width:600px){.research-case .rc-grid,.research-case .rc-metrics{grid-template-columns:repeat(2,minmax(0,1fr))}.research-case .rc-metric,.research-case .rc-panel{padding:13px}.research-case .rc-evidence{grid-template-columns:60px 1fr}.research-case .rc-metric strong{font-size:22px}}@media(max-width:380px){.research-case .rc-grid{grid-template-columns:1fr}.research-case .rc-progress{grid-template-columns:1fr}}\n");
{
 const orbPath="tested-strategies/002-gold-opening-range-breakout.html";
 researchPage(orbPath,'Does the 15-minute gold opening range breakout work?','Independent review of Trade with Pat’s XAU/USD opening range breakout: two Strategy Studio evidence passes, 72 captured frames, explicit rules and unknowns. Backtest pending.',"<article class=\"research-case\"><p class=\"rc-small\"><a href=\"/tested-strategies.html\">← All investigations</a></p><div class=\"eyebrow\">CASE 002 · INDEPENDENT STRATEGY REVIEW</div><h1>Does the 15-minute gold opening range breakout work?</h1><p>Trade with Pat’s four-step XAU/USD scalping strategy — from the original explanation to a structured, testable research question.</p><div class=\"rc-meta\"><span class=\"rc-status\">Evidence review complete · testing pending</span><span>8 December 2026</span><span>XAU/USD · D1 / M15 / M5</span></div><div class=\"rc-actions\"><a class=\"primary\" href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA\" target=\"_blank\" rel=\"noopener noreferrer\">Watch the original video ↗</a><a class=\"outline\" href=\"/strategy-studio.html\">Explore Strategy Studio</a></div>\n<div class=\"rc-metrics\"><div class=\"rc-metric\"><strong>1</strong><span class=\"rc-small\">Transcription</span></div><div class=\"rc-metric\"><strong>2</strong><span class=\"rc-small\">Evidence passes</span></div><div class=\"rc-metric\"><strong>72</strong><span class=\"rc-small\">Captured frames</span></div><div class=\"rc-metric\"><strong>169</strong><span class=\"rc-small\">Transcript segments</span></div></div>\n<div class=\"rc-progress\"><div class=\"rc-done\">01 · Evidence captured</div><div class=\"rc-done\">02 · Rules reviewed</div><div class=\"rc-next\">03 · Independent test next</div></div>\n<div class=\"rc-callout\"><h3>Our preliminary finding</h3><p>The opening range, candle-close breakout and retest provide a clear entry framework. The presenter also describes discretionary grid-basket entries with potentially larger positions. The full risk-management rules are not specified sufficiently in this video for a faithful replication. No independent profitability result has yet been established.</p></div>\n<section class=\"section\"><h2>Original source</h2><p><strong>Presenter/channel:</strong> Trade with Pat<br><strong>Video:</strong> <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA\" target=\"_blank\" rel=\"noopener noreferrer\">The ULTIMATE Gold Scalping Strategy (15 Minute ORB)</a><br><strong>Recording duration:</strong> 10 minutes 19 seconds.</p><p>We reviewed the supplied Strategy Studio transcript and captured frames, not the original broker records. The evidence files identify the same source video; independent source-video authentication has not been completed. This investigation is independent and is not endorsed by the presenter.</p></section>\n<section class=\"section\"><h2>How we used Strategy Studio</h2><p>One transcript was generated and reviewed with an AI assistant. We followed its initial timestamp recommendations, then asked for a second targeted capture to resolve missing visual details.</p><div class=\"rc-grid\"><div class=\"rc-panel\"><div class=\"rc-step\">PASS 01 · 36 FRAMES</div><h3>Establish the strategy</h3><p>Opening range, additional positions and the first reported live short example.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=103s\" target=\"_blank\" rel=\"noopener noreferrer\">01:43 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=325s\" target=\"_blank\" rel=\"noopener noreferrer\">05:25 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=461s\" target=\"_blank\" rel=\"noopener noreferrer\">07:41 ↗</a></p></div><div class=\"rc-panel\"><div class=\"rc-step\">PASS 02 · 36 FRAMES</div><h3>Resolve missing details</h3><p>At the AI assistant’s suggestion, capture the initial long stop/target, demand-zone selection and second reported trade with partial profit-taking.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=222s\" target=\"_blank\" rel=\"noopener noreferrer\">03:42 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=288s\" target=\"_blank\" rel=\"noopener noreferrer\">04:48 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=558s\" target=\"_blank\" rel=\"noopener noreferrer\">09:18 ↗</a></p></div></div><p class=\"rc-small\">The transcript files in both ZIPs have identical SHA-256 hashes. There were 72 frame captures across six galleries; the capture windows overlap, so this is not a count of 72 unique moments. Timestamps below link directly to the source video for context.</p></section>\n<section class=\"section\"><h2>The four-step strategy</h2><div class=\"rc-grid\"><div class=\"rc-panel\"><div class=\"rc-step\">01 · M15</div><h3>Establish the range</h3><p>Mark the high and low of the 09:30–09:45 Eastern time candle after it closes.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=81s\" target=\"_blank\" rel=\"noopener noreferrer\">01:21–02:02 ↗</a></p></div><div class=\"rc-panel\"><div class=\"rc-step\">02 · M5</div><h3>Confirm the breakout</h3><p>Wait for a five-minute candle to break and close outside the range; a wick alone is insufficient.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=133s\" target=\"_blank\" rel=\"noopener noreferrer\">02:13–03:15 ↗</a></p></div><div class=\"rc-panel\"><div class=\"rc-step\">03 · M5</div><h3>Enter on the retest</h3><p>Long at the upper boundary after an upside break; short at the lower boundary after a downside break. Retest confirmation is mentioned, but its precise definition is unclear.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=195s\" target=\"_blank\" rel=\"noopener noreferrer\">03:15–04:11 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=381s\" target=\"_blank\" rel=\"noopener noreferrer\">06:21–06:38 ↗</a></p></div><div class=\"rc-panel\"><div class=\"rc-step\">04 · DISCRETIONARY</div><h3>Consider backup entries</h3><p>If price moves adversely, consider other support, resistance, demand, supply or flip zones; potentially enter with larger positions. Exact basket limits are not specified.</p><p><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=251s\" target=\"_blank\" rel=\"noopener noreferrer\">04:11–05:41 ↗</a></p></div></div><p>In his reported short examples the presenter uses a daily downtrend as a directional filter and ignores an upward breakout. The objective trend definition is unknown. <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=361s\" target=\"_blank\" rel=\"noopener noreferrer\">06:01–06:16 ↗</a> · <a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=412s\" target=\"_blank\" rel=\"noopener noreferrer\">06:52–07:04 ↗</a></p></section>\n<section class=\"section\"><h2>Evidence review — matched to the source</h2><p>These are observations of the supplied captured frames and spoken explanation, not reconstructed trades. Each timestamp opens the relevant section of the original video.</p>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=103s\" target=\"_blank\" rel=\"noopener noreferrer\">01:43 ↗</a></div><div><h3>Opening range marked</h3><p>The frame shows labelled upper and lower range boundaries, supporting the stated 15-minute range construction.</p><p class=\"rc-small\">Exact chart-feed prices are not established.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=143s\" target=\"_blank\" rel=\"noopener noreferrer\">02:23 ↗</a></div><div><h3>Breakout confirmation</h3><p>The five-minute chart retains the range; the on-screen instruction is to wait for a break and close.</p><p class=\"rc-small\">A boundary touch or wick is not a confirmed breakout.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=222s\" target=\"_blank\" rel=\"noopener noreferrer\">03:42 ↗</a></div><div><h3>Initial long and illustrated target</h3><p>The chart position tool illustrates a long entry after a retest, with a displayed risk/reward ratio of about 2R. The example target and stop are subsequently adjusted.</p><p class=\"rc-small\">The illustration is not an actual fill or a mandatory 2R target rule.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=227s\" target=\"_blank\" rel=\"noopener noreferrer\">03:47 ↗</a></div><div><h3>Stop below the opening range</h3><p>The chart explicitly labels the stop below the range. Later frames show the presenter considering re-entry instead.</p><p class=\"rc-small\">The stop buffer, universal short-stop rule and mandatory final loss limit are unknown.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=288s\" target=\"_blank\" rel=\"noopener noreferrer\">04:48 ↗</a></div><div><h3>Demand and support</h3><p>The lower opening-range boundary is described as support and a demand area; the presenter considers a larger backup entry.</p><p class=\"rc-small\">No numerical zone-selection or sizing algorithm is specified.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=325s\" target=\"_blank\" rel=\"noopener noreferrer\">05:25 ↗</a></div><div><h3>Further entries and potential recovery</h3><p>Marked zones and projected arrows illustrate a third entry with larger size and a hypothetical recovery.</p><p class=\"rc-small\">The projection is not a realised return; maximum exposure and whether earlier trades remain open are unclear.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=365s\" target=\"_blank\" rel=\"noopener noreferrer\">06:05 ↗</a></div><div><h3>Daily directional bias</h3><p>A daily chart with a descending trendline supports the speaker’s stated preference for shorts in the examples.</p><p class=\"rc-small\">The trend-selection rule is not objectively defined.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=466s\" target=\"_blank\" rel=\"noopener noreferrer\">07:46 ↗</a></div><div><h3>First reported short outcome</h3><p>The frame labels the illustrated target as hit following a downside break and retest.</p><p class=\"rc-small\">The chart replay and annotation do not independently verify broker executions or realised profit.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=501s\" target=\"_blank\" rel=\"noopener noreferrer\">08:21 ↗</a></div><div><h3>Grid-basket approach</h3><p>The presenter explicitly refers to his grid baskets; prior frames show additional higher price zones for short entries.</p><p class=\"rc-small\">The video directs viewers to further explanations. A complete basket replication is not yet possible.</p></div></div>\n<div class=\"rc-evidence\"><div class=\"rc-time\"><a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=553s\" target=\"_blank\" rel=\"noopener noreferrer\">09:13 ↗</a></div><div><h3>Second reported short: partial exit</h3><p>The frame labels partial profit-taking; the speaker is uncertain about precisely where he took partial profit. Later frames illustrate the target being hit.</p><p class=\"rc-small\">Partial fraction, exact price, actual execution and realised return are unknown.</p></div></div>\n</section>\n<section class=\"section\"><h2>What is established — and what remains unknown</h2><div class=\"rc-table\"><table><thead><tr><th>Component</th><th>Evidence status</th></tr></thead><tbody><tr><td>XAU/USD, 09:30–09:45 Eastern range, M5 break and close, boundary retest</td><td class=\"rc-good\">Explicit framework; visually supported</td></tr><tr><td>Daily directional preference</td><td class=\"rc-good\">Described in short examples</td></tr><tr><td>Initial long stop below range; approximately 2R target</td><td>Illustrated examples; not universal rules</td></tr><tr><td>Additional entries and potential larger sizes</td><td class=\"rc-good\">Explicit discretionary approach</td></tr><tr><td>Retest trigger/tolerance, objective trend definition, session cut-off, fixed stop buffer and target calculation</td><td class=\"rc-unknown\">Unknown</td></tr><tr><td>Position sizing, exact number and spacing of backup entries, partial exit rules, final basket stop and maximum total exposure</td><td class=\"rc-unknown\">Unknown</td></tr></tbody></table></div></section>\n<section class=\"section\"><h2>Reported performance versus independent results</h2><div class=\"rc-grid\"><div class=\"rc-panel\"><div class=\"rc-step\">PRESENTER'S STATEMENTS</div><h3>Reported performance</h3><p>20 consecutive winning trades (<a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=0s\" target=\"_blank\" rel=\"noopener noreferrer\">00:00 ↗</a>); 15-year and six-year backtests (<a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=49s\" target=\"_blank\" rel=\"noopener noreferrer\">00:49 ↗</a>); third-party verification (<a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=66s\" target=\"_blank\" rel=\"noopener noreferrer\">01:06 ↗</a>). The speaker also warns that trading is risky and past results do not guarantee future results (<a href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t=58s\" target=\"_blank\" rel=\"noopener noreferrer\">00:58 ↗</a>).</p></div><div class=\"rc-panel\"><div class=\"rc-step\">FASHEARN LABS</div><h3>Independent results</h3><p class=\"rc-unknown\">Backtest pending</p><p>No independently verified trade count, win rate, return, profit factor or drawdown. No broker transaction records supplied. Examples and claims are not proof of profitability.</p></div></div></section>\n<section class=\"section\"><h2>Next: a fair independent test</h2><p>We will first define a reproducible test protocol. The full grid-basket strategy is distinct from a simplified opening-range test; the latter must not be represented as the presenter’s complete system.</p><div class=\"rc-grid\"><div class=\"rc-panel\"><div class=\"rc-step\">TEST A · PROPOSED</div><h3>Opening range and retest</h3><p>Isolate the entry framework. Specify fill rules, opposite-boundary stop with a defined buffer, session cut-off and 1R/2R/3R targets in advance. Fixed risk, no backup entries. These are our assumptions.</p></div><div class=\"rc-panel\"><div class=\"rc-step\">TEST B / C · FUTURE</div><h3>Trend and basket effects</h3><p>Compare an explicitly defined daily filter separately. Investigate the presenter’s additional grid-basket rules before attempting faithful replication. Do not assume a sizing multiplier or loss limit.</p></div></div><h3 style=\"margin-top:22px\">Data needed</h3><p>Historical XAU/USD M5 and M15, daily OHLC, ideally M1 or tick bid/ask data; correct New York daylight-saving alignment; realistic spreads, commissions, slippage and margin terms. Include losing, winning and no-trade sessions; resolve intrabar ambiguity conservatively and report assumptions.</p><p>Publish trade counts, win rate, net return, profit factor, drawdown, consecutive losses and maximum exposure once testing is completed. No parameters will be selected solely because they produce attractive historical results.</p></section>\n<section class=\"section\"><h2>Research transparency</h2><p>This review is based on one supplied transcript and two sets of captured original frames. Source timestamp links allow readers to compare the statements in context. We distinguish observations, presenter claims, our assumptions and unresolved rules. We welcome factual corrections at <a href=\"mailto:info@fashearn.io\">info@fashearn.io</a>. Research is educational, not a recommendation to trade.</p><div class=\"rc-actions\"><a class=\"primary\" href=\"https://apps.microsoft.com/detail/9N9ZDQQ6VQWB\">Get Strategy Studio free</a><a class=\"outline\" href=\"/tested-strategies.html\">All investigations</a></div></section></article>");
 researchPage(testedPath,'Tested Strategies — independent trading research','Independent trading strategy research: source evidence, transparent findings and reproducible tests.',"<article class=\"research-case\"><section class=\"page-intro\"><div class=\"eyebrow\">STRATEGY STUDIO · INDEPENDENT RESEARCH</div><h1>Tested Strategies</h1><p>Real strategies. Independent testing. Transparent findings.</p><p>We examine published trading ideas using timestamped source evidence, documented rules and independent tests. We publish favourable and unfavourable results, and leave missing rules explicitly unresolved.</p><div class=\"rc-actions\"><a class=\"primary\" href=\"/strategy-studio.html\">Explore Strategy Studio</a></div></section><section class=\"section\"><h2>Research library</h2><div class=\"rc-panel rc-library-card\"><div class=\"rc-meta\"><span class=\"rc-step\">CASE 002 · GOLD · XAU/USD</span><span class=\"rc-status\">Evidence reviewed · testing pending</span></div><h3><a href=\"/tested-strategies/002-gold-opening-range-breakout.html\">Does the 15-minute gold opening range breakout work?</a></h3><p class=\"rc-small\">Trade with Pat · 8 December 2026 · D1 / M15 / M5</p><p>A four-step opening range breakout and retest strategy with discretionary backup entries. We reviewed one transcript in two evidence passes, extracting the stated entry framework and identifying missing basket risk rules.</p><div class=\"rc-metrics\"><div class=\"rc-metric\"><strong>2</strong><span class=\"rc-small\">Evidence passes</span></div><div class=\"rc-metric\"><strong>72</strong><span class=\"rc-small\">Captured frames</span></div><div class=\"rc-metric\"><strong>169</strong><span class=\"rc-small\">Transcript segments</span></div><div class=\"rc-metric\"><strong style=\"font-size:18px\">Pending</strong><span class=\"rc-small\">Backtest</span></div></div><div class=\"rc-actions\"><a class=\"primary\" href=\"/tested-strategies/002-gold-opening-range-breakout.html\">Read the investigation →</a><a class=\"outline\" href=\"https://www.youtube.com/watch?v=9J2fkhpyHdA\" target=\"_blank\" rel=\"noopener noreferrer\">Original video ↗</a></div></div><details class=\"rc-archive\"><summary>Case 001 · Gold futures — 50/200 SMA crossover (earlier investigation)</summary><p>CodeTrading · Gold futures · H1. Earlier research entry, retained for continuity. Independent results are not yet available.</p><p><a href=\"/tested-strategies/001-gold-golden-cross.html\">Read the earlier investigation →</a></p></details></section><section class=\"section\"><h2>Our research standard</h2><p>We assess the evidence, not the person. Each investigation identifies its original source, distinguishes stated rules from our assumptions, documents test conditions and costs, and reports actual results and limitations. Backtests and forward demo results are kept separate. We welcome corrections and update findings transparently.</p><p>Research is educational, not a recommendation to trade. Past performance does not guarantee future results.</p><p><a href=\"/turn-trading-tutorial-into-strategy.html\">Our research workflow</a> · <a href=\"/about.html\">Contact and corrections</a></p></section></article>");
 for(const file of [orbPath,testedPath]){
   let html=fs.readFileSync(path.join(out,file),'utf8');
   html=html.replace('</head>','<link rel="stylesheet" href="/assets/tested-strategies.css"></head>');
   write(file,html);
 }
 const map=fs.readFileSync(path.join(out,'sitemap.xml'),'utf8');
 if(map.includes(orbPath))throw Error('Duplicate ORB sitemap entry');
 write('sitemap.xml',map.replace('</urlset>','  <url><loc>https://fashearn.io/'+orbPath+'</loc><lastmod>2026-12-08</lastmod></url>\n</urlset>'));
}

// Case 002 visual evidence: publish only the four selected review frames, not the evidence ZIP or transcript.
// New image assets are intentionally outside the protected historical baseline manifest.
{
 const orbFile='tested-strategies/002-gold-opening-range-breakout.html';
 const selection=[{"file":"orb-002-0143-range.webp","time":"01:43","sec":103,"pass":1,"title":"The opening range","alt":"Original video frame showing the marked range high and range low.","observation":"The chart labels the opening range boundaries, matching the stated range-construction step.","limit":"The precise chart-feed prices are not independently established."},{"file":"orb-002-0347-stop.webp","time":"03:47","sec":227,"pass":2,"title":"The initial stop","alt":"Original video frame with a long-position illustration and the label STOP LOSS BELOW THE RANGE.","observation":"The second evidence pass reveals the stop below the opening range and the illustrative reward-to-risk tool.","limit":"The example is not a universal stop or target rule, and it is not a confirmed fill."},{"file":"orb-002-0525-backup.webp","time":"05:25","sec":325,"pass":1,"title":"Backup entries and exposure","alt":"Original video frame showing multiple horizontal price zones and projected arrows.","observation":"The chart illustrates additional entry zones and a projected recovery after adverse price movement.","limit":"The position-size multiplier and maximum basket loss remain unknown; the projected move is hypothetical."},{"file":"orb-002-0746-outcome.webp","time":"07:46","sec":466,"pass":1,"title":"Reported short-trade outcome","alt":"Original video frame showing a short-position tool and the annotation TAKE PROFIT HIT.","observation":"The annotated chart is consistent with the stated downside breakout, retest and reported target outcome.","limit":"The chart illustration does not independently establish execution or realised profit."}];
 const assetDir='assets/images/';
 const imageRoot='assets/tested-strategies/case-002/';
 const present=selection.every(f=>fs.existsSync(path.join(repo,assetDir+f.file)));
 if(present){
   const styleFile='assets/tested-strategies.css';
   write(styleFile,fs.readFileSync(path.join(out,styleFile),'utf8')+"\n.research-case .rc-visual-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:20px 0}.research-case .rc-visual{margin:0;overflow:hidden;border:1px solid var(--line);border-radius:14px;background:var(--panel);display:flex;flex-direction:column}.research-case .rc-visual-image{display:block;background:#060b10}.research-case .rc-visual img{display:block;width:100%;height:auto;aspect-ratio:16/9;object-fit:contain}.research-case .rc-visual figcaption{padding:16px;flex:1}.research-case .rc-visual figcaption h3{margin:8px 0}.research-case .rc-visual figcaption p{font-size:14px}.research-case .rc-visual .rc-small{font-size:12px;line-height:1.55}.research-case .rc-visual .rc-source{border-top:1px solid var(--line);padding-top:10px;margin-top:12px}.research-case .rc-note-details{border:1px solid var(--line);background:var(--panel);border-radius:12px;padding:14px 18px}.research-case .rc-note-details summary{color:var(--mint)}.research-case .rc-note-details[open] summary{margin-bottom:12px}@media(max-width:650px){.research-case .rc-visual-grid{grid-template-columns:1fr}}");
   const figures=selection.map(f=>{
     const asset=imageRoot+f.file;
     write(asset,fs.readFileSync(path.join(repo,assetDir+f.file)));
     const source='https://www.youtube.com/watch?v=9J2fkhpyHdA&amp;t='+f.sec+'s';
     return '<figure class="rc-visual"><a class="rc-visual-image" href="/'+asset+'" target="_blank" rel="noopener" aria-label="Open full-resolution frame at '+escape(f.time)+'"><img src="/'+asset+'" width="1920" height="1080" loading="lazy" alt="'+escape(f.alt)+'"></a><figcaption><div class="rc-step">PASS 0'+f.pass+' · '+escape(f.time)+'</div><h3>'+escape(f.title)+'</h3><p>'+escape(f.observation)+'</p><p class="rc-small"><strong>Limitation:</strong> '+escape(f.limit)+'</p><p class="rc-small rc-source">Source: Trade with Pat, <cite>The ULTIMATE Gold Scalping Strategy (15 Minute ORB)</cite> · <a href="'+source+'" target="_blank" rel="noopener noreferrer">Watch at '+escape(f.time)+' ↗</a></p></figcaption></figure>';
   }).join('');
   const gallery='<section class="section" id="original-evidence"><h2>Original chart evidence</h2><p>Four selected frames from the two evidence passes, used to examine specific strategy rules and limitations. Select an image to inspect it at full resolution. The original frames are credited to the presenter and compressed for web delivery without changing their composition.</p><div class="rc-visual-grid">'+figures+'</div><p class="rc-small">Selected source frames reproduced for independent criticism and review. The source video and timestamps are linked for context. No affiliation or endorsement is implied.</p></section>';
   let html=fs.readFileSync(path.join(out,orbFile),'utf8');
   const marker='<section class="section"><h2>Evidence review — matched to the source</h2>';
   const next='<section class="section"><h2>What is established — and what remains unknown</h2>';
   const begin=html.indexOf(marker),end=html.indexOf(next,begin);
   if(begin<0||end<0)throw Error('Case 002 evidence placement missing');
   const previous=html.slice(begin,end).trimEnd();
   if(!previous.endsWith('</section>'))throw Error('Unexpected evidence section boundary');
   const detail=previous.slice(marker.length,-'</section>'.length);
   html=html.slice(0,begin)+gallery+'<section class="section"><h2>Detailed evidence review</h2><details class="rc-note-details"><summary>View all ten timestamped observations</summary>'+detail+'</details></section>'+html.slice(end);
   write(orbFile,html);
   const libFile='tested-strategies.html';
   let library=fs.readFileSync(path.join(out,libFile),'utf8');
   const anchor='<div class="rc-actions"><a class="primary" href="/tested-strategies/002-gold-opening-range-breakout.html">Read the investigation →</a>';
   if(!library.includes(anchor))throw Error('Case 002 library action missing');
   library=library.replace(anchor,'<p class="rc-small">Includes four original chart evidence frames with source timestamps.</p>'+anchor);
   write(libFile,library);
 }
}

// Case 002: concise section navigation and accessible free-download link.
{
 const file='tested-strategies/002-gold-opening-range-breakout.html';
 let html=fs.readFileSync(path.join(out,file),'utf8');
 const headings=[['The four-step strategy','strategy-rules'],['What is established — and what remains unknown','findings'],['Reported performance versus independent results','test-results'],['Next: a fair independent test','test-method']];
 for(const [heading,id] of headings){const from='<section class="section"><h2>'+heading+'</h2>';if(!html.includes(from))throw Error('Case navigation heading missing: '+heading);html=html.replace(from,'<section class="section" id="'+id+'"><h2>'+heading+'</h2>');}
 const actions='<a class="outline" href="/strategy-studio.html">Explore Strategy Studio</a>';
 if(!html.includes(actions))throw Error('Case CTA missing');
 html=html.replace(actions,actions+'<a class="outline" href="https://apps.microsoft.com/detail/9N9ZDQQ6VQWB">Get Strategy Studio free</a>');
 const marker='<div class="rc-metrics">';
 const links=[['strategy-rules','Strategy rules'],...(html.includes('id="original-evidence"')?[['original-evidence','Original evidence']]:[]),['findings','Findings'],['test-results','Test results'],['test-method','Test plan']];
 if(!html.includes(marker))throw Error('Case metric placement missing');
 html=html.replace(marker,'<nav aria-label="Investigation sections" class="rc-jump">'+links.map(([id,label])=>'<a href="#'+id+'">'+label+'</a>').join('')+'</nav>'+marker);
 write(file,html);
 const cssFile='assets/tested-strategies.css';
 write(cssFile,fs.readFileSync(path.join(out,cssFile),'utf8')+'\\n.research-case .rc-jump{display:flex;flex-wrap:wrap;gap:8px 18px;align-items:center;border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:12px 0;margin:18px 0;font-size:13px}.research-case .rc-jump a{color:var(--mint);white-space:nowrap}.research-case section[id]{scroll-margin-top:24px}');
}
