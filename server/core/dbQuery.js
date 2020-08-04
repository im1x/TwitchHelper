'use strict';

const moment = require('moment');
const StreamersForCheckCol = require('./model/streamersForCheck');
const StreamersCol = require('./model/streamers.js');
const SettingsCol = require('./model/settings.js');
const ScheduleCol = require('./model/schedule.js');
const RecommendationsCol = require('./model/recommendations.js');
const TokensCol = require('./model/tokens.js');
const _ = require('lodash');
const logger = require('./logger');

module.exports = {

  // -------Streamers for check-------

  async saveStreamersForCheck(streamers) {
    return new Promise((resolve, reject) => {
      StreamersForCheckCol.create(streamers, (err) => {
        if (err && err.code !== 11000) {
          logger.error(err);
          reject(err);
        }
        resolve();
      });
    });
  },

  getStreamersForCheck(filter) {
    return StreamersForCheckCol.find(filter);
  },

  async getStreamersForCheckCount(filter) {
    const count = await StreamersForCheckCol.countDocuments(filter);
    return count;
  },

  async deleteStreamersForCheck(ids) {
    await StreamersForCheckCol.deleteMany({_id: {$in: ids }});
  },

  async approveStreamers(ids) {
    await this.moveDocuments(StreamersForCheckCol, StreamersCol, {_id: {$in: ids}});
  },

  // -------Streamers-------

  getStreamers(filter) {
    return StreamersCol.find(filter);
  },

  async getStreamersCount(filter) {
    const count = await StreamersCol.countDocuments(filter);
    return count;
  },

  async saveStreamers(streamers) {
    return new Promise((resolve, reject) => {
      StreamersCol.create(streamers, (err) => {
        if (err && err.code !== 11000) {
          logger.error(err);
          reject(err);
        }
        resolve();
      });
    });
  },


  async deleteStreamers(ids) {
    await StreamersCol.deleteMany({_id: {$in: ids }});
  },

  async updateStreamer(streamer) {
    const updateStreamer = await StreamersCol.updateOne({_id: streamer._id}, streamer);
    return updateStreamer;
  },

  async updateStreamers(streamers) {
    const updateStreamers = await this.updateDocuments(StreamersCol, streamers);
    return updateStreamers;
  },

  async getTags() {
    const settings = await SettingsCol.findOne();
    return settings.tags;
  },

  async getAllStreamersIds() {
    const allStreamersIds = await StreamersCol.find({}, { _id: 1 });
    return allStreamersIds.map(a => a._id);
  },

  async getStreamersIdsForRecommendations(limit) {
    const streamersIds = await StreamersCol
      .find({ isOnline: true, allowRecommend: true }, { _id: 1 })
      .sort({ viewer_count: -1 })
      .limit(limit);
    return streamersIds.map(a => a._id);
  },

  async streamerRatingCalculation() {
    const {ratings} = await SettingsCol.findOne({}, {_id: 0, ratings: 1});
    const streamers = await StreamersCol.find({}, {ratings: 1, static_score: 1, score: 1, last_show: 1});
    const results = [];
    streamers.forEach((streamer) => {
      const current = {};
      current._id = streamer._id;
      current.static_score = ((streamer.ratings.quality * ratings.quality)
        + (streamer.ratings.stability * ratings.stability)
        + (streamer.ratings.charisma * ratings.charisma)
        + (streamer.ratings.originality * ratings.originality)
        + (streamer.ratings.safety * ratings.safety)
        + (streamer.ratings.karma * ratings.karma));

      current.score = current.static_score + (moment().diff(streamer.last_show, 'hours') * ratings.hourBonus);
      results.push(current);
    });
    await this.updateStreamers(results);
  },

  // -------Schedule-------
  async rewriteSchedule(tasks) {
    await ScheduleCol.deleteMany({});
    const rewriteSchedule = await this.insertDocuments(ScheduleCol, tasks);
    return rewriteSchedule;
  },

  getSchedule() {
    return ScheduleCol.find();
  },

  async getStreamersForAutocomplete() {
    const streamersForAutocomplete = await StreamersCol.find({}, {
      _id: 0,
      display_name: 1,
      isOnline: 1,
    });
    return streamersForAutocomplete;
  },

  async getStreamersForAutoAdd(limit, exclude, isTimeFilter) {
    const { autoadd } = await SettingsCol.findOne({}, { _id: 0, autoadd: 1 });
    let timeFilter = new Date(new Date().setHours(new Date().getHours() - autoadd.delay));

    if (!isTimeFilter) {
      timeFilter = Date.now();
    }
    const streamersForAutoAdd = await StreamersCol.find({
      allowQueue: true,
      isOnline: true,
      display_name: { $nin: exclude },
      last_show: {
        $lt: timeFilter,
      },
    }, {
      _id: 0,
      display_name: 1,
    }).sort({ score: -1 }).limit(limit);

    return streamersForAutoAdd;
  },

  async lastShowUpdate(nickname) {
    const updateStreamer = await StreamersCol.updateOne({ display_name: nickname },
      { $set: { last_show: new Date() } });

    return updateStreamer;
  },

  // -------Recommendations-------
  async getRecommendationsIcons() {
    const settings = await SettingsCol.findOne();
    return settings.recommendationsIcons;
  },

  async rewriteRecommendations(recommendations) {
    await RecommendationsCol.deleteMany({});
    const rewriteRecommendations = await this.insertDocuments(RecommendationsCol, recommendations);
    return rewriteRecommendations;
  },

  getRecommendations() {
    return RecommendationsCol.find();
  },

  // -------Tokens-------
  async getTokensTwitch() {
    const tokens = await TokensCol.findOne();
    return tokens.twitch;
  },


  async moveDocuments(sourceSchema, targetSchema, filter) {
    const sourceDocs = await sourceSchema.collection.find(filter);

    // console.log(`Moving ${await sourceDocs.count()} documents from ${sourceSchema.collection.collectionName} to ${targetSchema.collection.collectionName}`);

    const idsOfCopiedDocs = await this.insertDocuments(targetSchema, sourceDocs);

    const targetDocs = await targetSchema.find({_id: {$in: idsOfCopiedDocs}});
    await this.deleteDocuments(sourceSchema, targetDocs);
  },

  async insertDocuments(collection, documents) {
    const insertedIds = [];
    const bulkWrites = [];

    await documents.forEach((doc) => {
      const {_id} = doc;

      insertedIds.push(_id);
      bulkWrites.push({
        insertOne: {
          document: doc,
        },
      });
    });

    if (bulkWrites.length){ await collection.bulkWrite(bulkWrites, {ordered: false})
      .catch((err) => {
        // ignore duplicate
      });
    }

    return insertedIds;
  },

  async updateDocuments(collection, documents) {
    const updatedIds = [];
    const bulkWrites = [];

    await documents.forEach((doc) => {
      const {_id} = doc;

      updatedIds.push(_id);
      bulkWrites.push({
        updateOne: {
          filter: {_id},
          update: doc,
        },
      });
    });

    if (bulkWrites.length){ await collection.bulkWrite(bulkWrites, {ordered: false})
      .catch((err) => {
        // ignore
      });
    }
    return updatedIds;
  },

  async deleteDocuments(collection, documents) {
    const bulkWrites = [];

    await documents.forEach(({_id}) => {
      bulkWrites.push({
        deleteOne: {
          filter: {_id},
        },
      });
    });

    if (bulkWrites.length) await collection.bulkWrite(bulkWrites, {ordered: false});
  },


};
