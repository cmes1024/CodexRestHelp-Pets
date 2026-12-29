// Encode each cell independently so the resampler never bleeds across frames.
const sharp=require('sharp'),fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
(async()=>{
  const ids=fs.readdirSync('dist/life').filter(n=>/^[a-z]+\.png$/.test(n)).map(n=>n.slice(0,-4));
  if(ids.length!==17)throw Error('需要 17 张完整母版');
  for(const id of [...ids,'bloom']){
    const garden=id==='bloom',cols=garden?16:10,frames=garden?496:320;
    const output='pet-assets/pet-motion-orbit-life-'+id+'.webp';
    const sheet=sharp({create:{width:cols*144,height:frames/cols*144,channels:4,background:'#0000'}});
    const input=garden?null:await sharp('dist/life/'+id+'.png').ensureAlpha().raw().toBuffer();
    const cells=[];
    for(let i=0;i<frames;i++){
      const x=i%cols,y=Math.floor(i/cols);
      const cell=garden?sharp('dist/garden/'+i+'.png'):sharp(input,{raw:{width:2400,height:7680,channels:4}})
        .extract({left:x*240,top:y*240,width:240,height:240});
      cells.push({input:await cell.resize(144,144).png().toBuffer(),left:x*144,top:y*144});
    }
    await sheet.composite(cells).webp({quality:81}).toFile(output);
    console.log(id,fs.statSync(output).size);
  }
})();
