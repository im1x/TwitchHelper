'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');

const store 		= require('./memstore');
let Marquee 		= require('../../../core/model/marquee');

module.exports = {
  settings: {
    // Name of service
    name: 'marquee',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'marquee',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: true,

    // Required permission for actions
    permission: C.PERM_LOGGEDIN,

    //role: 'public',

    // DB collection
    //collection: Marquee,
  },

  // Actions of service
  actions: {
    /**
     * 	Get the data of the marquee.
     *
     *	via REST:
     *		GET /marquee
     *		GET /marquee/find
     *
     *	via Websocket:
     *		/marquee/find
     */
    find: {
      cache: true,
      permission: C.PERM_PUBLIC,
      handler() {
        return Marquee.find()
          .then((doc) => {
            return this.toJSON(doc);
          });
      },
    },

    /**
     * 	Set the data of the marquee.
     *
     *	via REST:
     *		POST /marquee
     *		POST /marquee/create
     *
     *	via Websocket:
     *		/marquee/create
     *
     */
    create: {
      handler(ctx) {
        if (ctx.params) {
          this.validateParams(ctx);
          return Marquee.findByIdAndUpdate(ctx.params._id, ctx.params, {upsert: true, new: true})
            .then((doc) => {
              return this.toJSON(doc);
            })
            .then((json) => {
              this.notifyToAllModelChanges(ctx, "changed", json);
              logger.info(`User ${ctx.user.username} changed marquee data`);
              return json;
            });
        } else {
          throw new Error('Missing parameters from request!');
        }
      },
    },

  },

  methods: {

    /**
     * Validate params of context.
     * We will call it in `create` actions
     *
     * @param {Context} ctx   context of request
     */
    validateParams(ctx) {
      ctx.validateParam('speed').notEmpty();
      ctx.validateParam('repeat').notEmpty();
      ctx.validateParam('value').trim().notEmpty().end();

      if (ctx.hasValidationErrors()) {
        throw ctx.errorBadRequest(C.ERR_VALIDATION_ERROR, ctx.validationErrors);
      }
    },

    /**
     * Change the counter value
     * @param  {Context} ctx   Context of request
     * @param  {Number} value  New value
     * @return {Promise}       Promise with the counter value
     */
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
    // Namespace of socket
    // nsp: "/counter",

    // Fired after a new socket connected
    afterConnection(socket, io) {
    },
  },

};
