'use strict';
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
module.exports=function(out){
 const root=path.resolve(__dirname,'..'),c={};c.window=c;vm.createContext(c);
 for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','蜀國武將技能資料.js','全武將補充技能資料.js','蜀國武將技能.js','武將戰鬥換算.js','吞食武技攻略資料.js','variants/five-v-five/武技特色.js'])vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),c,{filename:f});
 const data=Object.fromEntries(c.SwallowSkillGuide.entries.map(p=>[p.name,p.skills.map((d,i)=>({...d,type:c.TestRoster[p.name].skills[i].effect||c.TestRoster[p.name].skills[i].id,quality:p.quality,weaponKind:c.TestRoster[p.name].kind,weaponLabel:c.TestRoster[p.name].weaponLabel,identity:c.SwallowMartialIdentity.resolve({hero:p.name,name:d.name,type:c.TestRoster[p.name].skills[i].effect||c.TestRoster[p.name].skills[i].id,mode:d.mode,scope:d.balance?.scope,attack:!!d.balance?.attack?.length||/傷害/.test(d.text),weaponKind:c.TestRoster[p.name].kind,weaponLabel:c.TestRoster[p.name].weaponLabel,role:c.OFFICER_PROPOSAL.entries.find(v=>v.name===p.name)?.role}),original:c.TestRoster[p.name].skills[i]}))]));
 if(out)fs.writeFileSync(path.join(out,'吞食武技資料.js'),'window.SwallowMartialCatalog='+JSON.stringify(data)+';\nwindow.SwallowPlayerMartialCatalog='+JSON.stringify(c.SwallowPlayerSkillGuide)+';\n');
 return data;
};
