'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');
const dbQuery = require('../../../core/dbQuery');
const recommendations = require('../../../core/recommendations');
const twitchHelper = require('../../../core/twitch-api-helper');

module.exports = {
  settings: {
    // Name of service
    name: 'recommendations',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'recommendations',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: false,

    // Required permission for actions
    permission: C.PERM_LOGGEDIN,
  },

  // Actions of service
  actions: {
    /**
     * 	Get the recommendations.
     *
     *	via REST:
     *		GET /recommendations
     *		GET /recommendations/find
     */
    find: {
      //cache: true,
      permission: C.PERM_PUBLIC,
      async handler(ctx) {
        return recommendations.getRecommendations();
      },
    },

    /**
     * Update recommendations
     *
     *	via REST:
     *		PUT /streamers/
     *		PATCH /streamers/
     *
     */
    update: {
      handler(ctx) {
        if (ctx.params.recommendations) {
          recommendations.setRecommendations(ctx.params.recommendations);
        } else {
          throw new Error('Missing recommendations from request!');
        }
        return 'ok';
      },
    },

    /**
     * 	Get the recommendationsIcons.
     *
     *	via REST:
     *		GET /recommendations/icons
     *
     */
    icons: {
      method: ['get'],
      handler(ctx) {
        return dbQuery.getRecommendationsIcons();
      },
    },

    /**
     * 	Get streamers list for autocomplete.
     *
     *	via REST:
     *		GET /recommendations/streamersAutocomplete
     *
     */
    streamersAutocomplete: {
      //cache: true,
      method: ['get'],
      handler(ctx) {
        return dbQuery.getStreamersForAutocomplete();
      },
    },

    /**
     * 	Get the stream title by streamer.
     *
     *	via REST:
     *		GET /recommendations/title
     *
     */
    title: {
      method: ['get'],
      handler(ctx) {
        if (ctx.params.streamer) {
          return this.getTitleByStream(ctx.params.streamer);
        } else {
          throw new Error('Missing streamer from request!');
        }
      },
    },

    /**
     * 	Get autoRecommendations settings.
     *
     *	via REST:
     *		GET /queue/autoRecommendations
     *
     */
    autoRecommendations: {
      //cache: true,
      method: ['get'],
      handler(ctx) {
        return { enabled: recommendations.getAutoRecommendations() };
      },
    },

    /**
     * 	change auto recommendations option.
     *
     *	via REST:
     *		POST /streamers/changeAutoRecommendations
     *
     */
    changeAutoRecommendations: {
      handler(ctx) {
        if (typeof ctx.params.enabled !== 'undefined') {
          if (ctx.params.enabled) {
            logger.info(`User ${ctx.user.username} enabled auto recommendations`);
          } else {
            logger.info(`User ${ctx.user.username} disabled auto recommendations`);
          }
          recommendations.setAutoRecommendations(ctx.params.enabled);
        } else {
          throw new Error('Missing enabled from request!');
        }
        return 'ok';
      },
    },

  },

  methods: {

    /**
     * Get stream title by streamer
     * @param  {String} streamerName Streamer name
     * @return {String} Title of stream
     */
    async getTitleByStream(streamerName) {
      const response = { title: '' };
      const streamInfo = await twitchHelper.getStreamsByName(streamerName);
      if (streamInfo[0]) {
        response.title = streamInfo[0].title;
      }
      return response;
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
    recommendations.init();
  },

  /**
   * Websocket options
   */
  socket: {
    // Fired after a new socket connected
    afterConnection(socket, io) {
      //socket.emit('/recommendations/changed', store.counter);
    },
  },

};
