'use strict';

const logger = require('../../../core/logger');
const C = require('../../../core/constants');
const twitchHelper = require('../../../core/twitch-api-helper');

const store = require('./memstore');

module.exports = {
  settings: {
    // Name of service
    name: 'twitchHelper',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'twitchHelper',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: true,

    // Required permission for actions
    permission: C.PERM_PUBLIC,
  },

  // Actions of service
  actions: {
    /**
     * 	Get the value of the twitchHelper.
     *
     *	via REST:
     *		GET /twitchHelper
     *		GET /twitchHelper/hlsurl?channel=text
     *
     *	via Websocket:
     *		/twitchHelper/hlsurl
     *
     *	via GraphQL:
     *		query { twitchHelper }
     */
    hlsurl: {
      cache: true,
      handler(ctx) {
        if (ctx.params.channel) {
          return this.getHlsUrl(ctx, ctx.params.channel, ctx.params.quality);
        } else {
          throw new Error("Missing channel from request!");
        }
      },
    },

    test: {
      handler(ctx) {
        return twitchHelper.getUsersAndFollowsCountByName(["Lasqa", "Lirik", "sodapoppin"]);
      },
    },

  },

  methods: {
    /**
     * Change the counter value
     * @param  {Context} ctx  Context of request
     * @param  {Number} channel  Channel name
     * @return {Promise}  Promise with the hlsUrl string
     */
    async getHlsUrl(ctx, channel, quality) {
      return Promise.resolve({hlsUrl: await twitchHelper.getHlsUrlByChannel(channel, quality) });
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
      socket.emit('/qwe/changed', store.counter);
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
