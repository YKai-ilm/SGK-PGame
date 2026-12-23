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
 id:'4-3', title:'汜水交鋒', loc:'聯軍營地 → 汜水關前陣／渡口 → 汜水關關內 → 守備署 → 聯軍營地', cast:'軍需吏、袁紹、劉備、華雄；李肅與汜水守軍出戰。關羽只在實際劇情同行時插話。',
 steps:[
 ['在營地接令','4-2 已與孫堅交接，回聯軍營地向軍需吏覆命後，才開汜水一段。在聯軍營地向袁紹領令；只打贏接應戰還不能領令。'],
 ['到汜水關前問情況','從營地出發，落到汜水關前陣，找軍吏問渡路，再接華雄交鋒對話。玩家可先選稍作準備，從關前出口回營。'],
 ['開始作戰','完成關前問訊再選作戰。吞食採回合制；華雄、李肅和守軍共五人；可先回陳留整備，退敗後可重試。'],
 ['勝後入關交接','擊退守軍後先回汜水前陣。華雄經後關退走，前關守卒散退；從字卡進入關內，再到守備署向軍吏核對渡橋名冊。這次勝利不判華雄死亡。'],
 ['清點後回營覆命','從關前回聯軍營地，向袁紹回報渡路已通；只看到交鋒勝利不算完成。完成汜水覆命後，可再次向袁紹談話另領虎牢軍令，不會自動前往。']
 ],
 branches:'關羽未實際同行時由軍吏接話；收藏有字卡或把他放入編隊，不足以代表劇情在場。此段華雄經後關撤走，不判死亡，也不送武將卡。',
 rewards:'覆命完畢可到成就手領玩家碎片 10 片；正式戰鬥按一般規則結算，不發永久武將卡。手冊重測不寫正式存檔。',
 facts:[['已有','手冊有汜水前陣底圖與字卡，以及另存的交鋒事件圖、對白及隔離重測。'],['已實裝','關前問訊、實際交鋒、戰後清點、回營覆命；這些條件各自記錄。'],['保留','不改 4-2 的孫堅交接；關前底圖與章內插畫分開。']]
},{
 id:'4-4',title:'虎牢鏖戰',loc:'聯軍營地 → 虎牢關前陣 → 虎牢關關內 → 守備署 → 聯軍營地；回營後可從陳留方向整備',cast:'袁紹、斥候、劉備、呂布；張遼及關前守軍與呂布出戰。關羽、張飛只在實際劇情同行時發言。',
 steps:[
 ['從袁紹另領虎牢軍令','完成4-3關前清點，再回營向袁紹覆命。其後再次交談選領令；華雄撤退不會自動開戰。'],
 ['由聯軍營地前往虎牢','從營地出發到虎牢關前陣，先找斥候，再接呂布對話。關前留離開字卡，可回營、往陳留整備再來。'],
 ['三英依序接戰','關羽與張飛都實際同行時，依序見證張飛迎戰、關羽助戰與劉備持雙股劍加入；未同行時由接應軍士安排守陣，不用收藏卡補造出場。'],
 ['選擇作戰或準備','讀完關前軍情與對陣才選開戰。目標是守住通路、擊退出關部隊，先擊退關前主力；守軍撤離後才能進前關，西側後關仍須另查。'],
 ['戰後回關前','擊退後先回虎牢前陣，點關前戰況確認呂布退兵，再從關內入口到守備署查道路；呂布撤往西道，不判定死亡、不直接贈永久呂布卡。失敗或撤退可重新整備。'],
 ['勘路後回營覆命','勝後進虎牢關內守備署，讓斥候確認回程，再由原路回營找袁紹。虎牢覆命不等於整章完成；可留在營地，依序找曹操、公孫瓚、軍需吏接續章末交接。']
 ],
 branches:'按實際劇情同行名單安排關羽、張飛發言；持卡或編入戰鬥隊伍不代表在場。吞食以單場五名敵人的回合制交鋒處理，不搬用走防波次。',
 rewards:'覆命完畢可到成就手領玩家碎片 10 片，戰鬥金幣及經驗獨立結算。不發呂布或張遼卡；單次覆命不算整章。手冊重測不寫正式存檔。',
 facts:[['已有','手冊有虎牢關前陣背景與字卡，另保留呂布交鋒插畫、對白與隔離重測。'],['已實裝','獨立關前道路、斥候問訊、回合制交鋒、退敗重試、勝後進關內守備署勘路及回營覆命。'],['保留','原場景圖和字卡不替換。呂布撤退與北地邀約不等於死亡、入隊或直接過章。']]
}];
const links=entries.map(x=>a(d(x.id),x.id+' '+x.title)).join('');
const sibling=a(d('4-1'),'4-1 檄文再起')+a(d('4-2'),'4-2 接應先鋒')+links;
const art=entries.map(x=>{
 const s=old.SWALLOW_SHU_CHAPTERS.find(c=>c.chapter===4)?.stages.find(y=>y.id===x.id);
 if(!s)throw Error('Missing narrative draft '+x.id);
 return '<article data-chapter="'+x.id+'" hidden><p>'+a(plan+'#dong','‹ 主章節與副章節目錄')+'　'+a(chapter+'#stage-'+x.id,'查看原事件圖與重測')+'</p><h1>'+x.id+'．'+h(x.title)+'｜討董會盟</h1><nav aria-label="本章副章節" class="story-path">'+sibling+'</nav><p class="story-provenance">'+'<strong>吞食蜀線已實裝。</strong>以下是正式玩法，另保留手冊重測。'+'</p><h2>場所與人物</h2><p>'+h(x.loc)+'</p><p>'+h(x.cast)+'</p><h2>劇情順序</h2><ol>'+x.steps.map(([k,v])=>'<li><h3>'+h(k)+'</h3><p>'+h(v)+'</p></li>').join('')+'</ol><h2>分支與前置條件</h2><p>'+h(x.branches)+'</p><h2>對話草案</h2><p>保留目前手冊的章內對話草案；下列不是正式台詞。</p><details><summary>展開對白與戰後交接（劇透）</summary><ul>'+[...s.intro,...Object.values(s.partyDialogue||{}).flat(),...s.outro].map(([name,line])=>'<li>'+h(name+'：'+line)+'</li>').join('')+'</ul></details><h2>獎勵與解鎖</h2><p>'+h(x.rewards)+'</p><h2>與原有內容的對照</h2><div class="scroll"><table><tbody>'+x.facts.map(([k,v])=>'<tr><th scope="row">'+h(k)+'</th><td>'+h(v)+'</td></tr>').join('')+'</tbody></table></div><p>'+a(chapter+'#route-'+x.id,'查看關前場景候選')+'　'+a(chapter+'#stage-'+x.id,'查看事件圖與獨立重測')+'</p></article>';
}).join('');
let s=read(detail);
s=replace(s,/(<article data-chapter="4-[12]" hidden>[\s\S]*?<nav[^>]*>)([\s\S]*?)(<\/nav>)/g,(_,x,y,z)=>x+sibling+z);
s=replace(s,/<p id="story-unknown"/,()=>art+'<p id="story-unknown"');write(detail,s);
s=read(chapter);
for(const x of entries)s=replace(s,new RegExp('(<(?:article|section)[^>]*id="stage-'+x.id+'"[^>]*>[\\s\\S]*?<h2[^>]*>[^<]+<\\/h2>)'),(_,heading)=>heading+'<p>'+a(d(x.id),'查看 '+x.id+' 完整副章節解析（已實裝）')+'</p>');
const finaleId='dong-finale';
const finale='<section id="'+finaleId+'"><h2>討董會盟章末・聯軍交接與離營</h2><p><strong>吞食蜀線已實裝。</strong>這不是新戰鬥，也不是第 5 章。</p><ol><li>完成虎牢勘路，再回聯軍營地向袁紹覆命。已覆命的舊檔不用重打虎牢。</li><li>在營地先聽曹操談諸軍進退，再見公孫瓚記下北地邀約。</li><li>找軍需吏對名冊與交接軍務。途中可先返回陳留休整，再回營續辦。</li><li>交接後仍須在營門選「整隊離營（返回陳留）」，看完離營對話才算討董會盟整章完成。普通「返回陳留」不算。</li></ol><p>正式離營後可到成就手領主章玩家碎片 20 片及二級寶箱 1 個，已領過的不重發。北地邀約留在陳留，須另選「任務：應北地邀約」並確認北行，才到北平開始 5-1。</p></section>';
s=replace(s,/<section id="stage-4-4">[\s\S]*?<\/section>/,part=>part+finale);
write(chapter,s);
s=read(plan);s=replace(s,/(<section id="dong">[\s\S]*?<ul class="story-cardlist">[\s\S]*?)(<\/ul>)/,(_,x,y)=>x+entries.map(e=>'<li><strong>'+a(d(e.id),e.id+' '+e.title)+'</strong><br>'+h(e.id==='4-3'?'接應覆命後領汜水軍令，到關前確認軍情、戰後進關內守備署清點，再回營覆命。':'從聯軍營地另領虎牢軍令，確認關道後迎戰；戰後進關內守備署勘路，再回營覆命。虎牢覆命後可接章末交接；正式離營後再從陳留自選第 5 章。')+'（吞食蜀線已實裝。）'+'</li>').join('')+'<li><strong>'+a(chapter+'#'+finaleId,'討董會盟章末・聯軍交接與離營')+'</strong><br>虎牢覆命後先聽軍議與北地邀約，再找軍需吏交接，最後由玩家確認整隊離營。</li>'+y);write(plan,s);
console.log('4-3 and 4-4 structured handbook details; only three Swallow guide pages.');
