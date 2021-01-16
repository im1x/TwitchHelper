'use strict';

const _ = require('lodash');
const logger = require('./logger');
const dbQuery = require('./dbQuery');
const twitchStatusHelper = require('./helpers/twitch-status-helper');

module.exports = {
  async checkForUpdatesStreamersStatus(streamers) {
    const offlineStreamers = await dbQuery.getStreamers({ isOnline: false, allowMonitoring: true });
    const startStream = offlineStreamers.filter((streamersFromDb) => {
      return streamers.some((streamer) => {
        return (streamersFromDb._id === streamer._id) && (streamersFromDb.isOnline === false && streamer.isOnline === true);
      });
    });

    if (startStream.length > 0) {
      logger.error(`------------- start emitStartStream ${startStream.length}-------------`);
      this.emitStartStream(startStream);
    }
  },

  emitStartStream(streamers) {
    twitchStatusHelper.getLastVodHlsUrlByStreamers(streamers);
  },
};
