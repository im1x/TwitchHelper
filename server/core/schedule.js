'use strict';

const moment = require('moment');
const _ = require('lodash');
const dbQuery = require('./dbQuery');
const logger = require('./logger');
const obsControl = require('./obs-control');
const twitchApiHelper = require('./helpers/twitch-api-helper');
const youTubeApiHelper = require('./helpers/youtube-api-helper');
const ffmpegHelper = require('./helpers/ffmpeg-helper');
const fsHelper = require('./helpers/fs-helper');
const obsConfig = require('../config/obs');

let serviceQueue = null;
let ctxQueue = null;

let sayCurrentOrPreviousInfo = null;

let tasks = [];

const autoAddTask = { enabled: false, duration: 900000 };

moment.locale('ru');

const self = module.exports = {

  async init() {
    serviceQueue = require('./services').get('queue');
    const Context = require('./context');
    ctxQueue = new Context(serviceQueue);

    sayCurrentOrPreviousInfo = require('./chat-bot').sayCurrentOrPreviousInfo;

    tasks = await dbQuery.getSchedule();

    setInterval(() => {
      console.time('ticker');
      self.scheduleTick();
      console.timeEnd('ticker');
    }, 1000);
  },

  scheduleTick() {
    if (tasks.length) {
      const task = tasks[0];
      if (task.status === 'wait') {
        task.status = 'run';
        sayCurrentOrPreviousInfo(tasks.slice(0, 2), true);
        logger.info(`Run new schedule task: ${task.title}`);

        if (task.type === 'stream') {
          dbQuery.lastShowUpdate(task.stream);
          if (task.duration) {
            task.timeEnd = moment().add(moment.duration(task.time)).toISOString();
          } else {
            task.timeEnd = moment(task.time, 'LTS').toISOString();
          }
        } else { // clip, youtube, videofile, slideshow
          task.timeEnd = moment().add(moment.duration(task.time)).toISOString();
        }

        this.saveAndSend();
        this.changeVideoContent();
      } else if (task.status === 'run') {
        if (moment().isAfter(task.timeEnd)) {
          sayCurrentOrPreviousInfo(tasks.slice(0, 2), false);
          logger.info(`Stop schedule task: ${task.title}`);
          tasks.shift();
          this.addTaskIfNeed();
          this.saveAndSend();
        }
      }
    }
  },

  async addTask(task) {
    const resTask = task;
    resTask.status = 'wait';
    resTask._id = moment().valueOf();

    switch (resTask.type) {
      case 'stream':
        resTask.title = resTask.stream;
        break;

      case 'clip': {
        const clipInfo = await twitchApiHelper.getClipInfo(resTask.clip, resTask.videoQuality);
        resTask.time = clipInfo.duration * 1000;
        resTask.title = `${clipInfo.streamer} - ${clipInfo.title}`;
        resTask.url = clipInfo.url;
        break;
      }

      case 'youtube': {
        const videoInfo = await youTubeApiHelper.getVideoInfo(resTask.url);
        resTask.time = videoInfo.duration;
        resTask.title = `${videoInfo.channel} - ${videoInfo.title}`;
        break;
      }

      case 'videofile': {
        const videoInfo = await ffmpegHelper.getFFprobeInfo(resTask.url);
        resTask.time = videoInfo.format.duration * 1000;
        break;
      }

      case 'slideshow': {
        if (!_.isEmpty(resTask.url)) {
          resTask.files.push({ value: resTask.url });
        }
        delete resTask.url;
        resTask.timeslide *= 1000;
        const picturesCount = await fsHelper.countPicturesInPathsObject(resTask.files);
        resTask.title = `${resTask.title} (${picturesCount})`;
        resTask.time = (resTask.timeslide + obsConfig.parameters.slideshowAnimationDuration) * picturesCount;
        _.forEach(resTask.files, (element, index) => {
          resTask.files[index].hidden = false;
          resTask.files[index].selected = false;
        });
        break;
      }

      default:
        break;
    }

    if (resTask.position === 1) {
      tasks.push(resTask);
    } else {
      tasks.splice(resTask.position - 1, 0, resTask);
    }

    logger.info(`New task added in schedule: ${resTask.title}`);
    this.saveAndSend();
  },

  changeVideoContent() {
    const task = tasks[0];
    switch (task.type) {
      case 'stream':
        twitchApiHelper.getHlsUrlByChannel(task.stream, task.videoQuality).then((url) => {
          obsControl.setVideoSource(url);
          logger.info(`Set video source (stream): ${task.title}`);
        }).catch(() => {
          logger.warn(`Stream not available: ${task.title}. Skipping`);
          this.skipTask();
        });
        break;

      case 'clip':
        logger.info(`Set video source (clip): ${task.title}`);
        obsControl.setVideoSource(task.url);
        break;

      case 'youtube':
        logger.info(`Set video source (youtube): ${task.title}`);
        obsControl.setYouTubeSource(task.url);
        break;

      case 'videofile':
        logger.info(`Set video source (videofile): ${task.title}`);
        obsControl.setVideoSource(task.url);
        break;

      case 'slideshow':
        logger.info(`Set video source (slideshow): ${task.title}`);
        obsControl.setSlideshowSource(task.files, task.timeslide);
        break;

      default:
        break;
    }
  },

  getList() {
    return tasks;
  },

  getAutoAdd() {
    return autoAddTask;
  },

  setTasks(newSortedTasks) {
    tasks = newSortedTasks;
    this.saveAndSend();
  },

  removeTask(id) {
    tasks.splice(id, 1);
    this.addTaskIfNeed();
    this.saveAndSend();
  },

  skipTask() {
    sayCurrentOrPreviousInfo(tasks.slice(0, 2), false);
    this.removeTask(0);
  },

  setAutoAddTask(settings) {
    autoAddTask.enabled = settings.enabled;
    autoAddTask.duration = moment.duration(settings.duration).valueOf();
    this.sendAutoAddTask();
    this.addTaskIfNeed();
  },

  async addTaskIfNeed() {
    if (autoAddTask.enabled && tasks.length < 2) {
      const countNeed = 2 - tasks.length;

      const exclude = [];
      tasks.forEach((task) => {
        if (task.type === 'stream') {
          exclude.push(task.stream);
        }
      });

      let streamers = await dbQuery.getStreamersForAutoAdd(countNeed, exclude, true);

      if (streamers.length === 0) {
        logger.warn('Not found any streamers for auto add');
        streamers = await dbQuery.getStreamersForAutoAdd(countNeed, exclude, false);
      }

      if (streamers.length === 0) {
        logger.warn('Not found any streamers for auto add, even ignoring time');
      }

      streamers.forEach((streamer) => {
        const task = {
          type: 'stream',
          duration: true,
          position: 1,
          time: autoAddTask.duration,
          stream: streamer.display_name,
          autoAdd: true,
        };
        this.addTask(task);
      });
    }
  },

  async checkCurrentStreamOnline() {
    const task = tasks[0];
    if (task && task.status === 'run' && task.type === 'stream') {
      const streamers = await dbQuery.getStreamers({ display_name: task.stream }).collation({ locale: 'en', strength: 2 });
      if (streamers.length !== 0) {
        if (!streamers[0].isOnline) {
          this.skipTask();
        }
        return;
      }
      const streamersFromApi = await twitchApiHelper.getStreamsByName(task.stream);
      if (streamersFromApi.length === 0) {
        this.skipTask();
      }
    }
  },

  saveAndSend() {
    dbQuery.rewriteSchedule(tasks);
    serviceQueue.notifyModelChanges(ctxQueue, 'changed', tasks);
    serviceQueue.notifyToAllModelChanges(ctxQueue, 'changedShort', tasks.slice(0, 2));
  },
  sendAutoAddTask() {
    serviceQueue.notifyModelChanges(ctxQueue, 'changedAutoAdd', autoAddTask);
  },

};
