// Standalone viewer, no network dependencies. Renders directly into WebGL.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),{chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
process.chdir(__dirname);
const read=p=>fs.readFileSync(p,'utf8'),target='../../dist/closeup';
fs.mkdirSync(target,{recursive:true});
const three=require.resolve('three');
const license=read(path.join(path.dirname(three),'../LICENSE'));
const score=read('index.html').match(/const list=\[[\s\S]*?\n\];/)[0];
const engine=['/*'+license+'*/','(()=>{const exports={};',read(three),';window.THREE=exports})();',
  ...['../../tools/studio.js','../../tools/sprout/model.js','rig.js','turnip.js','jam.js','siesta.js'].map(read)
].join('\n').replaceAll('</script','<\\/script');
const html=read('hd.html').replace('/* score */',()=>score).replace('/* engine */',()=>engine);
const file=target+'/hd.html';
fs.writeFileSync(file,html);
fs.writeFileSync(target+'/scarf.html',html.replace('openScene(0);requestAnimationFrame(tick);',
  "openScene(1);seek(105);requestAnimationFrame(tick);"));
fs.writeFileSync(target+'/jam.html',html.replace('openScene(0);requestAnimationFrame(tick);',
  "openScene(1);seek(12);if(!loop)document.querySelector('#loop').click();requestAnimationFrame(tick);"));
fs.writeFileSync(target+'/siesta.html',html.replace('openScene(0);requestAnimationFrame(tick);',
  "openScene(2);seek(124);if(!loop)document.querySelector('#loop').click();requestAnimationFrame(tick);"));
(async()=>{
 const browser=await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
 try{
  const page=await browser.newPage({viewport:{width:1280,height:900},deviceScaleFactor:2});
  const errors=[];
  page.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
  await page.goto(pathToFileURL(path.resolve(file)).href);
  assert.deepEqual(errors,[]);
  await page.evaluate(()=>play(false));
  for(let j=0;j<3;j++){
    await page.locator('nav button').nth(j).click();
    await page.evaluate(j=>{play(false);seek([231,162,282][j])},j);
    await page.click('#arm');
    assert(await page.evaluate(()=>camera.zoom===2.65&&Number.isFinite(camera.view.offsetX)));
    await page.click('#arm');
    assert(await page.evaluate(()=>camera.zoom===1&&camera.view.offsetX===0));
    await page.click('#zoom');
    await page.keyboard.press('ArrowRight');
    assert(await page.evaluate(()=>camera.zoom===2&&canvas.width===1200));
    await page.click('#mini');assert.equal(await page.locator('canvas').evaluate(c=>c.clientWidth),64);
    await page.click('#mini');await page.click('#bg');
    const png=await page.evaluate(()=>canvas.toDataURL().split(',')[1]);
    fs.writeFileSync(target+'/detail-'+j+'.png',Buffer.from(png,'base64'));
  }
  await page.screenshot({path:target+'/viewer.png',scale:'css'});
  assert.deepEqual(errors,[]);
  console.log('HD checked');
  if(!process.argv.includes('--animation'))return;
  const files=[];
  await page.evaluate(()=>{
    window.strip=document.createElement('canvas');strip.width=1200;strip.height=400;
  });
  for(let i=0;i<384;i++){
    const frame=await page.evaluate(i=>{
      const g=strip.getContext('2d');
      g.fillStyle='#293933';g.fillRect(0,0,1200,400);
      g.imageSmoothingQuality='high';
      for(let j=0;j<3;j++){
        sceneIndex=j;startStudy(list[j][0]);render(i);
        g.drawImage(canvas,400*j,0,400,400);
      }
      return strip.toDataURL().split(',')[1];
    },i);
    const dst=target+'/hd-'+i+'.png';fs.writeFileSync(dst,Buffer.from(frame,'base64'));files.push(dst);
  }
  assert.deepEqual(errors,[]);
  execFileSync('img2webp',['-loop','0','-lossy','-q','95',...files.flatMap((f,i)=>['-d',i%3===0?'41':'42',f]),'-o',target+'/study-hd.webp']);
 }finally{await browser.close()}
})();
