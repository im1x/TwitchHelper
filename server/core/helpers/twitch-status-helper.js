'use strict';

const _ = require('lodash');
const moment = require('moment');
const logger = require('../logger');
const dbQuery = require('../dbQuery');
const twitchApiHelper = require('./twitch-api-helper');
const telegramApiHelper = require('./telegram-api-helper');

module.exports = {
  async getLastVodHlsUrlByStreamers(streamers) {
    logger.info('------------- 40 START getLastVodHlsUrlByStreamId-------------');
    for (const streamer of streamers) {
      logger.info(`------------- 41 start for ${streamer._id}-------------`);
      const lastVideoId = await twitchApiHelper.getLastVideoIdByStreamerId(streamer._id);
      logger.info(`--- 42 after getLastVideoIdAndNicknameByStreamerId ${lastVideoId} ${streamer.display_name} ---`);
      if (lastVideoId) {
        logger.info('------------- 43 lastVideoId true-------------');
        const videoUrl = await twitchApiHelper.getHlsUrlByVodId(lastVideoId);
        logger.info(`------------- 44 after getHlsUrlByVodId ${videoUrl}-------------`);
        if (videoUrl) {
          logger.info('------------- 45 videoUrl true-------------');
          const date = moment().format('HH:mm, DD.MM.YYYY');
          const textMessage = `#${streamer.display_name} (${lastVideoId})\n\n🕓${date}\n${videoUrl}`;
          telegramApiHelper.sendPhotoToVodChannel(streamer.profile_image_url.replace('300x300', '150x150'), textMessage);
          logger.info('------------- 46 after sendMessageToVodChannel-------------');
        }
      }
    }
    logger.info('------------- 49 END getLastVodHlsUrlByStreamId-------------');
  },
};
