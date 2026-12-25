'use strict';
window.GanluClassic=(()=>{
 const D=GanluClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),progress=()=>read().storyEvents?.ganluClassic||{},index=()=>D.index(progress()),complete=()=>index()===D.steps.length;
 const available=()=>window.SWALLOW_CAMPAIGN===true&&(read().storyEvents?.jiangkouAlliance?.phase==='arrived'||index()>0);
 const ready=()=>!read().storyEvents?.ganluClassicRequired||complete();
 const next=()=>D.steps[index()],has=id=>progress().receipts?.slice(0,index()).includes(id)===true;
 function advance(id,scene){const d=next(),c=JSON.parse(localStorage.getItem(city)||'{}');if(!available()||d?.id!==id||d.scene!==scene||c.scene!==scene)return false;const s=read();s.storyEvents??={};s.storyEvents.ganluClassic??={receipts:[]};s.storyEvents.ganluClassic.receipts.push(id);localStorage.setItem(key,JSON.stringify(s));return true;}
 return {key,city,read,progress,index,complete,available,ready,next,has,advance};
})();
window.GanluClassicUI=(()=>{
 const D=GanluClassicData,M=GanluClassic;let api;
 const ownsScene=n=>{const d=D.scenes.find(s=>s.name===n);return !!d&&M.available()&&M.has('invite')&&(!d.requires||M.has(d.requires));};
 const say=(who,line)=>api.talk([[who,line]]);
 function visit(n){if(n===D.town&&api.state.scene===D.pavilion)return api.menu('前往京口','沿陸路至渡頭，搭使節渡船往京口，入城後可上甘露寺；可循同一路線返回迎使亭。',[['確認前往',()=>{if(M.has('invite'))api.go(n);}],['稍後再去',()=>{}]]);api.go(n);}
 function augment(n,points){if(!M.available()||points.ganluAugmented)return;points.ganluAugmented=true;
  if(n===D.pavilion){if(!M.ready())for(let i=points.length-1;i>=0;i--)if(['孫夫人','劉備','封盟信','荊南書吏','魯肅'].includes(points[i][0]))points.splice(i,1);if(ownsScene(D.town))points.push(['京口',29,72,()=>visit(D.town)]);}
  const d=M.next();if(d?.scene===n){const i=points.findIndex(p=>p[0]===d.label);if(i>=0)points.splice(i,1);points.push([d.label,...d.at,()=>{if(M.next()?.id===d.id&&api.state.scene===n)api.talk(d.lines,'ganlu-classic:'+d.id);}]);}
 }
 function scene(n){if(!ownsScene(n))return null;const d=D.scenes.find(s=>s.name===n),points=d.links.filter(l=>!l[4]||M.has(l[4])).map(([to,label,x,y])=>[label,x,y,()=>{if(!D.scenes.some(s=>s.name===to)||ownsScene(to))api.go(to);}]);
  if(d.service){const b=window.SharedInteriorScenes?.find(s=>s.id===d.service),npc=b?.npc||'居民';points.push([npc,b?.npcX||29,b?.npcY||34,()=>{if(['武器店','防具店','道具店'].includes(d.service))return api.shopTalk(d.service,d.city,npc,'京口商旅來往，按當期貨物供應。');if(['客棧','編輯所'].includes(d.service))return api.service(d.service,d.city);say(npc,d.service==='驛站'?'京口城內驛站辦理日常行旅；今日赴寺沿主街上山，返程由城門回迎使亭。':d.service==='城主府一'?'地方日常公務在府中辦理；國太今日在甘露寺客堂相見。':'市井照常，赴寺賓客請勿妨礙行人。');}]);}
  augment(n,points);if(M.complete()&&!d.service)points.push(['看近況',43,69,()=>say('旁白','相見之禮已成，客堂與來時路仍可走訪，婚盟依迎使亭已記條款辦理。')]);return {image:d.image,points};
 }
 function finish(action){if(!action?.startsWith('ganlu-classic:'))return false;const d=M.next(),saved=JSON.parse(localStorage.getItem(M.city)||'{}'),full=a=>a?.action===action&&a.index===d?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(d?.lines);if(!d||action!=='ganlu-classic:'+d.id||!full(api.state.active)||!full(saved.active)||saved.scene!==api.state.scene||!M.advance(d.id,api.state.scene))throw Error('請在當前場所讀完這段交代。');api.end();api.render();if(M.complete())api.notice('已從甘露寺平安回亭，接著與孫夫人及使者逐條議盟。');return true;}
 function install(c){api=c;if(window.ClassicStoryArt){ClassicStoryArt.install(c.state);ClassicStoryArt.register('ganlu-classic',a=>{if(!a?.action?.startsWith('ganlu-classic:'))return null;const d=D.steps.find(s=>'ganlu-classic:'+s.id===a.action);return d?.art?{image:d.art,title:D.title}:null;});}for(const owner of ['JiangkouAllianceUI','XuzhouReliefUI']){const o=window[owner];if(!o||o.ganluWrapped)continue;const old=o.scene;o.scene=n=>{const s=old(n);if(s)augment(n,s.points);return s;};o.ganluWrapped=true;}}
 return {install,ownsScene,scene,augment,finish};
})();
