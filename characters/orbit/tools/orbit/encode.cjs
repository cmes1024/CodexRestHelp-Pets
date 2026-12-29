const {execFileSync}=require('node:child_process');
const {names}=require('../../dist/corner-motion/frames.json');
process.chdir(__dirname+'/../..');
// Encode from the checked lossless masters, never transcode a preview.
for (const id of Object.keys(names)) {
  if(process.argv.length>2&&!process.argv.includes(id))continue;
  execFileSync('cwebp',['-quiet','-q','84','-resize','1280','5120',
    'dist/corner-motion/'+id+'.webp.png','-o','pet-assets/pet-motion-orbit-life-'+id+'.webp']);
}
