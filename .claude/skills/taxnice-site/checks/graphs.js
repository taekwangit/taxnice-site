// taxnice.com 사이트 검사. 저장소 어디서든 `node 이 파일`로 실행.
const ROOT=require('path').resolve(__dirname,'../../../..'),TMP=require('fs').mkdtempSync(require('path').join(require('os').tmpdir(),'taxnice-'));
const {chromium}=require('playwright');
(async()=>{const b=await chromium.launch();const root='file://'+ROOT+'/tools/';
for(const f of ['income-tax','vat','corp-tax','labor-cost']){const errs=[];let ov=[];
 for(const scheme of ['light','dark'])for(const w of [320,390,1440]){const p=await b.newPage({viewport:{width:w,height:800},colorScheme:scheme});p.on('pageerror',e=>errs.push(e.message));await p.goto(root+f+'.html');
  const o=await p.evaluate(()=>document.documentElement.scrollWidth-innerWidth);if(o>0)ov.push(w+':'+o);
  if(w!==1440||scheme==='dark'){if(w===390||w===320&&scheme==='light')await (await p.$('.res')).screenshot({path:TMP+'/g-'+f+'-'+w+scheme+'.png'});}
  await p.close();}
 const p=await b.newPage();await p.goto(root+f+'.html');
 console.log('==',f,'overflow',ov,'errors',errs,'|',(await p.innerText('#sb')).replace(/\n+/g,' / '));
 const main=f==='labor-cost'?'#pay':f==='vat'?'#sale':f==='corp-tax'?'#profit':'#rev';await p.fill(main,'0');console.log('   zero hidden:',await p.isHidden('#sb'));
 if(f==='vat'){await p.fill('#sale','1000');await p.fill('#buy','5000');console.log('   refund:',(await p.innerText('#sb')).replace(/\n+/g,' / '));await p.check('#ty-s',{force:true});await p.fill('#sale','8000');console.log('   간이:',(await p.innerText('#sb')).replace(/\n+/g,' / '));}
 if(f==='income-tax'){await p.fill('#rev','3000');console.log('   loss:',(await p.innerText('#sb')).replace(/\n+/g,' / '));}
 await p.close();}
await b.close();})();
