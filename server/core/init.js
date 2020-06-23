'use strict';

const fs		= require('fs');
const mkdirp 	= require('mkdirp');
const util = require('util');
const logger 	= require('../core/logger');
const config	= require('../config');

// Create data folder if not exist
if (!fs.existsSync(config.dataFolder)) {
  mkdirp.sync(config.dataFolder);
}

// Print to console the full config in dev mode
/*if (!config.isProductionMode()) {
  logger.info('Loaded configuration:');
  logger.info(config);
  logger.info('');
}*/
