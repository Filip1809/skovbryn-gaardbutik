document.addEventListener('DOMContentLoaded', function () {
  'use strict';

  var STORAGE_KEY = 'skovbryn_demo_state_v2';
  var LEGACY_STORAGE_KEY = 'skovbryn_demo_state_v1';
  var INBOX_STORAGE_KEY = 'skovbryn_demo_inbox_v1';

  var SHOP_CATEGORIES = ['Frost & kød', 'Æg & honning', 'Grønt & sæson'];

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
    },
    shopItems: [
      {
        id: 'hakket-oksekoed',
        name: 'Hakket oksekød på frost (500 g)',
        price: '68 kr.',
        category: 'Frost & kød',
        note: '100 % økologisk Angus, 8–12 % fedt',
        origin: 'Fra vores egne græsfodrede Angus på §3-engene ved Skanderborg. Krogmodnet i 18 dage før hakning og vakuumpakning.',
        inStock: true
      },
      {
        id: 'entrecote',
        name: 'Entrecote / ribeye på frost (2 stk., ca. 500 g)',
        price: '145 kr.',
        category: 'Frost & kød',
        note: 'Krogmodnet i 18 dage. God som smagsprøve før en hel kasse.',
        origin: 'Skåret af slagteren fra vores egne økologiske Angus efter 18 dages modning på krog.',
        inStock: true
      },
      {
        id: 'culotte',
        name: 'Okseculotte på frost (ca. 1,1–1,3 kg)',
        price: '225 kr./kg',
        category: 'Frost & kød',
        note: 'Marmoreret græsfodret steg til ovn eller grill',
        origin: 'Fra vores helårsafgræssende Angus-besætning, slagtet under 25 minutter fra gården og krogmodnet i 18 dage.',
        inStock: true
      },
      {
        id: 'grillpoelser',
        name: 'Hjemmelavede grillpølser (4 stk.)',
        price: '75 kr.',
        category: 'Frost & kød',
        note: 'Rørt med timian og sort peber, på frost',
        origin: 'Lavet af vores eget økologiske oksekød og krydret hos den lokale slagter uden kunstige tilsætningsstoffer.',
        inStock: true
      },
      {
        id: 'kraftben',
        name: 'Kraftben til suppe (1 kg)',
        price: '45 kr.',
        category: 'Frost & kød',
        note: 'Marv- og kraftben til fond og simreretter',
        origin: 'Fra vores egne slagtninger, så hele dyret bliver brugt i køkkenet.',
        inStock: true
      },
      {
        id: 'friske-aeg',
        name: 'Friske æg fra mobile hønsehuse (10 stk.)',
        price: '38 kr.',
        category: 'Æg & honning',
        note: 'Hentes ind hver morgen fra græsmarken',
        origin: 'Lagt af høns i mobile huse på græsmarken, som flyttes jævnligt til frisk kløver. Økologisk foder og naturligt dagslys.',
        inStock: true
      },
      {
        id: 'sommerhonning',
        name: 'Lokal sommerhonning (450 g)',
        price: '65 kr.',
        category: 'Æg & honning',
        note: 'Koldslynget honning fra bier ved engene',
        origin: 'Fra bistader langs vores egne kløverenge og blomsterstriber, passet sammen med biavler Mikkel Madsen, ca. 4 km herfra.',
        inStock: true
      }
    ]
  };

  var DEFAULT_INBOX = [
    {
      id: 'demo-1',
      mode: 'reservation',
      name: 'Mette Lindholm',
      phone: '28 41 19 04',
      email: 'mette.lindholm@eksempel.dk',
      slaughter: '14. februar (afhentning 4.–6. marts)',
      product: '1/8 Græsfodret Angus, ca. 20–24 kg, 145 kr./kg',
      notes: 'Meget gerne et par kraftben med, hvis der er tilovers.',
      status: 'pending',
      createdAt: 'I dag kl. 08:14'
    },
    {
      id: 'demo-2',
      mode: 'slagteliste',
      name: 'Henrik Vestergaard',
      phone: '40 88 12 31',
      email: 'henrik.v@eksempel.dk',
      slaughter: 'Kommende hold (slagteliste)',
      product: '1/4 Græsfodret Angus',
      notes: 'Vil gerne på listen til forårsholdet i maj.',
      status: 'confirmed',
      createdAt: 'I går kl. 17:42'
    }
  ];

  var STATUS_META = {
    available: { label: 'Kan bestilles', badgeClass: 'badge-green', soldout: false },
    few: { label: 'Få tilbage', badgeClass: 'badge-ochre', soldout: false },
    soldout: { label: 'Udsolgt', badgeClass: 'badge-muted', soldout: true }
  };

  function cloneDefaults() {
    return JSON.parse(JSON.stringify(DEFAULT_STATE));
  }

  function cloneDefaultInbox() {
    return JSON.parse(JSON.stringify(DEFAULT_INBOX));
  }

  function sanitizeShopItem(item, index) {
    if (!item || typeof item !== 'object') return null;
    var name = String(item.name || '').trim();
    var price = String(item.price || '').trim();
    if (!name || !price) return null;
    var cat = SHOP_CATEGORIES.indexOf(item.category) !== -1 ? item.category : SHOP_CATEGORIES[0];
    return {
      id: String(item.id || ('vare-' + index)),
      name: name,
      price: price,
      category: cat,
      note: String(item.note || '').trim(),
      origin: String(item.origin || '').trim(),
      inStock: item.inStock !== false
    };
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
      if (Array.isArray(parsed.shopItems)) {
        merged.shopItems = parsed.shopItems
          .map(sanitizeShopItem)
          .filter(function (entry) { return entry !== null; });
      }
      return merged;
    } catch (err) {
      return cloneDefaults();
    }
  }

  function loadInbox() {
    try {
      var raw = window.localStorage.getItem(INBOX_STORAGE_KEY);
      if (!raw) return cloneDefaultInbox();
      var parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : cloneDefaultInbox();
    } catch (err) {
      return cloneDefaultInbox();
    }
  }

  function saveState(state) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch (err) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function saveInbox(items) {
    try {
      window.localStorage.setItem(INBOX_STORAGE_KEY, JSON.stringify(items));
    } catch (err) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function clearStorage() {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
      window.localStorage.removeItem(LEGACY_STORAGE_KEY);
      window.localStorage.removeItem(INBOX_STORAGE_KEY);
    } catch (err) {
      // Ignore storage errors in restricted browsing modes
    }
  }

  function escapeHtml(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function buildCategoryOptions(selected) {
    return SHOP_CATEGORIES.map(function (cat) {
      return '<option value="' + escapeHtml(cat) + '"' + (cat === selected ? ' selected' : '') + '>' + escapeHtml(cat) + '</option>';
    }).join('');
  }

  var currentState = loadState();
  var currentInbox = loadInbox();
  var editingShopItemId = null;

  // Inject shared overlays once so all 4 pages stay in sync without duplicating markup
  function ensureSharedOverlays() {
    if (!document.getElementById('floating-demo-pill')) {
      var pillBtn = document.createElement('button');
      pillBtn.type = 'button';
      pillBtn.id = 'floating-demo-pill';
      pillBtn.className = 'floating-demo-pill';
      pillBtn.setAttribute('aria-haspopup', 'dialog');
      pillBtn.setAttribute('aria-controls', 'demo-admin-drawer');
      pillBtn.innerHTML =
        '<span>Prøv ejer-panelet</span>' +
        '<span class="floating-pill-badge" id="floating-pill-badge" aria-label="Afventende henvendelser">1</span>';
      document.body.appendChild(pillBtn);
    }

    if (!document.getElementById('demo-admin-drawer')) {
      var adminWrapper = document.createElement('div');
      adminWrapper.innerHTML =
        '<div class="modal-backdrop" id="demo-admin-backdrop" hidden></div>' +
        '<aside class="admin-drawer" id="demo-admin-drawer" role="dialog" aria-modal="true" aria-labelledby="demo-admin-title" aria-hidden="true" hidden>' +
          '<div class="admin-drawer-header">' +
            '<h2 id="demo-admin-title">Ejer-panel (Demo)</h2>' +
            '<button type="button" class="drawer-close" id="close-demo-admin" aria-label="Luk ejer-panel">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="admin-tabs" role="tablist" aria-label="Ejer-panel sektioner">' +
            '<button type="button" class="admin-tab is-active" id="admin-tab-settings" role="tab" aria-selected="true" aria-controls="admin-panel-settings" data-admin-tab="settings">Indstillinger</button>' +
            '<button type="button" class="admin-tab" id="admin-tab-shop" role="tab" aria-selected="false" aria-controls="admin-panel-shop" data-admin-tab="shop">Stalddørssalg</button>' +
            '<button type="button" class="admin-tab" id="admin-tab-inbox" role="tab" aria-selected="false" aria-controls="admin-panel-inbox" data-admin-tab="inbox">Indbakke <span class="admin-tab-count" id="admin-inbox-count">2</span></button>' +
          '</div>' +
          '<div class="admin-drawer-body">' +
            '<div id="admin-panel-settings" role="tabpanel" aria-labelledby="admin-tab-settings">' +
              '<p class="admin-intro">Her kan du prøve at rette slagtedato, åbningstider og priser eller tilføje sæsonvarer under fanen Stalddørssalg. Ændringerne gemmes kun på din egen enhed og slår igennem på alle fire sider.</p>' +
              '<form id="demo-admin-form" class="admin-form">' +
                '<fieldset class="admin-fieldset">' +
                  '<legend>Næste slagtning og åbningstider</legend>' +
                  '<div class="form-field"><label for="admin-slaughter-date">Næste slagtedato</label><input type="text" id="admin-slaughter-date" name="slaughterDate" value="14. februar"></div>' +
                  '<div class="form-field"><label for="admin-slaughter-status">Slagtestatus</label><select id="admin-slaughter-status" name="slaughterStatus"><option value="Åben for reservation">Åben for reservation</option><option value="Få kasser tilbage">Få kasser tilbage</option><option value="Udsolgt (skriv på slagtelisten)">Udsolgt (skriv på slagtelisten)</option></select></div>' +
                  '<div class="form-field"><label for="admin-pickup-window">Afhentningsvindue</label><input type="text" id="admin-pickup-window" name="pickupWindow" value="4.–6. marts"></div>' +
                  '<div class="form-field"><label for="admin-opening-hours">Åbningstider i gårdbutikken</label><input type="text" id="admin-opening-hours" name="openingHours" value="alle dage kl. 07–18"></div>' +
                '</fieldset>' +
                '<fieldset class="admin-fieldset">' +
                  '<legend>Kødkasser (pris og status)</legend>' +
                  '<div class="admin-product-row"><p class="admin-product-label">1/8 Græsfodret Angus</p><div class="admin-product-inputs"><input type="text" id="admin-price-ottendedel" aria-label="Pris for 1/8 Græsfodret Angus" value="145 kr./kg"><select id="admin-status-ottendedel" aria-label="Status for 1/8 Græsfodret Angus"><option value="few">Få tilbage</option><option value="available">Kan bestilles</option><option value="soldout">Udsolgt</option></select></div></div>' +
                  '<div class="admin-product-row"><p class="admin-product-label">1/4 Græsfodret Angus</p><div class="admin-product-inputs"><input type="text" id="admin-price-kvart" aria-label="Pris for 1/4 Græsfodret Angus" value="138 kr./kg"><select id="admin-status-kvart" aria-label="Status for 1/4 Græsfodret Angus"><option value="available">Kan bestilles</option><option value="few">Få tilbage</option><option value="soldout">Udsolgt</option></select></div></div>' +
                  '<div class="admin-product-row"><p class="admin-product-label">Grill- &amp; Bøfpakke (10 kg)</p><div class="admin-product-inputs"><input type="text" id="admin-price-grill" aria-label="Pris for Grill- og Bøfpakke" value="1.695 kr."><select id="admin-status-grill" aria-label="Status for Grill- og Bøfpakke"><option value="soldout">Udsolgt</option><option value="few">Få tilbage</option><option value="available">Kan bestilles</option></select></div></div>' +
                '</fieldset>' +
                '<div class="admin-status-msg" id="admin-status-msg" aria-live="polite" hidden></div>' +
                '<div class="admin-actions"><button type="submit" class="btn btn-primary btn-full">Gem ændringer</button><button type="button" class="btn btn-outline btn-full" id="reset-demo-admin">Nulstil til standard</button></div>' +
              '</form>' +
            '</div>' +
            '<div id="admin-panel-shop" role="tabpanel" aria-labelledby="admin-tab-shop" hidden>' +
              '<p class="admin-intro">Tilføj sæsonvarer, ret priser eller meld en vare udsolgt i dag. Ændringer vises med det samme i stalddørssalget og på forsiden.</p>' +
              '<div class="admin-shop-add">' +
                '<button type="button" class="btn btn-primary btn-sm btn-full" id="toggle-add-shop-item" aria-expanded="false" aria-controls="add-shop-item-form">+ Tilføj vare</button>' +
                '<form class="admin-shop-form" id="add-shop-item-form" hidden>' +
                  '<div class="form-field"><label for="new-shop-name">Navn</label><input type="text" id="new-shop-name" placeholder="Nye kartofler (2 kg)" required></div>' +
                  '<div class="admin-shop-form-grid">' +
                    '<div class="form-field"><label for="new-shop-price">Pris</label><input type="text" id="new-shop-price" placeholder="35 kr." required></div>' +
                    '<div class="form-field"><label for="new-shop-category">Kategori</label><select id="new-shop-category">' + buildCategoryOptions('Grønt & sæson') + '</select></div>' +
                  '</div>' +
                  '<div class="form-field"><label for="new-shop-note">Kort beskrivelse</label><input type="text" id="new-shop-note" placeholder="Friskopgravede fra egen mark"></div>' +
                  '<div class="form-field"><label for="new-shop-origin">Oprindelse / sådan produceres den <span class="label-optional">(valgfri)</span></label><textarea id="new-shop-origin" placeholder="Dyrket uden sprøjtemidler på vores egen mindre mark ved Skovbryn."></textarea></div>' +
                  '<div class="inbox-actions">' +
                    '<button type="submit" class="btn btn-primary btn-sm">Gem ny vare</button>' +
                    '<button type="button" class="btn btn-outline btn-sm" id="cancel-add-shop-item">Annuller</button>' +
                  '</div>' +
                '</form>' +
              '</div>' +
              '<div class="admin-status-msg" id="admin-shop-msg" aria-live="polite" hidden></div>' +
              '<ul class="admin-shop-list" id="admin-shop-list"></ul>' +
            '</div>' +
            '<div id="admin-panel-inbox" role="tabpanel" aria-labelledby="admin-tab-inbox" hidden>' +
              '<p class="admin-intro">Her lander reservationer og slagteliste-tilmeldinger fra formularen på siden <strong>Kødkasser</strong>.</p>' +
              '<ul class="admin-inbox-list" id="admin-inbox-list"></ul>' +
            '</div>' +
          '</div>' +
        '</aside>';
      while (adminWrapper.firstChild) {
        document.body.appendChild(adminWrapper.firstChild);
      }
    }

    if (!document.getElementById('smiley-modal')) {
      var smileyWrapper = document.createElement('div');
      smileyWrapper.innerHTML =
        '<div class="modal-backdrop" id="smiley-modal-backdrop" hidden></div>' +
        '<div class="info-modal" id="smiley-modal" role="dialog" aria-modal="true" aria-labelledby="smiley-modal-title" hidden>' +
          '<div class="info-modal-header">' +
            '<h2 id="smiley-modal-title">Fødevarestyrelsens kontrolrapport</h2>' +
            '<button type="button" class="drawer-close" id="close-smiley-modal" aria-label="Luk kontrolrapport">' +
              '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><path d="M18 6L6 18M6 6l12 12"/></svg>' +
            '</button>' +
          '</div>' +
          '<div class="info-modal-body">' +
            '<div class="smiley-badge-box">' +
              '<svg width="44" height="44" viewBox="0 0 48 48" fill="none" aria-hidden="true"><circle cx="24" cy="24" r="21" fill="#E7EFE5" stroke="#4E6749" stroke-width="2.5"/><circle cx="17" cy="19" r="2.3" fill="#4E6749"/><circle cx="31" cy="19" r="2.3" fill="#4E6749"/><path d="M15.5 27.5c2.2 3.8 5.2 5.5 8.5 5.5s6.3-1.7 8.5-5.5" stroke="#4E6749" stroke-width="2.5" stroke-linecap="round"/></svg>' +
              '<div><p class="smiley-title">Skovbryn Gårdbutik (demoversion)</p><p class="smiley-meta">Skovbrynvej 14, 8660 Skanderborg, CVR 00000000</p></div>' +
            '</div>' +
            '<p>På en rigtig dansk gårdbutiks hjemmeside linker man direkte til virksomhedens kontrolrapport på <strong>findsmiley.dk</strong>.</p>' +
            '<p class="body-muted">Da Skovbryn Gårdbutik er en demonstrationsside, vises denne besked i stedet for et rigtigt kontrolrapport-ID.</p>' +
            '<div class="info-modal-footer"><a href="https://www.findsmiley.dk/" target="_blank" rel="noopener noreferrer" class="btn btn-outline btn-sm">Besøg findsmiley.dk &rarr;</a><button type="button" class="btn btn-primary btn-sm" id="close-smiley-modal-btn">Luk</button></div>' +
          '</div>' +
        '</div>';
      while (smileyWrapper.firstChild) {
        document.body.appendChild(smileyWrapper.firstChild);
      }
    }
  }

  ensureSharedOverlays();

  var openMenuBtn = document.getElementById('mobile-menu-open');
  var closeMenuBtn = document.getElementById('mobile-menu-close');
  var mobileDrawer = document.getElementById('mobile-drawer');
  var mobileBackdrop = document.getElementById('mobile-drawer-backdrop');

  if (mobileDrawer && mobileDrawer.hidden) {
    mobileDrawer.inert = true;
  }

  function openMobileDrawer() {
    if (!mobileDrawer || !mobileBackdrop || !openMenuBtn) return;
    mobileDrawer.hidden = false;
    mobileDrawer.inert = false;
    mobileBackdrop.hidden = false;
    window.requestAnimationFrame(function () {
      mobileDrawer.classList.add('is-open');
      mobileBackdrop.classList.add('is-visible');
    });
    mobileDrawer.setAttribute('aria-hidden', 'false');
    openMenuBtn.setAttribute('aria-expanded', 'true');
    document.body.classList.add('menu-open');
    if (closeMenuBtn) closeMenuBtn.focus();
  }

  function closeMobileDrawer(restoreFocus) {
    if (!mobileDrawer || !mobileBackdrop || !openMenuBtn) return;
    if (!mobileDrawer.classList.contains('is-open')) return;
    mobileDrawer.classList.remove('is-open');
    mobileDrawer.setAttribute('aria-hidden', 'true');
    mobileDrawer.inert = true;
    mobileBackdrop.classList.remove('is-visible');
    openMenuBtn.setAttribute('aria-expanded', 'false');
    document.body.classList.remove('menu-open');
    window.setTimeout(function () {
      if (!mobileDrawer.classList.contains('is-open')) {
        mobileDrawer.hidden = true;
        mobileBackdrop.hidden = true;
      }
    }, 260);
    if (restoreFocus) openMenuBtn.focus();
  }

  if (openMenuBtn) openMenuBtn.addEventListener('click', openMobileDrawer);
  if (closeMenuBtn) closeMenuBtn.addEventListener('click', function () { closeMobileDrawer(true); });
  if (mobileBackdrop) mobileBackdrop.addEventListener('click', function () { closeMobileDrawer(false); });

  if (mobileDrawer) {
    mobileDrawer.querySelectorAll('a[href^="#"]').forEach(function (link) {
      link.addEventListener('click', function () { closeMobileDrawer(false); });
    });
  }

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

  document.querySelectorAll('.faq-trigger').forEach(function (trigger) {
    trigger.addEventListener('click', function () {
      var item = trigger.closest('.faq-item');
      var panelId = trigger.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!item || !panel) return;
      var willOpen = !item.classList.contains('is-open');
      item.classList.toggle('is-open', willOpen);
      trigger.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
    });
  });

  var tabReserver = document.getElementById('tab-reserver');
  var tabSlagteliste = document.getElementById('tab-slagteliste');
  var reservationForm = document.getElementById('reservation-form');
  var slagtelisteIntro = document.getElementById('slagteliste-intro');
  var phoneInput = document.getElementById('customer-phone');
  var phoneOptionalTag = document.getElementById('phone-optional-tag');
  var slaughterSelectGroup = document.getElementById('slaughter-select-group');
  var slaughterSelect = document.getElementById('slaughter-select');
  var productSelectGroup = document.getElementById('product-select-group');
  var productSelect = document.getElementById('product-select');
  var slagtelistePrefGroup = document.getElementById('slagteliste-pref-group');
  var slagtelistePref = document.getElementById('slagteliste-pref');
  var submitBtn = document.getElementById('reservation-submit');
  var reassuranceText = document.getElementById('form-reassurance');
  var formError = document.getElementById('form-error');
  var formFeedback = document.getElementById('form-feedback');

  function ensureValidOption(selectEl) {
    if (!selectEl || !selectEl.options.length) return;
    var currentOpt = selectEl.options[selectEl.selectedIndex];
    if (currentOpt && !currentOpt.disabled) return;
    for (var i = 0; i < selectEl.options.length; i++) {
      if (!selectEl.options[i].disabled) {
        selectEl.selectedIndex = i;
        return;
      }
    }
  }

  function ensureValidProductSelection() {
    ensureValidOption(productSelect);
    ensureValidOption(slaughterSelect);
  }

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
    if (slaughterSelectGroup) {
      slaughterSelectGroup.hidden = isSlagteliste;
      slaughterSelectGroup.classList.toggle('is-tab-reveal', !isSlagteliste);
    }
    if (productSelectGroup) {
      productSelectGroup.hidden = isSlagteliste;
      productSelectGroup.classList.toggle('is-tab-reveal', !isSlagteliste);
    }
    if (slagtelistePrefGroup) {
      slagtelistePrefGroup.hidden = !isSlagteliste;
      slagtelistePrefGroup.classList.toggle('is-tab-reveal', isSlagteliste);
    }
    if (phoneInput) phoneInput.required = !isSlagteliste;
    if (phoneOptionalTag) phoneOptionalTag.hidden = !isSlagteliste;

    if (submitBtn) {
      submitBtn.textContent = isSlagteliste ? 'Skriv mig på slagtelisten' : 'Send reservation';
    }
    if (reassuranceText) {
      reassuranceText.textContent = isSlagteliste
        ? 'Du får en mail ca. 14 dage før næste slagtning. Det er helt uforpligtende.'
        : 'Ingen betaling nu. Vi bekræfter din reservation på mail eller SMS inden for 24 timer.';
    }

    if (formError) formError.hidden = true;
    if (formFeedback) formFeedback.hidden = true;
  }

  if (tabReserver) tabReserver.addEventListener('click', function () { setFormMode('reservation'); });
  if (tabSlagteliste) tabSlagteliste.addEventListener('click', function () { setFormMode('slagteliste'); });

  document.querySelectorAll('[data-open-slagteliste]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      setFormMode('slagteliste');
      var reserverSection = document.getElementById('reserver');
      if (reserverSection) reserverSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var nameField = document.getElementById('customer-name');
      if (nameField) {
        window.setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
      }
    });
  });

  document.querySelectorAll('[data-reserve-product]').forEach(function (btn) {
    btn.addEventListener('click', function () {
      if (btn.disabled) return;
      var productId = btn.getAttribute('data-reserve-product');
      var reserverSection = document.getElementById('reserver');

      if (!reserverSection) {
        window.location.href = 'koedkasser.html?product=' + encodeURIComponent(productId || '') + '#reserver';
        return;
      }

      setFormMode('reservation');

      if (productSelect && productId) {
        var opt = productSelect.querySelector('option[value="' + productId + '"]');
        if (opt && !opt.disabled) {
          productSelect.value = productId;
          productSelect.classList.add('is-highlighted');
          window.setTimeout(function () { productSelect.classList.remove('is-highlighted'); }, 1600);
        }
      }

      reserverSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
      var nameField = document.getElementById('customer-name');
      if (nameField) {
        window.setTimeout(function () { nameField.focus({ preventScroll: true }); }, 450);
      }
    });
  });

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
      if (mode === 'reservation' && !phoneVal) {
        errors.push('Indtast venligst dit telefonnummer, så vi kan give besked om afhentning.');
      }
      if (!emailVal || emailVal.indexOf('@') === -1 || emailVal.indexOf('.') === -1) {
        errors.push('Indtast venligst en gyldig e-mailadresse.');
      }

      var selectedSlaughterLabel = '';
      if (mode === 'reservation' && slaughterSelect) {
        var chosenSlaughter = slaughterSelect.options[slaughterSelect.selectedIndex];
        if (!chosenSlaughter || chosenSlaughter.disabled) {
          errors.push('Den valgte slagtning er udsolgt. Vælg en anden dato eller skriv dig på slagtelisten.');
        } else {
          selectedSlaughterLabel = chosenSlaughter.textContent;
        }
      }

      var selectedProductLabel = '';
      if (mode === 'reservation' && productSelect) {
        var chosenOpt = productSelect.options[productSelect.selectedIndex];
        if (!chosenOpt || chosenOpt.disabled) {
          errors.push('Den valgte kødkasse er udsolgt denne gang. Vælg en anden kasse eller skriv dig på slagtelisten.');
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

      var interestVal = slagtelistePref ? slagtelistePref.value : 'Alle kødkasser og sæsonpakker';
      var now = new Date();
      var hh = String(now.getHours()).padStart(2, '0');
      var mm = String(now.getMinutes()).padStart(2, '0');
      currentInbox.unshift({
        id: 'req-' + Date.now(),
        mode: mode,
        name: nameVal,
        phone: phoneVal,
        email: emailVal,
        slaughter: mode === 'slagteliste' ? 'Kommende hold (slagteliste)' : selectedSlaughterLabel,
        product: mode === 'slagteliste' ? interestVal : selectedProductLabel,
        notes: notesVal,
        status: 'pending',
        createdAt: 'Lige nu kl. ' + hh + ':' + mm
      });
      saveInbox(currentInbox);
      renderInbox();

      if (formFeedback) {
        if (mode === 'slagteliste') {
          formFeedback.innerHTML =
            '<h3>Du er nu skrevet på slagtelisten</h3>' +
            '<p>Tak, <strong>' + escapeHtml(nameVal) + '</strong>. Vi sender dig en mail, så snart vi åbner for reservation til næste slagtning.</p>' +
            '<ul class="form-feedback-list">' +
            '<li>E-mail: ' + escapeHtml(emailVal) + '</li>' +
            (phoneVal ? '<li>Telefon: ' + escapeHtml(phoneVal) + '</li>' : '') +
            '<li>Interesse: ' + escapeHtml(interestVal) + '</li>' +
            (notesVal ? '<li>Kommentar: ' + escapeHtml(notesVal) + '</li>' : '') +
            '</ul>' +
            '<div class="inbox-actions">' +
            '<button type="button" class="btn btn-outline btn-sm form-feedback-reset" id="reset-form-btn">Lav en ny henvendelse</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="feedback-open-inbox">Se i ejer-panelets indbakke &rarr;</button>' +
            '</div>';
        } else {
          formFeedback.innerHTML =
            '<h3>Tak for din reservation, ' + escapeHtml(nameVal) + '</h3>' +
            '<p>Vi har noteret din reservation til slagtningen <strong>' + escapeHtml(selectedSlaughterLabel) + '</strong>. Du betaler først ved afhentning, og vi bekræfter på SMS eller mail inden for 24 timer.</p>' +
            '<ul class="form-feedback-list">' +
            '<li>Slagtning: ' + escapeHtml(selectedSlaughterLabel) + '</li>' +
            '<li>Valgt kasse: ' + escapeHtml(selectedProductLabel) + '</li>' +
            '<li>Telefon: ' + escapeHtml(phoneVal) + '</li>' +
            '<li>E-mail: ' + escapeHtml(emailVal) + '</li>' +
            (notesVal ? '<li>Kommentar: ' + escapeHtml(notesVal) + '</li>' : '') +
            '</ul>' +
            '<div class="inbox-actions">' +
            '<button type="button" class="btn btn-outline btn-sm form-feedback-reset" id="reset-form-btn">Send en ny reservation</button>' +
            '<button type="button" class="btn btn-primary btn-sm" id="feedback-open-inbox">Se i ejer-panelets indbakke &rarr;</button>' +
            '</div>';
        }

        reservationForm.reset();
        ensureValidProductSelection();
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
        var openInboxFromFeedback = document.getElementById('feedback-open-inbox');
        if (openInboxFromFeedback) {
          openInboxFromFeedback.addEventListener('click', function () {
            openAdminDrawer('inbox');
          });
        }
      }
    });
  }

  var farmShopList = document.getElementById('farm-shop-prices');
  var homeShopList = document.getElementById('home-shop-prices');

  function renderShopLists(items) {
    if (farmShopList) {
      if (!items.length) {
        farmShopList.innerHTML = '<li class="price-item"><span class="price-item-note">Ingen varer oprettet i stalddørssalget lige nu.</span></li>';
      } else {
        farmShopList.innerHTML = items.map(function (item) {
          var panelId = 'origin-panel-' + item.id.replace(/[^a-zA-Z0-9_-]/g, '');
          var soldoutBadge = !item.inStock ? '<span class="badge badge-muted">Udsolgt i dag</span>' : '';
          var originHtml = item.origin
            ? '<button type="button" class="origin-toggle" aria-expanded="false" aria-controls="' + panelId + '">Om varen</button>' +
              '<div class="origin-panel" id="' + panelId + '" aria-hidden="true"><div class="origin-panel-inner"><div class="origin-panel-text">' + escapeHtml(item.origin) + '</div></div></div>'
            : '';

          return (
            '<li class="price-item' + (!item.inStock ? ' is-soldout' : '') + '" data-shop-item="' + escapeHtml(item.id) + '">' +
              '<div class="price-item-main">' +
                '<div class="price-item-info">' +
                  '<div class="price-item-header">' +
                    '<span class="price-item-name">' + escapeHtml(item.name) + '</span>' +
                    soldoutBadge +
                  '</div>' +
                  (item.note ? '<span class="price-item-note">' + escapeHtml(item.note) + '</span>' : '') +
                '</div>' +
                '<strong class="price-item-value">' + escapeHtml(item.price) + '</strong>' +
              '</div>' +
              originHtml +
            '</li>'
          );
        }).join('');
      }
    }

    if (homeShopList) {
      var inStock = items.filter(function (item) { return item.inStock; });
      var outOfStock = items.filter(function (item) { return !item.inStock; });
      var featured = inStock.concat(outOfStock).slice(0, 3);

      homeShopList.innerHTML = featured.map(function (item) {
        var soldoutBadge = !item.inStock ? '<span class="badge badge-muted">Udsolgt i dag</span>' : '';
        return (
          '<li class="price-item' + (!item.inStock ? ' is-soldout' : '') + '" data-shop-item="' + escapeHtml(item.id) + '">' +
            '<div class="price-item-main">' +
              '<div class="price-item-info">' +
                '<div class="price-item-header">' +
                  '<span class="price-item-name">' + escapeHtml(item.name) + '</span>' +
                  soldoutBadge +
                '</div>' +
                (item.note ? '<span class="price-item-note">' + escapeHtml(item.note) + '</span>' : '') +
              '</div>' +
              '<strong class="price-item-value">' + escapeHtml(item.price) + '</strong>' +
            '</div>' +
          '</li>'
        );
      }).join('');
    }
  }

  if (farmShopList) {
    farmShopList.addEventListener('click', function (event) {
      var btn = event.target.closest('.origin-toggle');
      if (!btn) return;
      var panelId = btn.getAttribute('aria-controls');
      var panel = panelId ? document.getElementById(panelId) : null;
      if (!panel) return;
      var willOpen = !panel.classList.contains('is-open');
      panel.classList.toggle('is-open', willOpen);
      btn.setAttribute('aria-expanded', willOpen ? 'true' : 'false');
      panel.setAttribute('aria-hidden', willOpen ? 'false' : 'true');
    });
  }

  function applyStateToDOM(state) {
    var annSlaughter = document.getElementById('announcement-slaughter');
    var annHours = document.getElementById('announcement-hours');
    if (annSlaughter) {
      annSlaughter.textContent = 'Næste slagtning: ' + state.slaughterDate + ' (' + state.slaughterStatus.toLowerCase() + ').';
    }
    if (annHours) {
      annHours.textContent = 'Gårdbutikken er åben ' + state.openingHours + '.';
    }

    var heroHours = document.getElementById('hero-hours-note');
    var shopHours = document.getElementById('shop-opening-hours');
    var drawerHours = document.getElementById('drawer-opening-hours');
    var footerHours = document.getElementById('footer-opening-hours');
    if (heroHours) heroHours.textContent = '18 dages krogmodning, selvbetjening ' + state.openingHours + ' og betaling med MobilePay.';
    if (shopHours) shopHours.textContent = 'Åbent ' + state.openingHours;
    if (drawerHours) drawerHours.textContent = 'Åben ' + state.openingHours;
    if (footerHours) footerHours.textContent = 'Selvbetjening ' + state.openingHours;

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
        ? 'Holdet er fyldt. Skriv dig på slagtelisten.'
        : remainingCount + ' af 8 kasser tilbage. Afregnes pr. pakket kg.';
    }
    if (capacityLabel) capacityLabel.textContent = reservedCount + ' af 8 kasser reserveret';
    if (capacityRemaining) {
      capacityRemaining.textContent = isSlaughterSoldout ? 'Holdet er fyldt' : remainingCount + ' kasser tilbage';
    }
    if (capacityBar) capacityBar.setAttribute('aria-valuenow', String(reservedCount));
    if (capacityFill) {
      capacityFill.style.width = fillPercent + '%';
      capacityFill.className = 'capacity-fill' + (isSlaughterSoldout ? ' is-full' : (isSlaughterFew ? ' is-few' : ''));
    }

    if (pickupWindowEl) {
      pickupWindowEl.textContent = 'Forventet afhentning på gården: ' + state.pickupWindow + ' efter 18 dages krogmodning.';
    }

    var badgeClass = isSlaughterSoldout ? 'badge-muted' : (isSlaughterFew ? 'badge-ochre' : 'badge-green');
    if (slaughterStatusEl) {
      slaughterStatusEl.textContent = state.slaughterStatus;
      slaughterStatusEl.className = 'badge ' + badgeClass;
    }

    if (calDate1) calDate1.textContent = state.slaughterDate;
    if (calPickup1) calPickup1.textContent = 'Afhentning ' + state.pickupWindow;
    if (calStatus1) {
      calStatus1.textContent = state.slaughterStatus;
      calStatus1.className = 'badge ' + badgeClass;
    }

    if (slaughterSelect) {
      var currentSlaughterOpt = slaughterSelect.querySelector('option[value="current"]');
      if (currentSlaughterOpt) {
        currentSlaughterOpt.disabled = isSlaughterSoldout;
        currentSlaughterOpt.textContent = state.slaughterDate + ' (afhentning ' + state.pickupWindow + ')' + (isSlaughterSoldout ? ' (Udsolgt)' : '');
      }
    }

    Object.keys(state.products).forEach(function (id) {
      var prod = state.products[id];
      var meta = STATUS_META[prod.status] || STATUS_META.available;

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
          opt.textContent = prod.name + ', ' + prod.weight + ', ' + prod.price + ' (' + meta.label + ')';
        }
      }
    });

    ensureValidProductSelection();
    renderShopLists(state.shopItems);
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

  var openAdminBtn = document.getElementById('open-demo-admin');
  var floatingPillBtn = document.getElementById('floating-demo-pill');
  var floatingPillBadge = document.getElementById('floating-pill-badge');
  var closeAdminBtn = document.getElementById('close-demo-admin');
  var adminDrawer = document.getElementById('demo-admin-drawer');
  var adminBackdrop = document.getElementById('demo-admin-backdrop');
  var adminForm = document.getElementById('demo-admin-form');
  var resetAdminBtn = document.getElementById('reset-demo-admin');
  var adminStatusMsg = document.getElementById('admin-status-msg');
  var adminShopMsg = document.getElementById('admin-shop-msg');
  var adminTabs = document.querySelectorAll('[data-admin-tab]');
  var adminPanels = {
    settings: document.getElementById('admin-panel-settings'),
    shop: document.getElementById('admin-panel-shop'),
    inbox: document.getElementById('admin-panel-inbox')
  };
  var adminShopList = document.getElementById('admin-shop-list');
  var toggleAddShopBtn = document.getElementById('toggle-add-shop-item');
  var addShopForm = document.getElementById('add-shop-item-form');
  var cancelAddShopBtn = document.getElementById('cancel-add-shop-item');
  var adminInboxList = document.getElementById('admin-inbox-list');
  var adminInboxCount = document.getElementById('admin-inbox-count');
  var lastAdminOpener = null;

  function setAdminTab(tabKey) {
    var key = adminPanels[tabKey] ? tabKey : 'settings';
    adminTabs.forEach(function (tab) {
      var active = tab.getAttribute('data-admin-tab') === key;
      tab.classList.toggle('is-active', active);
      tab.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    Object.keys(adminPanels).forEach(function (panelKey) {
      if (adminPanels[panelKey]) {
        adminPanels[panelKey].hidden = panelKey !== key;
      }
    });
  }

  adminTabs.forEach(function (tab) {
    tab.addEventListener('click', function () {
      setAdminTab(tab.getAttribute('data-admin-tab'));
    });
  });

  function showShopStatus(msg) {
    if (!adminShopMsg) return;
    adminShopMsg.textContent = msg;
    adminShopMsg.hidden = false;
  }

  function renderAdminShopList() {
    if (!adminShopList) return;
    if (!currentState.shopItems.length) {
      adminShopList.innerHTML = '<li class="inbox-empty">Ingen varer i stalddørssalget. Klik på <strong>+ Tilføj vare</strong> ovenfor.</li>';
      return;
    }

    adminShopList.innerHTML = currentState.shopItems.map(function (item) {
      var isEditing = editingShopItemId === item.id;
      var badgeHtml = item.inStock
        ? '<span class="badge badge-green">På lager</span>'
        : '<span class="badge badge-muted">Udsolgt i dag</span>';
      var toggleLabel = item.inStock ? 'Meld udsolgt i dag' : 'Sæt på lager';

      var editFormHtml = isEditing
        ? '<form class="admin-shop-edit-form" data-shop-edit-form="' + escapeHtml(item.id) + '">' +
            '<div class="form-field"><label>Navn</label><input type="text" name="name" value="' + escapeHtml(item.name) + '" required></div>' +
            '<div class="admin-shop-form-grid">' +
              '<div class="form-field"><label>Pris</label><input type="text" name="price" value="' + escapeHtml(item.price) + '" required></div>' +
              '<div class="form-field"><label>Kategori</label><select name="category">' + buildCategoryOptions(item.category) + '</select></div>' +
            '</div>' +
            '<div class="form-field"><label>Kort beskrivelse</label><input type="text" name="note" value="' + escapeHtml(item.note) + '"></div>' +
            '<div class="form-field"><label>Oprindelse / sådan produceres den</label><textarea name="origin">' + escapeHtml(item.origin) + '</textarea></div>' +
            '<div class="inbox-actions">' +
              '<button type="submit" class="inbox-btn inbox-btn-confirm">Gem vare</button>' +
              '<button type="button" class="inbox-btn" data-shop-action="cancel-edit" data-shop-id="' + escapeHtml(item.id) + '">Annuller</button>' +
            '</div>' +
          '</form>'
        : '';

      return (
        '<li class="admin-shop-card" data-admin-shop-id="' + escapeHtml(item.id) + '">' +
          '<div class="admin-shop-card-head">' +
            '<div>' +
              '<div class="admin-shop-title">' + escapeHtml(item.name) + '</div>' +
              '<div class="admin-shop-meta">' + escapeHtml(item.price) + ', ' + escapeHtml(item.category) + '</div>' +
            '</div>' +
            badgeHtml +
          '</div>' +
          (item.note ? '<div class="admin-shop-meta">' + escapeHtml(item.note) + '</div>' : '') +
          '<div class="inbox-actions">' +
            '<button type="button" class="inbox-btn inbox-btn-confirm" data-shop-action="toggle" data-shop-id="' + escapeHtml(item.id) + '">' + toggleLabel + '</button>' +
            '<button type="button" class="inbox-btn" data-shop-action="edit" data-shop-id="' + escapeHtml(item.id) + '">Redigér</button>' +
            '<button type="button" class="inbox-btn" data-shop-action="delete" data-shop-id="' + escapeHtml(item.id) + '">Slet</button>' +
          '</div>' +
          editFormHtml +
        '</li>'
      );
    }).join('');
  }

  if (toggleAddShopBtn && addShopForm) {
    toggleAddShopBtn.addEventListener('click', function () {
      var willShow = addShopForm.hidden;
      addShopForm.hidden = !willShow;
      toggleAddShopBtn.setAttribute('aria-expanded', willShow ? 'true' : 'false');
      if (willShow) {
        var nameInput = document.getElementById('new-shop-name');
        if (nameInput) nameInput.focus();
      }
    });
  }

  if (cancelAddShopBtn && addShopForm && toggleAddShopBtn) {
    cancelAddShopBtn.addEventListener('click', function () {
      addShopForm.reset();
      addShopForm.hidden = true;
      toggleAddShopBtn.setAttribute('aria-expanded', 'false');
    });
  }

  if (addShopForm) {
    addShopForm.addEventListener('submit', function (event) {
      event.preventDefault();
      var nameEl = document.getElementById('new-shop-name');
      var priceEl = document.getElementById('new-shop-price');
      var catEl = document.getElementById('new-shop-category');
      var noteEl = document.getElementById('new-shop-note');
      var originEl = document.getElementById('new-shop-origin');

      var name = nameEl ? nameEl.value.trim() : '';
      var price = priceEl ? priceEl.value.trim() : '';
      if (!name || !price) return;

      var newItem = {
        id: 'vare-' + Date.now(),
        name: name,
        price: price,
        category: catEl ? catEl.value : 'Grønt & sæson',
        note: noteEl ? noteEl.value.trim() : '',
        origin: originEl ? originEl.value.trim() : '',
        inStock: true
      };

      currentState.shopItems.unshift(newItem);
      saveState(currentState);
      renderShopLists(currentState.shopItems);
      renderAdminShopList();
      addShopForm.reset();
      addShopForm.hidden = true;
      if (toggleAddShopBtn) toggleAddShopBtn.setAttribute('aria-expanded', 'false');
      showShopStatus('Varen er tilføjet til stalddørssalget.');
    });
  }

  if (adminShopList) {
    adminShopList.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-shop-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-shop-action');
      var id = btn.getAttribute('data-shop-id');

      if (action === 'toggle') {
        currentState.shopItems = currentState.shopItems.map(function (item) {
          if (item.id === id) item.inStock = !item.inStock;
          return item;
        });
        saveState(currentState);
        renderShopLists(currentState.shopItems);
        renderAdminShopList();
        showShopStatus('Lagerstatus er opdateret.');
      } else if (action === 'edit') {
        editingShopItemId = editingShopItemId === id ? null : id;
        renderAdminShopList();
      } else if (action === 'cancel-edit') {
        editingShopItemId = null;
        renderAdminShopList();
      } else if (action === 'delete') {
        currentState.shopItems = currentState.shopItems.filter(function (item) { return item.id !== id; });
        if (editingShopItemId === id) editingShopItemId = null;
        saveState(currentState);
        renderShopLists(currentState.shopItems);
        renderAdminShopList();
        showShopStatus('Varen er fjernet fra listen.');
      }
    });

    adminShopList.addEventListener('submit', function (event) {
      var form = event.target.closest('[data-shop-edit-form]');
      if (!form) return;
      event.preventDefault();
      var id = form.getAttribute('data-shop-edit-form');
      var nameVal = (form.querySelector('[name="name"]').value || '').trim();
      var priceVal = (form.querySelector('[name="price"]').value || '').trim();
      var catVal = form.querySelector('[name="category"]').value;
      var noteVal = (form.querySelector('[name="note"]').value || '').trim();
      var originVal = (form.querySelector('[name="origin"]').value || '').trim();
      if (!nameVal || !priceVal) return;

      currentState.shopItems = currentState.shopItems.map(function (item) {
        if (item.id === id) {
          item.name = nameVal;
          item.price = priceVal;
          item.category = catVal;
          item.note = noteVal;
          item.origin = originVal;
        }
        return item;
      });
      editingShopItemId = null;
      saveState(currentState);
      renderShopLists(currentState.shopItems);
      renderAdminShopList();
      showShopStatus('Varen er opdateret.');
    });
  }

  function renderInbox() {
    var pendingCount = currentInbox.filter(function (item) { return item.status !== 'confirmed'; }).length;
    if (adminInboxCount) adminInboxCount.textContent = String(currentInbox.length);
    if (floatingPillBadge) {
      floatingPillBadge.textContent = String(pendingCount);
      floatingPillBadge.hidden = pendingCount === 0;
    }

    if (!adminInboxList) return;
    if (currentInbox.length === 0) {
      adminInboxList.innerHTML = '<li class="inbox-empty">Ingen henvendelser i indbakken endnu. Prøv at reservere en kødkasse på siden <strong>Kødkasser</strong>.</li>';
      return;
    }

    adminInboxList.innerHTML = currentInbox.map(function (item) {
      var isConfirmed = item.status === 'confirmed';
      var typeLabel = item.mode === 'slagteliste' ? 'Slagteliste' : 'Reservation';
      var badgeHtml = isConfirmed
        ? '<span class="badge badge-green">Bekræftet</span>'
        : '<span class="badge badge-ochre">Afventer</span>';

      var slaughterLine = item.slaughter
        ? '<div class="inbox-meta">Slagtning: <strong>' + escapeHtml(item.slaughter) + '</strong></div>'
        : '';

      return (
        '<li class="inbox-card' + (isConfirmed ? '' : ' is-new') + '" data-inbox-id="' + escapeHtml(item.id) + '">' +
          '<div class="inbox-card-top">' +
            '<span class="inbox-name">' + escapeHtml(item.name) + '</span>' +
            badgeHtml +
          '</div>' +
          '<div class="inbox-meta">' + escapeHtml(typeLabel) + ', ' + escapeHtml(item.createdAt) + '</div>' +
          slaughterLine +
          '<div class="inbox-meta"><strong>' + escapeHtml(item.product) + '</strong></div>' +
          '<div class="inbox-meta">' + escapeHtml(item.email) + (item.phone ? ', tlf. ' + escapeHtml(item.phone) : '') + '</div>' +
          (item.notes ? '<div class="inbox-note">' + escapeHtml(item.notes) + '</div>' : '') +
          '<div class="inbox-actions">' +
            (!isConfirmed ? '<button type="button" class="inbox-btn inbox-btn-confirm" data-inbox-action="confirm" data-inbox-id="' + escapeHtml(item.id) + '">Markér bekræftet</button>' : '') +
            '<button type="button" class="inbox-btn" data-inbox-action="delete" data-inbox-id="' + escapeHtml(item.id) + '">Slet</button>' +
          '</div>' +
        '</li>'
      );
    }).join('');
  }

  if (adminInboxList) {
    adminInboxList.addEventListener('click', function (event) {
      var btn = event.target.closest('[data-inbox-action]');
      if (!btn) return;
      var action = btn.getAttribute('data-inbox-action');
      var id = btn.getAttribute('data-inbox-id');
      if (action === 'confirm') {
        currentInbox = currentInbox.map(function (item) {
          if (item.id === id) item.status = 'confirmed';
          return item;
        });
      } else if (action === 'delete') {
        currentInbox = currentInbox.filter(function (item) { return item.id !== id; });
      }
      saveInbox(currentInbox);
      renderInbox();
    });
  }

  function openAdminDrawer(initialTab) {
    if (!adminDrawer || !adminBackdrop) return;
    lastAdminOpener = document.activeElement;
    editingShopItemId = null;
    populateAdminForm(currentState);
    renderAdminShopList();
    renderInbox();
    setAdminTab(initialTab || 'settings');
    if (adminStatusMsg) adminStatusMsg.hidden = true;
    if (adminShopMsg) adminShopMsg.hidden = true;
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
    if (restoreFocus && lastAdminOpener && typeof lastAdminOpener.focus === 'function') {
      lastAdminOpener.focus();
    }
  }

  if (openAdminBtn) openAdminBtn.addEventListener('click', function () { openAdminDrawer('settings'); });
  if (floatingPillBtn) floatingPillBtn.addEventListener('click', function () { openAdminDrawer('settings'); });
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
      clearStorage();
      editingShopItemId = null;
      currentState = cloneDefaults();
      currentInbox = cloneDefaultInbox();
      applyStateToDOM(currentState);
      populateAdminForm(currentState);
      renderAdminShopList();
      renderInbox();
      if (adminStatusMsg) {
        adminStatusMsg.textContent = 'Standardindstillinger, stalddørssalg og indbakke er gendannet.';
        adminStatusMsg.hidden = false;
      }
      if (adminShopMsg) adminShopMsg.hidden = true;
    });
  }

  // Hide the floating demo button while the footer is visible so it never overlaps the footer trigger
  var siteFooter = document.querySelector('.site-footer');
  if (siteFooter && floatingPillBtn && 'IntersectionObserver' in window) {
    var footerObserver = new window.IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        floatingPillBtn.classList.toggle('is-hidden-near-footer', entry.isIntersecting);
      });
    }, { threshold: 0.05 });
    footerObserver.observe(siteFooter);
  }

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

  applyStateToDOM(currentState);
  renderInbox();

  // Pre-fill reservation form when arriving from index.html via query params
  if (reservationForm && window.URLSearchParams) {
    var params = new window.URLSearchParams(window.location.search);
    var requestedTab = params.get('tab');
    var requestedProduct = params.get('product');

    if (requestedTab === 'slagteliste') {
      setFormMode('slagteliste');
    } else if (requestedProduct && productSelect) {
      setFormMode('reservation');
      var matchingOpt = productSelect.querySelector('option[value="' + requestedProduct + '"]');
      if (matchingOpt && !matchingOpt.disabled) {
        productSelect.value = requestedProduct;
        productSelect.classList.add('is-highlighted');
        window.setTimeout(function () { productSelect.classList.remove('is-highlighted'); }, 1600);
      }
    }
  }
});
