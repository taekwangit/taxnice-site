// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const url='file://'+ROOT+'/tools/labor-cost.html';const S=''+TMP+'/';
const errs=[];
for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440]){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url);await p.waitForTimeout(300);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)console.log('overflow',scheme,w,ov);
 if(w===390&&scheme==='light')await p.screenshot({path:S+'lc-mob.png',fullPage:true});
 if(w===1440&&scheme==='light')await p.screenshot({path:S+'lc-desk.png',fullPage:true});
 await p.close();}
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
const dump=async t=>{console.log('##',t,'|',await p.textContent('#big-l'),await p.textContent('#big'),'|',await p.textContent('#big-s'),'|',await p.textContent('#k-net'),await p.textContent('#k-add'),await p.textContent('#k-year'),'| warn',await p.isVisible('#warn'));
console.log('  C:',await p.$$eval('#tb-c tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));console.log('  P:',await p.$$eval('#tb-p tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));};
await dump('300');
await p.fill('#cnt','3');await p.click('summary');await p.fill('#free','20');await p.fill('#ia','1.5');await p.uncheck('#sev');await dump('3명 비과세20 산재1.5 퇴직X');
await p.fill('#cnt','1');await p.fill('#pay','200');await p.fill('#free','0');await dump('200 최저임금 미만');
await p.fill('#pay','1000');await dump('1000 상한');
await p.fill('#pay','0');await dump('zero');
console.log('errors',errs);await b.close();})();
