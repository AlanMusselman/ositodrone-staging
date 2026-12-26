/* ============================================================================
 * Osito Drone Studio — Unified Website 2.0 Navigation Script
 * Handles mobile menu toggle and Toolbox dropdown across all subpages.
 * ============================================================================ */
(function() {
  'use strict';

  function initV2Nav() {
    var header = document.getElementById('osito-v2-header');
    if (!header) return;

    var mobBtn = document.getElementById('ositoV2MobBtn');
    var menu = document.getElementById('ositoV2NavMenu');

    if (mobBtn && menu) {
      mobBtn.addEventListener('click', function(ev) {
        if (ev && ev.stopPropagation) ev.stopPropagation();
        var isOpen = menu.classList.toggle('open');
        mobBtn.setAttribute('aria-expanded', isOpen ? 'true' : 'false');
        mobBtn.textContent = isOpen ? 'CLOSE' : 'MENU';
      });
    }

    var dropdowns = header.querySelectorAll('.v2-nav-dropdown');
    for (var i = 0; i < dropdowns.length; i++) {
      (function(dd) {
        var trigger = dd.querySelector('.v2-nav-link');
        if (!trigger) return;
        trigger.addEventListener('click', function(ev) {
          if (window.innerWidth <= 960) {
            ev.preventDefault();
            dd.classList.toggle('open');
          }
        });
      })(dropdowns[i]);
    }

    document.addEventListener('click', function(ev) {
      if (!menu || !header.contains(ev.target)) {
        if (menu && menu.classList.contains('open')) {
          menu.classList.remove('open');
          if (mobBtn) {
            mobBtn.setAttribute('aria-expanded', 'false');
            mobBtn.textContent = 'MENU';
          }
        }
        for (var j = 0; j < dropdowns.length; j++) {
          dropdowns[j].classList.remove('open');
        }
      }
    });

    document.addEventListener('keydown', function(ev) {
      if (ev.key === 'Escape' && menu && menu.classList.contains('open')) {
        menu.classList.remove('open');
        if (mobBtn) {
          mobBtn.setAttribute('aria-expanded', 'false');
          mobBtn.textContent = 'MENU';
        }
      }
    });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', initV2Nav);
  } else {
    initV2Nav();
  }
})();
