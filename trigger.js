// ---------- HIDDEN TRIGGER: 5 taps on "=" within 3 seconds ----------
const TAP_COUNT = 5;
const WINDOW_MS = 3000;
let taps = [];   // timestamps (ms) of recent taps

function registerTap() {
  const now = Date.now();
  taps.push(now);
  taps = taps.filter(t => now - t <= WINDOW_MS);   // forget taps older than 3 s
  if (taps.length >= TAP_COUNT) {
    taps = [];                                      // reset so it can't fire twice
    if (navigator.vibrate) navigator.vibrate(100);  // tiny haptic, Android only
    triggerAlert();
  }
}
document.getElementById("btn-equals").addEventListener("pointerdown", registerTap);