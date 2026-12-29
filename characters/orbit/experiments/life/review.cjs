const fs=require('node:fs'),path=require('node:path');

const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
(async()=>{
 const browser=await chromium.launch({channel:'chrome'});
 try{
  const page=await browser.newPage();
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.route('https://preview.test/**',route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!/^(experiments\/life\/index\.html|dist\/(life|garden)\/\w+\.(webp|png))$/.test(file))return route.abort();
    return route.fulfill({path:file});
  });
  await page.goto('https://preview.test/experiments/life/index.html');
  await page.click('#bg');await page.click('#size');
  const n=await page.locator('nav button').count();
  assert.equal(n,18);
  for(let j=0;j<n;j++){
    await page.locator('nav button').nth(j).click();
    await page.waitForFunction(()=>document.querySelector('output').value.includes(' / '));
    await page.click('#play');
    await page.evaluate(async()=>{
      if(current===17)await images.get(160).decode();
      range.value=160;range.dispatchEvent(new Event('input'));
    });
    assert(await page.evaluate(()=>frame===160&&big.hidden&&corner.getImageData(0,0,128,128).data.some(v=>v>0)));
  }
  console.log('Preview',n,errors);assert.deepEqual(errors,[]);
  const out='dist/life',files=[];
  await page.evaluate(async()=>{
    images.clear();
    for(const id of ['pancake','fish','glove','butterfly','soap','phones']){
      const img=new Image();img.src='../../dist/life/'+id+'.webp';await img.decode();images.set(id,img);
    }
  });
  for(let i=0;i<320;i+=2){
    const data=await page.evaluate(i=>{
      const c=document.createElement('canvas');c.width=480;c.height=320;
      const g=c.getContext('2d');g.fillStyle='#202c39';g.fillRect(0,0,480,320);
      let j=0;
      for(const img of images.values()){
        g.drawImage(img,i%10*240,Math.floor(i/10)*240,240,240,j%3*160,Math.floor(j/3)*160,160,160);j++;
      }
      return c.toDataURL().split(',')[1];
    },i);
    const file=out+'/sample-'+i+'.png';fs.writeFileSync(file,Buffer.from(data,'base64'));files.push(file);
  }
  execFileSync('img2webp',['-loop','0','-lossy','-q','85','-d','125',...files,'-o',out+'/sample.webp']);
 }finally{await browser.close()}
})();
