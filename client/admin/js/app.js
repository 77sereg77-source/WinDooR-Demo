import { api, h, empty } from './core.js';
import overview from './overview.js';
import requests from './requests.js';
import slides from './slides.js';
import products from './products.js';
import media from './media.js';
import account from './account.js';

const PAGES = { overview, requests, slides, products, media, account };
const view = document.getElementById('view');
const badge = document.getElementById('newCount');

let opened = 0;

async function open() {
  const name = location.hash.slice(1);
  const page = PAGES[name] ? name : 'overview';
  const turn = ++opened;
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  document.querySelectorAll('#nav a').forEach((a) => {
    if (a.hash === '#' + page) {
      a.setAttribute('aria-current', 'page');
      a.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    } else a.removeAttribute('aria-current');
  });

  // Each page draws into its own box; a slow answer for a page already left goes nowhere.
  const box = h('div', { className: 'page' });
  try {
    await PAGES[page](box);
  } catch (err) {
    box.replaceChildren(empty('This page did not load', err.message,
      h('button', { type: 'button', className: 'btn', onclick: open }, 'Try again')));
  }
  if (turn !== opened) return;
  view.replaceChildren(box);
  window.scrollTo(0, 0);
}

async function updateBadge() {
  const { counts } = await api('/admin/requests?limit=1');
  badge.textContent = counts.new;
  badge.hidden = counts.new === 0;
  badge.setAttribute('aria-label', counts.new + ' new');
}
const refreshBadge = () => updateBadge().catch(() => { /* the page itself reports connection problems */ });

window.addEventListener('hashchange', open);
document.addEventListener('requests-changed', refreshBadge);
document.addEventListener('visibilitychange', () => { if (!document.hidden) refreshBadge(); });
setInterval(() => { if (!document.hidden) refreshBadge(); }, 60000);

open();
refreshBadge();
