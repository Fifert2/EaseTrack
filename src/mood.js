/* Mood: separate lines for self-reported low mood and loss of interest, plus enjoyable activities. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;

  V.mood = () => {
    const n = ET.ui.moodRange === 3 ? 3 : 7;
    const today = S.state.demoDate;
    const days = Array.from({ length: n }, (_, i) => ET.addDays(today, -i));
    const cell = (r, key) => {
      if (!r || !r.surveySubmitted) return '<span class="muted">No survey</span>';
      return r[key] === null ? '<span class="muted">Skipped</span>' : `${r[key]} <span class="muted">${ET.RATINGS[r[key]]}</span>`;
    };
    const act = (r) => {
      if (!r || !r.surveySubmitted || r.activity === null) return '<span class="muted">\u2013</span>';
      return r.activity ? '<span class="pill ok">Yes</span>' : '<span class="muted">Not today</span>';
    };
    return `
      <h1 class="page-title">Mood</h1>
      <p class="sub">Self-reported low mood and loss of interest · for reflection, not a diagnosis</p>
      <div class="card">
        <div class="card-head">
          <div class="legend">
            <span class="lg"><span class="key-line mood"></span>Low mood</span>
            <span class="lg"><span class="key-line worry"></span>Loss of interest</span>
          </div>
          <div class="seg" role="group" aria-label="Time range">
            <button data-action="mood-range" data-n="3" aria-pressed="${n === 3}" class="${n === 3 ? 'on' : ''}">3 days</button>
            <button data-action="mood-range" data-n="7" aria-pressed="${n === 7}" class="${n === 7 ? 'on' : ''}">7 days</button>
          </div>
        </div>
        <div class="chart-wrap">${ET.charts.mood(n)}</div>
        <p class="fine">0 = Not at all, 4 = Extremely. Lower is better. Skipped answers show as gaps.</p>
      </div>
      <table class="recent-table">
        <caption class="mini-title">Recent values</caption>
        <thead><tr><th scope="col">Day</th><th scope="col">Low mood</th><th scope="col">Loss of interest</th><th scope="col">Enjoyed activity</th></tr></thead>
        <tbody>
          ${days
            .map((d) => {
              const r = S.rec(d);
              return `<tr><th scope="row">${d === today ? 'Today' : ET.fmtDate(d, { weekday: 'short', day: 'numeric' })}</th><td>${cell(r, 'lowMood')}</td><td>${cell(r, 'lowInterest')}</td><td>${act(r)}</td></tr>`;
            })
            .join('')}
        </tbody>
      </table>
      <button class="btn primary block" data-action="open-survey">${S.rec(today) && S.rec(today).surveySubmitted ? 'Edit today’s survey' : 'Take Daily Survey'}</button>`;
  };
})(window.ET);
