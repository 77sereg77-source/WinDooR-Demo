/**
 * Client API — запросы к backend (версионированный /api/v1).
 * Подключать: <script src="/lib/api.js"></script>
 */
(function () {
  'use strict';

  var BASE = (typeof window !== 'undefined' && window.location && window.location.origin)
    ? window.location.origin + '/api/v1'
    : '';

  function request(path, options) {
    options = options || {};
    options.credentials = 'include';
    if (options.body && typeof options.body === 'object' && !(options.body instanceof FormData)) {
      options.headers = options.headers || {};
      options.headers['Content-Type'] = 'application/json';
      options.body = JSON.stringify(options.body);
    }
    return fetch(BASE + path, options).then(function (r) {
      return r.json().then(function (data) {
        if (!r.ok) throw new Error(data.message || data.error || 'Request failed');
        return data;
      });
    });
  }

  if (typeof window !== 'undefined') {
    window.API_BASE = BASE;
    window.api = request;
  }
})();
