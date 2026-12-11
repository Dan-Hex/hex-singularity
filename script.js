/* ── YEAR ── */
const yearEl = document.getElementById('year');
if (yearEl) yearEl.textContent = new Date().getFullYear();

/* ── HAMBURGER ── */
function toggleMenu() {
  document.getElementById('navLinks').classList.toggle('open');
}
function closeMenu() {
  const nl = document.getElementById('navLinks');
  if (nl) nl.classList.remove('open');
}

/* ── CAROUSEL STATE (Projects page only) ── */
const carousels = {
  web: { index: 0, track: null, dots: null, total: 0 },
  gfx: { index: 0, track: null, dots: null, total: 0, perView: 3 }
};

function initCarousels() {
  const wt = document.getElementById('webTrack');
  const gt = document.getElementById('gfxTrack');
  if (!wt || !gt) return; // not on the Projects page

  /* Web carousel — 1 card at a time */
  const wCards = wt.querySelectorAll('.project-card-web');
  carousels.web.track = wt;
  carousels.web.total = wCards.length;
  carousels.web.dots = document.getElementById('webDots');
  buildDots('web');

  /* GFX carousel — seamless loop setup */
  gt.querySelectorAll('.clone').forEach(el => el.remove());
  const gCards = gt.querySelectorAll('.project-card-gfx:not(.clone)');
  carousels.gfx.track = gt;
  carousels.gfx.total = gCards.length;

  for (let i = 0; i < 3; i++) {
    if (gCards[i]) {
      const clone = gCards[i].cloneNode(true);
      clone.classList.add('clone');
      gt.appendChild(clone);
    }
  }

  carousels.gfx.dots = document.getElementById('gfxDots');
  buildDots('gfx');

  renderCarousel('web');
  renderCarousel('gfx');
}

function buildDots(id) {
  const c = carousels[id];
  c.dots.innerHTML = '';
  for (let i = 0; i < c.total; i++) {
    const d = document.createElement('button');
    d.className = 'carousel-dot' + (i === 0 ? ' active' : '');
    d.onclick = () => { c.index = i; renderCarousel(id); };
    c.dots.appendChild(d);
  }
}

function getGfxPerView() {
  if (window.innerWidth <= 600) return 1;
  if (window.innerWidth <= 900) return 2;
  return 3;
}

function renderCarousel(id) {
  const c = carousels[id];
  if (!c || !c.track) return;

  if (id === 'web') {
    const cards = c.track.querySelectorAll('.project-card-web');
    if (!cards.length) return;

    cards.forEach(card => {
      card.style.width = '';
      card.style.minWidth = '';
    });

    const cardWidth = cards[0].offsetWidth;
    const gap = 24;
    const offset = c.index * (cardWidth + gap);

    c.track.style.transition = 'transform 0.45s cubic-bezier(.4, 0, .2, 1)';
    c.track.style.transform = `translateX(-${offset}px)`;

    c.dots.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === c.index);
    });

  } else {
    const perView = getGfxPerView();
    const cards = c.track.querySelectorAll('.project-card-gfx');
    const viewportWidth = c.track.parentElement.getBoundingClientRect().width;
    const gap = 24;
    const cardWidth = (viewportWidth - ((perView - 1) * gap)) / perView;

    cards.forEach(el => {
      el.style.minWidth = `${cardWidth}px`;
      el.style.width = `${cardWidth}px`;
    });

    const moveAmount = cardWidth + gap;

    if (c.index < 0) {
      c.track.style.transition = 'none';
      c.index = c.total;
      c.track.style.transform = `translateX(-${c.index * moveAmount}px)`;
      c.track.offsetHeight; // force reflow
      c.index = c.total - 1;
    }

    c.track.style.transition = 'transform 0.45s cubic-bezier(.4, 0, .2, 1)';
    c.track.style.transform = `translateX(-${c.index * moveAmount}px)`;

    if (c.index >= c.total) {
      setTimeout(() => {
        if (c.index >= c.total) {
          c.track.style.transition = 'none';
          c.index = c.index - c.total;
          c.track.style.transform = `translateX(-${c.index * moveAmount}px)`;
        }
      }, 450);
    }

    let activeDot = c.index % c.total;
    if (activeDot < 0) activeDot = c.total - 1;
    c.dots.querySelectorAll('.carousel-dot').forEach((d, i) => {
      d.classList.toggle('active', i === activeDot);
    });
  }
}

function moveCarousel(id, dir) {
  const c = carousels[id];
  if (id === 'web') {
    c.index = (c.index + dir + c.total) % c.total;
  } else {
    c.index += dir;
  }
  renderCarousel(id);
}

/* ── CATEGORY FILTER ── */
function switchCategory(cat, btn) {
  document.querySelectorAll('.category-panel').forEach(p => p.classList.remove('active'));
  document.querySelectorAll('.filter-btn').forEach(b => b.classList.remove('active'));
  document.getElementById('panel-' + cat).classList.add('active');
  btn.classList.add('active');
  renderCarousel(cat);
  startAutoPlay();
}

/* ── LIGHTBOX (Projects page only) ── */
function openProjectGallery(imageArray) {
  const gallery = document.getElementById('lightbox-gallery');
  gallery.innerHTML = '';
  gallery.classList.remove('gfx-view');

  gallery.style.gridTemplateColumns = imageArray.length === 1 ? '1fr' : '';

  imageArray.forEach(src => {
    const img = document.createElement('img');
    img.src = src;
    gallery.appendChild(img);
  });

  document.getElementById('lightbox').classList.add('open');
}

/* Graphic design: image + title, short description and software used.
   The details come from the data-* attributes on each .project-card-gfx in projects.html */
function openGraphicProject(card) {
  const gallery = document.getElementById('lightbox-gallery');
  gallery.innerHTML = '';
  gallery.classList.add('gfx-view');
  gallery.style.gridTemplateColumns = '';

  const img = document.createElement('img');
  img.src = card.dataset.img;
  img.alt = card.dataset.title;

  const info = document.createElement('div');
  info.className = 'gfx-info';

  const title = document.createElement('h3');
  title.className = 'gfx-info-title';
  title.textContent = card.dataset.title;

  const desc = document.createElement('p');
  desc.className = 'gfx-info-desc';
  desc.textContent = card.dataset.desc;

  const label = document.createElement('p');
  label.className = 'gfx-info-label';
  label.textContent = 'Software used';

  const tools = document.createElement('div');
  tools.className = 'project-tech';
  (card.dataset.software || '').split(',').map(t => t.trim()).filter(Boolean).forEach(t => {
    const b = document.createElement('span');
    b.className = 'tech-badge';
    b.textContent = t;
    tools.appendChild(b);
  });

  info.append(title, desc, label, tools);
  gallery.append(img, info);

  document.getElementById('lightbox').classList.add('open');
}

function closeLightbox(event) {
  if (event.target.id === 'lightbox') {
    document.getElementById('lightbox').classList.remove('open');
  }
}

const lightboxContent = document.getElementById('lightbox-content');
if (lightboxContent) {
  lightboxContent.addEventListener('click', e => e.stopPropagation());
}

/* Open a focused graphic card with Enter or Space */
document.addEventListener('keydown', e => {
  const card = e.target.closest && e.target.closest('.project-card-gfx');
  if (card && (e.key === 'Enter' || e.key === ' ')) {
    e.preventDefault();
    openGraphicProject(card);
  }
});

/* Close the lightbox with the Escape key */
document.addEventListener('keydown', e => {
  const lb = document.getElementById('lightbox');
  if (e.key === 'Escape' && lb) lb.classList.remove('open');
});

/* ── AUTO CAROUSEL (Projects page only) ── */
let autoPlayTimer;

function startAutoPlay() {
  clearInterval(autoPlayTimer);
  const webPanel = document.getElementById('panel-web');
  const gfxPanel = document.getElementById('panel-gfx');
  if (!webPanel || !gfxPanel) return;

  autoPlayTimer = setInterval(() => {
    if (webPanel.classList.contains('active')) {
      moveCarousel('web', 1);
    } else if (gfxPanel.classList.contains('active')) {
      moveCarousel('gfx', 1);
    }
  }, 3500);
}

function stopAutoPlay() {
  clearInterval(autoPlayTimer);
}

window.addEventListener('resize', () => {
  renderCarousel('web');
  renderCarousel('gfx');
});

/* ── FADE-UP ON LOAD / SCROLL ── */
const observer = new IntersectionObserver(entries => {
  entries.forEach(e => { if (e.isIntersecting) e.target.classList.add('visible'); });
}, { threshold: 0.12 });
document.querySelectorAll('.fade-up').forEach(el => observer.observe(el));

/* Pause autoplay while hovering a carousel */
document.querySelectorAll('.carousel-wrap').forEach(wrap => {
  wrap.addEventListener('mouseenter', stopAutoPlay);
  wrap.addEventListener('mouseleave', startAutoPlay);
});

window.addEventListener('load', () => {
  initCarousels();
  startAutoPlay();
});