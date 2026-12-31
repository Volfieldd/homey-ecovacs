const rooms=require('./lib/rooms');
const zones=require('./lib/zones');
function find(homey,id){
 const device=homey.drivers.getDriver('deebot').getDevices().find(d=>rooms.robot(d)===id);
 if(!device) throw Error('Robot inconnu');
 return device;
}
module.exports = {
 async editZone({homey,body}){return zones.edit(find(homey,body.robot),body)},
 async floor({homey,query}){
   const d=find(homey,query.robot),map=zones.active(d);
   if(!map||map!==query.map) throw Error('Carte inactive');
   return {image:d.mapImages?.find(m=>String(m.mapId)===map)?.mapImage||null};
 },
	async saveAliases({homey,body}) {
        const d=homey.drivers.getDriver('deebot').getDevices().find(d=>rooms.robot(d)===body.robot);
        if(!d) throw Error('Robot inconnu');
        return rooms.save(d,body.entries);
    },
	async getLogs({ homey }) {
		const result = await homey.app.getLogs();
		return homey.drivers.getDriver('deebot').getDevices().map((d,i)=>({
          ...result[i], robot:rooms.robot(d), rooms:rooms.list(d),map:zones.active(d),zones:zones.list(d),missions:d.getStoreValue("missions")||[]
        }));
	},
	// delete logs
	async deleteLogs({ homey }) {
		const result = await homey.app.deleteLogs();
		return result;
	}
};
