'use strict';

const telegramConfig = require('../../config/telegram');
const logger = require('../logger');
const axios = require('axios');

const url = 'https://api.telegram.org/bot';

module.exports = {
  sendMessageToVodChannel(message) {
    axios.post(`${url}${telegramConfig.api.token}/sendMessage`,
      {
        chat_id: telegramConfig.channels.VOD,
        text: message,
      })
      .catch((error) => {
        logger.error(error);
        throw error;
      });
  },
};
