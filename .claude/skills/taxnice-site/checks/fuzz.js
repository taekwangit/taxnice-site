// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const root=''+ROOT+'/tools/';
for(const f of fs.readdirSync(root)){const p=await b.newPage();const errs=[];p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+root+f);
 await p.$$eval('details',d=>d.forEach(x=>x.open=true));
 const bad=new Set();
 const vals=['','0','1','7','99','1234','50000','999999','9999999','abc','-5','1.5','0.0001','００１'];
 for(let i=0;i<150;i++){
  await p.evaluate(({vals,i})=>{const r=n=>Math.floor(Math.random()*n);
   document.querySelectorAll('input,select').forEach(e=>{if(e.closest('[hidden]')||e.type==='hidden')return;
    if(e.type==='checkbox'){if(r(4)===0)e.click();}
    else if(e.type==='radio'){if(r(6)===0)e.click();}
    else if(e.type==='date'){if(r(5)===0){e.value=['','2020-02-29','2026-12-31','2025-01-01','1999-05-05','2030-01-01'][r(6)];e.dispatchEvent(new Event('input',{bubbles:true}));}}
    else if(e.tagName==='SELECT'){e.selectedIndex=r(e.options.length);e.dispatchEvent(new Event('change',{bubbles:true}));}
    else if(r(2)===0){e.value=vals[r(vals.length)];e.dispatchEvent(new Event('input',{bubbles:true}));}});
   document.querySelectorAll('button[type=button]').forEach(e=>{if(!e.closest('[hidden]')&&r(25)===0)e.click();});
  },{vals,i});
  const t=await p.evaluate(()=>document.querySelector('main').innerText.replace(/02-547-0524/g,''));
  for(const m of t.match(/NaN|undefined|Infinity|null|−\s*−|-[\d,]*\d/g)||[])bad.add(m);
 }
 console.log(f,'bad:',[...bad],'errors:',[...new Set(errs)]);await p.close();}
await b.close();})();
