'use strict';
(()=>{
 const $=id=>document.getElementById(id),search=$('search'),faction=$('faction'),status=$('status'),mode=$('mode'),quality=$('quality'),list=$('list');
 const element=(tag,text,cls)=>{const e=document.createElement(tag);if(text)e.textContent=text;if(cls)e.className=cls;return e;};
 function renderPlayerStyles(){const host=$('playerStyleSkills');if(!host)return;for(const [style,skills]of Object.entries(window.SwallowPlayerSkillGuide||{})){const d=document.createElement('article'),h=document.createElement('h3');h.textContent=style+'型';d.append(h);for(const skill of skills){const p=document.createElement('p'),n=document.createElement('strong');n.textContent=skill.name+'（'+(skill.cost?'怒氣 '+skill.cost:'被動')+'）';p.append(n,document.createTextNode('：'+skill.text));d.append(p);const identity=window.SwallowMartialIdentity?.resolve({hero:'玩家',name:skill.name,type:skill.type,mode:skill.mode,scope:skill.balance?.scope,attack:!!skill.balance?.attack?.length});if(identity)d.append(element('p','演出特色：'+identity.description,'visualIdentity'));}host.append(d);}}
 renderPlayerStyles();
 function render(){
  list.replaceChildren();const q=search.value.trim();let count=0,skills=0;
  for(const p of SwallowSkillGuide.entries){
   if(faction.value&&p.faction!==faction.value)continue;
   if(quality.value&&p.quality!==quality.value)continue;
   const selected=p.skills.filter(s=>(!status.value||s.status===status.value)&&(!mode.value||s.mode===mode.value)&&(!q||[p.name,...p.aliases,p.role,s.name,s.text,s.source.text].join(' ').includes(q)));
   if(!selected.length)continue;count++;skills+=selected.length;
   const card=element('details','','officer');card.open=!!q||['劉備','關羽','張飛'].includes(p.name);
   card.append(element('summary',p.name+' · '+p.faction+' · '+p.quality),element('p',p.role+'｜兩招解鎖沿用走防原規則'));
   for(const s of selected){
    const a=element('article','','skill'),meta=element('div','','meta');
    for(const t of [s.status,s.mode,s.mode==='被動'?'不耗怒氣':'怒氣 '+s.cost,'已實裝'])meta.append(element('span',t,'badge'+(t==='已確認方向'?' confirmed':'')));
    const original=element('details','','source');original.append(element('summary','對照走防原效果（秒數僅屬走防）'),element('p',(s.source.cooldownSeconds?'原冷卻 '+s.source.cooldownSeconds+' 秒。':'原被動。')+s.source.text));
    a.append(element('h3','技能'+s.slot+'：'+s.name),meta,element('p','對象：'+s.target+'｜效果時間：'+s.duration),element('p',s.text),element('small',s.notes.filter(n=>!/尚未|提案/.test(n)).join(' ')),original);const live=window.SwallowMartialCatalog?.[p.name]?.[s.slot-1];if(live?.identity)a.append(element('p','演出特色：'+live.identity.description,'visualIdentity'));card.append(a);
   }
   list.append(card);
  }
  $('count').textContent='顯示 '+count+' / '+SwallowSkillGuide.entries.length+' 名武將，'+skills+' 招。不含上方單列的自創武將十招。';
 }
 for(const e of [search,faction,status,mode,quality])e.addEventListener(e===search?'input':'change',render);render();
})();
