const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict');
for(const swallow of [false,true]){
 const saves=new Map(),key=swallow?'swallow-test':'three-kingdoms-interface-preview-v1';let fail=false;
 const initial=swallow?{coins:1000,items:{antidotePowder:2},progress:{keep:true}}:{rewards:{wallet:{coins:1000,diamonds:7}},storyItems:{antidotePowder:2},storyEvents:{keep:true}};
 saves.set(key,JSON.stringify(initial));
 const c={SWALLOW_CAMPAIGN:swallow,localStorage:{getItem:k=>saves.get(k)||null,setItem:(k,v)=>{if(fail)throw Error('quota');saves.set(k,v);}},FiveVFiveGame:{key,read:()=>JSON.parse(saves.get(key))}};c.window=c;vm.createContext(c);
 for(const f of ['共用錢包.js','城鎮道具店.js'])vm.runInContext(fs.readFileSync(f,'utf8'),c);
 for(const city of ['xuzhou','changshe','guangzong','wancheng','xiaquyang','chenliu','future-town'])assert.equal(c.TownItemShop.catalogue(city).length,3);
 c.TownItemShop.buy('xuzhou','antidotePowder',5);assert.equal(c.TownItemShop.stock('changshe').coins,swallow?950:900);assert.equal(c.TownItemShop.stock('changshe').items[1].count,7);
 c.TownItemShop.buy('xiaquyang','revivalPill',1);c.TownItemShop.buy('wancheng','protectionSmoke',1);assert.equal(c.TownItemShop.stock('xuzhou').coins,swallow?860:740);
 const before=saves.get(key);for(const n of [0,-1,1.5,100,Infinity])assert.throws(()=>c.TownItemShop.buy('xuzhou','antidotePowder',n));assert.throws(()=>c.TownItemShop.buy('xuzhou','missing',1));assert.throws(()=>c.TownItemShop.buy('xuzhou','revivalPill',99));assert.equal(saves.get(key),before);
 fail=true;assert.throws(()=>c.TownItemShop.buy('xuzhou','antidotePowder',1));assert.equal(saves.get(key),before);fail=false;
 const s=JSON.parse(saves.get(key));assert.equal(swallow?s.progress.keep:s.storyEvents.keep,true);if(!swallow)assert.equal(s.rewards.wallet.diamonds,7);
}
console.log('PASS shared town stock, both inventories, exact costs, invalid purchases, failed-save atomicity and preserved progress');
