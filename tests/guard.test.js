'use strict';
const test = require('node:test');
const assert = require('node:assert/strict');
const {rooms,credentials,diagnostic} = require('../lib/guard');
const maps = [{mapid:'7',mapIsCurrentMap:true}];
const areas = [0,2].map(zoneid=>({mapid:7,zoneid}));
const choices = areas.map(id=>({id}));
test('zero, order, duplicates',()=>assert.equal(rooms(maps,areas,[...choices,choices[0]]),'0,2'));
for(const [title,m,a,c] of [
  ['no map',[],areas,choices],['two active maps',maps.concat(maps),areas,choices],
  ['old map',[{mapid:'8',mapIsCurrentMap:true}],areas,choices],
  ['deleted room',maps,areas.slice(1),choices],['empty',maps,areas,[]],
  ['invalid',maps,areas,[{id:{mapid:7,zoneid:'0,2'}}]]
]) test(title,()=>assert.throws(()=>rooms(m,a,c)));
test('allowlisted session',()=>assert.deepEqual(Object.keys(credentials({password:'secret'})),['uid','user_access_token','tokenExpiresAt']));
test('T50 diagnostic',()=>{
 for(const deviceClass of ['cuoipb','elrxgb']){
  const d=diagnostic({deviceClass,token:'secret',is950type_V2:()=>true},maps,areas);
  assert.ok(d.T50ProOmni && d.V2 && d.pieces===2);
  assert.ok(!JSON.stringify(d).includes('secret'));
 }
});
test('no device',()=>assert.equal(diagnostic().V2,null));
test('version and lock',()=>{
 const a=require('../app.json'),b=require('../.homeycompose/app.json');
 assert.equal(a.id,b.id);assert.equal(a.version,'0.1.0');
 assert.deepEqual(require('../package.json').dependencies,require('../package-lock.json').packages[''].dependencies);
});

test('driver with simulated V2 and V1 transports',async()=>{
 const Module=require('node:module');
 const original=Module._load;
 let Device;
 try {
   Module._load=function(id,...args){
     if(id==='homey') return {Device:class {}};
     if(id==='../../lib/ecovacsApi') return {};
     return original.call(this,id,...args);
   };
   Device=require('../drivers/deebot/device');
 } finally { Module._load=original; }
 const d=new Device(), calls=[];
 d.getStoreValue=k=>({maps,areas})[k];
 d.getAvailable=()=>true;
 d.vacbot={is950type_V2:()=>true,run:(...args)=>calls.push(args)};
 await d.flowActionCleanZones({zone01:choices[0],zone02:choices[1]});
 assert.deepEqual(calls.pop(),['SpotArea','0,2',1]);
 d.vacbot.is950type_V2=()=>false;
 await d.flowActionCleanZone(choices[0]);
 assert.deepEqual(calls.pop(),['SpotArea','start','0',1]);
 await assert.rejects(d.flowActionRawCommand('Clean'));
 d.getAvailable=()=>false;
 await assert.rejects(d.flowActionCleanZone(choices[0]));
 assert.equal(calls.length,0);
 d.getAvailable=()=>true;
 d.vacbot.run=()=>false;
 await assert.rejects(d.flowActionCleanZone(choices[0]));
});
