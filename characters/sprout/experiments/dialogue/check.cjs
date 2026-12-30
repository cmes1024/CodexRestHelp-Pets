const {chromium}=require('playwright'),path=require('node:path'),assert=require('node:assert/strict');
const dir=path.resolve(__dirname,'../../dist/dialogue');
(async()=>{
const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
try{
 const page=await b.newPage({viewport:{width:1190,height:810}}),errors=[];
 page.on('pageerror',e=>errors.push(e.message));
 await page.goto('file://'+dir+'/index.html');
 for(let j=0;j<18;j++){
 await page.locator('nav button').nth(j).click();
 await page.waitForFunction(()=>document.querySelector('#play').textContent==='暂停',null,{timeout:3500});
 const ok=await page.evaluate(()=>{
 const keys=[...document.querySelectorAll('aside button')];
 return keys.length===32&&keys.every(k=>{k.click();return k.textContent===document.querySelector('#bubble').textContent&&!document.querySelector('#bubble').hidden});
 });
 assert(ok);
 if(j===4){await page.locator('aside button').nth(12).click();await page.screenshot({path:dir+'/preview.png'})}
 }
 await page.selectOption('select',{index:2});
 await page.locator('input').evaluate(x=>{x.value=6.5;x.dispatchEvent(new Event('input'))});
 assert(await page.locator('#bubble').isHidden());
 assert.deepEqual(errors,[]);console.log('18 scenes, 576 cues, quiet pass');
}finally{await b.close()}
})();
