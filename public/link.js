// On the invitation pages and /open alone: builds the app's link from the address of /t/{code}, /w/{code}, /c/{code} and /p/{id}.
'use strict';
(() => {
  const match = location.pathname.match(/^\/(?:(t)\/([23456789A-HJKMNP-Z]{8})|(w)\/([23456789A-HJKMNP-Z]{9})|(c)\/([23456789A-HJKMNP-Z]{10})|(p)\/([0-9a-f]{32}))\/?$/);
  const [kind, value] = match ? match.slice(1).filter(Boolean) : [];
  const box = kind && document.querySelector(`[data-link="${kind}"]`);
  if (!box) {
    const wrong = document.querySelector('[data-wrong]');
    if (wrong) wrong.hidden = false;
    return;
  }
  const code = box.querySelector('[data-code]');
  // A workout's code is read out in threes. The gaps are style, so that copying gives the code.
  if (code && kind === 'w') {
    code.replaceChildren(...value.match(/.{3}/g).map((three) => Object.assign(document.createElement('span'), { textContent: three })));
  } else if (code) code.textContent = value;
  const open = box.querySelector('[data-open]');
  open.href = open.dataset.open + value;
  // For who installs the app first and types the code there.
  const copy = box.querySelector('[data-copy]');
  if (copy) copy.onclick = async () => {
    const words = copy.textContent;
    try {
      await navigator.clipboard.writeText(value);
      copy.textContent = 'Copied';
    } catch {
      copy.textContent = 'Press the code to copy it';
    }
    setTimeout(() => (copy.textContent = words), 2000);
  };
  box.hidden = false;
})();
