/* Logs: dated cards, recent first, with counts and a CSV download per record. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;

  const surveyLine = (r) => {
    if (!r.surveySubmitted) return 'No survey';
    const v = (x) => (x === null ? 'skipped' : `${x} ${ET.RATINGS[x].toLowerCase()}`);
    const a = r.activity === null ? '' : ` · Enjoyed activity: ${r.activity ? 'yes' : 'not today'}`;
    return `Low mood ${v(r.lowMood)} · Loss of interest ${v(r.lowInterest)}${a}`;
  };
  V.surveyLine = surveyLine;

  const icon = (r) => {
    if (!r.scanCompleted) return '<span class="log-icon none" aria-hidden="true">–</span>';
    return S.detected(r).length
      ? '<span class="log-icon det" aria-hidden="true">!</span>'
      : '<span class="log-icon ok" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>';
  };

  const dl = `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 4v11m0 0l-4.5-4.5M12 15l4.5-4.5M5 19h14" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;

  V.logs = () => {
    const records = S.sorted(true);
    return `
      <h1 class="page-title">Logs</h1>
      <div class="counts">
        <div><strong>${S.checkins()}</strong><span>Device check-ins</span></div>
        <div><strong>${S.surveys()}</strong><span>Surveys</span></div>
        <div><strong>${S.detectionDays()}</strong><span>Days with a substance detected</span></div>
      </div>
      <ul class="log-list">
        ${records
          .map(
            (r) => `<li class="log-card">
              <button class="log-main" data-action="open-log" data-date="${r.date}">
                ${icon(r)}
                <span class="log-text">
                  <span class="log-date">${r.date === S.state.demoDate ? 'Today' : ET.fmtDate(r.date)}</span>
                  <span class="log-line">${r.scanCompleted ? `Device: ${ET.esc(V.summary(r))}` : 'No device check-in'}</span>
                  <span class="log-line muted">${surveyLine(r)}</span>
                </span>
                <span class="log-pts">+${S.pointsFor(r)}</span>
              </button>
              <button class="icon-btn" data-action="download-log" data-date="${r.date}" aria-label="Download record for ${ET.fmtDate(r.date)}">${dl}</button>
            </li>`
          )
          .join('')}
      </ul>
      <button class="btn ghost block" data-action="download-all">${dl} Download all records (CSV)</button>
      <p class="fine center">All records are fictional demo data stored only on this device.</p>`;
  };

  V.logDetail = (date) => {
    const r = S.rec(date);
    if (!r) return '';
    return `
      <div class="sheet-backdrop" data-action="close-overlay"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="logTitle">
        <div class="sheet-grip" aria-hidden="true"></div>
        <h2 id="logTitle">${ET.fmtLong(date)}</h2>
        <p class="sub">Fictional demo record · +${S.pointsFor(r)} points that day</p>
        <h3 class="mini-title">Device check-in</h3>
        ${
          r.scanCompleted
            ? `<p><strong class="${S.detected(r).length ? 'warn-text' : 'ok-text'}">${ET.esc(V.summary(r))}</strong> at ${ET.esc(r.scan.readAt)} · BrAC ${r.scan.brac.toFixed(3)} g/210L</p>
               <p class="muted small">${ET.SUBSTANCES.map((s) => `${s.name}: ${r.scan.panel[s.key] ? 'detected' : 'not detected'}`).join(' · ')}</p>`
            : '<p class="muted">No device check-in this day.</p>'
        }
        <h3 class="mini-title">Daily Survey</h3>
        <p>${surveyLine(r)}${r.activityAwarded ? ' · <span class="pill ok">+5 enjoyable activity</span>' : ''}</p>
        <div class="sheet-actions">
          <button class="btn ghost" data-action="download-log" data-date="${date}">Download CSV</button>
          ${r.scanCompleted ? `<button class="btn ghost" data-action="pick-result" data-date="${date}">Open reading</button>` : ''}
          <button class="btn primary" data-action="close-overlay">Done</button>
        </div>
      </div>`;
  };
})(window.ET);
