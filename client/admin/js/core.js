/* Shared helpers: building elements, talking to the server, messages and dialogs. */

/**
 * Builds an element. Text always goes in as text, never as HTML,
 * so nothing typed into the site form can run as code here.
 */
export function h(tag, props, ...children) {
  const el = document.createElement(tag);
  for (const [key, value] of Object.entries(props || {})) {
    if (value == null || value === false) continue;
    if (key.startsWith('on')) el.addEventListener(key.slice(2), value);
    else if (key in el && key !== 'list' && key !== 'form') el[key] = value;
    else el.setAttribute(key, value === true ? '' : value);
  }
  el.append(...children.flat(Infinity).filter((c) => c != null && c !== false));
  return el;
}

const ICONS = {
  up: 'M12 19V5M6 11l6-6 6 6',
  down: 'M12 5v14M6 13l6 6 6-6',
  close: 'M6 6l12 12M18 6 6 18',
  plus: 'M12 5v14M5 12h14',
  grip: 'M9 6h.01M15 6h.01M9 12h.01M15 12h.01M9 18h.01M15 18h.01',
};

export function icon(name) {
  const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
  svg.setAttribute('viewBox', '0 0 24 24');
  svg.setAttribute('aria-hidden', 'true');
  svg.setAttribute('class', 'icon icon--' + name);
  const path = document.createElementNS(svg.namespaceURI, 'path');
  path.setAttribute('d', ICONS[name]);
  svg.append(path);
  return svg;
}

export async function api(path, { method = 'GET', body } = {}) {
  const isFile = body instanceof FormData;
  let response;
  try {
    response = await fetch('/api/v1' + path, {
      method,
      headers: body && !isFile ? { 'Content-Type': 'application/json' } : undefined,
      body: body && !isFile ? JSON.stringify(body) : body,
    });
  } catch {
    throw new Error('No connection to the server. Check that it is running.');
  }
  const data = await response.json().catch(() => ({}));
  if (response.status === 401) {
    location.href = '/admin/login.html';
    return new Promise(() => {}); // the page is leaving, nothing else should run
  }
  if (!response.ok) throw new Error(data.message || 'The server could not do this. Try again.');
  return data;
}

export function toast(text, isError) {
  const el = h('p', { className: 'toast' + (isError ? ' toast--error' : '') }, text);
  // A modal dialog covers everything else, so the message has to live inside it.
  const open = [...document.querySelectorAll('dialog[open]')].pop();
  (open || document.getElementById('toasts')).append(el);
  setTimeout(() => el.remove(), isError ? 7000 : 3000);
}

/** Runs an action, blocks the button meanwhile and shows what went wrong. Returns true on success. */
export async function run(button, action, done) {
  if (button) button.disabled = true;
  try {
    await action();
    if (done) toast(done);
    return true;
  } catch (err) {
    toast(err.message, true);
    return false;
  } finally {
    if (button) button.disabled = false;
  }
}

export function openDialog({ title, wide, side }, ...content) {
  const dialog = h('dialog', { className: 'dialog' + (wide ? ' dialog--wide' : '') + (side ? ' dialog--side' : '') },
    h('header', { className: 'dialog__head' },
      h('h2', {}, title),
      h('button', { type: 'button', className: 'icon-btn', ariaLabel: 'Close', onclick: () => dialog.close() }, icon('close'))),
    ...content);
  dialog.addEventListener('close', () => dialog.remove());
  // Close on a click outside, but not when a text selection merely ends there.
  dialog.addEventListener('mousedown', (e) => { if (e.target === dialog) dialog.close(); });
  document.body.append(dialog);
  dialog.showModal();
  return dialog;
}

export function confirmDelete(title, text, action) {
  const button = h('button', {
    type: 'button',
    className: 'btn btn--danger',
    onclick: async () => { if (await run(button, action, 'Deleted')) dialog.close(); },
  }, 'Delete');
  const dialog = openDialog({ title },
    h('p', { className: 'dialog__text' }, text),
    h('div', { className: 'dialog__actions' },
      button,
      h('button', { type: 'button', className: 'btn btn--quiet', onclick: () => dialog.close() }, 'Cancel')));
}

export function pageHead(title, note, ...actions) {
  document.title = title + ' | WinDooR admin';
  return h('header', { className: 'head' },
    h('div', {}, h('h1', {}, title), note && h('p', {}, note)),
    actions.length > 0 && h('div', { className: 'head__actions' }, actions));
}

export function empty(title, text, action) {
  return h('div', { className: 'empty' }, h('h2', {}, title), h('p', {}, text), action);
}

export function field(label, input, hint) {
  return h('label', { className: 'field' }, h('span', {}, label), input, hint && h('small', {}, hint));
}

const number = new Intl.NumberFormat('en');
export const formatNumber = (n) => number.format(n);
export const plural = (n, word) => `${formatNumber(n)} ${word}${n === 1 ? '' : 's'}`;

export function formatDate(value) {
  return new Date(value).toLocaleString('en-GB', { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' });
}

/** Tells the menu to refresh the number of new requests. */
export function requestsChanged() {
  document.dispatchEvent(new Event('requests-changed'));
}
