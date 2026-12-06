/* Small hand-drawn SVG charts. No libraries, so the demo runs offline. */
(function (ET) {
  const C = (ET.charts = {});
  const S = () => ET.store;

  // Seven circles for the last seven days: filled when a check-in happened, amber when a substance was detected.
  C.weekStrip = () => {
    const today = S().state.demoDate;
    const days = Array.from({ length: 7 }, (_, i) => ET.addDays(today, i - 6));
    const W = 336;
    const step = W / 7;
    let checked = 0;
    const cells = days
      .map((d, i) => {
        const r = S().rec(d);
        const cx = step * i + step / 2;
        const cy = 28;
        const isToday = d === today;
        let mark = '';
        let cls = 'dot-none';
        if (r && r.scanCompleted) {
          checked += 1;
          const det = S().detected(r).length > 0;
          cls = det ? 'dot-det' : 'dot-ok';
          mark = det
            ? `<text x="${cx}" y="${cy + 5}" class="dot-glyph" text-anchor="middle">!</text>`
            : `<path d="M${cx - 6} ${cy} l4 4 l8 -9" class="dot-check"/>`;
        } else if (S().isActive(r)) {
          cls = 'dot-active';
        }
        const ring = isToday ? `<circle cx="${cx}" cy="${cy}" r="19" class="dot-today"/>` : '';
        return `${ring}<circle cx="${cx}" cy="${cy}" r="14" class="${cls}"/>${mark}
          <text x="${cx}" y="64" text-anchor="middle" class="axis-label${isToday ? ' strong' : ''}">${isToday ? 'Today' : ET.weekdayShort(d)}</text>
          <text x="${cx}" y="78" text-anchor="middle" class="axis-label">${ET.parseISO(d).getDate()}</text>`;
      })
      .join('');
    return `<svg viewBox="0 0 ${W} 84" class="chart" role="img" aria-label="Device check-ins in the last 7 days: ${checked} of 7">${cells}</svg>`;
  };

  // Breath alcohol readings for the 7 days ending on endDate (fictional demo units are real-world BrAC units).
  C.bac = (endDate) => {
    const days = Array.from({ length: 7 }, (_, i) => ET.addDays(endDate, i - 6));
    const W = 320, H = 150, L = 44, R = 12, T = 14, B = 28;
    const max = 0.08;
    const x = (i) => L + (i * (W - L - R)) / 6;
    const y = (v) => T + (1 - Math.min(v, max) / max) * (H - T - B);
    let grid = '';
    [0, 0.04, 0.08].forEach((v) => {
      grid += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/>
        <text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="axis-label">${v.toFixed(2)}</text>`;
    });
    let path = '';
    let pts = '';
    let prev = null;
    days.forEach((d, i) => {
      const r = S().rec(d);
      if (r && r.scan) {
        const px = x(i), py = y(r.scan.brac);
        path += prev === i - 1 && path ? ` L${px} ${py}` : ` M${px} ${py}`;
        prev = i;
        const det = S().detected(r);
        const sel = d === endDate;
        pts += `<circle cx="${px}" cy="${py}" r="${sel ? 6 : 4}" class="${det.length ? 'pt-det' : 'pt-ok'}${sel ? ' pt-sel' : ''}"/>`;
        if (det.length) {
          const label = det.map((s) => (s.key === 'cannabis' ? 'THC' : s.name)).join(', ');
          pts += `<text x="${px}" y="${py - 10}" text-anchor="middle" class="pt-label">${ET.esc(label)}</text>`;
        }
      }
      const lbl = d === S().state.demoDate ? 'Today' : ET.weekdayShort(d);
      grid += `<text x="${x(i)}" y="${H - 8}" text-anchor="middle" class="axis-label${d === endDate ? ' strong' : ''}">${lbl}</text>`;
    });
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Breath alcohol readings for the 7 days ending ${ET.fmtDate(endDate)}">
      ${grid}<path d="${path}" class="line-bac"/>${pts}
      <text x="${L}" y="10" class="axis-title">BrAC (g/210L)</text></svg>`;
  };

  // Two separate lines (low mood, loss of interest) on a fixed 0 to 4 scale. Skipped answers leave gaps.
  C.mood = (n) => {
    const today = S().state.demoDate;
    const days = Array.from({ length: n }, (_, i) => ET.addDays(today, i - (n - 1)));
    const W = 340, H = 220, L = 74, R = 14, T = 12, B = 30;
    const x0 = L + 16; // keeps the first point clear of the axis labels
    const x = (i) => (n === 1 ? (x0 + W - R) / 2 : x0 + (i * (W - x0 - R)) / (n - 1));
    const y = (v) => T + (1 - v / 4) * (H - T - B);
    let out = '';
    [0, 1, 2, 3, 4].forEach((v) => {
      out += `<line x1="${L}" x2="${W - R}" y1="${y(v)}" y2="${y(v)}" class="grid"/>
        <text x="${L - 6}" y="${y(v) + 4}" text-anchor="end" class="axis-label">${v} ${ET.RATINGS[v]}</text>`;
    });
    days.forEach((d, i) => {
      out += `<text x="${x(i)}" y="${H - 9}" text-anchor="middle" class="axis-label${d === today ? ' strong' : ''}">${d === today ? 'Today' : ET.weekdayShort(d)}</text>`;
    });
    const series = (key, cls, shift) => {
      let path = '';
      let dots = '';
      let last = null;
      days.forEach((d, i) => {
        const r = S().rec(d);
        const v = r && r.surveySubmitted ? r[key] : null;
        if (v === null) return;
        const px = x(i) + shift, py = y(v);
        path += last === i - 1 && path ? ` L${px} ${py}` : ` M${px} ${py}`;
        last = i;
        dots += `<circle cx="${px}" cy="${py}" r="4.5" class="${cls}-pt"/>`;
      });
      return `<path d="${path}" class="${cls}-line"/>${dots}`;
    };
    out += series('lowMood', 'mood', -2) + series('lowInterest', 'worry', 2);
    return `<svg viewBox="0 0 ${W} ${H}" class="chart" role="img" aria-label="Self-reported low mood and loss of interest, last ${n} days, 0 to 4 scale">${out}</svg>`;
  };
})(window.ET);
