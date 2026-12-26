'use strict';
window.HanzhongClassic=(()=>{
 const D=HanzhongClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),progress=id=>read().storyEvents?.hanzhongClassics?.[id]||{},index=id=>D.index(id,progress(id)),required=id=>progress(id).required===true;
 const model=id=>window[D.get(id)?.model],available=id=>!!D.get(id)&&required(id)&&model(id)?.eligible()&&model(id).progress().arrived===true;
 const next=id=>D.get(id)?.steps[index(id)],complete=id=>!!D.get(id)&&index(id)===D.get(id).steps.length;
 function requireIn(s,id){s.storyEvents??={};s.storyEvents.hanzhongClassics??={};s.storyEvents.hanzhongClassics[id]??={required:true,receipts:[]};}
 function canAdvance(id,step,scene){const e=D.get(id),st=next(id);return !!e&&available(id)&&st?.id===step&&st.scene===scene&&(index(id)<e.battleAfter||model(id).won());}
 function allowsFlag(id,flag,scene){return !required(id)||next(id)?.flag===flag&&canAdvance(id,next(id).id,scene);}
 function recordFlagIn(s,id,flag){if(!required(id))return;const st=next(id);if(st?.flag!==flag)return;const p=s.storyEvents.hanzhongClassics[id];p.receipts=p.receipts.slice(0,index(id));p.receipts.push(st.id);}
 function battleReady(id,scene){const e=D.get(id);return !required(id)||available(id)&&index(id)===e.battleAfter&&scene===e.battleScene;}
 function advance(id,step,scene){const saved=JSON.parse(localStorage.getItem(city)||'{}');if(saved.scene!==scene||!canAdvance(id,step,scene))return false;const st=next(id);if(st.flag)return model(id).advance(st.flag);const s=read(),p=s.storyEvents.hanzhongClassics[id];p.receipts=p.receipts.slice(0,index(id));p.receipts.push(st.id);localStorage.setItem(key,JSON.stringify(s));return true;}
 return {key,city,read,progress,index,required,model,available,next,complete,requireIn,canAdvance,allowsFlag,recordFlagIn,battleReady,advance};
})();
window.HanzhongClassicUI=(()=>{
 const D=HanzhongClassicData,M=HanzhongClassic;let api;
 const owner=n=>D.episodes.find(e=>e.scenes.some(s=>s.name===n)&&M.available(e.id)),ownsScene=n=>!!owner(n);
 function scene(n){const e=owner(n);if(!e)return null;const d=e.scenes.find(s=>s.name===n),points=d.links.map(([to,label,x,y])=>[label,x,y,()=>api.go(to)]),st=M.next(e.id),m=M.model(e.id);
  for(const[label,x,y,line]of d.inspect||[])points.push([label,x,y,()=>api.talk([['旁白',line]])]);
  if(st&&M.canAdvance(e.id,st.id,n))points.push([st.label,...st.at,()=>{if(api.state.scene===n&&M.canAdvance(e.id,st.id,n))api.talk(st.lines,'hanzhong:'+e.id+':'+st.id);}]);
  if(M.battleReady(e.id,n)&&!m.won())points.push(['迎敵',...e.battleAt,()=>window[e.ui].challenge()]);
  if(n===e.origin){const onward=e.id==='dingjun'?window.HanshuiCampUI?.departurePoint():window.XiangfanLettersUI?.departurePoint();if(onward)points.push(onward);}
  if(M.complete(e.id))points.push(['看近況',50,72,()=>api.talk([['旁白',e.id==='dingjun'?'兩路戰報已核，車隊已交代。沿山麓往漢水，不重領戰果。':'漢水軍報與荊州來信均已留案。出帳回營地，可接續襄樊行程。']])]);
  return {image:d.image,points};
 }
 function finish(action){if(!action?.startsWith('hanzhong:'))return false;const[,id,step]=action.split(':'),st=M.next(id),saved=JSON.parse(localStorage.getItem(M.city)||'{}');const full=a=>a?.action===action&&a.index===st?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(st?.lines);if(!st||st.id!==step||!full(api.state.active)||!full(saved.active)||saved.scene!==api.state.scene||!M.advance(id,step,api.state.scene))throw Error('請在當前場所讀完這段交代。');api.end();api.render();return true;}
 function install(c){api=c;window.ClassicStoryArt?.install(c.state);window.ClassicStoryArt?.register('hanzhong',a=>{if(!a?.action?.startsWith('hanzhong:'))return null;const[,id,step]=a.action.split(':'),e=D.get(id),st=e?.steps.find(s=>s.id===step);return st?.art?{image:st.art,title:e.title}:null;});}
 return {install,scene,ownsScene,finish};
})();
