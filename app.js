'use strict';

const Homey			= require('homey');

global.DeviceAPI	= null;

class Deebot extends Homey.App {

	async onInit() {
		global.appdebug = global.libdebug = global.verbose = global.wrap = global.autorefresh = false;
        process.env.NODE_ENV = 'production';
        await this._initFlowActions();
		await this._initFlowTriggers();
		await this._initFlowConditions();
	}

	// =======================================================================================================================================================================================
	// FLOW ACTIONS
	// =======================================================================================================================================================================================	
	async _initFlowActions() {
        const zones=require('./lib/zones'), rooms=require('./lib/rooms');
        for(const id of ['custom_rect','room_repeat']){
          const rect=id==='custom_rect';
          this.homey.flow.getActionCard(id)
            .registerArgumentAutocompleteListener('target',async(q,{device})=>{
              const options=rect?zones.list(device).map(({name,id})=>({name,id})):device.getAutocompleteZoneList(true);
              return options.filter(o=>o.name.toLowerCase().includes(q.toLowerCase()));
            })
            .registerRunListener(async({device,target,passes})=>
              rooms.start(device,rect?[]:[target],8000,Number(passes),rect?target.id:null));
        }
		this.homey.flow.getActionCard('clean').registerRunListener(async (args, state) => {
			return await args.device.flowActionClean();
		});

		this.homey.flow.getActionCard('stop').registerRunListener(async (args, state) => {
			return await args.device.flowActionStop();
		});

		this.homey.flow.getActionCard('charge').registerRunListener(async (args, state) => {
			return await args.device.flowActionCharge();
		});

		this.homey.flow.getActionCard('park').registerRunListener(async (args, state) => {
			return await args.device.flowActionPark();
		});

		this.homey.flow.getActionCard('pause_on').registerRunListener(async (args, state) => {
			return await args.device.flowActionPauseOn();
		});

		this.homey.flow.getActionCard('pause_off').registerRunListener(async (args, state) => {
			return await args.device.flowActionPauseOff();
		});

		this.homey.flow.getActionCard('empty_dustbin').registerRunListener(async (args, state) => {
			return await args.device.flowActionEmptyDustbin();
		});

		this.homey.flow.getActionCard('wash_mop_start').registerRunListener(async (args, state) => {
			return await args.device.flowActionCleanMop();
		});

		this.homey.flow.getActionCard('wash_mop_start').registerRunListener(async (args, state) => {
			return await args.device.flowActionWashMopStart();
		});

		this.homey.flow.getActionCard('wash_mop_stop').registerRunListener(async (args, state) => {
			return await args.device.flowActionWashMopStop();
		});

		this.homey.flow.getActionCard('dry_mop_start').registerRunListener(async (args, state) => {
			return await args.device.flowActionDryMopStart();
		});

		this.homey.flow.getActionCard('dry_mop_stop').registerRunListener(async (args, state) => {
			return await args.device.flowActionDryMopStop();
		});

		this.homey.flow.getActionCard('airdrying_on').registerRunListener(async (args, state) => {
			return await args.device.flowActionAirdryingOn();
		});

		this.homey.flow.getActionCard('airdrying_off').registerRunListener(async (args, state) => {
			return await args.device.flowActionAirdryingOff();
		});

		this.homey.flow.getActionCard('wash_mop_on').registerRunListener(async (args, state) => {
			return await args.device.flowActionWashMopOn();
		});

		this.homey.flow.getActionCard('wash_mop_off').registerRunListener(async (args, state) => {
			return await args.device.flowActionWashMopOff();
		});

		this.homey.flow.getActionCard('raw_command').registerRunListener(async (args, state) => {
			return await args.device.flowActionRawCommand( args.command );
		});

		this.homey.flow.getActionCard('clean_zone')
			.registerRunListener(async (args, state) => {
				return await args.device.flowActionCleanZone( args.zone );
			})
			.registerArgumentAutocompleteListener('zone', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});

		this.homey.flow.getActionCard('clean_zones')
			.registerRunListener(async (args, state) => {
				return await args.device.flowActionCleanZones( args );
			})
			.registerArgumentAutocompleteListener('zone01', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			})
			.registerArgumentAutocompleteListener('zone02', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			})
			.registerArgumentAutocompleteListener('zone03', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			})
			.registerArgumentAutocompleteListener('zone04', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			})
			.registerArgumentAutocompleteListener('zone05', async (query, args) => {
				const zoneList = args.device.getAutocompleteZoneList(true);
				return zoneList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});

		this.homey.flow.getActionCard('set_map')
			.registerRunListener(async (args, state) => {
				return await args.device.flowActionSetMap( args.map );
			})
			.registerArgumentAutocompleteListener('map', async (query, args) => {
				const mapList = args.device.getAutocompleteMapList(true);
				return mapList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});

		this.homey.flow.getActionCard('suction_power').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetCleanSpeed( args.suction_power );
		});

		this.homey.flow.getActionCard('water_flow_value').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetWaterFlowValue( args.value );
		});

		this.homey.flow.getActionCard('water_flow_level').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetWaterFlowLevel( args.level );
		});

		this.homey.flow.getActionCard('work_mode').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetWorkMode( args.mode );
		});

		this.homey.flow.getActionCard('sweep_mode').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetSweepMode( args.mode );
		});

		this.homey.flow.getActionCard('clean_count_mode').registerRunListener(async (args, state) => {
			return await args.device.flowActionSetCleanCountpMode( args.mode );
		});

		try{
		this.homey.flow.getActionCard('get_map_image')
			.registerRunListener(async (args, state) => {
				return await args.device.flowActionGetMapImage( args.map );
			})
			.registerArgumentAutocompleteListener('map', async (query, args) => {
				const mapList = args.device.getAutocompleteMapList(true);
				return mapList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});
		}catch(error){}
	}

	// =======================================================================================================================================================================================
	// FLOW TRIGGERS
	// =======================================================================================================================================================================================	
	async _initFlowTriggers() {
		
	}

	// =======================================================================================================================================================================================
	// FLOW CONDITIONS
	// =======================================================================================================================================================================================	
	async _initFlowConditions() {
		this.homey.flow.getConditionCard('map_active')
			.registerRunListener(async (args, state) => {
				return (args.device.isMapActive(args.map));
			})
			.registerArgumentAutocompleteListener('map', async (query, args) => {
				const mapList = args.device.getAutocompleteMapList();
				return mapList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});

		this.homey.flow.getConditionCard('state_charge')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('state_charge') == args.state);
			})

		this.homey.flow.getConditionCard('state_device')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('state_device') == args.state);
			})

		this.homey.flow.getConditionCard('state_station')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('state_station') == args.state);
			})

		this.homey.flow.getConditionCard('water_flow_level')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('water_flow_level') == args.level);
			})

		this.homey.flow.getConditionCard('water_flow_value')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('water_flow_value') == args.value);
			})

		this.homey.flow.getConditionCard('suction_power')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('suction_power') == args.value);
			})

		this.homey.flow.getConditionCard('work_mode')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('work_mode') == args.value);
			})

		this.homey.flow.getConditionCard('sweep_mode')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('sweep_mode') == args.value);
			})

		this.homey.flow.getConditionCard('clean_count_mode')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('clean_count_mode') == args.value);
			})

		this.homey.flow.getConditionCard('error_code')
			.registerRunListener(async (args, state) => {
				return (args.device.getCapabilityValue('error_code') == args.errorCode.id);
			})
			.registerArgumentAutocompleteListener('errorCode', async (query, args) => {
				const errorCodeList = args.device.getAutocompleteErrorCodeList();
				return errorCodeList.filter((result) => { 
					return result.name.toLowerCase().includes(query.toLowerCase());
				});
			});

	}

	// =======================================================================================================================================================================================
	// APP
	// =======================================================================================================================================================================================	
	deleteLogs() {
		return true;
	}

	getLogs() {
		return this.homey.drivers.getDriver('deebot').getDevices().map(d =>
            require('./lib/guard').diagnostic(d.vacbot, d.getStoreValue('maps'), d.getStoreValue('areas')));
	}

	// log() {
	// 	console.log.bind(this, new Date(new Date().getTime() + (new Date().getTimezoneOffset() * 60 * 1000)).toLocaleString('en-US', { day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: this.homey.clock.getTimezone(), hour12: false }).replace(',', '') + " [log] [App]").apply(this, arguments);
	// }

	// error() {
	// 	console.error.bind(this, new Date(new Date().getTime() + (new Date().getTimezoneOffset() * 60 * 1000)).toLocaleString('en-US', { day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: this.homey.clock.getTimezone(), hour12: false }).replace(',', '') + " [err] [App]").apply(this, arguments);
	// }

}

module.exports = Deebot;
