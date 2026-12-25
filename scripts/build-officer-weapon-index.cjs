'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function(){
 const root=path.resolve(__dirname,'..'),c={};c.window=c;vm.createContext(c);
 for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','蜀國武將技能資料.js','全武將補充技能資料.js','蜀國武將技能.js','武將裝備.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 const labels={};for(const p of c.OFFICER_PROPOSAL.entries.filter(p=>!p.holdingOnly&&!p.playerCard)){const label=c.TestRoster[p.name]?.weaponLabel||c.EquipmentSystem.weaponLabel(p.name);if(!label)throw Error('缺少兵器定義：'+p.name);labels[p.name]=label;}
 const file=path.join(root,'武將裝備.js'),source=fs.readFileSync(file,'utf8'),next=source.replace(/ \/\/ BEGIN GENERATED OFFICER WEAPONS[\s\S]*? \/\/ END GENERATED OFFICER WEAPONS/,()=> ' // BEGIN GENERATED OFFICER WEAPONS\n // 由完整武將名錄產生；城鎮頁不載入整套技能也可核對裝備。\n const officerWeaponLabels='+JSON.stringify(labels)+';\n // END GENERATED OFFICER WEAPONS');
 if(next===source&&!source.includes('const officerWeaponLabels='+JSON.stringify(labels)))throw Error('找不到兵器索引產生位置');if(next!==source)fs.writeFileSync(file,next);return labels;
};
if(require.main===module)console.log('Prepared '+Object.keys(module.exports()).length+' lightweight officer weapon labels');
