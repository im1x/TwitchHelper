'use strict';

const OBSWebSocket = require('obs-websocket-js');
const obsConfig = require('../../config/obs');
const logger = require('./../logger');
const socket =  require('../../core/sockets');

const obs = new OBSWebSocket();
obs.connect({ address: obsConfig.connect.address, password: obsConfig.connect.password });

obs.is
