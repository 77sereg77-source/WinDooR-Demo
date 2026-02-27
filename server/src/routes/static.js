'use strict';

const path = require('path');
const express = require('express');
const config = require('../config');

const siteRoot = config.client.site;
const adminRoot = config.client.admin;
const apiLibRoot = config.client.api;
const assetsRoot = config.client.assets;

function mountStatic(app) {
  app.use('/lib', express.static(apiLibRoot));
  app.use('/assets', express.static(assetsRoot));
  app.use(express.static(siteRoot, { index: 'index.html', redirect: true }));
}

module.exports = { mountStatic, siteRoot, adminRoot, apiLibRoot, assetsRoot };
