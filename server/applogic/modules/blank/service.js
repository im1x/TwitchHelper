'use strict';

const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');

const store 		= require('./memstore');

module.exports = {
  settings: {
    // Name of service
    name: 'blank',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'blank',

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
     * 	Get the value of the blank.
     *
     *	via REST:
     *		GET /blank
     *		GET /blank/find
     *
     *	via Websocket:
     *		/blank/find
     *
     *	via GraphQL:
     *		query { blank }
     */
    find: {
      cache: true,
      handler(ctx) {
        return Promise.resolve(store.counter);
      },
    },

    /**
     * Increment the blank
     *
     *	via REST:
     *		GET /blank/increment
     *
     *	via Websocket:
     *		/blank/increment
     *
     *	via GraphQL:
     *		mutation { counterIncrement }
     */
    increment(ctx) {
      return this.changeCounter(ctx, store.counter + 1);
    },
  },

  methods: {
    /**
     * Change the counter value
     * @param  {Context} ctx   Context of request
     * @param  {Number} value  New value
     * @return {Promise}       Promise with the counter value
     */
    changeCounter(ctx, value) {
      store.counter = value;
      logger.info(`${ctx.user.username} changed the counter to `, store.counter);
      this.notifyModelChanges(ctx, 'changed', store.counter);

      return Promise.resolve(store.counter);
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
    // Namespace of socket
    // nsp: "/counter",

    // Fired after a new socket connected
    afterConnection(socket, io) {
      // logger.info("counter afterConnection");

      // We sent the counter last value to the client
      socket.emit('/blank/changed', store.counter);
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
