'use strict';

import Vue from 'vue';
import Router from 'vue-router';
import Home from '../modules/home';
import Qwe from '../modules/qwe';

Vue.use(Router);

export default new Router({
  routes: [
    { path: "/", component: Home },
    { path: "/qwe", component: Qwe }
    // { path: "/users", component: User, meta: { needRole: "admin" } },
    //{ path: "*", component: NotFound }
  ]
});
