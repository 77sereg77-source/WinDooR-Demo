(function () {
  'use strict';

  var HERO = document.getElementById('hero');
  var HERO_CONTENT = document.getElementById('heroContent');
  var HERO_DECOR = document.getElementById('heroDecor');
  var PRODUCT_RANGE = document.getElementById('product-range');
  var NAV_NUMBERS = document.getElementById('navNumbers');
  var CURSOR = document.getElementById('cursor');
  var SLIDES = document.querySelectorAll('.hero-slide');
  var NAV_BTNS = document.querySelectorAll('.nav-num');
  var SLIDE_COUNT = SLIDES.length;
  var INTERVAL_MS = 10000;
  var PARALLAX_TEXT = 0.07;
  var PARALLAX_DECOR = 0.055;

  var currentIndex = 0;
  var autoSlideTimer = null;
  var mouseX = 0, mouseY = 0;
  var contentX = 0, contentY = 0, decorX = 0, decorY = 0;
  var cursorX = 0, cursorY = 0, targetX = 0, targetY = 0;

  function goToSlide(index) {
    if (!SLIDE_COUNT) return;
    var next = (index + SLIDE_COUNT) % SLIDE_COUNT;
    var prevSlide = SLIDES[currentIndex];
    var nextSlide = SLIDES[next];
    if (typeof gsap !== 'undefined') {
      gsap.set(nextSlide, { opacity: 0, scale: 1, zIndex: 0 });
      nextSlide.classList.remove('active', 'zoom-in');
      gsap.to(prevSlide, {
        opacity: 0,
        duration: 1.2,
        ease: 'power2.inOut',
        onComplete: function () {
          prevSlide.classList.remove('active');
          prevSlide.style.zIndex = '0';
        }
      });
    } else {
      prevSlide.classList.remove('active');
    }
    nextSlide.classList.add('active');
    nextSlide.style.zIndex = '1';
    if (typeof gsap !== 'undefined') {
      gsap.to(nextSlide, { opacity: 1, duration: 1.2, ease: 'power2.inOut' });
    }
    nextSlide.classList.add('zoom-in');
    currentIndex = next;
    updateNav();
    resetAutoSlide();
  }

  function nextSlide() {
    goToSlide(currentIndex + 1);
  }

  function updateNav() {
    NAV_BTNS.forEach(function (btn, i) {
      var isActive = i === currentIndex;
      btn.classList.toggle('active', isActive);
      btn.setAttribute('aria-selected', isActive);
    });
  }

  function resetAutoSlide() {
    if (autoSlideTimer) clearInterval(autoSlideTimer);
    autoSlideTimer = setInterval(nextSlide, INTERVAL_MS);
  }

  function onMouseMove(e) {
    var w = window.innerWidth;
    var h = window.innerHeight;
    mouseX = (e.clientX - w / 2) / w;
    mouseY = (e.clientY - h / 2) / h;
    targetX = e.clientX;
    targetY = e.clientY;
    var el = document.elementFromPoint(e.clientX, e.clientY);
    var onLight = el && el.closest && el.closest('.cursor-light-bg');
    if (CURSOR) CURSOR.classList.toggle('cursor-on-light', !!onLight);
  }

  /* Scroll parallax: hero moves slower (HERO_SCROLL_RATE), main content faster (PRODUCT_RANGE_SCROLL_RATE); same smoothScrollY inertia. */
  var HERO_SCROLL_RATE = 0.1;
  var PRODUCT_RANGE_SCROLL_RATE = 0.25;
  var heroHeight = 0;
  var heroParallaxActive = true;
  var parallaxRaf = 0;
  var smoothScrollY = 0;
  var lastBgY = -1, lastProductY = -1;

  function updateHeroHeight() {
    heroHeight = HERO ? HERO.offsetHeight : 0;
  }

  function setParallaxVars() {
    var scrollY = window.scrollY || 0;
    smoothScrollY += (scrollY - smoothScrollY) * 0.12;
    if (!heroHeight) updateHeroHeight();
    var heroShift = Math.round(Math.min(smoothScrollY, heroHeight * 1.2) * HERO_SCROLL_RATE);
    var productShift = (PRODUCT_RANGE && heroHeight) ? Math.round(Math.min(smoothScrollY, heroHeight * 1.2) * PRODUCT_RANGE_SCROLL_RATE) : 0;
    var bgY = -heroShift;
    var root = document.documentElement;
    if (bgY !== lastBgY) { root.style.setProperty('--hero-bg-y', bgY + 'px'); lastBgY = bgY; }
    if (productShift !== lastProductY) { root.style.setProperty('--hero-product-y', (productShift ? -productShift : 0) + 'px'); lastProductY = productShift; }
    root.style.setProperty('--hero-content-scroll', productShift + 'px');
    root.style.setProperty('--hero-decor-scroll', productShift + 'px');
  }

  function animateParallax() {
    if (!heroParallaxActive) return;
    setParallaxVars();
    parallaxRaf = requestAnimationFrame(animateParallax);
  }

  function animateCursor() {
    cursorX += (targetX - cursorX) * 0.15;
    cursorY += (targetY - cursorY) * 0.15;
    if (CURSOR) {
      CURSOR.style.left = cursorX + 'px';
      CURSOR.style.top = cursorY + 'px';
    }
    requestAnimationFrame(animateCursor);
  }

  function setCursorHover(hover) {
    if (CURSOR) CURSOR.classList.toggle('hover', hover);
  }

  function bindNav() {
    NAV_BTNS.forEach(function (btn) {
      btn.addEventListener('click', function () {
        var index = parseInt(this.getAttribute('data-index'), 10);
        if (index !== currentIndex) goToSlide(index);
      });
    });
  }

  function runHeroIntroEffects() {
    var box = document.getElementById('heroContent');
    var decor = document.getElementById('heroDecor');
    var scrollHint = document.querySelector('.hero-scroll-hint');
    if (box && typeof gsap !== 'undefined') {
      gsap.set(box, { x: -120, opacity: 0 });
      gsap.to(box, { x: 0, opacity: 1, duration: 1, ease: 'power2.out', delay: 0.1 });
      var lines = box.querySelectorAll('.hero-title .line');
      var subtitle = box.querySelector('.hero-subtitle');
      var cta = box.querySelector('.hero-cta');
      gsap.set([lines, subtitle, cta], { opacity: 0, y: 28 });
      gsap.to(lines, { opacity: 1, y: 0, duration: 0.7, stagger: 0.08, ease: 'power2.out', delay: 0.35 });
      gsap.to(subtitle, { opacity: 1, y: 0, duration: 0.6, ease: 'power2.out', delay: 0.8 });
      gsap.to(cta, { opacity: 1, y: 0, duration: 0.5, ease: 'power2.out', delay: 1.1 });
    }
    if (decor && typeof gsap !== 'undefined') {
      gsap.set(decor, { opacity: 0, x: -180 });
      gsap.to(decor, { opacity: 1, x: 0, duration: 1.2, ease: 'power2.out', delay: 0.5 });
    }
    if (scrollHint && typeof gsap !== 'undefined') {
      gsap.set(scrollHint, { opacity: 0, x: -30 });
      gsap.to(scrollHint, { opacity: 1, x: 0, duration: 0.8, ease: 'power2.out', delay: 1.6 });
    } else if (scrollHint) {
      scrollHint.style.opacity = '1';
    }
  }

  function bindHoverForCursor() {
    var hoverTargets = document.querySelectorAll('a, button, .hero-cta, .nav-num');
    hoverTargets.forEach(function (el) {
      el.addEventListener('mouseenter', function () { setCursorHover(true); });
      el.addEventListener('mouseleave', function () { setCursorHover(false); });
    });
    var productLinks = document.querySelectorAll('.product-range-card, .products-cat-link, .hero-cta');
    productLinks.forEach(function (el) {
      el.addEventListener('mouseenter', function () {
        if (CURSOR) CURSOR.classList.add('hover-big');
      });
      el.addEventListener('mouseleave', function () {
        if (CURSOR) CURSOR.classList.remove('hover-big');
      });
    });
  }

  function setupHeroParallaxObserver() {
    if (!HERO || typeof IntersectionObserver === 'undefined') return;
    var io = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          heroParallaxActive = entry.isIntersecting;
          HERO.classList.toggle('hero-inview', heroParallaxActive);
          if (heroParallaxActive) {
            updateHeroHeight();
            parallaxRaf = requestAnimationFrame(animateParallax);
          } else if (parallaxRaf) {
            cancelAnimationFrame(parallaxRaf);
            parallaxRaf = 0;
          }
        });
      },
      { root: null, rootMargin: '20% 0px', threshold: 0 }
    );
    io.observe(HERO);
    HERO.classList.add('hero-inview');
  }

  var resizeTick = 0;
  function onResize() {
    if (resizeTick) return;
    resizeTick = requestAnimationFrame(function () {
      updateHeroHeight();
      resizeTick = 0;
    });
  }

  function init() {
    if (CURSOR) {
      document.addEventListener('mousemove', onMouseMove);
      requestAnimationFrame(animateCursor);
      bindHoverForCursor();
    }
    if (!HERO) return;
    updateHeroHeight();
    window.addEventListener('resize', onResize);
    if (SLIDES.length && typeof gsap !== 'undefined') {
      gsap.set(SLIDES[0], { opacity: 1, scale: 1 });
      SLIDES[0].classList.add('active', 'zoom-in');
    } else if (SLIDES.length) {
      SLIDES[0].classList.add('active');
    }
    updateNav();
    resetAutoSlide();
    runHeroIntroEffects();
    document.addEventListener('mousemove', onMouseMove);
    setupHeroParallaxObserver();
    parallaxRaf = requestAnimationFrame(animateParallax);
    if (CURSOR) requestAnimationFrame(animateCursor);
    bindNav();
    bindContactForm();
    loadProductsCatalog();
  }

  function bindContactForm() {
    var form = document.querySelector('.contact-form');
    if (!form) return;
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var name = (form.querySelector('[name="name"]') || {}).value || '';
      var phone = (form.querySelector('[name="phone"]') || {}).value || '';
      var email = (form.querySelector('[name="email"]') || {}).value || '';
      var message = (form.querySelector('[name="comment"]') || {}).value || '';
      var submitBtn = form.querySelector('.btn-submit');
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Sending…';
      }
      var apiContact = (window.location.origin && window.location.origin.indexOf('http') === 0)
        ? window.location.origin + '/api/v1/contact'
        : 'http://localhost:3000/api/v1/contact';
      fetch(apiContact, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: name.trim(), phone: phone.trim(), email: email.trim() || undefined, message: message.trim() || undefined }),
      })
        .then(function (r) {
          return r.json().then(function (data) {
            if (!r.ok) throw new Error(data.message || 'Request failed');
            return data;
          });
        })
        .then(function () {
          if (submitBtn) {
            submitBtn.textContent = 'Sent';
            submitBtn.disabled = false;
          }
          form.reset();
          alert('Thank you. Your request has been sent.');
        })
        .catch(function (err) {
          if (submitBtn) {
            submitBtn.disabled = false;
            submitBtn.textContent = 'Submit form';
          }
          alert(err.message || 'Something went wrong. Please try again.');
        });
    });
  }

  function loadProductsCatalog() {
    var grid = document.getElementById('productRangeGrid');
    if (!grid) return;
    var base = (window.location.origin && window.location.origin.indexOf('http') === 0) ? window.location.origin : 'http://localhost:3000';
    fetch(base + '/api/v1/products')
      .then(function (r) { return r.json(); })
      .then(function (data) {
        var list = (data && data.products) || [];
        if (!list.length) return;
        var existing = grid.innerHTML;
        var html = list.map(function (p) {
          var imgStyle = (p.imageUrl) ? '--img: url(\'' + (p.imageUrl.indexOf('http') === 0 ? p.imageUrl : base + p.imageUrl) + '\')' : '';
          var label = (p.title || '') + (p.price != null ? ' — ' + p.price : '');
          return '<div class="product-range-card product-card" data-id="' + (p.id || '') + '">' +
            (imgStyle ? '<span class="product-range-card-bg" style="' + imgStyle + '"></span>' : '') +
            '<span class="product-range-card-label">' + (label || '—') + '</span></div>';
        }).join('');
        grid.innerHTML = existing + html;
      })
      .catch(function () { /* ignore */ });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }
})();
