import Vue from "vue";

import toastr from "../../../core/toastr";
import Service from "../../../core/service";

let service = new Service("marquee", this);

export const createOrUpdate = function(store, model) {
  service.rest("/", model).then((data) => {
  }).catch((err) => {
    toastr.error(err.message);
  });
};
