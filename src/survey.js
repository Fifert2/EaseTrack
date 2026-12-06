/* Daily Survey: low mood and loss of interest (0 to 4), plus one behavioral activation question. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;

  const QUESTIONS = [
    { key: 'lowMood', text: 'How down or low have you felt in the past 24 hours?' },
    { key: 'lowInterest', text: 'How much have you lost interest or pleasure in doing things in the past 24 hours?' },
  ];
  ET.QUESTIONS = QUESTIONS;

  V.survey = () => {
    const r = S.rec(S.state.demoDate);
    const editing = !!(r && r.surveySubmitted);
    const current = (key) => (editing ? (r[key] === null ? 'skip' : String(r[key])) : '');
    const q = (item, n) => `
      <fieldset class="question">
        <legend><span class="q-num">${n}</span>${ET.esc(item.text)}</legend>
        <div class="scale" role="radiogroup">
          ${ET.RATINGS.map(
            (label, v) => `<label class="opt"><input type="radio" name="${item.key}" value="${v}" ${current(item.key) === String(v) ? 'checked' : ''}>
              <span><b>${v}</b><small>${label}</small></span></label>`
          ).join('')}
        </div>
        <label class="opt skip"><input type="radio" name="${item.key}" value="skip" ${current(item.key) === 'skip' ? 'checked' : ''}><span>Skip this question</span></label>
      </fieldset>`;
    return `
      <div class="sheet-backdrop" data-action="close-survey"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="surveyTitle">
        <div class="sheet-grip" aria-hidden="true"></div>
        <h2 id="surveyTitle">Daily Survey</h2>
        <p class="sub">${
          editing
            ? 'You already saved today’s survey. You can edit your answers; points stay the same.'
            : 'Every question is optional. Saving earns <strong>+5 points</strong>, and doing something you enjoy earns <strong>+5 more</strong>.'
        }</p>
        <form id="surveyForm">
          ${QUESTIONS.map((item, i) => q(item, i + 1)).join('')}
          <fieldset class="question">
            <legend><span class="q-num">3</span>Did you do one substance-free thing you enjoyed today?</legend>
            <p class="fine q-hint">A walk, a call with a friend, music, cooking, a meeting: anything that felt good.</p>
            <div class="scale two">
              <label class="opt"><input type="radio" name="activity" value="yes" ${editing && r.activity === true ? 'checked' : ''}><span><b>Yes</b><small>+5 points</small></span></label>
              <label class="opt"><input type="radio" name="activity" value="no" ${editing && r.activity === false ? 'checked' : ''}><span><b>Not today</b><small>That's okay</small></span></label>
            </div>
          </fieldset>
          <p class="fine">For reflection only. This is not a diagnosis.</p>
          <div class="sheet-actions">
            <button type="button" class="btn ghost" data-action="close-survey">Cancel</button>
            <button type="submit" class="btn primary" id="surveySave">${editing ? 'Save changes' : 'Save'}</button>
          </div>
        </form>
      </div>`;
  };

  ET.readSurveyForm = (form) => {
    const val = (key) => {
      const el = form.querySelector(`input[name="${key}"]:checked`);
      if (!el || el.value === 'skip') return null;
      return Number(el.value);
    };
    const act = form.querySelector('input[name="activity"]:checked');
    return { lowMood: val('lowMood'), lowInterest: val('lowInterest'), activity: act ? act.value === 'yes' : null };
  };

  ET.syncSurveySave = (form) => {
    const { lowMood, lowInterest, activity } = ET.readSurveyForm(form);
    const btn = form.querySelector('#surveySave');
    const ok = lowMood !== null || lowInterest !== null || activity !== null;
    btn.disabled = !ok;
    btn.title = ok ? '' : 'Answer at least one question to save';
  };
})(window.ET);
