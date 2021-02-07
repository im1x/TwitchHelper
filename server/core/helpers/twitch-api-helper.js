'use strict';

const axios = require('axios');
const m3u8Parser = require('m3u8-parser');
const _ = require('lodash');
const rax = require('retry-axios');
const util = require('util');
const apiLimiter = require('../api-limiter');
const dbQuery = require('../dbQuery');


const logger = require('../logger');

const axiosRetry = axios.create();
axiosRetry.defaults.raxConfig = {
  instance: axiosRetry,
};
const interceptorId = rax.attach(axiosRetry);

let twitchConfig = null;

let headersCfg = {};

module.exports = {

  async initTokens() {
    if (!twitchConfig) {
      twitchConfig = await dbQuery.getTokensTwitch();
      headersCfg = {
        'Client-ID': twitchConfig.clientId,
        'Authorization': `Bearer ${twitchConfig.accessToken}`,
      };
    }
  },

  async isTokenValid() {
    const validation = await axios.get('https://id.twitch.tv/oauth2/validate', {
      headers: {
        'Authorization': `OAuth ${twitchConfig.accessToken}`,
      },
    }).catch((error) => {
      logger.error(`Request: isTokenValid Error: ${error}`);
      throw error;
    });

    return validation.data.expires_in;
  },

  async getHlsUrlByChannel(channel, quality) {
    const responseToken = await apiLimiter.twi800(() => {
      return axios.get(`https://api.twitch.tv/api/channels/${channel.toLowerCase()}/access_token?platform="_"`, {
        headers: {
          'Client-ID': twitchConfig.twitchPrivateClientId,
        },
      }).catch((error) => {
        logger.error(`Request: getHlsUrlByChannel-responseToken Error: ${error}`);
        throw error;
      });
    });

    const responseM3u8 = await apiLimiter.twi800(() => {
      return axios.get(`http://usher.twitch.tv/api/channel/hls/${channel.toLowerCase()}.m3u8`, {
        params: {
          token: responseToken.data.token,
          sig: responseToken.data.sig,
          allow_source: true,
        },
      }).catch((error) => {
        logger.error(`Request: getHlsUrlByChannel-responseM3u8 Error: ${error}`);
        throw error;
      });
    });

    const parser = new m3u8Parser.Parser();
    parser.push(responseM3u8.data);
    parser.end();
    const parsedM3u8 = parser.manifest;
    if (quality == null || quality === '') {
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

  async getUsersByName(namesList) {
    const params = {};
    params.login = namesList;
    const res = await this.getUsers(params);
    return res;
  },

  async getUsersById(idsList) {
    const params = {};
    params.id = idsList;
    const res = await this.getUsers(params);
    return res;
  },

  async getUsers(parameters) {
    const responseUsers = await apiLimiter.twi800(() => {
      return axios.get('https://api.twitch.tv/helix/users', {
        headers: headersCfg,
        params: parameters,
      }).catch((error) => {
        logger.error(`Request: getUsers Error: ${error}`);
      });
    });

    if (responseUsers) {
      return responseUsers.data.data;
    }
    return '';
  },

  async getStreamsByName(namesList) {
    const params = {};
    params.user_login = namesList;
    const res = await this.getStreams(params);
    return res;
  },

  async getStreamsById(idsList) {
    const params = {};
    params.user_id = idsList;
    const res = await this.getStreams(params);
    return res;
  },

  async getStreams(parameters) {
    const responseStreams = await apiLimiter.twi800(() => {
      return axios.get('https://api.twitch.tv/helix/streams', {
        headers: headersCfg,
        params: parameters,
      }).catch((error) => {
        logger.error(`Request: getStreams Error: ${error}`);
      });
    });
    if (responseStreams) {
      return responseStreams.data.data;
    }
    return '';
  },

  async getStreamsStatusById(ids) {
    return this.getStreamsById(ids).then((streams) => {
      const streamsResult = [];
      if (streams) {
        _.forEach(ids, (id) => {
          let current;
          current = _.find(streams, { user_id: id + '' });
          if (current) {
            current.isOnline = true;
            current.last_stream = new Date();
          } else {
            current = {};
            current.isOnline = false;
            current.viewer_count = 0;
          }
          current._id = id;
          streamsResult.push(current);
        });
      }
      return streamsResult;
    });
  },

  async getFollowersCountById(userId) {
    const responseFollowers = await apiLimiter.twi800(() => {
      return axios.get('https://api.twitch.tv/helix/users/follows', {
        headers: headersCfg,
        params: {
          to_id: userId,
          first: 1,
        },
      }).catch((error) => {
        logger.error(`Request: getFollowersCountById Error: ${error}`);
      });
    });
    if (responseFollowers) {
      return responseFollowers.data.total;
    }
    return '';
  },

  async getUsersAndFollowsCountByName(nameList) {
    let users = await this.getUsersByName(nameList);

/*    for (const item of users) {
      const followers = await this.getFollowersCountById(item.id);
      item.followers_count = followers;
      item._id = item.id;
      delete item.id;
    }*/

    const promisesFollowers = [];
    for (const item of users) {
      promisesFollowers.push(this.getFollowersCountById(item.id).then((followers) => {
        item.followers_count = followers;
        item._id = item.id;
        delete item.id;
      }));
    }
    await Promise.all(promisesFollowers);

    return users;
  },

  async getUsersAndFollowsCountAndOnlineStatustById(ids) {
    const [usersRes, streamsRes, followersRes] = await Promise.all([

      this.getUsersById(ids).then((users) => {
        _.forEach(users, (user) => {
          user._id = user.id;
        });
        return users;
      }),

      this.getStreamsStatusById(ids),

      new Promise((resolve) => {
        const promisesFollowers = [];
        for (const id of ids) {
          promisesFollowers.push(this.getFollowersCountById(id).then((followers) => {
            const current = {};
            current._id = id;
            current.followers_count = followers;
            return current;
          }));
        }
        Promise.all(promisesFollowers).then((res) => {
          resolve(res);
        });
      }),

    ]);

    const result = _(usersRes).concat(streamsRes, followersRes).groupBy('_id').map(_.spread(_.assign)).value();

    return result;
  },

  async getClipInfo(id, quality) {
    const response = await apiLimiter.twi800(() => {
      return axios.get(`https://api.twitch.tv/kraken/clips/${id}`, {
        headers: {
          'Client-ID': twitchConfig.clientId,
          'Accept': 'application/vnd.twitchtv.v5+json',
        },
      })
        .catch((error) => {
          logger.error(`Request: getClipInfo Error: ${error}`);
          throw error;
        });
    });

    const result = {};
    result.streamer = response.data.broadcaster.display_name;
    result.duration = response.data.duration;
    result.title = response.data.title;

    let url = response.data.thumbnails.medium;
    url = url.substring(0, url.indexOf('-preview'));

    if (quality == null || quality === '') {
      url += '.mp4';
    } else {
      const position = url.indexOf('twitch.tv/') + 10;
      url = url.substring(0, position) + 'AT-cm%7C' + url.substring(position);
      url += `-${quality}.mp4`;
    }
    result.url = url;

    return result;
  },

  async getLastVideoIdByStreamerId(userId) {
    const responseVideo = await apiLimiter.twi800(() => {
      return axiosRetry.get('https://api.twitch.tv/helix/videos', {
        headers: headersCfg,
        params: {
          user_id: userId,
          first: 1,
        },
      }).catch((error) => {
        logger.error(`Request: getLastVideoIdByStreamerId Error: ${error}`);
      });
    });
    if (responseVideo) {
      return responseVideo.data.data[0].id;
    }
    return '';
  },

  async getHlsUrlByVodId(vodId) {
/*    const responseToken = await apiLimiter.twi800(() => {
      return axiosRetry.get(`https://api.twitch.tv/api/vods/${vodId}/access_token`, {
        headers: {
          'Client-ID': twitchConfig.twitchPrivateClientId,
        },
      }).catch((error) => {
        logger.error(error);
        throw error;
      });
    });*/

    const responseToken = await apiLimiter.twi800(() => {
      return axiosRetry({
        url: 'https://gql.twitch.tv/gql',
        method: 'post',
        headers: {
          'Client-ID': twitchConfig.twitchPrivateClientId,
        },
        data: {"operationName":"PlaybackAccessToken_Template","query":"query PlaybackAccessToken_Template($login: String!, $isLive: Boolean!, $vodID: ID!, $isVod: Boolean!, $playerType: String!) {  streamPlaybackAccessToken(channelName: $login, params: {platform: \"web\", playerBackend: \"mediaplayer\", playerType: $playerType}) @include(if: $isLive) {    value    signature    __typename  }  videoPlaybackAccessToken(id: $vodID, params: {platform: \"web\", playerBackend: \"mediaplayer\", playerType: $playerType}) @include(if: $isVod) {    value    signature    __typename  }}","variables":{"isLive":false,"login":"","isVod":true,"vodID": vodId+"","playerType":"site"}},
      }).catch((error) => {
        logger.error(`Request: getHlsUrlByVodId-gql Error: ${error}`);
      });
    });

    const accessToken = responseToken.data.data.videoPlaybackAccessToken;
    logger.info(util.inspect(accessToken, false, null, true));

    const responseM3u8 = await apiLimiter.twi800(() => {
      return axiosRetry.get(`https://usher.ttvnw.net/vod/${vodId}.m3u8`, {
        params: {
          //nauth: responseToken.data.token,
          //nauthsig: responseToken.data.sig,
          nauth: accessToken.value,
          nauthsig: accessToken.signature,
          allow_source: true,
          player: 'twitchweb',
          allow_spectre: true,
          allow_audio_only: true,
        },
      }).catch((error) => {
        if (error.response.status === 403) {
          logger.info('VOD only for subscribers');
        } else {
          logger.error(`Request: getHlsUrlByVodId-usher Error: ${error}`);
        }
      });
    });

    if (responseM3u8) {
      const parser = new m3u8Parser.Parser();
      parser.push(responseM3u8.data);
      parser.end();
      const parsedM3u8 = parser.manifest;
      return parsedM3u8.playlists[0].uri;
    }

    return '';
  },

  async splitterDelayer(func, param, size, delay) {
    let timeoutPromise;
    if (delay) {
      timeoutPromise = timeout => new Promise(resolve => setTimeout(resolve, timeout));
    }

    const splitParameters = _.chunk(param, size);
    const promises = splitParameters.map(async (item, index) => {
      let result;
      if (delay) {
        result = await timeoutPromise(delay * index).then(async () => {
          result = await func(item);
          return result;
        });
      } else {
        result = await func(item);
      }
      return result;
    });
    const results = await Promise.all(promises);
    return results.flat();
  },
};
