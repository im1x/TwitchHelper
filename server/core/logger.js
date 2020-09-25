'use strict';

const winston = require('winston');
const path = require('path');
const fs = require('fs');
const mkdirp = require('mkdirp');

const config = require('../config');

const transports = [];

const alignColorsAndTime = winston.format.combine(
  winston.format.timestamp({
    format: 'HH:mm:ss:SSS DD.MM.YY',
  }),
  winston.format.printf(
    info => `${info.timestamp} ${info.level}:${info.message}`,
  ),
);

/**
 * Console transporter
 */
transports.push(new winston.transports.Console({
  level: config.logging.console.level,
  format: winston.format.combine(winston.format.colorize(), alignColorsAndTime),
}));


/**
 * File transporter
 */
if (config.logging.file.enabled) {
  // Create logs directory
  const logDir = config.logging.file.path;
  console.log(logDir);
  if (!fs.existsSync(logDir)) {
    mkdirp(logDir);
  }

  transports.push(new (require('winston-daily-rotate-file'))({
    filename: path.join(logDir, 'server-%DATE%.log'),
    datePattern: 'HH-DD-MM-YYYY',
    frequency: '24h',
    maxFiles: '7d',
    level: config.logging.file.level || 'info',
    format: winston.format.combine(alignColorsAndTime),
    timestamp: true,
    json: config.logging.file.json || false,
    handleExceptions: true,
  }));

  if (config.logging.file.exceptionFile) {
    transports.push(new winston.transports.File({
      filename: path.join(logDir, 'exceptions.log'),
      level: 'error',
      format: winston.format.combine(alignColorsAndTime),
      timestamp: true,
      json: config.logging.file.json || false,
      prettyPrint: true,
      handleExceptions: true,
      humanReadableUnhandledException: true,
    }));
  }
}

const loggerWinston = winston.createLogger({
  level: 'debug',
  transports,
  exitOnError: false,
});

const logger = {
  log: loggerWinston.log.bind(loggerWinston),
  info: loggerWinston.info.bind(loggerWinston),
  debug: loggerWinston.debug.bind(loggerWinston),
  error: loggerWinston.error.bind(loggerWinston),
  warn: loggerWinston.warn.bind(loggerWinston),
  verbose: loggerWinston.verbose.bind(loggerWinston),
};

module.exports = logger;
