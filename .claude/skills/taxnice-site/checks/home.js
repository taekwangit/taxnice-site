// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const U='file://'+ROOT+'/index.html';
// 1 widths x scheme: overflow, small tap targets, clipped text
for(const cs of ['light','dark'])for(const w of [320,360,412,600,641,700,860,861,1024,1440]){const p=await b.newPage({viewport:{width:w,height:740},colorScheme:cs});const e=[];p.on('pageerror',x=>e.push(x.message));await p.goto(U);
const r=await p.evaluate(()=>{const bad=[];document.querySelectorAll('a,button,select,input[type=text],textarea,.chips span').forEach(el=>{const q=el.getBoundingClientRect();if(!q.width)return;if(q.height<38&&!el.closest('footer')&&!el.closest('dl')&&!el.closest('p'))bad.push('small:'+el.textContent.trim().slice(0,12)+':'+Math.round(q.height));if(el.scrollWidth>el.clientWidth+1&&el.tagName!=='SELECT'&&el.tagName!=='TEXTAREA')bad.push('clip:'+el.textContent.trim().slice(0,12));});return {ov:document.documentElement.scrollWidth-innerWidth,bad}});
if(r.ov||r.bad.length||e.length)console.log(cs,w,JSON.stringify(r),e);await p.close();}
console.log('layout sweep done');
// 2 nav anchor: heading not hidden under sticky header
for(const w of [375,1440]){const p=await b.newPage({viewport:{width:w,height:740}});await p.goto(U);for(const id of ['quote','visit']){await p.click('nav a[href="#'+id+'"]');await p.waitForTimeout(700);console.log(w,id,await p.evaluate(id=>{const h=document.querySelector('header').getBoundingClientRect().bottom,t=document.querySelector('#'+id+' h2').getBoundingClientRect().top;return Math.round(t-h)},id));}await p.close();}
// 3 send button: clipboard denied -> fallback; all chips unchecked; memo text
{const c=await b.newContext({viewport:{width:375,height:740}});const p=await c.newPage();await p.route('https://open.kakao.com/**',r=>r.fulfill({body:'ok'}));await p.goto(U);
await p.evaluate(()=>{navigator.clipboard.writeText=()=>Promise.reject(new Error('x'))});
await p.click('label:has(#n1)');await p.click('label:has(#n4)');await p.fill('#memo','줄1\n줄2 <b>');
const [pop]=await Promise.all([c.waitForEvent('page'),p.click('#send')]);await p.waitForTimeout(300);
console.log('fallback hint:',await p.textContent('#hint'));console.log(JSON.stringify(await p.textContent('#out')));
console.log('send attrs',await p.$eval('#send',a=>[a.href,a.target,a.rel].join(' ')));await c.close();}
// 4 all kakao/tel/map links
{const p=await b.newPage();await p.goto(U);console.log([...new Set(await p.$$eval('a[href^=http],a[href^=tel]',a=>a.map(x=>x.getAttribute('href').slice(0,60)+(x.target?' [new]':''))))].join('\n'));
console.log('ids dup',await p.evaluate(()=>{const s={};document.querySelectorAll('[id]').forEach(e=>s[e.id]=(s[e.id]||0)+1);return Object.keys(s).filter(k=>s[k]>1)}));
console.log('leftover css .inc/.btn.navy used?',await p.evaluate(()=>[document.querySelectorAll('.inc').length,document.querySelectorAll('.btn.navy').length]));}
await b.close()})()
