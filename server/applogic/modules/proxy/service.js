'use strict';

const axios = require('axios');
const util = require('util');
const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');

module.exports = {
  settings: {
    // Name of service
    name: 'proxy',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'proxy',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: false,

    // Required permission for actions
    permission: C.PERM_PUBLIC,
  },

  // Actions of service
  actions: {
    /**
     * 	Get a playlist without ads.
     *
     *	via REST:
     *		GET /proxy/ad
     *
     */
    ad: {
      method: ['get'],
      han: 'simple',
      async handler(ctx) {
        logger.error('DOWNLOAD_____________________________');
        if (ctx.params.url) {
          logger.error(`URL___ ${ctx.params.url}`);
          const playlist = await this.removeAd(ctx.params.url);
          ctx.res.set({ "Content-Disposition": "attachment; filename=\"playlist.m3u8\"" });
          ctx.res.send(playlist);
          //return '';
        } else {
          return 'URL required';
        }
        //return '00';
      },
    },

  },

  methods: {
    /**
     * Remove ad
     * @param  {url} URL of HLS
     * @return {Promise} Promise with the playlist
     */
    async removeAd(url) {

      console.time('request');
      const response = await axios.get(url).catch((error) => {
        logger.error(`Request: removeAd Error: ${error}`);
      });
      console.timeEnd('request');
      //logger.error(util.inspect(response, false, null, true));

      console.time('processing');
      const textArray = response.data.split('\n');
      const conditions = ['twitch-stitched-ad', 'stitched-ad-', 'X-TV-TWITCH-AD-', 'X-TV-TWITCH-TRIGGER-URL'];
      //const test1 = textArray.forEach((str) => conditions.some((el) => !str.includes(el)));

      //const playlist = [];
      let pl = '';
      textArray.forEach((str) => {

        if (!conditions.some((v) => str.includes(v))) {
          pl += `${str}\n`;
          logger.info(` + ${str}`);
        } else {
          logger.info(` - ${str}`);
        }

/*        const notAd = conditions.some((el) => !str.includes(el));
        if (notAd) {
          //playlist.push(str);
          pl += `${str}\n`;
          logger.info(` + ${str}`);
        } else { logger.info(` - ${str}`); }
      */
      });
      console.timeEnd('processing');
      //logger.error(playlist);
      logger.error('=======================================================');
      logger.error(pl);
      logger.error('=======================================================');
/*      const playlist = response.data.data.filter((elem) => {
        !elem.includes('') || !elem.includes('') || !elem.includes('');
      });*/
      //return Promise.resolve(store.counter);
      return pl;
    },
  },

  /**
   * Initialize this service. It will be called when server load this service.
   * The `ctx` contains the references of `app` and `db`
   * @param  {Context} ctx   Context of initialization
   */
  init(ctx) {
    // Call when start the service
    // logger.info("Initialize counter service!");
  },
};
