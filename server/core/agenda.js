'use strict';

const moment = require('moment');
const chalk = require('chalk');
const Agenda = require('agenda');
const util = require('util');
const config = require('../config');
const logger = require('./logger');
const dbQuery = require('./dbQuery');
const recommendations = require('./recommendations');
const schedule = require('./schedule');
const twitchHelper = require('./helpers/twitch-api-helper');
const events = require('./events');
const serviceStreamers = require('./services').get('streamers');
const Context = require('./context');

const ctxStreamers = new Context(serviceStreamers);


const agenda = new Agenda({
  db: {
    address: config.db.uri,
    collection: 'agendaJobs',
    options: { useUnifiedTopology: true },
  },
  processEvery: config.agendaTimer || 'one minute',
});

agenda.on('fail', (err, job) => logger.error(`Job failed with error: ${err.message}`));

/**
 * Refresh all streamers status
 */
agenda.define('refreshAllStreamersStatus', async (job) => {
  logger.debug("Running 'refreshAllStreamersStatus' process...");
  try {
    console.time('refreshAllStreamersStatus');
    const streamersIds = await dbQuery.getAllStreamersIds();
    const streamers = await twitchHelper.splitterDelayer(
      twitchHelper.getStreamsStatusById.bind(twitchHelper), streamersIds, 100,
    );
    if (streamers.length !== 0) {
      //logger.info('------------- 11 START checkForUpdatesStreamersStatus -------------');
      //await events.checkForUpdatesStreamersStatus(streamers);
      //logger.info('------------- 12 START dbQuery.updateStreamers -------------');
      await dbQuery.updateStreamers(streamers);
      //logger.info('------------- 13 END -------------');
      serviceStreamers.notifyModelChanges(ctxStreamers, 'refreshAllStreamersStatus');
      // skip streamer if going offline during show
      schedule.checkCurrentStreamOnline();
      // if all streamers offline we need trigger it for auto add streamers
      schedule.addTaskIfNeed();
    }
    console.timeEnd('refreshAllStreamersStatus');
  } catch (error) {
    logger.error('Job running exception!');
    logger.error(error);
    return error;
  }
});

/**
 * Refresh all streamers data
 */
agenda.define('refreshAllStreamers', async (job) => {
  logger.debug("Running 'refreshAllStreamers' process...");
  try {
    console.time('refreshAllStreamers');
    const streamersIds = await dbQuery.getAllStreamersIds();
    const streamers = await twitchHelper.splitterDelayer(
      twitchHelper.getUsersAndFollowsCountAndOnlineStatustById.bind(twitchHelper),
      streamersIds,
      100,
    );
    await dbQuery.updateStreamers(streamers);
    console.timeEnd('refreshAllStreamers');
  } catch (error) {
    logger.error('Job running exception!');
    logger.error(error);
    return error;
  }
});

/**
 * Calculation streamers ratings
 */
agenda.define('calculationStreamersRatings', async (job) => {
  logger.debug("Running 'calculationStreamersRatings' process...");
  try {
    console.time('calculationStreamersRatings');
    await dbQuery.streamerRatingCalculation();
    console.timeEnd('calculationStreamersRatings');
  } catch (error) {
    logger.error('Job running exception!');
    logger.error(error);
    return error;
  }
});

/**
 * Clean or refresh recommendations
 */
agenda.define('cleanOrRefreshRecommendations', async (job) => {
  logger.debug("Running 'cleanOrRefreshRecommendations' process...");
  try {
    console.time('cleanOrRefreshRecommendations');
    await recommendations.cleanOrRefreshRecommendations();
    console.timeEnd('cleanOrRefreshRecommendations');
  } catch (error) {
    logger.error('Job running exception!');
    logger.error(error);
    return error;
  }
});


/**
 * Starting agenda
 */
agenda.on('ready', () => {
  if (config.isTestMode()) return;

  agenda.every('1 minute', 'refreshAllStreamersStatus', null, { skipImmediate: true });
  agenda.every('1 hour', 'refreshAllStreamers');
  agenda.every('9 minute and 30 seconds', 'calculationStreamersRatings');
  agenda.every('3 minute and 10 seconds', 'cleanOrRefreshRecommendations');

  agenda.start();
  logger.info(chalk.yellow('Agenda started!'));
});

module.exports = agenda;
