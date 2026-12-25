'use strict';
(function(root,factory){const d=factory();if(typeof module==='object'&&module.exports)module.exports=d;else root.XinyeClassicData=d;})(typeof window==='object'?window:globalThis,()=>{
 const art=n=>'新野經典/'+n+'.webp',room=n=>'共用室內場景/'+n+'.webp';
 const road='新野鄉路',town='新野城內',hall=town+'・城主府一',xiang='襄陽內城・赴宴',banquet='襄陽・宴廳',creek='檀溪岸邊',slope='博望坡',watch='新野南門外・望城處';
 const episodes=[
  {id:'tanxi',title:'躍馬檀溪',stage:'10-1',entry:road,start:xiang,steps:[
   ['invite',road,'劉備',[52,60],[['劉備','劉荊州邀我到襄陽會見賓客。先循官道進城，再到府中赴宴；新野的百姓安置仍照原議辦。'],['趙雲','某隨主公前往，先問明城中道路。']]],
   ['arrival',xiang,'府吏',[53,45],[['府吏','宴席設在府內。街坊與各處店家照常營業，請由正門入廳。'],['劉備','車馬留在城中，莫擾街坊。']]],
   ['warning',banquet,'伊籍',[28,45],[['伊籍','將軍，蔡瑁已在城門布置人手，此宴不宜久留。趁更衣從西側離席，速往檀溪。'],['劉備','多謝伯機相告。我先避開追兵，免得在城內驚動百姓。']]],
   ['leap',creek,'劉備',[34,61],[['旁白','追騎趕到，檀溪水急。的盧踏入水中又奮力躍起，載劉備越過溪流。'],['劉備','得脫此險，當記伯機相救之情。先在西岸穩住馬匹，再循村路回新野。']],art('躍馬檀溪-黑影直版-v1')],
   ['return',road,'趙雲',[52,60],[['趙雲','某在城中尋不到主公，沿路趕回，幸見主公平安。'],['劉備','我蒙伊籍相告，又得的盧越溪，才避開追騎。此事已過，切勿再驚擾襄陽百姓。'],['徐庶','新野不能長久只靠兵少地狹支撐。隆中有一位先生，主公可親自前去求教。']]]
  ]},
  {id:'bowang',title:'火燒博望坡',stage:'10-3',entry:road,start:hall,steps:[
   ['orders',hall,'諸葛亮',[50,24],[['諸葛亮','夏侯惇領軍南來，必經博望窄道。請主公把將令交我調度，先把附近百姓移出谷道。'],['劉備','軍令交先生統一安排。誘敵與接應各守約定，不可自作進退。']]],
   ['signal',slope,'趙雲',[35,66],[['趙雲','我先迎住來軍，再依令退入窄道。伏軍等號令，不追散騎。'],['傳令軍士','道路兩側已清，百姓已離開伏擊範圍。後隊守住回新野的路。']]],
   ['fire',slope,'傳令軍士',[63,54],[['旁白','夏侯惇追兵深入，道旁伏火同起，前後軍馬在窄道中相擠。'],['傳令軍士','伏軍已應號！請率接應隊迎住衝出谷口的敵軍。']],art('博望伏火-黑影直版-v1')],
   ['victory',slope,'趙雲',[35,66],[['趙雲','衝出谷口的敵軍已被擊退。收隊先救傷者，莫再追入煙火。'],['傳令軍士','回新野的道路仍可通行，請回城主府向軍師報明戰況。']],null,'battle'],
   ['report',hall,'諸葛亮',[50,24],[['劉備','此番以少制眾，全賴先生調度。軍士與百姓都已回到安全處。'],['諸葛亮','一戰只能暫緩敵勢。新野城小，曹軍若大舉再來，還須先備百姓退路。']]]
  ]},
  {id:'xinyeFire',title:'新野火攻與撤民',stage:'10-3',entry:road,start:hall,steps:[
   ['plan',hall,'諸葛亮',[50,24],[['諸葛亮','曹仁等部將再來，新野不宜死守。先請百姓攜家出城，糧物隨車，待城中確已無人，再以空城誘敵。'],['劉備','先撤百姓，再談火攻。役所核對各戶，城門清點車隊；一處未查清，都不可發號。']]],
   ['homes',town+'・役所','書吏',[50,29],[['書吏','各街里已逐戶通知，老弱由鄰里照應，沒有把城中住戶算作軍糧或戰功。'],['劉備','按戶尋人，莫讓落單者留在屋內。']]],
   ['carts',town,'護民軍士',[53,66],[['護民軍士','糧車與民車已分隊由南路出城，最後一隊正往城外會合。'],['劉備','城門清點妥當。留守軍士也隨我撤到南門外，從安全處望城。']]],
   ['ignite',watch,'諸葛亮',[34,67],[['旁白','曹軍入了空城，伏火隨號而起。烈焰映亮城樓，伏軍從城外阻住敵人的追勢。'],['諸葛亮','民車已先行，接應軍士也已撤離。前方南道還有敵軍試探，須護住百姓繼續南走。']],art('新野火起-黑影直版-v1')],
   ['south',road,'劉備',[52,60],[['劉備','新野已不能久留。由鄉路往南道，擊退試探敵軍後再護送百姓撤出。'],['諸葛亮','到南道問清北岔與南路，再部署接應。這回只保退路，不回城追擊。']]]
  ]}
 ].map(e=>({...e,steps:e.steps.map(([id,scene,label,at,lines,art,requires])=>({id,scene,label,at,lines,art,requires}))}));
 const xiangServices=['役所','客棧','驛站','武器店','防具店','道具店','編輯所','民居'];
 const scenes=[
  {name:xiang,image:'續篇場景/xiangyang-city.webp',group:'襄陽',episode:'tanxi',links:[[banquet,'宴廳',38,17],[creek,'檀溪',17,86,'warning'],[road,'離開',50,94]]},
  {name:banquet,image:room('城主府大堂一-v2-側通道'),group:'襄陽',episode:'tanxi',links:[[xiang,'離開',50,91]]},
  {name:creek,image:art('檀溪岸邊-v1'),group:'檀溪',episode:'tanxi',requires:'warning',links:[[xiang,'回襄陽',24,24],[road,'離開',50,94]]},
  {name:slope,image:art('博望坡-v1'),group:'博望坡',episode:'bowang',requires:'orders',links:[[road,'離開',50,94]]},
  {name:watch,image:'新野南道-v1.webp',group:'新野',episode:'xinyeFire',requires:'carts',links:[[road,'離開',35,91]]}
 ];
 const at=[[67,30],[23,72],[78,62],[20,20],[76,85],[18,43],[67,30],[51,54]];
 xiangServices.forEach((id,i)=>{const name=xiang+'・'+id;scenes[0].links.push([name,id,...at[i]]);scenes.push({name,episode:'tanxi',group:'襄陽',service:id,city:'xinye',image:id==='民居'?'許昌市坊民居-v1.webp':room(id+'-v1'),links:[[xiang,'離開',50,91]]});});
 // 編輯所設於役所內，避免與同一門口重疊。
 scenes[0].links=scenes[0].links.filter(l=>l[0]!==xiang+'・編輯所');scenes.find(s=>s.name===xiang+'・役所').links.push([xiang+'・編輯所','編輯所',72,61]);
 const index=(e,p)=>{let n=0;while(n<e.steps.length&&p?.receipts?.[n]===e.steps[n].id)n++;return n;};
 return {episodes,scenes,index,road,town,hall,xiang,banquet,creek,slope,watch,assets:['檀溪岸邊-v1','躍馬檀溪-黑影直版-v1','博望坡-v1','博望伏火-黑影直版-v1','新野火起-黑影直版-v1']};
});
