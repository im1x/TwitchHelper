'use strict';

const path = require('path');
const webpack = require('webpack');

const merge = require('webpack-merge');
// let StatsPlugin = require("stats-webpack-plugin");
// const UglifyJsPlugin = require('uglifyjs-webpack-plugin');
const TerserPlugin = require('terser-webpack-plugin');
const MiniCssExtractPlugin = require('mini-css-extract-plugin');
const baseWpConfig = require('./webpack.base.config');
//const BundleAnalyzerPlugin = require('webpack-bundle-analyzer').BundleAnalyzerPlugin;

module.exports = merge(baseWpConfig, {
  mode: 'production',
  //devtool: '(none)',
  module: {
    rules: [
      {
        test: /\.scss$/,
        use: [
          MiniCssExtractPlugin.loader,
          {
            loader: 'css-loader', /* ,
						options: {
							modules: true,
							sourceMap: true,
							importLoader: 2
						} */
          },
          'sass-loader',
        ],
      }, {
        test: /\.vue$/,
        loader: 'vue-loader',
        options: {
          loaders: {
            sass: [
              MiniCssExtractPlugin.loader,
              {
                loader: 'css-loader', /* ,
								options: {
									modules: true,
									sourceMap: true,
									importLoader: 2
								} */
              },
              'sass-loader',
            ],
          },
        },
      }, {
        test: /\.pug$/,
        loader: 'pug-plain-loader',
      },
    ],
  },
  optimization: {
    splitChunks: {
      cacheGroups: {
        vendor: {
          test: 'vendor',
          name: 'vendor',
          enforce: true,
        },
      },
    },
    minimize: true,
    minimizer: [
      new TerserPlugin({
        extractComments: false,
      }),
/*      new UglifyJsPlugin({
        warningsFilter: src => true,
      }),*/
    ],
  },
  plugins: [
    new webpack.DefinePlugin({
      'process.env': {
        NODE_ENV: JSON.stringify('production'),
      },
    }),
    new webpack.LoaderOptionsPlugin({
      minimize: true,
    }),

    new MiniCssExtractPlugin({
      filename: 'styles/[name].css',
    }),

    //new BundleAnalyzerPlugin(),
    /* new StatsPlugin(path.resolve(__dirname, "stats.json"), {
			chunkModules: true
			//exclude: [/node_modules[\\\/]react/]
		}) */
  ],
});
