// Test the actual inline application script using a minimal canvas/DOM double.
const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const html = fs.readFileSync(path.join(__dirname,'../index.html'),'utf8');
const code = html.match(/<script>([\s\S]*?)<\/script>/)[1];
const draws=[];
const elements=new Map();
function element(id) {
  if(!elements.has(id)) elements.set(id,{value:({style:'layer',theme:'ivory',density:'three',caption:''})[id]||'',checked:true,disabled:false,replaceChildren(){},classList:{toggle(){}},style:{}});
  return elements.get(id);
}
const g=new Proxy({drawImage(img){draws.push(img.id)},createLinearGradient(){return {addColorStop(){}}}}, {get(t,k){return k in t?t[k]:()=>{}},set(t,k,v){t[k]=v;return true}});
const context=vm.createContext({document:{getElementById:element,createElement(tag){if(tag==='canvas')return {getContext:()=>g};return {append(){},setAttribute(){},style:{}}}},Blob,TextEncoder,Uint8Array,DataView,console});
vm.runInContext(code,context);
vm.runInContext("photos=[1,2,3].map(id=>({img:{id,width:400,height:600},ratio:2/3,outfit:'same'}));",context);
assert.equal(vm.runInContext("plan('post')[0].length",context),3);
for(const style of ['cinema','layer','editorial','silhouette']){
 draws.length=0;
 vm.runInContext("render(plan('post')[0],'post',0,1,1,"+JSON.stringify(style)+")",context);
 assert.deepEqual([...new Set(draws)].sort(),[1,2,3]);
}
element('density').value='auto';
assert.equal(vm.runInContext("plan('post').flat().length",context),3);
element('density').value='solo';
assert.equal(vm.runInContext("plan('post').length",context),3);
assert.equal(vm.runInContext("crc(new TextEncoder().encode('123456789'))",context),0xcbf43926);
(async()=>{
 const blob=vm.runInContext("zip([{name:'a.txt',data:new TextEncoder().encode('hello')}])",context);
 const data=Buffer.from(await blob.arrayBuffer());
 assert.equal(data.readUInt32LE(0),0x04034b50);
 assert.equal(data.readUInt32LE(data.length-22),0x06054b50);
 assert.equal(data.subarray(35,40).toString(),'hello');
 console.log('PASS: grouping, all three images in all four styles, no omitted photos, CRC and ZIP structure.');
})().catch(e=>{console.error(e);process.exitCode=1});
