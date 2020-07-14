'use strict';

const stream = require('stream');
const logger 		= require('../../../core/logger');
const C 	 		= require('../../../core/constants');
const schedule = require('../../../core/schedule');
const dbQuery = require('../../../core/dbQuery');

const store 		= require('./memstore');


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
     * 	Add task.
     *
     *	via REST:
     *		POST /streamers/addtask
     *
     */
    addtask: {
      handler(ctx) {
        console.log('____________________________');
        console.log(ctx.params);
        schedule.addTask(ctx.params.task);
        console.log('____________________________');
/*        if (ctx.params.streamers) {
          return this.saveStreamersByName(ctx, ctx.params.streamers);
        } else {
          throw new Error('Missing streamers from request!');
        }*/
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
        console.log('____________________________');
        console.log(ctx.params);
        schedule.setAutoAddTask(ctx.params);
        console.log('____________________________');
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
        console.log('____________________________');
        console.log(ctx.params);
        schedule.setTasks(ctx.params.tasks);
        console.log('____________________________');
        /*        if (ctx.params.streamers) {
                  return this.saveStreamersByName(ctx, ctx.params.streamers);
                } else {
                  throw new Error('Missing streamers from request!');
                }*/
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
        console.log('____________________________');
        console.log(ctx.params.id);
        schedule.removeTask(ctx.params.id);
        console.log('____________________________');
        /*        if (ctx.params.streamers) {
                  return this.saveStreamersByName(ctx, ctx.params.streamers);
                } else {
                  throw new Error('Missing streamers from request!');
                }*/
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






    getfiles: {
      //cache: true,
      permission: C.PERM_PUBLIC,
      method: ['get'],
      han: 'simple',
      handler(ctx) {

        const playlistAudio = '#EXTM3U\n'
          + '#EXT-X-VERSION:5\n#EXT-X-TARGETDURATION:225\n'
          + '\n'
          + '#EXTINF:225,\n'
          + 'http://localhost:4000/app/videoplayback.webm\n'
          + '#EXT-X-ENDLIST\n';

        const playlistVideo = '#EXTM3U\n'
          + '#EXT-X-VERSION:5\n'
          + '\n'
          + '#EXTINF:190,video\n'
          + 'https://r7---sn-4pvgq-gv8e.googlevideo.com/videoplayback?expire=1581182807&ei=95o-XsiVBoWd7QSS-ZioAg&ip=109.110.76.151&id=o-AHyqcYoIDP0eCM-w9tOQm2aF8K7AfaWcF7AQh4DMPvzs&itag=134&aitags=133,134,135,136,137,160,242,243,244,247,248,278,298,299,302,303&source=youtube&requiressl=yes&mm=31,29&mn=sn-4pvgq-gv8e,sn-n8v7knes&ms=au,rdu&mv=m&mvi=6&pl=19&initcwndbps=1463750&vprv=1&mime=video/mp4&gir=yes&clen=12377314&dur=189.966&lmt=1540940308295757&mt=1581161137&fvip=7&keepalive=yes&fexp=23842630&c=WEB&txp=5432432&sparams=expire,ei,ip,id,aitags,source,requiressl,vprv,mime,gir,clen,dur,lmt&lsparams=mm,mn,ms,mv,mvi,pl,initcwndbps&lsig=AHylml4wRgIhAKe5-eXZj6F8Tc7NYQ27fOWpHqtPbc2azDjUVVVX84FcAiEA73JJWIfNT_YUp-9wY61sU0DqbGCKIJEuwQDIjWC_JTg=&ratebypass=yes&sig=ALgxI2wwRgIhALclcgkejgL-YqH6uz9Qg9Cuts8lhZcidSVJA57J8V6CAiEA5Yv1ENkUbUZHoNX8_IikQCW1zbhw99JlzDCVQ2ryz34=';

        let fileContents;
        if (ctx.params.source === 'audio') {
          fileContents = Buffer.from(playlistAudio);
        } else if (ctx.params.source === 'video') {
          fileContents = Buffer.from(playlistVideo);
        }

        //const fileContents = Buffer.from(resAudio);
        const readStream = new stream.PassThrough();
        readStream.end(fileContents);

        ctx.req.setTimeout(600001);
        ctx.res.set('Content-disposition', 'attachment; filename=audio.m3u8');

        ctx.res.set('Content-Type', 'application/vnd.apple.mpegurl');
        //ctx.res.set('content-length', '3098149');
        //ctx.res.set('accept-ranges', 'bytes');
        //ctx.res.set('x-content-type-options', 'nosniff');
        //ctx.res.setHeader('Content-Type', 'text/plain');
        ctx.res.writeHead(200);
        readStream.pipe(ctx.res);
        //readStream.unpipe(ctx.res);
        //readStream.on('data', (chunk) => { console.log(chunk.toString()); });
/*        readStream.on('end', () => {
          console.log('There will be no more data.');
          ctx.res.end();
        });*/
        //ctx.res.write(resAudio);
        //ctx.res.end();

        //ctx.res.sendFile(resAudio);
        //ctx.res.write(fileContents);
        return;
      },
    },


    /**
     * Increment the queue
     *
     *	via REST:
     *		GET /queue/increment
     *
     *	via Websocket:
     *		/queue/increment
     *
     *	via GraphQL:
     *		mutation { counterIncrement }
     */
    increment(ctx) {
      return this.changeCounter(ctx, store.counter + 1);
    },
  },

  methods: {
    /**
     * Change the counter value
     * @param  {Context} ctx   Context of request
     * @param  {Number} value  New value
     * @return {Promise}       Promise with the counter value
     */
    changeCounter(ctx, value) {
      store.counter = value;
      logger.info(`${ctx.user.username} changed the counter to `, store.counter);
      this.notifyModelChanges(ctx, 'changed', store.counter);

      return Promise.resolve(store.counter);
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
    // logger.info("Initialize counter service!");
  },

  /**
   * Websocket options
   */
  socket: {
    // Namespace of socket
    // nsp: "/counter",

    // Fired after a new socket connected
    afterConnection(socket, io) {
      // logger.info("counter afterConnection");

      // We sent the counter last value to the client
      socket.emit('/queue/changed', store.counter);
    },
  },

};
