'use strict';

const config = require('../../config');
const logger = require('../logger');

const db = require('../mongo');
const mongoose 		= require('../mongoose');

const Schema 			= mongoose.Schema;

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

const MarqueeSchema = new Schema({
  _id: {
    type: String,
  },
  speed: {
    type: Number,
    default: 1,
  },
  repeat: {
    type: Number,
    default: 1,
  },
  value: {
    type: String,
    trim: true,
  },

}, schemaOptions);

const Marquee = mongoose.model('Marquee', MarqueeSchema);

module.exports = Marquee;
