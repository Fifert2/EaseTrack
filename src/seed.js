/* Fictional seed data. Every name, reading and rating here is made up for the class demo. */
(function (ET) {
  ET.ACCOUNT = {
    name: 'Jordan R.',
    email: 'jordan.r@easetrack.example',
    password: 'demo-1234',
    program: 'Sonoran Path Recovery (fictional program)',
    deviceId: 'ET-DEMO-0042',
  };

  ET.SUBSTANCES = [
    { key: 'alcohol', name: 'Alcohol' },
    { key: 'fentanyl', name: 'Fentanyl' },
    { key: 'opioids', name: 'Other opioids' },
    { key: 'stimulants', name: 'Stimulants', note: 'meth, cocaine' },
    { key: 'cannabis', name: 'Cannabis (THC)' },
    { key: 'benzos', name: 'Benzodiazepines' },
  ];

  ET.makeReading = (detectedKeys, brac, readAt) => {
    const panel = {};
    ET.SUBSTANCES.forEach((s) => (panel[s.key] = detectedKeys.includes(s.key)));
    return { panel, brac, readAt };
  };

  // offset, detected substances, BrAC, read time, survey [lowMood, lowInterest, enjoyable activity] or null
  const PLAN = [
    [-6, ['cannabis'], 0.0, '8:05 AM', [3, 3, false]],
    [-5, [], 0.0, '7:52 AM', [3, 2, true]],
    [-4, ['alcohol'], 0.031, '9:14 AM', [3, 3, false]],
    [-3, [], 0.0, '8:20 AM', null],
    [-2, [], 0.0, '7:47 AM', [2, null, true]],
    [-1, [], 0.0, '8:11 AM', [2, 2, true]],
  ];

  ET.buildSeed = (today) => {
    const records = [];
    PLAN.forEach(([offset, detected, brac, time, survey]) => {
      const date = ET.addDays(today, offset);
      const rec = {
        date,
        loggedIn: true,
        scanCompleted: true,
        scan: ET.makeReading(detected, brac, time),
        surveySubmitted: !!survey,
        lowMood: survey ? survey[0] : null,
        lowInterest: survey ? survey[1] : null,
        activity: survey ? survey[2] : null,
        activityAwarded: !!(survey && survey[2] === true),
      };
      records.push(rec);
    });
    // baseDate = the real day this scenario was made; demoDate can move ahead of it in time-skip mode.
    return { version: 4, demoDate: today, baseDate: today, sim: null, signedIn: false, records };
  };
})(window.ET);
