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
        videoPlayer: 'VideoPlayer',
        youTube: 'YouTube',
        slideshow: 'Slideshow',
        marquee: 'Marquee',
      },
    },
    technical: {
      elements: {

      },
    },

  },
  parameters: {
    slideshowAnimationDuration: 700,
  },
};
