/* ============================================================================
 * Osito Drone Studio — Online Booking (Acuity Scheduling + Stripe)
 * Every "Reserve / Book / Join" button opens the matching Acuity booking page
 * inside a full-screen panel. Acuity handles live availability, the 12-pilot
 * cap, deposits/payments (Stripe), waiver agreement, confirmations, .ics
 * invites, reminders, and reschedule/cancel links. No custom backend.
 * ============================================================================ */
(function() {
  'use strict';

  // 1) After creating the Acuity account, paste the scheduling page link here,
  //    e.g. 'https://ositodrone.as.me/'  (Acuity > Scheduling Page > Link).
  var ACUITY_URL = 'https://ositodrone-studio.as.me/';

  // 2) Each website button maps to an Acuity appointment type ID (one-click jump),
  //    or to a category name. Current Acuity types (all 2 hours, "Drone Training"):
  //      101829257  Group Drop-In (Per Pilot)  $54, class, max 12, M–F 3:30–5:30
  //      101829180  Private Group (Up to 12)   $720
  //      101828387  Single (1 Pilot)           $45
  //    Items without their own Acuity type yet open the full Drone Training list.
  var BOOKING_TARGETS = {
    dropin:         { label: 'Group Drop-In (Per Pilot)',   category: 'Drone Training', typeId: '101829257', url: '' },
    cohort_student: { label: '6-Week Cadet Cohort',         category: 'Drone Training', typeId: '101829257', url: '' },
    flight_club:    { label: 'Monthly Flight Club',         category: 'Drone Training', typeId: '101829257', url: '' },
    open_fly:       { label: 'Evening Open Fly',            category: 'Drone Training', typeId: '', url: '' },
    evening_event:  { label: 'Private Team Race Night',     category: 'Drone Training', typeId: '', url: '' },
    party:          { label: 'Weekend Birthday Party',      category: 'Drone Training', typeId: '', url: '' },
    lab4:           { label: 'Private Group (Up to 12 Pilots)', category: 'Drone Training', typeId: '101829180', url: '' },
    school6:        { label: '6-Week School Pod',           category: 'Drone Training', typeId: '', url: '' },
    single:         { label: 'Single (1 Pilot)',            category: 'Drone Training', typeId: '101828387', url: '' },
    all:            { label: 'All Sessions',                category: '',               typeId: '', url: '' }
  };

  var CONTACT_EMAIL = 'info@ositodrone.com';

  function isConfigured() {
    return /^https:\/\/([a-z0-9-]+\.as\.me|app\.acuityscheduling\.com\/schedule\.php\?owner=\d+)/i.test(ACUITY_URL);
  }

  function bookingUrl(key) {
    var t = BOOKING_TARGETS[key] || BOOKING_TARGETS.all;
    if (t.url && /^https:\/\//i.test(t.url)) return t.url;
    var base = ACUITY_URL;
    var join = base.indexOf('?') >= 0 ? '&' : '?';
    if (t.typeId) return base + join + 'appointmentType=' + encodeURIComponent(t.typeId);
    if (t.category) return base + join + 'appointmentType=' + encodeURIComponent('category:' + t.category);
    return base;
  }

  var panel = null;

  function buildPanel() {
    if (panel) return panel;
    panel = document.createElement('div');
    panel.id = 'ositoBookingPanel';
    panel.setAttribute('role', 'dialog');
    panel.setAttribute('aria-modal', 'true');
    panel.setAttribute('aria-labelledby', 'ositoBookingTitle');
    panel.style.cssText = 'display:none; position:fixed; inset:0; z-index:999998; background:rgba(12,14,30,0.82); padding:24px; align-items:center; justify-content:center;';
    panel.innerHTML =
      '<div style="width:100%; max-width:980px; height:100%; max-height:860px; background:#FFFFFF; display:flex; flex-direction:column; border:1px solid #E2E2E2; box-shadow:0 24px 60px rgba(0,0,0,0.5);">' +
        '<div style="display:flex; align-items:center; justify-content:space-between; gap:12px; background:#161616; color:#FFFFFF; padding:12px 16px; border-bottom:3px solid #7077CF;">' +
          '<div>' +
            '<div style="font-family:\'Fjalla One\',sans-serif; font-size:11px; letter-spacing:0.12em; text-transform:uppercase; color:#8E93DA;">Book Online &middot; 2141 Mission St, Suite 201</div>' +
            '<div id="ositoBookingTitle" style="font-family:\'Fjalla One\',sans-serif; font-size:19px; letter-spacing:0.04em; text-transform:uppercase;"></div>' +
          '</div>' +
          '<div style="display:flex; gap:8px; align-items:center;">' +
            '<a id="ositoBookingNewTab" href="#" target="_blank" rel="noopener" style="color:#FFFFFF; font-size:12px; text-decoration:underline;">Open in new tab</a>' +
            '<button type="button" id="ositoBookingClose" aria-label="Close booking" style="background:transparent; border:1px solid rgba(255,255,255,0.5); color:#FFFFFF; font-family:\'Fjalla One\',sans-serif; font-size:13px; padding:6px 12px; cursor:pointer; letter-spacing:0.05em;">CLOSE</button>' +
          '</div>' +
        '</div>' +
        '<div id="ositoBookingBody" style="flex:1; position:relative; background:#F6F6F6; overflow:auto;"></div>' +
        '<div style="padding:8px 16px; font-size:11.5px; color:#5E5E5E; border-top:1px solid #E2E2E2; background:#FFFFFF;">Max 12 pilots per session &middot; 4:1 ratio with 3 trainers &middot; Parent waiver agreement required at booking &middot; Questions: <a href="mailto:' + CONTACT_EMAIL + '" style="color:#232A68; font-weight:700;">' + CONTACT_EMAIL + '</a></div>' +
      '</div>';
    document.body.appendChild(panel);
    panel.addEventListener('click', function(ev) { if (ev.target === panel) closePanel(); });
    document.getElementById('ositoBookingClose').onclick = closePanel;
    document.addEventListener('keydown', function(ev) {
      if (ev.key === 'Escape' && panel.style.display !== 'none') closePanel();
    });
    return panel;
  }

  function closePanel() {
    if (!panel) return;
    panel.style.display = 'none';
    var body = document.getElementById('ositoBookingBody');
    if (body) body.innerHTML = '';
  }

  function openBooking(key) {
    var t = BOOKING_TARGETS[key] || BOOKING_TARGETS.all;
    buildPanel();
    document.getElementById('ositoBookingTitle').textContent = t.label;
    var body = document.getElementById('ositoBookingBody');
    var newTab = document.getElementById('ositoBookingNewTab');

    if (!isConfigured()) {
      newTab.style.display = 'none';
      var mail = 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent('Booking request: ' + t.label) +
        '&body=' + encodeURIComponent('Hi Osito team,\n\nI would like to book: ' + t.label + '\nPreferred date/time:\nNumber of pilots:\nPilot ages:\n\nThanks!');
      body.innerHTML =
        '<div style="max-width:520px; margin:60px auto; padding:0 20px; text-align:center; font-family:Roboto,sans-serif; color:#161616;">' +
          '<div style="font-family:\'Fjalla One\',sans-serif; font-size:24px; text-transform:uppercase; color:#232A68; margin-bottom:8px;">Online booking opens soon</div>' +
          '<p style="font-size:14px; line-height:1.5; margin:0 0 18px;">Our live calendar is being set up for our Jan 5 opening. Email us your preferred date and we will hold a spot for you.</p>' +
          '<a href="' + mail + '" style="display:inline-block; background:#232A68; color:#FFFFFF; font-family:\'Fjalla One\',sans-serif; font-size:14px; letter-spacing:0.05em; text-transform:uppercase; padding:11px 22px; text-decoration:none;">Email ' + CONTACT_EMAIL + '</a>' +
        '</div>';
    } else {
      var url = bookingUrl(key);
      newTab.href = url;
      newTab.style.display = 'inline';
      body.innerHTML = '';
      var frame = document.createElement('iframe');
      frame.src = url;
      frame.title = 'Book ' + t.label + ' online';
      frame.setAttribute('allow', 'payment');
      frame.style.cssText = 'display:block; width:100%; height:100%; min-height:640px; border:0; background:#FFFFFF;';
      body.appendChild(frame);
    }
    panel.style.display = 'flex';
    try { document.getElementById('ositoBookingClose').focus(); } catch (e) {}
  }

  window.ositoBook = openBooking;
  window.OSITO_BOOKING = {
    isConfigured: isConfigured,
    open: openBooking,
    url: bookingUrl,
    targets: BOOKING_TARGETS
  };
})();
