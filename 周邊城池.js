'use strict';
(()=>{
 const $=id=>document.getElementById(id),D=PeripheralTownData,S=PeripheralTownServices,guide=window.PERIPHERAL_GUIDE===true,swallow=window.SWALLOW_CAMPAIGN===true;
 const query=new URLSearchParams(location.search);
 let town=D.byId(query.get('city')),room='city',busy=false;
 const state=()=>swallow?FiveVFiveGame.read():S.profile();
 const locationName=()=>swallow?FiveVFiveGame.worldCurrent():WorldTravel.current();
 function allowed(){if(guide)return true;const s=state();return town&&locationName()===town.name&&!(s.battle||s.journey||(!swallow&&window.WorldJourney?.pending()))&&(swallow||WorldTravel.enabled());}
 function protect(fn){if(busy)return;try{const r=fn();if(r?.catch)r.catch(e=>message(e.message));}catch(e){message(e.message);}}
 function menu(title,text,options){$('menuTitle').textContent=title;$('menuText').textContent=text;$('menuButtons').replaceChildren();for(const [label,fn,disabled]of options){const b=document.createElement('button');b.textContent=label;b.disabled=!!disabled;b.onclick=()=>{$('menu').close();protect(fn);refreshWallet();};$('menuButtons').append(b);}$('menu').showModal();}
 function message(text){$('notice').textContent=text;}
 function refreshWallet(){const s=state();$('wallet').textContent='金幣 '+(swallow?s.coins:SharedWallet.init(s).coins);}
 function save(){const p=S.profile();p.peripheralTown={cityId:town.id,room};S.write(p);if(guide){const url=new URL(location.href);url.searchParams.set('room',room);history.replaceState(null,'',url);}}
 function go(next){if(!allowed())throw Error('請先從大地圖抵達本城，並完成行程。');room=next;save();render();}
 function exit(){if(guide){room='outside';save();render();}else location.href='三國大地圖.html';}
 function card(label,x,y,fn){const b=document.createElement('button');b.type='button';b.className='town-card';b.dataset.target=label;SceneSign.apply(b,label,x,y);b.onclick=()=>protect(fn);$('hotspots').append(b);}
 const ordinary=()=>menu('居民',town.line,[['知道了',()=>{}]]);
 function service(id){
  if(!allowed())throw Error('尚未抵達本城。');
  if(id==='武器店'||id==='防具店'){TownItemShop.openEquipment(town.id,id==='武器店'?'weapon':'armor',menu);return;}
  if(id==='道具店'){TownItemShop.open(town.id,menu);return;}
  if(id==='客棧'){const q=S.quote(town.id);menu('確認住宿','基本 '+q.base+'＋每人 '+q.perMember+'，共 '+q.total+' 金幣。'+(swallow?'補滿存活武將生命與隊伍計策值；陣亡者不復活。':'住宿後士氣恢復至 100。'),[['住宿',async()=>{busy=true;document.body.setAttribute('aria-busy','true');try{await S.stay(town.id,q.total);message('休息完畢。');refreshWallet();}finally{busy=false;document.body.removeAttribute('aria-busy');}}],['不要',()=>{}]]);return;}
  if(id==='役所'){menu('書吏','城中戶籍由役所受理，編制調整請到編輯所。'+town.line,[['前往編輯所',()=>go('編輯所')],['留下',()=>{}]]);return;}
  if(id==='編輯所'){
   if(guide){menu('編籍吏','可在此測試編制與返回，不會改動正式隊伍。',[['查看編制',()=>{const p=S.profile(),members=swallow?state().party.map(u=>u.name):p.teams['story:蜀'].slots;menu('目前編制',members.join('、'),[['交換前兩名',()=>{if(swallow){const s=state();[s.party[0],s.party[1]]=[s.party[1],s.party[0]];localStorage.setItem(FiveVFiveGame.key,JSON.stringify(s));}else{const p=S.profile(),a=p.teams['story:蜀'].slots;[a[0],a[1]]=[a[1],a[0]];S.write(p);}service('編輯所');}],['返回編輯所',()=>{}]]);}],['留下',()=>{}]]);return;}
   const back='周邊城池.html?city='+town.id;sessionStorage.setItem(swallow?'sgk-swallow-story-return':'three-kingdoms-story-return',back);location.href='主介面流程預覽.html?storyTeam=1';return;
  }
  if(id==='驛站'){menu('驛丞','本城相鄰驛路：'+town.neighbors.join('、')+'。出城後沿原有道路行進。',[...(!swallow&&!guide?[['驛站傳送',()=>WorldTravel.open(town.name,true)]]:[]),['離開城池',exit],['留下',()=>{}]]);return;}
  ordinary();
 }
 function render(){
  $('hotspots').replaceChildren();$('notice').textContent='';$('roomLinks').replaceChildren();refreshWallet();
  $('place').textContent=town.name+(room==='city'?'城內':room==='outside'?'・城門外':'・'+(room==='office'?town.office:room));
  $('travelNote').textContent=room==='city'?'各設施都有獨立入口；城門離開後回到大地圖。':room==='outside'?'試走城門外：正式遊戲此處返回大地圖，仍停在本城節點。':'離開返回'+town.name+'城內。';
  if(room==='outside'){$('backdrop').src=town.image;card('進入城內',50,91,()=>go('city'));return;}
  if(room==='city'){$('backdrop').src=town.image;$('backdrop').alt=town.name+'城內';for(const [label,x,y,target]of town.points)card(label,x,y,target==='exit'?exit:()=>go(target));if(!guide&&swallow&&town.id==='beihai'&&S.profile().storyEvents?.beihaiRescue?.receipts?.includes('gate'))card('解圍軍務',51,76,()=>{const key='sgk-swallow-xuzhou-story-v1',s=JSON.parse(localStorage.getItem(key)||'{}');s.scene='北海城內';s.active=null;localStorage.setItem(key,JSON.stringify(s));location.href='討董會盟.html';});return;}
  const id=room==='office'?(town.office==='縣衙'?'縣衙':'城主府三'):room;
  const base=SharedInteriorScenes.find(s=>s.id===id);
  if(room==='民居'){$('backdrop').src='村長家居室-v1.png';card('居民',39,43,ordinary);}
  else if(base){$('backdrop').src=base.image;if(room!=='office')card(base.npc||'書吏',base.npcX,base.npcY,()=>service(room));}
  else throw Error('找不到室內：'+room);
  card('離開',base?.exitX||50,base?.exitY||91,()=>go('city'));
  $('backdrop').alt=$('place').textContent;
 }
 if(!town){$('notice').textContent='請從非劇情城池清單選擇城池。';return;}
 if(!allowed()){$('notice').textContent='請先從大地圖抵達'+town.name+'，並結束行程或戰鬥。';$('backdrop').hidden=true;$('homeLink').href='三國大地圖.html';$('homeLink').textContent='返回大地圖';return;}
 const saved=S.profile().peripheralTown;if(saved?.cityId===town.id&&['city','outside','office',...town.points.map(p=>p[3])].includes(saved.room))room=saved.room;
 if(guide&&['city','outside','office',...town.points.map(p=>p[3])].includes(query.get('room')))room=query.get('room');
 if(!guide&&room==='outside')room='city';
 if(guide){$('testControls').hidden=false;$('homeLink').href='非劇情城池.html';$('homeLink').textContent='‹ 非劇情城池';for(const d of D.towns){const o=new Option(d.name,d.id);$('townSelect').add(o);}$('townSelect').value=town.id;$('townSelect').onchange=()=>location.href='周邊城池.html?city='+$('townSelect').value;for(const n of (swallow?[2,3,4,7,13,20,25]:[2,3,4]))$('chapterSelect').add(new Option('第'+n+'章',n));$('chapterSelect').value=S.profile().storyEvents.shopSupply.蜀.chapter;$('chapterSelect').onchange=()=>{const p=S.profile();p.storyEvents.shopSupply.蜀.chapter=Number($('chapterSelect').value);S.write(p);refreshWallet();};$('resetTest').onclick=()=>{resetPeripheralGuide(Number($('chapterSelect').value));room='city';save();render();};}
 save();render();
})();
