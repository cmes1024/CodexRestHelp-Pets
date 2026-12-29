const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
(async()=>{
 for(const {id} of JSON.parse(fs.readFileSync('dist/dialogue/cues.json'))){
   const hd=['jam','turnip','siesta'].includes(id);
   const files=hd?[0,1,2].map(i=>'dist/closeup/'+id+i+'.png'):['dist/meadow/'+id+'.png'];
   const slices=[];
   for(const [i,file] of files.entries()){
     const rows=hd?8:16;
     const image=sharp(file);
     const {width,height}=await image.metadata();
     if(width!==3840||height!==240*rows)throw Error(file);
     slices.push({input:await image.resize(1792,112*rows).png().toBuffer(),left:0,top:i*896});
   }
   const out='pet-assets/pet-motion-sprout-life-'+id+'.webp';
   await sharp({create:{width:1792,height:112*(hd?24:16),channels:4,background:'#0000'}})
     .composite(slices).webp({quality:90,effort:5}).toFile(out);
   console.log(id,fs.statSync(out).size);
 }
})();
