'use strict';
const {createHash}=require('node:crypto');
const guard=require('./guard');
const key=a=>JSON.stringify([String(a.mapid),String(a.zoneid)]);
const robot=d=>createHash('sha256').update(String(d.getData().id)).digest('hex');
function list(d){
  const aliases=d.getStoreValue('aliases') || {};
  const maps=d.getStoreValue('maps') || [];
  return (d.getStoreValue('areas') || []).map(a=>({
    key:key(a), map:maps.find(m=>String(m.mapid)===String(a.mapid))?.name || String(a.mapid),
    zone:String(a.zoneid), name:a.name || 'Pièce '+a.zoneid, alias:aliases[key(a)] || ''
  }));
}
async function save(d, entries){
  if(!Array.isArray(entries) || !entries.length) throw Error('Aucune pièce');
  const current=list(d), aliases={...d.getStoreValue('aliases')};
  if(entries.length!==current.length || new Set(entries.map(e=>e.key)).size!==entries.length)
    throw Error('Actualisez la liste');
  const used=new Set();
  for(const entry of entries){
    const row=current.find(a=>a.key===entry.key);
    if(!row || typeof entry.alias!=='string') throw Error('Pièce inconnue');
    const alias=entry.alias.trim().normalize('NFC');
    if(alias.length>64 || /[\x00-\x1f]/.test(alias)) throw Error('Alias invalide');
    const label=JSON.stringify([JSON.parse(row.key)[0],(alias || row.name).toLowerCase()]);
    if(used.has(label)) throw Error('Noms identiques sur cette carte');
    used.add(label);
    if(alias) aliases[row.key]=alias;
    else delete aliases[row.key];
  }
  await d.setStoreValue('aliases',aliases);
  return true;
}
const pending=new WeakMap();
function observe(d,state){
  const job=pending.get(d);
  require('./history').observe(d,state,job?.target);
  if(job && job.bot===d.vacbot && state?.robot==='cleaning' && !state.paused) job.resolve(true);
}
async function start(d,choices,timeout=8000,passes=1,rectangle=null){
  if(pending.has(d)) throw Error('Démarrage déjà en attente');
  const bot=d.vacbot;
  if(![1,2].includes(passes)) throw Error('Passages invalides');
  const zones=require('./zones');
  const ids=rectangle?zones.target(d,rectangle):guard.rooms(d.getStoreValue('maps'),d.getStoreValue('areas'),choices);
  if(!bot || !d.getAvailable()) throw Error('Robot indisponible');
  const v2=bot.is950type_V2();
  const state=d.getCapabilityValue('state_device');
  if(!state || state==='cleaning' || d.getCapabilityValue('clean')===true)
    throw Error('État inconnu ou nettoyage déjà en cours');

  let timer,poll;
  try {
    return await new Promise((resolve,reject)=>{
      const target=rectangle?zones.list(d).find(z=>z.id===rectangle).name:
        choices.map(c=>list(d).find(r=>r.key===key(c.id))).map(r=>r.alias||r.name).join(', ');
      pending.set(d,{bot,resolve,target});
      timer=setTimeout(()=>reject(Error('Démarrage non confirmé. Vérifiez le robot avant de réessayer.')),timeout);
      poll=setTimeout(()=>{
        try { bot.run(v2?'GetWorkState':'GetCleanState'); } catch { /* wait for push */ }
      },Math.floor(timeout/2));
      if(!bot.run(rectangle?'CustomArea':'SpotArea',...(v2?[ids,passes]:['start',ids,passes]))) reject(Error('Commande non transmise'));
    });
  } finally {
    pending.delete(d);
    clearTimeout(timer); clearTimeout(poll);
  }
}
module.exports={key,robot,list,save,start,observe};
