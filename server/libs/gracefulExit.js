'use strict';

const chalk = require('chalk');
const moment = require('moment');
const config = require('../config');
const logger = require('../core/logger');
const mongoose = require('../core/mongoose');
const agenda = require('../core/agenda');

const gracefulExit = function () {
  if (mongoose.connection.readyState === 0) {
    return process.exit(0);
  }
  mongoose.connection.close(() => agenda.stop(() => {
    logger.info({});
    logger.info(chalk.bold('---------------------[ Server stopped at %s Uptime: %s ]---------------------------'), moment().format('YYYY-MM-DD HH:mm:ss.SSS'), moment.duration(process.uptime() * 1000).humanize());
    return process.exit(0);
  }));
};

process.on('SIGINT', gracefulExit).on('SIGTERM', gracefulExit);
