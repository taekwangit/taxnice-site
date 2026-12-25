// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');const fs=require('fs');
(async()=>{const b=await chromium.launch();const root=''+ROOT+'/tools/';
for(const f of fs.readdirSync(root)){const errs=[];let ov=[];
 for(const w of [320,390,1440])for(const scheme of ['light','dark']){const p=await b.newPage({viewport:{width:w,height:800},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+root+f);
  await p.check('#yr-27',{force:true});const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)ov.push(w+':'+o);
  if(w===390&&scheme==='light'&&f==='labor-cost.html')await p.screenshot({path:TMP+'/yr-mob.png'});await p.close();}
 const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto('file://'+root+f);
 const snap=async()=>[await p.isChecked('#yr-27'),await p.textContent('#big'),await p.textContent('#lead'),await p.textContent('#yr-s')].join(' | ');
 console.log('==',f,'overflow',ov,'errors',errs);console.log('  26:',await snap());
 await p.check('#yr-27',{force:true});console.log('  27:',await snap());
 if(f==='labor-cost.html'){console.log('    ',await p.$$eval('#tb-c tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));console.log('    ',await p.$$eval('#tb-p tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));await p.fill('#pay','220');console.log('    warn',await p.textContent('#warn'),await p.isVisible('#warn'));}
 if(f==='ceo-pay.html')console.log('    ',await p.$$eval('#tb-p tr',r=>r.map(x=>x.innerText.replace('\t',': ')).slice(0,4).join(' / ')));
 if(f==='weekly-severance.html'){console.log('    hw',await p.inputValue('#hw'),await p.textContent('#hw-s'));await p.fill('#hw','12000');await p.check('#yr-26',{force:true});console.log('    custom kept',await p.inputValue('#hw'));await p.fill('#hw','10000');console.log('    warn',await p.textContent('#warn'));}
 if(f==='income-tax.html')console.log('    ',await p.textContent('#kid-l'),'|',await p.textContent('#dep-s'),'|',await p.textContent('#kid-s'));
 await p.close();
 // default by date
 const c=await b.newContext();const q=await c.newPage();await q.clock.install({time:new Date('2027-03-10T09:00:00+09:00')});await q.goto('file://'+root+f);const a=await q.isChecked('#yr-27');
 await q.clock.setFixedTime(new Date('2027-07-10T09:00:00+09:00'));await q.reload();console.log('  default 2027-03:',a?2027:2026,' 2027-07:',await q.isChecked('#yr-27')?2027:2026);await c.close();}
await b.close();})();
