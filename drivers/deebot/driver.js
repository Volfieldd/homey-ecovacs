'use strict';
const {credentials} = require('../../lib/guard');

const { Driver }	= require('homey');
const { randomUUID } = require('node:crypto');

const crypto = require('crypto');
const tools = require('../../lib/tools');
const ecovacsApi = require('../../lib/ecovacsApi');
let continent;

const VacuumDevice = require('./device');
class VacuumDriver extends Driver {

	async onInit() {


	}

	onMapDeviceClass(device) {
		return VacuumDevice;
	}

	async onPair(session) {
		this.accountData = {
			email: '',
			password: '', country: 'fr', remember: false,
			deviceId: await this.createDeviceId()
		};

		let devices = this.getDevices();
		if (devices != undefined && devices.length > 0) {
			this.accountData.email = devices[0].getStoreValue('email');
		}

		this.deviceApi = null;

		session.setHandler("accountChanged", async (data) => {
            return await this.onAccountChanged(data);
        });

        session.setHandler("getAccount", async () => {


            return {email:this.accountData.email, country:this.accountData.country};
        });

		session.setHandler("pincode", async (pincode) => {
            return await this.onPincode(session, pincode);
		});

         session.setHandler('showView', async (view) => {
            return await this.onShowView(session, view);
        });

		session.setHandler("list_devices", async () => {
			return await this.onListDevices(session);
		});
	}

	async onRepair(session, device) {


		this.accountData = {
			email: '',
			password: '', country: 'fr', remember: false,
			deviceId: await this.createDeviceId() //device.getStoreValue('deviceId')
		};
		if (device.getStoreValue('email')) {
			this.accountData.email = device.getStoreValue('email');
		}
		this.accountData.country = device.getStoreValue('country') || 'fr';
		// if (typeof this.accountData.deviceId != 'string' || this.accountData.deviceId.length == 0) {
		// 	this.accountData.deviceId = await this.createDeviceId();
		// }

		this.deviceApi = null;

		session.setHandler("accountChanged", async (data) => {
            return await this.onAccountChanged(data);
        });

        session.setHandler("getAccount", async () => {


            return {email:this.accountData.email, country:this.accountData.country};
        });

		session.setHandler("pincode", async (pincode) => {
            return await this.onPincode(session, pincode);
		});

         session.setHandler('showView', async (view) => {
            return await this.onShowView(session, view);
        });

		session.setHandler("list_devices", async () => {
			return await this.onUpdateDevice(session, device);
		});

	}

	async onAccountChanged(data){


        if (data.email){
            this.accountData.email = data.email;
        }
        this.accountData.country = data.country || 'fr';
        this.accountData.remember = data.remember === true;
        if (typeof data.password === 'string'){
            this.accountData.password = data.password;
        }
        return true;
    }

	async onPincode(session, pincode){

		// The pincode is given as an array of the filled in values
		let code = pincode.join("");
		try{
			await this.deviceApi.verifyDevice(code);
			return true;
		}
		catch (error){


			throw Error('Code invalide ou expiré');
		}
	}

	async onShowView(session, view){
		if (view === 'check_account') {


			try{
				this.deviceApi = await ecovacsApi.getApi(this.accountData.deviceId, this.accountData.country);
				// await this.deviceApi.connect(this.accountData.email, ecovacsApi.getPasswordHash(this.accountData.password));
				await this.deviceApi.connect(this.accountData.email, this.accountData.password);
				await session.showView("list_devices");
			}
			catch(error){

				if (!(error.name === 'DeviceVerificationRequired')) {
					await session.showView("account_error");
				}
				else{
					await this.deviceApi.requestDeviceVerificationCode();
					await session.showView("pincode");
				}
			}
		}
	}

	async onListDevices(){
		let devicesList = await this.deviceApi.devices();

		let devices = devicesList
			.filter((device) => device.product_category === 'DEEBOT')
			.map((device) => {
				return {
					name: device.deviceName,
					data: {
						id: device.did
					},
					store: {
						deviceId: this.accountData.deviceId,
						api: credentials(this.deviceApi),
                        country: this.accountData.country,
						geo: this.deviceApi.continent,
						vacuum: device,
						email: this.accountData.email,
						password: this.accountData.remember ? this.accountData.password : null
					}
				};
			});
		this.accountData.password = '';
        return devices;
	}

	async onUpdateDevice(session, device){
		await device.setStoreValue('email', this.accountData.email);
		await device.setStoreValue('password', this.accountData.remember ? this.accountData.password : null);
        await device.setStoreValue('country', this.accountData.country);
        await device.setStoreValue('geo', this.deviceApi.continent);
		await device.setStoreValue('deviceId', this.accountData.deviceId);
		await device.setStoreValue('api', credentials(this.deviceApi));
		this.accountData.password = '';
        await device.onInit();
		await session.done();
	}


	async createDeviceId(){
		// return await this.homey.cloud.getHomeyId();
		return ecovacsApi.getDeviceId( await this.homey.cloud.getHomeyId() );
		// return randomUUID();
	}

	log() {
		console.log.bind(this, new Date(new Date().getTime() + (new Date().getTimezoneOffset() * 60 * 1000)).toLocaleString('en-US', { day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: this.homey.clock.getTimezone(), hour12: false }).replace(',', '') + " [log] [Driver]").apply(this, arguments);
	}

	error() {
		console.error.bind(this, new Date(new Date().getTime() + (new Date().getTimezoneOffset() * 60 * 1000)).toLocaleString('en-US', { day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', timeZone: this.homey.clock.getTimezone(), hour12: false }).replace(',', '') + " [err] [Driver]").apply(this, arguments);
	}

}

module.exports = VacuumDriver;
