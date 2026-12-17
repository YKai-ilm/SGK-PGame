'use strict';
window.ProgressRewards=(()=>{
 const number=x=>Number.isSafeInteger(x)&&x>=0?x:0;
 function init(s){s.rewards??={};const r=s.rewards;window.SharedWallet.init(s);r.claims??={};r.history=Array.isArray(r.history)?r.history:[];r.modes??={};for(const mode of ['story','battle']){const m=r.modes[mode]??={};m.visited=Array.isArray(m.visited)?[...new Set(m.visited)]:[];m.teamReady=!!m.teamReady;}return r;}
 function sync(s){window.ChestSystem?.syncUnlocked(s);const r=init(s);for(const mode of ['story','battle']){if(Object.entries(s.teams).some(([k,t])=>(mode==='battle'?k==='battle':k.startsWith('story:'))&&t.slots?.some(n=>s.unlocks[mode].heroes.includes(n))))r.modes[mode].teamReady=true;}return r;}
 const chapterAmounts=Object.freeze({main:20,sub:10});
 function grainObjective(s){
  const g=s.storyEvents?.grainRoute||{};
  if(g.completed)return '運糧護衛已完成：隊長獲救、糧車接回，已向糜竺覆命。';
  if(g.cargoVerified)return '目前：回徐州城主府向糜竺作最後覆命，完成運糧護衛。';
  if(g.cargoChecked)return '目前：到徐州城西找糧隊管事清點糧車，安排接運。';
  if(g.campWon)return '目前：查看黑風寨內的糧車，確認刻記與糧袋。';
  if(g.marksKnown)return '目前：由糧道谷關前往黑風寨，擊退鄧茂、奪回糧車。';
  if(g.trailKnown)return '目前：到徐州城西找糧隊管事確認糧車標記。';
  if(g.reported)return '目前：到徐州客棧找護衛隊長，詢問追糧線索。';
  if(g.captainGift)return '目前：回徐州城主府向糜竺報平安，安排隊長到客棧休養。';
  if(g.rescueWon)return '目前：與糧道茶站旁的受傷隊長交談，領取贈禮後回城覆命。';
  if(g.heardMing)return '目前：與糧道上的受傷隊長交談，開始救援。';
  if(g.routeKnown)return '目前：前往糧道谷關的茶站，向明叔打聽消息。';
  return '救回隊長、奪回糧車，經管事核對後完成糜竺覆命。';
 }
 function threeZhangObjective(s){const p=s.storyEvents?.threeZhang||{};
 if(p.completed)return '已向皇甫嵩完成兩城回報；副章節獎勵可領取。';
 if(p.quyangRecovered)return '目前：回廣宗軍前向皇甫嵩覆命，交接兩城軍情。';
 if(p.quyangWon)return '目前：返回下曲陽城外，與張寶交談並確認處置。';
 if(p.quyangScouted)return '目前：在下曲陽城外與張寶交談，準備進軍。';
 if(p.quyangRefugees)return '目前：詢問下曲陽城外的引路鄉民，查明城門守備。';
 if(p.quyangOrdered)return '目前：由廣宗軍前出口前往下曲陽，先安置逃難居民。';
 if(p.reported)return '目前：再與廣宗軍前的皇甫嵩交談，聽取後續軍報。';
 if(p.guangzongRecovered)return '目前：返回廣宗軍前向皇甫嵩回報收復軍情。';
 if(p.won)return '目前：回廣宗攻城口處置張梁。';
 return '依軍令收復失地、安置百姓，完成軍前回報。';
 }
 function miObjective(s){let f={};try{f=JSON.parse(localStorage.getItem('three-kingdoms-xuzhou-story-v1')||'{}').flags||{};}catch{}if(f.miMatchmakingDiscussed&&!f.miFamilyVisited)return '任務：再訪糜家。到徐州城西與糜太公交談。';if(f.miFamilyVisited&&!f.miZhenPromised)return '目前：與糜貞確認心意。';if(f.miZhenPromised&&!f.miFamilyReturned)return '目前：回城主府找糜竺，告知親事已定。';return s.storyEvents?.grainRoute?.miRecruited?'已取得糜竺相助；親事已定，婚期另議。':'完成義勇成軍、糜貞待嫁後，找糜竺說媒。';}
 // 攻略重測雖可配置同名旗標，只有正式蜀線（含沒有陣營欄的舊存檔）可領。
 const formalSwallowShu=s=>window.SWALLOW_CAMPAIGN===true&&!window.GUIDE_EDITION&&
  !window.SceneTest?.active()&&s.mode==='story'&&(!s.storyFaction||s.storyFaction==='蜀');
 function swallowDongRows(s){
  if(!formalSwallowShu(s))return [];
  const e=s.storyEvents||{},sishui=e.dongRelief?.completed===true&&e.dongSishui?.reported===true;
  const hulao=sishui&&e.dongHulao?.reported===true;
  const finale=hulao&&e.dongCoalition?.completed===true&&e.dongHulao?.checked===true&&
   typeof e.dongHulao?.wonRun==='string'&&!!e.dongHulao.wonRun&&e.dongFinale?.phase==='departed';
  return [
   ['4-3','汜水交鋒','sub',sishui,'在汜水關前清點末隊，再回聯軍營地向袁紹完整覆命。'],
   ['4-4','虎牢鏖戰','sub',hulao,'戰後向虎牢斥候確認關道，再回聯軍營地向袁紹完整覆命。'],
   ['4','討董會盟','main',finale,'虎牢覆命後交接聯軍軍務，從營門「整隊離營」完成本章；一般返回陳留不算。']
  ];
 }
 function swallowXuzhouReliefRows(s){
  if(!formalSwallowShu(s))return [];
  const e=s.storyEvents||{},p=e.xuzhouEvacuation||{};
  const done=p.handed===true&&p.placed===true&&p.scouted===true&&p.checked===true&&
   typeof p.wonRun==='string'&&!!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory'&&
   e.xuzhouSeal?.phase==='news';
  return [['6','徐州救難','main',done,'泗水勝後向船家完成末船清點，再回徐州城主府交印並聽完糜竺的小沛來報；只打贏或只交印均不算。']];
 }
 // First shipped 5-2/7-2 saves already recorded the victory receipt. Older saves
 // without a faction still qualify via formalSwallowShu, but a wonRun alone is not proof.
 function chapterVictory(p){
  return typeof p?.wonRun==='string'&&!!p.wonRun.trim()&&p.last?.runId===p.wonRun&&p.last.outcome==='victory'&&!p.pending;
 }
 function swallowNorthernAndXiapiRows(s){
  if(!formalSwallowShu(s))return [];
  const e=s.storyEvents||{},north=e.northEscort,water=e.xiapiWatergate;
  const northDone=e.northLetter?.phase==='routed'&&north?.scouted===true&&north.checked===true&&north.reported===true&&chapterVictory(north)&&e.pingyuanFarewell?.phase==='heard';
  const xiapiDone=e.xiaopeiStay?.phase==='routed'&&water?.lantern===true&&water.prepared===true&&water.checked===true&&chapterVictory(water)&&e.xiapiHandover?.phase==='closed';
  return [
   ['5','北地結援','main',northDone,'白狼坡勝後清點末車、回北平覆命，再於平原驛道聽完徐州口信；不用先離開平原。'],
   ['7','徐州易主','main',xiapiDone,'小沛整備後在下邳水門勝出並核對民船，再到白門樓聽完議事與徐州交接；只打贏或只聽議事均不算。']
  ];
 }
 function swallowXuduAndGuchengRows(s){
  if(!formalSwallowShu(s))return [];
  const e=s.storyEvents||{},split=e.xuzhouSplit,drum=e.guchengDrums;
  const xudu=e.xuduPlum?.phase==='routed'&&e.xuduPassage?.phase==='warned'&&
   split?.arrived===true&&split.briefed===true&&split.routed===true&&chapterVictory(split);
  const gucheng=xudu&&e.guchengLead?.phase==='warned'&&drum?.clerk===true&&drum.guanSeen===true&&
   drum.drums===3&&drum.zhangSeen===true&&drum.reunited===true&&drum.listed===true&&
   chapterVictory(drum)&&e.runanSupport?.phase==='heard';
  return [
   ['8','許都暗流','main',xudu,'走完青梅庭和衣帶出關；徐州外驛勝後，從「集結岔路」確認離散。一般返回許都不算。'],
   ['9','千里重聚','main',gucheng,'古城勝後敲第三聲、在前庭相認並點名；到汝南聽完趙雲與驛卒的新野邀約。已有趙雲武將卡不代替劇情。']
  ];
 }
 function chapterRows(s){
  if(!window.PlayerOfficer?.get(s))return [];
  let party=[];try{party=JSON.parse(localStorage.getItem('three-kingdoms-taoyuan-dialogue-v1')||'{}').party||[];}catch{}
  const oath=!!s.storyEvents?.peachOath,farewell=!!s.rewards?.claims?.taoyuanMotherFarewell;
  const entries=[
   ['1-1','關張相識','sub',oath||party.includes('關羽')&&party.includes('張飛'),'關羽、張飛皆正式加入劇情同行。'],
   ['1-2','桃園三結義','sub',oath,'完成桃園結義演出。'],
   ['1-3','桃園首戰','sub',farewell,'完成護村、森林救援與劉母正式餞行。'],
   ['1','桃園聚義','main',oath&&farewell,'完成本章故事並向劉母正式辭行；掃蕩離村不代替完成。'],
   ['2-1','運糧護衛','sub',!!s.storyEvents?.grainRoute?.completed,grainObjective(s)],
   ['2-2','義勇成軍','sub',!!s.storyEvents?.grainRoute?.armyFormed,'完成護軍後，與陶謙完整交談並領取成軍防具與劉關張武將卡。'],
   ['2-3','糜家小女','sub',!!s.storyEvents?.grainRoute?.miRecruited,miObjective(s)],
   ['2-4','華陀初現','sub',!!s.storyEvents?.yunlongRescue?.bookGiven,'完成救援、回徐州留宿，再與華陀完成贈書對話。'],
['3-3','討伐三張','sub',!!s.storyEvents?.threeZhang?.completed,threeZhangObjective(s)],
['4-2','接應先鋒','sub',!!s.storyEvents?.dongRelief?.completed,'接應先鋒後與孫堅交接，再回聯軍營地向軍需吏覆命。'],
['4-1','檄文再起','sub',!!s.storyEvents?.dongCoalition?.completed,'黃巾覆命後找陶謙領令，陳留登記，再依序拜會公孫瓚、曹操、袁紹。'],
['3','黃巾烽火','main',!!s.storyEvents?.threeZhang?.chapterCompleted,'完成討伐三張後，回徐州向陶謙完整回報。'],
['3-2','宛城討伐','sub',!!s.storyEvents?.wancheng?.completed,'韓忠投降或攻城獲勝後安置百姓，再向朱儁完整覆命。'],
['han-campaign','漢軍會師','sub',!!s.storyEvents?.hanCampaign?.completed,'奉盧植之命前往長社，完成接應與解圍，送別盧植後隨朱儁南下聽取軍情。'],
['3-1','初戰黃巾','sub',!!s.storyEvents?.yellowOpening?.completed,'擊退鄧茂、程遠志，向前線軍吏交代，再回徐州向陶謙完成回報。'],
   ...swallowDongRows(s),
   ...swallowXuzhouReliefRows(s),
   ...swallowNorthernAndXiapiRows(s),
   ...swallowXuduAndGuchengRows(s)
  ];
  return entries.map(([chapter,name,type,done,desc])=>({id:'chapter-'+chapter,kind:'achievement',name:(type==='main'?'主章節':'副章節')+'・'+name,desc:desc+' 首次獎勵，可補領，原有獎勵不變。',value:+done,goal:1,coins:0,diamonds:0,playerFragments:chapterAmounts[type],chestCount:type==='main'?1:0,chestRewardKey:type==='main'?'chapter:'+chapter+':tier2-chest-v1':null,targetMode:'story',global:true,rewardKey:'chapter:'+chapter+':player-fragments-v1'}));
 }
 function rows(s){const r=sync(s),m=r.modes[s.mode],done=s.tutorial.status==='completed',skipped=s.tutorial.status==='skipped';return [
 {id:'tutorial',kind:'task',name:done?'完整教學獎勵':'首次入城獎勵',desc:done?'完成四段演練。舊版完成資格也可領取。':skipped?'跳過教學，領取基本獎勵。':'完成教學或確認跳過後領取。',value:done||skipped?1:0,goal:1,coins:done?200:100,letterCount:done?2:0,targetMode:'story',global:true},
 {id:'tutorialLetters',kind:'task',name:'教學字卡補領',desc:'已領過舊版教學金幣，可補領兩張蜀國青色單字卡，不重發金幣。',value:done&&!!r.claims.tutorial?1:0,goal:1,coins:0,letterCount:2,targetMode:'story',global:true},
 {id:'factions',kind:'task',name:'認識五方勢力',desc:'在字卡庫瀏覽魏、蜀、吳、群雄、東漢。',value:m.visited.length,goal:5,coins:100},
 {id:'team',kind:'task',name:'整備第一支隊伍',desc:'保存至少含一名已解鎖武將的隊伍。',value:+m.teamReady,goal:1,coins:100},
 {id:'graduate',kind:'achievement',name:'演武結業',desc:'完整完成四段教學；跳過不會解鎖。',value:+done,goal:1,coins:0,diamonds:5,targetMode:'story',global:true},
 {id:'taoyuanFunding',kind:'achievement',name:'三國人生啟動資助',desc:'完成張世平的贈禮對話，獲得第一筆起兵軍資。',value:+!!r.claims.taoyuanMerchant,goal:1,coins:0,diamonds:2,targetMode:'story',global:true},
 {id:'peachOath',kind:'achievement',name:'桃園三結義',desc:'劉備、關羽、張飛於桃園結為兄弟。',value:+!!s.storyEvents?.peachOath,goal:1,coins:0,diamonds:2,targetMode:'story',global:true},
 {id:'yunlongRescue',kind:'achievement',name:'仁心救援',desc:'於雲龍山協助華陀救醒小牛，與大牛、小牛回徐州留宿。',value:+!!s.storyEvents?.yunlongRescue?.completed,goal:1,coins:0,diamonds:2,targetMode:'story',global:true},
 {id:'collect1',kind:'achievement',name:'初識名將',desc:'累計解鎖一名武將。',value:s.unlocks[s.mode].heroes.length,goal:1,coins:0,diamonds:2},
 {id:'collect3',kind:'achievement',name:'群英初聚',desc:'累計解鎖三名不同武將。',value:s.unlocks[s.mode].heroes.length,goal:3,coins:0,diamonds:5}
 ,...[
 ['tenfold-1','強人所難1',!!s.storyEvents?.wancheng?.won&&s.storyEvents.wancheng.wonRoute==='direct','完成宛城十倍強攻；需連戰時，須連同後續張寶戰一起獲勝。'],
 ['tenfold-2','強人所難2',!!s.storyEvents?.threeZhang?.won&&s.storyEvents.threeZhang.wonStage==='assault','打贏廣宗張梁的十倍首攻；正常黎明奇襲不列入。']
 ].map(([id,name,done,desc])=>({id,name,desc,kind:'achievement',value:+done,goal:1,coins:0,diamonds:20,attributeCardLow:1,targetMode:'story',global:true,rewardKey:id+':reward-v1'})),...(s.storyEvents?.threeLords?.completed?[{id:'three-lords',name:'黃巾當立，三公齊聚',desc:'完成天地人三公隱藏討伐並向陶謙覆命。',kind:'achievement',value:1,goal:1,coins:0,diamonds:0,attributeCard:1,targetMode:'story',global:true,rewardKey:'three-lords:achievement-v1'}]:[]),...chapterRows(s)].filter(x=>s.mode==='story'||['factions','team'].includes(x.id)).filter(x=>x.id!=='tutorialLetters'||(done&&r.claims.tutorial&&!r.claims.tutorial.letters?.length&&!r.claims.tutorialLetters)).map(x=>{const key=x.rewardKey||((x.global?x.id:s.mode+':'+x.id)+(x.kind==='achievement'?':diamonds-v1':''));const legacyKey=key.replace(/:diamonds-v1$/,'');const claimed=!!r.claims[key]||!!r.claims[legacyKey]||r.history.some(h=>h.key===key||h.key===legacyKey);const chestClaimed=x.chestRewardKey&&(!!r.claims[x.chestRewardKey]||r.history.some(h=>h.key===x.chestRewardKey||h.chestRewardKey===x.chestRewardKey));const topUp=!!x.chestRewardKey&&claimed&&!chestClaimed;return {...x,name:(s.mode==='battle'?'對戰 · ':'')+x.name,desc:x.desc+(topUp?' 已領玩家碎片，本次僅補領二級寶箱。':''),playerFragments:topUp?0:x.playerFragments,chestCount:chestClaimed&&!claimed?0:x.chestCount,diamonds:x.diamonds||0,key:topUp?x.chestRewardKey:key,claimed:x.chestRewardKey?claimed&&chestClaimed:claimed};});}

 function drawLetters(s,mode,count){
  const pool=[...new Set(OFFICER_PROPOSAL.entries.filter(p=>p.faction==='蜀').map(p=>p.name).join(''))];
  window.ChestSystem?.init(s);
  const owned=s.unlocks[mode];const fresh=pool.filter(ch=>!owned.letters.includes(ch)),old=pool.filter(ch=>owned.letters.includes(ch)),picked=[];
  // 優先抽尚未持有的字，同次不重複；若全持有仍保留張數，不重置成長。
  while(picked.length<count){const list=fresh.length?fresh:old;if(!list.length)throw Error('蜀國字卡池不足');const a=new Uint32Array(1);crypto.getRandomValues(a);picked.push(list.splice(Math.floor(a[0]/4294967296*list.length),1)[0]);}
  s.chests??={};const bag=s.chests[mode]??={};bag.letterProgress??={};bag.letterCopies??={};
  for(const ch of picked){if(!owned.letters.includes(ch))owned.letters.push(ch);bag.letterProgress[ch]??={level:1,xp:0,quality:'青'};bag.letterCopies[ch]=(bag.letterCopies[ch]||0)+1;}
  window.ChestSystem?.syncUnlocked(s);
  return picked;
 }
 function claim(s,id){const item=rows(s).find(x=>x.id===id);if(!item||item.claimed||item.value<item.goal)return null;const r=s.rewards,mode=item.targetMode||s.mode,m=window.SharedWallet.init(s);
  const chestBag=item.chestCount?window.ChestSystem.init(s):null;if(chestBag&&!Number.isSafeInteger((chestBag.boxes[2]||0)+item.chestCount))throw Error('寶箱數量超出範圍');
  if(item.attributeCardLow){const count=s.storyItems?.attributeCardLow??0;if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(count+item.attributeCardLow))throw Error('屬性卡數量超出範圍');}
  if(item.attributeCard){const count=s.storyItems?.attributeCard??0;if(!Number.isSafeInteger(count)||count<0||!Number.isSafeInteger(count+item.attributeCard))throw Error('屬性卡數量超出範圍');}
  const letters=item.letterCount?drawLetters(s,mode,item.letterCount):[];
  if(item.playerFragments){const player=window.PlayerOfficer?.get(s);if(!player)return null;if(!Number.isSafeInteger(player.fragments+item.playerFragments))throw Error('玩家碎片數值超出範圍');player.fragments+=item.playerFragments;}
  if(chestBag)chestBag.boxes[2]=(chestBag.boxes[2]||0)+item.chestCount;
  if(item.attributeCardLow){s.storyItems??={};s.storyItems.attributeCardLow=(s.storyItems.attributeCardLow||0)+item.attributeCardLow;}
  if(item.attributeCard){s.storyItems??={};s.storyItems.attributeCard=(s.storyItems.attributeCard||0)+item.attributeCard;}
  m.coins+=item.coins;m.diamonds+=item.diamonds;
  const record={attributeCard:item.attributeCard||0,attributeCardLow:item.attributeCardLow||0,key:item.key,name:item.name,mode,coins:item.coins,diamonds:item.diamonds,playerFragments:item.playerFragments||0,chestCount:item.chestCount||0,chestRewardKey:item.chestCount?item.chestRewardKey:null,letters,at:new Date().toISOString()};r.claims[item.key]=record;if(item.chestCount)r.claims[item.chestRewardKey]=record;r.history.unshift(record);if(id==='tutorial')s.tutorial.reward='claimed';return record;}
 return{init,sync,rows,claim,chapterAmounts};
})();
