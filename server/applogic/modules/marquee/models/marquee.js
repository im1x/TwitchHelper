'use strict';

const config = require('../../../../config');
const logger = require('../../../../core/logger');

const db = require('../../../../core/mongo');
const mongoose 		= require('../../../../core/mongoose');

const Schema 			= mongoose.Schema;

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
