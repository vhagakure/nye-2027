// The shared container includes all-pages marketing tags. Load it after opt-in only.
(() => {
  const panel = document.querySelector('[data-gtm-preferences]');
  if (!panel) return;
  const booking = location.hostname === 'nyebooking.hagakuresushi.it';
  const landing = location.hostname === 'nye.hagakuresushi.it' ||
    (location.hostname === 'vhagakure.github.io' && location.pathname.startsWith('/nye-2027/'));
  const privateEntry = booking && (new URLSearchParams(location.search).has('apri') ||
    (location.hash && location.hash !== '#start'));
  if ((!booking && !landing) || privateEntry) return;

  const key = 'hagakure-nye-2027:consenso-campagne-v1';
  const lifetime = 180 * 24 * 60 * 60 * 1000;
  const message = panel.querySelector('[role="status"]');
  const accept = panel.querySelector('[data-allow]');
  const reject = panel.querySelector('[data-deny]');

  function savedChoice() {
    try {
      const record = JSON.parse(localStorage.getItem(key));
      return record?.until > Date.now() ? record.choice : null;
    } catch { return null; }
  }

  let choice = savedChoice();
  const privacySignal = navigator.globalPrivacyControl === true || navigator.doNotTrack === '1';

  function apply() {
    const allowed = choice === 'allow' && !privacySignal;
    accept.disabled = allowed || privacySignal;
    reject.disabled = choice === 'deny' || privacySignal;
    message.textContent = privacySignal ? 'Misurazione facoltativa disattivata dalle preferenze del browser.'
      : allowed ? 'Misurazione pubblicitaria attiva.' : 'Misurazione pubblicitaria disattivata.';
    const script = document.getElementById('nye-google-tag-manager');
    if (!allowed) {
      if (script) location.reload();
      return;
    }
    if (script || (booking && (!document.body.classList.contains('booking-start') ||
        (location.hash && location.hash !== '#start')))) return;
    const queue = window.dataLayer = window.dataLayer || [];
    queue.push({'gtm.start': Date.now(), event: 'gtm.js'});
    const loader = document.createElement('script');
    loader.id = 'nye-google-tag-manager';
    loader.async = true;
    loader.src = 'https://www.googletagmanager.com/gtm.js?id=GTM-NNKSDKV';
    document.head.append(loader);
  }

  function choose(value) {
    choice = value;
    try {
      localStorage.setItem(key, JSON.stringify({choice, until: Date.now() + lifetime}));
    } catch { /* The choice applies to this page when browser storage is unavailable. */ }
    apply();
  }

  accept.addEventListener('click', () => choose('allow'));
  reject.addEventListener('click', () => choose('deny'));
  window.addEventListener('storage', (event) => {
    if (event.key === key || event.key === null) {
      choice = savedChoice();
      apply();
    }
  });
  window.addEventListener('pageshow', (event) => {
    if (event.persisted) { choice = savedChoice(); apply(); }
  });
  panel.hidden = false;
  apply();
})();
