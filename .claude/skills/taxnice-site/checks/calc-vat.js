// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const url='file://'+ROOT+'/tools/vat.html';const S=''+TMP+'/';
const errs=[];
for(const scheme of ['light','dark'])for(const w of [320,390,768,1024,1440]){
 const p=await b.newPage({viewport:{width:w,height:900},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));p.on('console',m=>m.type()==='error'&&errs.push(m.text()));
 await p.goto(url);await p.waitForTimeout(300);
 const ov=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(ov>0)console.log('overflow',scheme,w,ov);
 if(w===390&&scheme==='light')await p.screenshot({path:S+'vat-mob.png',fullPage:true});
 if(w===1440&&scheme==='light')await p.screenshot({path:S+'vat-desk.png',fullPage:true});
 if(w===1440&&scheme==='dark')await p.screenshot({path:S+'vat-dark.png'});
 await p.close();}
const p=await b.newPage({viewport:{width:1280,height:900}});await p.goto(url);
const dump=async t=>{console.log('##',t,'|',await p.textContent('#big-l'),await p.textContent('#big'));console.log(await p.$$eval('#tb tr',r=>r.map(x=>x.innerText.replace('\t',': ')).join(' / ')));};
await dump('default');
await p.click('summary');await p.fill('#card','5000');await p.fill('#paid','100');await dump('card+paid');
await p.check('#inc-n',{force:true});await dump('별도');
await p.check('#ty-s',{force:true});await p.fill('#sale','8000');await p.fill('#buy','3000');await p.selectOption('#ind','15');await dump('간이 음식 8000');
await p.fill('#sale','4000');await dump('간이 4000 면제');
await p.check('#ty-g',{force:true});await p.fill('#sale','1000');await p.fill('#buy','5000');await p.fill('#card','0');await p.fill('#paid','0');await dump('환급');
await p.fill('#sale','0');await p.fill('#buy','0');await dump('zero');
console.log('errors',errs);await b.close();})();
