'use strict';
(function(root,factory){const value=factory();if(typeof module==='object'&&module.exports)module.exports=value;else root.HulaoClassicData=value;})(typeof window==='object'?window:globalThis,()=>{
 const art='虎牢經典/';
 const trio=[
  {id:'zhang',label:'張飛',x:38,y:59,art:art+'虎牢張飛迎戰-黑影直版-v1.webp',lines:[['張飛','三姓家奴休走！燕人張飛在此！'],['旁白','張飛挺丈八蛇矛，縱馬迎住呂布。兩匹馬在關前盤旋，矛戟相交，兩軍鼓聲齊起。'],['劉備','翼德已迎住他。後隊守住山道，不得亂了接應陣地。']]},
  {id:'guan',label:'關羽',x:28,y:49,lines:[['關羽','三弟，我來助你！'],['旁白','關羽舞青龍偃月刀加入戰圈。刀、矛分從兩側進逼，呂布揮畫戟接住，仍無退意。'],['劉備','雲長與翼德都在陣中，備亦上前！']]},
  {id:'liu',label:'劉備',x:52,y:69,art:art+'虎牢三英合戰-黑影直版-v1.webp',lines:[['旁白','劉備掣雙股劍縱馬而入。三兄弟圍住呂布輪番進擊，關前塵土四起。'],['呂布','一齊來又有何懼！'],['斥候','關前騎隊亦已壓來！接應軍準備迎敵，守住本陣與回營山道。']]}
 ];
 const reserve=[{id:'hold',label:'接應軍士',x:38,y:59,lines:[['接應軍士','後隊已在山道口列好陣勢，兩側旗手互相照應。'],['劉備','依眼前兵力接戰，護住後隊，不可冒進。']]}];
 const steps=p=>['關羽','張飛'].every(n=>p?.duelCast?.includes(n))?trio:reserve;
 const required=p=>p?.duelVersion===1;
 const index=p=>{const r=p?.duelReceipts,s=steps(p);let i=0;if(Array.isArray(r))while(i<s.length&&r[i]===s[i].id)i++;return i;};
 const done=p=>!required(p)||index(p)===steps(p).length;
 const entered=p=>!required(p)||p?.duelRetreated===true;
 const retreat={art:art+'虎牢呂布退陣-黑影直版-v3.webp',lines:[['旁白','關前戰陣已勝。呂布撥開追近的兵刃，勒馬退向西道；殘餘騎隊隨旗號撤去。'],['劉備','止步！先護後隊，莫逐騎深入西道。'],['斥候','前門守軍已撤離。可由開放的前門入關，再到守備署核對關道；勝訊仍要回聯軍營地覆命。']]};
 return {trio,steps,required,index,done,entered,retreat};
});
