const {chromium}=require('playwright');
const {execFileSync}=require('node:child_process');
const {pathToFileURL}=require('node:url');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const out=path.resolve(__dirname,'../../dist/corner-motion');
(async()=>{
 // Playwright normally forces every tab to report focus. Attach without
 // overrides to a fresh local Chrome profile so page visibility is genuine.
 const profile=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'orbit-corner-'));
 const chrome=require('node:child_process').spawn(process.env.CHROME_PATH||'/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
  ['--user-data-dir='+profile,'--remote-debugging-port=0','--no-first-run','--no-default-browser-check','about:blank'],{stdio:'ignore'});
 try{
  const portFile=path.join(profile,'DevToolsActivePort');
  for(let n=0;n<100&&!fs.existsSync(portFile);n++)await new Promise(done=>setTimeout(done,80));
  const browser=await chromium.connectOverCDP('http://127.0.0.1:'+fs.readFileSync(portFile,'utf8').split('\n')[0],{noDefaults:true});
  const context=browser.contexts()[0],page=context.pages()[0];
  await page.setViewportSize({width:1200,height:840});
  const errors=[];
  page.on('pageerror',e=>errors.push(e.message));
  await page.goto(pathToFileURL(path.join(out,process.argv.includes('--library')?'library.html':'index.html')).href);
  page.setDefaultTimeout(4000);
  await page.waitForFunction(()=>loaded);
  const count=await page.locator("nav button").count();
  assert.equal(count,18);
  for(let j=0;j<count;j++){
    await page.locator('nav button').nth(j).click();
    await page.waitForFunction(j=>loaded&&current===j,j);
    await page.selectOption('#mode',{index:3});
    await page.waitForFunction(()=>loaded);
    await page.evaluate(()=>{play(false);i=135;advance();if(i!==40)throw Error('sustained loop');});
    await page.locator('input').fill('121');
    for(const px of [64,40,120,240]){
      await page.selectOption('#size',px+' px');
      const c=await page.locator('canvas').boundingBox(),s=await page.locator('section').boundingBox();
      assert.equal(c.width,px);assert.equal(c.height,px);
      assert.equal(s.x+s.width-c.x-c.width,24);assert.equal(s.y+s.height-c.y-c.height,24);
    }
    await page.click('#flip');await page.click('#theme');
  }
  await page.selectOption('#size','64 px');
  await page.selectOption('#mode',{index:1});
  await page.waitForFunction(()=>loaded&&cycles>=3);
  await page.evaluate(()=>{play(false);i=135;advance();if(i!==40)throw Error('loop');i=255;advance();if(!rest)throw Error('idle');rest=1;advance()});
  await page.waitForFunction(()=>loaded&&current!==17);
  await page.evaluate(()=>{seek(117);document.querySelector('article').scrollTop=300;play(true)});
  const session=await context.newCDPSession(page);
  await session.send("Emulation.setFocusEmulationEnabled",{enabled:false});
  const other=await page.context().newPage();
  await other.bringToFront();
  console.log('visibility',await page.evaluate(()=>document.visibilityState));
  await page.waitForFunction(()=>document.hidden,null,{polling:50});
  const freeze=await page.evaluate(()=>i);
  await page.waitForTimeout(350);
  assert.equal(await page.evaluate(()=>i),freeze);
  await other.close();
  await page.bringToFront();await page.waitForFunction(n=>i>n,freeze);
  await page.evaluate(()=>play(false));
  assert.deepEqual(errors,[]);
  console.log('18 scenes, 4 sizes, loop, idle, resume OK');
  if(process.argv.includes("--library")){
    // Only the two sustained phrases, in order, without a greeting, event or exit.
    const assets=Object.keys(require(path.join(out,'frames.json')).names).map(id=>
      'data:image/webp;base64,'+fs.readFileSync(path.join(out,'../../pet-assets/pet-motion-orbit-life-'+id+'.webp')).toString('base64'));
    const frames=await page.evaluate(async assets=>{
      const tiles=Array.from({length:96},()=>{
        const c=document.createElement("canvas");c.width=840;c.height=444;
        const g=c.getContext("2d");g.fillStyle="#101b32";g.fillRect(0,0,c.width,c.height);
        g.imageSmoothingQuality="high";g.textAlign="center";g.font="14px system-ui";
        return g;
      });
      for(const [j,id] of ids.entries()){
        const s=new Image();s.src=assets[j];await s.decode();
        const x=j%6*138+6,y=Math.floor(j/6)*144+6;
        tiles.forEach((g,n)=>{
          const k=40+n;
          g.fillStyle="#1b2c48";g.beginPath();g.roundRect(x+4,y+4,130,136,14);g.fill();
          g.drawImage(s,k%8*score.cell,Math.floor(k/8)*score.cell,score.cell,score.cell,x+19,y+7,100,100);
          g.fillStyle="#ccddf5";g.fillText(score.names[id],x+69,y+124);
        });
      }
      return tiles.map(g=>g.canvas.toDataURL().split(",")[1]);
    },assets);
    const files=frames.map((data,j)=>{
      const f=path.join(out,'life-'+j+'.png');fs.writeFileSync(f,Buffer.from(data,'base64'));return f;
    });
    execFileSync('img2webp',['-loop','0','-lossy','-q','88','-d','83',...files,'-o',path.join(out,'everyday.webp')]);
    for(const f of files)fs.unlinkSync(f);
    return;
  }
  const sources=Object.keys(require(path.join(out,'frames.json')).names).map(id=>
    'data:image/webp;base64,'+fs.readFileSync(path.join(out,id+'.webp')).toString('base64'));
  for(const [name,start] of [['six',0],['garden',6],['play',12]]){
  const frames=await page.evaluate(async sources=>{
    const sheets=await Promise.all(sources.map(async src=>{const img=new Image();img.src=src;await img.decode();return img}));
    const c=document.createElement('canvas');c.width=480;c.height=304;
    const g=c.getContext('2d');g.imageSmoothingQuality='high';
    const list=[];
    for(let n=0;n<352;n+=2){
      const k=n<40?n:n<232?40+Math.floor((n-40)/2):n-96;
      g.fillStyle='#eaf1f5';g.fillRect(0,0,480,304);
      sheets.forEach((s,j)=>g.drawImage(s,k%8*240,Math.floor(k/8)*240,240,240,16+j%3*160,12+Math.floor(j/3)*152,128,128));
      list.push(c.toDataURL().split(',')[1]);
    }
    return list;
  },sources.slice(start,start+6));
  const files=frames.map((data,j)=>{const f=path.join(out,'reel-'+j+'.png');fs.writeFileSync(f,Buffer.from(data,'base64'));return f});
  execFileSync('img2webp',['-loop','0','-lossy','-q','90','-d','83',...files,'-o',path.join(out,name+'.webp')]);
  for(const f of files)fs.unlinkSync(f);
  }
 }finally{
  chrome.kill();
  await new Promise(done=>chrome.exitCode!==null||chrome.signalCode?done():chrome.once('exit',done));
  fs.rmSync(profile,{recursive:true,force:true,maxRetries:3});
 }
})();
