// The only script of the site: builds the app's link from the address of /t/{code} and /p/{id}.
'use strict';
(() => {
  const match = location.pathname.match(/^\/(?:t\/([23456789A-HJKMNP-Z]{8})|p\/([0-9a-f]{32}))\/?$/);
  const box = match && document.querySelector(`[data-link="${match[1] ? 't' : 'p'}"]`);
  if (!box) {
    const wrong = document.querySelector('[data-wrong]');
    if (wrong) wrong.hidden = false;
    return;
  }
  const value = match[1] || match[2];
  const code = box.querySelector('[data-code]');
  if (code) code.textContent = value;
  const open = box.querySelector('[data-open]');
  open.href = open.dataset.open + value;
  box.hidden = false;
})();
