const fs=require('node:fs'),sharp=require('sharp'),path=require('node:path'),assert=require('node:assert/strict');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/transitions/',size=112,cols=16;
(async()=>{
 const idle=await sharp('pet-assets/pet-motion-sprout-0.webp').extract({left:0,top:0,width:240,height:240}).resize(size).ensureAlpha().raw().toBuffer();
 const scenes=require('../dialogue/score.cjs').scenes;
 const audit=[];
 for(const {id} of scenes){
   const hd=['turnip','jam','siesta'].includes(id);
   const src='pet-assets/pet-motion-sprout-life-'+id+'.webp';
   const N=hd?384:256;
   const main=await sharp(src).ensureAlpha().raw().toBuffer();
   const cell=(buf,n)=>{
     const frame=Buffer.alloc(size*size*4);
     for(let j=0;j<size;j++){
       const offset=((Math.floor(n/cols)*size+j)*cols+n%cols)*size*4;
       buf.copy(frame,j*size*4,offset,offset+size*4);
     }
     return frame;
   };
   const gap=(a,b)=>{
     let diff=0;
     for(let k=3;k<a.length;k+=4)diff+=Math.abs(a[k]-b[k]);
     return Math.round(diff/255);
   };
   const row={id,entry:gap(idle,cell(main,0)),exit:gap(idle,cell(main,N-1))};
   if(hd){
     const extra=await sharp(out+id+'.png').resize(size*cols,size*7).ensureAlpha().raw().toBuffer();
     const images=[];

     for(let i=0;i<496;i++){
       const edge=Math.min(i,495-i);
       const data=i<40?cell(extra,i):i>=424?cell(extra,i-384):cell(main,i-40);
       // Reconcile yarn and lighting at the matching neutral pose only.
       if(edge<7){
         const q=(1-Math.cos(Math.PI*edge/7))/2;
         for(let k=0;k<data.length;k+=4){
           const a=q*data[k+3],b=(1-q)*idle[k+3];
           for(let c=0;c<3;c++)data[k+c]=Math.round((a*data[k+c]+b*idle[k+c])/(a+b||1));
           data[k+3]=Math.round(a+b);
         }
       }
       // Keep the soil shadow off the neighbouring row of the atlas.
       if(id==='turnip')for(let x=0;x<size;x++){
         const at=((size-1)*size+x)*4+3;
         assert(data[at]<145,'opaque edge on frame '+i);
         data[at]=0;
       }
       images.push({input:data,raw:{width:size,height:size,channels:4},left:i%cols*size,top:Math.floor(i/cols)*size});
     }
     await sharp({create:{width:1792,height:3472,channels:4,background:'#0000'}}).composite(images).webp({quality:90,effort:5}).toFile(out+id+'.webp');
     const result=await sharp(out+id+'.webp').ensureAlpha().raw().toBuffer();
     row.newEntry=gap(idle,cell(result,0));row.newExit=gap(idle,cell(result,495));
     row.join=[40,424].map(n=>gap(cell(result,n-1),cell(result,n)));
     assert(row.newEntry<10&&row.newExit<10);
     for(let i=0;i<496;i++){
       const pixels=cell(result,i);
       for(let k=0;k<112;k++)assert([k,111*112+k,k*112,k*112+111].every(p=>pixels[4*p+3]<80),id+' clipped '+i);
     }
   }
   audit.push(row);
 }
 console.table(audit);
 fs.writeFileSync(out+'seams.json',JSON.stringify(audit,null,2));
 fs.writeFileSync(out+'index.html',fs.readFileSync('experiments/closeup/transitions.html','utf8').replace('/* scenes */',JSON.stringify(scenes.map(({id,title})=>[id,title]))));
})();
