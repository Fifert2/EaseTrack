/* EaseTrack app shell: routing, rendering, and every tap. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;
  const ROUTES = ['home', 'result', 'logs', 'mood', 'rewards', 'resources'];

  ET.logo = `<svg viewBox="0 0 64 64"><circle cx="32" cy="32" r="30" fill="var(--green)"/><path d="M18 34c6 0 8-12 14-12s8 12 14 12" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round"/><circle cx="32" cy="44" r="4" fill="#fff"/></svg>`;

  const main = () => document.getElementById('main');
  const overlayRoot = () => document.getElementById('overlay-root');
  let scanning = false;
  let overlay = null;

  const route = () => {
    const h = (location.hash || '#home').slice(1);
    return ROUTES.includes(h) ? h : 'home';
  };
  ET.go = (r) => {
    if (location.hash === `#${r}`) render();
    else location.hash = r;
  };

  function render() {
    const signedIn = S.state.signedIn;
    document.body.classList.toggle('signed-out', !signedIn);
    const r = route();
    document.querySelectorAll('.tabs a').forEach((a) => {
      const on = a.getAttribute('href') === `#${r}`;
      a.classList.toggle('on', on);
      if (on) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
    if (!signedIn) {
      main().innerHTML = V.login();
    } else if (scanning) {
      return; // the check-in panel owns the screen until it finishes or is cancelled
    } else {
      main().innerHTML = V[r]();
    }
    const sb = document.getElementById('surveyBtn');
    const t = S.rec(S.state.demoDate);
    sb.textContent = t && t.surveySubmitted ? 'Daily Survey · saved today' : 'Take Daily Survey';
  }
  ET.render = render;

  /* ---------- overlays (sheets and menus) ---------- */
  ET.renderOverlay = (name, arg) => {
    overlay = name ? { name, arg } : null;
    const root = overlayRoot();
    if (!name) {
      root.innerHTML = '';
      document.body.classList.remove('has-overlay');
      return;
    }
    document.body.classList.add('has-overlay');
    if (name === 'survey') root.innerHTML = V.survey();
    if (name === 'log') root.innerHTML = V.logDetail(arg);
    if (name === 'tags') root.innerHTML = V.tags();
    if (name === 'menu') root.innerHTML = menu();
    if (name === 'admin') root.innerHTML = admin();
    const form = root.querySelector('#surveyForm');
    if (form) ET.syncSurveySave(form);
    const focusable = root.querySelector('.sheet h2, .menu button');
    if (focusable) {
      if (focusable.tagName === 'H2') focusable.setAttribute('tabindex', '-1');
      focusable.focus();
    }
  };
  const closeOverlay = () => {
    const was = overlay && overlay.name;
    ET.renderOverlay(null);
    if (was === 'menu') document.getElementById('profileBtn').focus();
  };

  const menu = () => `
    <div class="menu-backdrop" data-action="close-overlay"></div>
    <div class="menu" role="menu" aria-label="Demo profile">
      <div class="menu-head">
        <strong>${ET.esc(ET.ACCOUNT.name)}</strong>
        <span class="muted small">${ET.esc(ET.ACCOUNT.email)}</span>
        <span class="muted small">${ET.esc(ET.ACCOUNT.program)}</span>
      </div>
      <button role="menuitem" data-action="open-admin">Admin (showcase)</button>
      <button role="menuitem" data-action="open-tags">Key tags and NFC</button>
      <button role="menuitem" data-action="reset">Reset demo</button>
      ${S.state.signedIn ? '<button role="menuitem" data-action="sign-out">Sign out</button>' : ''}
      <p class="fine">Saved on: ${S.storage === 'device' ? 'this device' : 'memory only (storage unavailable)'}</p>
    </div>`;

  // Presenter controls: what the Check In button reads, which substance a detected check-in shows, time skip.
  const admin = () => {
    const p = S.prefs;
    const st = S.state;
    const opt = (action, val, cur, label) =>
      `<button data-action="${action}" data-v="${val}" aria-pressed="${cur === val}" class="${cur === val ? 'on' : ''}">${label}</button>`;
    return `
      <div class="sheet-backdrop" data-action="close-overlay"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="adminTitle">
        <div class="sheet-grip" aria-hidden="true"></div>
        <h2 id="adminTitle">Admin (showcase only)</h2>
        <p class="sub">Presenter controls. Judges never need this screen.</p>
        <h3 class="mini-title">The Check In button reads</h3>
        <div class="seg">${opt('reading', 'clean', p.nextReading, 'Nothing detected')}${opt('reading', 'detected', p.nextReading, 'Substance detected')}</div>
        <h3 class="mini-title">Substance for a detected check-in</h3>
        <div class="choices">${ET.SUBSTANCES.map((x) => opt('substance', x.key, p.detectedSubstance, ET.esc(x.name))).join('')}</div>
        <p class="fine">The substance-detected key tag uses this too.</p>
        <h3 class="mini-title">Time skip</h3>
        <p class="small">${
          st.sim
            ? `<strong>On</strong> · simulated day ${S.simDay()}, ${ET.fmtDate(st.demoDate)}. Each new check-in moves to the next day.`
            : '<strong>Off</strong> · one check-in per day, like real use.'
        }</p>
        <div class="admin-actions">
          <button class="btn ${st.sim ? 'primary' : 'ghost'} small" data-action="sim-toggle" aria-pressed="${!!st.sim}">${st.sim ? 'Turn time skip off' : 'Turn time skip on'}</button>
          <button class="btn ghost small" data-action="skip-day">Skip a day (missed check-in)</button>
          <button class="btn ghost small" data-action="fresh-week">Start a fresh week</button>
        </div>
        <label class="toggle-row"><input type="checkbox" data-action="quick-toggle" ${p.quickScans ? 'checked' : ''}> Quick scans: 2 seconds instead of 10</label>
        <div class="sheet-actions">
          <button class="btn ghost" data-action="open-tags">Key tags and NFC</button>
          <button class="btn ghost" data-action="reset">Reset demo</button>
          <button class="btn primary" data-action="close-overlay">Done</button>
        </div>
      </div>`;
  };

  /* ---------- check-in ---------- */
  // mode: 'clean' or 'detected' from a key tag; none = the admin setting for the button.
  ET.startScan = (mode) => {
    if (!S.state.signedIn) {
      ET.ui.pendingTag = mode || 'button';
      render();
      return;
    }
    if (scanning || ET.scan.running) return; // block double starts
    // Once today has a check-in, the next scan belongs to the next day: always for a key tag,
    // and for the on-screen button only while time skip is on.
    if (S.state.sim || mode) {
      const t = S.rec(S.state.demoDate);
      if (t && t.scanCompleted) {
        if (!S.state.sim) S.setSim(true);
        S.advanceDay();
      }
    }
    ET.ui.scanMode = mode || null;
    closeOverlay();
    if (route() !== 'home') history.replaceState(null, '', location.pathname + location.search + '#home');
    scanning = true;
    document.body.classList.add('is-scanning');
    render(); // updates the tabs, then leaves the screen to the check-in panel
    main().innerHTML = V.scanning();
    const bar = document.getElementById('scanBar');
    bar.style.transitionDuration = `${ET.scan.duration()}ms`;
    requestAnimationFrame(() => requestAnimationFrame(() => (bar.style.width = '100%')));
    ET.scan.start(
      (i, msg) => {
        const st = document.getElementById('scanStatus');
        if (st) st.textContent = msg;
        document.querySelectorAll('.scan-steps li').forEach((li) => {
          const n = Number(li.dataset.step);
          li.classList.toggle('done', n < i);
          li.classList.toggle('now', n === i);
        });
      },
      () => {
        scanning = false;
        document.body.classList.remove('is-scanning');
        const res = S.commitScan(ET.ui.scanMode);
        ET.ui.lastScan = res;
        ET.ui.resultDate = S.state.demoDate;
        ET.go('result');
        main().focus();
      }
    );
  };
  const cancelScan = () => {
    ET.scan.cancel();
    scanning = false;
    document.body.classList.remove('is-scanning');
    render();
    ET.toast('Check-in cancelled. Nothing was saved.');
  };

  ET.resetDemo = () => {
    ET.scan.cancel();
    scanning = false;
    document.body.classList.remove('is-scanning');
    S.reset();
    ET.ui = { resultDate: null, lastScan: null, moodRange: 7, pendingTag: null };
    closeOverlay();
    if (location.hash !== '#home') history.replaceState(null, '', location.pathname + location.search + '#home');
    render();
    ET.toast('Demo reset: six fictional days, ready for the next judge.');
  };

  ET.runTagAction = (action) => {
    if (action === 'reset') ET.resetDemo();
    if (action === 'clean' || action === 'detected') ET.startScan(action);
  };

  const signIn = () => {
    const res = S.signIn();
    const pending = ET.ui.pendingTag;
    ET.ui.pendingTag = null;
    if (location.hash !== '#home') history.replaceState(null, '', location.pathname + location.search + '#home');
    render();
    if (res.unlocked.length) ET.toast(`Signed in. Milestone unlocked: <strong>${ET.esc(res.unlocked.map((m) => m.name).join(', '))}</strong>`, 4200);
    if (pending) setTimeout(() => ET.startScan(pending === 'button' ? undefined : pending), 350);
  };

  /* ---------- events ---------- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-action]');
    if (!el) return;
    const a = el.dataset.action;
    switch (a) {
      case 'start-scan':
        ET.startScan();
        break;
      case 'cancel-scan':
        cancelScan();
        break;
      case 'pick-result':
        ET.ui.resultDate = el.dataset.date;
        if (ET.ui.resultDate !== S.state.demoDate) ET.ui.lastScan = null;
        closeOverlay();
        ET.go('result');
        break;
      case 'open-survey':
        if (!S.state.signedIn || scanning) return;
        ET.renderOverlay('survey');
        break;
      case 'close-survey':
      case 'close-overlay':
        closeOverlay();
        break;
      case 'open-log':
        ET.renderOverlay('log', el.dataset.date);
        break;
      case 'download-log': {
        const r = S.rec(el.dataset.date);
        if (r) ET.download(`easetrack-demo-${r.date}.csv`, S.toCSV([r]));
        break;
      }
      case 'download-all':
        ET.download(`easetrack-demo-all.csv`, S.toCSV(S.sorted(false)));
        break;
      case 'mood-range':
        ET.ui.moodRange = Number(el.dataset.n);
        render();
        break;
      case 'profile':
        if (overlay && overlay.name === 'menu') closeOverlay();
        else ET.renderOverlay('menu');
        break;
      case 'open-admin':
        ET.renderOverlay('admin');
        break;
      case 'reading':
        S.prefs.nextReading = el.dataset.v;
        S.savePrefs();
        ET.renderOverlay('admin');
        break;
      case 'substance':
        S.prefs.detectedSubstance = el.dataset.v;
        S.savePrefs();
        ET.renderOverlay('admin');
        break;
      case 'quick-toggle':
        S.prefs.quickScans = el.checked;
        S.savePrefs();
        break;
      case 'sim-toggle':
        S.setSim(!S.state.sim);
        ET.renderOverlay('admin');
        render();
        break;
      case 'skip-day': {
        if (!S.state.sim) S.setSim(true);
        const missed = S.state.demoDate;
        S.advanceDay();
        ET.renderOverlay('admin');
        render();
        ET.toast(`Skipped ${ET.esc(ET.fmtDate(missed))}. Now ${ET.esc(ET.fmtDate(S.state.demoDate))}.`);
        break;
      }
      case 'next-day':
        // Time skip: move to the next simulated day; everything logged so far stays.
        if (!S.state.sim) S.setSim(true);
        S.advanceDay();
        ET.ui.lastScan = null;
        ET.go('home');
        ET.toast(`Now ${ET.esc(ET.fmtDate(S.state.demoDate))}. Tap Check In or scan a tag.`);
        break;
      case 'sim-on':
        S.setSim(true);
        render();
        ET.toast('Time skip on: each new check-in logs the next day. Turn it off in Admin.', 4200);
        break;
      case 'fresh-week':
        ET.scan.cancel();
        S.freshWeek();
        ET.ui = { resultDate: null, lastScan: null, moodRange: 7, pendingTag: null };
        closeOverlay();
        if (location.hash !== '#home') history.replaceState(null, '', location.pathname + location.search + '#home');
        render();
        ET.toast('Fresh week: empty history, time skip on. Each check-in is a new day.', 4200);
        break;
      case 'open-tags':
        ET.renderOverlay('tags');
        break;
      case 'pair':
        ET.tags.pairing = ET.tags.pairing === el.dataset.to ? null : el.dataset.to;
        ET.renderOverlay('tags');
        break;
      case 'clear-tags':
        S.tags = {};
        S.saveTags();
        ET.renderOverlay('tags');
        break;
      case 'nfc-listen':
        ET.tags.startNfc();
        break;
      case 'copy':
        if (navigator.clipboard) navigator.clipboard.writeText(el.dataset.text).then(() => ET.toast('Link copied'));
        break;
      case 'reset':
        ET.resetDemo();
        break;
      case 'sign-out':
        S.signOut();
        closeOverlay();
        render();
        break;
      default:
        break;
    }
  });

  document.addEventListener('submit', (e) => {
    if (e.target.id === 'loginForm') {
      e.preventDefault();
      signIn();
    }
    if (e.target.id === 'surveyForm') {
      e.preventDefault();
      const { lowMood, lowInterest, activity } = ET.readSurveyForm(e.target);
      if (lowMood === null && lowInterest === null && activity === null) return;
      const res = S.saveSurvey(lowMood, lowInterest, activity);
      closeOverlay();
      let msg = res.firstSave ? '<strong>+5 points</strong> for your Daily Survey' : 'Survey updated. Points unchanged.';
      if (res.activityPts) msg += ' · <strong>+5</strong> for doing something you enjoy';
      if (res.unlocked.length) msg += ` · Unlocked: ${ET.esc(res.unlocked.map((m) => m.name).join(', '))}`;
      ET.go('mood');
      ET.toast(msg, 4200);
    }
  });

  document.addEventListener('change', (e) => {
    const form = e.target.closest && e.target.closest('#surveyForm');
    if (form) ET.syncSurveySave(form);
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && overlay) closeOverlay();
  });

  window.addEventListener('hashchange', () => {
    // Leaving the check-in panel (for example to Resources) cancels it; nothing is saved.
    if (scanning) {
      ET.scan.cancel();
      scanning = false;
      document.body.classList.remove('is-scanning');
      ET.toast('Check-in cancelled. Nothing was saved.');
    }
    if (route() !== 'result') ET.ui.lastScan = null;
    render();
    window.scrollTo(0, 0);
  });

  /* ---------- start ---------- */
  S.load();
  const tick = () => (document.getElementById('clock').textContent = ET.clock());
  tick();
  setInterval(tick, 20000);
  const urlTag = ET.tags.readUrl();
  render();
  if (S.recovered) ET.toast('Saved demo data was unreadable, so the demo was restored.');
  if (urlTag === 'reset') ET.resetDemo();
  if (urlTag === 'clean' || urlTag === 'detected') {
    if (S.state.signedIn) setTimeout(() => ET.startScan(urlTag), 400);
    else {
      ET.ui.pendingTag = urlTag;
      render();
    }
  }
})(window.ET);
