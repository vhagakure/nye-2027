// Inserire i due collegamenti ufficiali prima del lancio.
const bookingLinks = {
  dinner: '',
  party: '',
};

const bookingOptions = [
  { key: 'dinner', id: 'dinner-booking', label: 'Prenota su WhatsApp', style: 'button-primary' },
  { key: 'party', id: 'party-tickets', label: 'Acquista il biglietto', style: 'button-outline' },
];

for (const { key, id, label, style } of bookingOptions) {
  const url = bookingLinks[key];
  if (!url) continue;

  const link = document.createElement('a');
  link.className = `button ${style}`;
  link.href = url;
  link.textContent = label;
  for (const shortcut of document.querySelectorAll(`[data-booking="${key}"]`)) {
    shortcut.href = url;
  }
  document.querySelector(`#${id} .booking-status`)?.replaceWith(link);
}

const header = document.querySelector('.site-header');
const menu = document.querySelector('.site-nav');
const menuToggle = document.querySelector('.menu-toggle');
const narrowScreen = matchMedia('(max-width: 760px)');

function setMenuOpen(open) {
  menu.hidden = narrowScreen.matches && !open;
  menuToggle.hidden = !narrowScreen.matches;
  menuToggle.setAttribute('aria-expanded', String(open));
  menuToggle.textContent = open ? 'Chiudi' : 'Menu';
}

setMenuOpen(false);
narrowScreen.addEventListener('change', () => setMenuOpen(false));
menuToggle.addEventListener('click', () => setMenuOpen(menu.hidden));

menu.addEventListener('click', (event) => {
  const link = event.target.closest('a');
  if (link && narrowScreen.matches) {
    setMenuOpen(false);
    const destination = document.querySelector(link.hash);
    destination.setAttribute('tabindex', '-1');
    destination.focus({ preventScroll: true });
  }
});

header.addEventListener('keydown', (event) => {
  if (event.key === 'Escape' && menuToggle.getAttribute('aria-expanded') === 'true') {
    setMenuOpen(false);
    menuToggle.focus();
  }
});

const hero = document.querySelector('.hero');
const interactiveLighting = matchMedia('(any-hover: hover) and (prefers-reduced-motion: no-preference)');
let nextFrame = 0;

hero.addEventListener('pointermove', (event) => {
  if (!interactiveLighting.matches || event.pointerType === 'touch') return;

  const { clientX, clientY } = event;
  cancelAnimationFrame(nextFrame);
  nextFrame = requestAnimationFrame(() => {
    const bounds = hero.getBoundingClientRect();
    const x = Math.min(1, Math.max(0, (clientX - bounds.left) / bounds.width));
    const y = Math.min(1, Math.max(0, (clientY - bounds.top) / bounds.height));
    hero.style.setProperty('--beam-x', `${x * 100}%`);
    hero.style.setProperty('--beam-y', `${y * 100}%`);
    hero.style.setProperty('--tube-top', String(Math.max(0.18, 1 - y)));
    hero.style.setProperty('--tube-bottom', String(Math.max(0.18, y)));
    hero.classList.add('is-lit');
  });
}, { passive: true });

function resetLighting() {
  cancelAnimationFrame(nextFrame);
  hero.classList.remove('is-lit');
}

hero.addEventListener('pointerleave', resetLighting);
hero.addEventListener('pointercancel', resetLighting);
window.addEventListener('blur', resetLighting);
interactiveLighting.addEventListener('change', resetLighting);

const lineupGallery = document.querySelector('#lineup-gallery');
const lineupCards = [...lineupGallery.children];
const lineupPagination = document.querySelector('.lineup-pagination');
const lineupDots = [...lineupPagination.querySelectorAll('button')];
const lineupMobile = matchMedia('(max-width: 760px)');
const lineupReducedMotion = matchMedia('(prefers-reduced-motion: reduce)');

function lineupCardOffset(card) {
  return card.getBoundingClientRect().left - lineupCards[0].getBoundingClientRect().left;
}

function updateLineupPagination() {
  const step = lineupCardOffset(lineupCards[1]);
  if (step <= 0) return;

  const index = Math.max(0, Math.min(lineupCards.length - 1, Math.round(lineupGallery.scrollLeft / step)));
  const currentDot = lineupPagination.querySelector('[aria-current="true"]');
  if (currentDot === lineupDots[index]) return;
  currentDot?.removeAttribute('aria-current');
  lineupDots[index].setAttribute('aria-current', 'true');
}

lineupDots.forEach((dot, index) => {
  dot.addEventListener('click', () => {
    lineupGallery.scrollTo({
      left: lineupCardOffset(lineupCards[index]),
      behavior: lineupReducedMotion.matches ? 'instant' : 'smooth',
    });
  });
});

function updateLineupLayout() {
  lineupGallery.tabIndex = lineupMobile.matches ? 0 : -1;
  lineupPagination.hidden = !lineupMobile.matches;
  if (lineupMobile.matches) updateLineupPagination();
}

lineupGallery.addEventListener('scroll', updateLineupPagination, { passive: true });
lineupMobile.addEventListener('change', updateLineupLayout);
updateLineupLayout();

for (const trigger of document.querySelectorAll('.artist-trigger, .faq-artist')) {
  const profile = document.getElementById(trigger.getAttribute('aria-controls'));
  trigger.addEventListener('click', () => profile.showModal());
}

for (const trigger of document.querySelectorAll('.artist-video-trigger')) {
  const video = document.getElementById(trigger.getAttribute('aria-controls'));
  const dialog = trigger.closest('dialog');
  trigger.addEventListener('click', () => {
    video.hidden = false;
    trigger.hidden = true;
    video.focus();
    video.play().catch(() => {
      // I controlli nativi rimangono disponibili se il browser richiede un altro tap.
    });
  });
  dialog.addEventListener('close', () => video.pause());
}

const dinnerMenu = document.getElementById('menu-cena');
document.querySelector('.faq-group a[href="#menu-cena"]').addEventListener('click', () => {
  dinnerMenu.open = true;
});
if (location.hash === '#menu-cena') dinnerMenu.open = true;


const analyticsAllowed = navigator.doNotTrack !== '1' && !navigator.globalPrivacyControl;
const allowedSources = new Set('instagram stories whatsapp danny marco sandrone zonno pr qr'.split(' '));
const rawSource = new URLSearchParams(location.search).get('src');
const campaign = analyticsAllowed && allowedSources.has(rawSource) ? rawSource : 'unknown';
function reportAction(action, size) {
  if (!analyticsAllowed) return;
  const endpoint = new URL('https://nyebooking.hagakuresushi.it/api/analytics');
  endpoint.searchParams.set('event', action);
  endpoint.searchParams.set('src', campaign);
  if (size) endpoint.searchParams.set('size', String(size));
  fetch(endpoint, {method:'POST', mode:'cors', credentials:'omit', referrerPolicy:'origin', keepalive:true}).catch(() => {});
}
if (['vhagakure.github.io','nye.hagakuresushi.it'].includes(location.hostname)) {
  reportAction('landing');
  dinnerMenu.addEventListener('toggle', () => { if (dinnerMenu.open) reportAction('menu'); });
  const artistEvents = {'artist-danny-roma':'danny', 'artist-marco-ninni':'marco', 'artist-sandrone':'sandrone', 'artist-zonno':'zonno'};
  for (const trigger of document.querySelectorAll('.artist-trigger, .faq-artist')) {
    trigger.addEventListener('click', () => {
      const action = artistEvents[trigger.getAttribute('aria-controls')];
      if (action) reportAction(action);
    });
  }
  document.getElementById('danny-alicante-video')?.addEventListener('playing', () => reportAction('alicante'), {once:true});
  for (const link of document.querySelectorAll('a[href^="https://nyebooking.hagakuresushi.it/"]')) {
    const target = new URL(link.href);
    if (campaign !== 'unknown') {
      target.searchParams.set('src', campaign);
      link.href = target.href;
    }
    const action = link.closest('.mobile-booking') ? 'cta_mobile' : link.closest('#faq') ? 'cta_faq'
      : link.closest('#tickets') ? 'cta_guide' : 'cta_dinner';
    link.addEventListener('click', () => reportAction(action));
  }
}
