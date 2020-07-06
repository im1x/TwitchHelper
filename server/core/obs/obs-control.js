'use strict';

const OBSWebSocket = require('obs-websocket-js');
const _ = require('lodash');
const util = require('util');
const obsConfig = require('../../config/obs');
const baseConfig = require('../../config/base');
const logger = require('../logger');

const obs = new OBSWebSocket();

let ctx;

if (obsConfig.connect.autoconnect) {
  this.connect();
}

module.exports = {
  connect() {
    obs.connect({ address: obsConfig.connect.address }).then(() => {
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

  setVideoSource(url) {
/*    obs.sendCallback('GetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.videoPlayer,
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });*/


    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.videoPlayer,
      sourceSettings: { input: url },
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });

    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.videoPlayer);
    //console.log(temp);

  },

  setYouTubeSource(id) {
    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.youTube,
      sourceSettings: { url: `${baseConfig.app.url}app/static/youtubeplayer/?videoId=${id}` },
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });
    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.youTube);
  },

  setSlideshowSource(filesJson, slidetime) {
    console.log(`+++++++++++ ${util.inspect(filesJson, true, 4, true)}`);
    obs.sendCallback('SetSourceSettings', {
      sourceName: obsConfig.scenes.main.elements.slideshow,
      sourceSettings: { files: filesJson, slide_time: slidetime },
    }, (error, data) => {
      console.log('+++++++++++++++++++++');
      console.log(error);
      console.log(data);
      console.log('+++++++++++++++++++++');
    });
    this.disableAllVideoSourcesExceptOne(obsConfig.scenes.main.elements.slideshow);
  },

  disableAllVideoSourcesExceptOne(videoSource) {
    const videoSourcesList = [
      obsConfig.scenes.main.elements.videoPlayer,
      obsConfig.scenes.main.elements.youTube,
      obsConfig.scenes.main.elements.slideshow,
    ];
    //_.pull(videoSourcesList, videoSource);
    _.forEach(videoSourcesList, (currentVideoSource) => {
      const isVisible = currentVideoSource === videoSource;

      obs.sendCallback('SetSceneItemProperties',{
        item: currentVideoSource,
        visible: isVisible,
      }, (error, data) => {
        console.log('+++++++++++++++++++++');
        console.log(error);
        console.log(data);
        console.log('+++++++++++++++++++++');
      });
    });
  },





  setContext(context) {
    const Context = require('../../core/context');
    ctx = new Context(context.service);
  },
};
