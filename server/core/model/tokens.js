'use strict';

const config = require('../../../config');
const logger = require('../logger');

const db = require('../mongo');
const mongoose = require('../mongoose');

const Schema = mongoose.Schema;

const schemaOptions = {
  toObject: {
    virtuals: true,
  },
  toJSON: {
    virtuals: true,
  },
  versionKey: false,
  id: false,
};

const TokensSchema = new Schema({
  _id: {
    type: String,
  },
  twitch: {
    clientId: {
      type: String,
    },
    accessToken: {
      type: String,
    },
    clientSecret: {
      type: String,
    },
    twitchPrivateClientId: {
      type: String,
    },
  },
}, schemaOptions);

const Tokens = mongoose.model('Tokens', TokensSchema);

module.exports = Tokens;
