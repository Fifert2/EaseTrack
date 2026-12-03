/* Key tags. Three ways a physical tag can drive the demo:
   1. NFC tag written with a URL (?tag=checkin or ?tag=reset): tapping a phone opens EaseTrack and acts.
   2. USB RFID reader on the laptop: it types the tag number and Enter like a keyboard.
   3. Web NFC on Android Chrome: the app listens and reads the tag's serial number. */
(function (ET) {
  const S = ET.store;
  const V = ET.screens;
  const T = (ET.tags = { pairing: null, nfcActive: false });

  T.urlFor = (action) => `${location.origin}${location.pathname}?tag=${action}`;

  // 1. URL actions, read once on load
  T.readUrl = () => {
    const params = new URLSearchParams(location.search);
    const tag = params.get('tag');
    if (!tag) return null;
    params.delete('tag');
    const qs = params.toString();
    history.replaceState(null, '', location.pathname + (qs ? `?${qs}` : '') + location.hash);
    return tag === 'checkin' || tag === 'reset' ? tag : null;
  };

  // A scanned code: pair it, or run the action it was paired with.
  T.handleCode = (code) => {
    code = String(code).trim();
    if (!code) return;
    if (T.pairing) {
      S.tags[code] = T.pairing;
      S.saveTags();
      ET.toast(`Tag ${ET.esc(code.slice(-6))} paired to <strong>${T.pairing === 'checkin' ? 'Check In' : 'Reset demo'}</strong>`);
      T.pairing = null;
      ET.renderOverlay('tags');
      return;
    }
    const known = Object.keys(S.tags).length > 0;
    const action = S.tags[code] || (known ? null : 'checkin'); // with nothing paired, any tag checks in
    if (!action) {
      ET.toast('Tag not recognized. Pair it from the profile menu.');
      return;
    }
    ET.runTagAction(action);
  };

  // 2. Keyboard-wedge reader: characters arrive a few milliseconds apart, then Enter.
  let buf = '';
  let lastAt = 0;
  document.addEventListener('keydown', (e) => {
    const now = performance.now();
    if (now - lastAt > 80) buf = '';
    lastAt = now;
    if (e.key === 'Enter') {
      if (buf.length >= 6) {
        const target = e.target;
        if (target && target.tagName === 'INPUT') target.value = target.defaultValue; // undo the typed digits
        e.preventDefault();
        T.handleCode(buf);
      }
      buf = '';
      return;
    }
    if (e.key.length === 1 && /[0-9A-Za-z]/.test(e.key)) buf += e.key;
  });

  // 3. Web NFC (Android Chrome only). Needs a tap to start listening.
  T.nfcSupported = () => 'NDEFReader' in window;
  T.startNfc = async () => {
    if (!T.nfcSupported()) return;
    try {
      const reader = new window.NDEFReader();
      await reader.scan();
      T.nfcActive = true;
      reader.onreading = (ev) => T.handleCode(ev.serialNumber || 'nfc-tag');
      ET.toast('Listening for NFC tags. Hold a tag to the back of the phone.');
      ET.renderOverlay('tags');
    } catch (err) {
      ET.toast(`Phone NFC unavailable: ${ET.esc(err.message || err)}`);
    }
  };

  V.tags = () => {
    const entries = Object.entries(S.tags);
    const row = (action, label) => `
      <div class="pair-row">
        <div><strong>${label}</strong>
          <span class="muted small">${entries.filter(([, a]) => a === action).map(([c]) => `…${ET.esc(c.slice(-6))}`).join(', ') || 'No tag paired'}</span></div>
        <button class="btn ${T.pairing === action ? 'primary' : 'ghost'} small" data-action="pair" data-to="${action}">${T.pairing === action ? 'Scan the tag now…' : 'Pair a tag'}</button>
      </div>`;
    return `
      <div class="sheet-backdrop" data-action="close-overlay"></div>
      <div class="sheet" role="dialog" aria-modal="true" aria-labelledby="tagTitle">
        <div class="sheet-grip" aria-hidden="true"></div>
        <h2 id="tagTitle">Key tags</h2>
        <p class="sub">Use your two key tags as the physical “device”: one starts a check-in, one resets the demo between judges.</p>
        <h3 class="mini-title">USB reader on the laptop</h3>
        ${row('checkin', 'Check In tag')}
        ${row('reset', 'Reset demo tag')}
        <p class="fine">Tap “Pair a tag”, then scan. With nothing paired, any tag starts a check-in.</p>
        <h3 class="mini-title">Phone tap (NFC tags)</h3>
        <p class="small">Write these links onto the tags with a free app such as NFC Tools. Tapping the phone opens EaseTrack and runs the action.</p>
        <div class="url-box"><code>${ET.esc(T.urlFor('checkin'))}</code><button class="btn ghost small" data-action="copy" data-text="${ET.esc(T.urlFor('checkin'))}">Copy</button></div>
        <div class="url-box"><code>${ET.esc(T.urlFor('reset'))}</code><button class="btn ghost small" data-action="copy" data-text="${ET.esc(T.urlFor('reset'))}">Copy</button></div>
        ${
          T.nfcSupported()
            ? `<button class="btn ghost block" data-action="nfc-listen">${T.nfcActive ? 'Listening for NFC tags' : 'Read tags with this phone (Android Chrome)'}</button>`
            : ''
        }
        <div class="sheet-actions">
          ${entries.length ? '<button class="btn ghost" data-action="clear-tags">Forget paired tags</button>' : ''}
          <button class="btn primary" data-action="close-overlay">Done</button>
        </div>
      </div>`;
  };
})(window.ET);
