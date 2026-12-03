/* Resources: crisis lines first, then treatment and Arizona guidance. Reachable from every screen. */
(function (ET) {
  const V = ET.screens;

  const ext = (href, label) => `<a class="btn ghost small" href="${href}" target="_blank" rel="noopener">${label}</a>`;
  const tel = (num, label) => `<a class="btn primary small" href="tel:${num}">${label}</a>`;

  V.resources = () => `
    <h1 class="page-title">Resources</h1>
    <section class="card crisis">
      <h2>Need help now?</h2>
      <p>If you might hurt yourself or someone else, or you are in crisis, reach out right away.</p>
      <div class="res-row">
        <div><strong>988 Suicide &amp; Crisis Lifeline</strong><span class="muted">Call or text 988, any time. Arizona callers reach Arizona-based staff.</span></div>
        <div class="res-actions">${tel('988', 'Call 988')}<a class="btn ghost small" href="sms:988">Text 988</a></div>
      </div>
      <div class="res-row">
        <div><strong>Arizona Statewide Crisis Line</strong><span class="muted">1-844-534-4673 (HOPE), or text 4HOPE to 44673. Free, any insurance.</span></div>
        <div class="res-actions">${tel('18445344673', 'Call')}<a class="btn ghost small" href="sms:44673?&body=4HOPE">Text</a></div>
      </div>
      <p class="fine">In an emergency, call 911.</p>
    </section>
    <section class="res-list">
      <article class="card res">
        <h2>SAMHSA FindTreatment.gov</h2>
        <p>Search licensed treatment for substance use and mental health near you, filtered by payment and service type.</p>
        ${ext('https://findtreatment.gov/', 'Open FindTreatment.gov')}
      </article>
      <article class="card res">
        <h2>SAMHSA National Helpline</h2>
        <p>Free, confidential treatment referral and information, 24/7, in English and Spanish.</p>
        ${tel('18006624357', 'Call 1-800-662-4357')}
      </article>
      <article class="card res">
        <h2>AHCCCS: how to get behavioral health care</h2>
        <p>Arizona Medicaid's guide for members on starting behavioral health and substance use services.</p>
        ${ext('https://www.azahcccs.gov/AHCCCS/Downloads/HowToAccessBehavioralHealth.pdf', 'Open the AHCCCS guide')}
      </article>
      <article class="card res">
        <h2>Peer recovery support in Arizona</h2>
        <p>AHCCCS members can ask their health plan for a Peer and Recovery Support Specialist: someone with lived experience of recovery.</p>
        ${ext('https://azahcccs.gov/AHCCCS/HealthcareAdvocacy/OIFA/peersupport.html', 'Learn about peer support')}
      </article>
    </section>
    <p class="fine center">Links open public websites and need an internet connection. EaseTrack does not share your data with them.</p>`;
})(window.ET);
