const fs = require('node:fs');
const {chromium} = require('playwright');
const {execFileSync} = require('node:child_process');
const assert = require('node:assert/strict');
process.chdir(__dirname+'/../..');
const scores = require('../../frames/index.json');
const out = 'dist/harbor';
fs.mkdirSync(out,{recursive:true});
(async()=>{
  const browser = await chromium.launch({channel:'chrome',args:['--enable-unsafe-swiftshader']});
  try {
    const page = await browser.newPage();
    await page.setContent('<canvas></canvas>');
    await page.addScriptTag({content:'(()=>{const exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.THREE=exports})();'});
    for(const path of ['tools/pet-art.js','tools/studio.js','tools/orbit/model.js','experiments/harbor/pose.js','experiments/harbor/watch.js','experiments/harbor/projection.js'])
      await page.addScriptTag({path});
    const frames = {};
    const ids=fs.readFileSync('shots.tsv','utf8').trim().split(/\r?\n/).slice(1).map(row=>row.split('\t')[1]);
    assert.equal(ids.length,17);
    for(const id of ids) {
      const score = scores[id];
      frames[id]=score;
      if(process.argv.length>2 && !process.argv.slice(2).includes(id) && fs.existsSync(out+'/'+score.file))continue;
      const data = await page.evaluate(({id,score})=>{
        const sheet=document.createElement('canvas'),cell=document.createElement('canvas');
        sheet.width=score.width;
        sheet.height=score.height;
        cell.width=cell.height=240;
        const c=cell.getContext('2d'),g=sheet.getContext('2d');
        let anchor,idle;
        for(let i=0;i<score.frames;i++){
          const classic=score.frames===160;
          if(classic)harbor(id,i,c);
          else watch(id,i,c);
          if(i===0)idle=cell.toDataURL();
          const atIdle=id==='explore'?[23,24,55]:classic?[]:[191];
          if(atIdle.includes(i)&&cell.toDataURL()!==idle)throw Error(id+' 未归位 '+i);
          if(i===31) anchor=cell.toDataURL();
          if(id!=="explore" && (classic?[32,79,80,111,112,159]:[32,79,80,111,112]).includes(i)&&cell.toDataURL()!==anchor)
            throw Error(id+' 接点不合 '+i);
          g.drawImage(cell,i%8*240,Math.floor(i/8)*240);
        }
        const alpha=g.getImageData(0,0,sheet.width,sheet.height).data;
        for(let i=0;i<score.frames;i++){
          const base=(i%8)*240+Math.floor(i/8)*240*sheet.width;
          for(let k=0;k<240;k++){
            for(const edge of [k,k+239*sheet.width,k*sheet.width,k*sheet.width+239]){
              if(alpha[4*(base+edge)+3]>80)throw Error(id+' 触边 '+i);
            }
          }
        }
        return sheet.toDataURL().split(',')[1];
      },{id,score});
      const file=out+'/'+score.file;
      fs.writeFileSync(file+'.png',Buffer.from(data,'base64'));
      execFileSync('cwebp',['-quiet','-q','90',file+'.png','-o',file]);
      assert(fs.statSync(file).size<16*1024*1024);
      console.log(id,fs.statSync(file).size);
    }
    const move=require('../../asset-map.json')['clip-move'];
    assert.equal(require('node:crypto').createHash('sha256').update(fs.readFileSync(move)).digest('hex'),require('../../pet.json').assets['clip-move'].sha256);
    frames.explore.flight={...scores.move,file:'../../'+move};
    fs.writeFileSync(out+'/frames.json',JSON.stringify(frames,null,2));
    fs.writeFileSync(out+'/index.html',fs.readFileSync(__dirname+'/preview.html','utf8').replace('/*scores*/',JSON.stringify(frames)));
  } finally { await browser.close(); }
})();
