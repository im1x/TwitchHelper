'use strict';

const fs = require('fs');
const logger = require('../logger');

module.exports = {

  async countPicturesInFolder(path) {
    return new Promise((resolve) => {
      const files = fs.readdirSync(path)
        .filter((fn) => this.isFilePicture(fn));
      console.log(files);
      resolve(files.length);
    });
  },

  isFilePicture(fileName) {
    const types = ['bmp', 'tga', 'png', 'jpeg', 'jpg', 'gif'];
    return types.includes(fileName.split('.')
      .pop());
  },

  async countPicturesInPathsObject(paths) {
    let picturesCount = 0;
    for (const pathObject of paths) {
      const path = pathObject.value;
      if (fs.existsSync(path)) {
        const stat = await fs.lstatSync(path);
        if (stat.isDirectory()) {
          picturesCount += await this.countPicturesInFolder(path);
        } else if (stat.isFile() && this.isFilePicture(path)) {
          picturesCount += 1;
        }
      } else {
        logger.error(`File not found: ${path}`);
      }
    }

    return picturesCount;
  },

};
