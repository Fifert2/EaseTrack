/* EaseTrack shared helpers. Classic script (no modules) so index.html also works when opened as a file. */
window.ET = window.ET || {};
(function (ET) {
  const pad = (n) => String(n).padStart(2, '0');

  ET.isoLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  ET.today = () => ET.isoLocal(new Date());
  ET.parseISO = (s) => {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d);
  };
  ET.addDays = (iso, n) => {
    const d = ET.parseISO(iso);
    d.setDate(d.getDate() + n);
    return ET.isoLocal(d);
  };
  ET.fmtDate = (iso, opts) =>
    ET.parseISO(iso).toLocaleDateString('en-US', opts || { weekday: 'short', month: 'short', day: 'numeric' });
  ET.fmtLong = (iso) =>
    ET.parseISO(iso).toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  ET.weekdayShort = (iso) => ET.parseISO(iso).toLocaleDateString('en-US', { weekday: 'short' });
  ET.clock = () => new Date().toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });

  ET.esc = (s) =>
    String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  let toastTimer = null;
  ET.toast = (html, ms) => {
    const root = document.getElementById('toast-root');
    if (!root) return;
    root.innerHTML = `<div class="toast" role="status">${html}</div>`;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (root.innerHTML = ''), ms || 3600);
  };

  ET.download = (filename, text) => {
    const blob = new Blob([text], { type: 'text/csv;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  ET.RATINGS = ['Not at all', 'Slightly', 'Moderately', 'Very', 'Extremely'];
})(window.ET);
