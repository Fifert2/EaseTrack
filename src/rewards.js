/* Rewards: points, streak and milestones. Points are symbolic inside the demo. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;

  V.rewards = () => {
    const today = S.state.demoDate;
    const ms = S.milestones();
    const recent = S.sorted(true).slice(0, 7);
    const box = (done) =>
      done
        ? '<span class="check on" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg></span>'
        : '<span class="check" aria-hidden="true"></span>';
    return `
      <h1 class="page-title">Rewards</h1>
      <div class="counts big">
        <div><strong>${S.points()}</strong><span>Total points</span></div>
        <div><strong>${S.streak()}</strong><span>Day streak</span></div>
      </div>
      <div class="card earn">
        <h2>How you earn</h2>
        <ul class="earn-list">
          <li><b>+10</b> First device check-in each day</li>
          <li><b>+5</b> Saving the Daily Survey</li>
          <li><b>+5</b> Doing one substance-free thing you enjoy (asked in the survey)</li>
          <li><b>Streak</b> Any day you log in, check in or answer the survey</li>
        </ul>
      </div>
      <h2 class="section-title">Milestones</h2>
      <ul class="milestones">
        ${ms
          .map(
            (m) => `<li class="${m.done ? 'done' : ''}">
              ${box(m.done)}
              <span class="ms-text"><strong>${ET.esc(m.name)}</strong><span class="muted">${ET.esc(m.desc)}</span></span>
              <span class="ms-est">${m.done ? 'Unlocked' : `Est. ${m.est === today ? 'today' : ET.fmtDate(m.est, { month: 'short', day: 'numeric' })}`}</span>
            </li>`
          )
          .join('')}
      </ul>
      <h2 class="section-title">Recent points</h2>
      <ul class="ledger">
        ${recent
          .map((r) => {
            const parts = [];
            if (r.scanCompleted) parts.push('check-in +10');
            if (r.surveySubmitted) parts.push('survey +5');
            if (r.activityAwarded) parts.push('activity +5');
            return `<li><span>${r.date === today ? 'Today' : ET.fmtDate(r.date)}</span><span class="muted">${parts.join(' · ') || 'logged in'}</span><strong>+${S.pointsFor(r)}</strong></li>`;
          })
          .join('')}
      </ul>
      <p class="fine center">Points are symbolic in this demo. A real program could link milestones to incentives its funding allows.</p>`;
  };
})(window.ET);
