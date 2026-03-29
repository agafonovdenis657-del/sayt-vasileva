/* global document, window */

function qs(sel, root = document) {
  return root.querySelector(sel);
}
function qsa(sel, root = document) {
  return Array.from(root.querySelectorAll(sel));
}

function initBurger() {
  const btn = qs('[data-burger]');
  const menu = qs('[data-mobile-menu]');
  if (!btn || !menu) return;

  function setOpen(isOpen) {
    btn.setAttribute('aria-expanded', String(isOpen));
    menu.setAttribute('aria-hidden', String(!isOpen));
  }

  setOpen(false);
  btn.addEventListener('click', () => {
    const isOpen = btn.getAttribute('aria-expanded') === 'true';
    setOpen(!isOpen);
  });

  qsa('a', menu).forEach((a) => {
    a.addEventListener('click', () => setOpen(false));
  });

  window.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') setOpen(false);
  });
}

function initTheme() {
  const root = document.documentElement;
  const toggles = qsa('[data-theme-toggle]');

  const defaultTheme = root.getAttribute('data-theme') || 'dark';
  const isLocked = root.getAttribute('data-theme-locked') === 'true';
  const saved = window.localStorage.getItem('trash-theme');
  const theme = isLocked ? defaultTheme : (saved || defaultTheme);
  root.setAttribute('data-theme', theme);

  function syncLabels() {
    toggles.forEach((btn) => {
      const next = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      btn.setAttribute('data-next-theme', next);
      btn.setAttribute('aria-label', next === 'light' ? 'Включить светлую тему' : 'Включить тёмную тему');
      const text = btn.querySelector('[data-theme-text]');
      if (text) text.textContent = next === 'light' ? 'Светлая' : 'Тёмная';
    });
  }

  function setTheme(nextTheme) {
    root.setAttribute('data-theme', nextTheme);
    window.localStorage.setItem('trash-theme', nextTheme);
    syncLabels();
  }

  toggles.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextTheme = root.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
      setTheme(nextTheme);
    });
  });

  syncLabels();
}

function initSlider() {
  const slider = qs('[data-slider]');
  if (!slider) return;

  const track = qs('[data-slider-track]', slider);
  const slides = qsa('[data-slide]', slider);
  const dots = qsa('[data-dot]', slider);
  const prev = qs('[data-prev]', slider);
  const next = qs('[data-next]', slider);
  if (!track || slides.length === 0 || dots.length === 0) return;

  let idx = 0;

  function render() {
    track.style.transform = `translateX(${-idx * 100}%)`;
    dots.forEach((d, i) => d.setAttribute('aria-current', String(i === idx)));
  }

  function clamp(n) {
    if (n < 0) return slides.length - 1;
    if (n >= slides.length) return 0;
    return n;
  }

  prev?.addEventListener('click', () => {
    idx = clamp(idx - 1);
    render();
  });
  next?.addEventListener('click', () => {
    idx = clamp(idx + 1);
    render();
  });
  dots.forEach((d, i) => {
    d.addEventListener('click', () => {
      idx = i;
      render();
    });
  });

  let timer = window.setInterval(() => {
    idx = clamp(idx + 1);
    render();
  }, 6000);

  slider.addEventListener('mouseenter', () => window.clearInterval(timer));
  slider.addEventListener('mouseleave', () => {
    timer = window.setInterval(() => {
      idx = clamp(idx + 1);
      render();
    }, 6000);
  });

  render();
}

function initQuickSearch() {
  const input = qs('[data-category-input]');
  const datalist = qs('#category-suggestions');
  const chips = qsa('[data-chip]');
  const go = qs('[data-category-go]');
  if (!input || !datalist || !go) return;

  const categories = [
    'Смартфоны',
    'Ноутбуки',
    'Смарт-часы',
    'Наушники',
    'Планшеты',
    'Умный дом',
    'Игровые приставки',
  ];
  datalist.innerHTML = categories.map((c) => `<option value="${c}"></option>`).join('');

  chips.forEach((c) => c.addEventListener('click', () => (input.value = c.getAttribute('data-chip') || '')));

  go.addEventListener('click', () => {
    const value = input.value.trim();
    if (!value) return;
    window.location.href = `catalog.html#q=${encodeURIComponent(value)}`;
  });
}

function initCatalogFilter() {
  const filter = qs('[data-filter]');
  if (!filter) return;

  const toggle = qs('[data-filter-toggle]', filter);
  const body = qs('[data-filter-body]', filter);
  const select = qs('[data-category-select]', filter);
  const cards = qsa('[data-product-card]');

  function apply(category) {
    const cat = (category || '').trim();
    cards.forEach((card) => {
      const c = card.getAttribute('data-category') || '';
      const show = !cat || cat === 'Все' || c === cat;
      card.style.display = show ? '' : 'none';
    });
  }

  toggle?.addEventListener('click', () => {
    const isHidden = body?.hasAttribute('hidden');
    if (!body) return;
    if (isHidden) body.removeAttribute('hidden');
    else body.setAttribute('hidden', '');
  });

  select?.addEventListener('change', () => apply(select.value));

  // Default
  if (select) apply(select.value);
}

document.addEventListener('DOMContentLoaded', () => {
  initBurger();
  initTheme();
  initSlider();
  initQuickSearch();
  initCatalogFilter();
});

