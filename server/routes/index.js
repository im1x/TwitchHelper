'use strict';

const path 	= require('path');
const config 	= require('../config');
const logger 	= require('../core/logger');

module.exports = function (app, db) {

/*  app.get('/qwe', (req, res) => {
    console.log(('____AGAAAAAAAAAAA'));
  });*/

/*  app.get('/pub', (req, res) => {
    console.log(req);
    res.render('pub');
  });*/

  app.get('/', (req, res) => {
    res.render('main');
  });


  // Index page
/*  app.get('/', (req, res) => {
    if (req.user != null) {
      res.render('main', {
        user: req.user,
      });
    } else res.redirect('/login');
  });*/

  // Handle health check routes
  require('./health')(app, db);

  // Handle account routes
  require('./account')(app, db);

  // Handle Auth routes
  require('./auth')(app, db);

  // Load services routes
  // require("../applogic/routeHandlers")(app, db);
  const services = require('../core/services');
  services.registerRoutes(app, db);

  // Handle Graphql request
  //require("./graphql")(app, db);

  // Handle errors
  require('./errors')(app, db);
};
