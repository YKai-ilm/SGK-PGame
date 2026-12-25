'use strict';
// Shared by the Swallow build and its shop checks. The Defense source stays unchanged.
module.exports=function apply(source){
 const old="const localRetail=city=>swallow()&&['許昌','許都','xuchang'].includes(city)?xuchangRetail:null;";
 if(!source.includes(old))throw Error('Town shop local retail hook changed');
 return source.replace('authored.chapter<=20','authored.chapter<=25').replace(old,"const localRetail=city=>!swallow()?null:(window.FivePassesUI?.retail(city)||window.UnificationUI?.retail(city)||window.EmptyCityEpisode?.retail(city)||window.CityInteriorUI?.retail(city)||(['許昌','許都','xuchang'].includes(city)?xuchangRetail:null));")
 .replace("function horseStock(city){if(faction()!=='蜀')return [];","function horseStock(city){if(faction()!=='蜀')return [];const local=swallow()&&(window.FivePassesUI?.retail(city)||window.UnificationUI?.retail(city)||window.EmptyCityEpisode?.retail(city)||window.CityInteriorUI?.retail(city));if(local?.horse)return [{id:'mount:'+local.horse,name:local.horse,slot:'mount',price:mountPrices[local.horse]}];");
};
