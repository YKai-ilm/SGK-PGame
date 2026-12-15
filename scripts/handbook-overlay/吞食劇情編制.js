'use strict';
// 同一份表供劇情事件、編隊限制與手冊使用；未銜接的章節不靠時間或地點猜測。
window.SwallowStoryRoster=(()=>{
 const rows=[
  {id:'taoyuan',title:'桃源村・結識同伴',required:['劉備'],joinedRequired:['關羽','張飛'],absent:[],live:true,start:'序章開始；關羽、張飛各自加入後立即列為必上陣',end:'桃園結義後接續三兄弟同行'},
  {id:'brothers',title:'三兄弟同行',required:['劉備','關羽','張飛'],absent:[],live:true,start:'桃園結義；現有徐州、黃巾與三公支線沿用',end:'直到劇情明確觸發三兄弟失散'},
  {id:'separated',title:'三兄弟失散・劉備線',required:['劉備'],absent:['關羽','張飛'],live:true,start:'失散事件完成，切回劉備視角',end:'兄弟重逢後解除暫離'},
  {id:'guanJourney',title:'千里尋兄・關羽線',required:['關羽'],absent:['劉備','張飛'],live:true,start:'劇情轉入關羽視角',end:'尋兄段落完成並重逢後恢復同行'},
  {id:'reunion',title:'三兄弟重逢',required:['劉備','關羽','張飛'],absent:[],live:true,start:'重逢事件完成',end:'下一段劇情另有編制安排時切換'},
  {id:'postBaidi',title:'白帝託孤後・季漢軍',required:['諸葛亮'],absent:['劉備'],live:true,start:'白帝託孤完成，轉入後主與丞相年代',end:'北伐終章；舊武將收藏與養成不刪除'},
  {id:'changbanRescue',title:'長阪坡・救阿斗',required:['趙雲'],absent:[],live:true,start:'救援阿斗段落開始，趙雲必須在陣上',end:'救援結束後恢復該段主隊；未列暫離同伴仍可同行'},
 ];
 function current(profile={},village={}){const faction=profile.storyFaction||profile.faction||'蜀';if(faction!=='蜀')return {id:'other',title:'本國劇情',required:[],absent:[]};const explicit=profile.storyEvents?.partyRoster?.phase;const row=rows.find(r=>r.id===explicit)||rows.find(r=>r.id===(profile.storyEvents?.peachOath||village.seen?.includes('oath')?'brothers':'taoyuan'));const q=profile.storyEvents?.shuContinuation,flags=q?.flags||{},blocked=Object.entries({guanyu:'關羽',guanping:'關平',zhoucang:'周倉',zhangfei:'張飛'}).filter(([flag])=>['dead','captured'].includes(flags[flag])).map(([,n])=>n);const absent=[...new Set([...row.absent,...blocked])];return {...row,absent,required:[...row.required,...(row.joinedRequired||[]).filter(n=>village.party?.includes(n))].filter(n=>!absent.includes(n))};}
 // 由未來相應劇情的完成事件呼叫；入口不提供玩家自行切換劇情編制。
 function transition(profile,id){const row=rows.find(r=>r.id===id);if(!row||(profile.storyFaction||profile.faction||'蜀')!=='蜀')throw Error('劇情編制不適用');profile.storyEvents??={};profile.storyEvents.partyRoster??={};const state=profile.storyEvents.partyRoster;if(state.phase===id)return false;state.history??=[];state.history.push({from:state.phase||null,to:id});state.phase=id;profile.unlocks??={};profile.unlocks.story??={heroes:[],letters:[]};for(const name of row.required)if(!profile.unlocks.story.heroes.includes(name))profile.unlocks.story.heroes.push(name);return true;}
 function table(){return '<p>劇情必上陣人物須留在隊伍中，可配置於戰鬥格、軍師或糧官，並可拖曳互換；不能卸出隊伍。軍師仍需智力65以上。</p><div class="story-roster-table"><table><thead><tr><th>劇情段落</th><th>必上陣</th><th>暫離禁用</th><th>切換與恢復條件</th><th>銜接狀態</th></tr></thead><tbody>'+rows.map(r=>'<tr><td>'+r.title+'</td><td>'+r.required.join('、')+(r.joinedRequired?'；關羽、張飛加入後鎖定':'')+'</td><td>'+(r.absent.join('、')||'無額外指定')+'</td><td>'+r.start+'。'+r.end+'。</td><td>'+(r.live?'已接入':'規則已記錄，劇情待接入')+'</td></tr>').join('')+'</tbody></table></div>';}
 return {rows,current,transition,table};
})();
