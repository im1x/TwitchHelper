'use strict';

const OBSWebSocket = require('obs-websocket-js');
const obsConfig = require('../../config/obs');
const logger = require('./../logger');
const obs = new OBSWebSocket();

let ctx;

if (obsConfig.connect.autoconnect) {
  this.connect();
}

module.exports = {
  connect() {
    obs.connect({address: obsConfig.connect.address}).then(() => {
      logger.info('OBS connected');
      ctx.broadcast('setStatus', true);
    }).catch((error) => {
      console.error(error);
    });
  },

  disconnect() {
    obs.disconnect();
    logger.info('OBS disconnected');
    ctx.broadcast('setStatus', false);
  },

  setHlsSource(url) {

    obs.sendCallback('GetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.twitchHls,
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });


    obs.sendCallback('SetSourceSettings',{
      sourceName: obsConfig.scenes.main.elements.twitchHls,
      sourceSettings: {input: url},
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });
    //console.log(temp);

  },





  setContext(context) {
    const Context = require('../../core/context');
    ctx = new Context(context.service);
  },
};
