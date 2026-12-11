/* ============================================================================
 * Osito Drone Studio — Website Leads Client (v1)
 * Sends inquiries, slot requests, and opening-list signups to the Google Sheet
 * backend (06_Scripts_and_Automation/osito_website_leads_backend/Code.gs).
 *
 *  - Waits for a real "saved" answer from the server before showing success.
 *  - If the network fails, keeps the submission on this device and resends it
 *    automatically on the next visit (or when the connection comes back).
 *  - Always offers a pre-filled email to info@ositodrone.com as a fallback.
 * ============================================================================ */
(function() {
  'use strict';

  // Paste the Apps Script Web App URL (ends in /exec) here after deploying.
  var ENDPOINT = '';

  var CONTACT_EMAIL = 'info@ositodrone.com';
  var OUTBOX_KEY = 'osito_leads_outbox_v1';
  var CONFIG_CACHE_KEY = 'osito_leads_config_cache_v1';
  var TIMEOUT_MS = 15000;
  var loadedAt = Date.now();

  function isConfigured() {
    return /^https:\/\/script\.google\.com\/macros\/s\/[A-Za-z0-9_-]+\/exec$/.test(ENDPOINT);
  }

  function makeRef(kind) {
    var prefix = { inquiry: 'Q', booking: 'B', signup: 'S' }[kind] || 'X';
    var d = new Date();
    var mmdd = ('0' + (d.getMonth() + 1)).slice(-2) + ('0' + d.getDate()).slice(-2);
    var rand = Math.floor(1000 + Math.random() * 9000);
    return 'OS-' + prefix + mmdd + '-' + rand;
  }

  function readOutbox() {
    try {
      var list = JSON.parse(localStorage.getItem(OUTBOX_KEY) || '[]');
      return Array.isArray(list) ? list : [];
    } catch (e) {
      return [];
    }
  }

  function writeOutbox(list) {
    try {
      localStorage.setItem(OUTBOX_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (e) {}
  }

  function postJson(payload) {
    var controller = typeof AbortController === 'function' ? new AbortController() : null;
    var timer = setTimeout(function() {
      if (controller) controller.abort();
    }, TIMEOUT_MS);
    // text/plain avoids a CORS preflight, which Apps Script does not answer.
    return fetch(ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'text/plain;charset=utf-8' },
      body: JSON.stringify(payload),
      redirect: 'follow',
      signal: controller ? controller.signal : undefined
    }).then(function(r) {
      clearTimeout(timer);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return r.json();
    }, function(err) {
      clearTimeout(timer);
      throw err;
    });
  }

  /**
   * submit('inquiry' | 'booking' | 'signup', fields, { startedAt })
   * Resolves (never rejects) with:
   *   { ok: true, id }                       saved in the leads sheet
   *   { ok: false, id, error, queued }       not saved (queued = will retry automatically)
   */
  function submit(kind, fields, opts) {
    var payload = Object.assign({}, fields || {});
    payload.kind = kind;
    payload.clientId = payload.clientId || makeRef(kind);
    payload.page = payload.page || (location.pathname + location.search).slice(0, 200);
    var started = (opts && opts.startedAt) || loadedAt;
    payload.elapsedMs = Math.max(0, Date.now() - started);

    if (!isConfigured()) {
      return Promise.resolve({ ok: false, id: payload.clientId, error: 'not_configured', queued: false });
    }
    if (typeof fetch !== 'function') {
      return Promise.resolve({ ok: false, id: payload.clientId, error: 'unsupported', queued: false });
    }

    return postJson(payload).then(function(res) {
      if (res && res.ok) return { ok: true, id: res.id || payload.clientId };
      return { ok: false, id: payload.clientId, error: (res && res.error) || 'server_error', queued: false };
    }).catch(function() {
      // Network problem: keep it and retry later so the lead is not lost.
      var box = readOutbox();
      payload.queuedAt = Date.now();
      box.unshift(payload);
      writeOutbox(box);
      return { ok: false, id: payload.clientId, error: 'network', queued: true };
    });
  }

  var flushing = false;
  function flushOutbox() {
    if (flushing || !isConfigured() || typeof fetch !== 'function') return;
    var box = readOutbox();
    if (!box.length) return;
    flushing = true;
    var remaining = [];
    var chain = Promise.resolve();
    box.forEach(function(item) {
      chain = chain.then(function() {
        // Drop anything older than 7 days.
        if (item.queuedAt && Date.now() - item.queuedAt > 7 * 864e5) return;
        return postJson(item).then(function(res) {
          if (!res || (!res.ok && res.error === 'server_error')) remaining.push(item);
        }).catch(function() {
          remaining.push(item);
        });
      });
    });
    chain.then(function() {
      writeOutbox(remaining);
      flushing = false;
    });
  }

  function mailtoHref(subject, bodyLines) {
    var body = Array.isArray(bodyLines) ? bodyLines.join('\n') : String(bodyLines || '');
    return 'mailto:' + CONTACT_EMAIL + '?subject=' + encodeURIComponent(subject || 'Website question') +
      '&body=' + encodeURIComponent(body);
  }

  function errorMessage(res) {
    var e = res && res.error;
    if (e === 'invalid_email') return 'That email address does not look right. Please check it and try again.';
    if (e === 'rate_limited') return 'We already received a few messages from this email. Give us a few minutes, or email us directly.';
    if (e === 'missing_name' || e === 'missing_message' || e === 'missing_package') return 'Please fill in every required field.';
    if (res && res.queued) return 'We could not reach our server. Your message is saved on this device and will resend automatically, or you can email us now.';
    return 'Online sending is not available right now. Please email us and we will reply within 24 hours.';
  }

  // Public config (pay links, calendar, waiver) from the leads sheet, cached 10 minutes.
  function getConfig() {
    if (!isConfigured() || typeof fetch !== 'function') return Promise.resolve(null);
    try {
      var cached = JSON.parse(sessionStorage.getItem(CONFIG_CACHE_KEY) || 'null');
      if (cached && cached.at && Date.now() - cached.at < 600000 && cached.data) return Promise.resolve(cached.data);
    } catch (e) {}
    return fetch(ENDPOINT + '?action=config', { redirect: 'follow' })
      .then(function(r) { return r.ok ? r.json() : null; })
      .then(function(data) {
        if (data && data.ok) {
          try { sessionStorage.setItem(CONFIG_CACHE_KEY, JSON.stringify({ at: Date.now(), data: data })); } catch (e) {}
          return data;
        }
        return null;
      })
      .catch(function() { return null; });
  }

  // Staff Admin: publish pay links to the sheet (requires the admin key from the sheet's "Osito Leads" menu).
  function publishConfig(packages, meta, adminKey) {
    if (!isConfigured()) return Promise.resolve({ ok: false, error: 'not_configured' });
    return postJson({ kind: 'config', adminKey: adminKey, packages: packages, meta: meta })
      .then(function(res) {
        try { sessionStorage.removeItem(CONFIG_CACHE_KEY); } catch (e) {}
        return res || { ok: false, error: 'server_error' };
      })
      .catch(function() { return { ok: false, error: 'network' }; });
  }

  window.OSITO_LEADS = {
    CONTACT_EMAIL: CONTACT_EMAIL,
    isConfigured: isConfigured,
    submit: submit,
    flushOutbox: flushOutbox,
    mailtoHref: mailtoHref,
    errorMessage: errorMessage,
    getConfig: getConfig,
    publishConfig: publishConfig
  };

  window.addEventListener('online', flushOutbox);
  setTimeout(flushOutbox, 2500);
})();
