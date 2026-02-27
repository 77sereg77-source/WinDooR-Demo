(function () {
  'use strict';

  const overlay = document.getElementById('productsOverlay');
  const backBtn = document.getElementById('productsBack');
  const openBtn = document.getElementById('openProductsBtn');

  if (!overlay || !backBtn) return;

  function openProducts() {
    overlay.classList.add('is-open');
    overlay.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';
  }

  function closeProducts() {
    overlay.classList.remove('is-open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  if (backBtn) {
    backBtn.addEventListener('click', closeProducts);
  }

  if (openBtn) {
    openBtn.addEventListener('click', function (e) {
      e.preventDefault();
      openProducts();
    });
  }

  const moreCard = document.querySelector('.product-range-more');
  if (moreCard) {
    moreCard.addEventListener('click', function (e) {
      e.preventDefault();
      openProducts();
    });
  }

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && overlay.classList.contains('is-open')) {
      closeProducts();
    }
  });

  overlay.querySelectorAll('a[href="windows.html"], a[href="doors.html"], a[href="sliding-doors.html"], a[href="curtain-walls.html"], a[href="pergolas.html"]').forEach(function (link) {
    link.addEventListener('click', function () {
      closeProducts();
    });
  });

  window.openProductsOverlay = openProducts;
})();
