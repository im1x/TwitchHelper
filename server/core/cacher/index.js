'use strict';

const _ 				= require('lodash');
const config = require('../../config');
const logger = require('../logger');
// let redis 			= require("../redis");


const MemoryCacher 	= require('./cacher-memory');
// let RedisCacher 	= require("./cacher-redis");

module.exports = function (type, prefix, ttl) {
  switch (type) {
    // case "redis": return new RedisCacher(prefix, ttl);
    default: return new MemoryCacher(prefix, ttl);
  }
};
