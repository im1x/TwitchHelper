'use strict';

const _ = require('lodash');
const logger = require('../logger');
const dbQuery = require('../dbQuery');
const twitchApiHelper = require('./twitch-api-helper');
const telegramApiHelper = require('./telegram-api-helper');

module.exports = {
  async getLastVodHlsUrlByStreamId(ids) {
    for (const id of ids) {
      const { lastVideoId, nickname } = await twitchApiHelper.getLastVideoIdAndNicknameByStreamerId(id);
      if (lastVideoId) {
        const videoUrl = await twitchApiHelper.getHlsUrlByVodId(lastVideoId);
        if (videoUrl) {
          telegramApiHelper.sendMessageToVodChannel(`#${nickname} (${lastVideoId}) \n ${videoUrl}`);
        }
      }
    }
  },
};
