/* Login, Home, the check-in panel and the check-in result. */
(function (ET) {
  const S = ET.store;
  const V = (ET.screens = ET.screens || {});
  ET.ui = ET.ui || { resultDate: null, lastScan: null, moodRange: 7, pendingTag: null };

  const deviceIcon = `<svg viewBox="0 0 48 48" aria-hidden="true"><rect x="13" y="6" width="22" height="36" rx="6" fill="none" stroke="currentColor" stroke-width="2.5"/><circle cx="24" cy="33" r="3.5" fill="currentColor"/><path d="M19 14h10M19 19h10" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/></svg>`;
  V.deviceIcon = deviceIcon;

  V.login = () => `
    <section class="login">
      <div class="logo-mark" aria-hidden="true">${ET.logo}</div>
      <h1 class="login-title">EaseTrack</h1>
      <p class="tagline">Recovery check-ins, mood and support in one place.</p>
      ${ET.ui.pendingTag && ET.ui.pendingTag !== 'button' ? '<p class="notice">Key tag read. Sign in and your check-in starts right away.</p>' : ''}
      <form id="loginForm" class="card login-card" autocomplete="off">
        <label class="field">Email
          <input type="email" name="email" value="${ET.esc(ET.ACCOUNT.email)}" spellcheck="false">
        </label>
        <label class="field">Password
          <input type="password" name="password" value="${ET.esc(ET.ACCOUNT.password)}">
        </label>
        <button class="btn primary block" type="submit">Sign in</button>
        <p class="fine">Demo account with a fictional login. Nothing you enter leaves this device.</p>
      </form>
    </section>`;

  V.home = () => {
    const st = S.state;
    const t = S.rec(st.demoDate);
    const done = !!(t && t.scanCompleted);
    const next = ET.fmtDate(ET.addDays(st.demoDate, 1));
    // Time skip on and today logged: the next Check In (button or tag) becomes the next day.
    const rolling = done && !!st.sim;
    return `
      <section class="hello">
        <div>
          <p class="eyebrow">${ET.fmtLong(st.demoDate)}</p>
          <h1>Hi, ${ET.esc(ET.ACCOUNT.name.split(' ')[0])}</h1>
        </div>
        <div class="stat-chips">
          <a class="chip" href="#rewards"><strong>${S.streak()}</strong> day streak</a>
          <a class="chip" href="#rewards"><strong>${S.points()}</strong> pts</a>
          ${st.sim ? `<button class="chip chip-sim" data-action="open-admin">Time skip · day ${S.simDay()}</button>` : ''}
        </div>
      </section>
      <section class="card">
        <div class="card-head"><h2>Log history</h2><a class="link" href="#logs">All logs</a></div>
        ${ET.charts.weekStrip()}
        <p class="legend"><span class="lg"><span class="key key-ok"></span>Checked in</span><span class="lg"><span class="key key-det"></span>Substance detected</span><span class="lg"><span class="key key-none"></span>No check-in</span></p>
      </section>
      <section class="checkin-wrap">
        <button class="checkin-btn${done && !rolling ? ' is-done' : ''}" data-action="start-scan" aria-describedby="checkin-hint">
          <span class="checkin-label">Check In</span>
          ${rolling ? `<span class="checkin-sub">Next: ${ET.esc(next)}</span>` : done ? '<span class="checkin-sub">Done today</span>' : ''}
        </button>
        <p id="checkin-hint" class="hint">${
          rolling
            ? `Time skip is on. Tap Check In or scan a tag to log <strong>${ET.esc(next)}</strong>. Earlier days stay.`
            : done
              ? `Checked in today at ${ET.esc(t.scan.readAt)}. Running it again shows the same result; points stay the same.`
              : 'Bring your phone near your EaseTrack device, then tap Check In. Today’s first check-in earns <strong>+10 points</strong>.'
        }</p>
        ${
          done
            ? `<div class="actions-row center-row"><a class="btn ghost" href="#result">View today’s result</a>${
                rolling
                  ? `<button class="btn primary" data-action="next-day">Go to ${ET.esc(next)} ›</button>`
                  : '<button class="btn ghost" data-action="sim-on">Simulate more days</button>'
              }</div>`
            : ''
        }
      </section>`;
  };

  V.scanning = () => `
    <section class="scan-panel" aria-label="Checking in">
      <div class="scan-pulse" aria-hidden="true"><span class="ring r1"></span><span class="ring r2"></span><span class="scan-device">${deviceIcon}</span></div>
      <p class="scan-status" id="scanStatus" aria-live="assertive">${ET.esc(ET.scan.steps[0][1])}</p>
      <div class="progress" aria-hidden="true"><div class="progress-bar" id="scanBar"></div></div>
      <ol class="scan-steps">${ET.scan.steps.map((s, i) => `<li data-step="${i}">${ET.esc(s[1])}</li>`).join('')}</ol>
      <p class="scan-note">Simulated device read · fictional data${S.state.sim ? ` · simulated ${ET.esc(ET.fmtDate(S.state.demoDate))}` : ''}</p>
      <button class="btn light" data-action="cancel-scan">Cancel</button>
    </section>`;

  const summary = (r) => {
    const det = S.detected(r);
    return det.length ? `${det.map((s) => s.name).join(', ')} detected` : 'No substances detected';
  };
  V.summary = summary;

  V.result = () => {
    const st = S.state;
    const scanned = S.sorted(true).filter((r) => r.scanCompleted);
    if (!scanned.length) return '<p class="empty">No check-ins yet.</p>';
    let sel = ET.ui.resultDate;
    if (!sel || !S.rec(sel) || !S.rec(sel).scanCompleted) sel = scanned[0].date;
    const r = S.rec(sel);
    const det = S.detected(r);
    const isToday = sel === st.demoDate;
    const last = ET.ui.lastScan;
    let head = `<h1 class="page-title">Check-in result</h1>`;
    if (isToday && last) {
      head = `
        <div class="complete">
          <span class="complete-badge" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>
          <div>
            <h1 class="page-title">Check-in complete</h1>
            <p class="points-line">${last.awarded ? '<strong>+10 points</strong> for today’s check-in' : 'Already checked in today · points unchanged'} · ${S.points()} total</p>
          </div>
        </div>
        ${last.unlocked.map((m) => `<p class="unlock">Milestone unlocked: <strong>${ET.esc(m.name)}</strong></p>`).join('')}`;
    }
    return `
      ${head}
      <div class="result-grid">
        <nav class="date-list" aria-label="Recent check-ins">
          <p class="mini-title">Recent</p>
          ${scanned
            .map(
              (x) => `<button class="date-btn${x.date === sel ? ' is-sel' : ''}" data-action="pick-result" data-date="${x.date}" aria-pressed="${x.date === sel}">
                <span class="dot ${S.detected(x).length ? 'dot-det-s' : 'dot-ok-s'}" aria-hidden="true"></span>${x.date === st.demoDate ? 'Today' : ET.fmtDate(x.date, { month: 'short', day: 'numeric' })}</button>`
            )
            .join('')}
        </nav>
        <article class="card reading">
          <p class="eyebrow">${ET.fmtLong(sel)} · ${ET.esc(r.scan.readAt)}</p>
          <h2 class="${det.length ? 'warn-text' : 'ok-text'}">${ET.esc(summary(r))}</h2>
          <p class="tag-line">Simulated device reading · fictional data · device ${ET.esc(ET.ACCOUNT.deviceId)}</p>
          <table class="panel-table">
            <caption class="sr-only">Substance panel</caption>
            <tbody>
              ${ET.SUBSTANCES.map(
                (s) => `<tr><th scope="row">${ET.esc(s.name)}${s.note ? ` <span class="muted">(${s.note})</span>` : ''}</th>
                  <td>${r.scan.panel[s.key] ? '<span class="pill det">Detected</span>' : '<span class="pill ok">Not detected</span>'}</td></tr>`
              ).join('')}
              <tr><th scope="row">Breath alcohol (BrAC)</th><td><span class="num">${r.scan.brac.toFixed(3)}</span> g/210L</td></tr>
            </tbody>
          </table>
          <div class="chart-wrap">${ET.charts.bac(sel)}</div>
          <p class="ack">${
            det.length
              ? 'Result logged. A detected result is information, not a judgment. Support is always one tap away in Resources.'
              : 'Result logged. Thanks for checking in.'
          }</p>
        </article>
      </div>
      <div class="actions-row">
        ${isToday && !(S.rec(st.demoDate) && S.rec(st.demoDate).surveySubmitted) ? '<button class="btn primary" data-action="open-survey">Take Daily Survey</button>' : ''}
        ${isToday && st.sim ? `<button class="btn primary" data-action="next-day">Next day ›</button>` : ''}
        <a class="btn ghost" href="#logs">See it in Logs</a>
        <a class="btn ghost" href="#home">Home</a>
      </div>`;
  };
})(window.ET);
