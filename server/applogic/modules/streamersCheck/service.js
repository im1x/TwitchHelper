'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');

const twitchHelper = require('../../../core/twitch-api-helper');
const dbQuery = require('../../../core/dbQuery');

module.exports = {
  settings: {
    // Name of service
    name: 'streamerscheck',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'streamerscheck',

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
     * 	Get the value of the streamerscheck.
     *
     *	via REST:
     *		GET /streamerscheck
     *		GET /streamerscheck/find
     *
     */
    find: {
      //cache: true,
      handler(ctx) {
        return this.getStreamersAndCountForCheck(ctx);
      },
    },

    /**
     * 	Save streamers for check.
     *
     *	via REST:
     *		POST /streamerscheck
     *		POST /streamerscheck/find
     *
     */
    create: {
      handler(ctx) {
        if (ctx.params.streamers) {
          return Promise.resolve(this.saveStreamersByName(ctx, ctx.params.streamers));
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

    /**
     * Approve streamers
     *
     *	via REST:
     *		POST /streamerscheck/approve
     *
     */
    approve: {
      method: ['post'],
      handler(ctx) {
        if (ctx.params.streamers) {
          return this.approveStreamersForCheck(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

    /**
     * Delete streamers for check
     *
     *	via REST:
     *		DELETE /streamerscheck
     *
     */
    remove: {
      handler(ctx) {
        if (ctx.params.streamers) {
          return this.deleteStreamersForCheck(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }
      },
    },

  },

  methods: {

    /**
     * Save streamers for check
     * @param  {Context} ctx   Context of request
     * @param  {streamersParam} streamers names
     * @return {Promise}       Promise with list of streamers
     */
    async saveStreamersByName(ctx, streamersParam) {
      return twitchHelper.getUsersAndFollowsCountByName(streamersParam).then((streamers) => {
        logger.info(`User ${ctx.user.username} added streamers for check: ${streamersParam}`);
        return dbQuery.saveStreamersForCheck(streamers);
      })
        .then(() => {
          return this.getStreamersAndCountForCheck(ctx);
        })
        .then((json) => {
          const response = {};
          response.itemsCount = json.itemsCount;
          this.notifyModelChanges(ctx, 'added', response);
          return json;
        });
    },

    /**
     * Delete streamers for check
     * @param  {Context} ctx  Context of request
     * @param  {streamersIds}  streamers ids
     * @return {Promise}  Promise with list of streamers
     */
    async deleteStreamersForCheck(ctx, streamersIds) {
      return dbQuery.deleteStreamersForCheck(streamersIds)
        .then(() => {
          return this.getStreamersAndCountForCheck(ctx);
        })
        .then((json) => {
          const response = {};
          response.streamers = streamersIds;
          response.itemsCount = json.itemsCount;
          this.notifyModelChanges(ctx, 'apprem', response);
          logger.info(`User ${ctx.user.username} delete streamers for check: ${streamersIds}`);
          return json;
        });
    },

    /**
     * Approve streamers
     * @param  {Context} ctx  Context of request
     * @param  {streamersIds}  streamers ids
     * @return {Promise}  Promise with list of streamers
     */
    async approveStreamersForCheck(ctx, streamersIds) {
      return dbQuery.approveStreamers(streamersIds)
        .then(() => {
          return this.getStreamersAndCountForCheck(ctx);
        })
        .then((json) => {
          const response = {};
          response.streamers = streamersIds;
          response.itemsCount = json.itemsCount;
          this.notifyModelChanges(ctx, 'apprem', response);
          logger.info(`User ${ctx.user.username} approve streamers for check: ${streamersIds}`);
          return json;
        });
    },

    /**
     * Get list of streamers for check
     * @param  {Context} ctx   Context of request
     * @return {Promise}  Promise with list of streamers
     */
    async getStreamersAndCountForCheck(ctx) {
      let filter = {};
      if (ctx.params.filter) {
        filter = JSON.parse(ctx.params.filter);
      }
      const query = dbQuery.getStreamersForCheck(filter);
      const count = await dbQuery.getStreamersForCheckCount(filter);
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
