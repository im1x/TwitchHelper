'use strict';


module.exports = {
  connect: {
    address: 'localhost:4444',
    password: '123456',
    autoconnect: false,
  },

  scenes: {
    main: {
      name: 'main',
      elements: {
        twitchHls: 'twitchHls',
        youTube: 'youTube',
        marquee: 'marquee',
      },
    },
    technical: {
      elements: {

      },
    },

  },
};
