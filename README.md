# EaseTrack (PSYC-1200 Group 4 showcase prototype)

A mobile-first browser prototype for Arizona adults in substance use recovery: a simulated device check-in, an optional mood and worry survey, points and streaks (positive reinforcement), and support resources. **Every account, reading and rating in it is fictional.**

## Run it

Any static server works. From this folder:

    python3 -m http.server 8000

Open http://localhost:8000 on the laptop. On a phone on the same Wi-Fi, open `http://<laptop-ip>:8000`.

No server at all? Double-click `index.html`. It uses plain scripts (no modules), so it runs from a file too. Only the Resources links need internet.

### Stable phone link (recommended for the showcase)

Push this folder to a GitHub repo and turn on **Settings > Pages > Deploy from branch (main, /root)**. You get `https://<user>.github.io/<repo>/`, which works on venue cellular data and is what you write onto the NFC tags.

## Demo script (about one minute)

1. Profile icon > **Reset demo** (or tap the reset key tag). You land on the sign-in screen.
2. **Sign in** with the prefilled demo account. Streak goes 6 to 7 and **First week logged** unlocks.
3. Tap **Check In** (or tap the check-in key tag). Explain positive reinforcement during the 10 second read.
4. Result: **+10 points** (100 to 110), the substance panel, and **7 device check-ins** unlocked.
5. **Take Daily Survey**: answer both questions. **+5** for saving, **+5 bonus** if ratings improved since the last survey (try Low mood 1, Worry 2).
6. Mood graph, then Logs, then finish on **Resources**.

Profile menu > **Next device reading** switches the next check-in between "Nothing detected" and "Alcohol detected" for questions from judges.

## Points rules

| Action | Points |
| --- | --- |
| First device check-in of the day | +10 |
| Saving the Daily Survey (at least one answer) | +5 |
| Bonus: at least one rating lower than your last answer to that question, and none higher | +5 |
| Repeating a check-in or editing a saved survey | 0 |

Streak = consecutive days with a log-in, check-in or survey.

## Key tags

Two physical tags stand in for the EaseTrack device. Profile menu > **Key tags and NFC** shows the setup.

- **NFC tags (13.56 MHz, e.g. NTAG213/215):** write a URL record with the free *NFC Tools* app: `<your site>/?tag=checkin` on one tag and `<your site>/?tag=reset` on the other. Tapping an iPhone XS or newer, or most Android phones, opens EaseTrack and runs the action. No app install needed.
- **125 kHz fobs (EM4100 style, most door key fobs):** phones cannot read these. Use a USB RFID reader on the laptop (it types the tag number and Enter like a keyboard). With nothing paired, any tag starts a check-in; pair one tag to **Reset demo** in the Key tags screen.
- **Android Chrome only:** the Key tags screen can listen with the phone's own NFC and match tag serial numbers.

Not sure which kind you have? Hold one to an Android phone or open NFC Tools on an iPhone and scan. If nothing happens, it's 125 kHz.

## Files

| Path | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Shell, layout, routing and taps |
| `src/seed.js` | Fictional account, substance list, six seeded days, bonus rule |
| `src/store.js` | Versioned local storage (`easetrack.demo.v2`), validation, points, streak, milestones |
| `src/scan.js` | Timed check-in states, cancel, double-start guard |
| `src/charts.js` | Week strip, BrAC line, mood and worry lines (SVG) |
| `src/screens.js`, `survey.js`, `logs.js`, `mood.js`, `rewards.js`, `resources.js` | Screens |
| `src/tags.js` | URL tag actions, USB reader input, Web NFC, pairing |
| `assets/sketch-Misc-27.jpg` | Abdur's six-panel UI sketch (design reference) |

Data never leaves the device. If browser storage is blocked, the demo runs from memory and says so in the profile menu. If saved data is unreadable, it restores the seed.

Screenshots for the poster: credit as "Group 4 prototype. Fictional data."
