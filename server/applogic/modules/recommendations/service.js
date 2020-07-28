'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');
const dbQuery = require('../../../core/dbQuery');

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
        const recommendations = await dbQuery.getRecommendations();
        return recommendations;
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
          return this.saveRecommendations(ctx, ctx.params.recommendations);
        } else {
          throw new Error('Missing recommendations from request!');
        }
      },
    },

    /**
     * 	Get the recommendationsIcons.
     *
     *	via REST:
     *		GET /recommendations/icons
     *		post /recommendations/icons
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

  },

  methods: {
    /**
     * Save recommendations
     * @param  {Context} ctx   Context of request
     * @return {Array} Changed ids
     */
    async saveRecommendations(ctx) {
      const recommendationsIds = await dbQuery.rewriteRecommendations(ctx.params.recommendations);
      this.notifyToAllModelChanges(ctx, 'changed', await dbQuery.getRecommendations());
      return recommendationsIds;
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
