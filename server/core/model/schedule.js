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

const ScheduleSchema = new Schema({
  _id: {
    type: String,
  },
  status: {
    type: String,
  },
  type: {
    type: String,
  },
  stream: {
    type: String,
  },
  clip: {
    type: String,
  },
  files: {
    type: Array,
    default: undefined,
  },
  timeslide: {
    type: Number,
  },
  url: {
    type: String,
  },
  title: {
    type: String,
  },
  duration: {
    type: Boolean,
  },
  time: {
    type: String,
  },
  videoQuality: {
    type: String,
  },
  timeEnd: {
    type: Date,
  },
  autoAdd: {
    type: Boolean,
    default: undefined,
  },

}, schemaOptions);

const Schedule = mongoose.model('Schedule', ScheduleSchema);

module.exports = Schedule;
