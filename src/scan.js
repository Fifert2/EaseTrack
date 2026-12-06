/* The simulated device read: a timed sequence of status messages, about 10 seconds. */
(function (ET) {
  const STEPS = [
    [0, 'Bring your phone near your EaseTrack device'],
    [1800, 'Demo device ready'],
    [3800, 'Reading sample data'],
    [6400, 'Finalizing import'],
    [8400, 'Logging check-in'],
  ];
  const DURATION = 10000;

  const sc = (ET.scan = { running: false, timers: [], steps: STEPS, speed: 1 });

  // ?speed=0.1 shortens the read for testing; the showcase always runs at full length.
  // The admin panel's quick scans make it 2 seconds for building a simulated week.
  const sp = Number(new URLSearchParams(location.search).get('speed'));
  if (sp > 0 && sp <= 1) sc.speed = sp;
  const factor = () => (sc.speed < 1 ? sc.speed : ET.store.prefs.quickScans ? 0.2 : 1);
  sc.duration = () => DURATION * factor();

  sc.start = (onStep, onDone) => {
    if (sc.running) return false; // blocks double starts
    sc.running = true;
    const f = factor();
    STEPS.forEach(([t, msg], i) => sc.timers.push(setTimeout(() => onStep(i, msg), t * f)));
    sc.timers.push(
      setTimeout(() => {
        sc.running = false;
        sc.timers = [];
        onDone();
      }, sc.duration())
    );
    return true;
  };

  sc.cancel = () => {
    sc.timers.forEach(clearTimeout);
    sc.timers = [];
    sc.running = false;
  };
})(window.ET);
