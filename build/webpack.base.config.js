'use strict';

const path = require('path');
const webpack = require('webpack');
const VueLoaderPlugin = require('vue-loader/lib/plugin');

module.exports = {
  devtool: 'inline-source-map',

  entry: {
    app: ['./client/app/main.js'],
    vendor: [
      "es6-promise",
      'vue',
      'vue-router',
      'vuex',
      'lodash',
      'moment',
      "jquery",
      "axios",
      "toastr",
      //"vue-form-generator",
      //"vue-websocket",
      "vue-socket.io",
      "apollo-client",
      "graphql-tag",
      'i18next',
    ],
    frontend: ['./client/frontend/main.js'],
  },

  output: {
    path: path.resolve(__dirname, '..', 'server', 'public', 'app'),
    publicPath: '/app/',
    filename: '[name].js',
    chunkFilename: '[name].chunk.js',
  },

  module: {
    noParse: /es6-promise\.js$/, // avoid webpack shimming process
    rules: [
      {
        test: /\.css$/,
        use: ['style-loader', 'css-loader'],
      },
      // ES6/7 syntax and JSX transpiling out of the box
      {
        test: /\.js$/,
        loader: 'babel-loader',
        exclude: [/node_modules/, /vendor/],
      },
      {
        test: /\.gif$/,
        loader: 'url-loader',
        options: {
          name: 'images/[name]-[hash:6].[ext]',
          limit: 10000,
        },
      },
      {
        test: /\.png$/,
        loader: 'url-loader',
        options: {
          name: 'images/[name]-[hash:6].[ext]',
          limit: 10000,
        },
      },
      {
        test: /\.jpg$/,
        loader: 'file-loader',
        options: {
          name: 'images/[name]-[hash:6].[ext]',
        },
      },
      // required for font-awesome icons
      {
        test: /\.(woff2?|svg)$/,
        loader: 'url-loader',
        options: {
          limit: 10000,
          name: '[name].[ext]',
          outputPath: 'fonts/',
          prefix: 'font/',
        },
      },
      {
        test: /\.(ttf|eot)$/,
        loader: 'file-loader',
        options: {
          name: '[name].[ext]',
          outputPath: 'fonts/',
          prefix: 'font/',
        },
      },
      {
        test: /\.mjs$/,
        include: /node_modules/,
        type: 'javascript/auto',
      },
    ],
  },

  resolve: {
    extensions: ['.vue', '.js', '.json', '.mjs'],
    mainFiles: ['index'],
    alias: {
      images: path.resolve(__dirname, '..', 'client', 'images'),
      vue$: "vue/dist/vue.common.js"
    },
  },

  performance: {
    hints: false,
  },

  infrastructureLogging: {
    level: 'warn',
  },

  plugins: [
    new VueLoaderPlugin(),
  ],
};
