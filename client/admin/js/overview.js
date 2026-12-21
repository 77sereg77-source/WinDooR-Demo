import { api, h, pageHead, empty, formatNumber, formatDate, plural } from './core.js';
import { columnChart } from './chart.js';
import { openRequest } from './requests.js';

const PERIODS = [7, 30, 90];
const PAGE_NAMES = {
  '/': 'Home', '/windows.html': 'Windows', '/doors.html': 'Doors', '/sliding-doors.html': 'Sliding and folding',
  '/curtain-walls.html': 'Curtain walls', '/pergolas.html': 'Pergolas', '/how-we-working.html': 'How we work',
  '/about-us.html': 'About', '/partners.html': 'Partners', '/shipping-and-payment.html': 'Shipping and payment',
};

let days = 30;

export default async function overview(box) {
  const [stats, fresh] = await Promise.all([
    api('/admin/stats?days=' + days),
    api('/admin/requests?status=new&limit=5'),
  ]);
  const { totals, previous, series } = stats;

  const periods = h('div', { className: 'switch', role: 'group', ariaLabel: 'Period' }, PERIODS.map((n) =>
    h('button', {
      type: 'button',
      ariaPressed: String(n === days),
      onclick: async () => {
        const before = days;
        days = n;
        try { await overview(box); } catch { days = before; }
      },
    }, n + ' days')));

  const labels = series.map((r) => r.day);
  box.replaceChildren(
    pageHead('Overview', null, periods),
    h('dl', { className: 'tiles' },
      tile('Visitors', totals.visitors, previous.visitors),
      tile('Pages opened', totals.views, previous.views),
      tile('Requests', totals.requests, previous.requests),
      h('div', { className: 'tile' },
        h('dt', {}, 'Requests per 100 visitors'),
        h('dd', {}, totals.conversion == null ? '–' : String(totals.conversion)),
        h('p', {}, previous.conversion == null ? 'No earlier data yet' : `${previous.conversion} in the ${days} days before`))),
    totals.views === 0 && totals.requests === 0
      ? empty('No visits yet', 'Counting starts now. Open the site in another tab, then come back and refresh this page.')
      : h('div', { className: 'panels' },
        h('section', { className: 'panel panel--full' },
          h('h2', {}, 'Visitors by day'),
          columnChart({ labels, values: series.map((r) => r.visitors), unit: 'visitor', height: 220 }),
          h('h2', { className: 'panel__second' }, 'Requests by day'),
          columnChart({ labels, values: series.map((r) => r.requests), unit: 'request', height: 120 }),
          table(series)),
        ranking('Most opened pages', stats.pages.map((r) => ({ ...r, name: PAGE_NAMES[r.name] || r.name })), 'time'),
        ranking('Where visitors came from', stats.sources.map((r) => ({ ...r, name: r.name || 'Opened directly' })), 'visitor'),
        ranking('Devices', stats.devices, 'visitor')),
    h('section', { className: 'panel' },
      h('div', { className: 'panel__head' }, h('h2', {}, 'Waiting for an answer'), h('a', { className: 'link', href: '#requests' }, 'All requests')),
      fresh.requests.length
        ? h('ul', { className: 'plain' }, fresh.requests.map((r) => h('li', {},
          h('button', { type: 'button', className: 'row-btn', onclick: () => openRequest(r, () => overview(box)) },
            h('b', {}, r.name), h('span', {}, r.email || r.phone), h('time', {}, formatDate(r.createdAt))))))
        : h('p', { className: 'muted' }, 'No new requests.')));
}

function tile(label, now, before) {
  let note = 'No earlier data yet';
  let trend = '';
  if (before > 0) {
    const change = Math.round(((now - before) / before) * 100);
    trend = change > 0 ? 'is-up' : change < 0 ? 'is-down' : '';
    note = change === 0 ? `Same as the ${days} days before` : `${change > 0 ? '+' : '−'}${Math.abs(change)}% on the ${days} days before`;
  }
  return h('div', { className: 'tile' }, h('dt', {}, label), h('dd', {}, formatNumber(now)), h('p', { className: trend }, note));
}

function ranking(title, rows, unit) {
  const max = Math.max(1, ...rows.map((r) => r.value));
  return h('section', { className: 'panel' },
    h('h2', {}, title),
    rows.length
      ? h('ol', { className: 'ranking' }, rows.map((r) => {
        const bar = h('i', { ariaHidden: 'true' });
        bar.style.width = (r.value / max) * 100 + '%';
        return h('li', { title: `${r.name}: ${plural(r.value, unit)}` }, h('span', {}, r.name), h('b', {}, formatNumber(r.value)), bar);
      }))
      : h('p', { className: 'muted' }, 'No data for this period.'));
}

function table(series) {
  return h('details', { className: 'numbers' },
    h('summary', {}, 'Show as a table'),
    h('div', { className: 'scroll' }, h('table', {},
      h('thead', {}, h('tr', {}, ['Day', 'Visitors', 'Pages opened', 'Requests'].map((t) => h('th', { scope: 'col' }, t)))),
      h('tbody', {}, [...series].reverse().map((r) => h('tr', {},
        h('td', {}, r.day), h('td', {}, String(r.visitors)), h('td', {}, String(r.views)), h('td', {}, String(r.requests))))))));
}
