'use strict';
// Swallow-only mechanics. All effect magnitudes come from the built guide catalogue.
window.SwallowMartial=(()=>{
 let visualTrace=null;
 const cap=(n,a,b)=>Math.max(a,Math.min(b,n)),g=()=>window.FiveVFiveGame;
 const all=s=>[...s.party,...(s.battle?.enemies||[])],team=(s,side)=>side==='ally'?s.party:s.battle.enemies;
 const key=(s,u)=>s.party.includes(u)?'ally:'+s.party.indexOf(u):'enemy:'+s.battle.enemies.indexOf(u);
 const own=(s,u)=>s.party.includes(u)?s.party:s.battle.enemies,opponents=(s,u)=>s.party.includes(u)?s.battle.enemies:s.party;
 function ensure(s){for(const u of [...s.party,...Object.values(s.reserves||{}),...(s.battle?.enemies||[])])u.rage=u.hp>0?cap(Number(u.rage)||0,0,100):0;if(!s.battle)return;s.battle.martial??={version:1,units:{},meteors:[]};for(const u of all(s)){const k=key(s,u);s.battle.martial.units[k]??={effects:{},dots:{},blocks:0,attacks:0,focus:0};if(u.hp<=0)s.battle.martial.units[k]={effects:{},dots:{},blocks:0,attacks:0,focus:0};}}
 function state(s,u){ensure(s);return s.battle.martial.units[key(s,u)];}
 function effect(s,u,id){if(!s.battle)return null;const e=state(s,u).effects[id],r=s.battle.round;return e&&e.until>=r&&(e.starts||0)<=r?e:null;}
 function put(s,u,id,power,turns=2,delay=false,extra={}){const st=state(s,u),old=st.effects[id],r=s.battle.round;st.effects[id]={power:Math.max(effect(s,u,id)?.power||0,power),until:r+turns-1+(delay?1:0),starts:delay?r+1:r,...extra};if(old&&old.until>=r)st.effects[id].power=Math.max(old.power,power);}
 function stat(s,u,id){let n=Number(u[id])||0;const atk=['attack','magicAttack'].includes(id),def=['def','mdef'].includes(id);if(atk)n*=1+(effect(s,u,'attackUp')?.power||0)-(effect(s,u,'attackDown')?.power||0);if(def)n*=1+(effect(s,u,'defenseUp')?.power||0)-Math.max(effect(s,u,'defenseDown')?.power||0,effect(s,u,id==='def'?'physicalBreak':'magicBreak')?.power||0);return Math.max(0,n);}
 function shield(s,u,n,turns=2){const st=state(s,u);st.shield={amount:Math.max(st.shield?.until>=s.battle.round?st.shield.amount:0,Math.round(n)),until:s.battle.round+turns-1};}
 function gain(u,n){u.rage=u.hp>0?cap((u.rage||0)+n,0,100):0;}
 function hurt(s,u,n,options={}){const st=state(s,u);if(effect(s,u,'invulnerable'))return 0;n=Math.max(0,Math.round(n));if(options.direct){const hits=s.battle.martial.direct??={};hits[key(s,u)]??={loss:0,max:u.max};st.lastHit=s.battle.martial.clock||0;}
  if(st.shield?.until>=s.battle.round){const absorbed=Math.min(n,st.shield.amount);st.shield.amount-=absorbed;n-=absorbed;}
  const loss=Math.min(u.hp,n);u.hp-=loss;if(options.direct)s.battle.martial.direct[key(s,u)].loss+=loss;if(u.hp<=0){u.rage=0;ensure(s);}return loss;
 }
 function reduction(s,u,n,kind){const st=state(s,u);n*=1-(effect(s,u,'guard')?.power||0);if(kind==='physical'&&st.blocks>0){st.blocks--;n*=1-(st.blockPower||.75);if(u.playerCard&&skill(s,u,1)?.type==='block')put(s,u,'haste',.15,1,true);}return Math.max(0,n);}
 function heal(u,n){if(u.hp<=0)return 0;const amount=Math.min(u.max-u.hp,Math.max(0,Math.round(n)));u.hp+=amount;return amount;}
 function dot(s,u,id,amount,turns){state(s,u).dots[id]={amount:Math.max(0,Math.round(amount)),until:s.battle.round+turns-1};}
 const harmful=['stun','late','last','slow','confuse','attackDown','defenseDown','physicalBreak','magicBreak','silence'];
 function cleanse(s,u,full=false,dots=false){const st=state(s,u),ids=full?harmful:['stun','late','last','slow','confuse'];for(const id of ids)delete st.effects[id];for(const id of full?['doubt','bind','confuse','expose','cityRiot']:['doubt','bind','confuse'])if(s.battle.statuses?.[id])delete s.battle.statuses[id][key(s,u)];if(dots){st.dots={};if(s.battle.poisonDamage)delete s.battle.poisonDamage[key(s,u)];}}
 function harmfulCount(s,u,dots=false){const st=state(s,u);return harmful.filter(id=>effect(s,u,id)).length+(dots?Object.keys(st.dots).length+(s.battle.poisonDamage?.[key(s,u)]?1:0):0)+['doubt','bind','confuse','expose','cityRiot'].filter(id=>g().tacticStatus(s,u,id)).length;}
 const supportTypes=new Set(['heal','shield','guard','cleanse','healSelf','healArea','chainHeal','regenSupport','regenArea','cleanseHeal','cleanseArea','areaShield','selfWard','lingGuard','allyGuard','guardArea','hasteArea','hasteSupport','cleanseSelf','counterStance','blockSelf','block','focus']);
 function list(s,u){if(!u||u.troop)return [];if(u.playerCard){const p=window.PlayerOfficer?.get();return p?.name===u.name?(window.SwallowPlayerMartialCatalog?.[p.style]||[]).map((d,id)=>({...d,id})):[];}return (window.SwallowMartialCatalog?.[u.name]||[]).map((d,id)=>({...d,id,side:supportTypes.has(d.type)?'ally':'enemy'}));}
 function skill(s,u,id){return list(s,u).find(d=>d.id===Number(id));}
 function cell(s,u){const side=s.party.includes(u)?'ally':'enemy',b=s.battle,i=team(s,side).indexOf(u),f=g().formations[side==='ally'?b.formation:b.enemyFormation]||g().formations.line;if(side==='ally'&&b.formationCells?.[i]!=null)return b.formationCells[i];const slot=side==='ally'?(b.formationOrder||s.party.map((_,j)=>j)).indexOf(i):(g().enemySlot?.(s,i)??i);return (f.rows[slot]??1)*5+(f.columns?.[slot]??i+1)-1;}
 function targets(s,u,d,index){let pool=d.side==='ally'?own(s,u):opponents(s,u),target=pool[index],scope=d.balance?.scope;if(d.target==='自身')return u.hp>0?[u]:[];if(!target||target.hp<=0)return [];
  if(scope==='all'||d.target.startsWith('敵方全體')||d.target==='我方全體存活者')return pool.filter(x=>x.hp>0);
  if(scope==='row'||d.target==='選定敵人所在一排')return pool.filter(x=>x.hp>0&&Math.floor(cell(s,x)/5)===Math.floor(cell(s,target)/5));
  if(scope==='chain'){return [target,...pool.filter(x=>x!==target&&x.hp>0).sort((a,b)=>a.hp/a.max-b.hp/b.max)].slice(0,d.balance.hits);}
  return [target];
 }
 function useful(s,u,d,index){const ts=targets(s,u,d,index);if(!ts.length||d.mode==='被動')return false;const b=d.balance,t=d.type;
  if(d.side==='enemy')return true;
  if(t==='cleansePlayer')return ts.some(v=>['stun','late','last','slow','confuse'].some(id=>effect(s,v,id))||['doubt','bind','confuse'].some(id=>g().tacticStatus(s,v,id)));
  if((b?.heal||t==='heal')&&!ts.some(v=>v.hp<v.max)&&!t.startsWith('cleanse'))return false;
  if(t==='cleanse'||t==='cleanseSelf')return ts.some(v=>harmfulCount(s,v,true)>0);
  if(t.startsWith('cleanse'))return ts.some(v=>v.hp<v.max||harmfulCount(s,v,!!b?.cleanseDots)>0);
  if(b?.shield){const canSP=b.restoreSP&&(s.party.includes(u)?s.sp<s.spMax:s.battle.enemySP<(s.battle.enemySPMax||30));return canSP||ts.some(v=>(state(s,v).shield?.amount||0)<u.support*(v===u&&b.selfShield?b.selfShield:b.shield));}
  return true;
 }
 function can(s,u,id,index){const d=skill(s,u,id);return !!(d&&u.hp>0&&!s.battle?.outcome&&(u.rage||0)>=d.cost&&useful(s,u,d,index));}
 function validate(s,u,id,index){if(!can(s,u,id,index))throw Error('怒氣不足、武技未開放或沒有有效目標');}
 function beginAction(s){ensure(s);s.battle.martial.direct={};s.battle.martial.clock=(s.battle.martial.clock||0)+1;}
 function endAction(s,actor,kind,changed=true){const m=s.battle.martial;for(const [k,v]of Object.entries(m.direct||{})){const [side,i]=k.split(':'),u=team(s,side)[Number(i)];if(u)gain(u,Math.min(20,8+30*v.loss/Math.max(1,v.max)));}m.direct={};if(kind!=='martial'&&changed)gain(actor,15);if(kind!=='attack'){state(s,actor).focus=0;delete state(s,actor).focusTarget;}state(s,actor).lastAct=m.clock;delete state(s,actor).effects.silence;}
 function attackFactor(s,u,target){const st=state(s,u);if(skill(s,u,1)?.type!=='focus')return 1;const k=key(s,target);if(st.focusTarget!==k){st.focus=0;st.focusTarget=k;}return 1+st.focus*(u.playerCard?.10:.08);}
 function afterAttack(s,u){const st=state(s,u),passive=skill(s,u,1)?.type;if(passive==='focus'){st.focus=Math.min(5,st.focus+1);if(u.playerCard&&st.focus>=3)put(s,u,'defenseUp',.10,2);}if(passive==='block'){st.attacks++;if(st.attacks%3===0){st.blocks=Math.min(3,st.blocks+1);st.blockPower=.75;}}}
 function damage(s,u,target,ratio,kind='physical',options={}){if(target.hp<=0)return 0;const magic=kind==='magic';if(g().tacticStatus(s,target,magic?'spellimmune':'immune'))return 0;
  const fm=g().formationModifiers(s,u),tm=g().formationModifiers(s,target),def=stat(s,target,magic?'mdef':'def')*(1+(s.party.includes(target)?window.SwallowRoster?.strategistRate(s)||0:0))*(g().tacticStatus(s,target,'cityRiot')?.85:1)*(!magic&&g().tacticStatus(s,target,'expose')?.7:1);
  let amount=stat(s,u,magic?'magicAttack':'attack')*ratio*150/(150+def)*(magic?fm.spell*tm.magic:fm.attack*tm.physical)*(g().tacticStatus(s,target,magic?'ward':'guard')?.7:1)*(!magic&&g().tacticStatus(s,u,'boost')?1.5:1);
  if(!magic&&Math.random()<tm.evasion)return 0;if(options.critical)amount*=options.critical;
  amount=reduction(s,target,Math.max(1,Math.round(amount)),kind);const before=target.hp,loss=hurt(s,target,amount,{direct:!options.secondary});if(visualTrace&&visualTrace.actor===u)visualTrace.strikes.push({side:s.party.includes(target)?'ally':'enemy',index:own(s,target).indexOf(target),before,after:target.hp,kind,hit:loss>0,critical:!!options.critical});
  if(!magic&&tm.reflect&&loss>0)hurt(s,u,amount*tm.reflect);
  g().log(s,u.name+' → '+target.name+'：'+loss+(options.critical?'（暴擊）':''));
  if(!options.secondary)counter(s,target,u);return loss;
 }
 function counter(s,u,attacker){const st=state(s,u),e=effect(s,u,'counter');if(!e||u.hp<=0||attacker.hp<=0||effect(s,u,'stun')||st.counterRound===s.battle.round)return;st.counterRound=s.battle.round;damage(s,u,attacker,e.power,'physical',{secondary:true});}
 function riders(s,u,target,d,loss){if(target.hp<=0||loss<=0)return;const o=d.original,q={青:.65,綠:.72,藍:.8,橘:.88,紅:.96,紫:1}[d.quality],r=n=>Math.round(n*q*100)/100;
  if(o.slowDuration)put(s,target,'slow',r(.15),1,true);if(o.damageBuffDuration)put(s,u,'attackUp',.05,1);if(o.paralyzeDuration&&Math.random()<r(.2))put(s,target,'stun',1,99);
  if(o.pushDistance)put(s,target,'late',1,1,true);if(o.weakenPower)put(s,target,'attackDown',r(.15),1);
 }
 function bonus(s,u,t,d){const o=d.original,q={青:.65,綠:.72,藍:.8,橘:.88,紅:.96,紫:1}[d.quality];let rate=1;if(o.executeBonus&&t.hp/t.max<o.threshold)rate*=1+Math.round(.2*q*100)/100;if(o.controlledBonus&&harmfulCount(s,t)>0||o.shieldedBonus&&state(s,u).shield?.amount>0||o.selfLowBonus&&u.hp/u.max<(o.selfLowThreshold||.5))rate*=1+Math.round(.15*q*100)/100;if(d.type==='lingStrike'&&own(s,u).some(v=>Math.floor(cell(s,v)/5)===Math.floor(cell(s,u)/5)&&state(s,v).lastHit>(state(s,u).lastAct||0)))rate*=1.15;return rate;}
 function generic(s,u,d,index){const b=d.balance,t=d.type,ts=targets(s,u,d,index),primary=(d.side==='ally'?own(s,u):opponents(s,u))[index],q={青:.65,綠:.72,藍:.8,橘:.88,紅:.96,紫:1}[d.quality];let loss=0,primaryLoss=0;
  if(t==='counterStance'){put(s,u,'counter',b.attack[0].ratio,2);return;}
  for(const v of ts){let dealt=0;
   if(t==='break'||t==='areaBreak')put(s,v,'magicBreak',b.control,2);
   if(d.original.armorBreakDuration)put(s,v,'physicalBreak',Math.round(.1*q*100)/100,1);
   if(d.original.shieldDispel&&state(s,v).shield)state(s,v).shield.amount*=1-Math.round(.25*q*100)/100;
   const multi=b.scope==='chain'?1:b.hits;
   for(let n=0;n<multi&&u.hp>0&&v.hp>0;n++)for(const [j,h]of b.attack.entries()){
    if(v.hp<=0||u.hp<=0)break;
    if(d.original.finalArmorDuration&&j===2)put(s,v,'physicalBreak',.1,1);
    const amount=damage(s,u,v,h.ratio*bonus(s,u,v,d)*(t==='chainBolt'?Math.pow(b.falloff,ts.indexOf(v)):1),h.kind==='謀攻'?'magic':'physical');dealt+=amount;
    if(b.playerFinalBreak&&n===multi-1&&amount>0&&v.hp>0)put(s,v,'defenseDown',b.playerFinalBreak,2);
    if(amount>0&&b.segmentDebuffs){put(s,v,n===0?'slow':n===1?'attackDown':'defenseDown',n===0?.15:.1,1,n===0);}
   }
   loss+=dealt;if(v===primary)primaryLoss+=dealt;
   if(dealt>0&&v.hp>0){
    if(['physicalSlow','slow'].includes(t))put(s,v,'slow',b.control,2,true);
    if(['weaken','weakenArea'].includes(t))put(s,v,'attackDown',b.control,2);
    if(['stunBlast','magicStunBlast','familyTriple','inheritedTriple'].includes(t)&&Math.random()<b.control)put(s,v,'stun',1,99);
    if(['physicalRoot','rootStrike','rootArea'].includes(t)&&Math.random()<b.control)put(s,v,'late',1,1,true);
    if(t==='confuse'&&Math.random()<b.control)put(s,v,'confuse',1,99);
    if(t==='familyCavalry'){put(s,v,'late',1,1,true);if(d.original.finalSlowDuration)put(s,v,'slow',.15,1,true);}
    if(d.original.finalSlowDuration&&t==='familyTriple')put(s,v,'slow',.15,1,true);
    if(b.burn)dot(s,v,u.name+':burn',v.max*b.burn.rate,b.burn.turns);
    riders(s,u,v,d,dealt);
   }
   if(t==='playerMagicBreak'&&dealt>0&&v.hp>0)put(s,v,'magicBreak',b.control,2);
   if(t==='playerSlow'){put(s,v,'slow',b.control,2,true);if(b.playerAttackDown)put(s,v,'attackDown',b.playerAttackDown,2);}
   if(b.playerDebuff&&dealt>0&&v.hp>0)put(s,v,b.playerDebuff.id,b.playerDebuff.power,b.playerDebuff.turns);
   if(b.playerHaste)put(s,v,'haste',b.playerHaste,1,true);
   if(b.playerAttackUp)put(s,v,'attackUp',b.playerAttackUp,2);
   if(b.heal){let n=stat(s,u,'magicAttack')*b.heal+(u.support||0)*(b.playerHealSupport??.3);if(d.original.emergencyBonus&&v.hp/v.max<d.original.emergencyThreshold)n*=1+Math.round(.15*q*100)/100;heal(v,n);}
   if(b.regen)put(s,v,'regen',stat(s,u,'magicAttack')*b.regen+(u.support||0)*.1,2);
   if(b.shield)shield(s,v,(u.support||0)*(v===u&&b.selfShield?b.selfShield:b.shield),2);
   if(b.mitigation){if(t==='blockSelf'){state(s,v).blocks=Math.max(state(s,v).blocks,2);state(s,v).blockPower=b.mitigation;put(s,v,'blocks',1,2);}else put(s,v,'guard',b.mitigation,2);}
   if(['hasteArea','hasteSupport'].includes(t)){put(s,v,'haste',Math.round(.18*q*100)/100,2,true);put(s,v,'attackUp',Math.round(.06*q*100)/100,2);}
   if(t.startsWith('cleanse'))cleanse(s,v,t==='cleanseSelf',!!b.cleanseDots);
   if(d.original.cleanseSupport)cleanse(s,v);
   if(d.original.grantHaste&&!t.startsWith('haste'))put(s,v,'haste',Math.round(.12*q*100)/100,2,true);
   if(d.original.grantDamage)put(s,v,'attackUp',.05,1);
   if(d.original.grantBlocks&&t!=='blockSelf'){state(s,v).blocks=Math.max(state(s,v).blocks,1);state(s,v).blockPower=Math.round(.5*q*100)/100;put(s,v,'blocks',1,2);}
  }
  if(b.restoreSP){if(s.party.includes(u))s.sp=Math.min(s.spMax,s.sp+b.restoreSP);else s.battle.enemySP=Math.min(s.battle.enemySPMax||30,(s.battle.enemySP||0)+b.restoreSP);}
  if(b.silence&&primaryLoss>0&&primary.hp>0)put(s,primary,'silence',1,2);
  if(b.afterDualBreak&&primaryLoss>0&&primary.hp>0)put(s,primary,'defenseDown',b.afterDualBreak,1);
  if(d.original.lifesteal)heal(u,loss*.02);if(d.original.grantShield)shield(s,u,(u.support||0)*Math.round(.4*q*100)/100,2);
 }
 function meteor(s,u,source){const frames=[];for(const v of opponents(s,u).filter(x=>x.hp>0)){const before=v.hp;let hit=false;if(Math.random()<.7){const n=damage(s,u,v,1.2,'magic',{secondary:true});hit=n>0;if(hit&&v.hp>0)dot(s,v,source+':blast',v.max*.03,1);}frames.push({side:s.party.includes(v)?'ally':'enemy',index:own(s,v).indexOf(v),before,after:v.hp,hit});}return frames;}
 function special(s,u,d,index){const party=own(s,u),enemies=opponents(s,u),target=(d.side==='ally'?party:enemies)[index],id=u.name+':'+d.id,live=()=>enemies.filter(v=>v.hp>0),strike=(v,n,magic=false,crit=0)=>damage(s,u,v,n,magic?'magic':'physical',{critical:crit});let lost=0;
  switch(id){
   case '劉備:0':heal(target,stat(s,u,'magicAttack')*1.2+(u.support||0)*.3);break;
   case '劉備:1':shield(s,target,(u.support||0)*1.5);break;
   case '關羽:0':d.hitFrames={before:target.hp,after:[]};for(const [i,n]of [.6,.8,1.2].entries()){if(u.hp<=0||target.hp<=0)break;let crit=i===2?1.5:0;if(i===2&&Math.random()<.08){if((target.troop||g().basicTroops[target.name])&&!target.boss&&!target.noInstantDeath&&!s.battle.noInstantDeath){hurt(s,target,target.hp,{direct:true});d.hitFrames.after[i]=target.hp;break;}crit*=1.5;}strike(target,n,false,crit);d.hitFrames.after[i]=target.hp;if(i===2&&target.hp>0)dot(s,target,id+':bleed',stat(s,u,'attack')*.2*150/(150+stat(s,target,'def')),2);}break;
   case '關羽:1':if(strike(target,1)>0&&target.hp>0)put(s,target,'slow',.35,2,true);break;
   case '張飛:0':for(const v of live())if(strike(v,1)>0&&v.hp>0&&Math.random()<.3)put(s,v,'stun',1,99);break;
   case '張飛:1':put(s,u,'guard',.35,2);break;
   case '趙雲:0':{d.hitFrames={before:target.hp,after:[]};const pos=cell(s,target),near=live().filter(v=>v!==target&&Math.abs(Math.floor(cell(s,v)/5)-Math.floor(pos/5))+Math.abs(cell(s,v)%5-pos%5)===1);d.extraTargets=near;for(let n=0;n<7&&target.hp>0&&u.hp>0;n++){strike(target,.5);d.hitFrames.after[n]=target.hp;for(const v of near)if(v.hp>0)strike(v,.15);}if(target.hp>0)put(s,target,'last',1,1,true);break;}
   case '黃忠:0':{d.shots=[];let v=target;for(const [i,n]of [.8,1,1.3].entries()){if(u.hp<=0)break;if(v.hp<=0)v=live().sort((a,b)=>a.hp/a.max-b.hp/b.max)[0];if(!v)break;const before=v.hp,crit=i===2&&Math.random()<g().criticalChance(s,u)+.3;strike(v,n,false,crit?1.65:0);d.shots.push({side:s.party.includes(v)?'ally':'enemy',index:own(s,v).indexOf(v),before,after:v.hp,critical:crit});}break;}
   case '馬超:0':{const row=Math.floor(cell(s,target)/5);d.chargeFrames=[];d.extraTargets=[];for(const v of live()){const r=Math.floor(cell(s,v)/5);if(r===row||r===row+1){const before=v.hp;strike(v,r===row?1.5:1);d.chargeFrames.push({side:s.party.includes(v)?'ally':'enemy',index:own(s,v).indexOf(v),before,after:v.hp});if(v!==target)d.extraTargets.push(v);}}d.thrustFrames=[];for(const power of [1,.7]){if(target.hp<=0||u.hp<=0)break;strike(target,power);d.thrustFrames.push(target.hp);}d.chargeFinal=target.hp;break;}
   case '馬超:1':{const side=s.party.includes(u)?'enemy':'ally',b=s.battle,active=side==='enemy'?'enemyFormationActive':'formationActive',form=side==='enemy'?'enemyFormation':'formation';d.pressure={broken:!!b[active],units:live().map(v=>({side,index:own(s,v).indexOf(v),cell:cell(s,v),before:v.hp}))};if(b[active]){b.martial.suppressed={side,formation:b[form],cells:b.formationCells,round:b.round};b[active]=false;b[form]='line';if(side==='ally')delete b.formationCells;}else for(const v of live()){strike(v,.15);put(s,v,'slow',.15,1);}if(target.hp>0)put(s,target,'defenseDown',.3,1);for(const v of d.pressure.units)v.after=team(s,side)[v.index].hp;break;}
   case '諸葛亮:0':d.meteorFrames=meteor(s,u,id);s.battle.martial.meteors.push({side:s.party.includes(u)?'ally':'enemy',caster:key(s,u),snapshot:{...u},due:s.battle.round+1,source:id});break;
   case '諸葛亮:1':d.eightEffects={enemies:[],allies:[]};for(const v of live()){let effect=null;if(Math.random()<.7){const t=Math.floor(Math.random()*5);effect=['stun','late','slow','attackDown','defenseDown'][t];if(t===0)put(s,v,'stun',1,99);else if(t===1)put(s,v,'late',1,1,true);else put(s,v,effect,t===2?.3:.2,1,t===2);}d.eightEffects.enemies.push({side:s.party.includes(v)?'ally':'enemy',index:own(s,v).indexOf(v),effect});}for(const v of party)if(v.hp>0){put(s,v,'haste',.15,1,true);d.eightEffects.allies.push({side:s.party.includes(v)?'ally':'enemy',index:own(s,v).indexOf(v),effect:'haste'});}break;
   case '周瑜:0':for(const v of live())if(Math.random()<.65&&strike(v,1.35,true)>0&&v.hp>0)dot(s,v,id+':burn',v.max*.05,3);break;
   case '徐庶:1':cleanse(s,target,true,true);break;
   case '呂蒙:0':strike(target,1.7);if(target.hp>0&&u.hp>0)strike(target,1.35,true);break;
   case '呂布:0':case '呂布:1':for(const v of targets(s,u,d,index)){if(d.id===0&&state(s,v).shield)state(s,v).shield.amount*=.7;lost+=strike(v,d.id===0?1.5:1.2);if(d.id===1&&v.hp>0&&Math.random()<.35)put(s,v,'stun',1,99);}heal(u,lost*.02);break;
   case '皇甫嵩:0':for(const v of party)if(v.hp>0){put(s,v,'guard',.2,2);shield(s,v,v.hp*.15);}break;
   case '曹操:0':for(const v of party)if(v.hp>0){put(s,v,'haste',.12,2,true);put(s,v,'attackUp',.05,2);put(s,v,'defenseUp',.05,2);}break;
   case '荀彧:1':put(s,target,'guard',.35,2);cleanseDots(s,target);break;
   default:throw Error('缺少武技實裝：'+id);
  }
 }
 function cleanseDots(s,u){state(s,u).dots={};if(s.battle.poisonDamage)delete s.battle.poisonDamage[key(s,u)];}
 function cast(s,v,id,index){const u=team(s,v.side)[v.index],d=skill(s,u,id);validate(s,u,id,index);u.rage-=d.cost;const ts=targets(s,u,d,index).map(t=>({side:s.party.includes(t)?'ally':'enemy',index:own(s,t).indexOf(t)}));const snapshot=all(s).map(v=>({unit:v,hp:v.hp,shield:state(s,v).shield?.amount||0,effects:JSON.stringify(state(s,v).effects),dots:Object.keys(state(s,v).dots)})),trace={actor:u,strikes:[]};visualTrace=trace;try{if(d.balance)generic(s,u,d,index);else special(s,u,d,index);}finally{visualTrace=null;}const changes=snapshot.map(v=>{const current=state(s,v.unit),old=JSON.parse(v.effects);return {side:s.party.includes(v.unit)?'ally':'enemy',index:own(s,v.unit).indexOf(v.unit),before:v.hp,after:v.unit.hp,heal:Math.max(0,v.unit.hp-v.hp),shield:Math.max(0,(current.shield?.amount||0)-v.shield),effects:Object.keys(current.effects).filter(id=>JSON.stringify(current.effects[id])!==JSON.stringify(old[id])),cleansed:[...Object.keys(old).filter(id=>!current.effects[id]),...v.dots.filter(id=>!current.dots[id])],dots:Object.keys(current.dots).filter(id=>!v.dots.includes(id))};}).filter(v=>v.before!==v.after||v.shield||v.effects.length||v.cleansed.length||v.dots.length);state(s,u).focus=0;delete state(s,u).focusTarget;g().log(s,u.name+' 施放 '+d.name+'（怒氣−'+d.cost+'）');return {targets:[...ts,...(d.extraTargets||[]).map(t=>({side:s.party.includes(t)?'ally':'enemy',index:own(s,t).indexOf(t)}))],visual:visual(d),presentation:{hero:u.name,identity:d.identity||window.SwallowMartialIdentity?.resolve({hero:u.name,name:d.name,type:d.type,mode:d.mode,scope:d.balance?.scope,weaponKind:u.weapon==='弓'?'arrow':'hit',weaponLabel:u.weapon,attack:!!d.balance?.attack?.length}),type:d.type,name:d.name,scope:d.balance?.scope||d.target,seed:Array.from(u.name+d.name).reduce((n,c)=>n+c.charCodeAt(0),0),strikes:trace.strikes,changes,restoreSP:d.balance?.restoreSP||0},...(d.shots?{shots:d.shots}:{}),...(d.chargeFrames?{chargeFrames:d.chargeFrames,chargeFinal:d.chargeFinal,thrustFrames:d.thrustFrames}:{}),...(d.hitFrames?{hitFrames:d.hitFrames}:{}),...(d.pressure?{pressure:d.pressure}:{}),...(d.meteorFrames?{meteorFrames:d.meteorFrames}:{}),...(d.eightEffects?{eightEffects:d.eightEffects}:{})};}
 function visual(d){const magic=d.balance?.attack.some(a=>a.kind==='謀攻')||['fire'].includes(d.type)||d.name.includes('焰');const vfxKind=d.name==='八陣圖'?'eight':d.type==='meteor'||d.name.includes('隕石')?'meteor':d.name==='壓陣'?'pressure':d.name==='威震'?'awe':d.name==='震喝'?'roar':d.side==='ally'?(d.balance?.shield||['shield','areaShield','selfWard','lingGuard'].includes(d.type)?'shield':d.balance?.heal||d.balance?.regen||['heal','healSelf','healArea','chainHeal','regenSupport','regenArea','cleanseHeal','cleanseArea'].includes(d.type)?'heal':['guard','allyGuard','guardArea','counterStance','blockSelf','block'].includes(d.type)?'guard':'buff'):null;return {vfxKind,name:d.name,category:['awe','roar'].includes(vfxKind)?'武技特效':d.side==='ally'?'恢復':magic?(/火|焰/.test(d.name)?'火攻':'落石'):'武技',effect:d.side==='ally'?'heal':'damage',all:d.target.includes('全體'),power:1,id:d.type==='fire'?'avalanche':/火|焰/.test(d.name)?'blaze':d.side==='ally'?'heal':'stone'};}
 function speed(s,u){return (1+(effect(s,u,'haste')?.power||0))*(1-(effect(s,u,'slow')?.power||0));}
 function priority(s,u,order){if(order?.kind==='martial'&&u.name==='馬超'&&Number(order.id)===1)return 3;if(effect(s,u,'last'))return -2;if(effect(s,u,'late'))return -1;return 0;}
 function blocked(s,u){if(effect(s,u,'stun')){delete state(s,u).effects.stun;delete state(s,u).effects.silence;return true;}return false;}
 function confused(s,u){if(!effect(s,u,'confuse'))return false;delete state(s,u).effects.confuse;return true;}
 function silenced(s,u){return !!effect(s,u,'silence');}
 function auto(s,u){const candidates=[];for(const d of list(s,u)){if(d.mode==='被動'||(u.rage||0)<d.cost)continue;const pool=d.side==='ally'?own(s,u):opponents(s,u);for(let i=0;i<pool.length;i++){if(!can(s,u,d.id,i))continue;const ts=targets(s,u,d,i),healing=d.balance?.heal||d.type==='heal',cleansing=d.type.startsWith('cleanse')||u.name==='荀彧'&&d.id===1;let score=d.side==='enemy'?2+ts.length:healing?Math.max(...ts.map(v=>1-v.hp/v.max))*10:cleansing?Math.max(...ts.map(v=>harmfulCount(s,v,true)))*3:ts.some(v=>v.hp/v.max<.8)?3:1;if(d.balance?.restoreSP&&s.sp<s.spMax)score+=2;if(d.side==='ally'&&!healing&&!cleansing&&ts.every(v=>Object.keys(state(s,v).effects).length||state(s,v).shield?.amount>0))score=0;if(score>0)candidates.push({id:d.id,index:i,score});}}
  return candidates.sort((a,b)=>b.score-a.score)[0]||null;
 }
 function roundStart(s){ensure(s);const m=s.battle.martial;if(m.started===s.battle.round)return;m.started=s.battle.round;s.battle.roundEffects=[];for(const e of m.meteors.filter(e=>e.due===s.battle.round)){const [side,i]=e.caster.split(':'),actual=team(s,side)[Number(i)];if(actual){const saved={attack:actual.attack,magicAttack:actual.magicAttack,support:actual.support};Object.assign(actual,{attack:e.snapshot.attack,magicAttack:e.snapshot.magicAttack,support:e.snapshot.support});const frames=meteor(s,actual,e.source);if(frames.length)s.battle.roundEffects.push({effectId:s.battle.round+':'+e.caster+':'+s.battle.roundEffects.length,actor:{side,index:Number(i)},target:{side:frames[0].side,index:frames[0].index},kind:'martial',id:0,visual:{vfxKind:'meteor',name:'隕石',category:'武技'},meteorFrames:frames,targets:frames.map(v=>({side:v.side,index:v.index}))});Object.assign(actual,saved);}}m.meteors=m.meteors.filter(e=>e.due>s.battle.round);}
 function roundEnd(s){ensure(s);for(const u of all(s)){const st=state(s,u);if(u.hp>0){for(const [id,d]of Object.entries(st.dots))if(d.until>=s.battle.round&&u.hp>0){const loss=hurt(s,u,d.amount);g().log(s,u.name+' 持續傷害 '+loss);}const regen=effect(s,u,'regen');if(regen&&u.hp>0)heal(u,regen.power);}for(const [id,e]of Object.entries(st.effects))if(e.until<=s.battle.round){delete st.effects[id];if(id==='blocks')st.blocks=0;}for(const [id,d]of Object.entries(st.dots))if(d.until<=s.battle.round)delete st.dots[id];if(st.shield?.until<=s.battle.round)delete st.shield;}
  const m=s.battle.martial,x=m.suppressed;if(x&&x.round<=s.battle.round){const units=team(s,x.side),b=s.battle;if(units.length===5&&units.every(u=>u.hp>0)&&!b.enemyFormationDisabled){b[x.side==='ally'?'formation':'enemyFormation']=x.formation;b[x.side==='ally'?'formationActive':'enemyFormationActive']=true;if(x.side==='ally'&&x.cells)b.formationCells=x.cells;}delete m.suppressed;}
 }

 function statusList(s,u){
  if(!s.battle||u.hp<=0)return [];const st=state(s,u),r=s.battle.round,k=key(s,u),out=[];
  const labels={attackUp:['攻↑','雙攻提高'],attackDown:['攻↓','雙攻降低',1],defenseUp:['防↑','雙防提高'],defenseDown:['防↓','雙防降低',1],physicalBreak:['物防↓','物防降低',1],magicBreak:['謀防↓','謀防降低',1],haste:['速↑','速度提高'],slow:['速↓','速度降低',1],guard:['減傷','所受傷害降低'],stun:['暈','下次行動取消',1],confuse:['亂','下次普攻攻擊同隊',1],silence:['禁策','禁止施放計策',1],last:['末手','最後行動',1],late:['遲手','延後行動',1],invulnerable:['免傷','免疫所有傷害'],regen:['回復','回合結束恢復生命'],counter:['反擊','受到攻擊時反擊'],blocks:['格擋','抵擋物理攻擊']};
  for(const [id,e]of Object.entries(st.effects)){if(e.until<r)continue;const d=labels[id]||[id,id],delayed=e.starts>r,once=['stun','confuse'].includes(id),turns=e.until-Math.max(r,e.starts||r)+1,time=once?'待行動':(delayed?'下回合起・':'')+turns+'回合',value=['stun','confuse','silence','last','late','invulnerable','blocks'].includes(id)?'':id==='regen'?Math.round(e.power)+'點':Math.round(e.power*100)+'%';out.push({short:d[0],bad:!!d[2],badge:once?'待':delayed?'後'+turns:turns,text:d[1]+value+'；'+time});}
  if(st.shield?.amount>0&&st.shield.until>=r)out.push({short:'盾',bad:false,badge:st.shield.until-r+1,text:'剩餘護盾 '+Math.round(st.shield.amount)+'；'+(st.shield.until-r+1)+'回合'});
  for(const [id,d]of Object.entries(st.dots)){if(d.until<r)continue;const name=id.includes('burn')?'燒傷':id.includes('bleed')?'失血':id.includes('blast')?'炸傷':'持傷';out.push({short:name,bad:true,badge:d.until-r+1,text:name+'：每回合 '+d.amount+' 點；剩餘 '+(d.until-r+1)+'回合'});}
  const legacy={boost:['攻↑','物攻提高50%'],guard:['物減','物理減傷30%'],ward:['謀減','謀攻減傷30%'],fireguard:['火減','火攻減傷50%'],waterguard:['水減','水攻減傷50%'],haste:['速↑','速度提高50%'],doubt:['疑心','無法行動',1],bind:['束縛','無法行動',1],confuse:['離間','普攻攻擊同隊',1],expose:['物防↓','物防降低30%',1],cityRiot:['防↓','雙防降低15%',1],reflect:['策返','反彈一次火、水、石傷害'],immune:['物免','免疫物理傷害'],spellimmune:['策免','免疫敵方計策'],poisonWard:['避毒','免疫毒傷']};
  for(const [id,entries]of Object.entries(s.battle.statuses||{})){const until=entries[k];if(!Number.isFinite(until)||until<r)continue;const d=legacy[id]||[id,id];out.push({short:d[0],bad:!!d[2],badge:until-r+1,text:d[1]+'；剩餘 '+(until-r+1)+'回合'});}
  if(s.battle.poisonDamage?.[k])out.push({short:'毒',bad:true,badge:'',text:'中毒：每回合 '+s.battle.poisonDamage[k]+' 點；解除前持續'});
  if(st.blocks>0)out.push({short:'格擋',bad:false,badge:st.blocks+'次',text:'剩餘 '+st.blocks+' 次格擋，減免 '+Math.round((st.blockPower||.75)*100)+'%物理傷害'});
  if(st.focus>0)out.push({short:'連射',bad:false,badge:'',text:'同目標普攻傷害提高 '+st.focus*8+'%'});
  return out;
 }
 return {statusList,ensure,list,skill,can,validate,targets,cast,stat,reduction,hurt,gain,beginAction,endAction,attackFactor,afterAttack,counter,speed,priority,blocked,confused,silenced,auto,roundStart,roundEnd,effect,state,cleanseDots,visual,protectNext:(s,u)=>put(s,u,'invulnerable',1,1,true)};
})();
