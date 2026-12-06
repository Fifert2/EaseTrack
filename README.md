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
5. **Take Daily Survey**: low mood, loss of interest, and "Did you do one substance-free thing you enjoyed today?" **+5** for saving, **+5** more for answering Yes (behavioral activation).
6. Mood graph, then Logs, then finish on **Resources**.

For a week-long demo, see Admin below.

## Points rules

| Action | Points |
| --- | --- |
| First device check-in of the day | +10 |
| Saving the Daily Survey (at least one answer) | +5 |
| Answering Yes to "Did you do one substance-free thing you enjoyed today?" | +5 |
| Repeating a check-in or editing a saved survey (points are set by the first save) | 0 |

Streak = consecutive days with a log-in, check-in or survey.

## Key tags

Two tags stand in for the EaseTrack device. Profile icon > **Key tags and NFC** shows the exact links to copy.

| Tag | Link to write on it | What happens |
| --- | --- | --- |
| Tag 1 | `<your site>/?tag=clean` | Check-in, nothing detected |
| Tag 2 | `<your site>/?tag=detected` | Check-in, substance detected (pick which in Admin; default Stimulants) |
| optional | `<your site>/?tag=reset` | Reset the demo |

Every tag scan adds a new day on top of the current history (once today has a check-in, the next tag scan logs tomorrow), so judges can tap the tags again and again. The on-screen Check In button keeps one check-in per day unless time skip is on.

- **NFC tags (13.56 MHz, e.g. NTAG213/215):** in the free *NFC Tools* app: Write > Add a record > URL > paste the link > Write, then hold the tag to the phone. iPhone XS or newer and most Android phones open EaseTrack and start the check-in.
- **125 kHz fobs:** phones cannot read these. Use a USB RFID reader on the laptop and pair each fob in Key tags and NFC.

## Admin (showcase only)

Profile icon > **Admin (showcase)**:

- **The Check In button reads:** nothing detected, or substance detected.
- **Substance for a detected check-in:** alcohol, fentanyl, other opioids, stimulants, cannabis or benzodiazepines. Tag 2 uses this too.
- **Time skip:** each new check-in moves to the next day, so several scans in a row build a week on top of the history already there. You can also turn it on from Home: after a check-in, tap **Simulate more days**, then **Go to [next day]** or just scan again. **Skip a day** leaves a missed day (the streak resets). **Start a fresh week** clears the history so judges watch a week fill in from day 1.
- **Quick scans:** 2 seconds per check-in instead of 10, for building a week fast.
- **Reset demo** turns time skip off and restores the six seeded days.

## Files

| Path | What it does |
| --- | --- |
| `index.html`, `styles.css`, `app.js` | Shell, layout, routing and taps |
| `src/seed.js` | Fictional account, substance list, six seeded days |
| `src/store.js` | Versioned local storage (`easetrack.demo.v4`), validation, points, streak, milestones |
| `src/scan.js` | Timed check-in states, cancel, double-start guard |
| `src/charts.js` | Week strip, BrAC line, mood and worry lines (SVG) |
| `src/screens.js`, `survey.js`, `logs.js`, `mood.js`, `rewards.js`, `resources.js` | Screens |
| `src/tags.js` | URL tag actions, USB reader input, Web NFC, pairing |
| `assets/sketch-Misc-27.jpg` | Abdur's six-panel UI sketch (design reference) |

Data never leaves the device. If browser storage is blocked, the demo runs from memory and says so in the profile menu. If saved data is unreadable, it restores the seed.

Screenshots for the poster: credit as "Group 4 prototype. Fictional data."
