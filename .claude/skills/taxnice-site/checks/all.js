// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');const fs=require('fs'),path=require('path');
(async()=>{const b=await chromium.launch();const root=''+ROOT+'/';
const pages=['index.html',...fs.readdirSync(root+'tools').map(f=>'tools/'+f)];
for(const pg of pages){const errs=[];let ov=[];
 for(const scheme of ['light','dark'])for(const w of [320,360,390,768,1024,1440]){
  const p=await b.newPage({viewport:{width:w,height:800},colorScheme:scheme});
  p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
  p.on('requestfailed',r=>{if(r.url().startsWith('file:'))errs.push('MISSING '+r.url())});
  await p.goto('file://'+root+pg);await p.waitForTimeout(150);
  const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)ov.push(scheme+w+':'+o);
  if(scheme==='light'&&w===1440){
   const links=await p.$$eval('a[href]',a=>a.map(x=>x.getAttribute('href')));
   for(const h of links){if(/^(https?:|tel:|mailto:)/.test(h))continue;const [f,hash]=h.split('#');const t=f?path.resolve(path.dirname(root+pg),f):root+pg;
    if(!fs.existsSync(t)){errs.push('BROKEN '+h);continue;}
    if(hash&&!new RegExp('id="'+hash+'"').test(fs.readFileSync(t,'utf8')))errs.push('NOANCHOR '+h);}
   const imgs=await p.$$eval('img',a=>a.filter(i=>!i.naturalWidth).map(i=>i.src));if(imgs.length)errs.push('IMG '+imgs);
   const ids=await p.$$eval('[id]',a=>{const s={},d=[];a.forEach(e=>{if(s[e.id])d.push(e.id);s[e.id]=1});return d});if(ids.length)errs.push('DUPID '+ids);
   const lab=await p.$$eval('input,select,textarea',a=>a.filter(e=>e.type!=='hidden'&&!e.labels?.length&&!e.getAttribute('aria-label')&&!e.getAttribute('aria-labelledby')).map(e=>e.id||e.name));if(lab.length)errs.push('NOLABEL '+lab);
   console.log(pg,'| title:',await p.title(),'| ext:',[...new Set(links.filter(h=>/^(https?:|tel:)/.test(h)))].join(' '));
  }
  await p.close();}
 console.log('   overflow',ov.length?ov:'none','| errors',[...new Set(errs)]);}
await b.close();})();
