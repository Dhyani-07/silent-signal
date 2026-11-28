// ---------- HIDDEN TRIGGER: 5 taps on the SAME button within 3 seconds ----------
const TAP_COUNT = 5;
const WINDOW_MS = 3000;
let taps = [];   // each entry: { t: time in ms, btn: the button pressed }

function registerTap(e) {
  const btn = e.target.closest("button");
  if (!btn) return;                                   // ignore taps between buttons

  const now = Date.now();
  if (taps.length && taps[taps.length - 1].btn !== btn) taps = [];   // different button: start over
  taps.push({ t: now, btn });
  taps = taps.filter(x => now - x.t <= WINDOW_MS);    // forget taps older than 3 s

  if (taps.length >= TAP_COUNT) {
    taps = [];                                        // reset so it can't fire twice
    if (navigator.vibrate) navigator.vibrate(100);    // tiny haptic, Android only
    triggerAlert();
  }
}
// one listener on the whole keypad (event delegation)
document.querySelector(".keys").addEventListener("pointerdown", registerTap);