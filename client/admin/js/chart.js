import { h, plural } from './core.js';

const dayLabel = (day, long) => new Date(day + 'T00:00:00Z')
  .toLocaleDateString('en-GB', { day: 'numeric', month: 'short', weekday: long ? 'short' : undefined, timeZone: 'UTC' });

/** Whole, round axis top: 1, 2, 4, 10, 20, 30, 50, 100... always divisible in half when above 1. */
function axisTop(max) {
  if (max <= 1) return 1;
  const power = 10 ** Math.floor(Math.log10(max));
  const step = [1, 2, 3, 4, 5, 6, 8, 10].find((s) => s * power >= max && (s * power) % 2 === 0);
  return step * power;
}

/** Columns by day. Hover, touch or arrow keys show the exact number. */
export function columnChart({ labels, values, unit, height }) {
  const top = axisTop(Math.max(...values));
  const tip = h('output', { className: 'chart__tip', hidden: true });
  const columns = values.map((v) => {
    const bar = h('i');
    bar.style.height = (v / top) * 100 + '%';
    return h('div', { className: 'chart__slot' }, bar);
  });
  const every = Math.ceil(labels.length / (window.innerWidth < 700 ? 4 : 7));
  // Counted from the end, so today is always named.
  const names = labels.map((day, i) => h('span', {}, (labels.length - 1 - i) % every === 0 ? h('em', {}, dayLabel(day)) : ''));

  const total = values.reduce((a, b) => a + b, 0);
  const plot = h('div', {
    className: 'chart__plot', tabIndex: 0, role: 'img',
    ariaLabel: `${plural(total, unit)} from ${dayLabel(labels[0])} to ${dayLabel(labels.at(-1))}, highest day ${Math.max(...values)}. Arrow keys read single days.`,
  }, columns, tip);
  plot.style.height = height + 'px';

  let current = -1;
  function show(i) {
    columns[current]?.classList.remove('is-on');
    current = i;
    tip.hidden = i < 0;
    if (i < 0) return;
    columns[i].classList.add('is-on');
    tip.replaceChildren(h('b', {}, plural(values[i], unit)), h('span', {}, dayLabel(labels[i], true)));
    const center = columns[i].offsetLeft + columns[i].offsetWidth / 2;
    const half = tip.offsetWidth / 2;
    tip.style.left = Math.min(Math.max(center, half), plot.clientWidth - half) + 'px';
  }
  const pick = (e) => {
    const box = plot.getBoundingClientRect();
    const i = Math.floor(((e.clientX - box.left) / box.width) * values.length);
    show(Math.min(Math.max(i, 0), values.length - 1));
  };
  plot.addEventListener('pointermove', pick);
  plot.addEventListener('pointerdown', pick);
  plot.addEventListener('pointerleave', () => show(-1));
  plot.addEventListener('blur', () => show(-1));
  plot.addEventListener('keydown', (e) => {
    const move = { ArrowLeft: -1, ArrowRight: 1 }[e.key];
    if (!move) return;
    e.preventDefault();
    show(current < 0 ? values.length - 1 : Math.min(Math.max(current + move, 0), values.length - 1));
  });

  const ticks = top === 1 ? [1, 0] : [top, top / 2, 0];
  return h('div', { className: 'chart' },
    h('div', { className: 'chart__axis', ariaHidden: 'true' }, ticks.map((t) => h('span', {}, String(t)))),
    plot,
    h('div', { className: 'chart__days', ariaHidden: 'true' }, names));
}
