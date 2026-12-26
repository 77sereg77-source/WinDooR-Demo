(function () {
  function checkAuth() {
    return api('/auth/me').catch(function () {
      redirectToLogin();
      throw new Error('Unauthorized');
    });
  }

  function formatDate(d) {
    if (!d) return '—';
    var date = new Date(d);
    return date.toLocaleString(undefined, {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  }

  var STATUS_FLOW = ['new', 'in_progress', 'done'];
  function nextStatus(s) {
    var i = STATUS_FLOW.indexOf(s);
    return i < STATUS_FLOW.length - 1 ? STATUS_FLOW[i + 1] : s;
  }

  function statusLabel(s) {
    if (s === 'in_progress') return 'In progress';
    if (s === 'done') return 'Done';
    return 'New';
  }

  function setStatus(id, status) {
    api('/contact/' + id + '/status', { method: 'PATCH', body: { status: status } })
      .then(function () { loadRequests(); });
  }

  function renderRequests(requests) {
    var tbody = document.getElementById('requestsBody');
    var emptyState = document.getElementById('emptyState');
    if (!tbody) return;
    if (!requests || requests.length === 0) {
      tbody.innerHTML = '';
      if (emptyState) emptyState.style.display = 'block';
      return;
    }
    if (emptyState) emptyState.style.display = 'none';
    tbody.innerHTML = requests
      .map(function (r) {
        var next = nextStatus(r.status);
        var canAdvance = next !== r.status;
        return (
          '<tr data-id="' +
          r.id +
          '">' +
          '<td>' +
          escapeHtml(r.name || '—') +
          '</td>' +
          '<td>' +
          escapeHtml(r.phone || '—') +
          '</td>' +
          '<td>' +
          escapeHtml(r.email || '—') +
          '</td>' +
          '<td class="cell-message">' +
          escapeHtml((r.message || '—').slice(0, 120)) +
          (r.message && r.message.length > 120 ? '…' : '') +
          '</td>' +
          '<td><span class="badge badge-' +
          r.status +
          '">' +
          statusLabel(r.status) +
          '</span></td>' +
          '<td>' +
          formatDate(r.createdAt) +
          '</td>' +
          '<td>' +
          (canAdvance
            ? '<button type="button" class="btn btn-sm btn-primary btn-status" data-next="' +
              next +
              '">→ ' +
              statusLabel(next) +
              '</button> '
            : '') +
          '<button type="button" class="btn btn-sm btn-danger btn-delete">Delete</button>' +
          '</td></tr>'
        );
      })
      .join('');
    tbody.querySelectorAll('.btn-status').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('tr');
        var id = row.dataset.id;
        var next = btn.dataset.next;
        setStatus(id, next);
      });
    });
    tbody.querySelectorAll('.btn-delete').forEach(function (btn) {
      btn.addEventListener('click', function () {
        var row = btn.closest('tr');
        var id = row.dataset.id;
        if (!confirm('Delete this request?')) return;
        api('/contact/' + id, { method: 'DELETE' }).then(function () { loadRequests(); });
      });
    });
  }

  function escapeHtml(str) {
    if (str == null) return '';
    var div = document.createElement('div');
    div.textContent = str;
    return div.innerHTML;
  }

  function loadRequests() {
    var params = [];
    var status = document.getElementById('statusFilter')?.value || '';
    var search = document.getElementById('searchInput')?.value || '';
    var sort = document.getElementById('sortSelect')?.value || 'desc';
    if (status) params.push('status=' + encodeURIComponent(status));
    if (search) params.push('search=' + encodeURIComponent(search.trim()));
    if (sort) params.push('sort=' + encodeURIComponent(sort));
    var query = params.length ? '?' + params.join('&') : '';
    api('/admin/requests' + query).then(function (d) {
      renderRequests(d.requests);
      updateNewCount(d.requests);
    });
  }

  function updateNewCount(requests) {
    var badge = document.getElementById('newCountBadge');
    if (!badge) return;
    var count = (requests || []).filter(function (r) { return r.status === 'new'; }).length;
    badge.textContent = 'New: ' + count;
  }

  document.getElementById('logoutBtn').addEventListener('click', function () {
    api('/auth/logout', { method: 'POST' }).then(function () {
      redirectToLogin();
    });
  });

  var statusFilter = document.getElementById('statusFilter');
  var searchInput = document.getElementById('searchInput');
  var sortSelect = document.getElementById('sortSelect');

  if (statusFilter) statusFilter.addEventListener('change', loadRequests);
  if (sortSelect) sortSelect.addEventListener('change', loadRequests);
  if (searchInput) {
    var searchTimeout;
    searchInput.addEventListener('input', function () {
      clearTimeout(searchTimeout);
      searchTimeout = setTimeout(loadRequests, 300);
    });
  }

  checkAuth().then(function () {
    loadRequests();
  });
})();
