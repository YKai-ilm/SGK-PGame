'use strict';
// 攻略專用提案。遊戲戰鬥程式不得引用此檔；未審閱項目不視為實裝規則。
window.SwallowSkillGuide=(()=>{
 const pct=n=>Math.round(n*100)+'%',clamp=(n,a,b)=>Math.min(b,Math.max(a,n));
 const approved={
  '荀彧:1':{cost:40,target:'我方單人（可選自己）',duration:'解除立即；減傷 2 回合',text:'主動施放，不必先受擊或低生命；選定存活友軍受到的物理與謀略傷害降低35%，持續2回合，同類減傷不疊加。同時解除其身上所有持續傷害狀態，包含燒傷、炸傷、流血、中毒等，清除剩餘持續時間及尚未結算的持續傷害。不補回已損失的生命，不復活；解除後仍可能被重新附加持續傷害狀態。'},
  '曹操:0':{cost:60,target:'我方全體存活者',duration:'2 回合',text:'鼓舞我方全體存活武將，出手速度提高12%，並使物攻、謀攻各提高5%，物防、謀防各提高5%，全部持續2回合。不增加每回合行動次數；同類加速取最高值，同源雙攻與雙防加成不疊加，重複施放刷新持續時間。'},
  '皇甫嵩:0':{cost:70,target:'我方全體存活者',duration:'2 回合',text:'主動施放，不必先受擊或低生命；我方全體存活武將受到的物理與謀略傷害降低20%，持續2回合。同時各自獲得施放當下自身當前生命15%的護盾，持續2回合或吸收完畢為止；不以最大生命或皇甫嵩的生命計算，護盾生成後不隨生命變動而重算。同源護盾不累加，重複施放取較高護盾值並刷新持續時間。'},
  '呂蒙:0':{cost:60,target:'敵方單人',duration:'立即',text:'先造成物攻 ×170%的物理傷害，目標存活時再造成謀攻 ×135%的謀略傷害；依序結算，分別計算物防與謀防。'},
  '呂布:0':{cost:60,target:'選定敵人所在一排',duration:'立即',text:'傷害前移除同排存活敵人當前護盾30%，不直接扣生命，再各造成物攻 ×150%的物理傷害。附帶2%吸血：本招對所有敵人實際扣除生命的總傷害 ×2%轉為自身生命恢復，不超過自身最大生命；移除護盾、護盾吸收及溢出傷害不計入吸血。'},
  '呂布:1':{cost:80,target:'選定敵人所在一排',duration:'傷害立即；可能震懾至下次行動',text:'各造成物攻 ×120%的物理傷害，每名存活目標獨立判定35%機率震懾，失去下一次行動。附帶2%吸血：本招對所有敵人實際扣除生命的總傷害 ×2%轉為自身生命恢復，不超過自身最大生命；護盾吸收及溢出傷害不計入吸血。'},
  '徐庶:1':{cost:30,target:'我方單人（可選自己）',duration:'立即',text:'解除選定存活友軍身上所有妨害類負面狀態，包含震懾、牽制、壓退、減速、倒戈、削攻、破防，以及燒傷、炸傷、流血、中毒等所有持續傷害狀態；清除其剩餘持續時間及尚未結算的持續傷害。不移除有益效果，不補回已損失的生命、不恢復已失去的行動、不復活；不取消敵方仍持續生效的技能來源，解除後再次受到攻擊仍可能重新附加狀態。'},
  '周瑜:0':{cost:70,target:'敵方全體，每名敵人獨立判定',duration:'傷害立即；燒傷 3 回合',text:'對每名存活敵人獨立判定65%機率命中，命中者受到謀攻 ×135%的謀略傷害。成功造成傷害者附加燒傷3回合，自施放當回合結束起，每回合結束扣除受傷者最大生命5%，共結算三次；未成功造成傷害者不附加燒傷。燒傷不受防禦與增減傷影響，可由護盾吸收；同來源燒傷不疊加，重複施放成功時刷新為3回合。'},
  '諸葛亮:1':{cost:60,target:'敵方全體及我方全體',duration:'妨害與加速 1 回合；震懾至下次行動',text:'不造成直接傷害。每名存活敵人獨立判定70%機率受到妨害，成功後等機率隨機五選一，每人只附加一種，敵人之間可以抽到相同效果：①震懾：失去下一次行動；②牽制：下一回合排在未受牽制者之後行動，仍可執行原指令；③減速：出手速度降低30%，持續1回合；④削攻：物攻與謀攻降低20%，持續1回合；⑤破防：物防與謀防降低20%，持續1回合。不論敵方妨害是否成功，我方全體存活武將出手速度提高15%，持續1回合。同類效果取較強者，不相加；不增加行動次數。'},
  '諸葛亮:0':{cost:90,target:'敵方全體，每名敵人獨立判定',duration:'共 2 回合（含施放當回合）',text:'施放後持續兩回合：當前回合立即降落一次隕石，下一回合開始時再自動降落一次，共兩次。每次對每名存活敵人各自獨立判定70%機率命中；命中者受到謀攻 ×120%的謀略傷害。成功造成傷害者附加炸傷，於該回合結束時再受到自身最大生命3%的炸傷傷害，結算一次後消失；未成功造成傷害者不附加炸傷。次回合重新判定命中與炸傷，不沿用前回合結果。後續自動落石不額外消耗怒氣，也不占用施放者下一回合的行動。'},
  '馬超:0':{cost:80,target:'主目標所在排及其後方相鄰一排',duration:'立即',text:'從主目標所在排起算兩排：第一排存活敵人各受物攻 ×150%的物理傷害，第二排存活敵人各受物攻 ×100%的物理傷害；再對存活主目標向前連刺兩下，第一刺造成物攻 ×100%、第二刺造成物攻 ×70%的物理傷害。各段分別計算物防。若主目標已在最後排，只攻擊該排，不繞回前排；不附帶壓退。'},
  '馬超:1':{cost:40,target:'敵方單人；依敵方陣型狀態影響全體',duration:'本回合，至回合結束',text:'本回合優先於一般行動，第一個施放。若敵方具有生效中的陣型，強制衝散陣型，使敵方本回合處於無陣型；回合結束後僅在原陣型仍符合成陣條件時恢復。若敵方原本沒有生效中的陣型，則對全體存活敵人各造成物攻 ×15%的物理傷害，並令其出手速度降低15%，至本回合結束。兩種情況均壓制存活主目標，使物防與謀防降低30%，維持至本回合結束。不造成謀攻傷害。'},
  '劉備:0':{cost:40,target:'我方單人（可選自己）',duration:'立即',text:'恢復謀攻 ×120%＋輔助力 ×30%生命。只能治療存活者；全自動優先選生命比例最低的受傷友軍。'},
  '劉備:1':{cost:40,target:'我方單人（可選自己）',duration:'2 回合',text:'提供輔助力 ×150%護盾。取消生命低於60%的限制，可提前保護；同源護盾不累加。'},
  '關羽:0':{cost:80,target:'敵方單人',duration:'立即；流血 2 回合',text:'連斬三刀，依序造成物攻 ×60%、×80%、×120%的物理傷害，每刀分別計算防禦。第三刀必定暴擊，採武將當前暴擊傷害倍率；另有8%機率直接擊殺普通士兵。對將領不直接擊殺，同一8%判定成功時，第三刀的暴擊傷害再乘1.5。第三刀令存活目標流血2回合，每回合結束造成物攻 ×20%的物理傷害；同源流血不疊加，重複施放刷新持續時間。不附帶降速。'},
  '關羽:1':{cost:40,target:'敵方單人',duration:'傷害立即；減速 2 回合',text:'造成物攻 ×100%的物理傷害，出手速度降低35%，持續2回合。同類減速取較強者，不相加。'},
  '張飛:0':{cost:80,target:'敵方全體',duration:'傷害立即；震懾至下次行動',text:'各造成物攻 ×100%的物理傷害；每名存活敵人獨立判定30%機率受到震懾，失去下一次行動。'},
  '張飛:1':{cost:40,target:'自身',duration:'2 回合',text:'主動施放，受到的物理、謀略傷害降低35%，持續2回合。不必先受擊。'}
 };
 function legacyProposal(name,index,s){
  const exact=approved[name+':'+index];if(exact)return {...exact,status:'已確認方向',mode:'主動',notes:[]};
  const type=s.effect||s.id,r=s.ratio||1.2,d={cost:40,target:'敵方單人',duration:'立即',mode:'主動',status:'待審閱提案',text:'',notes:[]};
  const damage=(kind,ratio)=>`${kind} ×${pct(ratio)}的${kind==='物攻'?'物理':'謀略'}傷害`;
  const heal=ratio=>`謀攻 ×${pct(ratio)}＋輔助力 ×30%生命`;
  const timed=()=>{d.duration='2 回合';};
  switch(type){
   case 'strike':case 'magicStrike':d.cost=r>=2?60:40;d.text='造成'+damage(type==='strike'?'物攻':'謀攻',clamp(r,1,2.5))+'。';break;
   case 'cleave':d.cost=60;d.target='選定敵人所在一排';d.text='橫掃同排存活敵人，各造成'+damage('物攻',clamp(r*.7,.8,1.5))+'。不再計算道路長寬。';break;
   case 'magicBlast':d.cost=70;d.target='選定敵人所在一排';d.text='各造成'+damage('謀攻',clamp(r*.75,.8,1.5))+'。';break;
   case 'hybridStrike':d.cost=60;d.text='先造成'+damage('物攻',r)+'，目標存活時再造成'+damage('謀攻',s.magicRatio)+'；分別計算物防與謀防。';break;
   case 'multiStrike':d.cost=r*s.hits>2.5?80:60;d.text=`對同一敵人連擊${s.hits}次，每次造成${damage('物攻',r)}，各次分別計算防禦；目標死亡便停止，不轉移剩餘連擊。`;break;
   case 'dragonBurst':d.cost=90;d.target='敵方單人，波及其相鄰十字格敵人';d.text='原地連刺7次，主目標每刺物攻 ×50%（七刺合計350%），主目標相鄰十字格敵人每刺物攻 ×15%物理傷害；主目標不重複承受波及傷害。每刺分別計算防禦，主目標死亡便停止；存活的主目標下一回合最後行動。';break;
   case 'volley':d.cost=90;d.text='連射3箭，依序造成物攻 ×80%、×100%、×130%物理傷害，每箭分別計算防禦。第三箭額外暴擊率 +30%，暴擊成功時再加15%暴擊傷害。目標死亡時，尚未射出的箭改選生命比例最低的存活敵人。';break;
   case 'cavalry':case 'familyCavalry':d.cost=80;d.target='選定敵人所在一排';d.duration='傷害立即；壓退 1 回合';d.text=`騎兵連衝${type==='cavalry'?3:s.hits}次，每次對同排敵人造成${damage('物攻',type==='cavalry'?.55:Math.min(r,.65))}。擊退改為壓退：目標下一回合排在未受壓退者之後行動，不改動軍陣格位。`;break;
   case 'inheritedTriple':case 'familyTriple':d.cost=70;d.text=`對單一敵人連斬三刀，倍率依序為物攻 ×${s.hitRatios.map(pct).join('、×')}，各刀分別計算防禦；目標死亡便停止。第三刀有20%機率震懾，令目標失去下一次行動；取消道路擊退，不繼承青龍斬的必定暴擊與必殺。`;d.duration='傷害立即；可能震懾至下次行動';if(s.finalArmorDuration)d.text+='第三刀結算前降低目標物防10%，持續2回合。';if(s.finalSlowDuration)d.text+='第三刀令目標出手速度降低20%，持續2回合。';break;
   case 'lingStrike':d.cost=60;d.text='連擊同一敵人2次，每次物攻 ×100%物理傷害；自身或同排友軍自上次本人行動後曾受到敵方直接傷害時，每次提高至 ×130%。目標死亡便停止。';break;
   case 'lingGuard':d.target='我方另一人';d.duration='2 回合';d.text='為生命低於60%的另一名友軍提供施放者最大生命12%的護盾，持續2回合；同源不累加。';break;
   case 'fire':d.cost=90;d.target='敵方全體';d.duration='傷害立即；燃燒 2 回合';d.text='隕石對敵方全體各造成謀攻 ×100%謀略傷害，並附加燃燒2回合。回合末扣除目標最大生命3%，每次最多為施放者謀攻 ×50%；不受防禦與增減傷影響，可由護盾吸收。同源燃燒不疊加，重複施放刷新。';break;
   case 'slow':if(!s.effect){d.cost=60;d.target='敵方全體';d.text='不造成直接傷害，敵方全體出手速度降低30%。';}else{d.cost=60;d.target='選定敵人所在一排';d.text='各造成'+damage('謀攻',Math.min(r,1.1))+'，出手速度降低25%。';}timed();break;
   case 'physicalSlow':d.text='造成'+damage('物攻',Math.min(r,1.7))+'，出手速度降低30%。';timed();break;
   case 'weaken':case 'weakenArea':d.cost=type==='weakenArea'?70:40;d.target=type==='weakenArea'?'選定敵人所在一排':'敵方單人';d.text='造成'+damage('謀攻',type==='weakenArea'?Math.min(r,1):r)+'，出手速度降低35%。';timed();break;
   case 'break':case 'areaBreak':{const area=type==='areaBreak'||!s.effect;d.cost=area?70:50;d.target=area?'選定敵人所在一排':'敵方單人';d.text=`先降低${area?'同排敵人':'目標'}謀防${area?'20':'25'}%，持續2回合，再造成${damage('謀攻',!s.effect?1:area?Math.min(r,1.1):Math.min(r,1.6))}。本招傷害受破防影響。`;timed();break;}
   case 'stunBlast':case 'magicStunBlast':d.cost=80;d.target='選定敵人所在一排';d.duration='傷害立即；可能震懾至下次行動';d.text='各造成'+damage(type==='stunBlast'?'物攻':'謀攻',Math.min(r,1.2))+'，每名存活目標獨立判定35%機率震懾，失去下一次行動。';break;
   case 'rootStrike':case 'physicalRoot':case 'rootArea':d.cost=type==='rootArea'?60:40;d.target=type==='rootArea'?'選定敵人所在一排':'敵方單人';d.duration='傷害立即；牽制 1 回合';d.text='造成'+damage(type==='physicalRoot'?'物攻':'謀攻',type==='rootArea'?Math.min(r,1):r)+'；定身改為牽制，目標下一回合排在未受牽制者之後行動，仍可正常施放原指令，不當作暈眩。';break;
   case 'confuse':d.cost=70;d.duration='傷害立即；可能倒戈一次行動';d.text='造成'+damage('謀攻',Math.min(r,1))+'，50%機率倒戈：目標下一次行動改為對隨機一名其他存活敵人普通攻擊，之後恢復。敵方只剩一人時，改為失去該次行動。';break;
   case 'chainBolt':d.cost=70;d.target=`敵方最多 ${s.hits} 人`;d.text=`先指定一名敵人造成${damage('謀攻',r)}，再依生命比例由低至高接力至其他敵人，最多${s.hits}人、不重複；每跳保留前一跳${pct(s.falloff)}傷害倍率，防禦各自計算。`;break;
   case 'heal':case 'healSelf':case 'healArea':case 'chainHeal':case 'regenSupport':case 'regenArea':case 'cleanseHeal':case 'cleanseArea':{
    const area=['healArea','regenArea','cleanseArea'].includes(type),chain=type==='chainHeal';
    d.cost=area?70:chain?60:40;d.target=area?'我方全體存活者':chain?`我方最多 ${s.hits} 人`:type==='healSelf'?'自身':'我方單人（可選自己）';
    d.text=type==='healSelf'&&s.threshold<1?`自身生命低於${pct(s.threshold)}時才可施放。`:'';
    if(type.startsWith('cleanse'))d.text+='解除受益者震懾、牽制、壓退、減速與倒戈。';
    d.text+='恢復'+heal(clamp(r,area?.35:.5,area?1:1.5))+'。';
    if(chain)d.text+=`先選一名友軍，其餘依生命比例由低至高接力，最多${s.hits}人、不重複。`;
    if(type.startsWith('regen'))d.duration='立即治療＋續療 2 回合';break;
   }
   case 'shield':case 'areaShield':case 'selfWard':d.cost=type==='areaShield'?70:40;d.target=type==='areaShield'?'我方全體存活者':type==='selfWard'?'自身':'我方單人（可選自己）';timed();d.text=`提供輔助力 ×${pct(clamp(r,type==='areaShield'?.5:1,type==='areaShield'?1:2))}護盾，持續2回合。手動施放取消原生命門檻，護盾取較高值、不累加。`;break;
   case 'guard':case 'allyGuard':case 'guardArea':d.cost=type==='guardArea'?70:40;d.target=type==='guard'?'自身':type==='guardArea'?'我方全體存活者':'我方單人（可選自己）';timed();d.text=`改為主動施放，不必先受擊或低生命；受到的物理與謀略傷害降低${type==='guardArea'?20:35}%，持續2回合。`;break;
   case 'hasteSupport':case 'hasteArea':d.cost=type==='hasteArea'?60:40;d.target=type==='hasteArea'?'我方全體存活者':'我方單人（可選自己）';timed();d.text='鼓舞受益者，原攻速加成轉為出手速度加成，不增加每回合行動次數。';break;
   case 'cleanse':d.cost=30;d.target='我方單人（可選自己）';d.text='解除震懾、牽制、壓退、減速與倒戈。不恢復已失去的行動，不復活。';break;
   case 'cleanseSelf':d.cost=30;d.target='自身';d.text='主動解除自身牽制、壓退、減速與倒戈；震懾中不能自行施放，須靠友軍解控。';break;
   case 'counterStance':d.cost=50;d.target='自身';timed();d.text=`主動進入反擊架勢2回合，遭敵方直接傷害後，若仍存活且未受震懾，對攻擊者反擊${damage('物攻',r)}。每回合最多反擊1次；反擊不觸發反擊、不額外獲怒，沒有附加減傷。`;break;
   case 'blockSelf':d.cost=40;d.target='自身';d.duration='2 回合或格擋用盡';d.text='主動架弓防禦，不必先受擊。';break;
   case 'block':d.cost=0;d.mode='被動';d.target='自身';d.duration='本場累積，格擋最多 3 次';d.text='每完成3次普通攻擊行動獲得1次物理格擋，下次受到物理傷害降低75%，最多儲存3次。連擊與武技不增加此計數；不耗怒、不占行動，格擋與計數戰後清空。';break;
   case 'focus':d.cost=0;d.mode='被動';d.target='自身對當前普通攻擊目標';d.duration='連續攻擊同一目標期間';d.text='連續普通攻擊同一敵人，每次令後續對該目標的普通攻擊傷害提高8%，最多40%。每次行動只累積一次；更換目標、使用非普通攻擊指令或戰鬥結束時重置。不耗怒、不占行動，不強化武技。';break;
   default:throw Error('攻略缺少技能轉換：'+name+' '+s.name+' '+type);
  }
  const extra=[];
  if(type==='familyCavalry'&&s.finalSlowDuration)extra.push('末次衝擊令存活目標出手速度降低20%，持續2回合。');
  if(s.executeBonus)extra.push(`目標生命低於${pct(s.threshold)}時，傷害再乘${s.executeBonus}；這是殘血增傷，不是一擊必殺。`);
  if(s.slowDuration)extra.push('命中的存活敵人出手速度降低20%，持續2回合。');
  if(s.damageBuffDuration)extra.push('命中後自身物理與謀略傷害提高5%，持續2回合。');
  if(s.armorBreakDuration)extra.push('傷害結算前令目標物防降低10%，持續2回合，本招亦受益。');
  if(s.paralyzeDuration)extra.push('存活目標有25%機率受到震懾，失去下一次行動。');
  if(s.controlledBonus)extra.push(`目標已受震懾、牽制、壓退、減速或倒戈時，傷害提高${pct(s.controlledBonus)}。`);
  if(s.shieldedBonus)extra.push(`自身仍有護盾時，本招傷害提高${pct(s.shieldedBonus)}。`);
  if(s.selfLowBonus)extra.push(`自身生命低於${pct(s.selfLowThreshold)}時，本招傷害提高${pct(s.selfLowBonus)}。`);
  if(s.pushDistance)extra.push('擊退改為壓退：目標下一回合排在未受壓退者之後行動，不改軍陣位置。');
  if(s.shieldDispel)extra.push(`傷害前移除目標當前護盾${pct(s.shieldDispel)}，不直接扣生命。`);
  if(s.lifesteal)extra.push(`本招實際扣除敵軍生命的${pct(s.lifesteal)}轉為自療，單次施放最多恢復自身最大生命5%。`);
  if(s.weakenPower)extra.push(`目標造成的傷害降低${pct(s.weakenPower)}，持續2回合。`);
  if(s.emergencyBonus)extra.push(`受治療者生命低於${pct(s.emergencyThreshold)}時，本次治療提高${pct(s.emergencyBonus)}。`);
  if(s.regenRatio)extra.push(`另有續療2回合：每回合末恢復謀攻 ×${pct(s.regenRatio)}＋輔助力 ×10%生命；同類取強者，不增加跳數。`);
  if(s.grantHaste)extra.push(`受益者出手速度提高${pct(s.grantHaste)}，持續2回合，不增加行動次數。`);
  if(s.grantDamage)extra.push('受益者造成的傷害提高5%，持續2回合。');
  if(s.grantShield)extra.push(`自身另獲輔助力 ×${pct(s.grantShield)}護盾，持續2回合，取高不累加。`);
  if(s.grantBlocks)extra.push(`受益者取得${s.grantBlocks}次物理格擋，每次物理傷害降低75%；持續2回合或次數用盡，重複施放取較高剩餘次數，不累加。`);
  if(s.cleanseSupport)extra.push('同時解除受益者震懾、牽制、壓退、減速與倒戈。');
  d.text+=extra.join('');if(extra.length)d.duration+='；附加效果依下文';
  if(s.targetMode)d.notes.push('全自動優先目標：'+({weak:'生命比例最低的敵人',controlled:'已受控制的敵人',shielded:'護盾最多的敵人'}[s.targetMode]||s.targetMode)+'；手動仍可自由指定合法目標。');
  if(d.cost<80&&extra.length>=2&&d.mode==='主動')d.cost=Math.min(80,d.cost+10);
  d.notes.push('回合制改寫為審閱提案；保留原特色，但尚未經實戰平衡驗證。');
  return d;
 }
 // Guide-only budgets. Never imported by the battle engine.
 const qualityScale={青:.65,綠:.72,藍:.80,橘:.88,紅:.96,紫:1};
 const round=n=>Math.round(n*100)/100;
 const statCache={},peerPools={};
 for(const p of OFFICER_PROPOSAL.entries.filter(p=>!p.holdingOnly)){
  const roster=TestRoster[p.name],stats=HeroCombat.calculate(p,roster.quality);statCache[p.name]=stats;
  for(const s of roster.skills)(peerPools[roster.quality+'/'+(s.effect||s.id)]??=[]).push(stats);
 }
 const median=values=>{const sorted=[...values].sort((a,b)=>a-b);return sorted[Math.floor(sorted.length/2)];};
 function balancedProposal(name,index,source){
  const type=source.effect||source.id,quality=TestRoster[name].quality,q=qualityScale[quality];
  const s={...source},d={cost:40,target:'敵方單人',duration:'立即',mode:'主動',status:'已平衡審查',text:'',notes:[]};
  const stats=statCache[name],peers=peerPools[quality+'/'+type];
  // Preserve six-stat advantages within a modest band; a weak primary stat must not halve a same-tier skill.
  const correction=key=>clamp(stats[key],median(peers.map(p=>p[key]))*.9,median(peers.map(p=>p[key]))*1.1)/stats[key];
  const b={version:1,quality,type,scope:'single',hits:1,attack:[],heal:0,regen:0,shield:0,mitigation:0,control:0,utility:0,extraCount:0};
  const extras=['executeBonus','slowDuration','damageBuffDuration','armorBreakDuration','paralyzeDuration','controlledBonus','shieldedBonus','selfLowBonus','pushDistance','shieldDispel','lifesteal','weakenPower','emergencyBonus','regenRatio','grantHaste','grantDamage','grantShield','grantBlocks','cleanseSupport'].filter(k=>s[k]);
  // Extra riders consume part of the direct-effect budget, rather than being free upgrades.
  const core=1-Math.min(.24,extras.length*.06),flavor=clamp(1+((s.ratio||1.2)-1.2)*.06,.95,1.05);
  const ratio=(n,useFlavor=true)=>round(n*q*core*(useFlavor?flavor:1));
  const hit=(kind,n)=>{const value=round(ratio(n)*correction(kind==='物攻'?'physical':'magic'));b.attack.push({kind,ratio:value});return kind+' ×'+pct(value)+'的'+(kind==='物攻'?'物理':'謀略')+'傷害';};
  const duration=()=>{d.duration='2 回合';};
  const row=()=>{d.target='選定敵人所在一排';b.scope='row';};
  const allies=()=>{d.target='我方全體存活者';b.scope='all';};
  const heal=n=>{const base=ratio(n),reference=median(peers.map(p=>p.magic*base+p.support*.3)),actual=stats.magic*base+stats.support*.3;b.heal=round((clamp(actual,reference*.9,reference*1.1)-stats.support*.3)/stats.magic);return '謀攻 ×'+pct(b.heal)+'＋輔助力 ×30%生命';};
  const debuff=(power,turns=2)=>{b.control=round(power*q);d.duration=turns+' 回合';return pct(b.control);};
  switch(type){
   case 'strike':case 'magicStrike':d.cost=60;d.text='造成'+hit(type==='strike'?'物攻':'謀攻',2.8)+'。';break;
   case 'cleave':case 'magicBlast':d.cost=70;row();d.text='同排存活敵人各受到'+hit(type==='cleave'?'物攻':'謀攻',1.65)+'。';break;
   case 'hybridStrike':d.cost=60;d.text='先造成'+hit('物攻',1.75)+'，目標存活時再造成'+hit('謀攻',1.4)+'；分別計算物防與謀防。';break;
   case 'multiStrike':d.cost=80;b.hits=s.hits;d.text='對同一敵人連擊'+s.hits+'次，每次造成'+hit('物攻',3.6/s.hits)+'；每段分別計算防禦，目標死亡即停止。';break;
   case 'inheritedTriple':case 'familyTriple':d.cost=70;b.control=.2;d.text='對同一敵人連斬三刀，依序造成'+[.7,.9,1.3].map(n=>hit('物攻',n)).join('、')+'；第三刀有20%機率震懾，使存活目標失去下一次行動。不繼承青龍斬的必定暴擊與必殺，目標死亡即停止。';d.duration='傷害立即；震懾至下次行動';if(s.finalArmorDuration){d.text+='第三刀結算前使目標物防降低10%，持續1回合。';b.utility+=.1;}if(s.finalSlowDuration){d.text+='第三刀使存活目標出手速度降低15%，持續1回合。';b.utility+=.15;}break;
   case 'familyCavalry':d.cost=80;row();b.hits=s.hits;b.control=.2;d.text='騎兵連衝'+s.hits+'次，每次對同排存活敵人造成'+hit('物攻',1.7/s.hits)+'；末次命中使目標下一回合延後至一般行動者之後行動，仍可執行原指令。';d.duration='傷害立即；壓退 1 回合';if(s.finalSlowDuration)d.text+='末次亦使目標出手速度降低15%，持續1回合。';break;
   case 'lingStrike':d.cost=60;d.text='對同一敵人連擊2次，每次造成'+hit('物攻',1.35)+'；自身或同排友軍自上次本人行動後曾受直接傷害時，本招傷害提高15%。目標死亡即停止。';b.hits=2;b.utility=.15;break;
   case 'chainBolt':d.cost=70;d.target='敵方最多 '+s.hits+' 人';b.scope='chain';b.hits=s.hits;b.falloff=.8;d.text='先指定一名敵人造成'+hit('謀攻',1.65)+'，再按生命比例由低至高接力，最多'+s.hits+'人、不重複；每跳保留前一跳80%倍率，分別計算謀防。';break;
   case 'physicalSlow':case 'weaken':case 'slow':case 'weakenArea':{const area=['slow','weakenArea'].includes(type);d.cost=area?70:40;if(area)row();const power=debuff(type.startsWith('weaken')?.2:.3);d.text=(area?'同排敵人各':'對目標')+'造成'+hit(type==='physicalSlow'?'物攻':'謀攻',area?1.05:1.3)+'，'+(type.startsWith('weaken')?'物攻與謀攻':'出手速度')+'降低'+power+'，持續2回合。';break;}
   case 'break':case 'areaBreak':{const area=type==='areaBreak'||!s.effect;d.cost=area?70:50;if(area)row();const power=debuff(area?.2:.25);d.text='先使'+(area?'同排敵人':'目標')+'謀防降低'+power+'，持續2回合，再各造成'+hit('謀攻',area?1.15:1.75)+'。本招傷害受破防影響。';break;}
   case 'stunBlast':case 'magicStunBlast':d.cost=80;row();b.control=round(.35*q);d.text='同排存活敵人各受到'+hit(type==='stunBlast'?'物攻':'謀攻',1.3)+'，各自獨立判定'+pct(b.control)+'機率震懾，失去下一次行動。';d.duration='傷害立即；震懾至下次行動';break;
   case 'rootStrike':case 'physicalRoot':case 'rootArea':{const area=type==='rootArea';d.cost=area?70:40;if(area)row();b.control=round(.7*q);d.text=(area?'同排敵人各':'目標')+'受到'+hit(type==='physicalRoot'?'物攻':'謀攻',area?1.1:1.45)+'；各有'+pct(b.control)+'機率牽制，下一回合延後至一般行動者之後行動，仍可執行原指令。';d.duration='傷害立即；牽制 1 回合';break;}
   case 'confuse':d.cost=60;b.control=round(.6*q);d.text='造成'+hit('謀攻',1.15)+'，存活目標有'+pct(b.control)+'機率倒戈：下一次行動改為普通攻擊另一名隨機存活敵人，之後恢復；敵方僅剩一人時改為失去該次行動。';d.duration='傷害立即；倒戈一次行動';break;
   case 'heal':case 'healSelf':case 'healArea':case 'chainHeal':case 'regenSupport':case 'regenArea':case 'cleanseHeal':case 'cleanseArea':{
    const area=['healArea','regenArea','cleanseArea'].includes(type),chain=type==='chainHeal',clean=type.startsWith('cleanse'),regen=type.startsWith('regen');
    d.cost=area?70:chain?60:40;d.target=area?'我方全體存活者':chain?'我方最多 '+s.hits+' 人':type==='healSelf'?'自身':'我方單人（可選自己）';b.scope=area?'all':chain?'chain':'single';if(chain)b.hits=s.hits;
    d.text='恢復'+heal((area?((s.regenRatio||regen)? .8:1.05):chain?.95:1.4)*(clean?.8:regen?.65:1))+'。';
    if(clean){d.text+='同時解除震懾、牽制、壓退、減速與倒戈，不恢復已失去的行動。';b.utility+=.25;}
    if(chain)d.text+='先選一名友軍，其餘按生命比例由低至高接力，不重複。';
    if(regen||s.regenRatio){b.regen=ratio(area?.22:.3,false);d.text+='另有續療2回合：每回合末恢復謀攻 ×'+pct(b.regen)+'＋輔助力 ×10%生命；同類取強者，不增加跳數。';d.duration='立即治療＋續療 2 回合';}
    break;}
   case 'shield':case 'areaShield':case 'selfWard':case 'lingGuard':d.cost=type==='areaShield'?70:40;d.target=type==='areaShield'?'我方全體存活者':type==='selfWard'?'自身':'我方單人（可選自己）';b.scope=type==='areaShield'?'all':'single';b.shield=round(ratio(type==='areaShield'?1.05:1.8)*correction('support'));duration();d.text='提供輔助力 ×'+pct(b.shield)+'護盾，持續2回合或吸收完畢為止。無生命門檻；同類護盾取高、不累加。';break;
   case 'guard':case 'allyGuard':case 'guardArea':d.cost=type==='guardArea'?50:40;d.target=type==='guardArea'?'我方全體存活者':type==='guard'?'自身':'我方單人（可選自己）';b.scope=type==='guardArea'?'all':'single';b.mitigation=ratio(type==='guardArea'?.22:.35,false);duration();d.text='主動施放，無生命門檻；受益者受到物理與謀略傷害降低'+pct(b.mitigation)+'，持續2回合，同類取強者、不相加。';break;
   case 'hasteSupport':case 'hasteArea':d.cost=type==='hasteArea'?60:40;if(type==='hasteArea')allies();else d.target='我方單人（可選自己）';duration();b.utility=round(.18*q);d.text='受益者出手速度提高'+pct(b.utility)+'，物攻與謀攻各提高'+pct(round(.06*q))+'，持續2回合。不增加行動次數；同類取強者，不相加。';break;
   case 'cleanseSelf':d.cost=30;d.target='自身';b.utility=.25;d.text='解除自身牽制、壓退、減速、倒戈、削攻與破防；震懾中不能自行施放。';break;
   case 'counterStance':d.cost=50;d.target='自身';duration();b.hits=2;b.conditional=true;d.text='進入反擊架勢2回合，受到敵方直接傷害後若仍存活，對攻擊者反擊'+hit('物攻',1.25)+'；每回合最多一次，共最多兩次。反擊不觸發反擊、不額外獲怒，沒有附加減傷；未受攻擊便不觸發。';break;
   case 'blockSelf':d.cost=40;d.target='自身';b.mitigation=round(.75*q);d.duration='2 回合或格擋用盡';d.text='取得2次物理格擋，每次物理傷害降低'+pct(b.mitigation)+'；持續2回合或用盡，不需先受擊，重複施放不累加次數。';break;
   default:throw Error('尚未平衡武技：'+name+' '+type);
  }
  const extra=[];
  if(s.executeBonus){const n=round(.2*q);extra.push('目標生命低於'+pct(s.threshold)+'時，本招傷害提高'+pct(n)+'，不是一擊必殺。');b.utility+=n;}
  for(const [key,condition] of [['controlledBonus','目標已受控制'],['shieldedBonus','自身仍有護盾'],['selfLowBonus','自身生命低於'+pct(s.selfLowThreshold||.5)]])if(s[key]){extra.push(condition+'時，本招傷害提高'+pct(round(.15*q))+'。');b.utility+=.15*q;}
  if(s.slowDuration)extra.push('命中使存活目標出手速度降低'+pct(round(.15*q))+'，持續1回合。');
  if(s.damageBuffDuration)extra.push('命中後自身雙攻提高5%，持續1回合。');
  if(s.armorBreakDuration)extra.push('傷害結算前令目標物防降低'+pct(round(.1*q))+'，持續1回合。');
  if(s.paralyzeDuration)extra.push('存活目標另有'+pct(round(.2*q))+'機率震懾，失去下一次行動。');
  if(s.pushDistance)extra.push('命中使存活目標下一回合延後行動，保留原指令。');
  if(s.shieldDispel)extra.push('傷害前移除目標當前護盾'+pct(round(.25*q))+'，不直接扣生命。');
  if(s.lifesteal)extra.push('本招實際扣除敵軍生命的2%轉為自療，不超過自身最大生命；不計護盾及溢出傷害。');
  if(s.weakenPower)extra.push('目標雙攻降低'+pct(round(.15*q))+'，持續1回合。');
  if(s.emergencyBonus)extra.push('受益者生命低於'+pct(s.emergencyThreshold)+'時，本次治療提高'+pct(round(.15*q))+'。');
  if(s.grantHaste&&!['hasteSupport','hasteArea'].includes(type))extra.push('受益者速度提高'+pct(round(.12*q))+'，持續2回合。');
  if(s.grantDamage)extra.push('受益者雙攻提高5%，持續1回合。');
  if(s.grantShield)extra.push('自身另獲輔助力 ×'+pct(round(.4*q))+'護盾，持續2回合，取高不累加。');
  if(s.grantBlocks&&type!=='blockSelf')extra.push('受益者另得1次物理格擋，物理傷害降低'+pct(round(.5*q))+'，持續2回合或用盡，不累加。');
  if(s.cleanseSupport)extra.push('同時解除震懾、牽制、壓退、減速與倒戈。');
  b.extraCount=extra.length;d.text+=extra.join('');if(extra.length)d.duration+='；附效依下文';
  d.notes=['同品質、同範圍與相近怒氣比較；附效已折抵主效果。攻略平衡稿，尚未經戰鬥實裝驗證。'];
  if(s.targetMode)d.notes.push('全自動偏好：'+({weak:'低生命敵人',controlled:'已受控制敵人',shielded:'護盾較多敵人'}[s.targetMode]||s.targetMode)+'。');
  if(name==='郭嘉'&&index===0){d.text+='命中且主目標存活時，附加禁言1回合，禁止施放計策；不禁止普攻、武技與道具。';b.silence=true;}
  if(name==='姜維'&&index===0){d.text+='連擊結束後，命中的存活主目標物防與謀防各降低5%，持續1回合；本次連擊不享有此破防加成。';b.afterDualBreak=.05;}
  if(name==='陸遜'&&index===0){d.text+='成功造成傷害者附加燒傷3回合，自當回合末起每回合扣除其最大生命5%；不受防禦與增減傷影響，可由護盾吸收，同來源刷新而不疊加。';d.duration='傷害立即；燒傷 3 回合';b.burn={rate:.05,turns:3};}
  if(name==='陸遜'&&index===1){d.target='我方全體存活者';d.text='其他存活友軍各獲得施放者輔助力 ×80%護盾，自身獲得輔助力 ×178%護盾，不額外疊加80%部分；持續2回合或吸收完畢為止。同類護盾取高、不累加，無生命門檻。';b.scope='all';b.shield=.8;b.selfShield=1.78;}
  if(name==='司馬徽'&&index===1){d.text+='同時恢復部隊計策值5點，不超過計策值上限。';b.restoreSP=5;}
  if(name==='童淵'&&index===0){d.text+='各段命中後附加不同妨害：第一段速度降低15%，第二段物攻與謀攻各降低10%，第三段物防與謀防各降低10%；各持續1回合，未命中的段不附加效果。';d.duration='傷害立即；妨害 1 回合';b.segmentDebuffs=true;}
  if(name==='張角'&&index===0){d.target='敵方最多 5 人';d.text=d.text.replace('最多3人','最多5人');b.hits=5;}
  if(name==='張角'&&index===1){d.text+='同時解除受益者所有持續傷害狀態，包含燒傷、炸傷、流血與中毒，清除尚未結算的傷害。';b.cleanseDots=true;}
  if(name==='華佗'&&index===0){d.target='我方全體存活者';b.scope='all';}
  if(name==='華佗'&&index===1){d.text+='同時解除受益者所有持續傷害狀態，包含燒傷、炸傷、流血與中毒，清除尚未結算的傷害。';b.cleanseDots=true;}
  d.balance=b;return d;
 }
 function proposal(name,index,s){
  if(approved[name+':'+index]||['趙雲','黃忠'].includes(name))return legacyProposal(name,index,s);
  return balancedProposal(name,index,s);
 }
 const entries=OFFICER_PROPOSAL.entries.filter(p=>!p.holdingOnly).map(p=>{
  const roster=TestRoster[p.name];return {name:p.name,faction:p.faction,quality:roster.quality,role:p.role,aliases:p.aliases||[],skills:roster.skills.map((s,i)=>({name:p.name==='陳宮'&&s.name==='八陣圖'?'四宮八陣':s.name,slot:i+1,source:{text:s.desc,cooldownSeconds:s.cd},...proposal(p.name,i,s)}))};
 });
 return {version:2,updated:'2026-12-10',implemented:true,qualityScale,entries};
})();

// 吞食自創武將專用：行旅手冊與回合戰鬥共用。
window.SwallowPlayerSkillGuide={
 "武": [
  {
   "name": "破陣一擊",
   "type": "cleave",
   "side": "enemy",
   "cost": 60,
   "target": "選定敵人所在一排",
   "text": "同排每名存活敵人各受物攻×150%的物理傷害。成功扣除生命的目標物防降低20%，自當回合起持續2回合。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "row",
    "hits": 1,
    "attack": [
     {
      "kind": "物攻",
      "ratio": 1.5
     }
    ],
    "playerDebuff": {
     "id": "physicalBreak",
     "power": 0.2,
     "turns": 2
    }
   }
  },
  {
   "name": "越戰越勇",
   "type": "focus",
   "side": "ally",
   "cost": 0,
   "target": "自身",
   "text": "連續對同一目標普攻，每次後續普攻增傷10%，最高50%；第3層起自身物防、謀防各提高10%（2回合，連續普攻刷新）。換目標、改用其他指令或陣亡時重置增傷層數。",
   "mode": "被動",
   "quality": "紫",
   "original": {},
   "balance": null
  }
 ],
 "謀": [
  {
   "name": "運籌奇策",
   "type": "playerMagicBreak",
   "side": "enemy",
   "cost": 65,
   "target": "選定敵人所在一排",
   "text": "同排每名存活敵人各受謀攻×135%的謀略傷害。成功扣除生命的目標謀防降低30%，自當回合起持續2回合。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "row",
    "hits": 1,
    "attack": [
     {
      "kind": "謀攻",
      "ratio": 1.35
     }
    ],
    "control": 0.3
   }
  },
  {
   "name": "洞察先機",
   "type": "playerSlow",
   "side": "enemy",
   "cost": 45,
   "target": "選定敵人所在一排",
   "text": "同排存活敵人物攻、謀攻各降20%（當回合起2回合），出手速度降30%（下回合起2回合）。不造成傷害。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "row",
    "hits": 1,
    "attack": [],
    "control": 0.3,
    "playerAttackDown": 0.2
   }
  }
 ],
 "統": [
  {
   "name": "固陣軍令",
   "type": "shield",
   "side": "ally",
   "cost": 45,
   "target": "我方單人（可選自己）",
   "text": "給一名存活友軍輔助力×160%的護盾，並令其物理、謀略受傷降低15%。從當回合起持續2回合，不限血量，同類效果取較強。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "single",
    "hits": 1,
    "attack": [],
    "shield": 1.6,
    "mitigation": 0.15
   }
  },
  {
   "name": "整軍有方",
   "type": "block",
   "side": "ally",
   "cost": 0,
   "target": "自身",
   "text": "每完成3次普攻可累積1次格擋，最多3次。成功格擋減少75%物理傷害，並使自己下回合出手速度提高15%。不擋謀略傷害。",
   "mode": "被動",
   "quality": "紫",
   "original": {},
   "balance": null
  }
 ],
 "魅": [
  {
   "name": "鼓舞人心",
   "type": "heal",
   "side": "ally",
   "cost": 45,
   "target": "我方單人（可選自己）",
   "text": "治療一名受傷的存活友軍，恢復謀攻×110%＋輔助力×45%的生命，並令其物理、謀略受傷降低15%（當回合起2回合）。全自動優先救血量比例最低者。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "single",
    "hits": 1,
    "attack": [],
    "heal": 1.1,
    "playerHealSupport": 0.45,
    "mitigation": 0.15
   }
  },
  {
   "name": "眾望所歸",
   "type": "cleansePlayer",
   "side": "ally",
   "cost": 35,
   "target": "我方單人（可選自己）",
   "text": "解除一名存活友軍的震懾、牽制、壓退、減速或倒戈等行動妨害；該友軍下一回合出手速度提高20%。只能對有上述妨害者施放，不解持續傷害、不復活。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "single",
    "hits": 1,
    "attack": [],
    "playerHaste": 0.2
   }
  }
 ],
 "全能": [
  {
   "name": "文武進擊",
   "type": "multiStrike",
   "side": "enemy",
   "cost": 65,
   "target": "敵方單人",
   "text": "連刺同一名敵人3次，每次物攻×85%，各段分別計算防禦；敵人倒下即停止。第三擊若扣除生命且對方仍存活，物防、謀防各降15%，自當回合起持續2回合。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "single",
    "hits": 3,
    "attack": [
     {
      "kind": "物攻",
      "ratio": 0.85
     }
    ],
    "playerFinalBreak": 0.15
   }
  },
  {
   "name": "攻守兼備",
   "type": "guard",
   "side": "ally",
   "cost": 45,
   "target": "自身",
   "text": "自身物理、謀略受傷降低40%，物攻、謀攻各提高15%，當回合起持續2回合；不必先受擊，同類效果取較強。",
   "mode": "主動",
   "quality": "紫",
   "original": {},
   "balance": {
    "scope": "single",
    "hits": 1,
    "attack": [],
    "mitigation": 0.4,
    "playerAttackUp": 0.15
   }
  }
 ]
};
