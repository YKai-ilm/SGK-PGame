'use strict';
// 特殊歷史人物與武將使用青綠色，一般 NPC 使用土金色。
window.CharacterCardStyle={isHistorical(name){return ['韓忠','盧植','皇甫嵩','朱儁','華陀','黃石公','劉母','劉備','關羽','張飛','張世平','糜竺','陶謙','曹豹','糜太公','糜芳','糜貞','曹操','諸葛亮','司馬懿','姜維','呂布','紀靈','趙雲','張遼','周瑜','魯肅','黃蓋','孫權','張昭','闞澤','龐統'].includes(name);}};

// Presentation only: scene IDs, saved dialogues, routing keys and rewards stay unchanged.
window.SceneSign=(()=>{
 const aliases=[['長安・城署','長安・太守府'],['洛陽・城署','洛陽・太守府'],['洛陽・議事署','洛陽王宮大殿'],['議事署不代你宣告','大殿議事不代你宣告'],['渭水驛站・簿房','渭水驛站・室內'],['許都外驛驛舍','許都外驛・驛站'],['許都驛舍','許都外驛・驛站'],['渡務簿房','驛站'],['簿房','驛站'],['驛舍','驛站'],['編籍室','編輯所'],['武器鋪','武器店'],['武器舖','武器店'],['防具鋪','防具店'],['防具舖','防具店'],['道具鋪','道具店'],['道具舖','道具店']];
 function text(value){let result=String(value??'');for(const [old,name]of aliases)result=result.replaceAll(old,name);return result;}
 function isExit(value){return /^(?:返回|退回|離開|回(?!報|覆|復|春|合|答|頭))/.test(String(value));}
 function label(value){return isExit(value)?'離開':text(value).replace(/^入驛站$/,'驛站');}
 function layout(value,x,y){const chars=Array.from(value).reduce((n,c)=>n+(/[\x20-\x7e]/.test(c)?.6:1),0),width=Math.min(92,Math.max(chars>2?13.5:12,chars*3.05+3));return {left:Math.max(width/2+1,Math.min(99-width/2,Number(x))),top:Number(y),width};}
 function style(value,x,y){const p=layout(value,x,y);return `left:${p.left}%;top:${p.top}%;width:${p.width}%`;}
 function apply(button,value,x,y){const shown=label(value);button.dataset.sceneLabel=String(value);button.style.cssText+=';'+style(shown,x,y);button.setAttribute('aria-label',shown);const span=button.querySelector('span');(span||button).textContent=shown;return button;}
 return Object.freeze({text,label,isExit,layout,style,apply});
})();
if(typeof module==='object'&&module.exports)module.exports=window.SceneSign;
