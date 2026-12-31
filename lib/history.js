'use strict';
const jobs=new WeakMap(),queues=new WeakMap();
function update(d,fn){
 const next=(queues.get(d)||Promise.resolve()).then(async()=>{
   const rows=fn(d.getStoreValue('missions')||[]);
   if(!rows)return;
   await d.setStoreValue('missions',rows.slice(0,100));
   const last=rows[0];
   await Promise.all([['mission_seconds',last.seconds],['mission_area',last.area??null],['mission_target',last.target],['mission_end',new Date(last.end).toISOString()]].map(([k,v])=>d.setCapabilityValue(k,v)));
 }).catch(()=>d.error('Historique indisponible'));
 queues.set(d,next);
 return next;
}
function observe(d,s,target){
 if(!d.setStoreValue)return;
 if(s?.robot==='cleaning'&&!s.paused&&!jobs.has(d)) jobs.set(d,{start:Date.now(),target:target||'Non identifiée'});
 if(s?.robot!=='idle'||s.paused||!jobs.has(d))return;
 const job=jobs.get(d); jobs.delete(d);
 const end=Date.now();
 const result=update(d,rows=>[{...job,end,seconds:Math.round((end-job.start)/1000)},...rows]);
 d.homey?.setTimeout(()=>{try{d.vacbot?.run('GetCleanLogs')}catch{}},15000);
 return result;
}
function logs(d,logs){
 const l=logs?.[0];
 if(!Number.isFinite(l?.squareMeters)||l.squareMeters<0)return;
 return update(d,rows=>{
  const last=rows[0];
  if(!last||!(l.timestamp*1000>=last.start-2000 && l.timestamp*1000<=last.end+2000))return;
  return [{...last,area:l.squareMeters},...rows.slice(1)];
 });
}
module.exports={observe,logs};
