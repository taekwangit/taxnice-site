// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const url='file://'+ROOT+'/tools/corp-tax.html';const S=''+TMP+'/';
const errs=[];
for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440]){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url);await p.waitForTimeout(300);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)console.log('overflow',scheme,w,ov);
 if(w===390&&scheme==='light')await p.screenshot({path:S+'ct-mob.png',fullPage:true});
 if(w===1440&&scheme==='light')await p.screenshot({path:S+'ct-desk.png',fullPage:true});
 await p.close();}
const p=await b.newPage({viewport:{width:1280,height:900}});p.on('pageerror',e=>errs.push(e.message));await p.goto(url);
const dump=async t=>{console.log('##',t,'|',await p.textContent('#big-l'),await p.textContent('#big'),'|',await p.textContent('#big-s'),'|',await p.textContent('#k-rate'),await p.textContent('#k-eff'),await p.textContent('#k-net'));
console.log('  ',await p.$$eval('#tb tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));};
await dump('default 3억');
await p.click('summary');await p.fill('#loss','10000');await p.fill('#credit','3000');await p.fill('#paid','1000');await dump('loss1억 credit3000 paid1000');
await p.uncheck('#sme');await p.fill('#loss','50000');await p.fill('#credit','0');await dump('일반 loss5억');
await p.check('#small');await p.fill('#loss','0');await p.fill('#paid','0');await dump('소규모');
await p.uncheck('#small');await p.fill('#profit','5000000');await dump('500억');
await p.fill('#profit','0');await dump('zero');
console.log('errors',errs);await b.close();})();
