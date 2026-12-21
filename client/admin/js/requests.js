import { api, h, run, toast, openDialog, confirmDelete, pageHead, empty, field, formatDate, formatNumber, requestsChanged } from './core.js';

const STATUSES = { new: 'New', in_progress: 'In progress', done: 'Done' };
const PAGE_SIZE = 50;

const filter = { status: '', search: '', sort: 'desc' };

function query(extra) {
  return '/admin/requests?' + new URLSearchParams({ ...filter, ...extra });
}

export default async function requests(box) {
  const tabs = h('div', { className: 'switch', role: 'group', ariaLabel: 'Status' });
  const list = h('div', {});
  let shown = 0;
  let turn = 0;

  async function load(more) {
    const mine = ++turn;
    const data = await api(query({ limit: PAGE_SIZE, offset: more ? shown : 0 }));
    if (mine !== turn) return; // a newer search has started
    const all = Object.values(data.counts).reduce((a, b) => a + b, 0);
    tabs.replaceChildren(...[['', 'All', all], ...Object.entries(STATUSES).map(([k, name]) => [k, name, data.counts[k]])]
      .map(([key, name, count]) => h('button', {
        type: 'button', ariaPressed: String(filter.status === key), onclick: () => { filter.status = key; reload(); },
      }, name, h('small', {}, formatNumber(count)))));
    draw(data, more);
  }
  const reload = () => run(null, () => load(false));

  function draw({ requests: rows, total }, more) {
    if (!more) {
      shown = 0;
      list.replaceChildren();
    }
    list.querySelector('.more')?.remove();
    if (!total) {
      list.append(filter.search || filter.status
        ? empty('Nothing found', 'Try another status or a shorter search.')
        : empty('No requests yet', 'Requests from the form on the site will appear here.'));
      return;
    }
    if (!more) list.append(h('ul', { className: 'plain requests' }));
    list.querySelector('.requests').append(...rows.map((r) => h('li', {},
      h('button', { type: 'button', className: 'request', onclick: () => openRequest(r, reload) },
        h('span', { className: 'request__who' }, h('b', {}, r.name), h('span', {}, [r.phone, r.email].filter((x) => x && x !== '-').join(', '))),
        h('span', { className: 'request__what' }, summary(r.message)),
        h('span', { className: 'status status--' + r.status }, STATUSES[r.status] || r.status),
        h('time', {}, formatDate(r.createdAt))))));
    shown += rows.length;
    if (shown < total) {
      const button = h('button', { type: 'button', className: 'btn btn--quiet more', onclick: () => run(button, () => load(true)) },
        `Show more (${formatNumber(total - shown)} left)`);
      list.append(button);
    }
  }

  let timer;
  const search = h('input', {
    type: 'search', className: 'input', placeholder: 'Name, phone, email or text', ariaLabel: 'Search requests', value: filter.search,
    oninput: () => {
      clearTimeout(timer);
      timer = setTimeout(() => { filter.search = search.value.trim(); reload(); }, 300);
    },
  });
  const sort = h('select', { className: 'input', ariaLabel: 'Order', onchange: () => { filter.sort = sort.value; reload(); } },
    h('option', { value: 'desc' }, 'Newest first'), h('option', { value: 'asc' }, 'Oldest first'));
  sort.value = filter.sort;
  const exportBtn = h('button', { type: 'button', className: 'btn btn--quiet', onclick: () => run(exportBtn, exportCsv) }, 'Download for Excel');

  await load(false);
  box.replaceChildren(
    pageHead('Requests', null, exportBtn),
    h('div', { className: 'filters' }, tabs, search, sort),
    list);
}

function summary(message) {
  return (message || '').split('\n').filter((l) => /^(Building|Needs|Timing|Comment):/.test(l))
    .map((l) => l.replace(/^\w+:\s*/, '')).filter(Boolean).join('. ') || message || 'No message';
}

/** The site form sends lines like "Building: House". They are shown as a small table. */
function details(message) {
  if (!message) return h('p', { className: 'muted' }, 'No message.');
  const known = [];
  const rest = [];
  message.split('\n').forEach((line) => {
    const match = /^(Building|Needs|Timing|Town|Comment): (.*)$/.exec(line);
    if (match && !rest.length) known.push([match[1], match[2]]);
    else rest.push(line);
  });
  // Later lines of a multi-line comment belong to the comment.
  if (known.length && rest.length) known.at(-1)[1] += '\n' + rest.join('\n');
  if (!known.length) return h('p', { className: 'message' }, message);
  return h('dl', { className: 'details' }, known.map(([k, v]) => h('div', {}, h('dt', {}, k), h('dd', {}, v))));
}

export function openRequest(request, onChange) {
  let changed = false;
  const save = async (body) => {
    Object.assign(request, (await api('/admin/requests/' + request.id, { method: 'PATCH', body })).request);
    changed = true;
    requestsChanged();
  };

  const statusBox = h('div', { className: 'switch', role: 'group', ariaLabel: 'Status' });
  function drawStatus() {
    statusBox.replaceChildren(...Object.entries(STATUSES).map(([key, name]) => {
      const button = h('button', {
        type: 'button', ariaPressed: String(request.status === key),
        onclick: async () => { if (await run(button, () => save({ status: key }), 'Status saved')) drawStatus(); },
      }, name);
      return button;
    }));
  }
  drawStatus();

  const note = h('textarea', { className: 'input', rows: 4, maxLength: 5000, value: request.note || '' });
  const saveNote = h('button', { type: 'button', className: 'btn', onclick: () => run(saveNote, () => save({ note: note.value }), 'Note saved') }, 'Save note');
  const hasPhone = request.phone && request.phone !== '-';

  const dialog = openDialog({ title: request.name, side: true },
    h('p', { className: 'muted' }, formatDate(request.createdAt)),
    h('div', { className: 'contacts' },
      hasPhone && h('a', { className: 'btn btn--quiet', href: 'tel:' + request.phone.replace(/[^\d+]/g, '') }, request.phone),
      request.email && h('a', { className: 'btn btn--quiet', href: 'mailto:' + encodeURIComponent(request.email).replace('%40', '@') }, request.email)),
    statusBox,
    details(request.message),
    field('Note for yourself', note, 'The customer never sees this.'),
    h('div', { className: 'dialog__actions' },
      saveNote,
      h('button', {
        type: 'button', className: 'btn btn--text-danger',
        onclick: () => confirmDelete('Delete this request?', `The request from ${request.name} will be gone for good.`, async () => {
          await api('/admin/requests/' + request.id, { method: 'DELETE' });
          changed = true;
          requestsChanged();
          dialog.close();
        }),
      }, 'Delete request')));
  dialog.addEventListener('close', () => { if (changed) onChange(); });
}

/** Spreadsheets run cells that start with = + - @ as formulas; an apostrophe keeps them as text. */
function cell(value) {
  let text = String(value ?? '');
  if (/^[=+\-@\t\r]/.test(text) && !/^\+?[\d\s()-]+$/.test(text)) text = "'" + text;
  return '"' + text.replace(/"/g, '""') + '"';
}

async function exportCsv() {
  const { requests: rows } = await api(query({ limit: 5000, offset: 0 }));
  if (!rows.length) return toast('There is nothing to download with these filters.', true);
  const lines = [['Number', 'Date', 'Status', 'Name', 'Phone', 'Email', 'Message', 'Note'],
    ...rows.map((r) => [r.id, formatDate(r.createdAt), STATUSES[r.status], r.name, r.phone, r.email, r.message, r.note])];
  // The mark at the start and the semicolons let Excel open Cyrillic text in columns.
  const file = new Blob(['\ufeff' + lines.map((l) => l.map(cell).join(';')).join('\r\n')], { type: 'text/csv' });
  const link = h('a', { href: URL.createObjectURL(file), download: `windoor-requests-${new Date().toISOString().slice(0, 10)}.csv` });
  link.click();
  setTimeout(() => URL.revokeObjectURL(link.href), 10000);
}
