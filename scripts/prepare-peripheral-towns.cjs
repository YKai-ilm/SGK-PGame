'use strict';
const fs=require('fs'),path=require('path'),vm=require('vm'),crypto=require('crypto');
const root=path.resolve(__dirname,'..'),catalog=require('./peripheral-town-catalog.cjs');
const c={localStorage:{getItem:()=>JSON.stringify({storyEvents:{grainRoute:{armyFormed:true}}})}};c.window=c;
vm.runInNewContext(fs.readFileSync(path.join(root,'大地圖通行.js'),'utf8'),c);
const records=catalog.towns.map(t=>({...t,route:Array.from(c.WorldTravel.fare('徐州',t.name).path)})).sort((a,b)=>a.route.length-b.route.length||a.chapter-b.chapter||a.id.localeCompare(b.id));
const roads=c.WorldTravel.fareNetwork().roads;
const checkedPoints=require('./peripheral-town-points.cjs');
const data=records.map(({prompt,theme,...d},i)=>({...d,neighbors:roads.flatMap(([a,b])=>a===d.name?[b]:b===d.name?[a]:[]),order:i+1,points:[...d.points,['離開',50,93,'exit']].map((p,j)=>checkedPoints[d.id]?[p[0],...checkedPoints[d.id][j],p[3]]:p)}));
fs.writeFileSync(path.join(root,'周邊城池資料.js'),'// Generated from scripts/peripheral-town-catalog.cjs; original road graph retained.\n(function(root){const towns='+JSON.stringify(data)+';const byId=id=>towns.find(t=>t.id===id||t.name===id);root.PeripheralTownData={towns,byId,url:id=>{const t=byId(id);return t?"周邊城池.html?city="+t.id:null;}};if(typeof module==="object"&&module.exports)module.exports=root.PeripheralTownData;})(typeof window==="object"?window:globalThis);\n');
if(!process.argv.includes('--data-only')){
 const metadata=records.map(t=>{const p=path.join(root,t.image),raw=fs.readFileSync(p);return {id:t.id,name:t.name,original:t.image,sha256:crypto.createHash('sha256').update(raw).digest('hex'),bytes:raw.length,date:'2026-12-23',source:'built-in image_gen',prompt:require('./peripheral-town-prompt-overrides.json')[t.id]||t.prompt,reference:'宛城城內-v1.png、城鎮場景風格規範.txt；原圖保留、發布q88同尺寸WebP',route:t.route};});
 fs.writeFileSync(path.join(__dirname,'handbook-world-scenes/周邊城池素材來源.json'),JSON.stringify(metadata,null,2)+'\n');
}
console.log('Peripheral towns: '+data.length+'; real road order from 徐州; no new story gates.');
