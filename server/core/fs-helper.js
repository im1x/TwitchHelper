'use strict';

const fs = require('fs');

module.exports = {

  async countPicturesInFolder(path) {
    return new Promise((resolve) => {
      const files = fs.readdirSync(path)
        .filter((fn) => this.isFilePicture(fn));
      console.log(files);
      resolve(files.length);

      /*      https://stackoverflow.com/questions/45069514/check-if-string-ends-with-any-of-multiple-characters
            endsWithAny([".", "!", "?"], str);

            https://stackoverflow.com/questions/2727167/how-do-you-get-a-list-of-the-names-of-all-files-present-in-a-directory-in-node-j
            path.extname(filename||'').split('.');

            filename.split('.').pop(); */
    });
  },

  isFilePicture(fileName) {
    const types = ['bmp', 'tga', 'png', 'jpeg', 'jpg', 'gif'];
    return types.includes(fileName.split('.')
      .pop());
  },

  async countPicturesInPathsObject(paths) {
    let picturesCount = 0;
    // await paths.forEach(async (path) => {
    /*    await Promise.all(paths.map(async (path) => {
      console.log(`----------${path}`);
      const stat = await fs.lstatSync(path);
      if (stat.isDirectory()) {
        picturesCount += await this.countPicturesInFolder(path);
        console.log(`=====1====${picturesCount}`);
      } else if (stat.isFile() && this.isFilePicture(path)) {
        picturesCount += 1;
      }
    })); */
    // try {
    for (const pathObject of paths) {
      const path = pathObject.value;
      console.log(`----------${path}`);
      if (fs.existsSync(path)) {
        const stat = await fs.lstatSync(path);
        if (stat.isDirectory()) {
          picturesCount += await this.countPicturesInFolder(path);
          console.log(`=====1====${picturesCount}`);
        } else if (stat.isFile() && this.isFilePicture(path)) {
          picturesCount += 1;
          console.log(`=====2====${picturesCount}`);
        }
      } else {
        console.error(`File not found: ${path}`);
      }
    }
    /*    } catch (err) {
      console.error(err);
    } */

    console.log(`=====3====${picturesCount}`);
    return picturesCount;
  },

};
