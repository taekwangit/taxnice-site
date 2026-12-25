// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const url='file://'+ROOT+'/tools/weekly-severance.html';const S=''+TMP+'/';
const errs=[];
for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440])for(const md of ['w','s']){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url);if(md==='s')await p.check('#md-s',{force:true});await p.waitForTimeout(200);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)console.log('overflow',scheme,w,md,ov);
 if(w===390&&scheme==='light')await p.screenshot({path:S+'ws-mob-'+md+'.png',fullPage:true});
 await p.close();}
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
const dump=async t=>{console.log('##',t,'|',await p.textContent('#big-l'),await p.textContent('#big'),'|',await p.textContent('#big-s'),'|',await p.textContent('#k1'),await p.textContent('#k2'),await p.textContent('#k3'),'| warn:',await p.textContent('#warn'));
console.log('  ',await p.$$eval('#tb tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));};
await dump('20h');
await p.fill('#hrs','40');await dump('40h');
await p.fill('#hrs','14');await dump('14h');
await p.fill('#hrs','60');await p.fill('#hw','9000');await dump('60h 9000');
await p.check('#md-s',{force:true});await dump('sev default');console.log('  ',await p.textContent('#d-r'));
await p.fill('#bonus','600');await dump('bonus600');
await p.fill('#d1','2026-01-02');await dump('1년 미만');
await p.fill('#d1','2026-01-01');await dump('딱 1년');
await p.fill('#d1','2027-01-05');await dump('역전');
console.log('errors',errs);await b.close();})();
