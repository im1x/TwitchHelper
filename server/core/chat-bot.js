'use strict';

const tmi = require('tmi.js');
const _ = require('lodash');
const botConfig = require('../config/chat-bot');
const dbQuery = require('./dbQuery');
const schedule = require('./schedule');
const logger = require('./logger');
const twitchApiHelper = require('./helpers/twitch-api-helper');

const config = {
  connection: {
    reconnect: true,
    secure: true,
  },
  identity: {
    username: botConfig.tmi.botUsername,
    password: '',
  },
  channels: botConfig.tmi.channels,
};

let client = null;

let whoSkipped = [];
let needToSkip = 99999;

let self = null;

module.exports = {

  async initTokens() {
    const twitchConfig = await dbQuery.getTokensTwitch();
    config.identity.password = `oauth:${twitchConfig.accessToken}`;
    client = new tmi.Client(config);
  },

  async runBot() {
    await this.initTokens();
    self = this;
    client.on('message', this.onMessageHandler);
    client.on('connected', this.onConnectedHandler);

    client.connect();

    setInterval(() => {
      self.sayInfo();
    }, botConfig.infoIntervalSeconds * 1000);
  },

  async onMessageHandler(target, context, msg, isBot) {
    if (!_.startsWith(msg, '!') || isBot) {
      return;
    }

    const msgSplit = _.split(msg.trim(), ' ', 2);

    switch (msgSplit[0].toLowerCase()) {
      case '!пропустить':
      case '!skip':
        if (context.badges.broadcaster || context.mod) {
          schedule.skipTask();
        } else {
          self.userSkip(context);
        }
        break;

      case '!добавить':
      case '!add':
        self.addNewStreamer(context, target, msgSplit[1]);
        break;

      case '!сейчас':
      case '!info':
        self.sayInfo();
        break;

      default:
    }
  },

  onConnectedHandler(addr, port) {
    logger.info(`Connected to chat: ${addr}:${port}`);
  },

  async userSkip(context) {
    if (whoSkipped.includes(context.username)) {
      return;
    }
    if (whoSkipped.length === 0) {
      const thStreamInfo = await twitchApiHelper.getStreamsByName(botConfig.tmi.botUsername);
      if (thStreamInfo[0]) {
        needToSkip = (botConfig.skipPercents / 100) * thStreamInfo[0].viewer_count;
        setTimeout(this.resetSkip, botConfig.skipTimeSeconds * 1000);
      }
    }

    whoSkipped.push(context.username);
    if (context.subscriber) {
      needToSkip -= 5;
    } else {
      needToSkip -= 1;
    }

    if (needToSkip <= 0) {
      schedule.skipTask();
      this.resetSkip();
    }
  },
  resetSkip() {
    needToSkip = 99999;
    whoSkipped = [];
  },

  async addNewStreamer(context, target, streamer) {
    const streamers = await dbQuery.getStreamers({ display_name: streamer }).collation({ locale: 'en', strength: 2 });
    if (streamers.length !== 0) {
      client.say(target, `@${context['display-name']} Стример ${streamer} уже добавлен.`);
      return;
    }

    const streamersForCheck = await dbQuery.getStreamersForCheck({ display_name: streamer }).collation({ locale: 'en', strength: 2 });
    if (streamersForCheck.length !== 0) {
      client.say(target, `@${context['display-name']} Стример ${streamer} уже добавлен на рассмотрение.`);
      return;
    }

    const userInfo = await twitchApiHelper.getUsersAndFollowsCountByName(streamer);
    if (userInfo.length === 0) {
      client.say(target, `@${context['display-name']} Стример ${streamer} не найден.`);
      return;
    }

    if (userInfo[0].followers_count < botConfig.needFollowersToAdd) {
      client.say(target, `@${context['display-name']} Нужно хотя бы ${botConfig.needFollowersToAdd} фолловеров, а у ${userInfo[0].display_name} ${userInfo[0].followers_count}`);
      return;
    }

    dbQuery.saveStreamersForCheck(userInfo[0]);
    client.say(target, `@${context['display-name']} Стример ${userInfo[0].display_name} добавлен на рассмотрение!`);
  },

  async sayInfo() {
    const task = schedule.getList()[0];
    if (!task) {
      return;
    }
    client.say(botConfig.tmi.botUsername, await this.getInfoString(task));
  },

  async sayCurrentOrPreviousInfo(tasks, isCurrent) {
    if (tasks.length < 1) {
      return;
    }

    const info = await self.getInfoString(tasks[0]);
    let firstMessage = '';

    if (isCurrent) {
      firstMessage = 'Сейчас смотрим:';
    } else {
      firstMessage = 'Закончили смотреть:';
    }

    client.say(botConfig.tmi.botUsername, firstMessage);
    client.say(botConfig.tmi.botUsername, info);
  },

  async getInfoString(task) {
    let message = '';
    if (task) {
      switch (task.type) {
        case 'stream':
          message = await this.getFormattedTwitchMessage(task);
          break;

        case 'clip':
          message = `${task.title} https://clips.twitch.tv/${task.clip}`;
          break;

        case 'youtube':
          message = `${task.title} https://youtu.be/${task.url} Если понравилось видео - перейди и поставь 👍`;
          break;

        default:
          message = task.title;
      }
    }
    return message;
  },

  async getFormattedTwitchMessage(task) {
    let finalMessage = '';

    const streamers = await dbQuery.getStreamers({ display_name: task.stream }).collation({locale: 'en', strength: 2 });

    if (streamers.length !== 0 && streamers[0].links) {
      const linksArray = _.split(streamers[0].links, '\n');
      linksArray.unshift(`https://twitch.tv/${streamers[0].display_name}`);

      linksArray.forEach((element, i) => {
        linksArray[i] = `${_.padEnd(linksArray[i].concat(' '), 42, '-')}✅`;
      });

      finalMessage = `${_.padEnd(task.title.concat(' 👈'), 27, '-')} ${_.join(linksArray, ' ')}`;
    } else {
      finalMessage = `${task.title} https://twitch.tv/${task.title}`;
    }
    return finalMessage;
  },

};
