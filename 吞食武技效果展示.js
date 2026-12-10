'use strict';
(()=>{
 const $=id=>document.getElementById(id),catalog=SwallowMartialCatalog,frame=$('preview');let template='',generation=0,materialCache=null,previewState=null;
 const option=(v,t)=>Object.assign(document.createElement('option'),{value:v,textContent:t});
 function sizePreview(){const [w,h]=$('phoneSize').value.split('x').map(Number),shell=$('previewShell'),scale=Math.min(1,shell.parentElement.clientWidth/w);frame.style.width=w+'px';frame.style.height=h+'px';frame.style.transform='scale('+scale+')';shell.style.width=w*scale+'px';shell.style.height=h*scale+'px';}
 const current=()=>catalog[$('officer').value]?.[Number($('skill').value)];
 function seed(config){
  const store=()=>{const m=new Map();return {getItem:k=>m.get(String(k))??null,setItem:(k,v)=>m.set(String(k),String(v)),removeItem:k=>m.delete(String(k)),clear:()=>m.clear(),key:i=>[...m.keys()][i]??null,get length(){return m.size;}};};
  Object.defineProperty(window,'localStorage',{value:store()});Object.defineProperty(window,'sessionStorage',{value:store()});window.GameAudioShell=true;window.previewConfig=config;localStorage.setItem('sgk-swallow-battle-speed',String(config.speed));
 }
 function setup(){
  window.SwallowGrowth=null;window.SwallowCampaign=null;
  const g=FiveVFiveGame,c=previewConfig;g.formations.previewT={...g.formations.free,name:'展示陣位',rows:[0,1,2,0,0],columns:[3,3,3,4,2]};let s=g.read();s.scene='徐州';localStorage.setItem(g.key,JSON.stringify(s));g.sweep();s=g.read();
  const unit=(name)=>({name,hp:1600,max:5000,attack:220,magicAttack:220,support:220,def:80,mdef:80,speed:50,rate:1,level:50,rage:100,quality:'紫'});
  s.party=[c.name,'關羽','張飛','趙雲','黃忠'].map(unit);s.support={};s.sp=20;s.spMax=100;s.formation='free';s.formationCells=c.layout==='adjacent'?[5,6,7,8,9]:c.layout==='column'?[2,7,12,6,8]:[2,6,8,10,14];
  Object.assign(s.battle,{enemies:['張角','張梁','張寶','黃巾賊','黃巾賊'].map(unit),formation:'free',formationCells:s.formationCells,formationOrder:[0,1,2,3,4],enemyFormation:'previewT',enemyFormationActive:c.name==='馬超'&&c.id===1,armyInitialized:true,orders:{},planners:[0],planAt:0,turn:0,phase:'planning',mode:'manual',outcome:null,log:[],martial:undefined});
  SwallowMartial.ensure(s);for(const u of s.party){const st=SwallowMartial.state(s,u);if(u.name==='關羽'){st.effects.attackUp={power:.15,starts:1,until:2};st.effects.haste={power:.15,starts:1,until:1};st.effects.guard={power:.1,starts:1,until:2};}if(u.name==='趙雲'&&u!==s.party[0]){st.effects.silence={power:1,starts:1,until:2};s.battle.statuses??={};s.battle.statuses.bind??={};s.battle.statuses.bind['ally:'+s.party.indexOf(u)]=1;}}
  const statusList=SwallowMartial.statusList;SwallowMartial.statusList=(s,u)=>statusList(s,u).map(x=>u.name==='趙雲'&&x.short==='束縛'?{...x,short:'麻痺',text:'麻痺：本回合無法行動；剩餘1回合'}:x);
  if(SwallowMartialCatalog[c.name]?.[c.id]?.type.startsWith('cleanse')){const st=SwallowMartial.state(s,s.party[0]);st.effects.slow={power:.2,starts:1,until:2};st.dots.previewPoison={amount:10,until:2};}
  localStorage.setItem(g.key,JSON.stringify(s));
  // Keep the single-action pressure result visible; real battles restore formations at round end.
  if(c.name==='馬超'&&c.id===1){const roundEnd=SwallowMartial.roundEnd;SwallowMartial.roundEnd=s=>{delete s.battle.martial.suppressed;roundEnd(s);};}
  // The guide deliberately shows all five outcomes once; production still rolls 70% independently.
  if(c.name==='諸葛亮'&&c.id===1){const cast=SwallowMartial.cast;SwallowMartial.cast=(...args)=>{const random=Math.random,rolls=[0,.1,0,.3,0,.5,0,.7,0,.9];Math.random=()=>rolls.length?rolls.shift():random();try{return cast(...args);}finally{Math.random=random;}};const roundEnd=SwallowMartial.roundEnd;SwallowMartial.roundEnd=s=>{for(const v of s.battle.enemies){const st=SwallowMartial.state(s,v);for(const id of ['attackDown','defenseDown'])if(st.effects[id]?.until===s.battle.round)st.effects[id].until++;}roundEnd(s);};}
  const execute=g.executeRound;g.executeRound=()=>{execute();const v=g.read();v.battle.queue=v.battle.queue.filter(x=>x.side==='ally'&&x.index===0);v.battle.cursor=0;localStorage.setItem(g.key,JSON.stringify(v));};
 }
 async function load(play=false){
  const token=++generation,d=current();$('play').disabled=true;$('status').textContent='準備展示…';
  if(!template)return;
  const speed=Number(frame.contentWindow?.localStorage?.getItem('sgk-swallow-battle-speed'))||1;const config={speed,layout:$('layout').value,name:$('officer').value,id:Number($('skill').value),target:Number($('target').value)};
  const key=JSON.stringify({...config,speed:0}),currentWindow=frame.contentWindow;
  const run=(w,g)=>{if(innerWidth<=760)frame.scrollIntoView({block:'center',behavior:'instant'});g.act('martial',config.id,config.target);const button=w.document.getElementById('executeRound');button.disabled=false;button.click();$('status').textContent='播放「'+d.name+'」；可重播或切換武技。';};
  if(previewState?.key===key&&currentWindow.SwallowBattlePreview){currentWindow.localStorage.setItem(currentWindow.FiveVFiveGame.key,previewState.save);currentWindow.SwallowBattlePreview.reset();$('play').disabled=d.mode==='被動';$('status').textContent='已就緒，可施放或重播。';if(play)run(currentWindow,currentWindow.FiveVFiveGame);return;}
  previewState=null;
  const base=new URL('swallow/',document.baseURI).href;
  let html=template.replace(/<script\b[^>]*src="(?:背景音樂|更新)\.js"[^>]*><\/script>/g,'').replace(/window.SWALLOW_CAMPAIGN=[^;]+;/,'window.SWALLOW_CAMPAIGN=true;');
  const css='';
  html=html.replace('<head>','<head><base href="'+base+'">'+css+'<script>('+seed.toString()+')('+JSON.stringify(config)+');<\/script>');
  html=html.replace('<script src="ui.js">','<script>('+setup.toString()+')();<\/script><script src="ui.js">');
  frame.onload=async()=>{if(token!==generation)return;try{const w=frame.contentWindow,g=w.FiveVFiveGame;if(!g)throw Error('戰鬥程式未載入');await w.SwallowWeaponMaterial.prepare();await w.SwallowMartialMaterial.prepare(materialCache);const raster=w.SwallowMartialVfx.raster({visual:d,presentation:{name:d.name}});if(raster)await w.SwallowStrategyEffect.prepare(raster);if(token!==generation)return;materialCache??=w.SwallowMartialMaterial.snapshot();previewState={key,save:w.localStorage.getItem(g.key)};$('play').disabled=d.mode==='被動';$('status').textContent=d.mode==='被動'?'被動技能沒有獨立施放特效。':'已就緒，可施放或重播。';if(play)run(w,g);}catch(e){$('status').textContent='無法播放：'+e.message;}};
  frame.srcdoc=html;
 }
 function selectSkill(){const d=current();$('description').textContent=d.name+' · '+(d.mode==='被動'?'被動':'怒氣 '+d.cost)+'\n'+d.text+(d.identity?'\n演出特色：'+d.identity.description:'')+($('officer').value==='諸葛亮'&&Number($('skill').value)===1?'\n展示預設五種妨害各一名；實戰仍各自判定70%成功率與隨機效果。':'');$('target').replaceChildren();const ally=/我方|自身|友軍/.test(d.target);(ally?[$('officer').value,'關羽','張飛','趙雲','黃忠']:['張角','張梁','張寶','黃巾賊','黃巾賊']).forEach((n,i)=>$('target').append(option(i,n+'（'+(i+1)+'）')));$('target').disabled=d.target==='自身';load();}
 function selectOfficer(){ $('skill').replaceChildren();catalog[$('officer').value].forEach((s,i)=>$('skill').append(option(i,s.name+(s.mode==='被動'?'（被動）':''))));selectSkill();}
 function filter(){const old=$('officer').value,q=$('search').value.trim();$('officer').replaceChildren();Object.keys(catalog).filter(n=>n.includes(q)).forEach(n=>$('officer').append(option(n,n)));if(!$('officer').options.length){$('play').disabled=true;$('status').textContent='沒有符合的武將';return;}if(catalog[old]&&old.includes(q))$('officer').value=old;selectOfficer();}
 $('phoneSize').onchange=sizePreview;$('layout').onchange=()=>load();window.addEventListener('resize',sizePreview);sizePreview();
 $('search').oninput=filter;$('officer').onchange=selectOfficer;$('skill').onchange=selectSkill;$('target').onchange=()=>load();$('play').onclick=()=>load(true);$('stop').onclick=()=>load();
 fetch(new URL('swallow/battle.html',document.baseURI),{cache:'no-store'}).then(r=>{if(!r.ok)throw Error('戰鬥頁載入失敗');return r.text();}).then(s=>{template=s;filter();}).catch(e=>{$('status').textContent=e.message;});
})();
