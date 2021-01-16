'use strict';

const telegramConfig = require('../../config/telegram');
const logger = require('../logger');
const axios = require('axios');

const url = 'https://api.telegram.org/bot';

module.exports = {
  sendMessageToChannel(chatId, message) {
    axios.post(`${url}${telegramConfig.api.token}/sendMessage`,
      {
        chat_id: chatId,
        text: message,
      })
      .catch((error) => {
        logger.error(error);
        throw error;
      });
  },

  sendPhotoToChannel(chatId, imageOrUrl, message) {
    axios.post(`${url}${telegramConfig.api.token}/sendPhoto`,
      {
        chat_id: chatId,
        photo: imageOrUrl,
        caption: message,
      })
      .catch((error) => {
        logger.error(error);
        throw error;
      });
  },
  sendMessageToVodChannel(message) {
    this.sendMessageToChannel(telegramConfig.channels.VOD, message);
  },
  sendPhotoToVodChannel(imageOrUrl, message) {
    this.sendPhotoToChannel(telegramConfig.channels.VOD, imageOrUrl, message);
  },
};
