// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const url='file://'+ROOT+'/tools/ceo-pay.html';const S=''+TMP+'/';
const errs=[];
for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440]){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url);await p.waitForTimeout(300);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)console.log('overflow',scheme,w,ov);
 if(w===390&&scheme==='light')await p.screenshot({path:S+'cp-mob.png',fullPage:true});
 if(w===1440&&scheme==='light')await p.screenshot({path:S+'cp-desk.png',fullPage:true});
 await p.close();}
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
const dump=async t=>{console.log('##',t,'|',await p.textContent('#big'),'|',await p.textContent('#big-s'),'|',await p.textContent('#k-cost'),await p.textContent('#k-eff'),await p.textContent('#k-keep'));
console.log('  P:',await p.$$eval('#tb-p tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));console.log('  C:',await p.$$eval('#tb-c tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));console.log('  tip:',await p.textContent('#tip'),'|',await p.textContent('#sal-r'));};
await dump('default');
await p.click('#tip button');await dump('best');
await p.check('#md-k',{force:true});await p.fill('#sal','6000');await dump('keep');
await p.check('#md-d',{force:true});await p.fill('#sal','0');await dump('sal0');
await p.fill('#sal','99999');await dump('sal>profit');
await p.fill('#profit','100000');await p.fill('#sal','30000');await dump('10억/3억');
await p.fill('#profit','0');await dump('zero');
console.log('errors',errs);await b.close();})();
