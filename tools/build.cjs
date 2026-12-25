// Rebuild with "node tools/build.cjs". No build dependencies.
const fs=require('node:fs'),path=require('node:path');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const page=read('index.html')
 .replace('<html lang="zh-Hant">','<html lang="zh-Hant" data-standalone>')
 .replace('<link rel="stylesheet" href="src/atlas.css">',()=>'<style>\n'+read('src/atlas.css').replace(/url\(\.\.\/(art\/[\w-]+\.jpg)\)/g,(_,img)=>'url(data:image/jpeg;base64,'+fs.readFileSync(path.join(root,img)).toString('base64')+')')+'\n</style>')
 .replace('src="art/atlas.png"',()=> 'src="data:image/png;base64,'+fs.readFileSync(path.join(root,'art/atlas.png')).toString('base64')+'"')
 .replace('src="music/evening.mp3"',()=> 'src="data:audio/mpeg;base64,'+fs.readFileSync(path.join(root,'music/evening.mp3')).toString('base64')+'"')
 .replace(/<script src="([^"]+)"><\/script>/g,(_,file)=>{
  const src=read(file);
  if(/<\/script/i.test(src))throw Error('Cannot safely inline '+file);
  const license=file.startsWith('vendor/')?'/*\n'+read('vendor/LICENSE')+'*/\n':'';
  return '<script>\n'+license+src+'\n</script>';
 });
fs.writeFileSync(path.join(root,'暮星學院.html'),page);

