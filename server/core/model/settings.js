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

const SettingsSchema = new Schema({
  _id: {
    type: String,
  },

  tags: [{
    label: String,
    value: String,
  }],

  ratings: {
    quality: {
      type: Number,
      default: 10,
    },
    stability: {
      type: Number,
      default: 5,
    },
    charisma: {
      type: Number,
      default: 10,
    },
    originality: {
      type: Number,
      default: 8,
    },
    safety: {
      type: Number,
      default: 7,
    },
    karma: {
      type: Number,
      default: 8,
    },
    hourBonus: {
      type: Number,
      default: 0.125,
    },
  },

  autoadd: {
    delay: {
      type: Number,
      default: 1,
    },
/*    minus_points: {
      type: Number,
      default: -25,
    },*/
  },

  recommendationsIcons: [{
    type: String,
  }],

}, schemaOptions);

const Settings = mongoose.model('Settings', SettingsSchema);

module.exports = Settings;
