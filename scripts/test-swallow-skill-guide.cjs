const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
const c={};c.window=c;vm.createContext(c);
for(const f of ['人物評定草案.js','武將品質草案.js','測試角色.js','武將戰鬥能力資料.js','蜀國武將技能資料.js','全武將補充技能資料.js','蜀國武將技能.js','武將戰鬥換算.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
const before=JSON.stringify(c.TestRoster);vm.runInContext(fs.readFileSync('吞食武技攻略資料.js','utf8'),c);
assert.equal(JSON.stringify(c.TestRoster),before,'guide must not mutate shared combat skills');
const rows=c.SwallowSkillGuide.entries,playable=c.OFFICER_PROPOSAL.entries.filter(p=>!p.holdingOnly);
assert.equal(rows.length,playable.length);assert.equal(c.SwallowSkillGuide.implemented,true);
let confirmed=0,proposals=0,passive=0,balanced=0;
for(const row of rows){assert.equal(row.skills.length,2);for(const [i,s]of row.skills.entries()){
 assert.equal(s.name,row.name==='陳宮'&&c.TestRoster[row.name].skills[i].name==='八陣圖'?'四宮八陣':c.TestRoster[row.name].skills[i].name);assert.equal(s.source.text,c.TestRoster[row.name].skills[i].desc);
 assert(s.text.length>0&&s.target&&s.duration);assert(!/undefined|NaN|秒|冷卻|待討論/.test(s.text+s.duration),row.name+' '+s.name);
 assert(Number.isInteger(s.cost)&&s.cost>=0&&s.cost<=100);assert.equal(s.mode==='被動',s.cost===0);
 if(s.mode==='被動')passive++;
 if(s.status==='已確認方向'){assert(['劉備','關羽','張飛','馬超','諸葛亮','周瑜','徐庶','呂蒙','呂布','皇甫嵩','曹操','荀彧'].includes(row.name));confirmed++;}else if(s.status==='已平衡審查'){assert(s.balance);balanced++;}else{assert.equal(s.status,'待審閱提案');proposals++;}
}}
assert.equal(confirmed,18);assert.equal(passive,2);
assert.equal(balanced,498);assert.equal(proposals,4);
const get=(n,i)=>rows.find(p=>p.name===n).skills[i];
assert.equal(get('劉備',0).cost,40);assert(get('劉備',0).text.includes('謀攻 ×120%＋輔助力 ×30%'));
assert.equal(get('關羽',0).cost,80);assert(get('關羽',0).text.includes('第三刀必定暴擊'));assert(get('關羽',0).text.includes('8%'));assert(get('關羽',0).text.includes('再乘1.5'));assert(get('關羽',0).text.includes('不附帶降速'));assert(get('關羽',0).text.includes('流血2回合'));
assert.equal(get('張飛',0).cost,80);assert(get('張飛',0).text.includes('30%'));assert.equal(get('張飛',1).cost,40);
for(const [name,word]of [['趙雲','連刺7次'],['黃忠','連射3箭'],['關平','不繼承青龍斬'],['夏侯惇','反擊'],['張角','接力'],['周倉','自療'],['馬良','治療提高'],['廖化','解除']])assert(get(name,0).text.includes(word)||get(name,1).text.includes(word),name+'特色遺失');
for(const file of ['variants/five-v-five/game.js','variants/five-v-five/ui.js','variants/five-v-five/驗證入口.html'])assert(!fs.readFileSync(file,'utf8').includes('吞食武技攻略'),'guide must stay out of gameplay');
console.log(`PASS ${rows.length} officers, ${confirmed} approved skills, ${balanced} balanced skills, ${proposals} preserved Zhao/Huang skills, ${passive} passives; original combat data unchanged`);
