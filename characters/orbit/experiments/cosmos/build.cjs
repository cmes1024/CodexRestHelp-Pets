const fs=require('node:fs'),path=require('node:path');
process.chdir(path.resolve(__dirname,'../..'));
const out='dist/cosmos';
fs.mkdirSync(out,{recursive:true});
const code=['tools/pet-art.js','tools/studio.js','tools/orbit/model.js','experiments/cosmos/rig.js','experiments/cosmos/flight.js','experiments/cosmos/player.js'].map(f=>fs.readFileSync(f,'utf8')).join('\n');
fs.writeFileSync(out+'/orbit.js','(()=>{const exports={};'+fs.readFileSync(require.resolve('three'),'utf8')+';window.THREE=exports})();\n'+code);
fs.copyFileSync('experiments/cosmos/index.html',out+'/index.html');
