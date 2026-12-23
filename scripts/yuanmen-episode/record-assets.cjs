'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto'),sharp=require('sharp');
const names=require('../prepare-yuanmen-assets.cjs').names;
const prompts=[
 '1024×1536直幅小沛郊外議和轅門。參照既有小沛城與雒城中軍營暖色日光、細緻半寫實斜俯視畫風。中央淨空射道、遠處木轅門及直立畫戟、左側開口米色中軍帳、下方清楚回城路口；平原柳樹農田，無人物、文字或介面。此為臨時議和營，非永久關城。',
 '1024×1536直幅議和中軍帳室內。沿轅門米色帳篷及既有雒城室內風格，白天明亮、斜俯視。後方主位矮桌與落地席墊，左右客位矮桌，中央淨空地面，下方帳門同視角連續接地。無人物、無文字，家具全部落地，不在地板下嵌平視外景。',
 '1536×1024橫幅轅門引弓事件圖。與議和轅門相同射道、帳篷與柳林。呂布在近左側引弓，左手持弓右手拉弦到面頰，一支箭瞄準遠處畫戟小枝；劉備、關羽、張飛、紀靈皆在射線後側兩旁。明亮日光、不含文字、魔法或戰鬥傷亡，不作可走地圖。',
 '1536×1024橫幅轅門中戟事件圖。反向鏡位，近處右方畫戟小枝中一箭，遠後方呂布已放箭，兩旁觀者遠離射道。沿用木轅門、柳林、明亮繪畫風格。另修正箭向：箭尾朝後左射手方向，箭頭在右方戟小枝，不射中木桿或人物；保留原構圖、單箭、不加文字。'
];
(async()=>{const rows=[];for(let i=0;i<names.length;i++){const file='originals/'+names[i]+'.png',b=fs.readFileSync(path.join(__dirname,file)),m=await sharp(b).metadata();rows.push({file,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex'),width:m.width,height:m.height,kind:i<2?'可走場景':'事件插畫',prompt:prompts[i]});}
 fs.writeFileSync(path.join(__dirname,'素材來源.json'),JSON.stringify({date:'2026-12-24',tool:'image_gen',styleReferences:['scripts/handbook-world-scenes/xiaopei-town.webp','scripts/handbook-world-scenes/luocheng-field-hq.webp'],source:'本對話逐圖生成；中戟圖另修箭向，原始PNG保留。',publication:'同尺寸WebP品質88；PNG及來源檔不進玩家離線包。',images:rows},null,2));})();
