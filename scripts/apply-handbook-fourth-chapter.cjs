'use strict';
const fs=require('node:fs'), path=require('node:path'), vm=require('node:vm');
const dir=path.resolve(__dirname,'../dist/swallow/guide');
const detail='副章節劇情.html', chapter='蜀線第4章攻略.html', plan='劇情進度與規劃.html';
const read=x=>fs.readFileSync(path.join(dir,x),'utf8');
const write=(x,s)=>fs.writeFileSync(path.join(dir,x),s,'utf8');
const h=x=>String(x).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const a=(u,t)=>'<a href="'+h(u)+'">'+h(t)+'</a>';
const d=id=>detail+'?id='+id;
const replace=(s,p,f)=>{if(!p.test(s))throw Error('Missing section: '+p);return s.replace(p,f);};
const old={};old.window=old;vm.runInNewContext(read('吞食蜀線資料.js'),old,{timeout:1000});
const entries=[
{
 id:'4-3', title:'汜水交鋒', loc:'聯軍營地 → 汜水關前陣／渡口 → 聯軍營地', cast:'軍需吏、袁紹、劉備、華雄；李肅與汜水守軍出戰。關羽只在實際劇情同行時插話。',
 steps:[
 ['在營地接令','4-2 已與孫堅交接，回聯軍營地向軍需吏覆命後，才開汜水一段。在聯軍營地向袁紹領令；只打贏接應戰還不能領令。'],
 ['到汜水關前問情況','從營地出發，落到汜水關前陣，找軍吏問渡路，再接華雄交鋒對話。玩家可先選稍作準備，從關前出口回營。'],
 ['開始作戰','完成關前問訊再選作戰。吞食採回合制；華雄、李肅和守軍共五人；可先回陳留整備，退敗後可重試。'],
 ['勝後先回渡口','擊退守軍後回汜水前陣，向軍吏確認最後一隊已過橋；華雄退回關內，不把戰鬥勝利當作劇情死亡。'],
 ['清點後回營覆命','從關前回聯軍營地，向袁紹回報渡路已通；只看到交鋒勝利不算完成。虎牢軍令尚未開放。']
 ],
 branches:'關羽未實際同行時由軍吏接話；收藏有字卡或把他放入編隊，不足以代表劇情在場。此段華雄撤回關內，不判死亡，也不送武將卡。',
 rewards:'正式戰鬥按一般規則結算；未新增固定覆命獎、成就或永久武將卡。手冊重測不寫正式存檔。',
 facts:[['已有','手冊有汜水前陣底圖與字卡，以及另存的交鋒事件圖、對白及隔離重測。'],['已實裝','關前問訊、實際交鋒、戰後清點、回營覆命；這些條件各自記錄。'],['保留','不改 4-2 的孫堅交接；關前底圖與章內插畫分開。']]
},{
 id:'4-4',title:'虎牢關前',loc:'聯軍營地 → 虎牢關前陣 → 聯軍營地；回營後可從陳留方向整備',cast:'袁紹、斥候、劉備、呂布、公孫瓚；張遼列在候選作戰名單。三英演出只按實際同行者安排。',
 steps:[
 ['聽完虎牢軍報','4-3 需回營見袁紹並收下虎牢軍報。不在華雄結算後自動跳到虎牢戰。'],
 ['由聯軍營地前往虎牢','從營地出發到虎牢關前陣，先找斥候，再接呂布對話。關前留離開字卡，可回營、往陳留整備再來。'],
 ['選擇作戰或準備','讀完關前軍情才選開戰。目標是守住通路、擊退出關部隊，不把這場勝利寫成攻下整座關城。'],
 ['戰後回關前','擊退後先回虎牢前陣確認道路；呂布撤回，不判定死亡、不直接贈永久呂布卡。失敗或撤退可重新整備。'],
 ['回營覆命，再接章末','回營回報後才進入聯軍分歧和交接。公孫瓚的邀約只留下第 5 章入口，不直接完成北地結援或讓玩家自動到北平。']
 ],
 branches:'如採用三英演出，按實際同行名單安排；缺席者不發言。正式數值和支援名單待驗，不搬用走防波次。',
 rewards:'虎牢覆命、聯軍交接與下一章開啟分開。原提案另有整章獎勵，待章末流程確認；手冊重測不發給正式存檔。',
 facts:[['已有','手冊有虎牢關前陣背景與字卡，另保留呂布交鋒插畫、對白與隔離重測。'],['需補','袁紹軍報、實際關前問訊、可返回整備、戰後回關前、回營覆命以及真正的章末交接。'],['保留','原場景圖和字卡不替換。呂布撤退與北地邀約不等於死亡、入隊或直接過章。']]
}];
const links=entries.map(x=>a(d(x.id),x.id+' '+x.title)).join('');
const sibling=a(d('4-1'),'4-1 檄文再起')+a(d('4-2'),'4-2 接應先鋒')+links;
const art=entries.map(x=>{
 const s=old.SWALLOW_SHU_CHAPTERS.find(c=>c.chapter===4)?.stages.find(y=>y.id===x.id);
 if(!s)throw Error('Missing narrative draft '+x.id);
 return '<article data-chapter="'+x.id+'" hidden><p>'+a(plan+'#dong','‹ 主章節與副章節目錄')+'　'+a(chapter+'#stage-'+x.id,'查看原事件圖與重測')+'</p><h1>'+x.id+'．'+h(x.title)+'｜討董會盟</h1><nav aria-label="本章副章節" class="story-path">'+sibling+'</nav><p class="story-provenance">'+(x.id==='4-3'?'<strong>吞食蜀線已實裝。</strong>以下是正式玩法，另保留手冊重測。':'<strong>續篇規劃・正式遊戲未開放。</strong>以下是參照原 Work 的流程設計。')+'</p><h2>場所與人物</h2><p>'+h(x.loc)+'</p><p>'+h(x.cast)+'</p><h2>劇情順序</h2><ol>'+x.steps.map(([k,v])=>'<li><h3>'+h(k)+'</h3><p>'+h(v)+'</p></li>').join('')+'</ol><h2>分支與前置條件</h2><p>'+h(x.branches)+'</p><h2>對話草案</h2><p>保留目前手冊的章內對話草案；下列不是正式台詞。</p><details><summary>展開對白與戰後交接（劇透）</summary><ul>'+[...s.intro,...Object.values(s.partyDialogue||{}).flat(),...s.outro].map(([name,line])=>'<li>'+h(name+'：'+line)+'</li>').join('')+'</ul></details><h2>獎勵與解鎖</h2><p>'+h(x.rewards)+'</p><h2>與原有內容的對照</h2><div class="scroll"><table><tbody>'+x.facts.map(([k,v])=>'<tr><th scope="row">'+h(k)+'</th><td>'+h(v)+'</td></tr>').join('')+'</tbody></table></div><p>'+a(chapter+'#route-'+x.id,'查看關前場景候選')+'　'+a(chapter+'#stage-'+x.id,'查看事件圖與獨立重測')+'</p></article>';
}).join('');
let s=read(detail);
s=replace(s,/(<article data-chapter="4-[12]" hidden>[\s\S]*?<nav[^>]*>)([\s\S]*?)(<\/nav>)/g,(_,x,y,z)=>x+sibling+z);
s=replace(s,/<p id="story-unknown"/,()=>art+'<p id="story-unknown"');write(detail,s);
s=read(chapter);
for(const x of entries)s=replace(s,new RegExp('(<(?:article|section)[^>]*id="stage-'+x.id+'"[^>]*>[\\s\\S]*?<h2[^>]*>[^<]+<\\/h2>)'),(_,heading)=>heading+'<p>'+a(d(x.id),'查看 '+x.id+' 完整副章節解析（'+(x.id==='4-3'?'已實裝':'續篇規劃')+'）')+'</p>');
write(chapter,s);
s=read(plan);s=replace(s,/(<section id="dong">[\s\S]*?<ul class="story-cardlist">[\s\S]*?)(<\/ul>)/,(_,x,y)=>x+entries.map(e=>'<li><strong>'+a(d(e.id),e.id+' '+e.title)+'</strong><br>'+h(e.id==='4-3'?'接應覆命後領汜水軍令，到關前確認軍情、戰後清點，再回營覆命。':'從聯軍營地往虎牢關前，確認軍情後迎戰；戰後回營覆命，接續北地邀約。')+(e.id==='4-3'?'（吞食蜀線已實裝。）':'（續篇規劃，正式遊戲未開放。）')+'</li>').join('')+y);write(plan,s);
console.log('4-3 and 4-4 structured handbook details; only three Swallow guide pages.');
