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

  // Bonus rule: +5 when at least one rating is lower (better) than the most recent earlier
  // answer to the same question, and no answered rating is higher (worse).
  ET.computeBonus = (records, date, lowMood, worry) => {
    const prevFor = (key) => {
      const earlier = records
        .filter((r) => r.date < date && r.surveySubmitted && r[key] !== null)
        .sort((a, b) => (a.date < b.date ? 1 : -1));
      return earlier.length ? earlier[0][key] : null;
    };
    let improved = false;
    let worse = false;
    [['lowMood', lowMood], ['worry', worry]].forEach(([key, cur]) => {
      const prev = prevFor(key);
      if (cur === null || prev === null) return;
      if (cur < prev) improved = true;
      if (cur > prev) worse = true;
    });
    return improved && !worse;
  };

  // offset, detected substances, BrAC, read time, survey [lowMood, worry] or null
  const PLAN = [
    [-6, ['cannabis'], 0.0, '8:05 AM', [3, 3]],
    [-5, [], 0.0, '7:52 AM', [3, 2]],
    [-4, ['alcohol'], 0.031, '9:14 AM', [3, 3]],
    [-3, [], 0.0, '8:20 AM', null],
    [-2, [], 0.0, '7:47 AM', [2, null]],
    [-1, [], 0.0, '8:11 AM', [2, 2]],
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
        worry: survey ? survey[1] : null,
        moodBonus: false,
      };
      if (survey) rec.moodBonus = ET.computeBonus(records, date, rec.lowMood, rec.worry);
      records.push(rec);
    });
    return { version: 2, demoDate: today, signedIn: false, records };
  };
})(window.ET);
