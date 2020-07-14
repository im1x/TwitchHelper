'use strict';

const moment = require('moment');
const _ = require('lodash');
const util = require('util');
const SettingsCol = require('./model/settings.js');
const dbQuery = require('./dbQuery');
const logger = require('./logger');
const obsControl = require('./obs/obs-control');
const twitchApiHelper = require('./twitch-api-helper');
const youTubeApiHelper = require('./youtube-api-helper');
const ffmpegHelper = require('./ffmpeg-helper');
const fsHelper = require('./fs-helper');
const obsConfig = require('../config/obs');

/* const serviceSchedule = require('./services').get('schedule');
const Context = require('./context');

const ctxSchedule = new Context(serviceSchedule); */

let serviceQueue = null;
let ctxQueue = null;

// let scheduleCtx;

let tasks = [];

let autoAddTask = { enabled: false, duration: 900000 };

moment.locale('ru');

const self = module.exports = {

  async init() {
    serviceQueue = require('./services').get('queue');
    const Context = require('./context');
    ctxQueue = new Context(serviceQueue);

    tasks = await dbQuery.getSchedule();

    // const self = this;
    setInterval(() => {
      console.time('ticker');
      self.scheduleTick();
      console.timeEnd('ticker');
    }, 1000);
  },

  scheduleTick() {
    // console.time('ticker');

    if (tasks.length) {
      const task = tasks[0];
      if (task.status === 'wait') {
        task.status = 'run';
        switch (task.type) {
          case 'stream':
            dbQuery.lastShowUpdate(task.stream);
            // task._id =
            if (task.duration) {
              task.timeEnd = moment().add(moment.duration(task.time)).toISOString();
            } else {
              task.timeEnd = moment(task.time, 'LTS').toISOString();
            }

            this.saveAndSend();
            break;

          case 'clip':
          case 'youtube':
          case 'videofile':
          case 'slideshow':
            task.timeEnd = moment().add(moment.duration(task.time)).toISOString();
            this.saveAndSend();
            break;

          default:
            break;
        }

        console.log(task.timeEnd);
        this.changeVideoContent();
      } else if (task.status === 'run') {
        if (moment().isAfter(task.timeEnd)) {
          console.log('++++++++++++++++++++++');
          tasks.shift();
          this.addTaskIfNeed();
          this.saveAndSend();
        } else {
          console.log('----------------------');
        }
      }
    }

    console.log('TICK');
  },

  async addTask(task) {
    /*  type: 'stream',
        duration: 'true',
        time: '00:15:00',
        videoQuality: '',
        position: 0,
        startTime: 1577043662949
    */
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

    this.saveAndSend();
  },

  changeVideoContent() {
    const task = tasks[0];
    switch (task.type) {
      case 'stream':
        twitchApiHelper.getHlsUrlByChannel(task.stream, task.videoQuality).then((url) => {
          obsControl.setVideoSource(url);
        }).catch(() => {
          this.skipTask();
        });
        break;

      case 'clip':
        obsControl.setVideoSource(task.url);
        break;

      case 'youtube':
        obsControl.setYouTubeSource(task.url);
        break;

      case 'videofile':
        obsControl.setVideoSource(task.url);
        break;

      case 'slideshow':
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
        console.log('++++++++++++ KONCHILIS ++++++++++++');
        streamers = await dbQuery.getStreamersForAutoAdd(countNeed, exclude, false);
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

  saveAndSend() {
    dbQuery.rewriteSchedule(tasks);
    serviceQueue.notifyModelChanges(ctxQueue, 'changed', tasks);
  },
  sendAutoAddTask() {
    serviceQueue.notifyModelChanges(ctxQueue, 'changedAutoAdd', autoAddTask);
  },

};
