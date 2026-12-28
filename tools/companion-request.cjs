'use strict';
// Hosted play needs the two local loader modules and the GLBs. No other
// network destinations, credentials or arbitrary queries are allowed.
const fs=require('node:fs'),path=require('node:path'),{createHash}=require('node:crypto');
const dir=path.resolve(__dirname,'../src/companions');
const assets=['vendor/gltf/GLTFLoader.js','vendor/gltf/BufferGeometryUtils.js'];
for(const name of fs.readdirSync(dir)){
 if(!/^[a-zA-Z]+\.glb$/.test(name))continue;
 const tag=createHash('sha256').update(fs.readFileSync(path.join(dir,name))).digest('hex').slice(0,10);
 assets.push('src/companions/'+name+'?v='+tag)
}
module.exports=(request,url)=>request.method()==='GET'&&!request.isNavigationRequest()&&
 !request.redirectedFrom()&&assets.some(file=>new URL(file,url).href===request.url());
