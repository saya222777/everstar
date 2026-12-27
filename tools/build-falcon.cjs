// node tools/build-falcon.cjs [output directory]
// Share the same geometry, textures and animation code as the temple.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const project=path.resolve(__dirname,'..');
function buildFalcon(dir=path.join(project,'checks/pages')){
 const read=file=>fs.readFileSync(path.join(project,file),'utf8');
 const data=['solarbody-data','solarwing-data','creature-skin','solar-falcon','sunbird'];
 const three='/*\n'+read('vendor/LICENSE')+'*/\n'+read('vendor/three.min.js');
 const render=read('src/falcon-view.html').replace('/* BIRD */',()=>data.map(name=>read('src/'+name+'.js')).join('\n'));
 const script=render.match(/<script id="exhibit">([\s\S]*?)<\/script>/);
 if(!script||!render.includes('/* THREE */')||/<\/script/i.test(three))throw Error('Invalid exhibit template');
 new vm.Script(script[1],{filename:'jinling.html'});
 const page=render.replace('/* THREE */',()=>three);
 const file=path.join(dir,'jinling.html');
 fs.mkdirSync(dir,{recursive:true});
 fs.writeFileSync(file,page);
 console.log('Jinling:',fs.statSync(file).size,'bytes');
 return file
}
module.exports=buildFalcon;
if(require.main===module)buildFalcon(process.argv[2]);
