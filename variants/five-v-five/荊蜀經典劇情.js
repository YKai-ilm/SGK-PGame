'use strict';
window.JingShuClassic=(()=>{
 const D=JingShuClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),progress=id=>read().storyEvents?.jingShuClassics?.[id]||{},index=id=>D.index(id,progress(id)),has=(id,step)=>progress(id).receipts?.slice(0,index(id)).includes(step)===true,complete=id=>!!D.get(id)&&index(id)===D.get(id).steps.length,ready=id=>!progress(id).required||complete(id);
 function available(id){const s=read(),e=s.storyEvents||{};if(window.SWALLOW_CAMPAIGN!==true||(s.storyFaction||s.faction||'蜀')!=='蜀')return false;if(id==='jiejiang')return e.fuchengGarrison?.phase==='accepted'&&(!e.jiamengRelief?.arrived||index(id)>0);if(id==='nightduel')return e.machaoLetter?.arrived===true&&(!e.machaoLetter.briefed||index(id)>0);return false;}
 function requireIn(s,id){s.storyEvents??={};s.storyEvents.jingShuClassics??={};s.storyEvents.jingShuClassics[id]??={required:true,receipts:[]};}
 function advance(id,step,scene){const d=D.get(id)?.steps[index(id)],saved=JSON.parse(localStorage.getItem(city)||'{}');if(!available(id)||d?.id!==step||d.scene!==scene||saved.scene!==scene)return false;const s=read();s.storyEvents??={};s.storyEvents.jingShuClassics??={};const p=s.storyEvents.jingShuClassics[id]??={receipts:[]};p.receipts??=[];p.receipts=p.receipts.slice(0,index(id));p.receipts.push(step);localStorage.setItem(key,JSON.stringify(s));return true;}
 return {key,city,read,progress,index,has,complete,ready,available,requireIn,advance};
})();
window.JingShuClassicUI=(()=>{
 const D=JingShuClassicData,M=JingShuClassic;let api;
 function owner(n){if(['葭萌關關內','葭萌關守備署'].includes(n)&&JSON.parse(localStorage.getItem(M.city)||'{}').jingShuPassContext!=='nightduel')return null;return D.episodes.find(e=>e.scenes.some(s=>s.name===n)&&M.available(e.id)&&e.scenes.some(s=>s.name===n&&M.has(e.id,s.requires)));}
 const ownsScene=n=>!!owner(n);
 function augment(n,points){if(points.jingShuAugmented)return;points.jingShuAugmented=true;for(const e of D.episodes){if(!M.available(e.id))continue;
   if(e.id==='nightduel'&&n===e.origin&&!M.ready(e.id))for(let i=points.length-1;i>=0;i--)if(['守卒','馬超','請署名','使者'].includes(points[i][0]))points.splice(i,1);
   if(n===e.origin&&M.has(e.id,e.requires))points.push([e.entry,...e.entryAt,()=>api.menu(e.title,e.perspective||'沿關外陣地到關內議事，可循原路返回。',[['前往',()=>{if(M.has(e.id,e.requires)){if(e.id==='nightduel'){api.state.jingShuPassContext='nightduel';api.save?.();}api.go(e.entryScene);}}],['暫緩',()=>{}]])]);
   const st=e.steps[M.index(e.id)];if(st?.scene===n){const i=points.findIndex(p=>p[0]===st.label);if(i>=0)points.splice(i,1);points.push([st.label,...st.at,()=>{if(api.state.scene===n&&M.index(e.id)===e.steps.indexOf(st))api.talk(st.lines,'jing-shu:'+e.id+':'+st.id);}]);}
  }}
 function scene(n){if(n==='葭萌關道'&&api.state.jingShuPassContext){delete api.state.jingShuPassContext;api.save?.();}const e=owner(n);if(!e)return null;const d=e.scenes.find(s=>s.name===n),points=d.links.filter(l=>!l[4]||M.has(e.id,l[4])).filter(l=>l[0]===e.origin||ownsScene(l[0])).map(([to,label,x,y])=>[label,x,y,()=>api.go(to)]);for(const[label,x,y,line]of d.inspect||[])points.push([label,x,y,()=>api.talk([['旁白',line]])]);augment(n,points);if(M.complete(e.id))points.push(['看近況',46,74,()=>api.talk([['旁白',e.id==='jiejiang'?'孩子已回岸安置，來報已送到涪城；這一段不重辦。':'北口已另談軍籍，夜戰沒有改寫勝負，也不重發獎勵。']])]);return {image:d.image,points};}
 function finish(action){if(!action?.startsWith('jing-shu:'))return false;const[,id,st]=action.split(':'),e=D.get(id),d=e?.steps[M.index(id)],saved=JSON.parse(localStorage.getItem(M.city)||'{}');const full=a=>a?.action===action&&a.index===d?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(d?.lines);if(!d||d.id!==st||!full(api.state.active)||!full(saved.active)||saved.scene!==api.state.scene||!M.advance(id,st,api.state.scene))throw Error('請在當前場所讀完這段交代。');api.end();api.render();if(M.complete(id))api.notice(e.title+'經過已確認，可以接續原行程。');return true;}
 function install(c){api=c;window.ClassicStoryArt?.install(c.state);window.ClassicStoryArt?.register('jing-shu',a=>{if(!a?.action?.startsWith('jing-shu:'))return null;const[,id,st]=a.action.split(':'),e=D.get(id),d=e?.steps.find(s=>s.id===st);return d?.art?{image:d.art,title:e.title}:null;});for(const name of ['FuchengGarrisonUI','MachaoLetterUI','XuzhouReliefUI']){const o=window[name];if(!o||o.jingShuWrapped)continue;const old=o.scene;o.scene=n=>{const s=old(n);if(s)augment(n,s.points);return s;};o.jingShuWrapped=true;}}
 return {install,scene,ownsScene,augment,finish};
})();
