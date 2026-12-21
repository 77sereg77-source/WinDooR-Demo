(function() {
  function checkAuth() {
    return api('/auth/me').catch(function() {
      redirectToLogin();
      throw new Error('Unauthorized');
    });
  }

  function renderHeroSlides(slides) {
    var list = document.getElementById('heroSlidesList');
    if (!list) return;
    list.innerHTML = slides.map(function(s) {
      return (
        '<div class="slide-item" data-id="' + s.id + '">' +
        '<img src="' + (s.imageUrl || '') + '" alt="">' +
        '<span class="slide-url" title="' + (s.imageUrl || '') + '">' + (s.imageUrl || '') + '</span>' +
        '<label>Order <input type="number" value="' + s.sortOrder + '" min="0" data-order></label>' +
        '<div class="slide-actions">' +
        '<button type="button" class="btn btn-sm btn-ghost slide-save">Save</button>' +
        '<button type="button" class="btn btn-sm btn-danger slide-delete">Delete</button>' +
        '</div></div>'
      );
    }).join('');
    list.querySelectorAll('.slide-save').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var item = btn.closest('.slide-item');
        var id = item.dataset.id;
        var order = parseInt(item.querySelector('[data-order]').value, 10);
        api('/admin/hero-slides/' + id, { method: 'PUT', body: { sortOrder: order } })
          .then(function() { loadHeroSlides(); });
      });
    });
    list.querySelectorAll('.slide-delete').forEach(function(btn) {
      btn.addEventListener('click', function() {
        if (!confirm('Delete this slide?')) return;
        var id = btn.closest('.slide-item').dataset.id;
        api('/admin/hero-slides/' + id, { method: 'DELETE' })
          .then(function() { loadHeroSlides(); });
      });
    });
  }

  function loadHeroSlides() {
    api('/admin/hero-slides').then(function(d) { renderHeroSlides(d.slides); });
  }

  function addSlide() {
    var input = document.getElementById('newSlideUrl');
    var url = (input && input.value || '').trim();
    if (!url) return;
    api('/admin/hero-slides', { method: 'POST', body: { imageUrl: url } })
      .then(function() { input.value = ''; loadHeroSlides(); });
  }

  function renderMedia(media) {
    var grid = document.getElementById('mediaGrid');
    if (!grid) return;
    grid.innerHTML = (media || []).map(function(m) {
      var url = m.path && m.path.startsWith('http') ? m.path : (window.location.origin + '/api/v1/uploads/' + (m.path ? m.path.split(/[/\\]/).pop() : ''));
      if (m.url) url = m.url;
      return (
        '<div class="media-item" data-id="' + m.id + '">' +
        '<img src="' + url + '" alt="">' +
        '<div class="media-info">' + (m.filename || m.id) + '</div>' +
        '<div class="media-actions"><button type="button" class="btn btn-sm btn-danger media-delete">Delete</button></div></div>'
      );
    }).join('');
    grid.querySelectorAll('.media-delete').forEach(function(btn) {
      btn.addEventListener('click', function() {
        if (!confirm('Delete this file?')) return;
        var id = btn.closest('.media-item').dataset.id;
        api('/admin/media/' + id, { method: 'DELETE' }).then(function() { loadMedia(); });
      });
    });
  }

  function loadMedia() {
    api('/admin/media').then(function(d) { renderMedia(d.media); });
  }

  function productImageUrl(p) {
    return (p && p.imageUrl) ? (p.imageUrl.indexOf('http') === 0 ? p.imageUrl : window.location.origin + p.imageUrl) : '';
  }

  function renderProducts(products) {
    var tbody = document.getElementById('productsList');
    if (!tbody) return;
    tbody.innerHTML = (products || []).map(function(p) {
      var img = productImageUrl(p);
      return (
        '<tr data-id="' + p.id + '">' +
        '<td>' + (img ? '<img src="' + img + '" alt="" style="width:48px;height:48px;object-fit:cover;border-radius:4px;">' : '—') + '</td>' +
        '<td>' + (p.title || '') + '</td>' +
        '<td>' + (p.price != null ? p.price : '—') + '</td>' +
        '<td>' + (p.isActive ? 'Yes' : 'No') + '</td>' +
        '<td><button type="button" class="btn btn-sm btn-danger product-delete">Delete</button></td></tr>'
      );
    }).join('');
    tbody.querySelectorAll('.product-delete').forEach(function(btn) {
      btn.addEventListener('click', function() {
        if (!confirm('Delete this product?')) return;
        var id = btn.closest('tr').dataset.id;
        api('/admin/products/' + id, { method: 'DELETE' }).then(function() { loadProducts(); });
      });
    });
  }

  function loadProducts() {
    api('/admin/products').then(function(d) { renderProducts(d.products); });
  }

  function addProduct() {
    var title = (document.getElementById('productTitle') || {}).value || '';
    var description = (document.getElementById('productDescription') || {}).value || '';
    var price = (document.getElementById('productPrice') || {}).value;
    var image = (document.getElementById('productImage') || {}).value || '';
    var isActive = (document.getElementById('productIsActive') || {}).checked !== false;
    if (!title.trim()) { alert('Title is required'); return; }
    if (price === '' || isNaN(parseFloat(price))) { alert('Valid price is required'); return; }
    api('/admin/products', {
      method: 'POST',
      body: { title: title.trim(), description: description.trim() || undefined, price: parseFloat(price), image: image.trim() || undefined, isActive: isActive },
    }).then(function() {
      document.getElementById('productTitle').value = '';
      if (document.getElementById('productDescription')) document.getElementById('productDescription').value = '';
      if (document.getElementById('productPrice')) document.getElementById('productPrice').value = '';
      if (document.getElementById('productImage')) document.getElementById('productImage').value = '';
      loadProducts();
    }).catch(function(err) { alert(err.message || 'Failed'); });
  }

  document.getElementById('logoutBtn').addEventListener('click', function() {
    api('/auth/logout', { method: 'POST' }).then(function() { redirectToLogin(); });
  });

  document.getElementById('addSlideBtn').addEventListener('click', addSlide);
  document.getElementById('uploadForm').addEventListener('submit', function(e) {
    e.preventDefault();
    var input = document.getElementById('fileInput');
    if (!input || !input.files.length) return;
    var fd = new FormData();
    fd.append('file', input.files[0]);
    fetch(API_BASE + '/admin/media', { method: 'POST', body: fd, credentials: 'include' })
      .then(function(r) {
        return r.json().then(function(d) {
          if (!r.ok) throw new Error(d.message || 'Upload failed');
          return d;
        });
      })
      .then(function() { input.value = ''; loadMedia(); })
      .catch(function(err) { alert(err.message || 'Upload failed'); });
  });

  document.querySelectorAll('.nav-link').forEach(function(link) {
    link.addEventListener('click', function(e) {
      var target = document.querySelector(link.getAttribute('href'));
      if (target) { target.scrollIntoView({ behavior: 'smooth' }); }
      document.querySelectorAll('.nav-link').forEach(function(l) { l.classList.remove('active'); });
      link.classList.add('active');
    });
  });

  var addProductBtn = document.getElementById('addProductBtn');
  if (addProductBtn) addProductBtn.addEventListener('click', addProduct);

  checkAuth().then(function() {
    loadHeroSlides();
    loadProducts();
    loadMedia();
  });
})();
