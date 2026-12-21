import { api, h, run, openDialog, confirmDelete, pageHead, empty, field } from './core.js';
import { pickPhoto } from './media.js';

export default async function products(box) {
  const { products: items } = await api('/admin/products');
  const reload = () => run(null, () => products(box));

  const row = (p) => {
    const toggle = h('input', {
      type: 'checkbox', role: 'switch', checked: p.isActive,
      onchange: async () => {
        const ok = await run(toggle, () => api('/admin/products/' + p.id, { method: 'PUT', body: { isActive: toggle.checked } }));
        if (ok) reload(); else toggle.checked = p.isActive;
      },
    });
    return h('li', { className: 'product' + (p.isActive ? '' : ' is-hidden') },
      p.imageUrl ? h('img', { src: p.imageUrl, alt: '', loading: 'lazy' }) : h('span', { className: 'product__none' }, 'No photo'),
      h('div', { className: 'product__text' }, h('b', {}, p.title), p.description && h('p', {}, p.description)),
      h('span', { className: 'product__price' }, String(p.price)),
      h('label', { className: 'toggle' }, toggle, h('span', {}, p.isActive ? 'Shown' : 'Hidden')),
      h('div', { className: 'product__actions' },
        h('button', { type: 'button', className: 'link', ariaLabel: 'Edit ' + p.title, onclick: () => editProduct(p, reload) }, 'Edit'),
        h('button', {
          type: 'button', className: 'link link--danger', ariaLabel: 'Delete ' + p.title,
          onclick: () => confirmDelete('Delete this product?', `${p.title} will disappear from the site for good. To take it off for a while, hide it instead.`, async () => {
            await api('/admin/products/' + p.id, { method: 'DELETE' });
            reload();
          }),
        }, 'Delete')));
  };

  const add = () => editProduct(null, reload);
  box.replaceChildren(
    pageHead('Products', 'Ready-made items listed on the home page. While nothing is shown, the site hides that block.',
      h('button', { type: 'button', className: 'btn', onclick: add }, 'Add product')),
    items.length
      ? h('ul', { className: 'plain products' }, items.map(row))
      : empty('No products yet', 'Add the first one: a name, a price and a photo.'));
}

function editProduct(product, onSaved) {
  let image = product?.image || null;
  const preview = h('div', { className: 'photo-field__preview' });
  const removePhoto = h('button', { type: 'button', className: 'link', onclick: () => setPhoto(null) }, 'Remove photo');
  function setPhoto(file, url) {
    image = file;
    removePhoto.hidden = !file;
    preview.replaceChildren(file ? h('img', { src: url, alt: '' }) : h('span', {}, 'No photo'));
  }
  setPhoto(image, product?.imageUrl);

  const title = h('input', { className: 'input', required: true, maxLength: 300, value: product?.title || '' });
  const price = h('input', { className: 'input', type: 'number', min: '0', step: '0.01', required: true, value: product ? String(product.price) : '' });
  const description = h('textarea', { className: 'input', rows: 4, maxLength: 5000, value: product?.description || '' });
  const shown = h('input', { type: 'checkbox', role: 'switch', checked: product ? product.isActive : true });
  const submit = h('button', { className: 'btn' }, product ? 'Save changes' : 'Add product');

  const dialog = openDialog({ title: product ? 'Edit product' : 'New product' },
    h('form', {
      className: 'form',
      onsubmit: async (e) => {
        e.preventDefault();
        const body = {
          title: title.value.trim(), price: Number(price.value), description: description.value.trim() || null, image, isActive: shown.checked,
        };
        const ok = await run(submit, () => api('/admin/products' + (product ? '/' + product.id : ''), { method: product ? 'PUT' : 'POST', body }),
          product ? 'Changes saved' : 'Product added');
        if (ok) {
          dialog.close();
          onSaved();
        }
      },
    },
    field('Name', title),
    field('Price', price, 'Shown on the site exactly as entered, without a currency.'),
    field('Description', description),
    h('div', { className: 'photo-field' }, preview,
      h('div', {},
        h('button', {
          type: 'button', className: 'btn btn--quiet',
          onclick: () => run(null, () => pickPhoto({ onPick: (photo) => setPhoto(photo.file, photo.url) })),
        }, 'Choose photo'), removePhoto)),
    h('label', { className: 'toggle' }, shown, h('span', {}, 'Show on the site')),
    h('div', { className: 'dialog__actions' }, submit,
      h('button', { type: 'button', className: 'btn btn--quiet', onclick: () => dialog.close() }, 'Cancel'))));
}
