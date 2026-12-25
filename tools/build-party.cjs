// Layer the co-op mode on the published single-player build. Never repack a
// browser-generated trip copy, and never modify the original or its ZIPs.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),assert=require('node:assert/strict');
const root=path.resolve(__dirname,'..');
const read=f=>fs.readFileSync(path.join(root,f),'utf8');
let page=read('暮星學院.html');
for(const [id,initial] of [['travelCopy','null'],['keepsake','""']]){
 const payload=page.match(new RegExp('<script id="'+id+'" type="application/json">([^<]*)</script>'));
 assert.equal(payload?.[1],initial,'Expected a clean offline build: '+id)
}
assert.ok(page.includes(read('src/play.js'))&&page.includes(read('src/atlas.js')));
function substitute(marker,next){
 assert.equal(page.split(marker).length,2,'Missing or ambiguous build hook: '+marker);
 page=page.replace(marker,()=>next)
}
const style=read('src/party.css')+'\n'+read('src/party-manual.css')+'\n'+read('src/party-tags.css');
substitute('</head>','<style>\n'+style+'\n</style>\n</head>');
substitute('<title>暮星學院 · 星河巡禮</title>','<title>暮星學院 · 好友同行</title>');
const scripts=[
 '/*\n'+read('vendor/PEERJS-NOTICES.txt')+'\n*/\n'+read('vendor/peerjs.min.js').replace(/\/\/# sourceMappingURL=.*$/m,''),
 ...['party-avatar','party-ui','party-manual','party-net','party'].map(n=>read('src/'+n+'.js'))
];
for(const body of scripts){
 assert.ok(!/<\/script/i.test(body));
 new vm.Script(body)
}
const additions=scripts.map(s=>'<script>\n'+s+'\n</script>').join('\n');
const main=read('src/play.js');
const hook='active.beforeDraw?.();renderer.render(scene,camera)';
assert.ok(main.includes(hook));
const play=main.replace(hook,'active.beforeDraw?.();schoolParty.frame(dt);renderer.render(scene,camera)')+
 '\nconst schoolParty=makeSchoolParty();\n';
substitute('<script>\n'+main+'\n</script>',additions+'\n<script>\n'+play+'\n</script>');
substitute('ctx.translate(player.x,player.z);ctx.rotate(yaw);','schoolParty.draw(ctx,factor,large);\n ctx.translate(player.x,player.z);ctx.rotate(yaw);');
substitute('const helpKeys=[',"const helpKeys=[['1','好友同行、開房與會合'],['2','向房友揮手'],['3','和附近房友合照'],");
substitute('◇ 互動　　◆ 通道　　▲ 目前位置','◇ 互動　　◆ 通道　　▲ 目前位置　　● 房友');
substitute('function walk(t,phase,intensity){','function walk(t,phase,intensity){\n limbs[0].arm.rotation.set(0,0,0,"XYZ");');
const game=path.join(root,'暮星學院－好友同行.html');
fs.writeFileSync(game,page);
console.log('Built',path.basename(game),fs.statSync(game).size);
