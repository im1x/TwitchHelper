'use strict';

const logger = require('./logger');
const RateLimiter = require('limiter').RateLimiter;

// 'second', 'minute', 'day', or a number of milliseconds
const twitch800Limiter = new RateLimiter(800, 'minute');

module.exports = {
  async twi800(request) {
    return new Promise((resolve) => {
      twitch800Limiter.removeTokens(1, async (err, remainingRequests) => {
        if (remainingRequests < 1) {
          logger.error('Maximum number of requests exceeded');
        }
        resolve(request());
      });
    });
  },
};
