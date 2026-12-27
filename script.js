/* ============================================================
   Envelope Opening → Blush Veil → Cloned Invitation Reveal
   ============================================================ */
const INTRO_HOLD_MS = 250;

function initIntro() {
  const frame    = document.getElementById('invitationFrame');
  const wrapper  = document.getElementById('device-frame');
  const screen   = document.getElementById('introScreen');
  const video    = document.getElementById('introVideo');
  const beginBtn = document.getElementById('beginButton');
  const beginMain = beginBtn ? beginBtn.querySelector('.begin-main') : null;
  const veil     = document.getElementById('blushVeil');

  if (!screen) return;

  // Add subtle wine backdrop behind the centered 480px envelope on desktop
  const backdrop = document.createElement('div');
  backdrop.className = 'intro-backdrop';
  backdrop.setAttribute('aria-hidden', 'true');
  wrapper.insertBefore(backdrop, screen);

  let begun = false;
  let finished = false;

  const notifyInvitation = (msg) => {
    try {
      if (frame && frame.contentWindow) {
        frame.contentWindow.postMessage(msg, '*');
      }
    } catch (_) {}
  };

  // Pre-dismiss the duplicate gate inside the cloned invitation once it loads
  if (frame) {
    frame.addEventListener('load', () => {
      notifyInvitation(begun ? 'open-invitation' : 'skip-gate');
    });
  }

  const finish = () => {
    if (finished) return;
    finished = true;

    // Veil up over the open envelope
    if (veil) veil.classList.add('is-active');

    // Tell the invitation iframe to unlock scroll & play its music
    notifyInvitation('open-invitation');

    window.setTimeout(() => {
      screen.classList.add('is-fading');
      backdrop.classList.add('is-fading');
    }, 480);

    window.setTimeout(() => {
      try { video && video.pause(); } catch (_) {}
      screen.remove();
      backdrop.remove();
      wrapper.remove();
    }, 1050);

    window.setTimeout(() => {
      if (veil) veil.remove();
    }, 1650);
  };

  const begin = () => {
    if (begun) return;
    begun = true;
    screen.classList.add('is-opening');
    if (beginBtn) beginBtn.classList.add('is-hidden');

    // Unlock audio in the iframe while we have the user gesture
    notifyInvitation('open-invitation');

    if (!video) { finish(); return; }
    try { video.currentTime = 0; } catch (_) {}
    video.muted = true;
    video.playsInline = true;
    const p = video.play();
    if (p && p.catch) p.catch(() => finish());

    video.addEventListener('ended', () => window.setTimeout(finish, INTRO_HOLD_MS), { once: true });
    // Safety fallback in case video stalls or ends silently
    window.setTimeout(finish, 3900);
  };

  if (beginBtn) {
    beginBtn.disabled = false;
    beginBtn.classList.remove('is-loading');
  }
  if (beginMain) beginMain.textContent = 'Tap to open';

  if (video) {
    video.muted = true;
    video.playsInline = true;
    video.src = 'assets/intro/intro.mp4?v=4';
    try { video.load(); } catch (_) {}
    video.addEventListener('error', finish, { once: true });
  }

  screen.addEventListener('pointerdown', begin, { passive: true });
  screen.addEventListener('click', begin);
  if (beginBtn) beginBtn.addEventListener('click', (e) => { e.stopPropagation(); begin(); });
  screen.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); begin(); }
  });
}

document.addEventListener('DOMContentLoaded', initIntro);
