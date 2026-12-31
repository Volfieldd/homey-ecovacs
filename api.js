const rooms=require('./lib/rooms');
module.exports = {
	async saveAliases({homey,body}) {
        const d=homey.drivers.getDriver('deebot').getDevices().find(d=>rooms.robot(d)===body.robot);
        if(!d) throw Error('Robot inconnu');
        return rooms.save(d,body.entries);
    },
	async getLogs({ homey }) {
		const result = await homey.app.getLogs();
		return homey.drivers.getDriver('deebot').getDevices().map((d,i)=>({
          ...result[i], robot:rooms.robot(d), rooms:rooms.list(d)
        }));
	},
	// delete logs
	async deleteLogs({ homey }) {
		const result = await homey.app.deleteLogs();
		return result;
	}
};
