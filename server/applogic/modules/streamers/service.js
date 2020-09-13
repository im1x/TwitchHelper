'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');

const twitchHelper = require('../../../core/twitch-api-helper');
const dbQuery = require('../../../core/dbQuery');

module.exports = {
  settings: {
    // Name of service
    name: 'streamers',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'streamers',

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
     * 	Get the streamers.
     *
     *	via REST:
     *		GET /streamers
     *		GET /streamers/find
     *
     */
    find: {
      //cache: true,
      handler(ctx) {
        const ctxJson = ctx;
        if (ctx.params.filter) {
          ctxJson.params.filter = JSON.parse(ctxJson.params.filter);
        }
        return this.getStreamersAndCount(ctxJson);
      },
    },

    /**
     * 	Save streamers.
     *
     *	via REST:
     *		POST /streamers
     *		POST /streamers/create
     *
     */
    create: {
      handler(ctx) {
        if (ctx.params.streamers) {
          return this.saveStreamersByName(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

    /**
     * Refresh streamers.
     *
     *	via REST:
     *		POST /streamers/refresh
     *
     */
    refresh: {
      method: ['post'],
      handler(ctx) {
        if (ctx.params.streamers) {
          return this.refreshStreamers(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

    /**
     * Delete streamers.
     *
     *	via REST:
     *		DELETE /streamers
     *
     */
    remove: {
      handler(ctx) {
        if (ctx.params.streamers) {
          return this.deleteStreamers(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

    /**
     * Update streamer
     *
     *	via REST:
     *		PUT /streamers/
     *		PATCH /streamers/
     *
     */
    update: {
      handler(ctx) {
        if (ctx.params.streamer) {
          return this.updateStreamer(ctx, ctx.params.streamer);
        } else {
          throw new Error('Missing streamer from request!');
        }
      },
    },

    /**
     * 	Get the tags.
     *
     *	via REST:
     *		GET /streamers/tags
     *		post /streamers/tags
     *
     */
    tags: {
      handler(ctx) {
        return dbQuery.getTags();
      },
    },

  },

  methods: {

    /**
     * Save streamers
     * @param  {Context} ctx   Context of request
     * @param  {streamersParam} streamers names
     * @return {Promise}       Promise with list of streamers
     */
    async saveStreamersByName(ctx, streamersParam) {
      return twitchHelper.getUsersAndFollowsCountByName(streamersParam).then((streamers) => {
        logger.info(`User ${ctx.user.username} added streamers: ${streamers}`);
        return dbQuery.saveStreamers(streamers);
      })
        .then(() => {
          return this.getStreamersAndCount(ctx);
        })
        .then((json) => {
          const response = {};
          response.itemsCount = json.itemsCount;
          this.notifyModelChanges(ctx, 'added', response);
          return json;
        });
    },

    /**
     * Delete streamers
     * @param  {Context} ctx   Context of request
     * @param  {streamersIds} streamers ids
     * @return {Promise}       Promise with list of streamers
     */
    async deleteStreamers(ctx, streamersIds) {
      return dbQuery.deleteStreamers(streamersIds)
        .then(() => {
          return this.getStreamersAndCount(ctx);
        })
        .then((json) => {
          const response = {};
          response.streamers = streamersIds;
          response.itemsCount = json.itemsCount;
          this.notifyModelChanges(ctx, 'updrem', response);
          logger.info(`User ${ctx.user.username} delete streamers: ${streamersIds}`);
          return json;
        });
    },

    /**
     * Update streamers
     * @param  {Context} ctx   Context of request
     * @param  {Streamer} Streamer id
     * @return {Promise}       Promise with list of streamers
     */
    async updateStreamer(ctx, streamer) {
      return dbQuery.updateStreamer(streamer)
        .then((json) => {
          const response = {};
          response.streamers = Array.of(streamer._id);
          this.notifyModelChanges(ctx, 'updrem', response);
          logger.info(`User ${ctx.user.username} update streamer: ${streamer._id}`);
          return json;
        });
    },

    /**
     * Refresh streamers
     * @param  {Context} ctx Context of request
     * @param  {Object[]} streamersIds Streamers ids
     * @return {Promise}       Promise with list of streamers
     */
    async refreshStreamers(ctx, streamersIds) {
      return twitchHelper.getUsersAndFollowsCountAndOnlineStatustById(streamersIds)
        .then((streamers) => {
          return dbQuery.updateStreamers(streamers);
        })
        .then(() => {
          return this.getStreamersAndCount(ctx);
        })
        .then((json) => {
          const response = {};
          response.streamers = streamersIds;
          this.notifyModelChanges(ctx, 'updrem', response);
          logger.info(`User ${ctx.user.username} refresh streamers: ${streamersIds}`);
          return json;
        });
    },


    /**
     * Get list of streamers
     * @param  {Context} ctx   Context of request
     * @return {Promise}  Promise with list of streamers
     */
    async getStreamersAndCount(ctx) {
      let filter = {};
      if (ctx.params.filter) {
        filter = ctx.params.filter;
      }
      const query = dbQuery.getStreamers(filter);
      const count = await dbQuery.getStreamersCount(filter);
      return ctx.queryPageSort(query)
        .exec()
        .then((docs) => {
          return {
            streamers: docs,
            itemsCount: count,
          };
        });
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
