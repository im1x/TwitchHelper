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
      this.emitStartStream(_.map(startStream, '_id'));
    }
  },

  emitStartStream(ids) {
    twitchStatusHelper.getLastVodHlsUrlByStreamId(ids);
  },
};
