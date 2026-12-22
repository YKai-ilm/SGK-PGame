'use strict';
// One dialogue/state definition for the game, atlas and isolated handbook replay.
(function(root){
 const origin='五丈原・秋營',road='渭水驛路',station='渭水驛站',office='渭水驛站・簿房',ward='西廊醫棚',home='渭水民居',gate='長安外關';
 const scenes=[
  {id:'weiwater-road',name:road,image:'weiwater-road.webp',group:'關中開門',kind:'story',points:[['往渭水驛站',76,12,station],['渭水民居',83,60,home],['回五丈原秋營',44,94,origin]],actors:[['沿路交接軍吏',73,40,'inspect'],['舊便橋',22,35,'bridge']]},
  {id:'weiwater-station',name:station,image:'weiwater-station.webp',group:'渭水驛站',kind:'place',points:[['簿房',49,27,office],['西廊醫棚',14,41,ward],['長安外關',87,30,gate],['回渭水驛路',48,85,road]],actors:[['驛卒',44,57,'local']]},
  {id:'weiwater-office',name:office,image:'共用室內場景/驛站-v1.webp',group:'渭水驛站',kind:'place',points:[['回驛站院落',50,91,station]],actors:[['驛丞',48,33,'clerk'],['史官',76,59,'historian']]},
  {id:'weiwater-infirmary',name:ward,image:'weiwater-infirmary.webp',group:'渭水驛站',kind:'place',points:[['回驛站院落',50,91,station]],actors:[['軍醫',27,56,'doctor'],['照料人',81,41,'caretaker'],['留守簿',77,29,'wardLedger']]},
  {id:'weiwater-home',name:home,image:'許昌市坊民居-v1.webp',group:'渭水民居',kind:'place',points:[['回渭水驛路',50,91,road]],actors:[['驛卒家屬',30,36,'family']]},
  {id:'changan-outer-pass',name:gate,image:'changan-outer-pass.webp',group:'長安外關',kind:'place',points:[['回渭水驛站',50,92,station]],actors:[['門卒',48,37,'guard'],['外關軍吏',81,44,'outerClerk']]}
 ];
 const dialogues={
  depart:[['交班軍吏','秋營的交班簿已核妥。後路接到渭水驛，沿途仍有未到的民車和軍報，請照簿查問。'],['姜維','交完的是今夜軍務，並非天下。到驛站先問驛丞；丞相病況另問軍醫，不要將傳聞當成訃報。']],
  inspectWithdraw:[['驗車軍吏','後路糧戶與傷兵的回條仍留在秋營。這是隨行民車的驗封，數目相合。'],['驗車軍吏','請交驛丞核印。舊便橋已被水沖毀，沿近岸大道便能到驛站。']],
  inspectHold:[['換哨軍吏','秋營接令與換哨已完成，原回條仍在。這份關外軍報帶著後軍的印記，請送驛丞核對。'],['換哨軍吏','舊便橋走不得，沿近岸大道往驛站。請勿把本營換哨當成長安已交城。']],
  register:[['驛丞','來路驗封與秋營交班相合，已登在通行簿。長安外關還要核印；若想探病，左邊西廊有軍醫。'],['驛丞','往長安只能帶兩張簿。一張給城門，一張留給沒跟上來的人。']],
  examine:[['軍醫','軍報未核實前，不能憑燈火或傳言斷人生死。請隨我看診。'],['旁白','軍醫掀開簾幕，查過脈息與呼吸。諸葛亮仍有知覺，正由隨行照料人守著。'],['軍醫','本人尚在人世，但不能再隨軍顛簸。先留安全床位，再到簿房登記護送；安置完成後我還要覆查。']],
  bed:[['照料人','西廊床位已清理，遮風、取水都方便。我會守在這裡；請驛丞將護送人手登簿。']],
  escort:[['驛丞','醫棚床位已留，護送人員與路程分別登記。請回醫棚找軍醫查安置，不能只憑這張登記就說救護完成。']],
  settled:[['軍醫','本人已在床位安置，護送記錄與留守簿相合。眼下需要靜養，不能出席議事。'],['照料人','照料由我們接手。日後到長安取得醫糧與醫官許可，再問本人是否能出席。']],
  deathRoute:[['史官','這是一條病逝查證路線。仍須軍醫當面核實病逝、史官對照本人身分，最後由你讀完並封存；暫緩或離開不會算作病逝。']],
  deathDoctor:[['軍醫','我已按此份軍報當面核驗本人，脈息與呼吸俱止，確為病逝。請史官再核身分與記錄，不可張冠李戴。']],
  deathIdentity:[['史官','已對照軍醫實見、隨行人員與本人籍記，身分相符。仍請讀完末段並確認封存，才登入正式軍簿。']],
  sealDeath:[['史官','軍醫實見與身分查證俱全。今日正式封存諸葛亮病逝軍報，原交班回條照舊保存。'],['姜維','後軍由我暫承此令。守好留下的人，不以一封軍報抹去他們已走的路。']],
  familyStation:[['驛卒家屬','我們找的是同一部民車。麻煩帶話，請他們到驛站院落清點，家人會在那裡接。'],['旁白','民車的車號與家屬說法已核對，回驛站可向驛卒確認。']],
  familyWait:[['驛卒家屬','既然民車就在近岸，家人留在屋裡等更穩妥。請替我們把車號留給驛卒。'],['旁白','家人原地等候的安排已記下，回驛站可向驛卒確認。']],
  familyClose:[['驛卒','車號與家屬已對上，接應安排照原選擇留簿，不再重辦。'],['驛卒','院裡的井水可供歇腳，馬廄也有寄放行囊的地方；通行和軍醫查訪照常辦理。']]
 };
 function validPrior(p){return !!p&&typeof p.runId==='string'&&!!p.runId.trim()&&typeof p.wuduRun==='string'&&!!p.wuduRun.trim()&&((p.ending==='withdraw'&&p.handover==='wounded-and-households-accounted')||(p.ending==='hold'&&p.handover==='orders-received-and-watch-confirmed'));}
 const equal=(a,b)=>validPrior(a)&&validPrior(b)&&['runId','wuduRun','ending','handover'].every(k=>a[k]===b[k]);
 const initial=prior=>validPrior(prior)?{prior:{...prior},proof:{}}:null;
 const has=(p,k)=>validPrior(p?.prior)&&p?.proof?.[k]===p.prior.runId;
 const seenAlive=p=>has(p,'examine');
 const deathEvidence=p=>has(p,'deathRoute')&&has(p,'deathDoctor')&&has(p,'deathIdentity');
 const settled=p=>seenAlive(p)&&has(p,'bed')&&has(p,'escort')&&has(p,'settled');
 const life=p=>seenAlive(p)?(settled(p)?'resting':'alive-unsettled'):deathEvidence(p)&&has(p,'sealDeath')?'deceased':'unknown';
 const lifeLabels={unknown:'病況待查','alive-unsettled':'已見存活・尚待安置',resting:'生還・休養中',deceased:'已核實病逝'};
 function can(p,key,scene){
  if(!validPrior(p?.prior))return false;
  if(key==='depart')return scene===origin&&!has(p,key);
  if(!has(p,'depart')||has(p,key))return false;
  if(key==='inspect')return scene===road;
  if(key==='register')return scene===office&&has(p,'inspect');
  if(key==='examine')return scene===ward&&!has(p,'deathDoctor')&&!has(p,'sealDeath');
  if(key==='bed')return scene===ward&&seenAlive(p);
  if(key==='escort')return scene===office&&seenAlive(p)&&has(p,'bed');
  if(key==='settled')return scene===ward&&seenAlive(p)&&has(p,'bed')&&has(p,'escort');
  if(key==='deathRoute')return scene===office&&!seenAlive(p)&&!has(p,'sealDeath');
  if(key==='deathDoctor')return scene===ward&&has(p,'deathRoute')&&!seenAlive(p);
  if(key==='deathIdentity')return scene===office&&has(p,'deathDoctor')&&!seenAlive(p);
  if(key==='sealDeath')return scene===office&&deathEvidence(p)&&!seenAlive(p);
  if(['familyStation','familyWait'].includes(key))return scene===home&&!has(p,'familyStation')&&!has(p,'familyWait');
  if(key==='familyClose')return scene===station&&(has(p,'familyStation')||has(p,'familyWait'));
  return false;
 }
 const lines=(p,key)=>dialogues[key==='inspect'?(p.prior.ending==='withdraw'?'inspectWithdraw':'inspectHold'):key];
 function apply(p,key,scene){if(!can(p,key,scene))return false;(p.proof??={})[key]=p.prior.runId;return true;}
 const completed=p=>has(p,'depart')&&has(p,'inspect')&&has(p,'register');
 root.WeiwaterStory={origin,road,station,office,ward,home,gate,scenes,dialogues,initial,validPrior,equal,has,can,lines,apply,completed,life,lifeLabels};
 if(typeof module!=='undefined')module.exports=root.WeiwaterStory;
})(typeof window==='undefined'?globalThis:window);
