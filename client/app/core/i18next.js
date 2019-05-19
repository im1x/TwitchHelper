import Vue from 'vue';
import { isFunction, defaultsDeep } from 'lodash';
import i18next from 'i18next';
import i18NextLanguageDetector from 'i18next-browser-languagedetector';
import i18NextXHR from 'i18next-xhr-backend';
import BackendAdapter from 'i18next-multiload-backend-adapter';

import moment from 'moment';

function install(Vue, callback, options = {}) {
  i18next
    .use(BackendAdapter)
    .use(i18NextLanguageDetector)
    .init(defaultsDeep({}, {
      //lng: "en",
      debug: false,
      fallbackLng: 'ru',
      whitelist: ['en', 'ru'],
      ns: ['app'],
      defaultNS: 'app',
      load: 'languageOnly',
      saveMissing: true,
      saveMissingTo: 'all', // "fallback", "current", "all"
      backend: {
        backend: i18NextXHR,
        backendOption: {
          // path where resources get loaded from
          loadPath: '/locales/resources.json?lng={{lng}}&ns={{ns}}',
          //loadPath: '/locales/{{lng}}/{{ns}}.json',

          // path to post missing resources
          addPath: '/locales/add/{{lng}}/{{ns}}',

          // server supports multiloading
          // /locales/resources.json?lng=de+en&ns=ns1+ns2
          allowMultiLoading: true,

          // allow cross domain requests
          crossDomain: true
        }
      },

      detection: {
        // order and from where user language should be detected
        order: ['querystring', 'cookie', 'localStorage', 'navigator', 'htmlTag', 'path', 'subdomain'],

        // keys or params to lookup language from
        lookupQuerystring: 'lng',
        lookupCookie: 'i18next',
        lookupLocalStorage: 'i18nextLng',
        lookupFromPathIndex: 0,
        lookupFromSubdomainIndex: 0,

        // cache user language on
        caches: ['localStorage', 'cookie'],
        excludeCacheFor: ['cimode'], // languages to not persist (cookie, localStorage)

        // optional expire and domain for set cookie
        cookieMinutes: 43200,
        cookieDomain: 'localhost',

        // optional htmlTag with lang attribute, the default is:
        htmlTag: document.documentElement
      }

    }), (err, t) => {
      Vue.prototype.$lng = i18next.language;
      Vue.prototype._ = (key, opts) => {
        return t(key, opts);
      };

      moment.locale(i18next.language);

      console.log('I18Next initialized! Language: ' + i18next.language);

      if (isFunction(callback)) {
        callback(i18next, t);
      }
    });

  // Register as a filter
  Vue.filter('i18n', function (value, options) {
    return i18next.t(value, options);
  });

  // Register as a directive
  Vue.directive('i18n', {
    bind: function (el, binding, vnode) {
      el.innerHTML = i18next.t(binding.expression);
    }
  });

  Vue.prototype.$i18n = i18next;
  Vue.prototype._ = (key, opts) => {
    return i18next.t(key, opts);
  };
}

export default {
  install
};
