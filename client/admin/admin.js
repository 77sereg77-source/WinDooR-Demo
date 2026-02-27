/**
 * Admin — общие хелперы для админ-панели.
 * Требует /lib/api.js (window.api, window.API_BASE).
 */
(function () {
  'use strict';

  window.redirectToLogin = function () {
    window.location.href = '/admin/login.html';
  };
})();
