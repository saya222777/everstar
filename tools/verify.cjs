// Local artifact checks. No browser, network or build dependencies.
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict'),vm=require('node:vm');
const root=path.resolve(__dirname,'..');
const read=name=>fs.readFileSync(path.join(root,name),'utf8');
const source=read('index.html'),game=read('暮星學院.html'),album=read('暮星學院－星河遊記.html');
const modules=Array.from(source.matchAll(/<script src="([^"]+)"><\/script>/g),m=>m[1]);
const code=[];
for(const mod of modules){
 const script=read(mod);
 assert.ok(game.includes(script),'Standalone missing current '+mod);
 code.push(script)
}
new vm.Script(code.join('\n;\n'),{filename:'暮星學院.html'});
assert.ok(game.includes('data-standalone'));
for(const page of [game,album]){
 assert.ok(!/<(?:link|script|audio|img)\b[^>]*\s(?:src|href)="(?!data:)[^"]+"/.test(page),'External resource');
 assert.ok(!page.includes('url(../art/'),'External photo');
 assert.ok(!page.includes('file:///'),'Unexpected local path');
}
const tag=/<script id="(travelCopy|keepsake)" type="application\/json">([^<]*)<\/script>/g;
const data=Object.fromEntries(Array.from(game.matchAll(tag),m=>[m[1],JSON.parse(m[2])]));
assert.deepEqual(data,{travelCopy:null,keepsake:''},'Published local build should not bundle a personal save');
assert.equal((album.match(/"src":"data:image\/jpeg/g)||[]).length,fs.readdirSync(path.join(root,'art','journey')).filter(p=>p.endsWith('.jpg')).length);
for(const asset of ['music/evening.mp3','art/atlas.png','art/glasshouse.jpg','art/lagoon.jpg','art/orrery.jpg']){
 assert.ok(game.includes(fs.readFileSync(path.join(root,asset)).toString('base64')),'Missing '+asset)
}
console.log('Verified '+modules.length+' scripts, embedded art, score, album, and a clean starting save.');

