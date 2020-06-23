'use strict';


const	path 			= require('path');
const	fs 				= require('fs');
const	http 			= require('http');
const _ 				= require('lodash');

const	cookieParser 	= require('cookie-parser');
const	passport 		= require('passport');
const	socketio 		= require('socket.io');
const	session 		= require('express-session');
const	MongoStore 		= require('connect-mongo')(session);
const config 			= require('../config');
const logger 			= require('./logger');

let Services; // circular references

const self = {
  /**
	 * IO server instance
	 * We will assign it in `init`
	 */
  IO: null,

  /**
	 * Mongo store instance.
	 * We will assign it in `init`
	 */
  mongoStore: null,

  /**
	 * IO namespaces
	 * @type {Object}
	 */
  namespaces: {},

  /**
	 * List of logged in online users/sockets
	 * @type {Array}
	 */
  userSockets: [],

  /**
	 * Init Socket.IO module and load socket handlers
	 * from applogic
	 *
	 * @param  {Object} app Express App
	 * @param  {Object} db  MongoDB connection
	 */
  init(app, db) {
    // Create a MongoDB storage object
    self.mongoStore = new MongoStore({
      mongooseConnection: db,
      collection: config.sessions.collection,
      autoReconnect: true,
    });

    // Create a new HTTP server
    const server = http.createServer(app);

    // Create a new Socket.io server
    const IO = socketio(server);

    app.io = self;
    self.IO = IO;

    // Add common handler to the root namespace
    self.initNameSpace('/', IO, self.mongoStore);
    IO.on('connection', (socket) => {
      socket.on('welcome', (msg) => {
        logger.info(`Incoming welcome message from ${socket.request.user.username}:`, msg);
      });
    });

    const services = require('./services');
    services.registerSockets(IO, self);

    return server;
  },

  /**
	 * Create a new Socket.IO namespace
	 *
	 * @param {any} ns		name of namespace
	 * @param {any} role	required role for namespace
	 * @returns
	 */
  addNameSpace(ns, role) {
    let io = self.namespaces[ns];
    if (io == null) {
      io = self.IO.of(ns);
      self.initNameSpace(ns, io, self.mongoStore, role);
    }

    return io;
  },

  /**
	 * Initialize IO namespace. Apply authentication middleware
	 *
	 * @param  {String} ns         		Name of namespace
	 * @param  {Object} io         		IO instance
	 * @param  {Object} mongoStore 		Mongo Session store
	 * @param  {Object} roleRequired 	required role
	 */
  initNameSpace(ns, io, mongoStore, roleRequired) {
    // Intercept Socket.io's handshake request
    io.use((socket, next) => {
      // Use the 'cookie-parser' module to parse the request cookies
      cookieParser(config.sessionSecret)(socket.request, {}, (err) => {
        // Get the session id from the request cookies
        const sessionId = socket.request.signedCookies ? socket.request.signedCookies[config.sessions.name] : undefined;

        if (!sessionId) {
          logger.warn('sessionId was not found in socket.request');
          return next(new Error('sessionId was not found in socket.request'), false);
        }

        // Use the mongoStorage instance to get the Express session information
        mongoStore.get(sessionId, (err, session) => {
          if (err) return next(err, false);
          if (!session) return next(new Error(`session was not found for ${sessionId}`), false);

          // Set the Socket.io session information
          socket.request.session = session;

          // Set the socketID to session
          session.socket = socket.id;
          mongoStore.set(sessionId, session);

          // Use Passport to populate the user details
          passport.initialize()(socket.request, {}, () => {
            passport.session()(socket.request, {}, () => {
              if (socket.request.user) {
                const user = socket.request.user;

                if (roleRequired) {
                  if (user.roles && user.roles.indexOf(roleRequired) !== -1) next(null, true);
                  else {
                    logger.warn(`Websocket user has no access to this namespace '${ns}'!`, user.username);
                    next(new Error(`You have NO access to this namespace '${ns}'!`), false);
                  }
                } else next(null, true);
              } else {
                // public webSocket
                next(null, true);
              }
            });
          });
        });
      });
    });

    // Add an event listener to the 'connection' event
    io.on('connection', (socket) => {
      if (!Services) Services = require('./services');

      console.log('connection______________________');
      console.log(_.map(self.userSockets, 'request.user._id'));
      //console.log(self.userSockets);

      Services.emit('socket:connect', socket);
      if (socket.request.user) {
        console.log('addOnlineUser______________________');
        self.addOnlineUser(socket);
        logger.debug(`WS client connected to namespace ${io.name || 'root'}! User: ${socket.request.user.username}`);
      } else {
        logger.debug(`WS client connected to namespace ${io.name || 'root'}! User: not authorized`);
      }

      socket.on('disconnect', () => {
        Services.emit('socket:connect', socket);
        if (socket.request.user) {
          self.removeSocket(socket);
        }
        logger.debug(`WS client disconnected from namespace ${io.name || 'root'}!`);
      });
    });

    self.namespaces[ns] = io;
  },

  /**
	 * Emit a message to a namespace
	 *
	 * @param {any} namespace
	 * @param {any} command
	 * @param {any} data
	 * @returns
	 */
  nsEmit(namespace, command, data) {
    if (self.namespaces[namespace]) {
      self.namespaces[namespace].emit(command, data);
      return true;
    }
  },

  /**
	 * Add a socket to the online users list
	 *
	 * @param {any} socket
	 */
  addOnlineUser(socket) {
    //if (!_.includes(_.map(self.userSockets, 'request.user._id'), socket.request.user._id)) {
    //self.removeOnlineUser(socket);
    //console.log(_.map(self.userSockets, 'request.user._id'));
    self.userSockets.push(socket);
    console.log(_.map(self.userSockets, 'request.user._id'));
    console.log(_.map(self.userSockets, 'id'));
  },

  /**
	 * Remove a socket from the online users
	 *
	 * @param {any} socket
	 */
  removeSocket(socket) {
    _.remove(self.userSockets, s => s == socket);
  },

  /**
	 * Remove sockets of user from the online users
	 *
	 * @param {any} socket
	 */
  removeOnlineUser(socket) {
    _.remove(self.userSockets, s => s.request.user._id == socket.request.user._id);
  },

};

module.exports = self;
