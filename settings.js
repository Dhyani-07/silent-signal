// ---------- SETTINGS STORAGE ----------
const SETTINGS_KEY = "calc_settings";
const DEFAULTS = {
  pinHash: null,
  message: "I am in danger and need help. Please contact me or call the police. My live location is below.",
  channel: "whatsapp",
  testMode: false,
  contacts: [{ name: "", cc: "91", number: "" }]   // number = country code + digits, e.g. 919876543210
};

function loadSettings() {
  try { return { ...DEFAULTS, ...JSON.parse(localStorage.getItem(SETTINGS_KEY) || "{}") }; }
  catch (e) { return { ...DEFAULTS }; }
}
function saveSettings(s) {
  try { localStorage.setItem(SETTINGS_KEY, JSON.stringify(s)); } catch (e) {}
}

// ---------- TOAST (small message, used by test mode) ----------
function showToast(msg) {
  const t = document.getElementById("toast");
  t.textContent = msg;
  t.hidden = false;
  clearTimeout(showToast.timer);
  showToast.timer = setTimeout(() => { t.hidden = true; }, 2000);
}
// ---------- PIN ----------
// Simple salted hash so the PIN is not stored as plain text.
// (Honest note for judges: this is obfuscation, not bank-grade security.)
function hashPin(pin) {
  let h = 5381;
  const s = "calc-salt:" + pin;
  for (let i = 0; i < s.length; i++) h = ((h * 33) ^ s.charCodeAt(i)) >>> 0;
  return String(h);
}

const settingsEl = document.getElementById("settings");
const pinScreen  = document.getElementById("pin-screen");
const bodyEl     = document.getElementById("settings-body");
const pinTitle   = document.getElementById("pin-title");

let pinEntry = "";        // digits typed so far
let pinStage = "enter";   // "create" | "confirm" | "enter"
let firstPin = "";

function updateDots() {
  document.querySelectorAll("#pin-dots .dot").forEach((d, i) =>
    d.classList.toggle("filled", i < pinEntry.length));
}
function resetEntry() { pinEntry = ""; updateDots(); }

function openSettings() {
  const s = loadSettings();
  settingsEl.hidden = false;
  pinScreen.hidden = false;
  bodyEl.hidden = true;
  pinStage = s.pinHash ? "enter" : "create";
  pinTitle.textContent = pinStage === "create" ? "Create a 4-digit PIN" : "Enter PIN";
  resetEntry();
}
function closeSettings() { settingsEl.hidden = true; resetEntry(); }

function showBody() {
  pinScreen.hidden = true;
  bodyEl.hidden = false;
  fillForm();
}

function onPinComplete() {
  const s = loadSettings();
  if (pinStage === "create") {
    firstPin = pinEntry; pinStage = "confirm";
    pinTitle.textContent = "Confirm PIN"; resetEntry();
  } else if (pinStage === "confirm") {
    if (pinEntry === firstPin) { s.pinHash = hashPin(pinEntry); saveSettings(s); resetEntry(); showBody(); }
    else { pinStage = "create"; pinTitle.textContent = "Did not match. Create PIN"; resetEntry(); }
  } else {
    if (hashPin(pinEntry) === s.pinHash) { resetEntry(); showBody(); }
    else { pinTitle.textContent = "Wrong PIN. Try again"; resetEntry(); }
  }
}

pinScreen.addEventListener("click", e => {
  const key = e.target.closest(".pin-key");
  if (!key) return;
  const d = key.dataset.digit;
  if (d === "back") pinEntry = pinEntry.slice(0, -1);
  else if (pinEntry.length < 4) pinEntry += d;
  updateDots();
  if (pinEntry.length === 4) setTimeout(onPinComplete, 150);   // let the 4th dot show
});
document.getElementById("pin-cancel").addEventListener("click", closeSettings);
document.getElementById("btn-back").addEventListener("click", closeSettings);

// ---------- LONG-PRESS "C" (2 s) OPENS SETTINGS ----------
const clearBtn = document.getElementById("btn-clear");
let pressTimer = null;
let longPressed = false;

clearBtn.addEventListener("pointerdown", () => {
  longPressed = false;
  pressTimer = setTimeout(() => { longPressed = true; openSettings(); }, 2000);
});
["pointerup", "pointerleave", "pointercancel"].forEach(ev =>
  clearBtn.addEventListener(ev, () => clearTimeout(pressTimer)));   // finger lifted early: cancel
clearBtn.addEventListener("contextmenu", e => e.preventDefault());  // block the phone's long-press menu

// calculator.js clears on "click". After a long press we swallow that click
// so the display is not cleared. This listener runs first (capture phase).
document.addEventListener("click", e => {
  if (longPressed && e.target.closest("#btn-clear")) {
    e.stopPropagation();
    longPressed = false;
  }
}, true);
// ---------- SETTINGS FORM ----------
const $ = id => document.getElementById(id);

function fillForm() {
  const s = loadSettings();
  const c = s.contacts[0] || { name: "", cc: "91", number: "" };
  $("contact-name").value = c.name || "";
  $("country-code").value = c.cc || "91";
  $("contact-number").value = (c.number || "").slice((c.cc || "91").length);
  $("message").value = s.message;
  $("test-mode").checked = !!s.testMode;
  $("channel-whatsapp").classList.toggle("active", s.channel === "whatsapp");
  $("channel-sms").classList.toggle("active", s.channel === "sms");
  checkLocationPermission();
}

function saveForm() {
  const s = loadSettings();
  const cc = $("country-code").value;
  const local = $("contact-number").value.replace(/\D/g, "").replace(/^0+/, "");
  s.contacts[0] = { name: $("contact-name").value.trim(), cc, number: local ? cc + local : "" };
  s.message = $("message").value;
  s.testMode = $("test-mode").checked;
  saveSettings(s);
}

["contact-name", "country-code", "contact-number", "message", "test-mode"].forEach(id => {
  $(id).addEventListener("input", saveForm);
  $(id).addEventListener("change", saveForm);
});

function setChannel(ch) {
  const s = loadSettings();
  s.channel = ch;
  saveSettings(s);
  $("channel-whatsapp").classList.toggle("active", ch === "whatsapp");
  $("channel-sms").classList.toggle("active", ch === "sms");
}
$("channel-whatsapp").addEventListener("click", () => setChannel("whatsapp"));
$("channel-sms").addEventListener("click", () => setChannel("sms"));

// ---------- LOCATION PERMISSION (ask early, not during an emergency) ----------
function setLocationStatus(granted) {
  const el = $("location-status");
  el.textContent = granted ? "Granted" : "Not granted";
  el.classList.toggle("ok", granted);
}
function checkLocationPermission() {
  try {
    navigator.permissions.query({ name: "geolocation" })
      .then(r => setLocationStatus(r.state === "granted"))
      .catch(() => {});
  } catch (e) {}
}
$("btn-location").addEventListener("click", () => {
  if (!navigator.geolocation) return;
  navigator.geolocation.getCurrentPosition(
    () => setLocationStatus(true),
    () => setLocationStatus(false),
    { timeout: 8000 }
  );
});