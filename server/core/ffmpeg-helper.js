'use strict';

const ffmpeg = require('fluent-ffmpeg');

module.exports = {
  async getFFprobeInfo(url) {
    return new Promise((resolve) => {
      ffmpeg.ffprobe(url, (err, metadata) => {
        resolve(metadata);
      });
    });
  },
};
