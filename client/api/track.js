/** Counts page views for the admin statistics. No cookies, nothing stored in the browser. */
(function () {
  'use strict';
  fetch('/api/v1/stats/view', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ path: location.pathname, referrer: document.referrer.slice(0, 2000) }),
    keepalive: true,
  }).catch(function () { /* statistics must never disturb a visitor */ });
})();
