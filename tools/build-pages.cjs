// Generate the hosted multiplayer entry, its link preview and Jinling exhibit. Work in a
// scratch directory so rebuilding the site never rewrites offline downloads.
'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const assert=require('node:assert/strict'),{execFileSync}=require('node:child_process');
const root=path.resolve(__dirname,'..'),dir=path.join(root,'checks','pages');
const out=path.join(dir,'index.html');
fs.mkdirSync(dir,{recursive:true});
assert.ok(fs.readdirSync(dir).every(f=>['index.html','cover.jpg','jinling.html','src','vendor'].includes(f)),'Unexpected files in checks/pages');
const temp=fs.mkdtempSync(path.join(root,'checks','web-build-'));
let html;
try{
 for(const name of ['index.html','src','vendor','music/evening.mp3','tools/build.cjs','tools/build-party.cjs',
  'art/atlas.png','art/glasshouse.jpg','art/lagoon.jpg','art/orrery.jpg','art/lines.jpg']){
  fs.cpSync(path.join(root,name),path.join(temp,name),{recursive:true})
 }
 require('./build-touch.cjs')(temp);
 for(const script of ['build','build-party']){
  execFileSync(process.execPath,[path.join(temp,'tools',script+'.cjs')],{cwd:temp,stdio:'inherit'})
 }
 html=fs.readFileSync(path.join(temp,'暮星學院－好友同行.html'),'utf8')
}finally{
 assert.equal(path.dirname(temp),path.join(root,'checks'));
 assert.ok(path.basename(temp).startsWith('web-build-'));
 fs.rmSync(temp,{recursive:true,force:true})
}
const base='https://saya222777.github.io/everstar/';
const caption='用手機或電腦走進暮星學院。獨自探索 20 個場景，或邀朋友在映月長橋會合、揮手與合照。';
const head=[
 '<style>'+['touch','touch-panels'].map(name=>fs.readFileSync(path.join(root,'src',name+'.css'),'utf8')).join('\n')+'</style>',
 '<meta name="description" content="'+caption+'">',
 '<meta name="referrer" content="no-referrer">',
 '<link rel="canonical" href="'+base+'">',
 '<link rel="icon" href="data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 40 40"><rect width="40" height="40" rx="11" fill="#19223b"/><path fill="#ffd892" d="M20 1L24 16L39 20L24 24L20 39L16 24L1 20L16 16Z"/></svg>')+'">',
 '<meta property="og:type" content="website">',
 '<meta property="og:title" content="暮星學院 · 好友同行">',
 '<meta property="og:description" content="'+caption+'">',
 '<meta property="og:url" content="'+base+'">',
 '<meta property="og:image" content="'+base+'cover.jpg">',
 '<meta property="og:image:alt" content="兩位魔法學院的學生在映月長橋上合照">',
 '<meta name="twitter:card" content="summary_large_image">',
 '<style>#partyCopy[hidden]+#partyLink{display:none}#partyCopy{margin-left:auto}#partyDialog .pt-ticket{flex-wrap:wrap}#partyDialog #partyUrl{margin-top:.5em}#partyLink{white-space:nowrap}</style>'
].join('\n');
const web=fs.readFileSync(path.join(root,'src/party-pages.js'),'utf8');
new vm.Script(web);
assert.ok(!/<\/script/i.test(web));
html=html.replace('</head>',()=>head+'\n</head>').replace('</body>',()=>'<script>\n'+web+'\n</script>\n</body>');
assert.ok(html.includes('const schoolParty=makeSchoolParty()')&&html.includes('複製邀請連結'));
assert.ok(html.includes('<script id="travelCopy" type="application/json">null</script>'));
assert.ok(html.includes('<script id="keepsake" type="application/json">""</script>'));
assert.ok(!/<(?:script|audio|img)\b[^>]*\ssrc="(?!data:)|url\(\.\.\/art\/|file:\/\/\//i.test(html));
fs.writeFileSync(out,html);
fs.copyFileSync(path.join(root,'art/好友同行.jpg'),path.join(dir,'cover.jpg'));
// Keep the optional rigs outside the entry page. Only ship the files named
// in the in-game registry and verify each browser cache key against its GLB.
const versions=vm.runInNewContext(fs.readFileSync(path.join(root,'src/companions.js'),'utf8')+'\ncompanionVersions',
 {document:{baseURI:base},URL});
const {createHash}=require('node:crypto');
function publishAsset(rel){
 const dest=path.join(dir,rel);
 fs.mkdirSync(path.dirname(dest),{recursive:true});
 fs.copyFileSync(path.join(root,rel),dest)
}
for(const [key,tag] of Object.entries(versions)){
 assert.match(key,/^[A-Za-z]+$/);
 const rel='src/companions/'+key+'.glb',bytes=fs.readFileSync(path.join(root,rel));
 assert.equal(bytes.toString('ascii',0,4),'glTF');
 assert.equal(createHash('sha256').update(bytes).digest('hex').slice(0,10),tag,rel+' changed, update companionVersions');
 publishAsset(rel)
}
for(const file of ['LICENSE','gltf/GLTFLoader.js','gltf/BufferGeometryUtils.js'])publishAsset('vendor/'+file);
console.log('GitHub Pages:',fs.statSync(out).size,'bytes and cover.jpg');
require('./build-falcon.cjs')(dir);
