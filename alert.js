// ---------- ALERT ENGINE ----------
// NOTE: a browser cannot send SMS/WhatsApp by itself. It opens the messaging
// app with the text pre-filled, and the user must still tap Send.

// ---------- EDIT 1: LOCATION CACHE (above getLocation) ----------
// Keeps a recent position ready so the alert doesn't wait for GPS.
let lastFix = null;
function startLocationCache() {
  if (!navigator.geolocation || !navigator.permissions) return;
  navigator.permissions.query({ name: "geolocation" }).then(r => {
    if (r.state !== "granted") return;          // never prompt unexpectedly
    navigator.geolocation.watchPosition(
      p => { lastFix = { lat: p.coords.latitude, lng: p.coords.longitude, t: Date.now() }; },
      () => {},
      { enableHighAccuracy: false, maximumAge: 60000, timeout: 30000 }
    );
  }).catch(() => {});
}
startLocationCache();

function getLocation() {
  return new Promise(resolve => {
    // EDIT 2: use the cached position if it is under 2 minutes old
    if (lastFix && Date.now() - lastFix.t < 120000) return resolve({ lat: lastFix.lat, lng: lastFix.lng });

    if (!navigator.geolocation) return resolve(null);
    navigator.geolocation.getCurrentPosition(
      p => resolve({ lat: p.coords.latitude, lng: p.coords.longitude }),
      () => resolve(null),                      // denied or failed: never block the alert
      { enableHighAccuracy: true, timeout: 6000, maximumAge: 30000 }
    );
  });
}

async function triggerAlert() {
  const s = loadSettings();

  // Test mode: rehearse the gesture, send nothing
  if (s.testMode) { showToast("Trigger detected (test mode)"); return; }

  const num = (s.contacts[0] && s.contacts[0].number) || "";
  if (!num) return;                             // no contact saved: stay silent

  const loc = await getLocation();
  const mapLink = loc ? `https://maps.google.com/?q=${loc.lat},${loc.lng}` : "Location unavailable";
  const text = `${s.message}\n${mapLink}\n${new Date().toLocaleString()}`;

  const isIOS = /iPhone|iPad|iPod/.test(navigator.userAgent);
  const smsUrl = `sms:+${num}${isIOS ? "&" : "?"}body=${encodeURIComponent(text)}`;
  const waUrl  = `https://wa.me/${num}?text=${encodeURIComponent(text)}`;

  // WhatsApp needs internet. If we're offline, SMS is the fallback.
  const useWhatsApp = s.channel === "whatsapp" && navigator.onLine;
  window.location.href = useWhatsApp ? waUrl : smsUrl;
}