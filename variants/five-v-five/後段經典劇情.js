'use strict';
window.LateClassic=(()=>{
 const D=LateClassicData,key='sgk-swallow-interface-preview-v1',city='sgk-swallow-xuzhou-story-v1';
 const read=()=>JSON.parse(localStorage.getItem(key)||'{}'),progress=id=>read().storyEvents?.lateClassics?.[id]||{},required=id=>progress(id).required===true;
 const index=id=>D.index(id,progress(id)),has=(id,step)=>progress(id).receipts?.slice(0,index(id)).includes(step)===true;
 const native=id=>read().storyEvents?.[id]||{},model=id=>window[D.get(id)?.model];
 const member=(id,n)=>required(id)&&!!D.get(id)?.scenes.some(s=>s.name===n);
 const at=(id,expected,actual)=>expected===D.get(id)?.front&&required(id)?member(id,actual):expected===actual;
 function requireIn(s,id){if(!D.get(id))return;s.storyEvents??={};s.storyEvents.lateClassics??={};s.storyEvents.lateClassics[id]??={required:true,receipts:[]};}
 function done(id,k){const p=native(id);if(k.startsWith('extra:'))return has(id,k.slice(6));if(k==='won')return !!p.wonRun&&p.last?.runId===p.wonRun&&p.last.outcome==='victory';if(k.startsWith('recover:'))return !!p.wonRun&&p.recovered?.[k.slice(8)]===p.wonRun;if(['ferry','passage','ledgers'].includes(k))return !!p.proofs?.[k];return !!p[k];}
 const available=id=>required(id)&&!!window[D.get(id)?.ui]?.ownsScene(D.get(id).front);
 const next=id=>D.get(id)?.steps[index(id)],ready=id=>available(id)&&!!next(id)&&next(id).after.every(k=>done(id,k));
 function allow(id,flag,scene){if(!required(id))return true;const e=D.get(id),s=e?.native.find(s=>s.flag===flag);return !!e&&!!s&&s.scene===scene&&e.steps.filter(st=>st.gate===flag).every(st=>has(id,st.id));}
 const nativeSlot=(id,label)=>{const rows=D.get(id).native.filter(s=>s.labels.includes(label));return rows.find(s=>!done(id,s.flag))||rows.at(-1);};
 function advance(id,step,scene){const st=next(id),c=JSON.parse(localStorage.getItem(city)||'{}');if(!ready(id)||st.id!==step||st.scene!==scene||c.scene!==scene)return false;const s=read(),p=s.storyEvents.lateClassics[id];p.receipts=p.receipts.slice(0,index(id));p.receipts.push(step);localStorage.setItem(key,JSON.stringify(s));return true;}
 return {key,city,read,progress,native,model,required,requireIn,member,at,index,has,done,available,next,ready,allow,nativeSlot,advance};
})();
window.LateClassicUI=(()=>{
 const D=LateClassicData,M=LateClassic;let api;
 const owner=n=>D.episodes.find(e=>M.member(e.id,n)&&M.available(e.id)),ownsScene=n=>!!owner(n);
 function scene(n){const e=owner(n);if(!e)return null;const d=e.scenes.find(s=>s.name===n),old=window[e.ui].scene(e.front);if(!old)return null;
  const points=d.links.filter(l=>!l[4]||M.done(e.id,l[4])).map(([to,label,x,y,condition])=>[label,x,y,()=>{if(api.state.scene===n&&(!condition||M.done(e.id,condition)))api.go(to);}]);
  for(const p of old.points.slice(1)){const slot=M.nativeSlot(e.id,p[0]);if(slot){if(slot.scene===n&&M.allow(e.id,slot.flag,n))points.push([p[0],...slot.at,p[3]]);}else if(n===e.front)points.push(p);}
  const st=M.next(e.id);if(M.ready(e.id)&&st.scene===n)points.push([st.label,...st.at,()=>{if(api.state.scene===n&&M.ready(e.id))api.talk(st.lines,'late-classic:'+e.id+':'+st.id);}]);
  // A location hint is deliberately part of the scene, not an automatic teleport.
  if(st&&M.ready(e.id)&&st.scene!==n)points.push(['問行程',50,79,()=>api.talk([['軍士','這段還需到「'+st.scene+'」找「'+st.label+'」。沿場景字卡走過去，辦完可原路返回。']])]);
  return {image:d.image,points};
 }
 function finish(action){if(!action?.startsWith('late-classic:'))return false;const[,id,step]=action.split(':'),st=M.next(id),c=JSON.parse(localStorage.getItem(M.city)||'{}');const full=a=>a?.action===action&&a.index===st?.lines.length-1&&JSON.stringify(a.lines)===JSON.stringify(st?.lines);if(!st||st.id!==step||!full(api.state.active)||!full(c.active)||c.scene!==api.state.scene||!M.advance(id,step,c.scene))throw Error('請在當前場所讀完整段對話。');api.end();api.render();return true;}
 function install(c){api=c;window.ClassicStoryArt?.install(c.state);window.ClassicStoryArt?.register('late-classic',a=>{if(!a?.action?.startsWith('late-classic:'))return null;const[,id,k]=a.action.split(':'),e=D.get(id),st=e?.steps.find(s=>s.id===k);return st?.art?{image:st.art,title:e.title}:null;});}
 return {install,scene,finish,ownsScene};
})();
