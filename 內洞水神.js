'use strict';
window.CaveWaterGod=(()=>{
 const profileKey='three-kingdoms-interface-preview-v1';
 const swallow=()=>!!window.SWALLOW_CAMPAIGN;
 function account(){if(swallow()){SwallowCampaign.syncParty();const s=FiveVFiveGame.read();return {s,key:FiveVFiveGame.key,items:s.items??={},wallet:s};}const s=JSON.parse(localStorage.getItem(profileKey)||'{}');return {s,key:profileKey,items:s.storyItems??={},wallet:SharedWallet.init(s)};}
 function progress(){const a=account();return a.s.caveWaterGod||{stage:0};}
 function act(action){const a=account(),s=a.s,q=s.caveWaterGod??={stage:0};if(!WanQuest.canEnter('內洞'))throw Error('尚未抵達內洞。');if(s.battle)throw Error('請先結束戰鬥。');const pay=n=>{if(a.wallet.coins<n)throw Error('金幣不足，尚未扣款。');a.wallet.coins-=n;};const item=(id,n)=>{const total=(a.items[id]||0)+n;if(!Number.isSafeInteger(total)||total<0)throw Error('沒有足夠的道具。');a.items[id]=total;};
  if(action==='decline'&&q.stage<2){q.declinedStage=q.stage+1;q.awaitingDreamRebirth=true;q.stage=3;q.reward='declined';}
  else if(action==='rest'&&q.stage===0){pay(5);if(swallow()){for(const u of [...s.party,...Object.values(s.reserves||{})])if(u.hp>0)u.hp=u.max;s.sp=s.spMax;}else s.storyMorale={...(s.storyMorale||{}),value:100};q.stage=1;}
  else if(action==='ward'&&q.stage===1){pay(10);s.caveWard=3;q.stage=2;}
  else if(action==='offer'&&q.stage===2&&!q.offered){item('protectionSmoke',-1);q.offered=true;}
  else if(action==='honest'&&q.stage===2&&q.offered&&!q.reconsidered&&!q.honest){q.honest=true;}
  else if(action==='reconsider'&&q.stage===2&&q.honest&&!q.reconsidered){q.honest=false;q.reconsidered=true;}
  else if(action==='accept'&&q.stage===2&&q.honest&&!q.reconsidered){item('protectionSmoke',5);item('strengthPill',1);q.stage=3;q.reward='honest';}
  else if(['pill','sword'].includes(action)&&q.stage===2&&q.offered&&!q.honest){if(action==='pill')item('redHeartPill',1);else{s.equipment??={};const bag=s.equipment.story??={items:[],loadouts:{}};bag.items??=[];bag.items.push({id:'cave-water-god-sword',name:'新兵木劍',slot:'weapon',weaponType:'sword',source:'內洞水神'});}q.stage=3;q.reward=action;}
  else return false;
  localStorage.setItem(a.key,JSON.stringify(s));return true;
 }
 function open(api){const show=()=>{api.render();open(api);},run=(action,after)=>{try{if(act(action)){api.render();after?.();}else show();}catch(e){api.notice(e.message);}};const q=progress();
  if(q.stage===0){api.menu('水池・許願','許願池總有出乎意料的好運。\n丟入金幣5元，許下全體回復的願望。效果與客棧住宿相同。',[['丟入5金幣',()=>run('rest',()=>api.notice('丟入金幣5元，許下了全體回復的願望。'+(swallow()?'存活武將生命與計策值已恢復；死亡武將仍需復活。':'部隊士氣已恢復到100。')))],['不要',()=>run('decline',()=>api.notice('你沒有許願，池水恢復了平靜。這次機緣已記錄，日後或可在夢輪迴中挽救。'))]]);return;}
  if(q.stage===1){api.menu('水池・平安之願','丟入金幣10元，可獲得接下來3次切換洞窟場景不遇敵的保護。是否許願？',[['要，丟入10金幣',()=>run('ward',()=>api.notice('水波泛起微光，接下來3次洞窟切換不會遇敵。'))],['不要',()=>run('decline',()=>api.notice('你放棄了這次機緣，後續不再繼續。日後或可在夢輪迴中挽救。'))]]);return;}
  if(q.stage>=3){api.notice(q.awaitingDreamRebirth?'這次機緣已錯過，池水一片寂靜。日後或可在夢輪迴中挽救。':'水神的贈禮已經收下，水池恢復了平靜。');return;}
  if(!q.offered){api.menu('水神','你身上有護身煙嗎？若有，請投入一個。',[['是，投入護身煙',()=>run('offer',show)],['沒有，稍後再來',()=>{}]]);return;}
  if(q.honest){api.menu('水神','你人很老實，本水神決定讓你一個護身煙變成五個護身煙。',[['接受',()=>run('accept',()=>api.menu('水神','不貪心是老實人的表現，但本水神也不會吝嗇只給護身煙，所以我決定給予你一個力量屬性丹。',[['收下贈禮',()=>api.notice('取得護身煙5個、力量屬性丹1個。力量屬性丹可從背包使用，永久提升任意已持有武將的武力1點。')]]))],['不接受（你可以有一次反悔的機會）',()=>run('reconsider',show)]]);return;}
  api.menu('水神','你剛剛丟進去的是護身煙，還是銅仙丹，還是青銅劍1把？',[['護身煙',()=>run('honest',show),!!q.reconsidered],['銅仙丹',()=>run('pill',()=>api.notice('你並不老實，但機緣不能直接抹除，所以你只能得到赤心丹一顆。\n取得赤心丹1顆。'))],['青銅劍1把',()=>run('sword',()=>api.notice('你並不老實，但機緣不能直接抹除，所以你只能得到新兵木劍一把。\n取得新兵木劍1把。'))]]);
 }
 function decorate(api){if(api.state.scene!=='內洞'||!WanQuest.canEnter('內洞'))return;const root=document.getElementById('hotspots'),q=progress(),b=document.createElement('button');b.className='hotspot scene-sign sign-common';b.dataset.name='水池問號';b.textContent='?';b.setAttribute('aria-label','水池問號');b.style.cssText='left:46%;top:24%;width:36px;min-width:36px';b.onclick=()=>open(api);root.append(b);if(q.stage===2){const img=document.createElement('img');img.id='caveWaterGoddess';img.src='宛城礦洞/內洞水神-v1.png';img.alt='水神雙手攤開，右手旁是煙筒、頭頂是丹藥、左手旁是劍，腳下泛起湖水';img.style.cssText='position:absolute;left:53%;top:11%;width:39%;height:auto;pointer-events:none;z-index:4;object-fit:contain';root.append(img);}}
 return {progress,act,open,decorate};
})();
