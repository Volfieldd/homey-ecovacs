const test=require('node:test'),assert=require('node:assert/strict');
const zones=require('../lib/zones'),history=require('../lib/history'),rooms=require('../lib/rooms');
function fake(){
 const data={maps:[{mapid:'A',mapIsCurrentMap:true}]};
 return {data,getStoreValue:k=>data[k],setStoreValue:async(k,v)=>data[k]=v,setCapabilityValue:async(k,v)=>data[k]=v,getCapabilityValue:k=>k==='state_device'?'idle':false,getAvailable:()=>true,vacbot:{is950type_V2:()=>true}};
}
const area={map:'A',name:'Table',coords:[10,-50,-250,500]};
test('coordinates',()=>{
 assert.deepEqual(zones.rect(area.coords),[-250,500,10,-50]);
 for(const x of [[0,0,0,2],[null,1,2,3],[0,1,2,Infinity],[]])assert.throws(()=>zones.rect(x));
});
test('stale map, duplicate, deleted',async()=>{
 const d=fake(),[z]=await zones.edit(d,area);
 await assert.rejects(zones.edit(d,area));
 d.data.maps[0].mapid='B';
 assert.throws(()=>zones.target(d,z.id));
 d.data.maps[0].mapid='A';
 await zones.edit(d,{map:'A',remove:z.id});
 assert.throws(()=>zones.target(d,z.id));
});
test('double pass with confirmation',async()=>{
 const d=fake(),[z]=await zones.edit(d,area);
 d.vacbot.run=(...args)=>{assert.deepEqual(args,['CustomArea','-250,500,10,-50',2]);rooms.observe(d,{robot:'cleaning'});return true};
 await assert.rejects(rooms.start(d,[],100,3,z.id));
 await rooms.start(d,[],100,2,z.id);
 await history.observe(d,{robot:'idle'});
 assert.equal(d.data.mission_target,'Table');
 assert.equal(d.data.mission_area,null);
 await history.logs(d,[{timestamp:1,squareMeters:10}]);
 assert.equal(d.data.mission_area,null);
 await history.logs(d,[{timestamp:Date.now()/1000,squareMeters:7}]);
 assert.equal(d.data.mission_area,7);
});
