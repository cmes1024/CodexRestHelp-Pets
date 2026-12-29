const {execFileSync}=require('node:child_process');
const {names}=require('../../dist/corner/frames.json');
process.chdir(__dirname+'/../..');
// Encode from the checked lossless masters, never transcode a preview.
for (const id of Object.keys(names)) {
  execFileSync('cwebp',['-quiet','-q','86','-resize','1408','4576',
    'dist/corner/'+id+'.webp.png','-o','pet-assets/pet-motion-orbit-'+id+'.webp']);
}
