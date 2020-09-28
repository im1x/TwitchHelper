'use strict';

const logger = require('../../../core/logger');
const C = require('../../../core/constants');
const store = require('./memstore');
const obs = require('../../../core/obs-control');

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
     *		GET /obs/connectObs
     *		POST /obs/connectObs
     *
     *	via Websocket:
     *		/obs/connectObs
     */
    connectObs: {
      permission: C.PERM_OWNER,
      handler(ctx) {
        obs.connect();
        return { connectionStatus: obs.getConnectionStatus() };
      },
    },

    /**
     * 	Disconnect obs.
     *
     *	via REST:
     *		GET /obs/disconnectObs
     *		POST /obs/disconnectObs
     *
     *	via Websocket:
     *		/obs/disconnectObs
     */
    disconnectObs: {
      permission: C.PERM_OWNER,
      handler(ctx) {
        obs.disconnect();
        return { connectionStatus: obs.getConnectionStatus() };
      },
    },

    /**
     * 	Get obs connection status.
     *
     *	via REST:
     *		GET /obs/connectionStatus
     *		POST /obs/connectionStatus
     *
     *	via Websocket:
     *		/obs/disconnectObs
     */
    connectionStatus: {
      handler(ctx) {
        return { connectionStatus: obs.getConnectionStatus() };
      },
    },

  },

  methods: {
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
