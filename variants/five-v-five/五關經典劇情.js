'use strict';
window.FivePasses=(()=>{
 const D=FivePassesData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),locationState=()=>JSON.parse(localStorage.getItem(city)||'{}'),progress=()=>read().storyEvents?.fivePasses||null;
 const eligible=()=>window.SWALLOW_CAMPAIGN===true&&window.XuzhouSplitUI?.completed()===true;
 const available=()=>eligible()&&(!!progress()||!read().storyEvents?.guchengLead?.phase);
 const complete=()=>eligible()&&D.index(progress())===D.steps.length;
 const readyForGucheng=()=>complete()||(!read().storyEvents?.xuzhouSplit?.fivePassesVersion&&!progress())||!!read().storyEvents?.guchengLead?.phase;
 const has=id=>!id||progress()?.receipts?.slice(0,D.index(progress())).includes(id)===true;
 const next=()=>D.steps[D.index(progress())];
 const sceneOpen=id=>available()&&!!D.byId(id)&&has(D.byId(id).requires);
 function beginJourney(){if(!available())return false;const s=read();s.storyEvents??={};s.storyEvents.fivePasses??={version:1,receipts:[],wins:{}};localStorage.setItem(key,JSON.stringify(s));return true;}
 function advance(id,scene){const d=next();if(!available()||!d||d.id!==id||d.scene!==scene||locationState().scene!==D.name(scene)||!sceneOpen(scene)||(d.battle&&!progress()?.wins?.[d.battle]))return false;const s=read(),p=s.storyEvents.fivePasses;p.receipts.push(id);localStorage.setItem(key,JSON.stringify(s));return true;}
 const currentBattle=()=>{const d=next();return d?.battle&&!progress()?.wins?.[d.battle]?d.battle:null;};
 function matches(id){const p=progress(),stage=currentBattle();return available()&&!!id&&!!stage&&p?.pending?.runId===id&&p.pending.stage===stage;}
 function begin(){const stage=currentBattle(),d=D.battles[stage];if(!d||!available()||locationState().scene!==D.name(d.scene))throw Error('先在當前關口讀完敵情，再迎戰。');const s=read(),p=s.storyEvents.fivePasses;p.pending??={runId:crypto.randomUUID(),stage};localStorage.setItem(key,JSON.stringify(s));return p.pending.runId;}
 function cancel(id){const s=read(),p=s.storyEvents?.fivePasses;if(!p?.pending||p.pending.runId!==id)return false;delete p.pending;localStorage.setItem(key,JSON.stringify(s));return true;}
 function settle(id,outcome,coins){if(!eligible()||!id||!['victory','defeat','retreat'].includes(outcome)||!Number.isSafeInteger(coins)||coins<0)return false;const s=read(),p=s.storyEvents?.fivePasses;if(!p)return false;if(!p.pending&&p.last?.runId===id)return p.last.outcome===outcome;if(!matches(id))return false;const stage=p.pending.stage;if(outcome==='victory')(p.wins??={})[stage]=id;p.last={runId:id,outcome,stage};delete p.pending;s.rewards??={};s.rewards.wallet??={coins:0,diamonds:0};s.rewards.wallet.coins=coins;localStorage.setItem(key,JSON.stringify(s));return true;}
 function land(id,outcome){const p=progress();if(!eligible()||p?.last?.runId!==id||p.last.outcome!==outcome)return false;const d=D.battles[p.last.stage],s=locationState();s.scene=D.name(outcome==='victory'?d.scene:d.retreat);s.active=null;localStorage.setItem(city,JSON.stringify(s));return true;}
 return {key,city,progress,eligible,available,complete,readyForGucheng,has,next,sceneOpen,beginJourney,advance,currentBattle,matches,begin,cancel,settle,land};
})();
window.FivePassesUI=(()=>{
 const D=FivePassesData,M=FivePasses;let api;
 const ownsScene=name=>D.scenes.some(s=>s.name===name&&M.sceneOpen(s.id));
 const saved=()=>JSON.parse(localStorage.getItem(M.city)||'{}');
 const say=(who,text)=>api.talk([[who,text]]);
 function go(id){if(M.sceneOpen(id))api.go(D.name(id));}
 function departurePoint(){if(!M.available())return null;return ['關羽去向',77,67,()=>{if(api.state.scene!==D.origin)return;api.menu('千里尋兄','循關羽護送甘、糜二夫人的行跡，從辭曹到五關，再接古城。可隨時沿原路返回；本段交戰由關羽單獨迎敵，原編隊保留。',[['查看關羽行跡',()=>{if(M.beginJourney())go(D.start);}],['稍後再去',()=>{}]]);}];}
 function start(){let run;try{const g=FiveVFiveGame,s=g.read();if(s.battle){if(s.battle.fivePasses?.runId===M.progress()?.pending?.runId){location.href='index.html?campaign=1';return;}throw Error('請先結束目前戰鬥。');}if(s.journey)throw Error('請先結束目前行程。');run=M.begin();SwallowCampaign.syncParty();g.beginFivePasses(run);api.end();api.save();location.href='index.html?campaign=1';}catch(e){if(run&&!FiveVFiveGame.read().battle?.fivePasses)M.cancel(run);api.notice(e.message);}}
 function battle(){const stage=M.currentBattle();if(!stage)return;api.menu(D.battles[stage].name,'關羽護車迎敵；可先退回前一處整備。打贏後仍須交談放行，撤退與戰敗不算過關。',[['開始作戰',()=>api.simulateBattle?api.simulateBattle():start()],['稍作準備',()=>{}]]);}
 function retail(city){return city==='fivePassesLuoyang'&&M.sceneOpen('market')?{tier:3,weapons:['sword','blade','spear','bow','fan','staff','axe','lance','halberd'],horse:'良馬',goods:[{id:'redHeartPill',name:'赤心丹',price:30}]}:null;}
 function facility(s){const f=s.service.facility;if(['武器店','防具店','道具店'].includes(f)){api.shopTalk(f,'fivePassesLuoyang',s.service.npc,'沿途物資按本期供貨，請看貨物。');return;}if(f==='編輯所'){if(api.simulateBattle)api.notice('可在正式編輯所調整隊伍，本頁不變更正式編隊。');else api.service('編輯所','fivePassesLuoyang');return;}say(s.service.npc,s.service.text);}
 function rest(){if(api.simulateBattle){api.notice('正式客棧20金幣補滿存活武將生命與計策值；本頁只核出入，不改正式資源。');return;}api.menu('客棧掌櫃','住宿20金幣，補滿存活武將生命與隊伍計策值；不復活。',[['住宿',()=>{try{FiveVFiveGame.restFivePasses();api.notice('已休整，請從離開返回原處。');}catch(e){api.notice(e.message);}}],['暫不住宿',()=>{}]]);}
 function scene(name){const s=D.scenes.find(s=>s.name===name);if(!s||!M.sceneOpen(s.id))return null;const points=s.links.filter(l=>M.has(l.requires)&&M.sceneOpen(l.to)).map(l=>[l.label,...l.at,()=>go(l.to)]);
 if(s.id===D.start)points.push(['離開',27,94,()=>api.go(D.origin)]);
 const d=M.next();if(d?.scene===s.id&&(!d.battle||M.progress()?.wins?.[d.battle]))points.push([d.label,...d.at,()=>{if(M.next()?.id===d.id)api.talk(d.lines,'five-passes:'+d.id);}]);
 const b=M.currentBattle();if(b&&D.battles[b].scene===s.id)points.push(['迎敵',50,60,battle]);
 if(s.service&&d?.scene!==s.id)points.push([s.service.npc,50,29,()=>s.service.rest?rest():s.service.facility?facility(s):say(s.service.npc,s.service.text)]);
 if(s.id==='bank'&&M.complete())points.push(['接續古城',50,20,()=>{api.go(D.origin);api.notice('已走完五關。請在驛道選「古城去向」，接續原城門三鼓與重會。');}]);
 if(!s.service&&d?.scene!==s.id&&!(b&&D.battles[b].scene===s.id))points.push(['車仗',56,76,()=>say('隨車人',M.complete()?'五關已過，兩位夫人平安，古城消息已由孫乾帶來。':'甘、糜二夫人與行李仍隨車同行。已走過的路可以返回，勿將尚未放行的關口當成已通。')]);
 return {image:s.image,points};}
 function finish(action){if(!action?.startsWith('five-passes:'))return false;const d=M.next(),full=a=>a?.action===action&&a.index===d?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(d?.lines);if(!d||action!=='five-passes:'+d.id||api.state.scene!==D.name(d.scene)||!full(api.state.active)||!full(saved().active)||!M.advance(d.id,d.scene))throw Error('請在當前場所讀完五關交代。');api.end();api.render();return true;}
 function install(c){api=c;if(window.ClassicStoryArt){ClassicStoryArt.install(c.state);ClassicStoryArt.register('fivePasses',a=>{const d=D.steps.find(s=>'five-passes:'+s.id===a?.action);return d?.art?{image:d.art,title:d.id==='seal'?'掛印封金':'護嫂過關'}:null;});}}
 return {retail,install,ownsScene,departurePoint,scene,finish,completed:M.complete};
})();
