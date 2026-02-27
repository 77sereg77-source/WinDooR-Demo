(function () {
  'use strict';

  const SCROLL_THRESHOLD = 50;
  const siteHeader = document.getElementById('siteHeader');
  const burgerBtn = document.getElementById('burgerBtn');
  const menuOverlay = document.getElementById('menuOverlay');
  const menuList = document.getElementById('menuList');

  if (!siteHeader || !burgerBtn || !menuOverlay || !menuList) return;

  const menuItems = menuList.querySelectorAll('li');
  let isMenuOpen = false;

  function updateHeaderScrolled() {
    if (window.scrollY > SCROLL_THRESHOLD) {
      siteHeader.classList.add('scrolled');
    } else {
      siteHeader.classList.remove('scrolled');
    }
  }

  function onScroll() {
    updateHeaderScrolled();
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  updateHeaderScrolled();

  function openMenu() {
    if (isMenuOpen) return;
    isMenuOpen = true;
    menuOverlay.classList.add('is-open');
    menuOverlay.setAttribute('aria-hidden', 'false');
    burgerBtn.setAttribute('aria-expanded', 'true');
    burgerBtn.setAttribute('aria-label', 'Close menu');
    document.body.style.overflow = 'hidden';
  }

  function closeMenu() {
    if (!isMenuOpen) return;
    isMenuOpen = false;
    menuOverlay.classList.remove('is-open');
    menuOverlay.setAttribute('aria-hidden', 'true');
    burgerBtn.setAttribute('aria-expanded', 'false');
    burgerBtn.setAttribute('aria-label', 'Open menu');
    document.body.style.overflow = '';
  }

  function toggleMenu() {
    if (isMenuOpen) {
      closeMenu();
    } else {
      openMenu();
    }
  }

  burgerBtn.addEventListener('click', toggleMenu);

  menuOverlay.querySelectorAll('a.menu-link, a[href^="#"], a[href^="tel:"], a[href^="mailto:"]').forEach(function (link) {
    link.addEventListener('click', function (e) {
      if (link.getAttribute('data-open') === 'products') {
        e.preventDefault();
        closeMenu();
        if (typeof window.openProductsOverlay === 'function') window.openProductsOverlay();
        return;
      }
      closeMenu();
    });
  });

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape' && isMenuOpen) closeMenu();
  });
})();
