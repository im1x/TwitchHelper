'use strict';

import Vue from 'vue';
import Router from 'vue-router';
import Home from '../modules/home';
import Qwe from '../modules/qwe';
import Obs from '../modules/obs';
import Marquee from '../modules/marquee';
import MarqueeLines from '../modules/public/marqueeLines';
import MarqueeLinesGsap from '../modules/public/marqueeLinesGsap';
import StreamersCheck from '../modules/streamersCheck';
import Streamers from '../modules/streamers';
import Queue from '../modules/queue';
import Info from '../modules/public/info';
import Recommendations from '../modules/recommendations';
import RecommendationsList from '../modules/public/recommendationsList';
import axios from 'axios';
import store from './store';
//const Qwe = () => import(/* webpackChunkName: "public" */ '../modules/qwe');

Vue.use(Router);

const withPrefix = (prefix, meta, routes) =>
  routes.map( (route) => {
    route.path = prefix + route.path;
    route.meta = meta;
    return route;
  });

let router = new Router({
  routes: [
    { path: "/", component: Home },
    { path: "/qwe", component: Qwe },
    { path: "/obs", component: Obs, meta: {needRole: "admin" } },
    { path: "/marquee", component: Marquee },
    { path: "/streamerscheck", component: StreamersCheck },
    { path: "/streamers", component: Streamers },
    { path: "/queue", component: Queue },
    { path: "/recommendations", component: Recommendations },
    { path: '/login',
      redirect: to => {
        location.href = `http://${window.location.host}/login`;
      }
    },
    ...withPrefix('/pub', {public: true},[
      {
        path: '/marqueelines',
        component: MarqueeLines,
      },
      {
        path: '/marqueelinesgsap',
        component: MarqueeLinesGsap,
      },
      {
        path: '/recommendationslist',
        component: RecommendationsList,
      },
      {
        path: '/info',
        component: Info,
      },
    ]),

    // { path: "/users", component: User, meta: { needRole: "admin" } },
    //{ path: "*", component: NotFound }

  ]
});

router.beforeEach(async (to, from, next) => {
  if (to.matched.some(r => !r.meta.public)) {
    // need authorization
    const nearestWithNeedRole = to.matched.slice().reverse().find(r => r.meta && r.meta.needRole);
    let user = store.getters['session/me'];

    //user not authorized
    if (!user) {
      await axios.get("/api/session/me")
        .then((response, error) => {
          let res = response.data;
          if (res.status == 200) {
            store.commit("session/SET_SESSION_USER", res.data);
            user = res.data;
          }
        })
        .catch((error) => {
          console.error("Request error!", error.response.statusText);
          next('/login');
        });
    }

    // user authorized and not need role
    if (user && !nearestWithNeedRole) {
      next();
    }

    // user authorized and need role
    if (user && nearestWithNeedRole) {
      if (_.includes(user.roles, nearestWithNeedRole.meta.needRole)) {
        next();
      }
    }

    // something goes wrong
    next(false);
  } else {
    // public access
    next();
  }

});

export default router;
