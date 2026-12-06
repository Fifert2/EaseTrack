/* Demo state: one record per date, saved on this device only. */
(function (ET) {
  const KEY = 'easetrack.demo.v4';
  const TAG_KEY = 'easetrack.tags.v1';
  const PREF_KEY = 'easetrack.prefs.v1';

  const DEFAULT_PREFS = { nextReading: 'clean', detectedSubstance: 'stimulants', quickScans: false };
  const S = (ET.store = { state: null, storage: 'device', recovered: false, tags: {}, prefs: { ...DEFAULT_PREFS } });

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
    st.version === 4 &&
    typeof st.demoDate === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(st.demoDate) &&
    typeof st.baseDate === 'string' &&
    (st.sim === null || (typeof st.sim === 'object' && typeof st.sim.start === 'string')) &&
    typeof st.signedIn === 'boolean' &&
    Array.isArray(st.records) &&
    st.records.every(
      (r) =>
        r &&
        typeof r.date === 'string' &&
        typeof r.scanCompleted === 'boolean' &&
        typeof r.surveySubmitted === 'boolean' &&
        typeof r.loggedIn === 'boolean' &&
        typeof r.activityAwarded === 'boolean' &&
        (r.activity === null || typeof r.activity === 'boolean') &&
        isRating(r.lowMood) &&
        isRating(r.lowInterest) &&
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
    // A scenario saved on an earlier real day is reseeded, so each showcase day starts fresh.
    S.state = valid(saved) && saved.baseDate === today ? saved : ET.buildSeed(today);
    S.save();
    const tags = readJSON(TAG_KEY);
    S.tags = tags && typeof tags === 'object' ? tags : {};
    const prefs = readJSON(PREF_KEY);
    if (prefs && typeof prefs === 'object') {
      if (prefs.nextReading === 'clean' || prefs.nextReading === 'detected') S.prefs.nextReading = prefs.nextReading;
      if (ET.SUBSTANCES.some((x) => x.key === prefs.detectedSubstance)) S.prefs.detectedSubstance = prefs.detectedSubstance;
      S.prefs.quickScans = prefs.quickScans === true;
    }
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
      r = { date, loggedIn: false, scanCompleted: false, scan: null, surveySubmitted: false, lowMood: null, lowInterest: null, activity: null, activityAwarded: false };
      S.state.records.push(r);
      S.state.records.sort((a, b) => (a.date < b.date ? -1 : 1));
    }
    return r;
  };
  S.sorted = (desc) => [...S.state.records].sort((a, b) => (a.date < b.date ? (desc ? 1 : -1) : desc ? -1 : 1));

  /* ---------- derived numbers ---------- */
  S.isActive = (r) => !!r && (r.loggedIn || r.scanCompleted || r.surveySubmitted);
  S.pointsFor = (r) => (r.scanCompleted ? 10 : 0) + (r.surveySubmitted ? 5 : 0) + (r.activityAwarded ? 5 : 0);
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

  /* ---------- time skip (admin, showcase only) ---------- */
  S.setSim = (on) => {
    S.state.sim = on ? { start: S.state.demoDate } : null;
    S.save();
  };
  S.simDay = () => (S.state.sim ? Math.round((ET.parseISO(S.state.demoDate) - ET.parseISO(S.state.sim.start)) / 864e5) + 1 : 0);
  S.advanceDay = () => {
    S.state.demoDate = ET.addDays(S.state.demoDate, 1);
    S.save();
  };
  // An empty history, signed in, with time skip on: each scan then builds the week from day 1.
  S.freshWeek = () => {
    const today = ET.today();
    S.state = { version: 4, demoDate: today, baseDate: today, sim: { start: today }, signedIn: true, records: [] };
    S.save();
  };
  S.reading = (mode) => {
    const m = mode || S.prefs.nextReading;
    if (m !== 'detected') return ET.makeReading([], 0.0, ET.clock());
    const key = S.prefs.detectedSubstance;
    return ET.makeReading([key], key === 'alcohol' ? 0.042 : 0.0, ET.clock());
  };

  S.commitScan = (mode) => {
    const before = doneIds();
    const r = S.ensureRec(S.state.demoDate);
    r.loggedIn = true;
    const awarded = !r.scanCompleted;
    if (awarded) {
      r.scanCompleted = true;
      r.scan = S.reading(mode);
    }
    S.save(); // survey answers on this record are left untouched
    return { awarded, unlocked: newlyUnlocked(before) };
  };

  S.saveSurvey = (lowMood, lowInterest, activity) => {
    const before = doneIds();
    const r = S.ensureRec(S.state.demoDate);
    const firstSave = !r.surveySubmitted;
    r.loggedIn = true;
    r.lowMood = lowMood;
    r.lowInterest = lowInterest;
    r.activity = activity;
    if (firstSave) {
      r.surveySubmitted = true;
      r.activityAwarded = activity === true; // points are set by the first save; edits never change them
    }
    S.save(); // the device reading on this record is left untouched
    return { firstSave, activityPts: firstSave && r.activityAwarded, unlocked: newlyUnlocked(before) };
  };

  S.toCSV = (records) => {
    const head = ['date', 'device_check_in', 'read_time', 'brac_g_per_210L', ...ET.SUBSTANCES.map((s) => s.key), 'survey', 'low_mood_0to4', 'loss_of_interest_0to4', 'enjoyable_activity', 'points', 'note'];
    const rows = records.map((r) => [
      r.date,
      r.scanCompleted ? 'yes' : 'no',
      r.scan ? r.scan.readAt : '',
      r.scan ? r.scan.brac.toFixed(3) : '',
      ...ET.SUBSTANCES.map((s) => (r.scan ? (r.scan.panel[s.key] ? 'detected' : 'not detected') : '')),
      r.surveySubmitted ? 'yes' : 'no',
      r.lowMood === null ? '' : r.lowMood,
      r.lowInterest === null ? '' : r.lowInterest,
      r.activity === null ? '' : r.activity ? 'yes' : 'no',
      S.pointsFor(r),
      'FICTIONAL DEMO DATA',
    ]);
    return [head, ...rows].map((row) => row.join(',')).join('\n');
  };
})(window.ET);
