/* ==========================================================================
   Skovbryn Gårdbutik — Interactive Logic (app.js)
   Mobile drawer, scroll-to-top logo, cut breakdown tabs, FAQ accordion,
   1-click box reservation, dual-tab booking/slagteliste form, Smiley modal,
   and localStorage-backed Demo Admin Panel.
   ========================================================================== */

document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var STORAGE_KEY = 'skovbryn_demo_state_v1';

  var DEFAULT_STATE = {
    slaughterDate: '14. februar',
    slaughterStatus: 'Åben for reservation',
    pickupWindow: '4.–6. marts',
    openingHours: 'alle dage kl. 07–18',
    products: {
      'ottendedel-angus': {
        name: '1/8 Græsfodret Angus',
        weight: 'ca. 20–24 kg',
        price: '145 kr./kg',
        status: 'few'
      },
      'kvart-angus': {
        name: '1/4 Græsfodret Angus',
        weight: 'ca. 40–48 kg',
        price: '138 kr./kg',
        status: 'available'
      },
      'grill-boefpakke': {
        name: 'Grill- & Bøfpakke (10 kg)',
        weight: 'ca. 10 kg',
        price: '1.695 kr.',
        status: 'soldout'
      }
    }
  };

  var STATUS_META = {
    available: { label: 'Kan bestilles', badgeClass: 'badge-green', soldout: false },
    few: { label: 'Få tilbage', badgeClass: 'badge-ochre', soldout: false },
    soldout: { label: 'Udsolgt', badgeClass: 'badge-muted', soldout: true }
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function loadState() {
    try {
      var raw = window.localStorage.getItem(STORAGE_KEY);
      if (!raw) return cloneDefaults();
      var parsed = JSON.parse(raw);
      var merged = cloneDefaults();
      if (parsed.slaughterDate) merged.slaughterDate = parsed.slaughterDate;
      if (parsed.slaughterStatus) merged.slaughterStatus = parsed.slaughterStatus;
      if (parsed.pickupWindow) merged.pickupWindow = parsed.pickupWindow;
      if (parsed.openingHours) merged.openingHours = parsed.openingHours;
      if (parsed.products) {
        Object.keys(merged.products).forEach(function (id) {
          if (parsed.products[id]) {
            if (parsed.products[id].price) merged.products[id].price = parsed.products[id].price;
            if (STATUS_META[parsed.products[id].status]) {
              merged.products[id].status = parsed.products[id].status;
            }
          }
        });
      }
      return merged;
    } catch (err) {
      return cloneDefaults();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage quota/privacy mode errors gracefully
    }
  }

  function clearState() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch (err) {
      // Ignore storage errors gracefully
    }
  }

  var currentState = loadState();

  /* ========================================================================
     1. Mobile Navigation Drawer & Logo Scroll-to-Top
     ======================================================================== */
  var openMenuBtn = document.getElementById('mobile-menu-open');
  var closeMenuBtn = document.getElementById('mobile-menu-close');
  var mobileDrawer = document.getElementById('mobile-drawer');
  var mobileBackdrop = document.getElementById('mobile-drawer-backdrop');

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !openMenuBtn) return;
    mobileDrawer.classList.add('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'false');
    mobileBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      mobileBackdrop.classList.add('is-visible');
    });
    openMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    if (closeMenuBtn) closeMenuBtn.focus();
  }

  function closeMobileDrawer(restoreFocus) {
    if (!mobileDrawer || !mobileBackdrop || !openMenuBtn) return;
    if (!mobileDrawer.classList.contains('is-open')) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileBackdrop.classList.remove('is-visible');
    openMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    window.setTimeout(function () {
      if (!mobileDrawer.classList.contains('is-open')) {
        mobileBackdrop.hidden = true;
      }
    }, 260);
    if (restoreFocus) {
      openMenuBtn.focus();
    }
  }

  if (openMenuBtn) openMenuBtn.addEventListener('click', openMobileDrawer);
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', function () { closeMobileDrawer(true); });
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', function () { closeMobileDrawer(false); });

  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () {
        closeMobileDrawer(false);
      });
    });
  }

  // Smooth scroll-to-top for header, drawer, and footer brand logos
  document.querySelectorAll('a[href="#top"]').forEach(function (logoLink) {
    logoLink.addEventListener('click', function (event) {
      event.preventDefault();
      closeMobileDrawer(false);
      window.scrollTo({ top: 0, behavior: 'smooth' });
      if (window.history && window.history.replaceState) {
        window.history.replaceState(null, '', window.location.pathname + window.location.search);
      }
    });
  });

  /* ========================================================================
     2. "Hvad er der i kassen?" Cut Breakdown Tabs
     ======================================================================== */
  var breakdownTabs = document.querySelectorAll('[data-breakdown-tab]');
  var breakdownPanels = {
    eighth: document.getElementById('breakdown-panel-eighth'),
    quarter: document.getElementById('breakdown-panel-quarter')
  };

  breakdownTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      var targetKey = tab.getAttribute('data-breakdown-tab');
      breakdownTabs.forEach(function (btn) {
        var active = btn === tab;
        btn.classList.toggle('is-active', active);
        btn.setAttribute('aria-selected', active ? 'true' : 'false');
      });
      Object.keys(breakdownPanels).forEach(function (key) {
        if (breakdownPanels[key]) {
          breakdownPanels[key].hidden = key !== targetKey;
        }
      });
    });
  });

  /* ========================================================================
     3. Interactive FAQ Accordion
     ======================================================================== */
  var faqTriggers = document.querySelectorAll('.faq-trigger');
  faqTriggers.forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var isExpanded = trigger.getAttribute('aria-expanded') === 'true';
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;

      trigger.setAttribute('aria-expanded', isExpanded ? 'false' : 'true');
      panel.hidden = isExpanded;
    });
  });

  /* ========================================================================
     4. Dual-Tab Reservation / Slagteliste Form & 1-Click Box Pre-fill
     ======================================================================== */
  var tabReserver = document.getElementById('tab-reserver');
  var tabSlagteliste = document.getElementById('tab-slagteliste');
  var reservationForm = document.getElementById('reservation-form');
  var slagtelisteIntro = document.getElementById('slagteliste-intro');
  var phoneInput = document.getElementById('customer-phone');
  var phoneOptionalTag = document.getElementById('phone-optional-tag');
  var productSelectGroup = document.getElementById('product-select-group');
  var productSelect = document.getElementById('product-select');
  var slagtelistePrefGroup = document.getElementById('slagteliste-pref-group');
  var slagtelistePref = document.getElementById('slagteliste-pref');
  var submitBtn = document.getElementById('reservation-submit');
  var reassuranceText = document.getElementById('form-reassurance');
  var formError = document.getElementById('form-error');
  var formFeedback = document.getElementById('form-feedback');

  function setFormMode(mode) {
    if (!reservationForm) return;
    var isSlagteliste = mode === 'slagteliste';
    reservationForm.setAttribute('data-mode', mode);

    if (tabReserver) {
      tabReserver.classList.toggle('is-active', !isSlagteliste);
      tabReserver.setAttribute('aria-selected', !isSlagteliste ? 'true' : 'false');
    }
    if (tabSlagteliste) {
      tabSlagteliste.classList.toggle('is-active', isSlagteliste);
      tabSlagteliste.setAttribute('aria-selected', isSlagteliste ? 'true' : 'false');
    }

    if (slagtelisteIntro) slagtelisteIntro.hidden = !isSlagteliste;
    if (productSelectGroup) productSelectGroup.hidden = isSlagteliste;
    if (slagtelistePrefGroup) slagtelistePrefGroup.hidden = !isSlagteliste;

    if (phoneInput) {
      phoneInput.required = !isSlagteliste;
    }
    if (phoneOptionalTag) {
      phoneOptionalTag.hidden = !isSlagteliste;
    }

    if (submitBtn) {
      submitBtn.textContent = isSlagteliste ? 'Skriv mig på slagtelisten' : 'Send reservation';
    }
    if (reassuranceText) {
      reassuranceText.textContent = isSlagteliste
        ? 'Du får en venlig mail ca. 14 dage før næste slagtning — helt uforpligtende og uden nyhedsbrev-spam.'
        : 'Ingen betaling nu — vi bekræfter din reservation på mail eller SMS inden for 24 timer.';
    }

    if (formError) formError.hidden = true;
    if (formFeedback) formFeedback.hidden = true;
  }

  if (tabReserver) {
    tabReserver.addEventListener('click', function () {
      setFormMode('reservation');
    });
  }
  if (tabSlagteliste) {
    tabSlagteliste.addEventListener('click', function () {
      setFormMode('slagteliste');
    });
  }

  // Calendar "Skriv på slagtelisten" button
  document.querySelectorAll('[data-open-slagteliste]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFormMode('slagteliste');
      var reserverSection = document.getElementById('reserver');
      if (reserverSection) {
        reserverSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      var nameField = document.getElementById('customer-name');
      if (nameField) {
        window.setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
      }
    });
  });

  // 1-click "Reservér kasse" buttons on meat box cards
  document.querySelectorAll('[data-reserve-product]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      var productId = btn.getAttribute('data-reserve-product');
      setFormMode('reservation');

      if (productSelect && productId) {
        var opt = productSelect.querySelector('option[value="' + productId + '"]');
        if (opt && !opt.disabled) {
          productSelect.value = productId;
          productSelect.classList.add('is-highlighted');
          window.setTimeout(function () {
            productSelect.classList.remove('is-highlighted');
          }, 1600);
        }
      }

      var reserverSection = document.getElementById('reserver');
      if (reserverSection) {
        reserverSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }
      var nameField = document.getElementById('customer-name');
      if (nameField) {
        window.setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
      }
    });
  });

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  if (reservationForm) {
    reservationForm.addEventListener('submit', function (event) {
      event.preventDefault();

      var mode = reservationForm.getAttribute('data-mode') || 'reservation';
      var nameVal = (document.getElementById('customer-name').value || '').trim();
      var phoneVal = (document.getElementById('customer-phone').value || '').trim();
      var emailVal = (document.getElementById('customer-email').value || '').trim();
      var notesVal = (document.getElementById('customer-notes').value || '').trim();

      var errors = [];
      if (!nameVal) errors.push('Indtast venligst dit navn.');
      if (mode === 'reservation' && !phoneVal) errors.push('Indtast venligst dit telefonnummer, så vi kan sende besked om afhentning.');
      if (!emailVal || emailVal.indexOf('@') === -1 || emailVal.indexOf('.') === -1) {
        errors.push('Indtast venligst en gyldig e-mailadresse.');
      }

      var selectedProductLabel = '';
      if (mode === 'reservation' && productSelect) {
        var chosenOpt = productSelect.options[productSelect.selectedIndex];
        if (!chosenOpt || chosenOpt.disabled) {
          errors.push('Den valgte kødkasse er desværre udsolgt — vælg en anden kasse eller skriv dig på slagtelisten.');
        } else {
          selectedProductLabel = chosenOpt.textContent;
        }
      }

      if (errors.length > 0) {
        if (formError) {
          formError.textContent = errors[0];
          formError.hidden = false;
        }
        if (formFeedback) formFeedback.hidden = true;
        return;
      }

      if (formError) formError.hidden = true;

      if (formFeedback) {
        if (mode === 'slagteliste') {
          var interestVal = slagtelistePref ? slagtelistePref.value : 'Alle kødkasser';
          formFeedback.innerHTML =
            '<h3>Du er nu skrevet på slagtelisten</h3>' +
            '<p>Tak, <strong>' + escapeHtml(nameVal) + '</strong>. Vi sender dig en besked på mail, så snart vi åbner for reservation til næste slagtning.</p>' +
            '<ul class="form-feedback-list">' +
            '<li><strong>E-mail:</strong> ' + escapeHtml(emailVal) + '</li>' +
            (phoneVal ? '<li><strong>Telefon:</strong> ' + escapeHtml(phoneVal) + '</li>' : '') +
            '<li><strong>Interesse:</strong> ' + escapeHtml(interestVal) + '</li>' +
            (notesVal ? '<li><strong>Kommentar:</strong> ' + escapeHtml(notesVal) + '</li>' : '') +
            '</ul>' +
            '<button type="button" class="btn btn-outline btn-sm form-feedback-reset" id="reset-form-btn">Lav en ny henvendelse</button>';
        } else {
          formFeedback.innerHTML =
            '<h3>Tak for din reservation, ' + escapeHtml(nameVal) + '</h3>' +
            '<p>Vi har registreret din forespørgsel til slagtningen <strong>' + escapeHtml(currentState.slaughterDate) + '</strong> (forventet afhentning ' + escapeHtml(currentState.pickupWindow) + '). Ingen betaling nu — vi bekræfter på SMS eller mail inden for 24 timer.</p>' +
            '<ul class="form-feedback-list">' +
            '<li><strong>Valgt kasse:</strong> ' + escapeHtml(selectedProductLabel) + '</li>' +
            '<li><strong>Telefon:</strong> ' + escapeHtml(phoneVal) + '</li>' +
            '<li><strong>E-mail:</strong> ' + escapeHtml(emailVal) + '</li>' +
            (notesVal ? '<li><strong>Kommentar:</strong> ' + escapeHtml(notesVal) + '</li>' : '') +
            '</ul>' +
            '<button type="button" class="btn btn-outline btn-sm form-feedback-reset" id="reset-form-btn">Send en ny reservation</button>';
        }

        formFeedback.hidden = false;
        reservationForm.reset();
        setFormMode(mode);
        formFeedback.hidden = false;

        var resetBtn = document.getElementById('reset-form-btn');
        if (resetBtn) {
          resetBtn.addEventListener('click', function () {
            formFeedback.hidden = true;
            var nameField = document.getElementById('customer-name');
            if (nameField) nameField.focus();
          });
        }
      }
    });
  }

  /* ========================================================================
     5. Apply State to DOM & Sync Demo Admin Panel
     ======================================================================== */
  function applyStateToDOM(state) {
    // Announcement bar
    var annSlaughter = document.getElementById('announcement-slaughter');
    var annHours = document.getElementById('announcement-hours');
    if (annSlaughter) {
      annSlaughter.textContent = 'Næste slagtning: ' + state.slaughterDate + ' (' + state.slaughterStatus.toLowerCase() + ')';
    }
    if (annHours) {
      annHours.textContent = 'Selvbetjent gårdbutik åben ' + state.openingHours;
    }

    // Opening hours across page
    var heroHours = document.getElementById('hero-hours-note');
    var shopHours = document.getElementById('shop-opening-hours');
    var drawerHours = document.getElementById('drawer-opening-hours');
    var footerHours = document.getElementById('footer-opening-hours');
    if (heroHours) heroHours.textContent = 'Selvbetjening ' + state.openingHours;
    if (shopHours) shopHours.textContent = 'Åbent ' + state.openingHours;
    if (drawerHours) drawerHours.textContent = 'Åben ' + state.openingHours;
    if (footerHours) footerHours.textContent = 'Selvbetjening ' + state.openingHours;

    // Slaughter banner, Hero season card, Capacity meter & Calendar row 1
    var slaughterDateEl = document.getElementById('slaughter-date');
    var slaughterStatusEl = document.getElementById('slaughter-status');
    var pickupWindowEl = document.getElementById('pickup-window');
    var calDate1 = document.getElementById('calendar-date-1');
    var calPickup1 = document.getElementById('calendar-pickup-1');
    var calStatus1 = document.getElementById('calendar-status-1');
    var heroSlaughterDate = document.getElementById('hero-slaughter-date');
    var heroSlaughterSpots = document.getElementById('hero-slaughter-spots');
    var capacityLabel = document.getElementById('capacity-label');
    var capacityRemaining = document.getElementById('capacity-remaining');
    var capacityBar = document.getElementById('capacity-progressbar');
    var capacityFill = document.getElementById('capacity-fill');

    var isSlaughterSoldout = state.slaughterStatus.indexOf('Udsolgt') !== -1;
    var isSlaughterFew = state.slaughterStatus.indexOf('Få') !== -1;
    var reservedCount = isSlaughterSoldout ? 8 : (isSlaughterFew ? 6 : 5);
    var remainingCount = 8 - reservedCount;
    var fillPercent = (reservedCount / 8) * 100;

    if (slaughterDateEl) slaughterDateEl.textContent = state.slaughterDate;
    if (heroSlaughterDate) heroSlaughterDate.textContent = state.slaughterDate;
    if (heroSlaughterSpots) {
      heroSlaughterSpots.textContent = isSlaughterSoldout
        ? 'Holdet er fyldt · Skriv dig på slagtelisten'
        : remainingCount + ' af 8 kasser tilbage · Afregnes pr. pakket kg';
    }
    if (capacityLabel) capacityLabel.textContent = reservedCount + ' af 8 kasser reserveret';
    if (capacityRemaining) {
      capacityRemaining.textContent = isSlaughterSoldout
        ? 'Holdet er fyldt'
        : remainingCount + ' kasser tilbage';
    }
    if (capacityBar) capacityBar.setAttribute('aria-valuenow', String(reservedCount));
    if (capacityFill) {
      capacityFill.style.width = fillPercent + '%';
      capacityFill.className = 'capacity-fill' + (isSlaughterSoldout ? ' is-full' : (isSlaughterFew ? ' is-few' : ''));
    }

    if (pickupWindowEl) {
      pickupWindowEl.textContent = 'Forventet afhentning på gården: ' + state.pickupWindow + ' efter 18 dages krogmodning.';
    }
    if (slaughterStatusEl) {
      slaughterStatusEl.textContent = state.slaughterStatus;
      slaughterStatusEl.className = 'badge ' + (
        isSlaughterSoldout
          ? 'badge-muted'
          : isSlaughterFew
            ? 'badge-ochre'
            : 'badge-green'
      );
    }

    if (calDate1) calDate1.textContent = state.slaughterDate;
    if (calPickup1) calPickup1.textContent = 'Afhentning ' + state.pickupWindow;
    if (calStatus1) {
      calStatus1.textContent = state.slaughterStatus;
      calStatus1.className = 'badge ' + (
        isSlaughterSoldout
          ? 'badge-muted'
          : isSlaughterFew
            ? 'badge-ochre'
            : 'badge-green'
      );
    }

    // Product cards & Reservation select options
    var firstAvailableId = null;
    Object.keys(state.products).forEach(function (id) {
      var prod = state.products[id];
      var meta = STATUS_META[prod.status] || STATUS_META.available;
      if (!meta.soldout && !firstAvailableId) firstAvailableId = id;

      var card = document.querySelector('[data-product-id="' + id + '"]');
      if (card) {
        card.setAttribute('data-product-price', prod.price);
        card.setAttribute('data-product-status', prod.status);
        card.classList.toggle('product-card-soldout', meta.soldout);

        var statusBadge = card.querySelector('[data-field="status"]');
        if (statusBadge) {
          statusBadge.textContent = meta.label;
          statusBadge.className = 'badge ' + meta.badgeClass;
        }
        var priceEl = card.querySelector('[data-field="price"]');
        if (priceEl) priceEl.textContent = prod.price;

        var reserveBtn = card.querySelector('[data-reserve-product]');
        if (reserveBtn) {
          reserveBtn.disabled = meta.soldout;
          reserveBtn.setAttribute('aria-disabled', meta.soldout ? 'true' : 'false');
          reserveBtn.className = 'btn btn-full ' + (meta.soldout ? 'btn-disabled' : 'btn-primary');
          reserveBtn.textContent = meta.soldout ? 'Udsolgt denne gang' : 'Reservér kasse';
        }
      }

      if (productSelect) {
        var opt = productSelect.querySelector('option[value="' + id + '"]');
        if (opt) {
          opt.disabled = meta.soldout;
          opt.textContent = prod.name + ' (' + prod.weight + ' · ' + prod.price + ' — ' + meta.label + ')';
        }
      }
    });

    if (productSelect && productSelect.options[productSelect.selectedIndex] && productSelect.options[productSelect.selectedIndex].disabled && firstAvailableId) {
      productSelect.value = firstAvailableId;
    }
  }

  function populateAdminForm(state) {
    var setVal = function (id, val) {
      var el = document.getElementById(id);
      if (el) el.value = val;
    };
    setVal('admin-slaughter-date', state.slaughterDate);
    setVal('admin-slaughter-status', state.slaughterStatus);
    setVal('admin-pickup-window', state.pickupWindow);
    setVal('admin-opening-hours', state.openingHours);
    setVal('admin-price-ottendedel', state.products['ottendedel-angus'].price);
    setVal('admin-status-ottendedel', state.products['ottendedel-angus'].status);
    setVal('admin-price-kvart', state.products['kvart-angus'].price);
    setVal('admin-status-kvart', state.products['kvart-angus'].status);
    setVal('admin-price-grill', state.products['grill-boefpakke'].price);
    setVal('admin-status-grill', state.products['grill-boefpakke'].status);
  }

  /* ========================================================================
     6. Demo Admin Drawer Controls
     ======================================================================== */
  var openAdminBtn = document.getElementById('open-demo-admin');
  var closeAdminBtn = document.getElementById('close-demo-admin');
  var adminDrawer = document.getElementById('demo-admin-drawer');
  var adminBackdrop = document.getElementById('demo-admin-backdrop');
  var adminForm = document.getElementById('demo-admin-form');
  var resetAdminBtn = document.getElementById('reset-demo-admin');
  var adminStatusMsg = document.getElementById('admin-status-msg');

  function openAdminDrawer() {
    if (!adminDrawer || !adminBackdrop) return;
    populateAdminForm(currentState);
    if (adminStatusMsg) adminStatusMsg.hidden = true;
    adminDrawer.hidden = false;
    adminBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      adminDrawer.classList.add('is-open');
      adminBackdrop.classList.add('is-visible');
    });
    adminDrawer.setAttribute('aria-hidden', 'false');
    document.body.classList.add('modal-open');
    if (closeAdminBtn) closeAdminBtn.focus();
  }

  function closeAdminDrawer(restoreFocus) {
    if (!adminDrawer || !adminBackdrop) return;
    if (!adminDrawer.classList.contains('is-open')) return;
    adminDrawer.classList.remove('is-open');
    adminBackdrop.classList.remove('is-visible');
    adminDrawer.setAttribute('aria-hidden', 'true');
    document.body.classList.remove('modal-open');
    window.setTimeout(function () {
      if (!adminDrawer.classList.contains('is-open')) {
        adminDrawer.hidden = true;
        adminBackdrop.hidden = true;
      }
    }, 260);
    if (restoreFocus && openAdminBtn) openAdminBtn.focus();
  }

  if (openAdminBtn) openAdminBtn.addEventListener('click', openAdminDrawer);
  if (closeAdminBtn) closeAdminBtn.addEventListener('click', function () { closeAdminDrawer(true); });
  if (adminBackdrop) adminBackdrop.addEventListener('click', function () { closeAdminDrawer(true); });

  if (adminForm) {
    adminForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var getVal = function (id, fallback) {
        var el = document.getElementById(id);
        return el && el.value.trim() ? el.value.trim() : fallback;
      };

      currentState.slaughterDate = getVal('admin-slaughter-date', DEFAULT_STATE.slaughterDate);
      currentState.slaughterStatus = getVal('admin-slaughter-status', DEFAULT_STATE.slaughterStatus);
      currentState.pickupWindow = getVal('admin-pickup-window', DEFAULT_STATE.pickupWindow);
      currentState.openingHours = getVal('admin-opening-hours', DEFAULT_STATE.openingHours);

      currentState.products['ottendedel-angus'].price = getVal('admin-price-ottendedel', DEFAULT_STATE.products['ottendedel-angus'].price);
      currentState.products['ottendedel-angus'].status = getVal('admin-status-ottendedel', 'few');
      currentState.products['kvart-angus'].price = getVal('admin-price-kvart', DEFAULT_STATE.products['kvart-angus'].price);
      currentState.products['kvart-angus'].status = getVal('admin-status-kvart', 'available');
      currentState.products['grill-boefpakke'].price = getVal('admin-price-grill', DEFAULT_STATE.products['grill-boefpakke'].price);
      currentState.products['grill-boefpakke'].status = getVal('admin-status-grill', 'soldout');

      saveState(currentState);
      applyStateToDOM(currentState);

      if (adminStatusMsg) {
        adminStatusMsg.textContent = 'Ændringerne er gemt og opdateret på siden.';
        adminStatusMsg.hidden = false;
      }
    });
  }

  if (resetAdminBtn) {
    resetAdminBtn.addEventListener('click', function () {
      clearState();
      currentState = cloneDefaults();
      applyStateToDOM(currentState);
      populateAdminForm(currentState);
      if (adminStatusMsg) {
        adminStatusMsg.textContent = 'Standardindstillinger er gendannet.';
        adminStatusMsg.hidden = false;
      }
    });
  }

  /* ========================================================================
     7. Fødevarestyrelsen Smiley Modal
     ======================================================================== */
  var openSmileyBtn = document.getElementById('open-smiley-modal');
  var closeSmileyX = document.getElementById('close-smiley-modal');
  var closeSmileyBtn = document.getElementById('close-smiley-modal-btn');
  var smileyModal = document.getElementById('smiley-modal');
  var smileyBackdrop = document.getElementById('smiley-modal-backdrop');

  function openSmileyModal() {
    if (!smileyModal || !smileyBackdrop) return;
    smileyModal.hidden = false;
    smileyBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      smileyBackdrop.classList.add('is-visible');
    });
    document.body.classList.add('modal-open');
    if (closeSmileyX) closeSmileyX.focus();
  }

  function closeSmileyModal() {
    if (!smileyModal || !smileyBackdrop || smileyModal.hidden) return;
    smileyBackdrop.classList.remove('is-visible');
    smileyModal.hidden = true;
    smileyBackdrop.hidden = true;
    document.body.classList.remove('modal-open');
    if (openSmileyBtn) openSmileyBtn.focus();
  }

  if (openSmileyBtn) openSmileyBtn.addEventListener('click', openSmileyModal);
  if (closeSmileyX) closeSmileyX.addEventListener('click', closeSmileyModal);
  if (closeSmileyBtn) closeSmileyBtn.addEventListener('click', closeSmileyModal);
  if (smileyBackdrop) smileyBackdrop.addEventListener('click', closeSmileyModal);

  // Global Escape key handler for all drawers/modals
  document.addEventListener('keydown', function (event) {
    if (event.key !== 'Escape') return;
    if (smileyModal && !smileyModal.hidden) {
      closeSmileyModal();
    } else if (adminDrawer && adminDrawer.classList.contains('is-open')) {
      closeAdminDrawer(true);
    } else if (mobileDrawer && mobileDrawer.classList.contains('is-open')) {
      closeMobileDrawer(true);
    }
  });

  // Initial DOM sync
  applyStateToDOM(currentState);
});
