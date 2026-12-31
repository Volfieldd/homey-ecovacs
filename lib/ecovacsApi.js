'use strict';

const ecovacsDeebot	= require('ecovacs-deebot');
const EcoVacsAPI	= ecovacsDeebot.EcoVacsAPI;

exports.errorCodes 	= require('ecovacs-deebot/library/errorCodes.json');

exports.getApi = async function(deviceId, region = 'fr'){
    const country = region === 'gb' ? 'uk' : region;
    const continent = ecovacsDeebot.countries[country.toUpperCase()]?.continent;
    if (!continent) throw Error('Pays Ecovacs inconnu');
    return new EcoVacsAPI(deviceId, country, continent.toLowerCase());
};

exports.getConstant = function(constant){
    return EcoVacsAPI[constant];
}

exports.getDeviceId = function(deviceId){
    return EcoVacsAPI.getDeviceId(deviceId, 0);;
}
