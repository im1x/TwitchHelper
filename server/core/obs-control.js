'use strict';

const OBSWebSocket = require('obs-websocket-js');
const _ = require('lodash');
const util = require('util');
const obsConfig = require('../config/obs');
const baseConfig = require('../config/base');
const logger = require('./logger');

const obs = new OBSWebSocket();

let connectionStatus = false;

let ctx;

if (obsConfig.connect.autoconnect) {
  this.connect();
}

module.exports = {
  connect() {
    obs.connect({ address: obsConfig.connect.address }).then(() => {
      logger.info('OBS connected');
      this.connectionStatus = true;
      ctx.broadcast('setStatus', true);
    }).catch((error) => {
      if (error) {
        console.log(error);
      }
    });
  },

  disconnect() {
    obs.disconnect();
    logger.info('OBS disconnected');
    this.connectionStatus = false;
    ctx.broadcast('setStatus', false);
  },

  getConnectionStatus() {
    return this.connectionStatus;
  },

  setVideoSource(url) {
    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.videoPlayer,
      sourceSettings: { input: `http://localhost:7891/api/proxy/ad?url=${url}` },
    }, (error, data) => {
      if (error) {
        console.log(error);
        console.log(data);
      }
    });

    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.videoPlayer);
  },

  setYouTubeSource(id) {
    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.youTube,
      sourceSettings: { url: `${baseConfig.app.url}app/static/youtubeplayer/?videoId=${id}` },
    }, (error, data) => {
      console.log(error);
      console.log(data);
    });
    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.youTube);
  },

  setSlideshowSource(filesJson, slidetime) {
    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.slideshow,
      sourceSettings: { files: filesJson, slide_time: slidetime },
    }, (error, data) => {
      if (error) {
        console.log(error);
        console.log(data);
      }
    });
    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.slideshow);
  },

  disableAllVideoSourcesExceptOne(videoSource) {
    const videoSourcesList = [
      obsConfig.scenes.main.elements.videoPlayer,
      obsConfig.scenes.main.elements.youTube,
      obsConfig.scenes.main.elements.slideshow,
    ];
    _.forEach(videoSourcesList, (currentVideoSource) => {
      const isVisible = currentVideoSource === videoSource;

      obs.sendCallback('SetSceneItemProperties',{
        item: currentVideoSource,
        visible: isVisible,
      }, (error, data) => {
        if (error) {
          console.log(error);
          console.log(data);
        }
      });
    });
  },

  setContext(context) {
    const Context = require('./context');
    ctx = new Context(context.service);
  },
};
