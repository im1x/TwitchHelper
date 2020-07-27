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

const RecommendationsSchema = new Schema({
  _id: {
    type: String,
  },
  icons: [{
    type: String,
  }],
  stream: {
    type: String,
  },
  title: {
    type: String,
  },
}, schemaOptions);

const Recommendations = mongoose.model('Recommendations', RecommendationsSchema);

module.exports = Recommendations;
