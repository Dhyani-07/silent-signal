# Calc: Silent Emergency Signal

A calculator that doubles as a silent emergency alert.

**Live prototype:** https://dhyani-07.github.io/silent-signal/

**Team:** NBCC

## The problem

People in domestic danger or unsafe situations often cannot call for help aloud, and an obvious "SOS" app can make things worse if someone sees it. They need a way to ask for help that looks like nothing.

## Our solution

Calc is a fully working phone calculator. Behind it is a hidden alert:

1. **Tap any single button five times within three seconds.**
2. Note: 55555 typed quickly could trigger it by accident.
3. The app silently gets the phone's location.
4. It prepares a pre-written message with a Google Maps link and a timestamp.
5. It opens WhatsApp or SMS with the message ready for the trusted contact.

Nothing visible changes on screen when the trigger fires, apart from a short vibration on Android.

## Features

- Working calculator (add, subtract, multiply, divide, percent, sign, decimals, repeated equals, no floating-point errors)
- Hidden trigger: 5 taps on any button within 3 seconds
- Location capture with a safe fallback: if location is unavailable, the message is still sent with "Location unavailable"
- WhatsApp or SMS channel, with SMS link formats handled for Android and iOS
- Hidden settings screen, opened by long-pressing `C` for 2 seconds
- 4-digit PIN protecting the settings (stored as a hash, never as plain text)
- Editable trusted contact and message
- Test mode: rehearse the gesture without sending anything
- Installable PWA that works offline

## How to use it

1. Open the live link on a phone and choose **Add to Home Screen**.
2. Long-press `C` for 2 seconds. Create a PIN.
3. Enter a trusted contact (with country code) and edit the message if you wish.
4. Tap **Allow location now** (do this in advance, not during an emergency).
5. Turn on **Test mode** to rehearse. Turn it off for real use.
6. Back on the calculator, tap `=` five times quickly.

## How it works

| File | Role |
|---|---|
| `index.html` | Page structure: calculator and hidden settings screen |
| `style.css` | Look and feel (dark, phone-calculator style) |
| `calculator.js` | Calculator logic (a small state machine, no `eval`) |
| `trigger.js` | Detects 5 taps within 3 seconds using a sliding time window |
| `alert.js` | Gets location, builds the message, opens the WhatsApp/SMS link |
| `settings.js` | PIN, long-press, contact, message and test-mode storage |
| `manifest.json`, `sw.js`, `icon.svg` | PWA: installable and works offline |

## Privacy

- No accounts, no backend, no analytics.
- All data (contact, message, PIN hash) stays in the phone's local storage.
- Location is only read when the alert fires.

## Honest limitations

- **A web app cannot send messages by itself.** The browser opens WhatsApp or SMS with the text pre-filled, and the user still has to tap Send. This is a deliberate browser safety rule.
- Five taps on `=` could in rare cases be triggered by accident.
- The PIN hash protects against casual snooping, not against a determined attacker.
- Location needs permission and a GPS or network fix.
- iOS does not support vibration from web apps.

## Future scope

- **Native Android app** for volume or power-button triggers and truly automatic SMS
- **Server-side silent sending** (for example a Telegram bot or SMS gateway) so alerts need no tap on Send
- Multiple trusted contacts alerted at once
- Partnerships with NGOs and helplines
- Fake "decoy PIN" and quick data wipe

## Tech stack

HTML, CSS and vanilla JavaScript. Geolocation API, localStorage, Service Worker and Web App Manifest. Hosted on GitHub Pages.
