/**
 * Web Audio API chime & Browser Notification helper.
 * Zero external audio files required.
 */

let sharedAudioCtx = null;

function getAudioContext() {
  if (typeof window === 'undefined') return null;
  const AudioCtx = window.AudioContext || window.webkitAudioContext;
  if (!AudioCtx) return null;
  if (!sharedAudioCtx) {
    sharedAudioCtx = new AudioCtx();
  }
  if (sharedAudioCtx.state === 'suspended') {
    sharedAudioCtx.resume().catch(() => {});
  }
  return sharedAudioCtx;
}

/**
 * Plays a clear, audible chime using Web Audio API so it is easy to hear
 * on laptop speakers without being harsh.
 *
 * @param {number} volume - Master volume multiplier between 0.1 and 1.0
 */
export function playGentleChime(volume = 0.85) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const masterLevel = Math.max(0.1, Math.min(1, volume)) * 0.5;
  const now = ctx.currentTime;

  const notes = [
    { freq: 659.25, start: 0, duration: 0.24 }, // E5
    { freq: 880.0, start: 0.18, duration: 0.28 }, // A5
    { freq: 1046.5, start: 0.36, duration: 0.42 }, // C6
  ];

  notes.forEach(({ freq, start, duration }) => {
    const mainOsc = ctx.createOscillator();
    const overtoneOsc = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    mainOsc.type = 'triangle';
    mainOsc.frequency.setValueAtTime(freq, now + start);

    overtoneOsc.type = 'sine';
    overtoneOsc.frequency.setValueAtTime(freq * 2, now + start);
    overtoneGain.gain.setValueAtTime(0.25, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(masterLevel, now + start + 0.025);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    mainOsc.connect(gain);
    overtoneOsc.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    mainOsc.start(now + start);
    overtoneOsc.start(now + start);
    mainOsc.stop(now + start + duration + 0.03);
    overtoneOsc.stop(now + start + duration + 0.03);
  });
}

/**
 * Plays a firmer double-pulse chime when the user stays slouched after the first alert.
 */
export function playRepeatChime(volume = 0.85) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const masterLevel = Math.max(0.1, Math.min(1, volume)) * 0.55;
  const now = ctx.currentTime;

  const notes = [
    { freq: 783.99, start: 0, duration: 0.16 }, // G5
    { freq: 987.77, start: 0.15, duration: 0.18 }, // B5
    { freq: 783.99, start: 0.4, duration: 0.16 }, // G5
    { freq: 987.77, start: 0.55, duration: 0.28 }, // B5
  ];

  notes.forEach(({ freq, start, duration }) => {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(masterLevel, now + start + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now + start);
    osc.stop(now + start + duration + 0.03);
  });
}

/**
 * Plays a distinct warm 4-note ascending chime inviting the user to stretch.
 */
export function playStretchChime(volume = 0.85) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const masterLevel = Math.max(0.1, Math.min(1, volume)) * 0.52;
  const now = ctx.currentTime;

  const notes = [
    { freq: 523.25, start: 0, duration: 0.24 }, // C5
    { freq: 659.25, start: 0.18, duration: 0.24 }, // E5
    { freq: 783.99, start: 0.36, duration: 0.26 }, // G5
    { freq: 1046.5, start: 0.54, duration: 0.55 }, // C6
  ];

  notes.forEach(({ freq, start, duration }) => {
    const osc = ctx.createOscillator();
    const overtone = ctx.createOscillator();
    const gain = ctx.createGain();
    const overtoneGain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(freq, now + start);
    overtone.type = 'triangle';
    overtone.frequency.setValueAtTime(freq * 1.5, now + start);
    overtoneGain.gain.setValueAtTime(0.18, now + start);

    gain.gain.setValueAtTime(0.0001, now + start);
    gain.gain.exponentialRampToValueAtTime(masterLevel, now + start + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + start + duration);

    osc.connect(gain);
    overtone.connect(overtoneGain);
    overtoneGain.connect(gain);
    gain.connect(ctx.destination);

    osc.start(now + start);
    overtone.start(now + start);
    osc.stop(now + start + duration + 0.03);
    overtone.stop(now + start + duration + 0.03);
  });
}

/**
 * Plays a clear positive chime when user recovers upright posture.
 */
export function playRecoveryChime(volume = 0.8) {
  const ctx = getAudioContext();
  if (!ctx) return;

  const level = Math.max(0.1, Math.min(1, volume)) * 0.28;
  const now = ctx.currentTime;
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();

  osc.type = 'triangle';
  osc.frequency.setValueAtTime(587.33, now); // D5
  osc.frequency.exponentialRampToValueAtTime(880.0, now + 0.2); // A5

  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(level, now + 0.025);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.3);

  osc.connect(gain);
  gain.connect(ctx.destination);

  osc.start(now);
  osc.stop(now + 0.32);
}

let swRegistrationPromise = null;

/**
 * Registers the Service Worker so OS-level notifications work reliably
 * even when the user switches to another browser tab or application.
 */
export function initNotificationServiceWorker() {
  if (
    typeof window === 'undefined' ||
    !('serviceWorker' in navigator) ||
    !window.isSecureContext
  ) {
    return null;
  }
  if (!swRegistrationPromise) {
    swRegistrationPromise = navigator.serviceWorker
      .register('/sw.js')
      .catch(() => null);
  }
  return swRegistrationPromise;
}

/**
 * Requests browser notification permission if supported.
 * @returns {Promise<NotificationPermission | 'unsupported'>}
 */
export async function requestNotificationPermission() {
  if (typeof window === 'undefined' || !('Notification' in window)) {
    return 'unsupported';
  }
  initNotificationServiceWorker();
  if (Notification.permission === 'granted') {
    return 'granted';
  }
  return Notification.requestPermission();
}

/**
 * Dispatches a native OS notification (Windows/macOS toast) when permission is granted.
 * Checks for an active Service Worker before using showNotification and falls back
 * directly to the Notification constructor so alerts never drop silently.
 */
export function sendPostureNotification(title, body) {
  if (
    typeof window === 'undefined' ||
    !('Notification' in window) ||
    Notification.permission !== 'granted'
  ) {
    return false;
  }

  const iconUrl = new URL('/icon-128.png', window.location.origin).href;
  const options = {
    body,
    icon: iconUrl,
    badge: iconUrl,
    tag: 'posturku-reminder-' + Date.now(),
    renotify: true,
    requireInteraction: true,
    silent: false,
  };

  const showDirectNotification = () => {
    try {
      const notif = new Notification(title, options);
      notif.onclick = () => {
        window.focus();
        notif.close();
      };
      return true;
    } catch {
      return false;
    }
  };

  if ('serviceWorker' in navigator && window.isSecureContext) {
    navigator.serviceWorker
      .getRegistration()
      .then((reg) => {
        if (reg && reg.active && typeof reg.showNotification === 'function') {
          return reg.showNotification(title, options);
        }
        showDirectNotification();
        return null;
      })
      .catch(() => {
        showDirectNotification();
      });
    return true;
  }

  return showDirectNotification();
}
