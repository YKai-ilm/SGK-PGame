// Generate the guide from the actual Swallow catalogue so names, costs and status stay aligned.
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'..'),c={SWALLOW_CAMPAIGN:true,SharedGrainStory:{},location:{search:''},URLSearchParams};c.window=c;vm.createContext(c);vm.runInContext(fs.readFileSync(path.join(root,'variants/five-v-five/game.js'),'utf8'),c);
const {strategies,strategyReference:r}=c.FiveVFiveGame,all=Object.values(strategies),active=all.filter(d=>!d.planned),pending=all.filter(d=>d.planned);
const groups=['火攻','水攻','落石','恢復','輔助','妨害','特殊','行旅'];
const source=name=>[r.first.includes(name)?'一代':'',r.second.includes(name)?'二代':''].filter(Boolean).join('、');
const tables=groups.map(category=>`<h3>${category}</h3><div class="table"><table><thead><tr><th>計策／參考版本</th><th>消耗</th><th>軍師等級／智力</th><th>吞食版實際效果</th></tr></thead><tbody>${active.filter(d=>d.category===category).sort((a,b)=>a.level-b.level).map(d=>`<tr><td>${d.name}<small>${source(d.name)}</small></td><td>${d.cost}</td><td>${d.level}／${d.intelligence}</td><td>${d.description}</td></tr>`).join('')}</tbody></table></div>`).join('');
const html=`<!doctype html><html lang="zh-Hant"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>三哥吞食計策對照與攻略</title><style>body{margin:0;background:#f4f0e3;color:#294236;font:16px/1.8 system-ui}main{max-width:1100px;margin:auto;padding:24px}table{border-collapse:collapse;width:100%;background:#fffdf5}th,td{border:1px solid #c6ceb7;padding:10px;text-align:left}a{color:#285c50}.table{overflow:auto}td:first-child{white-space:nowrap}small{display:block;color:#64715e}section,details{padding:16px;margin:16px 0;background:#fffcf2;border:1px solid #c6ceb7;border-radius:10px}summary{cursor:pointer;font-weight:bold}</style></head><body><main><h1>三哥吞食計策對照與攻略</h1>
<p>先前15種只是首批實作，並非FC原作完整數量。這裡分清原作清單、吞食版已實裝及戰鬥／行旅的使用場合。三哥走防不受影響。</p>
<section><h2>原作核對範圍</h2><p>以下按一般流程可習得的計策名稱計數：一代30種；二代40種，另列9種陣型。不同階級各算一種，兩代同名不重複算入合併數；譯名差異不另算一種，不計未正常開放的殘留資料。</p>
<details><summary>一代：30種計策</summary><p>${r.first.join('、')}。</p></details>
<details><summary>二代：40種計策</summary><p>${r.second.join('、')}。</p></details>
<details><summary>二代另列：9種陣型</summary><p>${r.formations.join('、')}。</p><p>這是原作陣型清單，不代表吞食版已全部實裝。吞食版仍從軍備配置現有三排五格軍陣，不把未完成陣型塞進戰鬥計策選單。</p></details>
<p>譯名對照：歸還／返回、離反／叛離、殺毒／防毒、血路／退卻等可能因中文版本不同而異；退路計直接無損撤退；血路計直接撤退但每名上陣存活武將扣最大生命10%，扣至零或以下死亡。兩者均不選單體目標，劇情禁止撤退時不可用。</p></section>
<section><h2>吞食版：合併49項，${active.filter(d=>!d.fieldOnly).length}項可於戰鬥使用、4項可於非戰鬥使用（殺毒兩者皆可）</h2><p>軍師永久等級與智力決定可用計策，行動武將的謀攻與輔助力決定效果。妨害計策以施放武將與各目標的智力比較：每低1點增加3個百分點失敗率，最高90%；全體逐人判定。疑心、離間、縛殺與離反基本成功率65%，暗殺35%，城內與解陣70%，其他妨害原本必定成功的效果基本成功率仍為100%；智力較高不額外提高基本成功率。全隊共用計策值，下令先預留、執行才扣；全體計策只扣一次。低階計策保留，方便節省點數。</p><p>本頁消耗、門檻、倍率、持續時間均為本作改編，並非FC數據。傷害經物防或謀防減免；水攻、落石平地也能用，對應地形增傷25%。</p><p>狀態不疊加，重施刷新期限，戰後不保留。普通恢復不復活；招魂只回復25%生命，本回合不能補行動。暗殺只對一般兵有效，不能跳過劇情敵將或首領。全自動會使用攻擊、恢復及招魂；輔助、妨害和撤退由玩家手動安排。</p><p>一般賊寇仍以普攻為主。策返、火減、水減、策免與心亂的效果已接入；敵方施策只在關卡明確配置施策者與計策值時啟用，不擅自替所有小兵加技能。無敵方計策值時心亂不可選。</p></section>
${tables}
<section><h2>行旅使用方式</h2><p>主城目前隊伍、桃源村頁首與大地圖都有「行旅計策」。歸還先選「記錄」或「傳送」，共有三格可替換的記錄，記錄免費，傳送扣8點。地點以大地圖城鎮為單位；城內未銜接的場景不會因此解鎖。</p><p>縮地與煙遁各保存3次：每次大地圖出發預扣1次，取消未完成行程會返還；重整頁面不重扣，抵達或途中遇敵後該次視為用完。縮地使30秒變15秒；煙遁阻止隨機遭遇，不跳過任務戰鬥。歸還和驛站瞬移不消耗這兩項次數，原驛站收費規則不變。</p><p>非戰鬥殺毒保護全隊直到下一場戰鬥開始；戰鬥中只保護選定武將、本回合及下回合。毒氣傷害與城池守軍需由場景／關卡明確配置，不會把一般掃蕩敵人自動算成守軍，也不會擅自替現有地圖加毒氣。</p><p>城內成功扣目標最大生命5%，雙防降低15%至本回合末；失敗率＝30%＋施放武將低於目標敵人的智力差×3個百分點，上限90%。解陣基本失敗率30%，同樣套用施放者與選定目標的智力差；成功後敵軍保持一字陣直到本場結束。</p></section>
<section><h2>核對來源</h2><p><a href="https://www.nintendo.co.jp/clvj/manuals/pdf/CLV-P-HBBCJ.pdf">一代原版說明書</a>、<a href="https://gesato.com/fc/tenti/data.html">一代計策資料核對表</a>、<a href="https://setsumei.cloudfree.jp/famicom/tenchiokurau2/tenchiokurau2.html">二代說明書轉錄</a>、<a href="https://t2.9527.tw/">二代正體中文版紀念站計策與陣型表</a>。</p><p>說明書用於玩法分類，資料表用於補齊名稱與計數；攻略中的效果欄以目前遊戲程式為準。</p></section>
</main><script src="行旅手冊導覽.js"></script></body></html>`;
fs.writeFileSync(path.join(root,'三哥吞食計策攻略.html'),html);
console.log(`Swallow tactics guide: ${all.length} reference entries, ${active.length} active, ${pending.length} pending`);
