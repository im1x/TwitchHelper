'use strict';

const path = require('path');
const webpack = require('webpack');

const merge = require('webpack-merge');
const baseWpConfig = require('./webpack.base.config');
//const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

baseWpConfig.entry.app.unshift('webpack-hot-middleware/client');
baseWpConfig.entry.frontend.unshift('webpack-hot-middleware/client');

module.exports = merge(baseWpConfig, {
  mode: 'none',
  devtool: 'inline-source-map',

  module: {
    rules: [
      {
        test: /\.scss$/,
        use: ['style-loader', 'css-loader', 'postcss-loader', 'sass-loader'],
      },
      {
        test: /\.vue$/,
        loader: 'vue-loader',
      }, {
        test: /\.pug$/,
        loader: 'pug-plain-loader',
      },
    ],
  },

  performance: {
    hints: false,
  },

  optimization: {
    emitOnErrors: false,
  },

  plugins: [
    new webpack.HotModuleReplacementPlugin(),
    new webpack.ProvidePlugin({
      process: 'process/browser',
    }),
    //new webpack.NoEmitOnErrorsPlugin(),
    //new BundleAnalyzerPlugin(),
  ],

});
