'use strict';

const OBSWebSocket = require('obs-websocket-js');
const obsConfig = require('../../config/obs');
const logger = require('./../logger');
const socket =  require('../../core/sockets');

const obs = new OBSWebSocket();

if (obsConfig.connect.autoconnect) {
  this.connect();
}

module.exports = {
  connect() {
    obs.connect({address: obsConfig.connect.address}).then(() => {
      console.log('connected');
    }).catch((error) => {
      console.error(error);
    });
  },
};
