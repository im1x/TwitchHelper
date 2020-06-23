'use strict';

let path = require('path');
let pkg = require('./package.json');

module.exports = {

  // Secret for ID hashing
  hashSecret: 'WGOvjmWX4Eh1a4NI3SL33btvrSqp2F5bFQz4WJXpKk0',

  // Secret for session hashing
  sessionSecret: 'yU2hQ0cp5kOqF9FEK2Ivu1Vpra9c29f8gQiBWdNlYvk',

  // Application settings
  app: {
  },

  db: {
    // uri: process.env.MONGO_URI || "mongodb://localhost/vemapp",
    options: {
      user: process.env.MONGO_USERNAME || '',
      pass: process.env.MONGO_PASSWORD || '',
      useNewUrlParser: true,
      useUnifiedTopology: true,
    },
  },


  // Features of application
  features: {
    disableSignUp: false,
    verificationRequired: true
  },

  // Social authentication (OAuth) keys
  authKeys: {

    google: {
      clientID: null,
      clientSecret: null
    },

    facebook: {
      clientID: null,
      clientSecret: null
    },

    github: {
      clientID: null,
      clientSecret: null
    },

    twitter: {
      clientID: null,
      clientSecret: null
    }
  },

  // Logging settings
  logging: {

    console: {
      // level: "debug"
    },

    file: {
      enabled: false,
      // path: path.join(global.rootPath, "logs"),
      // level: "info",
      // json: false,
      // exceptionsSeparateFile: true
    },

    graylog: {
      enabled: false
      // servers: [ { host: "192.168.0.100", port: 12201 } ]
    },

    papertrail: {
      enabled: false,
      host: null,
      port: null,
      level: 'debug',
      program: 'vem'
    },

    logentries: {
      enabled: false,
      token: null
    },

    loggly: {
      enabled: false,
      token: null,
      subdomain: null
    },

    logsene: {
      enabled: false,
      token: null
    },

    logzio: {
      enabled: false,
      token: null
    }

  }

};
