(function(root,factory){const d=factory();if(typeof module==='object')module.exports=d;else root.GanluClassicData=d;})(typeof window==='object'?window:globalThis,()=>{
 const pavilion='江口迎使亭',town='京口城內',temple='甘露寺前庭',hall='甘露寺客堂',art=n=>'甘露經典/'+n+'.webp';
 const steps=[
  ['invite',pavilion,'魯肅',[72,61],[['魯肅','吳國太請皇叔到京口甘露寺相見。寺中相看之後，婚盟仍由當事人另議，不以城池作聘。'],['劉備','我親自赴見。子龍隨行護衛，莫驚擾市井百姓。']]],
  ['arrival',town,'趙雲',[49,54],[['趙雲','京口已到。沿主街上山就是甘露寺，城中客棧與店家照常接待行旅。'],['劉備','先安置隨從，再按禮赴寺。返程仍循原路回迎使亭。']]],
  ['introduction',temple,'喬國老',[41,53],[['喬國老','國太在客堂候見，老夫先替皇叔引見。今日是當面相看，不可暗伏刀兵。'],['趙雲','我守在庭中，請主公入堂。']]],
  ['meeting',hall,'吳國太',[50,22],[['吳國太','既邀皇叔來此，便應以禮相待。聽聞有人欲藉婚事設計，老身決不容許。'],['劉備','備遠道赴見，只願兩家坦誠相待，不讓兵禍連累兩岸。'],['吳國太','我見皇叔氣度不凡。婚事還須聽我女兒自己的意思，旁人不得替她決定。']],art('甘露寺相親-黑影直版-v1')],
  ['consent',hall,'孫夫人',[69,48],[['孫夫人','家母既已見過，我也把話說明：我不是換城的籌碼，也不願兩家藉此相脅。'],['劉備','備願與夫人親議條款，不以婚盟代替城印與民籍。'],['孫夫人','我願接著談。先回迎使亭會同使者，把約定逐條寫清。']]],
  ['escort',temple,'趙雲',[62,64],[['趙雲','客堂已談妥，隨從也已齊。可沿京口主街回城門，再回迎使亭。'],['劉備','相見之禮已盡，盟約尚未封。回去仍要聽夫人親自答覆。']]],
  ['return',pavilion,'魯肅',[72,61],[['魯肅','京口之行已平安返回。國太的相看與婚盟的條款分開記，並不算已封信。'],['劉備','請夫人與使者同議。各自親口應允後，再辦盟信與另冊。']]]
 ].map(([id,scene,label,at,lines,art])=>({id,scene,label,at,lines,art}));
 const rooms=[['城主府一','京口太守府',22,14],['役所','京口役所',79,38],['客棧','京口客棧',23,31],['驛站','京口驛站',73,55],['武器店','京口武器店',78,23],['防具店','京口防具店',24,63],['道具店','京口道具店',17,47],['民居','京口民居',50,21]];
 const scenes=[{name:town,image:art('京口城內-v1'),group:'京口',links:[[pavilion,'離開',50,93],[temple,'甘露寺',56,8,'arrival'],...rooms.map(([id,name,x,y])=>[name,id==='城主府一'?'太守府':id,x,y])]},
 {name:temple,image:art('甘露寺前庭-v1'),group:'甘露寺',requires:'arrival',links:[[town,'離開',50,91],[hall,'客堂',85,40,'introduction']]},
 {name:hall,image:'共用室內場景/城主府大堂二-v2-側通道.webp',group:'甘露寺',requires:'introduction',links:[[temple,'離開',50,91]]}];
 for(const[id,name]of rooms)scenes.push({name,group:'京口',service:id,city:'guiyang',image:id==='民居'?'許昌市坊民居-v1.webp':id==='城主府一'?'共用室內場景/城主府大堂一-v2-側通道.webp':'共用室內場景/'+id+'-v1.webp',links:[[town,'離開',50,91]]});
 scenes.find(s=>s.name==='京口役所').links.push(['京口編輯所','編輯所',72,61]);scenes.push({name:'京口編輯所',group:'京口',service:'編輯所',city:'guiyang',image:'共用室內場景/編輯所-v1.webp',links:[['京口役所','離開',50,91]]});
 const index=p=>{let n=0;while(n<steps.length&&p?.receipts?.[n]===steps[n].id)n++;return n;};
 return {pavilion,town,temple,hall,steps,scenes,index,title:'甘露寺相親',stage:'13-5',assets:['京口城內-v1','甘露寺前庭-v1','甘露寺相親-黑影直版-v1']};
});
