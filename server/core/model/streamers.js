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

const StreamersSchema = new Schema({
  _id: {
    type: String,
  },
  allowQueue: {
    type: Boolean,
    default: false,
  },
  allowRecommend: {
    type: Boolean,
    default: true,
  },
  allowMonitoring: {
    type: Boolean,
    default: false,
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
  isOnline: {
    type: Boolean,
  },
  sex: {
    type: String,
    default: 'm',
  },
  view_count: {
    type: Number,
  },
  viewer_count: {
    type: Number,
  },
  followers_count: {
    type: Number,
  },
  last_stream: {
    type: Date,
  },
  links: {
    type: String,
    default: '',
  },
  tags: {
    type: [
      {
        type: String,
      },
    ],
  },
  descr: {
    type: String,
    default: '',
  },
  notes: {
    type: String,
    default: '',
  },

  ratings: {
    quality: {
      type: Number,
      default: 5,
    },
    stability: {
      type: Number,
      default: 5,
    },
    charisma: {
      type: Number,
      default: 5,
    },
    originality: {
      type: Number,
      default: 5,
    },
    safety: {
      type: Number,
      default: 5,
    },
    karma: {
      type: Number,
      default: 5,
    },
  },

  last_show: {
    type: Date,
    default: Date.now,
  },
  static_score: {
    type: Number,
  },
  score: {
    type: Number,
  },

}, schemaOptions);

const Streamers = mongoose.model('Streamers', StreamersSchema);

module.exports = Streamers;
