// ---------- ALERT ENGINE ----------
// NOTE: a browser cannot send SMS/WhatsApp by itself. It opens the messaging
// app with the text pre-filled, and the user must still tap Send.

function getLocation() {
  return new Promise(resolve => {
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
  const url = s.channel === "whatsapp"
    ? `https://wa.me/${num}?text=${encodeURIComponent(text)}`
    : `sms:+${num}${isIOS ? "&" : "?"}body=${encodeURIComponent(text)}`;

  window.location.href = url;
}