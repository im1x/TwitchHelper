"use strict";

require("es6-promise/auto");

import Vue from 'vue';
import App from "./core/App";
import store from './core/store';

import axios from "axios";
axios.defaults.headers.post["Content-Type"] = "application/json";

import Filters from "./core/filters";
import VueI18Next from "./core/i18next.js";
import VueSocketIO from 'vue-socket.io'

import 'bootstrap';

Vue.use(Filters);

Vue.use(new VueSocketIO({
  debug: false,
  //connection: `//${window.location.host}`,
  connection: 'http://localhost:4000',
  vuex: {
    store,
    //actionPrefix: 'SOCKET_',
    //mutationPrefix: 'SOCKET_'
  }
}));

Vue.config.productionTip = false;

Vue.use(VueI18Next, (i18next) => {
  let router = require("./core/router").default; // Load only after i18next initialized

  new Vue({
    el: "#app",
    components: {
      App
    },
    router,
    store,
    render: h => h("app")
  });
});
