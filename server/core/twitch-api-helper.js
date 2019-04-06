'use strict';

const axios = require('axios');
const m3u8Parser = require('m3u8-parser');
const _ = require('lodash');
const apiLimiter = require('./api-limiter');
const twitchConfig = require('../config/twitch');

module.exports = {
  async getHlsUrlByChanтel(channel, quality) {
    const responseToken = await apiLimiter.twi30(() => {
      return axios.get(`https://api.twitch.tv/api/channels/${channel}/access_token`, {
        params: {
          client_id: twitchConfig.api.clientId,
        },
      });
    });
/*    const responseToken = await axios.get(`https://api.twitch.tv/api/channels/${channel}/access_token`, {
      params: {
        client_id: twitchConfig.api.clientId,
      },
    });*/
    const responseM3u8 = await apiLimiter.twi30(() => {
      return axios.get(`http://usher.twitch.tv/api/channel/hls/${channel}.m3u8`, {
        params: {
          token: responseToken.data.token,
          sig: responseToken.data.sig,
          allow_source: true,
        },
      });
    });

/*    const responseM3u8 = await axios.get(`http://usher.twitch.tv/api/channel/hls/${channel}.m3u8`, {
      params: {
        token: responseToken.data.token,
        sig: responseToken.data.sig,
        allow_source: true,
      },
    });*/


    const parser = new m3u8Parser.Parser();
    parser.push(responseM3u8.data);
    parser.end();
    const parsedM3u8 = parser.manifest;
    if (quality == null) {
      this.quality = '1080';
    }
    const videosQuality = parsedM3u8.mediaGroups.VIDEO;
    let selectedQuality = '';

    _.forEach(videosQuality, (value, key) => {
      const foundQuality = videosQuality[key];
      if (JSON.stringify(foundQuality).includes(quality)) {
        selectedQuality = key;
        return false;
      }
    });
    let videoIndex = parsedM3u8.playlists.findIndex(
      elem => elem.attributes.VIDEO === selectedQuality,
    );
    if (videoIndex === -1) {
      videoIndex = 0;
    }
    return parsedM3u8.playlists[videoIndex].uri;
  },
};
