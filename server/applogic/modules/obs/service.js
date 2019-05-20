'use strict';

const logger = require('../../../core/logger');
const C = require('../../../core/constants');
const store = require('./memstore');
const obs = require('../../../core/obs/obs-control');
//let obs;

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
    // Namespace of socket
    // nsp: "/counter",

    // Fired after a new socket connected
    afterConnection(socket, io) {
      // logger.info("counter afterConnection");

      // We sent the counter last value to the client
      //socket.emit('/qwe/changed', store.counter);
    },
  },

  /**
   * Define GraphQL queries, types, mutations.
   * This definitions enable to access this service via graphql
   */
  graphql: {
    query: `
      counter: Int
    `,

    types: '',

    mutation: `
      counterCreate(value: Int!): Int
      counterReset: Int
      counterIncrement: Int
    `,

    resolvers: {

      Query: {
        counter: 'find',
      },

      Mutation: {
        counterCreate: 'create',
        counterReset: 'reset',
        counterIncrement: 'increment',
      },
    },
  },

};


/*
## GraphiQL test ##

# Get value of counter
query getCounter {
  counter
}

# Save a new counter value
mutation saveCounter {
  counterCreate(value: 12)
}

# Reset the counter
mutation resetCounter {
  counterReset
}

# Increment the counter
mutation incrementCounter {
  counterIncrement
}

# Decrement the counter
mutation decrementCounter {
  counterDecrement
}


*/
