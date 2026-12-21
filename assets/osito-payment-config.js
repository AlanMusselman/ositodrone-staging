/* ============================================================================
 * Osito Drone LLC — GoDaddy Booking, Pay Links, Waiver & POS Engine (v2.1)
 * Shared across Website 2.0 (2141 Mission St, Suite 201) & Staff Admin Portal
 * ============================================================================ */
(function() {
  var STORAGE_KEY = 'osito_godaddy_pay_links_v2';
  var META_STORAGE_KEY = 'osito_godaddy_booking_meta_v2';
  var PRICING_VERSION = 'sf_10_undercut_v1';
  var ADMIN_KEY_STORAGE = 'osito_leads_admin_key_v1';

  var PACKAGE_ORDER = [
    'dropin',
    'cohort_student',
    'flight_club',
    'evening_event',
    'party',
    'lab4',
    'school6'
  ];

  var DEFAULT_META = {
    calendarPortalUrl: '',
    waiverUrl: '',
    bookingEmail: 'info@ositodrone.com'
  };

  var DEFAULT_PACKAGES = {
    dropin: {
      id: 'dropin',
      name: 'Daily After-School 4-Station Pass (M–F)',
      subtitle: 'Mon–Fri 3:30–5:30 PM • Max 12 Pilots (4:1 Ratio • 3 Trainers)',
      regularPrice: 60,
      salePrice: 54,
      depositPrice: 54,
      depositLabel: 'Pay Full Pass ($54)',
      allowDepositToggle: false,
      allowInvoice: false,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Mon 3:30–5:30 PM (After-School Pass)',
        'Tue 3:30–5:30 PM (After-School Pass)',
        'Wed 3:30–5:30 PM (After-School Pass)',
        'Thu 3:30–5:30 PM (After-School Pass)',
        'Fri 3:30–5:30 PM (After-School Pass)'
      ]
    },
    cohort_student: {
      id: 'cohort_student',
      name: '6-Week After-School Pilot Program (1 Student)',
      subtitle: 'Same Weekday Every Week (3:30–5:30 PM) • $49.50/wk • 4:1 Ratio',
      regularPrice: 330,
      salePrice: 297,
      depositPrice: 149,
      depositLabel: '50% Program Hold Deposit ($149)',
      allowDepositToggle: true,
      allowInvoice: false,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Mondays (6 Weeks) • 3:30–5:30 PM',
        'Tuesdays (6 Weeks) • 3:30–5:30 PM',
        'Wednesdays (6 Weeks) • 3:30–5:30 PM',
        'Thursdays (6 Weeks) • 3:30–5:30 PM',
        'Fridays (6 Weeks) • 3:30–5:30 PM'
      ]
    },
    flight_club: {
      id: 'flight_club',
      name: 'Founding Flight Club Monthly Pass',
      subtitle: 'Monthly Pass ($0 Reg Fee) • M–F After-School Access (4:1 Ratio)',
      regularPrice: 250,
      salePrice: 225,
      depositPrice: 225,
      depositLabel: 'Start Monthly Pass ($225/mo — $0 Reg Fee)',
      allowDepositToggle: false,
      allowInvoice: false,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Flexible M–F 3:30–5:30 PM After-School Access'
      ]
    },
    evening_event: {
      id: 'evening_event',
      name: 'Evening Events (FPV League & Private Team Nights)',
      subtitle: 'Mon–Wed/Sun FPV ($40) • Thu–Fri Private Night ($990 / $495 dep • Up to 12 Pilots)',
      regularPrice: 1100,
      salePrice: 990,
      depositPrice: 495,
      depositLabel: '50% Private Event Deposit ($495)',
      allowDepositToggle: true,
      allowInvoice: true,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Mon 6:00–8:30 PM — Micro-Whoop League ($40/pilot)',
        'Tue 6:00–8:30 PM — Micro-Whoop League ($40/pilot)',
        'Wed 6:00–8:30 PM — Open Fly & Part 107 ($40/pilot)',
        'Thu 6:00–8:30 PM — Private Team Race Night ($990 / $495 dep)',
        'Fri 6:00–8:30 PM — Private Team Race Night ($990 / $495 dep)',
        'Sun 7:00–9:30 PM — Community Open Fly ($40/pilot)'
      ]
    },
    party: {
      id: 'party',
      name: 'Weekend VIP Drone Birthday Party (Sat/Sun)',
      subtitle: 'Exclusive 2-Hr Private Loft • Up to 12 Pilots (4:1 Ratio • 3 Trainers)',
      regularPrice: 600,
      salePrice: 540,
      depositPrice: 270,
      depositLabel: '50% Date-Hold Deposit ($270)',
      allowDepositToggle: true,
      allowInvoice: false,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Saturday 10:00 AM–12:00 PM',
        'Saturday 1:00 PM–3:00 PM',
        'Saturday 4:00 PM–6:00 PM',
        'Sunday 10:00 AM–12:00 PM',
        'Sunday 1:00 PM–3:00 PM',
        'Sunday 4:00 PM–6:00 PM'
      ]
    },
    lab4: {
      id: 'lab4',
      name: '2-Hr 4-Station Drone Flight Lab (Groups)',
      subtitle: 'Up to 12 Pilots • 4:1 Ratio (3 Trainers) • All 4 Stations',
      regularPrice: 800,
      salePrice: 720,
      depositPrice: 360,
      depositLabel: '50% Reservation Deposit ($360)',
      allowDepositToggle: true,
      allowInvoice: true,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Weekday Morning (9:30–11:30 AM)',
        'Weekday Early Afternoon (1:00–3:00 PM)',
        'Weekend Private Lab'
      ]
    },
    school6: {
      id: 'school6',
      name: '6-Week School / Micro-School Pod (Up to 12)',
      subtitle: 'Up to 12 Pilots • 4:1 Ratio (3 Trainers) • $360/wk',
      regularPrice: 2400,
      salePrice: 2160,
      depositPrice: 540,
      depositLabel: '25% Program Hold Deposit ($540)',
      allowDepositToggle: true,
      allowInvoice: true,
      bookingUrl: '',
      fullPayUrl: '',
      depositPayUrl: '',
      slots: [
        'Mon–Fri School Pod (Custom Schedule)',
        'Homeschool Co-op Morning Pod (9:30 AM–12:00 PM)'
      ]
    }
  };

  function cloneDefaults() {
    var out = {};
    for (var k in DEFAULT_PACKAGES) {
      if (Object.prototype.hasOwnProperty.call(DEFAULT_PACKAGES, k)) {
        out[k] = Object.assign({}, DEFAULT_PACKAGES[k], {
          slots: Array.isArray(DEFAULT_PACKAGES[k].slots) ? DEFAULT_PACKAGES[k].slots.slice() : []
        });
      }
    }
    return out;
  }

  function isValidPayUrl(url) {
    var u = String(url || '').trim();
    return /^https:\/\/[a-z0-9.-]+\.[a-z]{2,}(\/|$)/i.test(u);
  }

  function loadMeta() {
    var merged = Object.assign({}, DEFAULT_META);
    try {
      var raw = localStorage.getItem(META_STORAGE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        if (saved && typeof saved === 'object') {
          if (typeof saved.calendarPortalUrl === 'string') merged.calendarPortalUrl = saved.calendarPortalUrl.trim();
          if (typeof saved.waiverUrl === 'string') merged.waiverUrl = saved.waiverUrl.trim();
          if (typeof saved.bookingEmail === 'string' && saved.bookingEmail.trim()) merged.bookingEmail = saved.bookingEmail.trim();
        }
      }
    } catch (e) {}
    return merged;
  }

  function saveMeta(meta, publishCloud) {
    var clean = Object.assign({}, DEFAULT_META, meta || {});
    clean.calendarPortalUrl = String(clean.calendarPortalUrl || '').trim();
    clean.waiverUrl = String(clean.waiverUrl || '').trim();
    clean.bookingEmail = String(clean.bookingEmail || 'info@ositodrone.com').trim() || 'info@ositodrone.com';
    try {
      localStorage.setItem(META_STORAGE_KEY, JSON.stringify(clean));
    } catch (e) {}
    if (publishCloud) {
      savePayConfig(loadPayConfig(), true, clean);
    }
    return clean;
  }

  function loadPayConfig() {
    var merged = cloneDefaults();
    try {
      var raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        var saved = JSON.parse(raw);
        if (saved && typeof saved === 'object') {
          for (var k in merged) {
            if (saved[k] && typeof saved[k] === 'object') {
              if (typeof saved[k].bookingUrl === 'string') merged[k].bookingUrl = saved[k].bookingUrl.trim();
              if (typeof saved[k].fullPayUrl === 'string') merged[k].fullPayUrl = saved[k].fullPayUrl.trim();
              if (typeof saved[k].depositPayUrl === 'string') merged[k].depositPayUrl = saved[k].depositPayUrl.trim();
              if (saved[k].pricingVersion === PRICING_VERSION) {
                if (Number(saved[k].salePrice) > 0) merged[k].salePrice = Number(saved[k].salePrice);
                if (Number(saved[k].depositPrice) > 0) merged[k].depositPrice = Number(saved[k].depositPrice);
              }
            }
          }
        }
      }
    } catch (e) {}
    return merged;
  }

  function savePayConfig(cfg, publishCloud, metaOverride) {
    var activeMeta = metaOverride ? saveMeta(metaOverride, false) : loadMeta();
    var stamped = cloneDefaults();
    for (var k in stamped) {
      if (cfg && cfg[k]) {
        stamped[k] = Object.assign({}, stamped[k], cfg[k], { pricingVersion: PRICING_VERSION });
      } else {
        stamped[k].pricingVersion = PRICING_VERSION;
      }
    }
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(stamped));
    } catch (e) {}
    // publishCloud is handled by publishPayConfig() (returns a Promise with the real result).
    try {
      if (typeof window !== 'undefined' && typeof window.dispatchEvent === 'function' && typeof CustomEvent === 'function') {
        window.dispatchEvent(new CustomEvent('osito:payconfig-updated', { detail: { packages: stamped, meta: activeMeta } }));
      }
    } catch (e) {}
    return stamped;
  }

  // Pay links / calendar / waiver come from the private leads Google Sheet
  // ("Pay Links" + "Settings" tabs), which only the team can edit.
  function syncPayConfigFromCloud(onDone) {
    var leads = (typeof window !== 'undefined') ? window.OSITO_LEADS : null;
    if (!leads || typeof leads.getConfig !== 'function') {
      if (onDone) onDone(loadPayConfig(), loadMeta());
      return;
    }
    leads.getConfig().then(function(data) {
      if (!data || !data.packages) {
        if (onDone) onDone(loadPayConfig(), loadMeta());
        return;
      }
      var merged = loadPayConfig();
      for (var k in merged) {
        var src = data.packages[k];
        if (!src) continue;
        merged[k].bookingUrl = isValidPayUrl(src.bookingUrl) ? String(src.bookingUrl).trim() : '';
        merged[k].fullPayUrl = isValidPayUrl(src.fullPayUrl) ? String(src.fullPayUrl).trim() : '';
        merged[k].depositPayUrl = isValidPayUrl(src.depositPayUrl) ? String(src.depositPayUrl).trim() : '';
        if (Number(src.salePrice) > 0) merged[k].salePrice = Number(src.salePrice);
        if (Number(src.depositPrice) > 0) merged[k].depositPrice = Number(src.depositPrice);
      }
      var mergedMeta = loadMeta();
      if (data.meta) {
        mergedMeta.calendarPortalUrl = isValidPayUrl(data.meta.calendarPortalUrl) ? String(data.meta.calendarPortalUrl).trim() : '';
        mergedMeta.waiverUrl = isValidPayUrl(data.meta.waiverUrl) ? String(data.meta.waiverUrl).trim() : '';
      }
      savePayConfig(merged, false, mergedMeta);
      if (onDone) onDone(merged, mergedMeta);
    });
  }

  // Staff Admin publish: writes pay links to the leads sheet. Resolves { ok, error }.
  function publishPayConfig(cfg, meta) {
    var leads = (typeof window !== 'undefined') ? window.OSITO_LEADS : null;
    if (!leads || !leads.isConfigured()) {
      return Promise.resolve({ ok: false, error: 'not_configured' });
    }
    var key = '';
    try { key = localStorage.getItem(ADMIN_KEY_STORAGE) || ''; } catch (e) {}
    if (!key && typeof window.prompt === 'function') {
      key = String(window.prompt('Enter the admin publish key (Leads sheet > Osito Leads menu > Show admin publish key):') || '').trim();
    }
    if (!key) return Promise.resolve({ ok: false, error: 'bad_admin_key' });
    var slim = {};
    for (var k in cfg) {
      if (!cfg[k]) continue;
      slim[k] = {
        name: cfg[k].name,
        salePrice: cfg[k].salePrice,
        depositPrice: cfg[k].depositPrice,
        bookingUrl: cfg[k].bookingUrl,
        fullPayUrl: cfg[k].fullPayUrl,
        depositPayUrl: cfg[k].depositPayUrl
      };
    }
    return leads.publishConfig(slim, meta || loadMeta(), key).then(function(res) {
      try {
        if (res && res.ok) localStorage.setItem(ADMIN_KEY_STORAGE, key);
        else if (res && res.error === 'bad_admin_key') localStorage.removeItem(ADMIN_KEY_STORAGE);
      } catch (e) {}
      return res;
    });
  }

  function dispatchPaymentIntent(payload) {
    var clean = Object.assign({
      _template: 'table',
      _captcha: 'false'
    }, payload || {});

    try {
      var inqs = JSON.parse(localStorage.getItem('osito_contact_submissions_v1') || '[]');
      if (!Array.isArray(inqs)) inqs = [];
      inqs.unshift({
        id: clean.booking_id || ('PAY-' + Date.now().toString().slice(-4)),
        name: clean.name || 'Website Customer',
        email: clean.email || 'info@ositodrone.com',
        phone: clean.phone || 'N/A',
        message: clean.message || '',
        recipient: 'info@ositodrone.com',
        status: 'New - Payment Intent',
        deliveryState: clean.pay_link_active ? 'Redirected to Online Checkout' : 'Needs Payment Link Sent',
        submittedAt: new Date().toISOString(),
        notes: 'Slot: ' + (clean.preferred_slot || 'Flexible') + ' | Mode: ' + (clean.payment_mode || 'Deposit')
      });
      localStorage.setItem('osito_contact_submissions_v1', JSON.stringify(inqs));
    } catch (e) {}

    var leads = (typeof window !== 'undefined') ? window.OSITO_LEADS : null;
    if (!leads || typeof leads.submit !== 'function') {
      return Promise.resolve({ ok: false, error: 'not_configured' });
    }
    return leads.submit('booking', {
      clientId: clean.booking_id,
      name: clean.name,
      email: clean.email,
      phone: clean.phone,
      package_name: clean.package_name,
      preferred_slot: clean.preferred_slot,
      target_date: clean.target_date,
      pilots: clean.pilots,
      payment_mode: clean.payment_mode,
      checkout_url: clean.checkout_url || '',
      company_website: clean.company_website || ''
    }, { startedAt: clean.started_at });
  }

  function ensureCheckoutModal() {
    var existing = document.getElementById('ositoPaymentCheckoutModal');
    if (existing) return existing;

    var wrap = document.createElement('div');
    wrap.id = 'ositoPaymentCheckoutModal';
    wrap.setAttribute('role', 'dialog');
    wrap.setAttribute('aria-modal', 'true');
    wrap.style.cssText = 'display:none; position:fixed; inset:0; z-index:999998; background:rgba(12,16,44,0.86); padding:20px; overflow-y:auto; align-items:center; justify-content:center;';
    wrap.innerHTML =
      '<div style="max-width:640px; width:100%; margin:auto; background:#FFFFFF; color:#161616; border:3px solid #7077CF; box-shadow:0 20px 50px rgba(0,0,0,0.6); font-family:Roboto,sans-serif;">' +
        '<div style="background:#232A68; color:#FFFFFF; padding:18px 22px; border-bottom:4px solid #10B981; display:flex; justify-content:space-between; align-items:flex-start; gap:12px;">' +
          '<div>' +
            '<span style="display:inline-block; background:#10B981; color:#161616; font-family:\'Fjalla One\',sans-serif; font-size:11px; font-weight:700; padding:3px 9px; letter-spacing:0.06em; text-transform:uppercase;">SECURE ONLINE BOOKING &amp; CHECKOUT • 2141 MISSION ST</span>' +
            '<h3 id="ositoPayModalTitle" style="font-family:\'Fjalla One\',sans-serif; font-size:24px; margin:6px 0 2px; text-transform:uppercase; letter-spacing:0.03em;">RESERVE &amp; PAY ONLINE</h3>' +
            '<div id="ositoPayModalSub" style="font-size:13px; color:#EEF0FA;"></div>' +
          '</div>' +
          '<button type="button" id="ositoPayModalClose" style="background:#161616; color:#FFFFFF; border:1px solid #7077CF; font-family:\'Fjalla One\',sans-serif; font-size:14px; padding:6px 12px; cursor:pointer;">CLOSE &times;</button>' +
        '</div>' +
        '<div style="padding:22px;">' +
          '<div id="ositoLiveCalendarBar" style="display:none; background:#ECFDF5; border:2px solid #059669; padding:12px 14px; margin-bottom:16px; justify-content:space-between; align-items:center; gap:10px; flex-wrap:wrap;">' +
            '<div style="font-size:12.5px; color:#065F46;"><strong>LIVE BOOKING CALENDAR:</strong> Lock your exact Suite 201 time window directly on our live calendar.</div>' +
            '<a id="ositoLiveCalendarLink" href="#" target="_blank" rel="noopener" style="display:inline-block; background:#059669; color:#FFFFFF; border:1px solid #047857; padding:8px 14px; font-family:\'Fjalla One\',sans-serif; font-size:13px; text-decoration:none; text-transform:uppercase; white-space:nowrap;">OPEN LIVE CALENDAR &rarr;</a>' +
          '</div>' +
          '<div id="ositoPayModeLabel" style="font-size:12px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:8px;">1. CHOOSE PAYMENT OPTION</div>' +
          '<div id="ositoPayModeGrid" style="display:grid; grid-template-columns:repeat(auto-fit, minmax(160px, 1fr)); gap:8px; margin-bottom:16px;">' +
            '<button type="button" data-pay-mode="deposit" id="ositoPayModeDeposit" style="padding:10px; border:2px solid #232A68; background:#EEF0FA; color:#232A68; font-family:\'Fjalla One\',sans-serif; font-size:13px; text-transform:uppercase; cursor:pointer; text-align:left;"></button>' +
            '<button type="button" data-pay-mode="full" id="ositoPayModeFull" style="padding:10px; border:2px solid #E2E2E2; background:#F6F6F6; color:#161616; font-family:\'Fjalla One\',sans-serif; font-size:13px; text-transform:uppercase; cursor:pointer; text-align:left;"></button>' +
            '<button type="button" data-pay-mode="invoice" id="ositoPayModeInvoice" style="padding:10px; border:2px solid #E2E2E2; background:#F6F6F6; color:#161616; font-family:\'Fjalla One\',sans-serif; font-size:13px; text-transform:uppercase; cursor:pointer; text-align:left;">SCHOOL PO / INVOICE<div style="font-family:Roboto,sans-serif; font-size:11px; font-weight:400; color:#5E5E5E; text-transform:none; margin-top:2px;">Request Secure Invoice</div></button>' +
          '</div>' +
          '<div id="ositoPayStatusBanner" style="background:#EEF0FA; border-left:4px solid #7077CF; padding:10px 12px; font-size:12.5px; color:#232A68; margin-bottom:14px;"></div>' +
          '<div id="ositoPayErrorBox" style="display:none; background:#FEE2E2; border-left:4px solid #EF4444; color:#991B1B; padding:10px 12px; font-size:12.5px; margin-bottom:12px;"></div>' +
          '<form id="ositoPayCheckoutForm" novalidate onsubmit="return false;">' +
            '<div style="display:grid; grid-template-columns:1.5fr 1fr 0.7fr; gap:10px;">' +
              '<div><label for="ositoPaySlot" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Slot / Time Window *</label><select id="ositoPaySlot" style="width:100%; padding:9px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;"></select></div>' +
              '<div><label for="ositoPayDate" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Preferred Date</label><input id="ositoPayDate" type="date" min="2027-01-05" style="width:100%; padding:8px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;" /></div>' +
              '<div><label for="ositoPayPilots" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Pilots (Max 12)</label><input id="ositoPayPilots" type="number" min="1" max="12" value="12" style="width:100%; padding:9px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;" /></div>' +
            '</div>' +
            '<div style="display:grid; grid-template-columns:1fr 1fr 0.9fr; gap:10px;">' +
              '<div><label for="ositoPayName" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Full Name *</label><input id="ositoPayName" type="text" required placeholder="Parent or Organizer" style="width:100%; padding:9px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;" /></div>' +
              '<div><label for="ositoPayEmail" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Email Address *</label><input id="ositoPayEmail" type="email" required placeholder="you@example.com" style="width:100%; padding:9px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;" /></div>' +
              '<div><label for="ositoPayPhone" style="display:block; font-size:11.5px; font-weight:700; color:#232A68; text-transform:uppercase; margin-bottom:4px;">Phone (Optional)</label><input id="ositoPayPhone" type="tel" placeholder="(415) 555-0199" style="width:100%; padding:9px 10px; border:1px solid #8E93DA; background:#F6F6F6; font-size:13px; margin-bottom:10px;" /></div>' +
            '</div>' +
            '<input id="ositoPayHp" type="text" name="company_website" tabindex="-1" autocomplete="off" aria-hidden="true" style="position:absolute; left:-10000px; width:1px; height:1px; opacity:0;" />' +
            '<div style="font-size:11.5px; color:#5E5E5E; margin:0 0 8px;">Max 12 pilots per session &bull; <strong>4:1 training ratio (3 trainers)</strong> &bull; All drones &amp; gear supplied</div>' +
            '<button type="submit" id="ositoPaySubmitBtn" style="width:100%; padding:13px 18px; background:#059669; color:#FFFFFF; border:2px solid #10B981; font-family:\'Fjalla One\',sans-serif; font-size:16px; letter-spacing:0.05em; text-transform:uppercase; cursor:pointer; margin-top:4px;">PROCEED TO SECURE CHECKOUT</button>' +
          '</form>' +
          '<div id="ositoPaySuccessBox" style="display:none; background:#EEF0FA; border:2px solid #059669; padding:16px; margin-top:14px; text-align:center;"></div>' +
          '<div style="margin-top:12px; font-size:11.5px; color:#5E5E5E; text-align:center;">Apple Pay • Google Pay • Visa • Mastercard • Amex • Encrypted Online Checkout • Alerts sent to info@ositodrone.com</div>' +
        '</div>' +
      '</div>';

    document.body.appendChild(wrap);
    wrap.addEventListener('click', function(ev) {
      if (ev.target === wrap) wrap.style.display = 'none';
    });
    document.getElementById('ositoPayModalClose').onclick = function() {
      wrap.style.display = 'none';
    };
    return wrap;
  }

  var activeModalPkg = null;
  var activeModalMode = 'deposit';
  var modalOpenedAt = 0;

  function escHtml(v) {
    return String(v === undefined || v === null ? '' : v)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }

  function refreshModalModeUI() {
    if (!activeModalPkg) return;
    var depBtn = document.getElementById('ositoPayModeDeposit');
    var fullBtn = document.getElementById('ositoPayModeFull');
    var invBtn = document.getElementById('ositoPayModeInvoice');
    var banner = document.getElementById('ositoPayStatusBanner');
    var submitBtn = document.getElementById('ositoPaySubmitBtn');

    var btns = [
      { el: depBtn, mode: 'deposit' },
      { el: fullBtn, mode: 'full' },
      { el: invBtn, mode: 'invoice' }
    ];
    for (var i = 0; i < btns.length; i++) {
      if (!btns[i].el) continue;
      var active = btns[i].mode === activeModalMode;
      btns[i].el.style.borderColor = active ? '#232A68' : '#E2E2E2';
      btns[i].el.style.background = active ? '#EEF0FA' : '#F6F6F6';
      btns[i].el.style.color = active ? '#232A68' : '#161616';
    }

    var targetUrl = activeModalMode === 'deposit' ? activeModalPkg.depositPayUrl : (activeModalMode === 'full' ? activeModalPkg.fullPayUrl : '');
    var hasLink = isValidPayUrl(targetUrl);
    var amountDue = activeModalMode === 'deposit' ? activeModalPkg.depositPrice : activeModalPkg.salePrice;

    if (activeModalMode === 'invoice') {
      if (banner) banner.innerHTML = '<strong>School PO / Secure Invoice Mode:</strong> We will email a direct Online Payment Link / ACH Invoice for <strong>$' + amountDue.toLocaleString() + '</strong> from <code>info@ositodrone.com</code> within 24 hours.';
      if (submitBtn) submitBtn.textContent = 'REQUEST SECURE INVOICE ($' + amountDue.toLocaleString() + ')';
    } else if (hasLink) {
      if (banner) banner.innerHTML = '<strong>Instant Online Card Checkout Ready:</strong> Clicking below locks your slot request &amp; opens secure online checkout for <strong>$' + amountDue.toLocaleString() + '</strong>.';
      if (submitBtn) submitBtn.textContent = 'PAY $' + amountDue.toLocaleString() + ' VIA SECURE CHECKOUT \u2192';
    } else {
      if (banner) banner.innerHTML = '<strong>Express Reservation &amp; Payment Link Dispatch:</strong> Choose your slot &amp; date below—our team at <code>info@ositodrone.com</code> will confirm your Suite 201 lock &amp; send your secure payment link for <strong>$' + amountDue.toLocaleString() + '</strong>.';
      if (submitBtn) submitBtn.textContent = 'RESERVE SLOT & SEND $' + amountDue.toLocaleString() + ' PAY LINK';
    }
  }

  function openOsitoPaymentModal(pkgId, customOpts) {
    var cfg = loadPayConfig();
    var meta = loadMeta();
    var pkg = Object.assign({}, cfg[pkgId] || cfg.lab4);
    if (customOpts && Number(customOpts.salePrice) > 0) pkg.salePrice = Number(customOpts.salePrice);
    if (customOpts && Number(customOpts.depositPrice) > 0) {
      pkg.depositPrice = Number(customOpts.depositPrice);
      if (pkg.depositPrice >= pkg.salePrice) {
        pkg.allowDepositToggle = false;
      }
    }
    activeModalPkg = pkg;
    activeModalMode = pkg.allowDepositToggle ? 'deposit' : 'full';

    var modal = ensureCheckoutModal();
    document.getElementById('ositoPayModalTitle').textContent = pkg.name;
    document.getElementById('ositoPayModalSub').textContent = pkg.subtitle;

    var calBar = document.getElementById('ositoLiveCalendarBar');
    var calLink = document.getElementById('ositoLiveCalendarLink');
    var liveCalUrl = isValidPayUrl(pkg.bookingUrl) ? pkg.bookingUrl : (isValidPayUrl(meta.calendarPortalUrl) ? meta.calendarPortalUrl : '');
    if (calBar && calLink) {
      if (liveCalUrl) {
        calLink.href = liveCalUrl;
        calBar.style.display = 'flex';
      } else {
        calBar.style.display = 'none';
      }
    }

    var slotSel = document.getElementById('ositoPaySlot');
    if (slotSel) {
      var slots = Array.isArray(pkg.slots) && pkg.slots.length ? pkg.slots : ['Flexible Suite 201 Slot'];
      slotSel.innerHTML = '';
      for (var sIdx = 0; sIdx < slots.length; sIdx++) {
        var opt = document.createElement('option');
        opt.value = slots[sIdx];
        opt.textContent = slots[sIdx];
        slotSel.appendChild(opt);
      }
      if (customOpts && customOpts.slot) {
        slotSel.value = customOpts.slot;
      }
    }

    var modeLbl = document.getElementById('ositoPayModeLabel');
    var modeGrid = document.getElementById('ositoPayModeGrid');
    var depBtn = document.getElementById('ositoPayModeDeposit');
    var fullBtn = document.getElementById('ositoPayModeFull');
    var showModeGrid = Boolean(pkg.allowDepositToggle || pkg.allowInvoice);
    if (modeLbl) modeLbl.style.display = showModeGrid ? 'block' : 'none';
    if (modeGrid) modeGrid.style.display = showModeGrid ? 'grid' : 'none';

    if (depBtn) {
      depBtn.style.display = pkg.allowDepositToggle ? 'block' : 'none';
      depBtn.innerHTML = 'PAY DEPOSIT ($' + pkg.depositPrice.toLocaleString() + ')<div style="font-family:Roboto,sans-serif; font-size:11px; font-weight:400; color:#5E5E5E; text-transform:none; margin-top:2px;">Hold your Suite 201 slot</div>';
      depBtn.onclick = function() { activeModalMode = 'deposit'; refreshModalModeUI(); };
    }
    if (fullBtn) {
      fullBtn.innerHTML = 'PAY FULL ($' + pkg.salePrice.toLocaleString() + ')<div style="font-family:Roboto,sans-serif; font-size:11px; font-weight:400; color:#059669; text-transform:none; margin-top:2px;">All-inclusive rate • $0 hidden fees</div>';
      fullBtn.onclick = function() { activeModalMode = 'full'; refreshModalModeUI(); };
    }
    var invBtn = document.getElementById('ositoPayModeInvoice');
    if (invBtn) {
      invBtn.style.display = pkg.allowInvoice ? 'block' : 'none';
      invBtn.onclick = function() { activeModalMode = 'invoice'; refreshModalModeUI(); };
    }

    var pilotsInput = document.getElementById('ositoPayPilots');
    if (pilotsInput) {
      var rawPilots = (customOpts && customOpts.pilots)
        ? Number(customOpts.pilots)
        : ((pkg.id === 'dropin' || pkg.id === 'cohort_student' || pkg.id === 'flight_club') ? 1 : 12);
      pilotsInput.value = String(Math.min(12, Math.max(1, rawPilots || 12)));
    }

    var errBox = document.getElementById('ositoPayErrorBox');
    var okBox = document.getElementById('ositoPaySuccessBox');
    var formEl = document.getElementById('ositoPayCheckoutForm');
    if (errBox) errBox.style.display = 'none';
    if (okBox) okBox.style.display = 'none';
    if (formEl) formEl.style.display = 'block';

    refreshModalModeUI();

    formEl.onsubmit = function(ev) {
      if (ev && ev.preventDefault) ev.preventDefault();
      var name = (document.getElementById('ositoPayName').value || '').trim();
      var email = (document.getElementById('ositoPayEmail').value || '').trim().toLowerCase();
      var phone = (document.getElementById('ositoPayPhone').value || '').trim();
      var dt = (document.getElementById('ositoPayDate').value || '').trim() || 'Flexible (Jan 5+)';
      var pilotsNum = Math.min(12, Math.max(1, parseInt(document.getElementById('ositoPayPilots').value || '12', 10) || 12));
      var pilots = String(pilotsNum);
      var slotChosen = (document.getElementById('ositoPaySlot') ? document.getElementById('ositoPaySlot').value : '') || 'Flexible';

      if (!name || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
        if (errBox) {
          errBox.textContent = 'Please enter your Name and a valid Email Address to continue.';
          errBox.style.display = 'block';
        }
        return false;
      }
      if (errBox) errBox.style.display = 'none';

      var targetUrl = activeModalMode === 'deposit' ? activeModalPkg.depositPayUrl : (activeModalMode === 'full' ? activeModalPkg.fullPayUrl : '');
      var hasLink = activeModalMode !== 'invoice' && isValidPayUrl(targetUrl);
      var amt = activeModalMode === 'deposit' ? activeModalPkg.depositPrice : activeModalPkg.salePrice;
      var nowD = new Date();
      var bookingId = 'OS-B' + ('0' + (nowD.getMonth() + 1)).slice(-2) + ('0' + nowD.getDate()).slice(-2) + '-' + Math.floor(1000 + Math.random() * 9000);
      var latestMeta = loadMeta();
      var hasWaiver = isValidPayUrl(latestMeta.waiverUrl);
      var submitBtn = document.getElementById('ositoPaySubmitBtn');
      var hpEl = document.getElementById('ositoPayHp');
      var paymentLabel = activeModalMode.toUpperCase() + ' ($' + amt + ')';

      var sendPromise = dispatchPaymentIntent({
        booking_id: bookingId,
        started_at: modalOpenedAt,
        company_website: hpEl ? hpEl.value : '',
        name: name,
        email: email,
        phone: phone,
        package_name: activeModalPkg.name,
        preferred_slot: slotChosen,
        payment_mode: paymentLabel,
        target_date: dt,
        pilots: pilots,
        checkout_url: hasLink ? targetUrl : ''
      });

      var waiverHtml = hasWaiver
        ? '<div style="margin-top:12px;"><a href="' + escHtml(latestMeta.waiverUrl) + '" target="_blank" rel="noopener" style="display:inline-block; background:#232A68; color:#FFFFFF; border:2px solid #7077CF; padding:9px 16px; font-family:\'Fjalla One\',sans-serif; font-size:13.5px; text-decoration:none; text-transform:uppercase;">SIGN DIGITAL MINOR WAIVER NOW &rarr;</a></div>'
        : '<p style="font-size:12px; color:#232A68; margin:10px 0 0;"><strong>Digital Minor Waiver:</strong> Included in your confirmation email from <strong>info@ositodrone.com</strong> (all pilots must have a parent-signed waiver before flight).</p>';

      var summaryLine = 'Slot: <strong>' + escHtml(slotChosen) + '</strong> &bull; Date: <strong>' + escHtml(dt) + '</strong> &bull; Pilots: <strong>' + escHtml(pilots) + '</strong>';

      if (hasLink) {
        // Open checkout immediately (inside the click) so popup blockers allow it; the request logs in the background.
        try { window.open(targetUrl, '_blank', 'noopener'); } catch (e) {}
        if (okBox) {
          okBox.innerHTML =
            '<div style="font-family:\'Fjalla One\',sans-serif; font-size:20px; color:#232A68; margin-bottom:6px;">OPENING SECURE CHECKOUT (' + bookingId + ')</div>' +
            '<p style="font-size:13px; color:#161616; margin:0 0 10px;">' + summaryLine + '</p>' +
            '<a href="' + escHtml(targetUrl) + '" target="_blank" rel="noopener" style="display:inline-block; background:#059669; color:#FFFFFF; border:2px solid #10B981; padding:11px 20px; font-family:\'Fjalla One\',sans-serif; font-size:15px; text-decoration:none; text-transform:uppercase;">COMPLETE $' + amt.toLocaleString() + ' SECURE PAYMENT &rarr;</a>' +
            waiverHtml;
          okBox.style.display = 'block';
        }
        return false;
      }

      // No checkout link yet: wait for the server to confirm the request was saved.
      if (submitBtn) {
        submitBtn.disabled = true;
        submitBtn.textContent = 'SENDING YOUR REQUEST...';
      }
      sendPromise.then(function(res) {
        if (submitBtn) {
          submitBtn.disabled = false;
          submitBtn.textContent = 'PROCEED TO SECURE CHECKOUT';
        }
        if (res && res.ok) {
          if (formEl) formEl.style.display = 'none';
          if (okBox) {
            okBox.innerHTML =
              '<div style="font-family:\'Fjalla One\',sans-serif; font-size:21px; color:#232A68; margin-bottom:6px;">REQUEST RECEIVED (' + escHtml(res.id || bookingId) + ')</div>' +
              '<p style="font-size:14px; color:#059669; font-weight:700; margin:0 0 6px;">Thanks! A confirmation is on its way to ' + escHtml(email) + '. We will confirm your slot and send your secure payment link for $' + amt.toLocaleString() + ' within 24 hours.</p>' +
              '<p style="font-size:12.5px; color:#5E5E5E; margin:0;">' + summaryLine + '</p>' +
              waiverHtml;
            okBox.style.display = 'block';
          }
          return;
        }
        var leads = window.OSITO_LEADS;
        var mailHref = leads ? leads.mailtoHref('Slot request: ' + activeModalPkg.name + ' (' + bookingId + ')', [
          'Name: ' + name, 'Email: ' + email, 'Phone: ' + (phone || '-'), 'Package: ' + activeModalPkg.name,
          'Slot: ' + slotChosen, 'Preferred date: ' + dt, 'Pilots: ' + pilots, 'Payment: ' + paymentLabel, 'Reference: ' + bookingId
        ]) : 'mailto:info@ositodrone.com';
        var msg = leads ? leads.errorMessage(res) : 'Online sending is not available right now. Please email us.';
        if (errBox) {
          errBox.innerHTML = escHtml(msg) +
            ' <a href="' + escHtml(mailHref) + '" style="color:#991B1B; font-weight:700;">Email your request to info@ositodrone.com &rarr;</a>';
          errBox.style.display = 'block';
        }
      });
      return false;
    };

    modalOpenedAt = Date.now();
    var submitBtnReset = document.getElementById('ositoPaySubmitBtn');
    if (submitBtnReset) submitBtnReset.disabled = false;
    modal.style.display = 'flex';
  }

  window.OSITO_PAYMENT_CONFIG = {
    STORAGE_KEY: STORAGE_KEY,
    META_STORAGE_KEY: META_STORAGE_KEY,
    PACKAGE_ORDER: PACKAGE_ORDER,
    DEFAULT_META: DEFAULT_META,
    DEFAULT_PACKAGES: DEFAULT_PACKAGES,
    load: loadPayConfig,
    save: savePayConfig,
    loadMeta: loadMeta,
    saveMeta: saveMeta,
    syncFromCloud: syncPayConfigFromCloud,
    publish: publishPayConfig,
    isValidPayUrl: isValidPayUrl
  };
  window.openOsitoPaymentModal = openOsitoPaymentModal;

  // Auto-sync latest GoDaddy Booking & Pay Links from cloud on page load
  syncPayConfigFromCloud();
})();
