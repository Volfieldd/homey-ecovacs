'use strict';
const {randomUUID}=require('node:crypto');
function active(d){
 const maps=(d.getStoreValue('maps')||[]).filter(m=>[true,1,'1'].includes(m.mapIsCurrentMap));
 return maps.length===1 && maps[0].mapid!=null ? String(maps[0].mapid):null;
}
function rect(v){
 if(!Array.isArray(v)||v.length!==4||!v.every(x=>Number.isSafeInteger(x)&&Math.abs(x)<=100000)) throw Error('Coordonnées invalides');
 const [a,b,c,e]=v;
 if(a===c||b===e) throw Error('Rectangle vide');
 return [Math.min(a,c),Math.max(b,e),Math.max(a,c),Math.min(b,e)];
}
function list(d){return (d.getStoreValue('rectangles')||[]).filter(z=>z.map===active(d))}
async function edit(d,b){
 const map=active(d);
 if(!map||map!==b.map) throw Error('Carte modifiée');
 const all=d.getStoreValue('rectangles')||[];
 if(b.remove){
   if(!list(d).some(z=>z.id===b.remove)) throw Error('Zone inconnue');
   await d.setStoreValue('rectangles',all.filter(z=>z.id!==b.remove));
 }else{
   const name=typeof b.name==='string'?b.name.trim().normalize('NFC'):'';
   if(!name||name.length>64||list(d).some(z=>z.name.toLowerCase()===name.toLowerCase())) throw Error('Nom manquant ou déjà utilisé');
   await d.setStoreValue('rectangles',[...all,{map,id:randomUUID(),name,coords:rect(b.coords)}]);
 }
 return list(d);
}
function target(d,id){
 const z=list(d).find(z=>z.id===id);
 if(!z||!d.vacbot?.is950type_V2()||d.vacbot.hasCustomAreaCleaningMode?.()===false) throw Error('Zone indisponible sur cette carte ou ce robot');
 return rect(z.coords).join(',');
}
module.exports={active,list,edit,target,rect};
