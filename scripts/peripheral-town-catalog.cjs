'use strict';
// New side towns do not advance or gate the main story. Roads remain the game's existing roads.
const rows=[
 ['beihai','北海',5,'青州沿海平原，穀倉、果樹與青石井，遠處平坦田野','青州的糧車常從平原與東海兩路往來。城內井水供街坊取用，別把貨車停在井邊。','太守府'],
 ['shouchun','壽春',7,'淮河平原，城牆右側細渠與穀運碼頭，柳樹','淮水的糧船在城邊靠岸，搬運走側巷，客商仍從南門進城。','城主府'],
 ['hefei','合肥',12,'江淮交通城，石橋小渠、結實城牆、整齊貨棧','往來建業與壽春的商旅常在此換馬。橋邊只供通行，貨物送進貨棧。','縣衙'],
 ['lujiang','廬江',12,'江北水鄉，坡地灰瓦街坊、蓮池與小運貨埠頭','江邊貨物先收入倉，再由街坊分送。客棧與驛站都在主街，役所另有門戶。','太守府'],
 ['hongnong','弘農',4,'黃土河谷城，夯土城牆、梯田與山道驛馬','西行商旅在這裡查車補水；出了城再循官道走，別把田埂當近路。','太守府'],
 ['yiyang','宜陽',4,'洛水山谷小城，沿山清渠、石砌緩坡與小磨坊','城裡的水渠繞著坡地走。磨坊取水與居民取水分開，河邊石路通向主街。','縣衙'],
 ['yanmen','雁門',5,'北方山地城，厚實石牆、坡地街道、松柏、遠山，無營帳','山口風大，城內有固定客棧與馬廄。過路人先在驛站問清道路，再從城門出去。','太守府'],
 ['shuofang','朔方',5,'北疆草原河岸城，黃土牆、蓄水井、草場馬廄、稀疏楊樹','城外草場寬，取水卻得靠城中的井。行旅補足飲水，再沿驛路走。','太守府'],
 ['jiangxia','江夏',12,'江河交會港城，臨水貨棧、石階埠頭、葦草和柳樹','江面渡船與城內驛站各管一段路。要買物資進鋪子，別在碼頭擋著搬運。','太守府'],
 ['yuzhang','豫章',12,'南方湖河平原城，柳蔭水道、小石橋、荷池、屋舍青灰','雨後石橋濕滑，裝貨的車走主街。住戶辦事找役所，商旅投宿找客棧。','太守府'],
 ['kuaiji','會稽',12,'江南丘陵水城，竹林、潺潺水渠、桑樹園與石橋','這裡沿溪種桑，巷口有修補竹器的住戶。各店各有門面，沿主街就能找到。','太守府'],
 ['jianan','建安',12,'東南山林城，竹木、茶坡、灰瓦木屋與石階，城中道路不陡','山路帶來的茶葉和木料在城內轉手。雨天先問驛丞路況，別急著踏濕石出山。','縣衙'],
 ['wuling','武陵',13,'荊南山水城，溪岸石牆、桃樹、木作坊和緩坡','溪邊木作坊白日忙，入夜便安靜。城務歸役所，山路的近況可問驛丞。','太守府'],
 ['lingling','零陵',13,'荊南雙水河谷城，石橋、柳影、青山、糧倉','河谷風潮，旅人先把衣物晾乾。城門內的店鋪供日常所需，沿街可以原路走回。','太守府'],
 ['nanhai','南海',13,'南方海港城，開闊貨埠、少量棕櫚、榕樹、灰瓦漢式城鎮，暖光','海貨在埠頭驗收後才送入城。客棧收留遠客，驛站照看陸路來的馬匹。','太守府'],
 ['jiangzhou','江州',14,'兩江山城，石砌台地、緩階街巷、江岸貨埠、綠樹','城內依台地築路，挑擔的人走緩坡。江貨與山貨在街市會合，別堵住石階。','縣衙'],
 ['jiangyang','江陽',14,'川南江邊城，酒甕貨棧、竹林、沿岸石街、古榕','江船帶來貨物，也帶來遠處消息。酒甕放在貨棧，辦戶籍的事還得去役所。','太守府'],
 ['miansi','綿虒',14,'岷江山谷小城，深色岩牆、木橋清溪、山林、石基民居','山溪水急，木橋旁留著挑夫休腳的空地。驛站能問路，街坊不替軍中傳令。','縣衙'],
 ['zhuti','朱提',19,'西南高地城，紅土坡、灰瓦木屋、石基、礦料貨車與竹叢','礦料進城後先送貨棧，別在主街翻車卸貨。城中仍是普通店鋪，沒有神兵買賣。','縣衙'],
 ['jianning','建寧',19,'南中盆地城，紅土城牆、榕樹、水井、漢式屋舍混石基木構','盆地商旅到這裡補糧換馬，市井與軍務各行其道。若只是路過，也可安心投宿。','太守府'],
 ['yunnan','雲南',19,'西南高原城，遠山湖色、紅土石路、灰瓦木樓、松樹','早晚山風冷，旅人多在客棧歇一夜。城中貨架賣的是日用裝備，並非珍稀寶物。','縣衙'],
 ['tianshui','天水',20,'隴右河谷城，土石台基、灰瓦庭院、渠水、楊柳、黃土丘陵','河谷的水引進城內，井邊和貨道分開使用。往來隴右的行旅在此查問道路。','太守府'],
 ['anding','安定',20,'隴右黃土台地城，厚土牆、榆樹、小蓄水池、馬廄和糧倉','糧倉和客棧分在街道兩側，車馬不得堵井。城務照常辦理，軍令須另向主官查問。','太守府'],
 ['jincheng','金城',20,'西北黃河谷地城，遠處大河、柳樹與夯土石基、皮貨棚、井','沿河有柳蔭可歇腳，入城的貨先送店家。要翻山還是循河，先向驛丞問明。','太守府'],
 ['wuwei','武威',20,'河西綠洲城，沙色城牆、灌溉渠、楊樹、葡萄架、寬闊驛馬院','綠洲的渠水要留給人畜和田地。驛站備有行旅用馬，遠行前記得補齊物資。','太守府']
];
const points=[['主官',25,18],['役所',72,23],['客棧',81,46],['驛站',64,67],['武器店',12,40],['防具店',32,39],['道具店',17,70],['民居',51,26],['編輯所',25,55]];
const basePrompt='Use case: historical-scene. Portrait 1024x1536 full game background. Warm bright daytime Han-era Chinese town, high oblique overhead miniature illustration, natural gray tile timber houses, warm plaster, realistic hand-painted materials and soft shadows, greenery, readable paths. Exactly one OPEN main city gate at bottom center, walkable street extends into city, no people or text or UI or signs. Nine separate reachable building doors, naturally staggered along streets with clear ground for later labels: official courtyard upper-left at 25% x/18% y; separate records office upper-right at 72/23; family home upper-center at 51/26; blacksmith middle-left 12/40; armor shop beside it 32/39; inn with awning middle-right 81/46; small registry office lower-left 25/55; horse post lower-right 64/67; provisions store near lower-left gate 17/70. Main exit bottom 50/93. Keep buildings in consistent human scale, not a giant palace. Foreground gate must have an actual opening and continuous ground, not closed doors. No tents, modern objects, fixed characters, lettering, or photorealism. A coherent inhabited city, not a collection of disconnected buildings. Vary natural geography and street shape while retaining this legible facility layout. ';
module.exports={towns:rows.map(([id,name,chapter,theme,line,office],i)=>({id,name,chapter,theme,line,office,image:'周邊城池場景/'+name+'城內-v1.png',points:points.map(([label,x,y])=>[label==='主官'?office:label,x,y,label==='主官'?'office':label]),weapons:i%2?['sword','lance','halberd','fan','staff']:['blade','spear','axe','bow'],prompt:basePrompt+'This is '+name+'城內. Local identity: '+theme+'.'}))};
