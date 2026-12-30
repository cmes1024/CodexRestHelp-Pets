const {chromium}=require('playwright'),path=require('path'),assert=require('node:assert/strict');
(async()=>{
 const b=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
 const p=await b.newPage({viewport:{width:990,height:785}}),errors=[];
 p.on('pageerror',e=>errors.push(e.message));
 const dir=path.resolve(__dirname,'../../dist/transitions');
 await p.goto('file://'+dir+'/index.html');
 await p.waitForFunction(()=>typeof running!=='undefined'&&running);
 for(let j=0;j<19;j++){
   const result=await p.evaluate(async j=>{
     await openScene(j);play(false);
     const set=new Set();
     for(const f of sequence){seek(f.end-.02);set.add(f.label)}
     return [sequence.length,set.size];
   },j);
   assert.equal(result[0],44+(j===0?156:j<=3?496:256));
   if(j===1){
    await p.locator('#end').click();await p.evaluate(()=>{play(false);seek(out+1840)});
    await p.screenshot({path:dir+'/preview.png'});
   }
 }
 assert.deepEqual(errors,[]);console.log('19 transitions checked');
 }finally{await b.close()}
})();
