/* ============================================================================
 * Osito Drone Studio — Online Booking (Acuity Scheduling + Stripe)
 * Four sessions (Drone Academy, Zero to Hero, Birthday Party, Private Group), each opening its Acuity booking page in a clean
 * panel sized to Acuity's layout. Acuity handles live availability, the
 * 12-pilot cap, the required safety waiver, payment, confirmations,
 * reminders, and reschedule/cancel links. No custom backend.
 * ============================================================================ */
(function() {
  'use strict';

  // Acuity scheduling page (Acuity > Scheduling Page > Link).
  var ACUITY_URL = 'https://ositodrone-studio.as.me/';

  // The four sessions offered in Acuity (category "Drone Training").
  var SESSIONS = {
    group_dropin:  { label: 'Drone Academy',  sub: '$54 per pilot · 2 hours · Wednesdays Jan 6, 13, 20 & 27 · 3:30–5:30 PM', typeId: '101829257' },
    single:        { label: 'Zero to Hero',   sub: '$45 · 1-hour one-on-one · Wednesdays Jan 6, 13, 20 & 27 · 9 AM–12 PM', typeId: '101828387' },
    birthday:      { label: 'Birthday Party', sub: '$540 · 2 hours · Up to 12 kids · Wednesdays Jan 6, 13, 20 & 27 · 6–8 PM', typeId: '101847290' },
    private_group: { label: 'Private Group',  sub: '$720 · 2 hours · Up to 12 pilots · Wednesdays Jan 6, 13, 20 & 27 · 6–8 PM', typeId: '101829180' },
    all:           { label: 'All Open Times', sub: 'January pilot · Wednesdays Jan 6, 13, 20 & 27', typeId: '' }
  };

  // Older button names still used on other pages map onto the three sessions.
  var ALIASES = {
    dropin: 'group_dropin', cohort_student: 'group_dropin', flight_club: 'group_dropin',
    lab4: 'private_group', school6: 'private_group', party: 'birthday', evening_event: 'private_group',
    open_fly: 'all'
  };

  var CONTACT_EMAIL = 'info@ositodrone.com';
  var CONTACT_PHONE = '(650) 398-9304';
  var CONTACT_TEL = 'tel:+16503989304';

  function resolve(key) {
    var k = SESSIONS[key] ? key : (ALIASES[key] || 'all');
    return SESSIONS[k];
  }

  function isConfigured() {
    return /^https:\/\/([a-z0-9-]+\.as\.me|app\.acuityscheduling\.com\/schedule\.php\?owner=\d+)/i.test(ACUITY_URL);
  }

  function bookingUrl(key) {
    var s = resolve(key);
    if (!s.typeId) return ACUITY_URL;
    return ACUITY_URL + (ACUITY_URL.indexOf('?') >= 0 ? '&' : '?') + 'appointmentType=' + encodeURIComponent(s.typeId);
  }

  var panel = null;
  var lastFocus = null;

  function buildPanel() {
    if (panel) return panel;
    var style = document.createElement('style');
    style.textContent =
      '#ositoBookingPanel{display:none;position:fixed;inset:0;z-index:999998;background:rgba(14,15,22,0.78);align-items:center;justify-content:center;padding:28px 16px;}' +
      '#ositoBookingPanel .obp-card{width:100%;max-width:720px;height:100%;max-height:900px;background:#FFFFFF;display:flex;flex-direction:column;box-shadow:0 24px 60px rgba(0,0,0,0.45);}' +
      '#ositoBookingPanel .obp-head{display:flex;align-items:center;justify-content:space-between;gap:12px;padding:12px 16px 11px 18px;border-bottom:1px solid #E2E2E2;border-top:4px solid #232A68;}' +
      '#ositoBookingPanel .obp-title{font-family:"Fjalla One",sans-serif;font-size:18px;letter-spacing:0.03em;text-transform:uppercase;color:#161616;line-height:1.1;}' +
      '#ositoBookingPanel .obp-sub{font-family:Roboto,sans-serif;font-size:12px;color:#5E5E5E;margin-top:2px;}' +
      '#ositoBookingPanel .obp-actions{display:flex;align-items:center;gap:14px;flex-shrink:0;}' +
      '#ositoBookingPanel .obp-newtab{font-family:Roboto,sans-serif;font-size:12px;color:#232A68;text-decoration:underline;}' +
      '#ositoBookingPanel .obp-phone{font-family:Roboto,sans-serif;font-size:12.5px;font-weight:700;color:#232A68;text-decoration:none;white-space:nowrap;}' +
      '#ositoBookingPanel .obp-close{background:#FFFFFF;border:1px solid #161616;color:#161616;font-family:"Fjalla One",sans-serif;font-size:13px;letter-spacing:0.05em;padding:6px 12px;cursor:pointer;}' +
      '#ositoBookingPanel .obp-close:hover{background:#161616;color:#FFFFFF;}' +
      '#ositoBookingPanel .obp-body{flex:1;position:relative;background:#FFFFFF;}' +
      '#ositoBookingPanel iframe{display:block;width:100%;height:100%;border:0;background:#FFFFFF;}' +
      '#ositoBookingPanel .obp-loading{position:absolute;inset:0;display:flex;align-items:center;justify-content:center;font-family:Roboto,sans-serif;font-size:13px;color:#5E5E5E;pointer-events:none;}' +
      '@media (max-width:720px){#ositoBookingPanel{padding:0;}#ositoBookingPanel .obp-card{max-height:none;}#ositoBookingPanel .obp-newtab{display:none;}}';
    document.head.appendChild(style);

    panel = document.createElement('div');
    panel.id = 'ositoBookingPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'ositoBookingTitle');
    panel.innerHTML =
      '<div class="obp-card">' +
        '<div class="obp-head">' +
          '<div><div id="ositoBookingTitle" class="obp-title"></div><div id="ositoBookingSub" class="obp-sub"></div></div>' +
          '<div class="obp-actions">' +
            '<a id="ositoBookingNewTab" class="obp-newtab" href="#" target="_blank" rel="noopener">Open in new tab</a>' +
            '<a class="obp-phone" href="' + CONTACT_TEL + '">' + CONTACT_PHONE + '</a>' +
            '<button type="button" id="ositoBookingClose" class="obp-close" aria-label="Close booking">CLOSE</button>' +
          '</div>' +
        '</div>' +
        '<div id="ositoBookingBody" class="obp-body"></div>' +
      '</div>';
    document.body.appendChild(panel);
    panel.addEventListener('click', function(ev) { if (ev.target === panel) closePanel(); });
    document.getElementById('ositoBookingClose').onclick = closePanel;
    document.addEventListener('keydown', function(ev) {
      if (ev.key === 'Escape' && panel.style.display === 'flex') closePanel();
    });
    return panel;
  }

  function closePanel() {
    if (!panel) return;
    panel.style.display = 'none';
    document.getElementById('ositoBookingBody').innerHTML = '';
    document.documentElement.style.overflow = '';
    if (lastFocus && typeof lastFocus.focus === 'function') {
      try { lastFocus.focus(); } catch (e) {}
    }
  }

  function openBooking(key) {
    var s = resolve(key);
    lastFocus = document.activeElement;
    buildPanel();
    document.getElementById('ositoBookingTitle').textContent = s.label;
    document.getElementById('ositoBookingSub').textContent = s.sub;
    var body = document.getElementById('ositoBookingBody');
    var newTab = document.getElementById('ositoBookingNewTab');

    if (!isConfigured()) {
      newTab.style.visibility = 'hidden';
      var mail = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Booking request: ' + s.label) +
        '&body=' + encodeURIComponent('Hi Osito team,\n\nI would like to book: ' + s.label + '\nPreferred date/time:\nNumber of pilots:\n\nThanks!');
      body.innerHTML =
        '<div style="max-width:460px;margin:60px auto;padding:0 20px;text-align:center;font-family:Roboto,sans-serif;color:#161616;">' +
          '<p style="font-size:14px;line-height:1.5;margin:0 0 16px;">Online booking is being set up. Email us your preferred time and we will hold a spot.</p>' +
          '<a href="' + mail + '" style="display:inline-block;background:#232A68;color:#FFFFFF;font-family:\'Fjalla One\',sans-serif;font-size:14px;letter-spacing:0.05em;text-transform:uppercase;padding:11px 22px;text-decoration:none;">Email ' + CONTACT_EMAIL + '</a>' +
        '</div>';
    } else {
      var url = bookingUrl(key);
      newTab.href = url;
      newTab.style.visibility = 'visible';
      body.innerHTML = '<div class="obp-loading">Loading open times&hellip;</div>';
      var frame = document.createElement('iframe');
      frame.src = url;
      frame.title = 'Book ' + s.label;
      frame.setAttribute('allow', 'payment');
      frame.addEventListener('load', function() {
        var l = body.querySelector('.obp-loading');
        if (l) l.parentNode.removeChild(l);
      });
      body.appendChild(frame);
    }
    document.documentElement.style.overflow = 'hidden';
    panel.style.display = 'flex';
    try { document.getElementById('ositoBookingClose').focus(); } catch (e) {}
  }

  window.ositoBook = openBooking;
  window.OSITO_BOOKING = {
    isConfigured: isConfigured,
    open: openBooking,
    close: closePanel,
    url: bookingUrl,
    sessions: SESSIONS
  };
})();
