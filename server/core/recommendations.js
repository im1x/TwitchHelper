'use strict';

const _ = require('lodash');
const logger = require('./logger');
const dbQuery = require('./dbQuery');
const twitchApiHelper = require('./helpers/twitch-api-helper');

let serviceRecommendations = null;
let ctxRecommendations = null;

let recommendations = [];
let isAutoRecommendationsAndNotAutoClean = false;
const self = module.exports = {

  async init() {
    serviceRecommendations = require('./services').get('recommendations');
    const Context = require('./context');
    ctxRecommendations = new Context(serviceRecommendations);
    recommendations = await dbQuery.getRecommendations();
  },

  getRecommendations() {
    return recommendations;
  },

  setRecommendations(newRecommendations) {
    recommendations = newRecommendations;
    this.saveAndSend();
  },

  async cleanOrRefreshRecommendations() {
    const newRecommendations = [];
    if (isAutoRecommendationsAndNotAutoClean) {
      const streamersIds = await dbQuery.getStreamersIdsForRecommendations(10);
      const streamsInfo = await twitchApiHelper.getStreamsById(streamersIds);
      _.forEach(streamsInfo, (curStream) => {
        newRecommendations.push({
          stream: curStream.user_name,
          title: `(${curStream.viewer_count.toString().replace(/\B(?=(\d{3})+(?!\d))/g, ' ')}) ${curStream.title}`,
          icons: [],
        });
      });
    } else {
      const streamersNames = _.map(recommendations, 'stream');
      const streamersFromDb = await dbQuery.getStreamers({ display_name: { $in: streamersNames } })
        .collation({ locale: 'en', strength: 2 });

      // all streamers in db
      if (streamersNames.length === streamersFromDb.length) {
        recommendations.forEach((streamer, index) => {
          const isOnline = _.some(streamersFromDb, (streamerDb) => streamerDb.display_name.toLowerCase() === streamer.stream.toLowerCase()
            && streamerDb.isOnline === true);
          if (isOnline) {
            newRecommendations.push(recommendations[index]);
          }
        });
      } else { // some streamer not in db
        const streamersFromApi = await twitchApiHelper.getStreamsByName(streamersNames);
        recommendations.forEach((streamer, index) => {
          const isOnline = _.some(streamersFromApi, (streamerApi) => streamerApi.user_name.toLowerCase() === streamer.stream.toLowerCase());
          if (isOnline) {
            newRecommendations.push(recommendations[index]);
          }
        });
      }
    }
    recommendations = newRecommendations;
    this.saveAndSend();
  },

  getAutoRecommendations() {
    return isAutoRecommendationsAndNotAutoClean;
  },

  setAutoRecommendations(enabled) {
    isAutoRecommendationsAndNotAutoClean = enabled;
    this.sendAutoRecommendations();
    this.cleanOrRefreshRecommendations();
  },

  saveAndSend() {
    dbQuery.rewriteRecommendations(recommendations);
    serviceRecommendations.notifyToAllModelChanges(ctxRecommendations, 'changed', recommendations);
  },

  sendAutoRecommendations() {
    serviceRecommendations.notifyModelChanges(ctxRecommendations, 'changedAutoRecommendations', isAutoRecommendationsAndNotAutoClean);
  },

};
