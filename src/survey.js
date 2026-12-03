/* Daily Survey: two optional questions on a 0 to 4 scale. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;

  const QUESTIONS = [
    { key: 'lowMood', text: 'How down or low have you felt in the past 24 hours?' },
    { key: 'worry', text: 'How anxious or worried have you felt in the past 24 hours?' },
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
            : 'Both questions are optional. Saving earns <strong>+5 points</strong>, plus a <strong>+5 bonus</strong> if your ratings improved since last time.'
        }</p>
        <form id="surveyForm">
          ${QUESTIONS.map((item, i) => q(item, i + 1)).join('')}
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
    return { lowMood: val('lowMood'), worry: val('worry') };
  };

  ET.syncSurveySave = (form) => {
    const { lowMood, worry } = ET.readSurveyForm(form);
    const btn = form.querySelector('#surveySave');
    const ok = lowMood !== null || worry !== null;
    btn.disabled = !ok;
    btn.title = ok ? '' : 'Answer at least one question to save';
  };
})(window.ET);
