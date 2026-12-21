(function () {
  'use strict';

  var API = '/api/v1';
  var SLIDE_MS = 7000;
  var reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var $ = function (id) { return document.getElementById(id); };

  document.documentElement.classList.add('js');

  function getJson(path) {
    return fetch(API + path).then(function (r) {
      if (!r.ok) throw new Error('Request failed');
      return r.json();
    });
  }

  /* ---------- Header and menu ---------- */
  var header = $('top');
  function onScroll() { header.classList.toggle('is-solid', window.scrollY > 40); }
  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll();

  var menu = $('menu');
  $('menuOpen').addEventListener('click', function () {
    menu.showModal();
    document.body.classList.add('is-locked');
  });
  $('menuClose').addEventListener('click', function () { menu.close(); });
  menu.addEventListener('close', function () { document.body.classList.remove('is-locked'); });
  menu.addEventListener('click', function (e) {
    if (e.target.closest('a')) {
      document.body.classList.remove('is-locked');
      menu.close();
    }
  });

  /* ---------- Hero slideshow ---------- */
  var hero = $('hero');
  var slidesBox = $('slides');
  var ticksBox = $('slideTicks');
  var pauseBtn = $('slidePause');
  var slides = [];
  var ticks = [];
  var current = 0;
  var paused = reduceMotion;

  hero.style.setProperty('--slide-time', SLIDE_MS + 'ms');

  function showSlide(next) {
    if (next === current) return;
    slides.forEach(function (s) { s.classList.remove('is-leaving', 'is-opening'); });
    slides[current].classList.remove('is-active');
    slides[current].classList.add('is-leaving');
    slides[next].classList.add('is-active', 'is-opening');
    current = next;
    updateTicks();
  }

  function updateTicks() {
    ticks.forEach(function (t, i) {
      t.classList.toggle('is-done', i < current);
      t.classList.toggle('is-active', i === current);
      if (i === current) t.setAttribute('aria-current', 'true');
      else t.removeAttribute('aria-current');
    });
  }

  function setPaused(value) {
    paused = value;
    hero.classList.toggle('is-paused', paused);
    pauseBtn.classList.toggle('is-paused', paused);
    pauseBtn.setAttribute('aria-label', paused ? 'Play slideshow' : 'Pause slideshow');
  }

  function setupSlides() {
    slides = Array.prototype.slice.call(slidesBox.children);
    current = 0;
    ticksBox.textContent = '';
    ticks = slides.map(function (_, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'tick';
      b.setAttribute('aria-label', 'Photo ' + (i + 1) + ' of ' + slides.length);
      var bar = document.createElement('i');
      // The progress line is the timer: when it fills up, the next photo opens.
      bar.addEventListener('animationend', function () {
        if (!paused && slides.length > 1) showSlide((current + 1) % slides.length);
      });
      b.appendChild(bar);
      b.addEventListener('click', function () { showSlide(i); });
      ticksBox.appendChild(b);
      return b;
    });
    updateTicks();
  }

  function makeSlide(url, active) {
    var slide = document.createElement('div');
    slide.className = 'slide' + (active ? ' is-active' : '');
    slide.style.setProperty('--photo', 'url(' + JSON.stringify(url) + ')');
    var photo = document.createElement('div');
    photo.className = 'slide__photo';
    var word = document.createElement('div');
    word.className = 'slide__word';
    word.textContent = 'WINDOOR';
    slide.append(photo, word);
    return slide;
  }

  pauseBtn.addEventListener('click', function () { setPaused(!paused); });
  setPaused(paused);
  setupSlides();
  if (!reduceMotion) slides[0].classList.add('is-opening');

  // Photos managed in the admin panel replace the built-in ones.
  getJson('/content/hero-slides').then(function (data) {
    var urls = (data.slides || []).map(function (s) { return s.imageUrl; }).filter(Boolean);
    if (!urls.length) return;
    slidesBox.replaceChildren.apply(slidesBox, urls.map(function (u, i) { return makeSlide(u, i === 0); }));
    setupSlides();
  }).catch(function () { /* keep the built-in photos */ });

  /* ---------- Catalogue items from the admin panel ---------- */
  getJson('/products').then(function (data) {
    var products = data.products || [];
    if (!products.length) return;
    products.forEach(function (p) {
      var li = document.createElement('li');
      if (p.imageUrl) {
        var img = document.createElement('img');
        img.src = p.imageUrl;
        img.alt = '';
        img.loading = 'lazy';
        li.appendChild(img);
      }
      var text = document.createElement('div');
      text.textContent = p.title;
      if (p.description) {
        var note = document.createElement('span');
        note.textContent = p.description;
        text.appendChild(note);
      }
      var price = document.createElement('b');
      price.textContent = p.price;
      li.append(text, price);
      $('stockList').appendChild(li);
    });
    $('stock').hidden = false;
  }).catch(function () { /* section stays hidden */ });

  /* ---------- Window section drawing ---------- */
  var partButtons = document.querySelectorAll('[data-for]');
  function showPart(name) {
    partButtons.forEach(function (b) { b.setAttribute('aria-pressed', String(b.dataset.for === name)); });
    document.querySelectorAll('[data-part]').forEach(function (g) { g.classList.toggle('is-on', g.dataset.part === name); });
  }
  partButtons.forEach(function (b) {
    b.addEventListener('click', function () { showPart(b.dataset.for); });
    b.addEventListener('mouseenter', function () { showPart(b.dataset.for); });
  });
  showPart('glass');

  /* ---------- Ideas carousel ---------- */
  var track = $('conceptTrack');
  var prev = $('conceptPrev');
  var next = $('conceptNext');
  function moveTrack(dir) {
    var step = track.children[1].offsetLeft - track.children[0].offsetLeft;
    track.scrollBy({ left: dir * step, behavior: reduceMotion ? 'auto' : 'smooth' });
  }
  function updateTrack() {
    prev.disabled = track.scrollLeft < 8;
    next.disabled = track.scrollLeft + track.clientWidth > track.scrollWidth - 8;
  }
  prev.addEventListener('click', function () { moveTrack(-1); });
  next.addEventListener('click', function () { moveTrack(1); });
  track.addEventListener('scroll', updateTrack, { passive: true });
  window.addEventListener('resize', updateTrack);
  updateTrack();

  /* ---------- Estimate form ---------- */
  var form = $('estimate');
  var steps = Array.prototype.slice.call(form.querySelectorAll('[data-step]'));
  var errorBox = $('formError');
  var nextBtn = $('formNext');
  var backBtn = $('formBack');
  var done = $('formDone');
  var stepIndex = 0;

  function showStep(i, moveFocus) {
    stepIndex = i;
    steps.forEach(function (s, n) { s.hidden = n !== i; });
    $('formProgress').textContent = 'Step ' + (i + 1) + ' of ' + steps.length;
    $('formBar').style.transform = 'scaleX(' + (i + 1) / steps.length + ')';
    backBtn.hidden = i === 0;
    nextBtn.textContent = i === steps.length - 1 ? 'Send request' : 'Next';
    errorBox.textContent = '';
    if (moveFocus) steps[i].querySelector('legend').focus();
  }

  function stepError() {
    var data = new FormData(form);
    if (stepIndex === 0 && !data.get('building')) return { text: 'Choose the type of building to continue.' };
    if (stepIndex === 1 && !data.getAll('need').length) return { text: 'Choose at least one option. "Not sure yet" is fine.' };
    if (stepIndex === 2) {
      if (!data.get('name').trim()) return { text: 'Enter your name.', field: form.elements.name };
      if (!data.get('email').trim() || !form.elements.email.checkValidity()) {
        return { text: 'Enter an email address like name@example.com.', field: form.elements.email };
      }
    }
    return null;
  }

  function buildMessage(data) {
    var lines = [
      'Building: ' + data.get('building'),
      'Needs: ' + data.getAll('need').join(', '),
      'Timing: ' + data.get('timing'),
    ];
    if (data.get('location').trim()) lines.push('Town: ' + data.get('location').trim());
    if (data.get('comment').trim()) lines.push('Comment: ' + data.get('comment').trim());
    return lines.join('\n');
  }

  function send() {
    var data = new FormData(form);
    var email = data.get('email').trim();
    nextBtn.disabled = true;
    nextBtn.textContent = 'Sending';
    fetch(API + '/contact', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: data.get('name').trim(), phone: data.get('phone').trim(), email: email, message: buildMessage(data) }),
    }).then(function (r) {
      return r.json().catch(function () { return {}; }).then(function (body) {
        if (!r.ok) throw new Error(r.status === 400 && body.message ? body.message : '');
      });
    }).then(function () {
      $('formDoneEmail').textContent = email;
      form.hidden = true;
      done.hidden = false;
      done.focus();
      form.reset();
    }).catch(function (err) {
      errorBox.textContent = (err instanceof TypeError ? '' : err.message) || 'The request was not sent. Try again, or call us.';
    }).finally(function () {
      nextBtn.disabled = false;
      nextBtn.textContent = 'Send request';
    });
  }

  form.addEventListener('submit', function (e) {
    e.preventDefault();
    form.querySelectorAll('[aria-invalid]').forEach(function (f) { f.removeAttribute('aria-invalid'); });
    var problem = stepError();
    if (problem) {
      errorBox.textContent = problem.text;
      if (problem.field) {
        problem.field.setAttribute('aria-invalid', 'true');
        problem.field.focus();
      }
      return;
    }
    if (stepIndex < steps.length - 1) showStep(stepIndex + 1, true);
    else send();
  });
  form.addEventListener('input', function (e) {
    e.target.removeAttribute('aria-invalid');
    errorBox.textContent = '';
  });
  backBtn.addEventListener('click', function () { showStep(stepIndex - 1, true); });
  $('formAgain').addEventListener('click', function () {
    done.hidden = true;
    form.hidden = false;
    showStep(0, true);
  });

  /* ---------- Reveal on scroll ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (en) {
        if (!en.isIntersecting) return;
        en.target.classList.add('is-in');
        io.unobserve(en.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    document.querySelectorAll('.head, .product, .cut').forEach(function (el) {
      el.classList.add('reveal');
      io.observe(el);
    });
  }
})();
