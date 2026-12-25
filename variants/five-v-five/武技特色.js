'use strict';
// Visual identity only. All damage, targeting and status rules remain in 武技.js.
window.SwallowMartialIdentity=(()=>{
 const descriptions={
  'gate-halberd':'先以長戟刺擊，再換弓射箭，箭矢命中後接續破陣衝擊。',
  'peerless-halberd':'先以長戟刺擊，再將戟旋轉擲出，飛戟命中後接續迴旋戟光；不增加傷害段數。',
  'imperial-banner':'明亮金邊、朱紅旗緣與暖金龍紋軍旗揚起，帶動全隊行軍風勢，呈現號令三軍的統率氣勢。',
  'manual-thrust':'保留三次物理連刺；第三刺展出兵書墨文，表現隨後的雙防削弱，不增加謀攻傷害。','sword-book':'飛劍斬入後展開書冊，墨文接續落下，分出武擊與文擊兩段。',
  'inherited-blade':'青綠刀光承接關家刀法，前兩刀連勢、第三刀短蓄重斬。',
  'swift-shot':'側移換位後快速接射，箭後留下短促風痕。','resolute-shot':'穩定拉弓，三箭從左右與正面收束，箭勢厚重。','raid-shot':'疾行側移射出截擊箭，命中後風痕拖住目標。',
  'rider-raid':'俯視騎兵從施放者方向快速切入，短旗與蹄塵伴隨突襲。','white-horse':'白馬騎射的蹄塵與短旗伴隨箭矢，與站樁弓將區分。','strong-bow':'重弓先拉滿再放箭，箭身厚實、命中帶木屑般碎芒。','pin-arrow':'箭矢釘入目標腳邊，短繩與塵痕表現阻行。','precision-arrow':'收束瞄準後單箭穿入，不附黃忠的火箭效果。',
  scroll:'舊卷軸展開，墨跡逐筆浮現，計策化為追擊。',mirror:'八卦銅鏡轉亮，照出光束，使謀防護幕逐層剝落。',
  rift:'一道斷口撕開護幕，再由裂隙命中。',peel:'多層護幕依序剝落，再由空隙壓入。',shatter:'護幕分成數片震碎，碎片向外散開。',drain:'暗符收攏護幕，將防護向中心抽離。',
  map:'地勢圖展開，幾道伏線收向目標，表現預先布置。',chess:'黑白棋子交錯落位、封住退路，表現算計與制勢。',seal:'軍令印落下，墨印壓住目標，表現號令與牽制。',poison:'暗色藥瓶傾出霧氣，霧流纏住目標；不額外新增中毒規則。',phantom:'兩道交錯虛影穿過目標，表現離間與擾亂。',bind:'纏索逐圈收緊，表現困陣與束縛。',wind:'低垂風痕拖慢步伐，表現緩兵。',ambush:'伏線從腳邊升起，碎土向上炸開。',pressure:'短促氣壓自上而下壓中目標。',pulse:'武擊後氣勁擴散，文武傷害分段呈現。',
  tiger:'低伏虎影向前撲出，爪勢與重擊同時收束。',eagle:'鷹影掠過，雙翼收攏後看破護幕。',phoenix:'鳳羽形陣紋旋合，羽翼交錯困住目標。',bird:'槍勢帶羽影，三段刺擊從不同方向收束。',serpent:'蛇形槍影盤繞，再沿槍勢反擊。',skiff:'白帆小舟與水紋掠過，先突襲、再以水勢呈現後續謀擊。',sail:'錦帆翻起、水紋推進，刀勢隨船影劃入。',mountain:'岩層與斜坡浮現，兵影沿險徑切入。',coffin:'木榇立影短暫浮現，接重擊與決死塵浪。',
  'twin-halberd':'雙戟先交錯提起，再由兩側劈入，同一傷害段不多算命中。','heavy-halberd':'長戟翻轉橫掃，尾端回勾，厚重鋒芒隨戟刃走。',axe:'斧頭抬起後沉重劈落，碎屑沿斧刃散開。',hammer:'錘影落下，地面塵圈與重震同步。',spear:'槍尖直進，細長鋒痕與命中點同步。',blade:'刀勢橫劈，弧形刀光沿刃口掠過。',sword:'窄劍斜斬，細銳劍痕與命中同步。',
  gate:'營門兩扇立起合攏，表現拒守與死守。',wall:'短城垣逐段升起，表現守城與扼隘。',barricade:'木柵交錯立起，擋在受益者前方。',shield:'盾牌從側方合護，保留字卡防護圈。','shield-line':'數面小盾依序列起，表現全隊護軍。','weapon-guard':'持兵器橫架護身，防護圈隨之亮起。',cloak:'布袍收攏護住自身，表現隱忍與待機。',
  banner:'軍旗揚起，旗勢帶動向上的行軍風痕。',drum:'戰鼓鼓槌敲下，鼓面震紋向外推動。',book:'書冊翻頁，字跡化作光點落到受益者。',grain:'糧袋打開，穀粒與暖色微光落下，帶出補給感。',coins:'銅錢由錢袋傾出，接續補給與援護效果。',medicine:'青囊與藥瓶展開，藥氣伴隨不規律治療十字上升。','talisman-water':'黃符浮起、符水灑落，洗去暗色病氣。',breath:'吐納氣流由腳邊向上回收，配合治療十字。',oath:'兩道護持的手臂影合攏，形成援護罩。',cleanse:'暗色纏索斷開消散，清氣向上掃過。',
  'fire-spread':'低伏連營火勢逐處蔓燒。','fire-ground':'地隙噴火向上燃起。','fire-burst':'爆燃後捲起煙塵。',lightning:'雷光折落並逐段命中。',bespoke:'沿用已確認的專屬動作、命中與附加狀態演出。',passive:'被動隨正常攻防觸發，狀態與詳情顯示其效果，不插入主動施法。'
 };
 Object.assign(descriptions,{'soul-chase':'刺擊時小骷髏向目標飛出，命中後較大骷髏裹著短促煙氣浮現並消散；維持原本一次傷害。','rider-intercept':'俯視騎兵分路衝向目標，在命中點收攏攔截，接續減速標記；不增加傷害段數。','rider-guard':'白馬騎兵在身前列陣止步，再展開拒敵防護。','rider-muster':'騎兵由散列收成整齊隊形，軍旗揚起後帶出加速。','pursuit-thrust':'前刺命中後，收束的槍影向前延伸，表現追擊；殘影不另算傷害。','repel-thrust':'槍桿橫架封住前路，再以短刺及向外塵浪表現拒敵。','pursuit-blade':'斜向追斬留下逐漸收窄的刀痕，與先登重劈區分。','medicine-cleanse':'先以藥氣清除纏繞暗霧，再浮出治療十字；不重複恢復生命。','bow-guard':'本人的弓橫架護身，受擊火花沿弓背散開，再亮起防護氣膜。','axe-guard':'本人的斧橫持護身，斧面承擊後展開防護氣膜。','thunder-spear':'槍尖命中時帶出短促雷紋與碎芒，仍按原本物理傷害結算。'});
 const exact={
  '卞喜:飛錘破襲':'hammer','卞喜:寺伏攔路':'ambush','孟坦:雙刀攔路':'blade','孟坦:佯退誘擊':'ambush',
  '呂蒙:白衣渡江':'skiff','呂蒙:士別三日':'book','張郃:巧變破勢':'map','張郃:應變解圍':'cleanse','孟達:奇正擊':'chess','蔡和:奇正擊':'skiff','蔡仲:奇正擊':'skiff',
  '馬岱:截路騎襲':'rider-raid','曹純:破陣斬':'rider-raid','陳宮:四宮八陣':'map','曹仁:八門拒守':'gate','曹仁:突圍救軍':'shield','典韋:惡來雙戟':'twin-halberd','典韋:死守營門':'gate','呂布:轅門破陣':'gate-halberd','呂布:無雙奮戟':'peerless-halberd',
  '孫堅:江東猛虎':'tiger','孫堅:討逆奮勇':'banner','許褚:虎癡重擊':'tiger','許褚:裸衣奮戰':'breath','孫策:霸王突刺':'spear','孫策:震軍雄威':'drum',
  '甘寧:百騎劫營':'rider-raid','甘寧:錦帆追擊':'sail','張遼:威震逍遙':'drum','張遼:遼來破陣':'blade','徐晃:長驅破圍':'axe','徐晃:持斧穩陣':'axe-guard',
  '龐德:抬榇奮戰':'coffin','龐德:白馬拒敵':'rider-guard','司馬懿:鷹視破局':'eagle','司馬懿:隱忍待變':'cloak','龐統:困鳳陣':'phoenix','馬謖:設伏':'map','馬謖:惑軍':'phantom',
  '郭嘉:奇佐料敵':'chess','郭嘉:遺策追擊':'scroll','荀攸:聲東擊西':'phantom','荀攸:奇策破陣':'map','法正:奇謀破防':'shatter','法正:制敵':'chess','賈詡:亂武離間':'phantom','賈詡:毒士弱敵':'poison',
  '司馬徽:水鏡洞察':'mirror','司馬徽:授策護才':'book','華佗:青囊濟世':'medicine','華佗:祛疾回春':'medicine-cleanse','童淵:百鳥朝鳳':'bird','童淵:盤蛇守勢':'serpent',
  '張角:太平符水':'talisman-water','張寶:地公迷陣':'map','張寶:黃巾妖術':'drain','張梁:聚眾護軍':'banner','馬元義:暗符擾陣':'drain','馬元義:傳令護軍':'seal',
  '曹操:號令三軍':'imperial-banner','曹操:整軍再戰':'drum','孫權:坐鎮江東':'wall','孫權:勸學勵軍':'book','袁紹:四世號令':'banner','袁紹:河北援軍':'shield-line','袁術:聚糧成勢':'grain','袁術:僭號督戰':'seal',
  '皇甫嵩:持陣待曉':'barricade','朱儁:整軍接應':'shield-line','荀彧:王佐安軍':'book','荀彧:秉忠扶危':'oath','魯肅:同盟接濟':'grain','魯肅:合力護軍':'oath','糜竺:傾資援軍':'coins','糜竺:周轉軍需':'grain',
  '周泰:不屈護主':'oath','周泰:傷痕奮起':'breath','黃蓋:苦肉堅忍':'cloak','于禁:治軍有方':'banner','于禁:肅陣迎敵':'barricade','高順:陷陣破盾':'shatter','高順:整肅營陣':'shield-line',
  '太史慈:信義援護':'oath','嚴顏:架弓格檔':'bow-guard','公孫瓚:義從援護':'banner','張魯:五斗施糧':'grain','張魯:漢中護眾':'shield-line','陸遜:持重待機':'cloak','陸抗:西陵籌策':'map','陸抗:協守江防':'wall',
  '盧植:嚴整軍紀':'seal','盧植:經略制敵':'map','鄧艾:陰平奇襲':'mountain','鄧艾:屯田整軍':'grain','呂凱:地勢設伏':'mountain','呂凱:安境':'grain','郝昭:陳倉拒守':'wall','郝昭:扼道截擊':'barricade','霍峻:扼隘':'wall',
  '關興:追鋒三刀':'inherited-blade','關索:迅影三刀':'inherited-blade','張苞:破陣槍':'spear','張苞:震敵':'drum','吳蘭:振槍':'weapon-guard','雷銅:雷槍':'thunder-spear',
  '董卓:暴戾重斬':'hammer','董卓:強徵自固':'grain','田豐:直諫匡軍':'book','沮授:軍議破計':'scroll','費禕:調和':'oath','費禕:止爭':'seal','馬良:白眉援策':'book','馬良:白眉解厄':'cleanse','龐德公:清談解惑':'book'
 };
 Object.assign(exact,{'文醜:河北追魂':'soul-chase','文醜:驍騎攔截':'rider-intercept','夏侯霸:整騎':'rider-muster','樂進:奮勇追擊':'pursuit-blade','王伉:閉境':'gate','糜芳:糧壘自守':'barricade'});
 const preserve=new Set(['劉備:仁德','劉備:護民','關羽:青龍斬','關羽:威震','張飛:震喝','張飛:鐵壁','趙雲:龍膽','黃忠:穿楊','馬超:突擊連刺','馬超:壓陣','諸葛亮:隕石','諸葛亮:八陣圖']);
 function resolve(p){const key=p.hero+':'+p.name,n=p.name||'',t=p.type||'',w=p.weaponLabel||'',role=p.role||'';let theme=exact[key]||({'破陣一擊':'blade','運籌奇策':'chess','洞察先機':'map','固陣軍令':'banner','鼓舞人心':'drum','眾望所歸':'oath','文武進擊':'manual-thrust','攻守兼備':'weapon-guard'})[n];
  if(key==='田豐:遠謀制敵')theme='chess';
  if(key==='劉巴:定計')theme='seal';
  if(key==='鄧茂:突陣連刺')theme='pursuit-thrust';
  if(p.mode==='被動')theme='passive';else if(preserve.has(key))theme='bespoke';
  else if(!theme){
   if(n==='追擊'&&/槍|矛/.test(w))theme='pursuit-thrust';else if(n==='拒敵'&&/槍|矛/.test(w))theme='repel-thrust';else if(n==='整備'&&t==='shield')theme='shield';else if(/騎/.test(n)&&p.attack)theme='rider-raid';else if(/文武/.test(n))theme='sword-book';else if(/承志斬/.test(n))theme='inherited-blade';else if(/疾行神射/.test(n))theme='swift-shot';else if(/篤烈連矢/.test(n))theme='resolute-shot';else if(/千里奔襲/.test(n))theme='raid-shot';else if(/白馬連射/.test(n))theme='white-horse';else if(/老將強弓/.test(n))theme='strong-bow';else if(/阻行箭/.test(n))theme='pin-arrow';else if(p.weaponKind==='arrow'&&p.attack)theme='precision-arrow';
   else if(/赤焰|連環焰/.test(n))theme='fire-spread';else if(/火燒/.test(n))theme='fire-ground';else if(/火|焰/.test(n))theme='fire-burst';else if(t==='chainBolt')theme='lightning';
   else if(/糧|接濟|整備/.test(n))theme='grain';else if(/護身|自保|自守|自持/.test(n))theme='cloak';else if(/營門|八門/.test(n))theme='gate';else if(/固守|守土|扼|據壘|閉境/.test(n))theme='wall';else if(/堅守|固援|固守|結陣/.test(n))theme='barricade';else if(/反擊/.test(n)||t==='counterStance')theme='weapon-guard';
   else if(/整軍|軍紀|督陣|督護|號令|宣令|傳令/.test(n))theme=/號令|督陣/.test(n)?'banner':'seal';else if(/迅行|整騎|振|奮威/.test(n))theme='drum';else if(/解|祛|清談/.test(n)||/^cleanse/.test(t))theme=/智|策|文|輔/.test(role)?'book':'cleanse';else if(/healSelf/.test(t)||/回息|奮戰|奮起/.test(n))theme='breath';
   else if(/heal|regen/i.test(t))theme=/治|醫/.test(role)?'medicine':/策|文|輔/.test(role)?'book':'grain';else if(/shield|guard|Ward/i.test(t))theme=/近戰/.test(role)?'weapon-guard':p.scope==='all'?'shield-line':'shield';else if(/haste/.test(t))theme='banner';
   else if(/confuse/.test(t))theme='phantom';else if(/root/.test(t))theme='bind';else if(t==='slow')theme='wind';else if(/Break|^break$/.test(t))theme=/破陣|破防/.test(n)?'shatter':'rift';else if(/weaken/.test(t))theme='chess';else if(/magic/.test(t))theme=/判|審|辨|爭|預/.test(role)?'chess':/文|輔|議|諫/.test(role)?'book':/調|令|務/.test(role)?'seal':/守|禦|土/.test(role)?'map':'scroll';else if(t==='hybridStrike')theme='sword-book';
   else theme=/斧/.test(w)?'axe':/錘/.test(w)?'hammer':/戟/.test(w)?'heavy-halberd':/槍|矛/.test(w)?'spear':/刀/.test(w)?'blade':'sword';
  }
  const motion=key==='甘寧:百騎劫營'?'forward':/急襲|快攻|追擊|突襲/.test(role)?'swift':/重擊|重斬|重斧|重衛|強擊/.test(role)?'heavy':/守|防|禦|扼/.test(role)?'brace':/奇襲|設伏|伏擊|機變|應變/.test(role)?'flank':/統|號|軍紀/.test(role)?'command':'steady';
  const secondary=p.hero==='龐統'&&/焰/.test(n)?'phoenix':['blade','sword','spear','breath','shield'].includes(theme)?(/山|隘|關|城|寨/.test(role)?'wall':/水|渡/.test(role)?'skiff':/西涼|精銳|騎/.test(role)?'banner':/護|援|從/.test(role)?'oath':/統|領|軍/.test(role)?'banner':null):null;
  const motions={forward:'直接正向前進施放，完成後退回原位。',swift:'步勢較快，短促換位後出手。',heavy:'先沉肩提兵器，再以較厚重的落勢命中。',brace:'穩住站位後迎擊，回收動作較短。',flank:'先側移誘敵，再轉向切入。',command:'先以號令起勢，再帶出效果。',steady:'以穩定的出招與收勢呈現。'};
  return {theme,motion,secondary,description:descriptions[theme]+(theme==='bespoke'||theme==='passive'?'':motions[motion])+(secondary?' '+descriptions[secondary]:''),weaponKind:p.weaponKind||'hit',weaponLabel:w,reviewKey:key};
 }
 return {resolve,descriptions,exact};
})();
