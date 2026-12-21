import { api, h, icon, run, toast, confirmDelete, pageHead, empty } from './core.js';
import { pickPhoto } from './media.js';

export default async function slides(box) {
  let { slides: items } = await api('/admin/hero-slides');
  const list = h('ol', { className: 'slides' });
  const note = h('p', { className: 'notice', hidden: true }, 'All slides are hidden, so the site shows its built-in photos.');

  const add = h('button', {
    type: 'button', className: 'btn',
    onclick: () => run(add, () => pickPhoto({
      allowLink: true,
      onPick: (photo) => run(null, async () => {
        const { slide } = await api('/admin/hero-slides', { method: 'POST', body: { imageUrl: photo.url } });
        items.push(slide);
        draw();
      }, 'Slide added'),
    })),
  }, 'Add slide');

  /** The new order is shown at once and rolled back if the server refuses it. */
  async function move(from, to) {
    if (from === to || to < 0 || to >= items.length) return;
    const before = items;
    items = [...items];
    items.splice(to, 0, ...items.splice(from, 1));
    draw();
    try {
      items = (await api('/admin/hero-slides/order', { method: 'PUT', body: { ids: items.map((s) => s.id) } })).slides;
    } catch (err) {
      items = before;
      toast(err.message, true);
    }
    draw();
  }

  const update = async (slide, body) => {
    Object.assign(slide, (await api('/admin/hero-slides/' + slide.id, { method: 'PUT', body })).slide);
    draw();
  };

  let dragged = -1;

  function card(slide, i) {
    const visible = slide.active !== false;
    const step = (dir, name) => h('button', {
      type: 'button', className: 'icon-btn', ariaLabel: `Move slide ${i + 1} ${name}`, disabled: dir < 0 ? i === 0 : i === items.length - 1,
      onclick: async () => {
        await move(i, i + dir);
        // Keep the keyboard on the slide that has just moved.
        const buttons = list.children[i + dir]?.querySelectorAll('.icon-btn');
        [...(buttons || [])].find((b, n) => !b.disabled && n === (dir < 0 ? 0 : 1))?.focus();
      },
    }, icon(name));
    const toggle = h('input', {
      type: 'checkbox', role: 'switch', checked: visible,
      onchange: async () => { if (!await run(toggle, () => update(slide, { active: toggle.checked }))) toggle.checked = visible; },
    });
    const image = h('img', { src: slide.imageUrl, alt: `Slide ${i + 1}` });
    image.draggable = false; // the whole card is dragged, not the picture
    image.addEventListener('error', () => image.replaceWith(h('p', { className: 'broken' }, 'This photo does not open. Replace it.')));

    const li = h('li', { className: 'slide' + (visible ? '' : ' is-hidden'), draggable: true },
      h('span', { className: 'slide__grip' }, icon('grip'), h('b', {}, String(i + 1).padStart(2, '0'))),
      h('div', { className: 'slide__photo' }, image),
      h('div', { className: 'slide__body' },
        h('label', { className: 'toggle' }, toggle, h('span', {}, visible ? 'Shown on the site' : 'Hidden')),
        h('div', { className: 'slide__actions' },
          h('button', {
            type: 'button', className: 'link',
            onclick: () => run(null, () => pickPhoto({
              allowLink: true,
              onPick: (photo) => run(null, () => update(slide, { imageUrl: photo.url }), 'Photo replaced'),
            })),
          }, 'Replace photo'),
          h('button', {
            type: 'button', className: 'link link--danger',
            onclick: () => confirmDelete(`Delete slide ${i + 1}?`, 'The photo itself stays in Photos.', async () => {
              await api('/admin/hero-slides/' + slide.id, { method: 'DELETE' });
              items = items.filter((s) => s !== slide);
              draw();
            }),
          }, 'Delete'))),
      h('div', { className: 'slide__order' }, step(-1, 'up'), step(1, 'down')));

    li.addEventListener('dragstart', (e) => {
      dragged = i;
      e.dataTransfer.effectAllowed = 'move';
      e.dataTransfer.setData('text/plain', slide.id);
      requestAnimationFrame(() => li.classList.add('is-dragged'));
    });
    li.addEventListener('dragend', () => { dragged = -1; li.classList.remove('is-dragged'); });
    li.addEventListener('dragover', (e) => {
      if (dragged < 0) return;
      e.preventDefault();
      li.classList.toggle('is-target-up', i < dragged);
      li.classList.toggle('is-target-down', i > dragged);
    });
    const leave = () => li.classList.remove('is-target-up', 'is-target-down');
    li.addEventListener('dragleave', (e) => { if (!li.contains(e.relatedTarget)) leave(); });
    li.addEventListener('drop', (e) => {
      if (dragged < 0) return;
      e.preventDefault();
      leave();
      move(dragged, i);
    });
    return li;
  }

  function draw() {
    note.hidden = !items.length || items.some((s) => s.active !== false);
    if (items.length) list.replaceChildren(...items.map(card));
    else list.replaceChildren(h('li', {}, empty('No slides', 'The site shows its built-in photos until you add your own.')));
  }

  draw();
  box.replaceChildren(
    pageHead('Slides', 'Large photos at the top of the home page. Drag to change the order. Wide photos from 2000 px look best.', add),
    note, list);
}
