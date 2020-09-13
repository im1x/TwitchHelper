'use strict';

const logger = require('../../../core/logger');
const C = require('../../../core/constants');
const store = require('./memstore');
const obs = require('../../../core/obs/obs-control');

module.exports = {
  settings: {
    // Name of service
    name: 'obs',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'obs',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: true,

    // Required permission for actions
    permission: C.PERM_LOGGEDIN,
  },

  // Actions of service
  actions: {
    /**
     * 	Connect obs.
     *
     *	via REST:
     *		GET /obs
     *		GET /obs/connectObs?channel=text
     *
     *	via Websocket:
     *		/obs/connectObs
     *
     *	via GraphQL:
     *		query { obs }
     */
    connectObs: {
      permission: C.PERM_OWNER,
      handler(ctx) {
        this.obsConnect();
      },
    },

    /**
     * 	Disconnect obs.
     *
     *	via REST:
     *		GET /obs
     *		GET /obs/disconnectObs?channel=text
     *
     *	via Websocket:
     *		/obs/disconnectObs
     *
     *	via GraphQL:
     *		query { obs }
     */
    disconnectObs: {
      permission: C.PERM_OWNER,
      handler(ctx) {
        this.obsDisconnect();
      },
    },

  },

  methods: {
    /**
     * Connect obs.
     */
    obsConnect() {
      obs.connect();
    },

    /**
     * Disconnect obs.
     */
    obsDisconnect() {
      obs.disconnect();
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
    obs.setContext(ctx);
  },

  /**
   * Websocket options
   */
  socket: {
    // Fired after a new socket connected
    afterConnection(socket, io) {
    },
  },

};
