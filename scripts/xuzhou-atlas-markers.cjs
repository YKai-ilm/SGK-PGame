'use strict';
// Grain coordinates come directly from the shared playable route. Later guide art has its own pins.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const c={};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(__dirname,'../shared/grain-route.js'),'utf8'),c);
const notes={},points={},conditional=[];
const add=(scene,name,x,y,note,changing=false)=>{const key='xz-atlas:'+scene+':'+(points[scene]||[]).length;(points[scene]??=[]).push([name,x,y,name.length>4?24:name.length>2?18:13.5,3.6,key]);notes[key]=note;if(changing)conditional.push(key);};
const grainNotes={
 茶站:'常駐入口，進入茶站與店小二、秀蘭、大力、明叔交談。',
 離開:'返回糧道谷關；谷關的離開則回徐州城西。',
 受傷隊長:'聽過明叔的消息後出現。救援前在上方山路（66%、19%）；獲救後移到茶站旁（39%、48%）。領破損皮甲並回城覆命後，隊長移至徐州客棧。',
 賊匪:'開始救援時出現；救援勝利演出完成後消失。此處是各階段字卡總覽。',
 盜糧匪寨:'問隊長追糧線索並找城西管事核對記號後，開放前往黑風寨。',
 鄧茂:'戰前的敵將。擊退賊兵並完成戰後演出後退走；不是死亡判定。',
 糧車:'擊退寨中敵人後可查驗。查驗後仍須找城西管事清點接運，再回城主府覆命。'
};
const adapter={point:(name,x,y,id)=>[name,x,y,id],go:()=>{}};
for(const scene of ['糧道谷關','茶站','盜糧匪寨']){
 const p={heardMing:true,marksKnown:true,campWon:true};
 for(const [name,x,y,id]of c.SharedGrainStory.scene(scene,p,adapter,true).points){
  const dialogue=typeof id==='string'?c.SharedGrainStory.dialogue[id]:null;
  const note=dialogue?dialogue.map(([who,line])=>who+'：'+line).join(' ')+(id==='ming'?' 完整交談後，谷關出現受傷隊長。':''):grainNotes[name];
  if(!note)throw Error('Missing grain marker note '+name);
  add(scene,name,x,y,note,['受傷隊長','賊匪','盜糧匪寨','鄧茂','糧車'].includes(name));
 }
}
// The road's preserved guide image has its shelter on the left. Do not reuse coordinates from the game's older road art.
const journeyPins={
 8:{xuduRoad:[['回下邳','route','xiapiOutside',50,92],['入許昌','route','xuchang',59,26]],eastRoad:[['回許都','route','xuduOut',50,92],['驛卒','act','warned',28,43],['往外驛','route','xuOut',80,12]],xuOut:[['回驛道','route','eastRoad',49,91],['車冑','act','parley',51,34],['迎敵','act','win',51,34],['集結岔路','act','split',14,47]]},
 9:{fromXu:[['古城去向','route','guRoad',12,24]]}
};
add('xuzhou-direction-post-road-guide','回許都',50,92,'沿原路回許都外驛；不會取消已完成的問訊。');
add('xuzhou-direction-post-road-guide','驛卒',28,43,'歇腳棚旁問徐州封城消息；原文書只許過驛，不許帶兵入城。問訊完成才開放徐州外驛。');
add('xuzhou-direction-post-road-guide','往外驛',80,12,'第8章聽完驛卒消息後，沿路前往徐州外驛；不是直接進城。',true);
add('xuzhou-direction-post-road-guide','古城去向',12,24,'外驛戰後正式撤離，才可另外確認前往古城。第9章重測以已撤離為起點，與第8章分開記錄。',true);
add('xuzhou-outer-post-live','回驛道',49,91,'常駐返回徐州方向驛道。普通返回不等於戰後正式撤離，不會直接完成分道。');
add('xuzhou-outer-post-live','驛棚',77,45,'驛卒提醒城門仍封閉；擊退守軍後，須從左側集結岔路確認撤離。');
add('xuzhou-outer-post-live','車冑／迎敵',51,34,'先與車冑交涉封門；對話完成後同處改為迎敵。勝利後守軍退開，徐州城門仍不開放。',true);
add('xuzhou-outer-post-live','集結岔路',14,47,'僅勝利後出現。選擇確認撤離才記錄失散與古城會合線索；可先留下查看。',true);
module.exports={points,notes,conditional,journeyPins};
