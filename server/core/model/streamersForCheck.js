'use strict';

const config = require('../../../config');
const logger = require('../logger');

const db = require('../mongo');
const mongoose = require('../mongoose');

const Schema = mongoose.Schema;

const schemaOptions = {
  //timestamps: true,
  toObject: {
    virtuals: true,
  },
  toJSON: {
    virtuals: true,
  },
  versionKey: false,
  id: false,
};

const StreamersForCheckSchema = new Schema({
  _id: {
    type: String,
  },
  display_name: {
    type: String,
  },
  broadcaster_type: {
    type: String,
  },
  profile_image_url: {
    type: String,
  },
  view_count: {
    type: Number,
  },
  followers_count: {
    type: Number,
  },

}, schemaOptions);

const StreamersForCheck = mongoose.model('StreamersForCheck', StreamersForCheckSchema);

module.exports = StreamersForCheck;
