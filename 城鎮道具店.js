'use strict';
window.TownItemShop=(()=>{
 const basic=[
  {id:'revivalPill',name:'復活丹',price:100},
  {id:'antidotePowder',name:'解毒散',price:20},
  {id:'protectionSmoke',name:'護身煙',price:60}
 ];
 // 城鎮追加商品置於此處；共通商品不必逐城複製。
 const townExtras={};
 const swallowPrices={revivalPill:60,antidotePowder:10,protectionSmoke:30};
 const catalogue=city=>[...basic.map(d=>({...d,price:swallow()?swallowPrices[d.id]:d.price})),...(townExtras[city]||[])];
 const swallow=()=>!!window.SWALLOW_CAMPAIGN;
 function description(id){
  if(id==='protectionSmoke')return swallow()?'戰鬥中使用，100%撤退、不扣生命；劇情或背水陣禁止撤退時不可用。':'戰鬥中使當時場上的存活友軍免受傷害3秒；不保護城門。';
  if(id==='antidotePowder')return swallow()?'解除單名存活武將的毒傷。':'解除場上存活友軍的中毒。';
  return swallow()?'復活一名死亡武將，恢復50%生命。':'隨機復活本場一名已陣亡我方武將，以50%生命回到招募區；需有空格，劇情援軍不列入。';
 }
 function account(){
  if(swallow()){window.SwallowCampaign?.syncParty();const s=FiveVFiveGame.read();if(s.battle)throw Error('請先結束戰鬥再購買。');return {state:s,key:FiveVFiveGame.key,wallet:s,items:s.items??={}};}
  const key='three-kingdoms-interface-preview-v1',s=JSON.parse(localStorage.getItem(key)||'{}');
  return {state:s,key,wallet:SharedWallet.init(s),items:s.storyItems??={}};
 }
 function stock(city){const a=account();return {coins:a.wallet.coins,items:catalogue(city).map(d=>({...d,count:a.items[d.id]||0}))};}
 function buy(city,id,quantity){
  const d=catalogue(city).find(d=>d.id===id);
  if(!d||!Number.isSafeInteger(quantity)||quantity<1||quantity>99)throw Error('請選擇1至99個商品。');
  const a=account(),cost=d.price*quantity,n=a.items[id]||0;
  if(!Number.isSafeInteger(a.wallet.coins)||a.wallet.coins<cost)throw Error('金幣不足。');
  if(!Number.isSafeInteger(n)||n<0||!Number.isSafeInteger(n+quantity))throw Error('道具數量無效。');
  a.wallet.coins-=cost;a.items[id]=n+quantity;
  localStorage.setItem(a.key,JSON.stringify(a.state));
  return {name:d.name,quantity,cost};
 }
 function open(city,menu,message=''){
  const s=stock(city);
  menu('道具店',`${message?message+'\n':''}持有金幣：${s.coins}`,s.items.map(d=>[`${d.name}　${d.price}金幣／個　持有${d.count}`,()=>choose(d),s.coins<d.price]).concat([['離開',()=>{}]]));
  function choose(d){const current=stock(city);menu(d.name,`${description(d.id)}\n單價 ${d.price} 金幣；持有金幣 ${current.coins}。`,[...[1,5,10].map(n=>[`購買${n}個（${n*d.price}金幣）`,()=>{try{const r=buy(city,d.id,n);open(city,menu,`已購買${r.name}×${r.quantity}，花費${r.cost}金幣。`);}catch(e){open(city,menu,e.message);}},current.coins<d.price*n]),['返回道具店',()=>open(city,menu)]]);}
 }
 return {basic,catalogue,stock,buy,open};
})();
