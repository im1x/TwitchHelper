'use strict';

const stream = require('stream');
const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');
const schedule = require('../../../core/schedule');
const dbQuery = require('../../../core/dbQuery');

module.exports = {
  settings: {
    // Name of service
    name: 'queue',

    // Version (for versioned API)
    version: 1,

    // Namespace for rest and websocket requests
    namespace: 'queue',

    // Enable calling via REST
    rest: true,

    // Enable calling via websocket
    ws: true,

    // Required permission for actions
    permission: C.PERM_LOGGEDIN,
  },

  // Actions of service
  actions: {
    /**
     * 	Get the value of the queue.
     *
     *	via REST:
     *		GET /queue
     *		GET /queue/find
     *
     */
    find: {
      //cache: true,
      handler(ctx) {
        return schedule.getList();
      },
    },

    /**
     * 	Get only 2 tasks
     *
     *	via REST:
     *		GET /queue/getShort
     *
     */
    getShort: {
      //cache: true,
      permission: C.PERM_PUBLIC,
      handler(ctx) {
        return schedule.getList().slice(0, 2);
      },
    },

    /**
     * 	Add task.
     *
     *	via REST:
     *		POST /streamers/addtask
     *
     */
    addtask: {
      handler(ctx) {
        if (ctx.params.task) {
          logger.info(`User ${ctx.user.username} added schedule task`);
          schedule.addTask(ctx.params.task);
        } else {
          throw new Error('Missing task from request!');
        }
        return 'ok';
      },
    },

    /**
     * 	change streams auto add option.
     *
     *	via REST:
     *		POST /streamers/changeStreamsAutoAdd
     *
     */
    changeStreamsAutoAdd: {
      handler(ctx) {
        if (ctx.params.duration) {
          if (ctx.params.enabled) {
            logger.info(`User ${ctx.user.username} enabled streamers auto add`);
          } else {
            logger.info(`User ${ctx.user.username} disabled streamers auto add`);
          }
          schedule.setAutoAddTask(ctx.params);
        } else {
          throw new Error('Missing duration from request!');
        }
        return 'ok';
      },
    },

    /**
     * 	Set tasks.
     *
     *	via REST:
     *		PUT /streamers/
     *		PATCH /streamers/
     *
     */
    update: {
      handler(ctx) {
        if (ctx.params.tasks) {
          schedule.setTasks(ctx.params.tasks);
        } else {
          throw new Error('Missing tasks from request!');
        }
        return 'ok';
      },
    },

    /**
     * 	Remove task.
     *
     *	via REST:
     *		DELETE /streamers/
     *
     */
    remove: {
      handler(ctx) {

        if (ctx.params.id) {
          logger.info(`User ${ctx.user.username} removed schedule task`);
          schedule.removeTask(ctx.params.id);
        } else {
          throw new Error('Missing id from request!');
        }
        return 'ok';
      },
    },

    /**
     * 	Get streamers list for autocomplete.
     *
     *	via REST:
     *		GET /queue/streamersAutocomplete
     *
     */
    streamersAutocomplete: {
      //cache: true,
      method: ['get'],
      handler(ctx) {
        return dbQuery.getStreamersForAutocomplete();
      },
    },

    /**
     * 	Get autoAdd settings.
     *
     *	via REST:
     *		GET /queue/streamsAutoAdd
     *
     */
    streamsAutoAdd: {
      //cache: true,
      method: ['get'],
      handler(ctx) {
        return schedule.getAutoAdd();
      },
    },
  },

  /**
   * Initialize this service. It will be called when server load this service.
   * The `ctx` contains the references of `app` and `db`
   * @param  {Context} ctx   Context of initialization
   */
  init(ctx) {
    // Call when start the service
    schedule.init();
  },

};
