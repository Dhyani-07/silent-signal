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