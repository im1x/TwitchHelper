'use strict';

const axios = require('axios');
const youTubeConfig = require('../../config/youTube');
const logger = require('../logger');

module.exports = {
  async getVideoInfo(videoId) {
    const responseVideo = await axios.get('https://www.googleapis.com/youtube/v3/videos', {
      params: {
        id: videoId,
        key: youTubeConfig.api.access_token,
        part: 'snippet,contentDetails',
        fields: 'items(snippet(title,channelTitle),contentDetails(duration))',
      },
    }).catch((error) => {
      logger.error('getVideoInfo');
      logger.error(error);
    });

    if (responseVideo) {
      const videoInfoFormated = {};
      videoInfoFormated.title = responseVideo.data.items[0].snippet.title;
      videoInfoFormated.channel = responseVideo.data.items[0].snippet.channelTitle;
      videoInfoFormated.duration = responseVideo.data.items[0].contentDetails.duration;
      console.log(videoInfoFormated);
      return videoInfoFormated;
    }
    return '';
  },
};
