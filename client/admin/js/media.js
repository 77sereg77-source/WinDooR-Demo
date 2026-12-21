import { api, h, run, toast, confirmDelete, openDialog, pageHead, empty, field } from './core.js';

const TYPES = 'image/jpeg,image/png,image/webp,image/gif';

/** Sends files one after another. A bad file is reported and does not stop the rest. */
async function uploadFiles(files) {
  const saved = [];
  for (const file of files) {
    const body = new FormData();
    body.append('file', file);
    try {
      saved.push((await api('/admin/media', { method: 'POST', body })).media);
    } catch (err) {
      toast(`${file.name}: ${err.message}`, true);
    }
  }
  return saved;
}

/** A button that opens the file window, uploads and hands over the saved photos. */
function uploadButton(text, multiple, onDone) {
  const input = h('input', { type: 'file', accept: TYPES, multiple, hidden: true });
  const button = h('button', { type: 'button', className: 'btn', onclick: () => input.click() }, text);
  input.addEventListener('change', async () => {
    if (!input.files.length) return;
    button.disabled = true;
    button.textContent = 'Uploading';
    const saved = await uploadFiles([...input.files]);
    input.value = '';
    button.disabled = false;
    button.textContent = text;
    if (saved.length) onDone(saved);
  });
  return [button, input];
}

function size(bytes) {
  if (!bytes) return '';
  return bytes < 1024 * 1024 ? Math.max(1, Math.round(bytes / 1024)) + ' KB' : (bytes / 1024 / 1024).toFixed(1) + ' MB';
}

/** Window for choosing a photo: from the library, from the computer or, if allowed, by link. */
export async function pickPhoto({ allowLink, onPick }) {
  const { media } = await api('/admin/media');
  const pick = async (photo) => { if (await onPick(photo) !== false) dialog.close(); };
  const link = h('input', { type: 'url', className: 'input', placeholder: 'https://', required: true, pattern: 'https://.+' });
  const dialog = openDialog({ title: 'Choose a photo', wide: true },
    h('div', { className: 'dialog__tools' }, uploadButton('Upload from computer', false, ([photo]) => pick(photo))),
    media.length
      ? h('ul', { className: 'photos photos--pick' }, media.map((m) => h('li', {},
        h('button', { type: 'button', title: m.filename, onclick: () => pick(m) }, h('img', { src: m.url, alt: m.filename, loading: 'lazy' })))))
      : h('p', { className: 'muted' }, 'The library is empty. Upload the first photo.'),
    allowLink && h('form', { className: 'link-form', onsubmit: (e) => { e.preventDefault(); pick({ url: link.value.trim() }); } },
      field('Or use a link to a photo', link),
      h('button', { className: 'btn btn--quiet' }, 'Use link')));
}

export default async function media(box) {
  const { media: photos, maxFileSizeMb } = await api('/admin/media');
  const reload = () => run(null, () => media(box));

  const drop = h('div', { className: 'drop' });
  let depth = 0;
  const over = (value) => drop.classList.toggle('is-over', value);
  drop.addEventListener('dragenter', () => { depth++; over(true); });
  drop.addEventListener('dragleave', () => { if (--depth === 0) over(false); });
  drop.addEventListener('dragover', (e) => e.preventDefault());
  drop.addEventListener('drop', async (e) => {
    e.preventDefault();
    depth = 0;
    over(false);
    const files = [...e.dataTransfer.files];
    if (!files.length) return;
    toast('Uploading');
    if ((await uploadFiles(files)).length) reload();
  });

  drop.append(photos.length
    ? h('ul', { className: 'photos' }, photos.map((m) => h('li', {},
      h('a', { href: m.url, target: '_blank', rel: 'noopener' }, h('img', { src: m.url, alt: '', loading: 'lazy' })),
      h('b', { title: m.filename }, m.filename),
      h('p', {}, m.usedIn.length ? 'In use: ' + m.usedIn.join(', ') : 'Not used', h('span', {}, size(m.size))),
      h('div', { className: 'photos__actions' },
        h('button', {
          type: 'button', className: 'link',
          onclick: () => run(null, () => navigator.clipboard.writeText(new URL(m.url, location.origin).href), 'Link copied'),
        }, 'Copy link'),
        !m.usedIn.length && h('button', {
          type: 'button', className: 'link link--danger',
          onclick: () => confirmDelete('Delete this photo?', `${m.filename} will be removed from the server.`, async () => {
            await api('/admin/media/' + m.id, { method: 'DELETE' });
            reload();
          }),
        }, 'Delete')))))
    : empty('No photos yet', 'Drop files here or use the upload button.'));

  box.replaceChildren(
    pageHead('Photos', `JPG, PNG, WebP or GIF, up to ${maxFileSizeMb} MB each. You can drop files anywhere below.`, uploadButton('Upload photos', true, reload)),
    drop);
}
