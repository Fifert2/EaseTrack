/* Demo state: one record per date, saved on this device only. */
(function (ET) {
  const KEY = 'easetrack.demo.v2';
  const TAG_KEY = 'easetrack.tags.v1';
  const PREF_KEY = 'easetrack.prefs.v1';

  const S = (ET.store = { state: null, storage: 'device', recovered: false, tags: {}, prefs: { nextReading: 'clean' } });

  const LS = (() => {
    try {
      const t = '__et_test';
      window.localStorage.setItem(t, t);
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) {
      return null;
    }
  })();
  if (!LS) S.storage = 'memory';

  const isRating = (v) => v === null || (Number.isInteger(v) && v >= 0 && v <= 4);
  const valid = (st) =>
    !!st &&
    st.version === 2 &&
    typeof st.demoDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(st.demoDate) &&
    typeof st.signedIn === 'boolean' &&
    Array.isArray(st.records) &&
    st.records.every(
      (r) =>
        r &&
        typeof r.date === 'string' &&
        typeof r.scanCompleted === 'boolean' &&
        typeof r.surveySubmitted === 'boolean' &&
        typeof r.loggedIn === 'boolean' &&
        typeof r.moodBonus === 'boolean' &&
        isRating(r.lowMood) &&
        isRating(r.worry) &&
        (r.scan === null || (typeof r.scan === 'object' && typeof r.scan.panel === 'object'))
    );

  const readJSON = (key) => {
    if (!LS) return null;
    try {
      const raw = LS.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch (e) {
      return undefined; // unreadable
    }
  };
  const writeJSON = (key, value) => {
    if (!LS) return;
    try {
      LS.setItem(key, JSON.stringify(value));
    } catch (e) {
      S.storage = 'memory';
    }
  };

  S.load = () => {
    const today = ET.today();
    const saved = readJSON(KEY);
    if (saved !== null && !valid(saved)) S.recovered = true;
    // A saved scenario from an earlier day is reseeded so "today" is always the demo date.
    S.state = valid(saved) && saved.demoDate === today ? saved : ET.buildSeed(today);
    S.save();
    const tags = readJSON(TAG_KEY);
    S.tags = tags && typeof tags === 'object' ? tags : {};
    const prefs = readJSON(PREF_KEY);
    if (prefs && (prefs.nextReading === 'clean' || prefs.nextReading === 'detected')) S.prefs = prefs;
  };
  S.save = () => writeJSON(KEY, S.state);
  S.saveTags = () => writeJSON(TAG_KEY, S.tags);
  S.savePrefs = () => writeJSON(PREF_KEY, S.prefs);
  S.reset = () => {
    S.state = ET.buildSeed(ET.today());
    S.save();
  };

  /* ---------- records ---------- */
  S.rec = (date) => S.state.records.find((r) => r.date === date) || null;
  S.ensureRec = (date) => {
    let r = S.rec(date);
    if (!r) {
      r = { date, loggedIn: false, scanCompleted: false, scan: null, surveySubmitted: false, lowMood: null, worry: null, moodBonus: false };
      S.state.records.push(r);
      S.state.records.sort((a, b) => (a.date < b.date ? -1 : 1));
    }
    return r;
  };
  S.sorted = (desc) => [...S.state.records].sort((a, b) => (a.date < b.date ? (desc ? 1 : -1) : desc ? -1 : 1));

  /* ---------- derived numbers ---------- */
  S.isActive = (r) => !!r && (r.loggedIn || r.scanCompleted || r.surveySubmitted);
  S.pointsFor = (r) => (r.scanCompleted ? 10 : 0) + (r.surveySubmitted ? 5 : 0) + (r.moodBonus ? 5 : 0);
  S.points = () => S.state.records.reduce((sum, r) => sum + S.pointsFor(r), 0);
  S.checkins = () => S.state.records.filter((r) => r.scanCompleted).length;
  S.surveys = () => S.state.records.filter((r) => r.surveySubmitted).length;
  S.detectionDays = () => S.state.records.filter((r) => r.scan && Object.values(r.scan.panel).some(Boolean)).length;
  S.detected = (r) => (r && r.scan ? ET.SUBSTANCES.filter((s) => r.scan.panel[s.key]) : []);

  // Consecutive days with a log-in, device check-in or survey, ending today (or yesterday if today is still open).
  S.streak = () => {
    const today = S.state.demoDate;
    let day = S.isActive(S.rec(today)) ? today : ET.addDays(today, -1);
    let n = 0;
    while (S.isActive(S.rec(day))) {
      n += 1;
      day = ET.addDays(day, -1);
    }
    return n;
  };

  S.milestones = () => {
    const today = S.state.demoDate;
    const t = S.rec(today);
    const todayActive = S.isActive(t);
    const todayScan = !!(t && t.scanCompleted);
    const streak = S.streak();
    const checkins = S.checkins();
    const pts = S.points();
    const est = (need, cur, todayDone) => (cur >= need ? null : ET.addDays(today, todayDone ? need - cur : need - cur - 1));
    return [
      { id: 'first-checkin', name: 'First device check-in', desc: 'Complete one device check-in', done: checkins >= 1, est: est(1, checkins, todayScan) },
      { id: 'streak-3', name: '3-day streak', desc: '3 days in a row with a log-in or check-in', done: streak >= 3, est: est(3, streak, todayActive) },
      { id: 'streak-7', name: 'First week logged', desc: '7 days in a row with a log-in or check-in', done: streak >= 7, est: est(7, streak, todayActive) },
      { id: 'checkins-7', name: '7 device check-ins', desc: 'Seven completed device check-ins', done: checkins >= 7, est: est(7, checkins, todayScan) },
      { id: 'points-150', name: '150 points', desc: 'About a week of check-ins and surveys', done: pts >= 150, est: pts >= 150 ? null : ET.addDays(today, Math.ceil((150 - pts) / 20)) },
      { id: 'streak-14', name: 'Two-week streak', desc: '14 days in a row', done: streak >= 14, est: est(14, streak, todayActive) },
      { id: 'streak-30', name: '30-day streak', desc: '30 days in a row', done: streak >= 30, est: est(30, streak, todayActive) },
    ];
  };
  const doneIds = () => S.milestones().filter((m) => m.done).map((m) => m.id);
  const newlyUnlocked = (before) => S.milestones().filter((m) => m.done && !before.includes(m.id));

  /* ---------- actions ---------- */
  S.signIn = () => {
    const before = doneIds();
    S.state.signedIn = true;
    S.ensureRec(S.state.demoDate).loggedIn = true;
    S.save();
    return { unlocked: newlyUnlocked(before) };
  };
  S.signOut = () => {
    S.state.signedIn = false;
    S.save();
  };

  S.commitScan = () => {
    const before = doneIds();
    const r = S.ensureRec(S.state.demoDate);
    r.loggedIn = true;
    const awarded = !r.scanCompleted;
    if (awarded) {
      r.scanCompleted = true;
      r.scan =
        S.prefs.nextReading === 'detected'
          ? ET.makeReading(['alcohol'], 0.042, ET.clock())
          : ET.makeReading([], 0.0, ET.clock());
    }
    S.save(); // survey answers on this record are left untouched
    return { awarded, unlocked: newlyUnlocked(before) };
  };

  S.saveSurvey = (lowMood, worry) => {
    const before = doneIds();
    const r = S.ensureRec(S.state.demoDate);
    const firstSave = !r.surveySubmitted;
    r.loggedIn = true;
    r.lowMood = lowMood;
    r.worry = worry;
    if (firstSave) {
      r.surveySubmitted = true;
      r.moodBonus = ET.computeBonus(S.state.records, r.date, lowMood, worry); // locked after the first save
    }
    S.save(); // the device reading on this record is left untouched
    return { firstSave, bonus: firstSave && r.moodBonus, unlocked: newlyUnlocked(before) };
  };

  S.toCSV = (records) => {
    const head = ['date', 'device_check_in', 'read_time', 'brac_g_per_210L', ...ET.SUBSTANCES.map((s) => s.key), 'survey', 'low_mood_0to4', 'worry_0to4', 'points', 'note'];
    const rows = records.map((r) => [
      r.date,
      r.scanCompleted ? 'yes' : 'no',
      r.scan ? r.scan.readAt : '',
      r.scan ? r.scan.brac.toFixed(3) : '',
      ...ET.SUBSTANCES.map((s) => (r.scan ? (r.scan.panel[s.key] ? 'detected' : 'not detected') : '')),
      r.surveySubmitted ? 'yes' : 'no',
      r.lowMood === null ? '' : r.lowMood,
      r.worry === null ? '' : r.worry,
      S.pointsFor(r),
      'FICTIONAL DEMO DATA',
    ]);
    return [head, ...rows].map((row) => row.join(',')).join('\n');
  };
})(window.ET);
