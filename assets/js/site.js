/* Bubba-N-Frank’s Smokehouse BBQ — Shared site scripts and on-site pickup ordering
   - Persistent store selector (Carrollton, Hampton, Portsmouth) + live America/New_York status
   - Segmented Ordering Mode Toggle ("On-Site Ordering" vs "Order on Toast") with WCAG hover/focus/tap tooltip
   - Photo-first menu catalog renderer using real local Bubba-N-Frank’s food photography
   - Item customization modal (size/combo, meats, sides, sauce, add-ons, instructions, quantity, live pricing)
   - Persistent slide-out bag, pickup checkout, and order confirmation across every page */

(function () {
  const STORES = {
    carrollton: {
      name: "Carrollton",
      address: "15149 Carrollton Blvd., Suite 51, Carrollton, VA 23314",
      phone: "(757) 238-2148",
      tel: "tel:+17572382148",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-carrollton-15149-carrollton",
      storeId: "carrollton",
      toastStorefrontUrl: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-carrollton-15149-carrollton",
      posRouting: {
        provider: "toast",
        restaurantGuid: null,
        revenueCenterGuid: null,
        diningOptionGuid: null,
        kitchenRouteCode: "BNF-CARROLLTON"
      },
      maps: "https://www.google.com/maps/search/?api=1&query=15149+Carrollton+Blvd+Suite+51+Carrollton+VA+23314",
      lat: 36.9334804,
      lng: -76.5259505
    },
    hampton: {
      name: "Hampton",
      address: "299 Floyd Thompson Blvd., Hampton, VA 23666",
      phone: "(757) 788-7060",
      tel: "tel:+17577887060",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-frank-smokehouse-bbq-hampton-299-floyd-thompson-drive",
      storeId: "hampton",
      toastStorefrontUrl: "https://order.toasttab.com/online/bubba-n-frank-smokehouse-bbq-hampton-299-floyd-thompson-drive",
      posRouting: {
        provider: "toast",
        restaurantGuid: null,
        revenueCenterGuid: null,
        diningOptionGuid: null,
        kitchenRouteCode: "BNF-HAMPTON"
      },
      maps: "https://www.google.com/maps/search/?api=1&query=299+Floyd+Thompson+Blvd+Hampton+VA+23666",
      lat: 37.0857291,
      lng: -76.3962115
    },
    portsmouth: {
      name: "Portsmouth",
      address: "5405 Portsmouth Blvd., Portsmouth, VA 23701",
      phone: "(757) 337-0359",
      tel: "tel:+17573370359",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-portsmouth-5405-portsmouth-boulevard",
      storeId: "portsmouth",
      toastStorefrontUrl: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-portsmouth-5405-portsmouth-boulevard",
      posRouting: {
        provider: "toast",
        restaurantGuid: null,
        revenueCenterGuid: null,
        diningOptionGuid: null,
        kitchenRouteCode: "BNF-PORTSMOUTH"
      },
      maps: "https://www.google.com/maps/search/?api=1&query=5405+Portsmouth+Blvd+Portsmouth+VA+23701",
      lat: 36.8187938,
      lng: -76.3774785
    }
  };

  // Detect relative prefix from site.js script tag (./, ../, ../../)
  const scriptEl = document.querySelector('script[src*="assets/js/site.js"]');
  const scriptSrc = scriptEl ? scriptEl.getAttribute("src") : "./assets/js/site.js";
  const ASSET_PREFIX = scriptSrc.split("assets/js/site.js")[0];
  const IMG_MENU_DIR = ASSET_PREFIX + "assets/img/menu/";

  const VA_TAX_RATE = 0.103; // 10.3% VA combined sales + local meals tax estimate

  const money = (n) => "$" + (Math.round(n * 100) / 100).toFixed(2);
  const esc = (s) => String(s || "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function getStoreStatus() {
    try {
      const now = new Date();
      const parts = new Intl.DateTimeFormat("en-US", {
        timeZone: "America/New_York",
        weekday: "short",
        hour: "numeric",
        minute: "numeric",
        hour12: false
      }).formatToParts(now);
      const day = parts.find(p => p.type === "weekday")?.value || "";
      const hr = parseInt(parts.find(p => p.type === "hour")?.value || "12", 10);
      const min = parseInt(parts.find(p => p.type === "minute")?.value || "0", 10);
      const mins = hr * 60 + min;
      if (day === "Mon") return { open: false, label: "Closed Mondays · Opens Tue 11:00 AM" };
      if (mins >= 660 && mins < 1230) return { open: true, label: "Open today until 8:30 PM · Pickup & Dine-In" };
      if (mins < 660) return { open: false, label: "Opens today at 11:00 AM · Pickup & Dine-In" };
      return { open: false, label: "Closed now · Open Tue–Sun 11:00 AM – 8:30 PM" };
    } catch {
      return { open: true, label: "Open Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays" };
    }
  }

  // Persisted State
  let activeStore = "carrollton";
  let storeChosen = false; // true once a store has been saved in localStorage
  const STORE_KEYS = ["carrollton", "hampton", "portsmouth"];
  let orderMode = "onsite"; // "onsite" | "toast"
  let cart = [];
  let cartMeta = {
    pickupWhen: "ASAP (~20–25 min)",
    utensils: true,
    tipMode: "15", // "0" | "10" | "15" | "20" | "custom"
    customTip: 0
  };
  let drawerView = "cart"; // "cart" | "checkout" | "receipt"
  let lastReceipt = null;

  try {
    const s = localStorage.getItem("bnf_store");
    if (s && STORES[s]) { activeStore = s; storeChosen = true; }
    const m = localStorage.getItem("bnf_order_mode");
    if (m === "onsite" || m === "toast") orderMode = m;
    const c = JSON.parse(localStorage.getItem("bnf_cart") || "[]");
    if (Array.isArray(c)) cart = c;
    const cm = JSON.parse(localStorage.getItem("bnf_cart_meta") || "null");
    if (cm && typeof cm === "object") cartMeta = { ...cartMeta, ...cm };
  } catch {}

  function saveCart() {
    try {
      localStorage.setItem("bnf_cart", JSON.stringify(cart));
      localStorage.setItem("bnf_cart_meta", JSON.stringify(cartMeta));
    } catch {}
  }

  function applyStore(key, opts) {
    if (!STORES[key]) return;
    const persist = !opts || opts.persist !== false;
    const prev = activeStore;
    activeStore = key;
    if (persist) {
      storeChosen = true;
      try { localStorage.setItem("bnf_store", key); } catch {}
    }
    const s = STORES[key];
    const st = getStoreStatus();

    document.querySelectorAll("[data-store-address]").forEach(el => { el.textContent = s.address; });
    document.querySelectorAll("[data-store-phone]").forEach(el => {
      el.textContent = s.phone;
      if (el.tagName === "A") el.setAttribute("href", s.tel);
    });
    document.querySelectorAll("[data-store-name]").forEach(el => { el.textContent = s.name; });
    document.querySelectorAll("[data-store-status]").forEach(el => {
      el.innerHTML = '<span class="status-dot' + (st.open ? '' : ' closed') + '"></span>' + st.label;
    });
    document.querySelectorAll("[data-toast-link]").forEach(el => {
      el.setAttribute("href", s.toast);
    });
    document.querySelectorAll("[data-maps-link]").forEach(el => {
      el.setAttribute("href", s.maps);
    });
    applyOrderNowCtas();
    const cbStore = document.querySelector("[data-cb-store]");
    if (cbStore) cbStore.value = key;
    const cbAddr = document.querySelector("[data-cb-store-address]");
    if (cbAddr) cbAddr.textContent = s.address;
    syncGateSelection();
    renderCartUI();
    if (persist && prev !== key) {
      document.dispatchEvent(new CustomEvent("bnf:storechange", { detail: { store: key } }));
    }
  }

  // Keep every open tab in sync with the single saved store.
  window.addEventListener("storage", (e) => {
    if (e.key === "bnf_store" && e.newValue && STORES[e.newValue]) {
      storeChosen = true;
      applyStore(e.newValue, { persist: false });
      if (gateOpen && !gateRequired) closeStoreGate();
    }
  });

  // "Order Now" / pickup CTAs: route straight to the selected store's Toast storefront in Toast mode,
  // and back to the on-site /order/ page in On-Site Ordering mode.
  function applyOrderNowCtas() {
    const toastUrl = STORES[activeStore].toastStorefrontUrl || STORES[activeStore].toast;
    document.querySelectorAll("[data-order-now-cta]").forEach(el => {
      if (!el.hasAttribute("data-onsite-href")) el.setAttribute("data-onsite-href", el.getAttribute("href") || "");
      if (orderMode === "toast") {
        el.setAttribute("href", toastUrl);
        el.setAttribute("target", "_blank");
        el.setAttribute("rel", "noopener noreferrer");
        el.setAttribute("data-cta-target", "toast");
      } else {
        el.setAttribute("href", el.getAttribute("data-onsite-href"));
        el.removeAttribute("target");
        el.removeAttribute("rel");
        el.setAttribute("data-cta-target", "onsite");
      }
    });
    // Catering "inquiry" anchors jump to whichever catering form the active phase shows.
    document.querySelectorAll('a[href="#inquiry"], a[href="#catering-builder"]').forEach(el => {
      el.setAttribute("href", orderMode === "toast" ? "#inquiry" : "#catering-builder");
    });
  }

  function applyOrderMode(mode) {
    if (mode !== "onsite" && mode !== "toast") return;
    orderMode = mode;
    try { localStorage.setItem("bnf_order_mode", mode); } catch {}
    document.body.setAttribute("data-order-mode", mode);
    document.querySelectorAll("button[data-order-mode]").forEach(btn => {
      const isAct = btn.getAttribute("data-order-mode") === mode;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
    document.querySelectorAll("[data-mode-summary]").forEach(el => {
      if (mode === "onsite") {
        el.innerHTML = '<strong>Order Pickup:</strong> Customize your favorites, add them to your bag, and check out right here.';
      } else {
        el.innerHTML = '<strong>Order on Toast (Live Today):</strong> Direct per-item pickup links to <strong>' + esc(STORES[activeStore].name) + '</strong> Toast ordering.';
      }
    });
    if (mode === "toast") {
      closeCartDrawer();
      closeItemModal();
    }
    applyOrderNowCtas();
  }

  // Toast notification helper
  let toastTimer = null;
  function showToast(msg) {
    let el = document.getElementById("bnf-toast");
    if (!el) {
      el = document.createElement("div");
      el.id = "bnf-toast";
      el.className = "bnf-toast";
      el.setAttribute("role", "status");
      el.setAttribute("aria-live", "polite");
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  // Inject Header Cart Button if missing on any page
  function ensureHeaderCartButton() {
    const actions = document.querySelector(".header-actions");
    if (!actions || actions.querySelector("[data-open-cart]")) return;
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "cart-btn";
    btn.setAttribute("data-open-cart", "");
    btn.setAttribute("aria-label", "Open order bag");
    btn.innerHTML = '<svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z"/><line x1="3" y1="6" x2="21" y2="6"/><path d="M16 10a4 4 0 0 1-8 0"/></svg><span class="cart-label">Bag</span><span class="cart-badge empty" data-cart-count>0</span>';
    actions.insertBefore(btn, actions.firstChild);
  }

  // Floating top-right preview switcher (outside the site header, on every page)
  function ensurePreviewSwitcher() {
    if (document.querySelector(".preview-switcher")) return;
    const bar = document.createElement("div");
    bar.className = "preview-switcher";
    bar.setAttribute("role", "region");
    bar.setAttribute("aria-label", "Website preview: ordering mode");
    bar.innerHTML =
      '<div class="preview-switcher-inner">' +
        '<span class="preview-switcher-label">Preview</span>' +
        '<div data-ordering-toggle-mount></div>' +
      '</div>';
    document.body.insertBefore(bar, document.body.firstChild);
  }

  // Build Segmented Mode Toggle + WCAG Hover/Focus/Tap Tooltip
  function hydrateModeToggles() {
    document.querySelectorAll("[data-ordering-toggle-mount]").forEach((mount, idx) => {
      const tipId = "bnf-mode-tooltip-" + idx;
      mount.innerHTML =
        '<div class="mode-toggle-wrap" data-tooltip-wrap>' +
          '<div class="segmented-control" role="group" aria-label="Ordering experience mode" aria-describedby="' + tipId + '">' +
            '<button type="button" class="seg-btn" data-order-mode="onsite" aria-pressed="true"><span class="seg-phase">Phase 2</span><span class="seg-sep" aria-hidden="true">·</span>On-Site Ordering</button>' +
            '<button type="button" class="seg-btn" data-order-mode="toast" aria-pressed="false"><span class="seg-phase">Phase 1</span><span class="seg-sep" aria-hidden="true">·</span>Order on Toast</button>' +
          '</div>' +
          '<button type="button" class="mode-info-btn" aria-label="Why two ordering modes?" aria-describedby="' + tipId + '" aria-expanded="false" data-tooltip-trigger>i</button>' +
          '<div class="mode-tooltip" id="' + tipId + '" role="tooltip">' +
            '<strong>Phase 1 · Order on Toast:</strong> Launches right away with direct Order on Toast links on every menu item and Order Now button, plus the standard catering inquiry form.<br><strong>Phase 2 · On-Site Ordering:</strong> Native on-site pickup ordering with a bag, routed to each store, plus the interactive Online Catering Order Builder, once Toast API and pricing are connected.</div>' +
        '</div>';

      const wrap = mount.querySelector("[data-tooltip-wrap]");
      const trigger = mount.querySelector("[data-tooltip-trigger]");
      if (wrap && trigger) {
        trigger.addEventListener("click", (e) => {
          e.stopPropagation();
          const open = wrap.classList.toggle("tooltip-open");
          trigger.setAttribute("aria-expanded", open ? "true" : "false");
        });
      }
    });

    document.querySelectorAll("button[data-order-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        applyOrderMode(btn.getAttribute("data-order-mode"));
      });
    });

    document.addEventListener("click", (e) => {
      document.querySelectorAll("[data-tooltip-wrap].tooltip-open").forEach(w => {
        if (!w.contains(e.target)) {
          w.classList.remove("tooltip-open");
          const t = w.querySelector("[data-tooltip-trigger]");
          if (t) t.setAttribute("aria-expanded", "false");
        }
      });
    });
  }

  // Render Menu Card HTML
  function renderMenuCard(item) {
    const toastUrl = STORES[activeStore].toast;
    const dietAttr = (item.diet || []).join(" ");
    return (
      '<article class="menu-card" data-menu-card data-cat="' + esc(item.category) + '" data-diet="' + esc(dietAttr) + '">' +
        '<div class="menu-card-media">' +
          '<img src="' + IMG_MENU_DIR + esc(item.photo) + '" alt="' + esc(item.name) + ' at Bubba-N-Frank’s Smokehouse BBQ" loading="lazy">' +
        '</div>' +
        '<div class="menu-card-body">' +
          '<div class="menu-card-top">' +
            '<h3 class="menu-card-title">' + esc(item.name) + '</h3>' +
            '<span class="price">' + money(item.price) + '</span>' +
          '</div>' +
          '<p class="menu-card-desc">' + esc(item.desc) + '</p>' +
          '<div class="menu-card-actions">' +
            '<button type="button" class="btn btn-primary menu-card-btn action-onsite" data-customize-item="' + esc(item.id) + '">Add to Order</button>' +
            '<a class="btn btn-outline-teal menu-card-btn action-toast" href="' + esc(toastUrl) + '" target="_blank" rel="noopener" data-toast-link>Order on Toast &rarr;</a>' +
          '</div>' +
        '</div>' +
      '</article>'
    );
  }

  // Hydrate Full Menu Catalog (/menu/)
  function hydrateMenuCatalog() {
    const mount = document.querySelector("[data-menu-catalog]");
    if (!mount || !window.BNF_MENU || !window.BNF_CATEGORIES) return;

    const catNotes = {
      entrees: "Dinners & platters include 2 homemade Southern sides and 4 golden hushpuppies.",
      sandwiches: "Make any sandwich a combo with 1 Southern side and a drink.",
      burgers: "Smoked half-pound burgers and hardwood-smoked jumbo wings.",
      specialties: "Smokehouse favorites, Virginia Brunswick stew, and fresh salads.",
      sides: "Homemade Southern sides, crisp golden hushpuppies, and scratch desserts.",
      family: "Feed the whole table with Family Packs and take-home Smoker Pints."
    };

    const cats = window.BNF_CATEGORIES.filter(c => c.id !== "all");
    mount.innerHTML = cats.map(cat => {
      const items = window.BNF_MENU.filter(i => i.category === cat.id);
      return (
        '<div class="menu-category" data-menu-cat="' + esc(cat.id) + '">' +
          '<div class="menu-cat-head">' +
            '<h2>' + esc(cat.label) + '</h2>' +
            '<span class="sub-note" style="margin:0;">' + esc(catNotes[cat.id] || "") + '</span>' +
          '</div>' +
          '<div class="menu-grid">' + items.map(renderMenuCard).join("") + '</div>' +
        '</div>'
      );
    }).join("");
  }

  // Hydrate Featured Quick-Order Dishes (/ and /order/)
  function hydrateFeaturedMenus() {
    document.querySelectorAll("[data-featured-menu]").forEach(mount => {
      if (!window.BNF_MENU) return;
      const limit = parseInt(mount.getAttribute("data-featured-menu") || "6", 10);
      const featured = window.BNF_MENU.filter(i => i.featured).slice(0, limit);
      mount.innerHTML = '<div class="menu-grid">' + featured.map(renderMenuCard).join("") + '</div>';
    });
  }

  // === ITEM CUSTOMIZATION MODAL ===
  let activeModalItem = null;
  let modalState = null;

  function ensureModalDOM() {
    if (document.getElementById("bnf-modal-backdrop")) return;
    const el = document.createElement("div");
    el.id = "bnf-modal-backdrop";
    el.className = "bnf-modal-backdrop";
    el.setAttribute("role", "dialog");
    el.setAttribute("aria-modal", "true");
    el.setAttribute("aria-labelledby", "bnf-modal-title");
    el.innerHTML = '<div class="bnf-modal" id="bnf-modal-box"></div>';
    el.addEventListener("click", (e) => { if (e.target === el) closeItemModal(); });
    document.body.appendChild(el);
  }

  function openItemModal(itemId) {
    if (!window.BNF_MENU) return;
    const item = window.BNF_MENU.find(i => i.id === itemId);
    if (!item) return;
    ensureModalDOM();
    activeModalItem = item;
    const opts = item.options || {};
    modalState = {
      sizeIdx: 0,
      meats: opts.chooseMeats ? ["Smoked Beef Brisket", "St. Louis Pork Ribs"].slice(0, opts.chooseMeats) : [],
      sides: opts.chooseSides && !opts.sidesOptional ? ["Mac & Cheese", "Collard Greens"].slice(0, opts.chooseSides) : [],
      sauce: opts.chooseSauce ? "Eastern NC Vinegar" : "",
      addons: [],
      notes: "",
      qty: 1
    };
    renderModalContent();
    const bd = document.getElementById("bnf-modal-backdrop");
    bd.classList.add("open");
    document.body.style.overflow = "hidden";
    const closeBtn = bd.querySelector("[data-modal-close]");
    if (closeBtn) closeBtn.focus();
  }

  function closeItemModal() {
    const bd = document.getElementById("bnf-modal-backdrop");
    if (bd) bd.classList.remove("open");
    document.body.style.overflow = "";
    activeModalItem = null;
  }

  function calcModalUnitPrice() {
    if (!activeModalItem || !modalState) return 0;
    let p = activeModalItem.price;
    const opts = activeModalItem.options || {};
    if (opts.sizes && opts.sizes[modalState.sizeIdx]) {
      p += opts.sizes[modalState.sizeIdx].delta;
    }
    const addons = window.BNF_MODIFIERS?.addons || [];
    for (const id of modalState.addons) {
      const a = addons.find(x => x.id === id);
      if (a) p += a.price;
    }
    return Math.max(0, p);
  }

  function renderModalContent() {
    const box = document.getElementById("bnf-modal-box");
    if (!box || !activeModalItem) return;
    const item = activeModalItem;
    const opts = item.options || {};
    const mods = window.BNF_MODIFIERS || { sides: [], sauces: [], meats: [], addons: [] };
    const unit = calcModalUnitPrice();
    const total = unit * modalState.qty;

    let html =
      '<div class="bnf-modal-hero">' +
        '<img src="' + IMG_MENU_DIR + esc(item.photo) + '" alt="' + esc(item.name) + '">' +
        '<button type="button" class="bnf-modal-close" aria-label="Close customization" data-modal-close>&times;</button>' +
      '</div>' +
      '<div class="bnf-modal-body">' +
        '<div class="bnf-modal-head">' +
          '<h3 id="bnf-modal-title">' + esc(item.name) + '</h3>' +
          '<span class="price">' + money(unit) + '</span>' +
        '</div>' +
        '<p class="sub-note" style="margin-top:4px;">' + esc(item.desc) + '</p>';

    // Size / Combo options
    if (opts.sizes && opts.sizes.length) {
      html +=
        '<div class="bnf-opt-group">' +
          '<div class="bnf-opt-head"><h4>' + esc(opts.sizeLabel || "Choose Option") + '</h4><span class="bnf-opt-hint">Required · Select 1</span></div>' +
          '<div class="bnf-choice-grid">' +
            opts.sizes.map((sz, idx) => {
              const sel = modalState.sizeIdx === idx;
              const deltaStr = sz.delta === 0 ? "Included" : (sz.delta > 0 ? "+" + money(sz.delta) : "-" + money(Math.abs(sz.delta)));
              return (
                '<label class="bnf-choice' + (sel ? ' selected' : '') + '">' +
                  '<span style="display:flex;align-items:center;gap:7px;"><input type="radio" name="bnf_size" value="' + idx + '"' + (sel ? ' checked' : '') + '> ' + esc(sz.label) + '</span>' +
                  '<span class="bnf-choice-price">' + deltaStr + '</span>' +
                '</label>'
              );
            }).join("") +
          '</div>' +
        '</div>';
    }

    // Choose Meats (for Smoker's Choice)
    if (opts.chooseMeats) {
      const maxMeats = opts.chooseMeats + (modalState.sizeIdx || 0);
      html +=
        '<div class="bnf-opt-group">' +
          '<div class="bnf-opt-head"><h4>Select Smoked Meats</h4><span class="bnf-opt-hint">Choose up to ' + maxMeats + ' (' + modalState.meats.length + '/' + maxMeats + ')</span></div>' +
          '<div class="bnf-choice-grid">' +
            mods.meats.map(m => {
              const sel = modalState.meats.includes(m);
              return (
                '<label class="bnf-choice' + (sel ? ' selected' : '') + '">' +
                  '<span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" data-mod-meat="' + esc(m) + '"' + (sel ? ' checked' : '') + '> ' + esc(m) + '</span>' +
                '</label>'
              );
            }).join("") +
          '</div>' +
        '</div>';
    }

    // Choose Sides
    if (opts.chooseSides) {
      const isComboSelected = !opts.sidesOptional || modalState.sizeIdx > 0;
      if (isComboSelected) {
        html +=
          '<div class="bnf-opt-group">' +
            '<div class="bnf-opt-head"><h4>Choose Southern Sides</h4><span class="bnf-opt-hint">Pick ' + opts.chooseSides + ' (' + modalState.sides.length + '/' + opts.chooseSides + ')</span></div>' +
            '<div class="bnf-choice-grid">' +
              mods.sides.map(s => {
                const sel = modalState.sides.includes(s);
                return (
                  '<label class="bnf-choice' + (sel ? ' selected' : '') + '">' +
                    '<span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" data-mod-side="' + esc(s) + '"' + (sel ? ' checked' : '') + '> ' + esc(s) + '</span>' +
                  '</label>'
                );
              }).join("") +
            '</div>' +
          '</div>';
      }
    }

    // Choose BBQ Sauce
    if (opts.chooseSauce) {
      html +=
        '<div class="bnf-opt-group">' +
          '<div class="bnf-opt-head"><h4>House BBQ Sauce</h4><span class="bnf-opt-hint">Select 1</span></div>' +
          '<div class="bnf-choice-grid">' +
            mods.sauces.map(s => {
              const sel = modalState.sauce === s;
              return (
                '<label class="bnf-choice' + (sel ? ' selected' : '') + '">' +
                  '<span style="display:flex;align-items:center;gap:7px;"><input type="radio" name="bnf_sauce" value="' + esc(s) + '"' + (sel ? ' checked' : '') + '> ' + esc(s) + '</span>' +
                '</label>'
              );
            }).join("") +
          '</div>' +
        '</div>';
    }

    // Optional Add-Ons
    html +=
      '<div class="bnf-opt-group">' +
        '<div class="bnf-opt-head"><h4>Optional Add-Ons</h4><span class="bnf-opt-hint">Optional</span></div>' +
        '<div class="bnf-choice-grid">' +
          mods.addons.map(a => {
            const sel = modalState.addons.includes(a.id);
            return (
              '<label class="bnf-choice' + (sel ? ' selected' : '') + '">' +
                '<span style="display:flex;align-items:center;gap:7px;"><input type="checkbox" data-mod-addon="' + esc(a.id) + '"' + (sel ? ' checked' : '') + '> ' + esc(a.label) + '</span>' +
                '<span class="bnf-choice-price">+' + money(a.price) + '</span>' +
              '</label>'
            );
          }).join("") +
        '</div>' +
      '</div>' +
      '<div class="bnf-opt-group">' +
        '<div class="form-field">' +
          '<label for="bnf-mod-notes">Special Instructions</label>' +
          '<textarea id="bnf-mod-notes" rows="2" placeholder="Sauce on the side, extra pickles, well done...">' + esc(modalState.notes) + '</textarea>' +
        '</div>' +
      '</div>' +
      '</div>' +
      '<div class="bnf-modal-foot">' +
        '<div class="qty-stepper">' +
          '<button type="button" aria-label="Decrease quantity" data-modal-qty="-1">&minus;</button>' +
          '<span>' + modalState.qty + '</span>' +
          '<button type="button" aria-label="Increase quantity" data-modal-qty="1">+</button>' +
        '</div>' +
        '<button type="button" class="btn btn-primary" style="flex:1;" data-modal-add>Add to Order &middot; ' + money(total) + '</button>' +
      '</div>';

    box.innerHTML = html;

    // Bind modal listeners
    box.querySelector("[data-modal-close]")?.addEventListener("click", closeItemModal);
    box.querySelectorAll('input[name="bnf_size"]').forEach(r => {
      r.addEventListener("change", () => {
        modalState.sizeIdx = parseInt(r.value, 10);
        if (opts.chooseSides && opts.sidesOptional && modalState.sizeIdx > 0 && modalState.sides.length === 0) {
          modalState.sides = ["Fresh Cut French Fries"];
        }
        renderModalContent();
      });
    });
    box.querySelectorAll("[data-mod-meat]").forEach(cb => {
      cb.addEventListener("change", () => {
        const val = cb.getAttribute("data-mod-meat");
        const maxMeats = (opts.chooseMeats || 2) + (modalState.sizeIdx || 0);
        if (cb.checked) {
          if (modalState.meats.length >= maxMeats) modalState.meats.shift();
          modalState.meats.push(val);
        } else {
          modalState.meats = modalState.meats.filter(x => x !== val);
        }
        renderModalContent();
      });
    });
    box.querySelectorAll("[data-mod-side]").forEach(cb => {
      cb.addEventListener("change", () => {
        const val = cb.getAttribute("data-mod-side");
        const maxSides = opts.chooseSides || 1;
        if (cb.checked) {
          if (modalState.sides.length >= maxSides) modalState.sides.shift();
          modalState.sides.push(val);
        } else {
          modalState.sides = modalState.sides.filter(x => x !== val);
        }
        renderModalContent();
      });
    });
    box.querySelectorAll('input[name="bnf_sauce"]').forEach(r => {
      r.addEventListener("change", () => {
        modalState.sauce = r.value;
        renderModalContent();
      });
    });
    box.querySelectorAll("[data-mod-addon]").forEach(cb => {
      cb.addEventListener("change", () => {
        const id = cb.getAttribute("data-mod-addon");
        if (cb.checked) modalState.addons.push(id);
        else modalState.addons = modalState.addons.filter(x => x !== id);
        renderModalContent();
      });
    });
    box.querySelector("#bnf-mod-notes")?.addEventListener("input", (e) => {
      modalState.notes = e.target.value;
    });
    box.querySelectorAll("[data-modal-qty]").forEach(b => {
      b.addEventListener("click", () => {
        const d = parseInt(b.getAttribute("data-modal-qty"), 10);
        modalState.qty = Math.max(1, modalState.qty + d);
        renderModalContent();
      });
    });
    box.querySelector("[data-modal-add]")?.addEventListener("click", () => {
      const summaryParts = [];
      if (opts.sizes && opts.sizes[modalState.sizeIdx]) summaryParts.push(opts.sizes[modalState.sizeIdx].label);
      if (modalState.meats.length) summaryParts.push("Meats: " + modalState.meats.join(", "));
      if (modalState.sides.length && (!opts.sidesOptional || modalState.sizeIdx > 0)) summaryParts.push("Sides: " + modalState.sides.join(", "));
      if (modalState.sauce) summaryParts.push("Sauce: " + modalState.sauce);
      if (modalState.addons.length) {
        const names = modalState.addons.map(id => (mods.addons.find(a => a.id === id)?.label || id));
        summaryParts.push("Add: " + names.join(", "));
      }
      if (modalState.notes.trim()) summaryParts.push('Note: "' + modalState.notes.trim() + '"');

      cart.push({
        uid: Date.now().toString(36) + Math.random().toString(36).slice(2, 6),
        id: item.id,
        name: item.name,
        photo: item.photo,
        unitPrice: unit,
        qty: modalState.qty,
        mods: summaryParts.join(" · "),
        selections: {
          size: (opts.sizes && opts.sizes[modalState.sizeIdx]) ? opts.sizes[modalState.sizeIdx].label : null,
          sizePriceDelta: (opts.sizes && opts.sizes[modalState.sizeIdx]) ? (Number(opts.sizes[modalState.sizeIdx].delta) || 0) : 0,
          meats: modalState.meats.slice(),
          sides: modalState.sides.slice(),
          sauce: modalState.sauce || null,
          addons: modalState.addons.map(id => {
            const a = mods.addons.find(x => x.id === id);
            return { id: id, name: a ? a.label : id, price: a ? Number(a.price) || 0 : 0 };
          }),
          specialInstructions: modalState.notes.trim()
        }
      });
      saveCart();
      drawerView = "cart";
      closeItemModal();
      renderCartUI();
      showToast("Added " + item.name + " to your bag");
    });
  }

  // === PERSISTENT SLIDE-OUT CART DRAWER & CHECKOUT ===
  function ensureDrawerDOM() {
    if (document.getElementById("bnf-drawer")) return;
    const bd = document.createElement("div");
    bd.id = "bnf-drawer-backdrop";
    bd.className = "bnf-drawer-backdrop";
    bd.addEventListener("click", closeCartDrawer);

    const dr = document.createElement("aside");
    dr.id = "bnf-drawer";
    dr.className = "bnf-drawer";
    dr.setAttribute("role", "dialog");
    dr.setAttribute("aria-modal", "true");
    dr.setAttribute("aria-label", "Your pickup order");

    document.body.appendChild(bd);
    document.body.appendChild(dr);
  }

  function openCartDrawer(view) {
    if (orderMode === "toast") return;
    ensureDrawerDOM();
    if (view) drawerView = view;
    renderCartUI();
    document.getElementById("bnf-drawer-backdrop")?.classList.add("open");
    document.getElementById("bnf-drawer")?.classList.add("open");
    document.body.style.overflow = "hidden";
  }

  function closeCartDrawer() {
    document.getElementById("bnf-drawer-backdrop")?.classList.remove("open");
    document.getElementById("bnf-drawer")?.classList.remove("open");
    document.body.style.overflow = "";
  }

  function computeTotals() {
    const subtotal = cart.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
    const tax = subtotal * VA_TAX_RATE;
    let tip = 0;
    if (cartMeta.tipMode === "custom") tip = Math.max(0, Number(cartMeta.customTip) || 0);
    else tip = subtotal * (parseInt(cartMeta.tipMode, 10) / 100);
    const total = subtotal + tax + tip;
    return { subtotal, tax, tip, total, count: cart.reduce((s, i) => s + i.qty, 0) };
  }

  function buildOrderMarkup(context) {
    const s = STORES[activeStore];
    const totals = computeTotals();
    const pickupSlots = [
      "ASAP (~20–25 min)",
      "Today · 12:15 PM",
      "Today · 12:45 PM",
      "Today · 1:15 PM",
      "Today · 5:30 PM",
      "Today · 6:00 PM",
      "Today · 6:30 PM",
      "Today · 7:15 PM"
    ];

    if (drawerView === "receipt" && lastReceipt) {
      return (
        '<div class="receipt-card">' +
          '<span class="receipt-badge">Order Confirmed</span>' +
          '<div class="receipt-num">Order #' + esc(lastReceipt.orderNumber) + '</div>' +
          '<p class="sub-note" style="margin-top:0;color:var(--ink);"><strong>' + esc(lastReceipt.guestName) + '</strong>, your smokehouse pickup order is confirmed.</p>' +
          '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(15,93,112,0.2);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">' +
            '<div><strong>Pickup Location:</strong> ' + esc(lastReceipt.storeName) + '</div>' +
            '<div><strong>Address:</strong> ' + esc(lastReceipt.storeAddress) + '</div>' +
            '<div><strong>Estimated Ready:</strong> ' + esc(lastReceipt.pickupWhen) + '</div>' +
            '<div><strong>Items:</strong> ' + lastReceipt.itemCount + ' item(s) · <strong>Total: ' + money(lastReceipt.total) + '</strong></div>' +
          '</div>' +
          '<p class="sub-note" style="margin-top:12px;font-size:0.8rem;">Preview order — no card was charged.</p>' +
          '<div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">' +
            '<button type="button" class="btn btn-teal btn-sm" data-start-new-order>Start Another Order</button>' +
            '<a class="btn btn-outline btn-sm" href="' + esc(s.toast) + '" target="_blank" rel="noopener">Order on Toast &rarr;</a>' +
          '</div>' +
        '</div>'
      );
    }

    const storeBox =
      '<div class="cart-store-box">' +
        '<div class="cart-store-row">' +
          '<span style="font-size:0.82rem;font-weight:700;color:var(--teal-deep);">Pickup Store</span>' +
          '<span class="cart-store-current"><strong data-store-name>' + esc(s.name) + '</strong><button type="button" class="store-change-btn store-change-btn-sm" data-change-store aria-haspopup="dialog">Change Store</button></span>' +
        '</div>' +
        '<div class="cart-store-row" style="margin-bottom:4px;">' +
          '<span style="font-size:0.82rem;font-weight:700;color:var(--teal-deep);">Pickup Time</span>' +
          '<select aria-label="Pickup time" data-cart-time-select>' +
            pickupSlots.map(slot => '<option value="' + esc(slot) + '"' + (cartMeta.pickupWhen === slot ? ' selected' : '') + '>' + esc(slot) + '</option>').join("") +
          '</select>' +
        '</div>' +
        '<div style="font-size:0.79rem;color:var(--umber);">' + esc(s.address) + '</div>' +
      '</div>';

    if (cart.length === 0) {
      return (
        storeBox +
        '<div style="text-align:center;padding:34px 12px;">' +
          '<h4 style="font-family:var(--serif);font-size:1.3rem;margin-bottom:8px;">Your smokehouse bag is empty</h4>' +
          '<p class="sub-note" style="margin:0 auto 18px;max-width:30ch;">Add brisket, St. Louis ribs, chopped pork, or homemade Southern sides to start your pickup order.</p>' +
          (context === "drawer" ? '<a class="btn btn-primary btn-sm" href="' + ASSET_PREFIX + 'menu/">Browse Menu with Photos</a>' : '') +
        '</div>'
      );
    }

    if (drawerView === "checkout") {
      return (
        storeBox +
        '<div class="demo-banner">Preview checkout — no card will be charged.</div>' +
        '<form data-checkout-form>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-name-' + context + '">Full Name *</label>' +
            '<input id="co-name-' + context + '" name="guestName" type="text" required placeholder="Full name" value="Smokehouse Guest">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-phone-' + context + '">Mobile Phone (for Ready Text) *</label>' +
            '<input id="co-phone-' + context + '" name="guestPhone" type="tel" required placeholder="(757) 555-0192" value="(757) 555-0192">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-email-' + context + '">Email for Receipt</label>' +
            '<input id="co-email-' + context + '" name="guestEmail" type="email" placeholder="you@example.com" value="">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:14px;">' +
            '<label for="co-pay-' + context + '">Payment</label>' +
            '<select id="co-pay-' + context + '" name="payMethod">' +
              '<option value="card">Credit or debit card</option>' +
              '<option value="apple">Apple Pay</option>' +
              '<option value="instore">Pay at the Smokehouse Counter</option>' +
            '</select>' +
          '</div>' +
          '<div class="totals-list">' +
            '<div class="totals-row"><span>Subtotal (' + totals.count + ' items)</span><span>' + money(totals.subtotal) + '</span></div>' +
            '<div class="totals-row"><span>VA Sales &amp; Meal Tax (est.)</span><span>' + money(totals.tax) + '</span></div>' +
            '<div class="totals-row"><span>Crew Tip</span><span>' + money(totals.tip) + '</span></div>' +
            '<div class="totals-row grand"><span>Total</span><span>' + money(totals.total) + '</span></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="submit" class="btn btn-primary" style="width:100%;">Place Order &middot; ' + money(totals.total) + '</button>' +
            '<button type="button" class="btn btn-outline btn-sm" style="width:100%;" data-back-to-cart>&larr; Back to Bag</button>' +
          '</div>' +
        '</form>'
      );
    }

    // Cart items view
    const itemsHtml = cart.map(it => (
      '<div class="cart-item">' +
        '<img class="cart-item-img" src="' + IMG_MENU_DIR + esc(it.photo) + '" alt="' + esc(it.name) + '">' +
        '<div class="cart-item-info">' +
          '<div class="cart-item-top"><span>' + esc(it.name) + '</span><span class="price">' + money(it.unitPrice * it.qty) + '</span></div>' +
          (it.mods ? '<div class="cart-item-mods">' + esc(it.mods) + '</div>' : '<div class="cart-item-mods">Standard preparation</div>') +
          '<div class="cart-item-ctrl">' +
            '<div class="qty-stepper" style="height:30px;">' +
              '<button type="button" style="width:28px;height:28px;" aria-label="Decrease" data-cart-qty="' + esc(it.uid) + '" data-delta="-1">&minus;</button>' +
              '<span style="min-width:24px;font-size:0.84rem;">' + it.qty + '</span>' +
              '<button type="button" style="width:28px;height:28px;" aria-label="Increase" data-cart-qty="' + esc(it.uid) + '" data-delta="1">+</button>' +
            '</div>' +
            '<button type="button" class="cart-remove" data-cart-remove="' + esc(it.uid) + '">Remove</button>' +
          '</div>' +
        '</div>' +
      '</div>'
    )).join("");

    const tipBtns = [
      { k: "0", l: "0%" },
      { k: "10", l: "10%" },
      { k: "15", l: "15%" },
      { k: "20", l: "20%" },
      { k: "custom", l: "Custom" }
    ];

    return (
      storeBox +
      itemsHtml +
      '<label style="display:flex;align-items:center;gap:8px;font-size:0.86rem;margin:14px 0;cursor:pointer;">' +
        '<input type="checkbox" data-cart-utensils' + (cartMeta.utensils ? ' checked' : '') + ' style="accent-color:var(--teal);"> Include utensils, napkins &amp; wet wipes' +
      '</label>' +
      '<div style="font-size:0.84rem;font-weight:700;margin-top:8px;">Tip the Smokehouse Crew</div>' +
      '<div class="tip-row">' +
        tipBtns.map(t => '<button type="button" class="tip-btn' + (cartMeta.tipMode === t.k ? ' active' : '') + '" data-tip-mode="' + t.k + '">' + t.l + '</button>').join("") +
      '</div>' +
      (cartMeta.tipMode === "custom" ? '<div class="form-field" style="margin-bottom:12px;"><input type="number" min="0" step="0.50" placeholder="Enter custom tip ($)" value="' + esc(cartMeta.customTip || "") + '" data-custom-tip-input></div>' : '') +
      '<div class="totals-list">' +
        '<div class="totals-row"><span>Subtotal</span><span>' + money(totals.subtotal) + '</span></div>' +
        '<div class="totals-row"><span>VA Sales &amp; Meal Tax (10.3% est.)</span><span>' + money(totals.tax) + '</span></div>' +
        '<div class="totals-row"><span>Crew Tip</span><span>' + money(totals.tip) + '</span></div>' +
        '<div class="totals-row grand"><span>Estimated Total</span><span>' + money(totals.total) + '</span></div>' +
      '</div>' +
      '<div style="display:flex;flex-direction:column;gap:8px;">' +
        '<button type="button" class="btn btn-primary" style="width:100%;" data-go-checkout>Proceed to Checkout &rarr;</button>' +
        '<a class="text-link" style="justify-content:center;font-size:0.84rem;border:0;" href="' + esc(s.toast) + '" target="_blank" rel="noopener">Or order live on Toast (' + esc(s.name) + ') &rarr;</a>' +
      '</div>'
    );
  }

  // === RENDER CART UI (header badges, slide-out drawer, inline /order/ panel) ===
  function drawerTitle() {
    if (drawerView === "receipt" && lastReceipt) return "Order Confirmed";
    if (drawerView === "checkout" && cart.length) return "Checkout";
    return "Your Smokehouse Bag";
  }

  function renderCartUI() {
    const totals = computeTotals();
    document.querySelectorAll("[data-cart-count]").forEach(b => {
      b.textContent = String(totals.count);
      b.classList.toggle("empty", totals.count === 0);
    });

    const dr = document.getElementById("bnf-drawer");
    if (dr) {
      const prevBody = dr.querySelector(".bnf-drawer-body");
      const scrollTop = prevBody ? prevBody.scrollTop : 0;
      dr.innerHTML =
        '<div class="bnf-drawer-head">' +
          '<h3>' + drawerTitle() + '</h3>' +
          '<button type="button" class="bnf-drawer-close" aria-label="Close order bag" data-close-cart>&times;</button>' +
        '</div>' +
        '<div class="bnf-drawer-body">' + buildOrderMarkup("drawer") + '</div>';
      const nb = dr.querySelector(".bnf-drawer-body");
      if (nb) nb.scrollTop = scrollTop;
      dr.querySelector("[data-close-cart]")?.addEventListener("click", closeCartDrawer);
      bindOrderContainer(dr);
    }

    const panel = document.querySelector("[data-inline-order-panel]");
    if (panel) {
      panel.innerHTML =
        '<div class="bnf-drawer-head" style="border-radius:12px 12px 0 0;">' +
          '<h3>' + drawerTitle() + '</h3>' +
          (totals.count ? '<span class="price">' + totals.count + ' item' + (totals.count === 1 ? '' : 's') + '</span>' : '') +
        '</div>' +
        '<div class="bnf-drawer-body">' + buildOrderMarkup("inline") + '</div>';
      bindOrderContainer(panel);
    }
  }

  // === PER-STORE POS ROUTING (On-Site Ordering) ===
  // Builds a structured order payload addressed to the selected pickup store's POS routing config.
  // restaurantGuid / revenueCenterGuid / diningOptionGuid stay null until Toast Partner API access is approved.
  const round2 = (n) => Math.round(n * 100) / 100;

  function buildStoreOrderPayload(cartState, checkoutForm) {
    const state = cartState || {};
    const storeKey = state.store && STORES[state.store] ? state.store : activeStore;
    const store = STORES[storeKey];
    const lines = Array.isArray(state.items) ? state.items : cart;
    const meta = state.meta || cartMeta;

    let form = { guestName: "", guestPhone: "", guestEmail: "", payMethod: "card" };
    if (checkoutForm && typeof checkoutForm.get === "function") {
      form = {
        guestName: String(checkoutForm.get("guestName") || "").trim(),
        guestPhone: String(checkoutForm.get("guestPhone") || "").trim(),
        guestEmail: String(checkoutForm.get("guestEmail") || "").trim(),
        payMethod: String(checkoutForm.get("payMethod") || "card")
      };
    } else if (checkoutForm && typeof checkoutForm === "object") {
      form = { ...form, ...checkoutForm };
    }

    const subtotal = lines.reduce((sum, it) => sum + it.unitPrice * it.qty, 0);
    const tax = subtotal * VA_TAX_RATE;
    const tip = meta.tipMode === "custom" ? Math.max(0, Number(meta.customTip) || 0) : subtotal * (parseInt(meta.tipMode, 10) / 100 || 0);

    return {
      orderSource: "bubbanfranks.com",
      orderMode: "onsite",
      placedAt: new Date().toISOString(),
      targetStore: {
        storeId: store.storeId || storeKey,
        name: "Bubba-N-Frank's Smokehouse BBQ — " + store.name,
        address: store.address,
        phone: store.phone,
        toastStorefrontUrl: store.toastStorefrontUrl || store.toast
      },
      posRouting: { ...(store.posRouting || {}) },
      guest: { name: form.guestName, phone: form.guestPhone, email: form.guestEmail },
      fulfillment: {
        type: "pickup",
        pickupWhen: meta.pickupWhen,
        utensils: !!meta.utensils
      },
      payment: { method: form.payMethod },
      items: lines.map(it => ({
        itemId: it.id,
        name: it.name,
        quantity: it.qty,
        unitPrice: round2(it.unitPrice),
        lineTotal: round2(it.unitPrice * it.qty),
        modifiers: it.selections ? {
          size: it.selections.size,
          meats: it.selections.meats || [],
          sides: it.selections.sides || [],
          sauce: it.selections.sauce,
          addons: it.selections.addons || []
        } : { summary: it.mods || "" },
        specialInstructions: it.selections ? (it.selections.specialInstructions || "") : ""
      })),
      totals: {
        itemCount: lines.reduce((n, it) => n + it.qty, 0),
        subtotal: round2(subtotal),
        tax: round2(tax),
        tip: round2(tip),
        total: round2(subtotal + tax + tip),
        currency: "USD"
      }
    };
  }

  // Adapter: in preview, validates routing and returns a confirmation without contacting any POS.
  // To go live, replace the preview branch with the authenticated Toast Orders API call for
  // payload.posRouting.restaurantGuid.
  function submitOrderToStorePOS(payload) {
    const routed = !!(payload && payload.targetStore && payload.posRouting && payload.targetStore.storeId);
    const liveReady = !!(payload && payload.posRouting && payload.posRouting.restaurantGuid);
    return {
      ok: routed,
      status: routed ? "confirmed" : "unrouted",
      mode: liveReady ? "live" : "preview",
      storeId: payload && payload.targetStore ? payload.targetStore.storeId : null,
      kitchenRouteCode: payload && payload.posRouting ? payload.posRouting.kitchenRouteCode : null,
      payload: payload
    };
  }

  function bindOrderContainer(root) {
    if (!root) return;
    root.querySelector("[data-cart-time-select]")?.addEventListener("change", (e) => {
      cartMeta.pickupWhen = e.target.value;
      saveCart();
      renderCartUI();
    });
    root.querySelectorAll("[data-cart-qty]").forEach(btn => {
      btn.addEventListener("click", () => {
        const uid = btn.getAttribute("data-cart-qty");
        const delta = parseInt(btn.getAttribute("data-delta"), 10);
        const item = cart.find(i => i.uid === uid);
        if (!item) return;
        item.qty += delta;
        if (item.qty <= 0) cart = cart.filter(i => i.uid !== uid);
        saveCart();
        renderCartUI();
      });
    });
    root.querySelectorAll("[data-cart-remove]").forEach(btn => {
      btn.addEventListener("click", () => {
        cart = cart.filter(i => i.uid !== btn.getAttribute("data-cart-remove"));
        saveCart();
        renderCartUI();
      });
    });
    root.querySelector("[data-cart-utensils]")?.addEventListener("change", (e) => {
      cartMeta.utensils = !!e.target.checked;
      saveCart();
    });
    root.querySelectorAll("[data-tip-mode]").forEach(btn => {
      btn.addEventListener("click", () => {
        cartMeta.tipMode = btn.getAttribute("data-tip-mode");
        saveCart();
        renderCartUI();
        if (cartMeta.tipMode === "custom") {
          const inp = (root.isConnected ? root : document).querySelector("[data-custom-tip-input]");
          inp?.focus();
        }
      });
    });
    root.querySelector("[data-custom-tip-input]")?.addEventListener("change", (e) => {
      cartMeta.customTip = Math.max(0, Number(e.target.value) || 0);
      saveCart();
      renderCartUI();
    });
    root.querySelector("[data-go-checkout]")?.addEventListener("click", () => {
      if (!cart.length) return;
      drawerView = "checkout";
      renderCartUI();
    });
    root.querySelector("[data-back-to-cart]")?.addEventListener("click", () => {
      drawerView = "cart";
      renderCartUI();
    });
    root.querySelector("[data-checkout-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!cart.length) return;
      const fd = new FormData(e.target);
      const totals = computeTotals();
      const s = STORES[activeStore];
      const orderPayload = buildStoreOrderPayload({ store: activeStore, items: cart, meta: cartMeta }, fd);
      const posResult = submitOrderToStorePOS(orderPayload);
      window.BNFOrderRouter.lastPayload = orderPayload;
      window.BNFOrderRouter.lastResult = posResult;
      lastReceipt = {
        orderNumber: "BNF-" + String(Math.floor(1000 + Math.random() * 9000)),
        storeId: activeStore,
        kitchenRouteCode: posResult.kitchenRouteCode,
        guestName: String(fd.get("guestName") || "Guest").trim() || "Guest",
        storeName: s.name + ", VA",
        storeAddress: s.address,
        pickupWhen: cartMeta.pickupWhen,
        itemCount: totals.count,
        total: totals.total
      };
      cart = [];
      drawerView = "receipt";
      saveCart();
      renderCartUI();
    });
    root.querySelector("[data-start-new-order]")?.addEventListener("click", () => {
      drawerView = "cart";
      lastReceipt = null;
      renderCartUI();
      closeCartDrawer();
    });
  }

  // === GLOBAL INITIALIZATION ===
  function initSite() {
    ensurePreviewSwitcher();
    ensureHeaderCartButton();
    ensureDrawerDOM();
    hydrateModeToggles();
    hydrateMenuCatalog();
    hydrateFeaturedMenus();
    renderCateringBuilder();

    // Single store gate: "Change Store" reopens the OpenStreetMap store selector.
    document.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target.closest("[data-change-store]") : null;
      if (!t) return;
      e.preventDefault();
      openStoreGate(false);
    });

    // Header cart button(s)
    document.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const openBtn = t.closest("[data-open-cart]");
      if (openBtn) {
        e.preventDefault();
        if (drawerView === "receipt") { drawerView = "cart"; lastReceipt = null; }
        openCartDrawer();
        return;
      }
      const cust = t.closest("[data-customize-item]");
      if (cust) {
        e.preventDefault();
        openItemModal(cust.getAttribute("data-customize-item"));
      }
    });

    // Escape closes modal / drawer / tooltip
    document.addEventListener("keydown", (e) => {
      if (e.key !== "Escape") return;
      closeItemModal();
      closeCartDrawer();
      document.querySelectorAll("[data-tooltip-wrap].tooltip-open").forEach(w => w.classList.remove("tooltip-open"));
    });

    // Header scroll state over full-bleed hero
    const header = document.querySelector(".site-header.over-hero");
    if (header) {
      const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 36);
      onScroll();
      window.addEventListener("scroll", onScroll, { passive: true });
    }

    // Mobile menu drawer
    const toggle = document.querySelector("[data-menu-toggle]");
    const mDrawer = document.querySelector("[data-mobile-drawer]");
    if (toggle && mDrawer) {
      toggle.addEventListener("click", () => {
        const open = mDrawer.classList.toggle("open");
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
      });
      mDrawer.querySelectorAll("a").forEach(a => {
        a.addEventListener("click", () => {
          mDrawer.classList.remove("open");
          toggle.setAttribute("aria-expanded", "false");
        });
      });
    }

    drawerView = "cart";
    applyStore(activeStore, { persist: false });
    if (!storeChosen) openStoreGate(true);
    applyOrderMode(orderMode);
    renderCartUI();
  }

  // Menu category tabs & dietary filters (/menu/)
  const catTabs = document.querySelectorAll("[data-cat-tab]");
  const dietBtns = document.querySelectorAll("[data-diet-filter]");
  if (catTabs.length || dietBtns.length) {
    let activeCat = "all";
    let activeDiet = "all";

    function filterMenu() {
      document.querySelectorAll("[data-menu-cat]").forEach(sec => {
        const secCat = sec.getAttribute("data-menu-cat");
        const catMatch = activeCat === "all" || secCat === activeCat;
        let visibleCards = 0;
        sec.querySelectorAll("[data-menu-card]").forEach(card => {
          const diets = (card.getAttribute("data-diet") || "").split(/\s+/).filter(Boolean);
          const dietMatch = activeDiet === "all" || diets.includes(activeDiet);
          const show = catMatch && dietMatch;
          card.classList.toggle("hidden", !show);
          if (show) visibleCards++;
        });
        sec.classList.toggle("hidden", !catMatch || visibleCards === 0);
      });
    }

    catTabs.forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-cat-tab");
        catTabs.forEach(b => b.classList.toggle("active", b === btn));
        filterMenu();
      });
    });

    dietBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        activeDiet = btn.getAttribute("data-diet-filter");
        dietBtns.forEach(b => b.classList.toggle("active", b === btn));
        filterMenu();
      });
    });
  }

  // === SINGLE STORE-SELECTION GATE (Leaflet + OpenStreetMap / CARTO Voyager) ===
  // One upfront gate on first visit; reopened by any "Change Store" button. The chosen store is the
  // single source of truth (localStorage "bnf_store") for Phase 1 Toast links and Phase 2 pickup routing.
  let gateOpen = false;
  let gateRequired = false;
  let gateEl = null;
  let gateMap = null;
  let gateMarkers = {};
  let gateReturnFocus = null;
  let leafletPromise = null;
  const PIN_SVG = '<svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/></svg>';

  function loadLeaflet() {
    if (window.L) return Promise.resolve(window.L);
    if (leafletPromise) return leafletPromise;
    leafletPromise = new Promise((resolve, reject) => {
      // Resolve only once BOTH leaflet.css and leaflet.js are ready, so the map is never
      // measured or drawn before Leaflet's layout rules apply.
      let cssReady;
      const existing = document.querySelector('link[data-leaflet-css]');
      if (existing) {
        cssReady = existing.sheet ? Promise.resolve() : new Promise((res) => {
          existing.addEventListener("load", res, { once: true });
          existing.addEventListener("error", res, { once: true });
          setTimeout(res, 3000);
        });
      } else {
        cssReady = new Promise((res) => {
          const link = document.createElement("link");
          link.rel = "stylesheet";
          link.href = ASSET_PREFIX + "assets/vendor/leaflet/leaflet.css";
          link.setAttribute("data-leaflet-css", "");
          link.onload = res;
          link.onerror = res;
          document.head.appendChild(link);
          setTimeout(res, 3000);
        });
      }
      const jsReady = new Promise((res, rej) => {
        const sc = document.createElement("script");
        sc.src = ASSET_PREFIX + "assets/vendor/leaflet/leaflet.js";
        sc.onload = () => res();
        sc.onerror = () => rej(new Error("map library failed to load"));
        document.head.appendChild(sc);
      });
      Promise.all([cssReady, jsReady]).then(() => resolve(window.L), reject);
    }).catch((err) => { leafletPromise = null; throw err; });
    return leafletPromise;
  }

  // === BASEMAP PROVIDERS ===
  // Production slot: set window.BNF_MAP_CONFIG = { maptilerApiKey: "<key>" } (or
  // data-maptiler-key on the site.js <script> tag) to serve MapTiler tiles.
  // With no key, the free OpenStreetMap tile server is used. CARTO's public raster
  // tiles now answer HTTP 200 with an "API KEY REQUIRED" watermark image, so they are
  // not used. Any provider whose tiles error or never paint falls back to the next.
  const OSM_ATTRIBUTION = '&copy; <a href="https://www.openstreetmap.org/copyright" target="_blank" rel="noopener">OpenStreetMap</a> contributors';
  function maptilerKey() {
    const cfg = window.BNF_MAP_CONFIG || {};
    if (cfg.maptilerApiKey) return String(cfg.maptilerApiKey).trim();
    const tag = document.querySelector('script[src*="assets/js/site.js"][data-maptiler-key]');
    return tag ? (tag.getAttribute("data-maptiler-key") || "").trim() : "";
  }
  function basemapProviders() {
    const list = [];
    const key = maptilerKey();
    if (key) {
      const cfg = window.BNF_MAP_CONFIG || {};
      const style = cfg.maptilerStyle || "streets-v2";
      list.push({
        name: "maptiler",
        url: "https://api.maptiler.com/maps/" + encodeURIComponent(style) + "/256/{z}/{x}/{y}.png?key=" + encodeURIComponent(key),
        options: { maxZoom: 20, attribution: OSM_ATTRIBUTION + ' &copy; <a href="https://www.maptiler.com/copyright/" target="_blank" rel="noopener">MapTiler</a>' }
      });
    }
    list.push({
      name: "osm",
      url: "https://tile.openstreetmap.org/{z}/{x}/{y}.png",
      options: { maxZoom: 19, attribution: OSM_ATTRIBUTION }
    });
    return list;
  }
  let gateTiles = null;
  let gateTileWatch = null;
  function paintedTileCount() {
    if (!gateEl) return 0;
    return Array.from(gateEl.querySelectorAll("img.leaflet-tile")).filter((i) => i.complete && i.naturalWidth > 0 && i.classList.contains("leaflet-tile-loaded")).length;
  }
  let gateBasemapToken = 0;
  function useBasemap(L, index) {
    const providers = basemapProviders();
    if (!gateMap || index >= providers.length) return;
    const prov = providers[index];
    // MapTiler answers a bad or missing key with HTTP 403 whose body is still a PNG
    // ("Invalid key"), which browsers paint without firing tileerror. Check the status
    // of one tile up front and fall back to OpenStreetMap unless it is a clean 200.
    if (prov.name === "maptiler" && typeof fetch === "function") {
      const token = ++gateBasemapToken;
      const probe = prov.url.replace("{z}", "10").replace("{x}", "290").replace("{y}", "395");
      fetch(probe, { mode: "cors", cache: "no-store" }).then((r) => {
        if (token !== gateBasemapToken) return;
        if (r.ok) mountBasemap(L, index);
        else useBasemap(L, index + 1);
      }).catch(() => { if (token === gateBasemapToken) useBasemap(L, index + 1); });
      return;
    }
    gateBasemapToken++;
    mountBasemap(L, index);
  }
  function mountBasemap(L, index) {
    const providers = basemapProviders();
    if (!gateMap || index >= providers.length) return;
    const prov = providers[index];
    if (gateTiles) { gateMap.removeLayer(gateTiles); gateTiles = null; }
    clearTimeout(gateTileWatch);
    let errors = 0;
    let advanced = false;
    const layer = L.tileLayer(prov.url, Object.assign({ crossOrigin: true }, prov.options));
    const advance = (why) => {
      if (advanced || gateTiles !== layer) return;
      advanced = true;
      clearTimeout(gateTileWatch);
      if (index + 1 < providers.length) useBasemap(L, index + 1);
      else if (gateEl) gateEl.querySelector("[data-sg-map]")?.setAttribute("data-sg-basemap-failed", why);
    };
    layer.on("tileerror", () => { errors += 1; if (errors >= 2) advance("tileerror"); });
    layer.on("load", () => { if (paintedTileCount() > 0) clearTimeout(gateTileWatch); });
    gateTiles = layer;
    layer.addTo(gateMap);
    if (gateEl) gateEl.querySelector("[data-sg-map]")?.setAttribute("data-sg-basemap", prov.name);
    gateTileWatch = setTimeout(() => { if (paintedTileCount() === 0) advance("timeout"); }, 6000);
  }

  function ensureGateDOM() {
    if (gateEl) return gateEl;
    const cards = STORE_KEYS.map((k) => {
      const s = STORES[k];
      return (
        '<button type="button" class="sg-card" data-sg-card="' + k + '" aria-pressed="false">' +
          '<span class="sg-card-pin" aria-hidden="true">' + PIN_SVG + '</span>' +
          '<span class="sg-card-body">' +
            '<span class="sg-card-name">' + esc(s.name) + '</span>' +
            '<span class="sg-card-addr">' + esc(s.address) + '</span>' +
            '<span class="sg-card-meta"><span>' + esc(s.phone) + '</span><span class="sg-card-hours">' + esc(s.hours) + '</span></span>' +
          '</span>' +
          '<span class="sg-card-check" aria-hidden="true"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg></span>' +
        '</button>'
      );
    }).join("");
    const wrap = document.createElement("div");
    wrap.className = "sg-backdrop";
    wrap.id = "bnf-store-gate";
    wrap.hidden = true;
    wrap.innerHTML =
      '<div class="sg-dialog" role="dialog" aria-modal="true" aria-labelledby="bnf-sg-title" tabindex="-1">' +
        '<div class="sg-head">' +
          '<div class="sg-head-text">' +
            '<img class="sg-logo" src="' + ASSET_PREFIX + 'assets/img/bnf-logo.png" alt="">' +
            '<h2 id="bnf-sg-title">Choose Your Smokehouse</h2>' +
          '</div>' +
          '<button type="button" class="sg-close" data-sg-close aria-label="Close store selector">' +
            '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>' +
          '</button>' +
        '</div>' +
        '<div class="sg-body">' +
          '<div class="sg-map-frame"><div class="sg-map" data-sg-map role="region" aria-label="Map of Bubba-N-Frank\'s smokehouses in Hampton Roads"></div></div>' +
          '<div class="sg-cards" role="group" aria-label="Smokehouse locations">' + cards + '</div>' +
        '</div>' +
      '</div>';
    document.body.appendChild(wrap);
    gateEl = wrap;

    wrap.addEventListener("click", (e) => {
      const t = e.target instanceof Element ? e.target : null;
      if (!t) return;
      const card = t.closest("[data-sg-card]");
      if (card) { chooseStore(card.getAttribute("data-sg-card")); return; }
      if (t.closest("[data-sg-close]")) { closeStoreGate(); return; }
      if (t === wrap && !gateRequired) closeStoreGate();
    });
    wrap.addEventListener("mouseover", (e) => {
      const card = e.target instanceof Element ? e.target.closest("[data-sg-card]") : null;
      if (card) highlightStore(card.getAttribute("data-sg-card"), true);
    });
    wrap.addEventListener("mouseout", (e) => {
      const card = e.target instanceof Element ? e.target.closest("[data-sg-card]") : null;
      if (card && !card.contains(e.relatedTarget)) highlightStore(card.getAttribute("data-sg-card"), false);
    });
    wrap.addEventListener("focusin", (e) => {
      const card = e.target instanceof Element ? e.target.closest("[data-sg-card]") : null;
      if (card) highlightStore(card.getAttribute("data-sg-card"), true);
    });
    wrap.addEventListener("focusout", (e) => {
      const card = e.target instanceof Element ? e.target.closest("[data-sg-card]") : null;
      if (card) highlightStore(card.getAttribute("data-sg-card"), false);
    });
    wrap.addEventListener("keydown", (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        if (!gateRequired) closeStoreGate();
        return;
      }
      if (e.key !== "Tab") return;
      const focusables = Array.from(wrap.querySelectorAll('button:not([disabled]), [href], [tabindex]:not([tabindex="-1"])'))
        .filter((el) => el.offsetParent !== null || el === document.activeElement);
      if (!focusables.length) return;
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      if (e.shiftKey && (document.activeElement === first || document.activeElement === wrap.querySelector(".sg-dialog"))) {
        e.preventDefault(); last.focus();
      } else if (!e.shiftKey && document.activeElement === last) {
        e.preventDefault(); first.focus();
      }
    });
    return wrap;
  }

  function chooseStore(key) {
    if (!STORES[key]) return;
    applyStore(key);
    gateRequired = false;
    closeStoreGate();
    showToast("Your smokehouse: " + STORES[key].name);
  }

  function highlightStore(key, on) {
    if (!gateEl) return;
    const card = gateEl.querySelector('[data-sg-card="' + key + '"]');
    if (card) card.classList.toggle("is-hot", on);
    const m = gateMarkers[key];
    if (m && m._icon) m._icon.classList.toggle("is-hot", on);
  }

  function syncGateSelection() {
    if (!gateEl) return;
    gateEl.querySelectorAll("[data-sg-card]").forEach((c) => {
      const on = storeChosen && c.getAttribute("data-sg-card") === activeStore;
      c.classList.toggle("is-selected", on);
      c.setAttribute("aria-pressed", on ? "true" : "false");
    });
    Object.entries(gateMarkers).forEach(([k, m]) => {
      if (m._icon) m._icon.classList.toggle("is-selected", storeChosen && k === activeStore);
    });
  }

  function initGateMap(L) {
    if (gateMap || !gateEl) return;
    const el = gateEl.querySelector("[data-sg-map]");
    gateMap = L.map(el, {
      zoomControl: true,
      scrollWheelZoom: false,
      attributionControl: true,
      zoomSnap: 0.25
    });
    el.id = "bnf-store-map";
    useBasemap(L, 0);
    STORE_KEYS.forEach((k) => {
      const s = STORES[k];
      const icon = L.divIcon({
        className: "sg-pin-wrap",
        html: '<span class="sg-pin"><span class="sg-pin-dot"></span></span><span class="sg-pin-label sg-pin-label-' + k + '">' + esc(s.name) + '</span>',
        iconSize: [34, 44],
        iconAnchor: [17, 42]
      });
      const m = L.marker([s.lat, s.lng], { icon: icon, title: "Bubba-N-Frank's " + s.name, alt: "Bubba-N-Frank's " + s.name, keyboard: true, riseOnHover: true }).addTo(gateMap);
      m.on("click", () => chooseStore(k));
      m.on("keydown", (e) => {
        const oe = e.originalEvent;
        if (oe && (oe.key === "Enter" || oe.key === " ")) { oe.preventDefault(); chooseStore(k); }
      });
      m.on("mouseover", () => highlightStore(k, true));
      m.on("mouseout", () => highlightStore(k, false));
      m.on("add", () => {
        if (!m._icon) return;
        m._icon.setAttribute("aria-label", "Choose Bubba-N-Frank's " + s.name);
        m._icon.addEventListener("focus", () => highlightStore(k, true));
        m._icon.addEventListener("blur", () => highlightStore(k, false));
      });
      gateMarkers[k] = m;
    });
    syncGateSelection();
  }

  function fitGateMap() {
    if (!gateMap || !window.L) return;
    gateMap.invalidateSize(true);
    const bounds = window.L.latLngBounds(STORE_KEYS.map((k) => [STORES[k].lat, STORES[k].lng]));
    const mobile = window.innerWidth < 760;
    gateMap.fitBounds(bounds, { paddingTopLeft: [40, mobile ? 58 : 56], paddingBottomRight: [40, 64], animate: false });
  }

  function openStoreGate(required) {
    ensureGateDOM();
    gateRequired = !!required || !storeChosen;
    gateReturnFocus = document.activeElement;
    gateOpen = true;
    gateEl.hidden = false;
    gateEl.classList.toggle("is-required", gateRequired);
    document.documentElement.classList.add("sg-locked");
    syncGateSelection();
    const closeBtn = gateEl.querySelector("[data-sg-close]");
    if (closeBtn) closeBtn.hidden = gateRequired;
    requestAnimationFrame(() => {
      gateEl.classList.add("open");
      const sel = gateEl.querySelector("[data-sg-card].is-selected") || gateEl.querySelector("[data-sg-card]");
      if (sel) sel.focus({ preventScroll: true });
    });
    loadLeaflet().then((L) => {
      if (!gateOpen) return;
      initGateMap(L);
      watchGateMapSize();
      scheduleGateMapFit();
    }).catch(() => {
      gateEl.querySelector("[data-sg-map]")?.classList.add("sg-map-unavailable");
    });
  }

  function closeStoreGate() {
    if (!gateEl || !gateOpen) return;
    if (gateRequired && !storeChosen) return;
    gateOpen = false;
    gateEl.classList.remove("open");
    document.documentElement.classList.remove("sg-locked");
    setTimeout(() => { if (!gateOpen && gateEl) gateEl.hidden = true; }, 200);
    if (gateReturnFocus && typeof gateReturnFocus.focus === "function" && document.contains(gateReturnFocus)) {
      gateReturnFocus.focus({ preventScroll: true });
    }
  }

  // Re-measure after the modal's open transition, late layout (mobile browser bars,
  // fonts, rotation) and any container resize, so Leaflet never keeps a stale size.
  let gateFitTimers = [];
  function scheduleGateMapFit() {
    gateFitTimers.forEach(clearTimeout);
    gateFitTimers = [];
    const run = () => { if (gateOpen) fitGateMap(); };
    requestAnimationFrame(() => { run(); requestAnimationFrame(run); });
    [150, 400, 800].forEach((ms) => gateFitTimers.push(setTimeout(run, ms)));
  }
  let gateSizeObserver = null;
  function watchGateMapSize() {
    if (gateSizeObserver || !gateEl || typeof ResizeObserver === "undefined") return;
    const frame = gateEl.querySelector(".sg-map-frame");
    if (!frame) return;
    gateSizeObserver = new ResizeObserver(() => { if (gateOpen) fitGateMap(); });
    gateSizeObserver.observe(frame);
  }
  document.addEventListener("transitionend", (e) => {
    if (!gateOpen || !gateEl) return;
    if (e.target instanceof Element && (e.target.classList.contains("sg-dialog") || e.target.classList.contains("sg-backdrop"))) fitGateMap();
  });
  window.addEventListener("resize", () => { if (gateOpen) scheduleGateMapFit(); });
  window.addEventListener("orientationchange", () => { if (gateOpen) scheduleGateMapFit(); });

  window.BNFOrderRouter = {
    stores: STORES,
    getActiveStore: () => activeStore,
    hasChosenStore: () => storeChosen,
    openStoreGate: () => openStoreGate(false),
    getOrderMode: () => orderMode,
    getCartState: () => ({ store: activeStore, items: JSON.parse(JSON.stringify(cart)), meta: { ...cartMeta } }),
    buildStoreOrderPayload: buildStoreOrderPayload,
    buildCateringOrderPayload: buildCateringOrderPayload,
    submitOrderToStorePOS: submitOrderToStorePOS,
    lastPayload: null,
    lastResult: null
  };

  // === ONLINE CATERING ORDER BUILDER (/catering/, shown in On-Site Ordering mode) ===
  const cateringState = {
    qty: {},
    cat: "all",
    submitted: null
  };

  function cateringItems() { return Array.isArray(window.BNF_CATERING_MENU) ? window.BNF_CATERING_MENU : []; }
  function cateringSelected() {
    return cateringItems().filter(i => (cateringState.qty[i.id] || 0) > 0).map(i => ({ item: i, qty: cateringState.qty[i.id] }));
  }
  function cateringPricing(selected) {
    // Live pricing turns on automatically once every selected item has a price.
    if (!selected.length || selected.some(s => typeof s.item.price !== "number")) return null;
    const subtotal = selected.reduce((sum, s) => sum + s.item.price * s.qty, 0);
    const tax = subtotal * VA_TAX_RATE;
    return { subtotal: subtotal, tax: tax, total: subtotal + tax, deposit: (subtotal + tax) * 0.25 };
  }

  function cateringSummaryHtml() {
    const selected = cateringSelected();
    const count = selected.reduce((n, s) => n + s.qty, 0);
    const pricing = cateringPricing(selected);
    const list = selected.length
      ? '<ul class="cb-summary-list">' + selected.map(s =>
          '<li><span class="cb-summary-qty">' + s.qty + '&times;</span><span>' + esc(s.item.name) + '</span>' +
          '<button type="button" class="cb-summary-remove" data-cb-remove="' + esc(s.item.id) + '" aria-label="Remove ' + esc(s.item.name) + '">&times;</button></li>'
        ).join("") + '</ul>'
      : '<p class="sub-note" style="margin:0;">No items added yet. Use the + button beside any catering item to add it here.</p>';
    const priceBlock = pricing
      ? '<div class="totals-list" style="margin-top:14px;">' +
          '<div class="totals-row"><span>Subtotal</span><span>' + money(pricing.subtotal) + '</span></div>' +
          '<div class="totals-row"><span>Estimated Tax</span><span>' + money(pricing.tax) + '</span></div>' +
          '<div class="totals-row grand"><span>Estimated Total</span><span>' + money(pricing.total) + '</span></div>' +
          '<div class="totals-row"><span>Deposit due on acceptance (25%)</span><span>' + money(pricing.deposit) + '</span></div>' +
        '</div>'
      : (selected.length ? '<p class="cb-pricing-note">Final pricing is confirmed from our current catering price sheet.</p>' : '');
    return (
      '<div class="cb-summary-head"><h3>Catering Order Summary</h3><span class="cb-count">' + count + ' item' + (count === 1 ? '' : 's') + '</span></div>' +
      list + priceBlock
    );
  }

  function cateringConfirmHtml(c) {
    return (
      '<div class="receipt-card cb-confirm" data-cb-confirmation>' +
        '<span class="receipt-badge">Catering Order Received</span>' +
        '<div class="receipt-num">Catering Order #' + esc(c.orderNumber) + '</div>' +
        '<p class="sub-note" style="margin-top:0;color:var(--ink);"><strong>' + esc(c.name) + '</strong>, thank you! Our catering team will contact you to confirm your order and final pricing.</p>' +
        '<div class="cb-confirm-details">' +
          '<div><strong>Preparing Smokehouse:</strong> Bubba-N-Frank\'s ' + esc(c.storeName) + '</div>' +
          '<div><strong>Address:</strong> ' + esc(c.storeAddress) + '</div>' +
          '<div><strong>Event Date:</strong> ' + esc(c.eventDate) + '</div>' +
          '<div><strong>' + esc(c.fulfillment) + '</strong> &middot; ' + esc(c.guests) + ' guests</div>' +
        '</div>' +
        '<ul class="cb-summary-list" style="margin-top:12px;">' + c.items.map(it => '<li><span class="cb-summary-qty">' + it.qty + '&times;</span><span>' + esc(it.name) + '</span></li>').join("") + '</ul>' +
        '<p class="sub-note" style="margin-top:12px;font-size:0.82rem;">25% deposit due on acceptance; 3.25% service fee on credit card payments; final pricing confirmed from current catering price sheet.</p>' +
        '<div style="margin-top:16px;"><button type="button" class="btn btn-teal btn-sm" data-cb-start-over>Start Another Catering Order</button></div>' +
      '</div>'
    );
  }

  function renderCateringBuilder() {
    const mount = document.querySelector("[data-catering-builder]");
    if (!mount || !cateringItems().length) return;
    if (cateringState.submitted) {
      mount.innerHTML = '<section class="section" id="catering-builder"><div class="container" style="max-width:760px;">' + cateringConfirmHtml(cateringState.submitted) + '</div></section>';
      mount.querySelector("[data-cb-start-over]")?.addEventListener("click", () => {
        cateringState.submitted = null;
        cateringState.qty = {};
        renderCateringBuilder();
      });
      return;
    }
    const cats = window.BNF_CATERING_CATEGORIES || [];
    const tabs = '<div class="tab-bar cb-tabs" role="tablist" aria-label="Catering categories">' +
      '<button type="button" class="tab-btn' + (cateringState.cat === "all" ? " active" : "") + '" data-cb-cat="all">All Catering</button>' +
      cats.map(c => '<button type="button" class="tab-btn' + (cateringState.cat === c.id ? " active" : "") + '" data-cb-cat="' + esc(c.id) + '">' + esc(c.label) + '</button>').join("") +
      '</div>';
    const groups = cats.filter(c => cateringState.cat === "all" || cateringState.cat === c.id).map(c => {
      const items = cateringItems().filter(i => i.category === c.id);
      return (
        '<div class="cb-group" data-cb-group="' + esc(c.id) + '">' +
          '<h3 class="cb-group-title">' + esc(c.label) + '</h3>' +
          '<div class="cb-items">' + items.map(i => {
            const q = cateringState.qty[i.id] || 0;
            const priced = typeof i.price === "number";
            return (
              '<div class="cb-item' + (q > 0 ? " selected" : "") + '" data-cb-item="' + esc(i.id) + '">' +
                '<div class="cb-item-name">' + esc(i.name) + (priced ? '<span class="price cb-item-price">' + money(i.price) + '</span>' : '') + '</div>' +
                '<div class="qty-stepper cb-stepper">' +
                  '<button type="button" aria-label="Decrease ' + esc(i.name) + '" data-cb-qty="' + esc(i.id) + '" data-delta="-1"' + (q === 0 ? " disabled" : "") + '>&minus;</button>' +
                  '<span data-cb-qty-value="' + esc(i.id) + '">' + q + '</span>' +
                  '<button type="button" aria-label="Increase ' + esc(i.name) + '" data-cb-qty="' + esc(i.id) + '" data-delta="1">+</button>' +
                '</div>' +
              '</div>'
            );
          }).join("") + '</div>' +
        '</div>'
      );
    }).join("");

    mount.innerHTML =
      '<section class="section cb-section" id="catering-builder">' +
        '<div class="container">' +
          '<div class="section-head"><div>' +
            '<h2>Online Catering Order Builder</h2>' +
            '<p class="sub-note">Choose your catering favorites, tell us about your event, and our catering team will confirm your order and final pricing. Questions? Call <a href="tel:+17572391076" class="text-link">(757) 239-1076</a>.</p>' +
          '</div></div>' +
          '<div class="cb-layout">' +
            '<div class="cb-menu">' + tabs + groups + '</div>' +
            '<aside class="cb-panel">' +
              '<div class="cb-summary" data-cb-summary>' + cateringSummaryHtml() + '</div>' +
              '<form class="cb-form" data-cb-form>' +
                '<h3 class="cb-form-title">Event Details</h3>' +
                '<div class="form-field"><label for="cb-date">Event Date *</label><input id="cb-date" name="eventDate" type="date" required></div>' +
                '<div class="form-field"><label for="cb-fulfill">Pickup or Delivery *</label><select id="cb-fulfill" name="fulfillment"><option value="Pickup at Smokehouse">Pickup at Smokehouse</option><option value="Catering Delivery">Catering Delivery</option><option value="Full-Service with Staff">Full-Service with Staff</option></select></div>' +
                 '<div class="form-field"><span class="cb-field-label" id="cb-store-label">Serving Smokehouse</span><div class="cb-store-current" role="group" aria-labelledby="cb-store-label"><strong data-store-name>' + esc(STORES[activeStore].name) + ', VA</strong><button type="button" class="store-change-btn store-change-btn-sm" data-change-store aria-haspopup="dialog">Change Store</button></div><input type="hidden" name="store" data-cb-store value="' + esc(activeStore) + '"></div>' +
                '<div class="cb-store-address" data-cb-store-address>' + esc(STORES[activeStore].address) + '</div>' +
                '<div class="form-field"><label for="cb-guests">Guest Count *</label><input id="cb-guests" name="guests" type="number" min="1" required placeholder="e.g., 35"></div>' +
                '<div class="form-field"><label for="cb-name">Your Name *</label><input id="cb-name" name="name" type="text" required placeholder="Full name"></div>' +
                '<div class="form-field"><label for="cb-phone">Phone Number *</label><input id="cb-phone" name="phone" type="tel" required placeholder="(757) 555-0100"></div>' +
                '<div class="form-field"><label for="cb-email">Email Address *</label><input id="cb-email" name="email" type="email" required placeholder="you@company.com"></div>' +
                '<div class="form-field"><label for="cb-notes">Event Details &amp; Special Requests</label><textarea id="cb-notes" name="notes" rows="3" placeholder="Event location, serving time, sides to pair, dietary needs..."></textarea></div>' +
                '<p class="cb-terms">25% deposit due on acceptance; 3.25% service fee on credit card payments; final pricing confirmed from current catering price sheet.</p>' +
                '<p class="cb-form-error" data-cb-error hidden>Please add at least one catering item to your order.</p>' +
                '<button type="submit" class="btn btn-primary" style="width:100%;">Submit Catering Order</button>' +
              '</form>' +
            '</aside>' +
          '</div>' +
        '</div>' +
      '</section>';
    bindCateringBuilder(mount);
  }

  function refreshCateringSummary(mount) {
    const sum = mount.querySelector("[data-cb-summary]");
    if (sum) sum.innerHTML = cateringSummaryHtml();
    mount.querySelectorAll("[data-cb-item]").forEach(row => {
      const id = row.getAttribute("data-cb-item");
      const q = cateringState.qty[id] || 0;
      row.classList.toggle("selected", q > 0);
      const v = row.querySelector("[data-cb-qty-value]");
      if (v) v.textContent = String(q);
      const minus = row.querySelector('[data-delta="-1"]');
      if (minus) minus.disabled = q === 0;
    });
    bindCateringSummaryRemovals(mount);
  }

  function bindCateringSummaryRemovals(mount) {
    mount.querySelectorAll("[data-cb-remove]").forEach(b => {
      b.addEventListener("click", () => {
        delete cateringState.qty[b.getAttribute("data-cb-remove")];
        refreshCateringSummary(mount);
      });
    });
  }

  function bindCateringBuilder(mount) {
    mount.querySelectorAll("[data-cb-cat]").forEach(b => {
      b.addEventListener("click", () => {
        cateringState.cat = b.getAttribute("data-cb-cat");
        renderCateringBuilder();
      });
    });
    mount.querySelectorAll("[data-cb-qty]").forEach(b => {
      b.addEventListener("click", () => {
        const id = b.getAttribute("data-cb-qty");
        const d = parseInt(b.getAttribute("data-delta"), 10);
        cateringState.qty[id] = Math.max(0, (cateringState.qty[id] || 0) + d);
        if (!cateringState.qty[id]) delete cateringState.qty[id];
        refreshCateringSummary(mount);
      });
    });
    bindCateringSummaryRemovals(mount);
    mount.querySelector("[data-cb-form]")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const selected = cateringSelected();
      const err = mount.querySelector("[data-cb-error]");
      if (!selected.length) {
        if (err) err.hidden = false;
        return;
      }
      const fd = new FormData(e.target);
      const storeKey = STORES[fd.get("store")] ? String(fd.get("store")) : activeStore;
      applyStore(storeKey);
      const store = STORES[storeKey];
      const payload = buildCateringOrderPayload(selected, fd, storeKey);
      const result = submitOrderToStorePOS(payload);
      window.BNFOrderRouter.lastCateringPayload = payload;
      window.BNFOrderRouter.lastCateringResult = result;
      const d = String(fd.get("eventDate") || "");
      let dateLabel = d;
      try { if (d) dateLabel = new Date(d + "T12:00:00").toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" }); } catch {}
      cateringState.submitted = {
        orderNumber: "CAT-" + String(Math.floor(1000 + Math.random() * 9000)),
        name: String(fd.get("name") || "").trim() || "Friend",
        storeName: store.name,
        storeAddress: store.address,
        eventDate: dateLabel,
        fulfillment: String(fd.get("fulfillment") || "Pickup at Smokehouse"),
        guests: String(fd.get("guests") || ""),
        items: selected.map(s => ({ name: s.item.name, qty: s.qty }))
      };
      renderCateringBuilder();
      document.getElementById("catering-builder")?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  }

  function buildCateringOrderPayload(selected, fd, storeKey) {
    const store = STORES[storeKey] || STORES[activeStore];
    const pricing = cateringPricing(selected);
    return {
      orderSource: "bubbanfranks.com",
      orderType: "catering",
      placedAt: new Date().toISOString(),
      targetStore: {
        storeId: store.storeId,
        name: "Bubba-N-Frank's Smokehouse BBQ — " + store.name,
        address: store.address,
        phone: store.phone,
        toastStorefrontUrl: store.toastStorefrontUrl || store.toast
      },
      posRouting: { ...(store.posRouting || {}) },
      guest: {
        name: String(fd.get("name") || "").trim(),
        phone: String(fd.get("phone") || "").trim(),
        email: String(fd.get("email") || "").trim()
      },
      event: {
        eventDate: String(fd.get("eventDate") || ""),
        fulfillment: String(fd.get("fulfillment") || ""),
        guests: Number(fd.get("guests")) || 0,
        notes: String(fd.get("notes") || "").trim()
      },
      items: selected.map(s => ({
        itemId: s.item.id,
        name: s.item.name,
        category: s.item.category,
        quantity: s.qty,
        unitPrice: typeof s.item.price === "number" ? s.item.price : null
      })),
      totals: pricing ? { subtotal: round2(pricing.subtotal), tax: round2(pricing.tax), total: round2(pricing.total), depositDue: round2(pricing.deposit), currency: "USD" } : { pricingStatus: "pending_current_price_sheet", currency: "USD" },
      terms: { depositPercent: 25, creditCardServiceFeePercent: 3.25 }
    };
  }

  initSite();

  // Employment, Contact, and December Holiday Feast request forms
  function bindSimpleForm(formSel, statusSel, buildMessage, validate) {
    const form = document.querySelector(formSel);
    if (!form) return;
    const status = document.querySelector(statusSel);
    const val = (name) => { const els = [...form.querySelectorAll('[name="' + name + '"]')]; const el = els.length > 1 && els[0].type === "radio" ? els.find(x => x.checked) : els[0]; return (el?.value || "").trim(); };
    const checked = (name) => [...form.querySelectorAll('[name="' + name + '"]:checked')].map(i => i.value);
    form.addEventListener("submit", (e) => {
      e.preventDefault();
      if (!status) return;
      const data = { val, checked };
      const problem = validate ? validate(data) : "";
      if (problem || !form.checkValidity()) {
        if (!problem) { form.reportValidity(); return; }
        status.innerHTML = "<strong>" + esc(problem) + "</strong>";
        status.classList.add("show", "is-error");
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
        return;
      }
      status.classList.remove("is-error");
      status.innerHTML = buildMessage(data);
      status.classList.add("show");
      form.reset();
      status.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }

  function formatDateLabel(iso) {
    if (!iso) return "";
    const d = new Date(iso + "T12:00:00");
    return isNaN(d) ? iso : d.toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric", year: "numeric" });
  }

  bindSimpleForm("[data-employment-form]", "[data-employment-status]", ({ val, checked }) => {
    const name = val("name") || "friend";
    const positions = checked("positions");
    const loc = val("location");
    const where = loc === "Any Location" ? "any of our smokehouses" : "our " + loc + " smokehouse";
    const start = formatDateLabel(val("startDate"));
    return "<strong>Thanks, " + esc(name) + "! We've received your application.</strong><br>" +
      "You applied for " + esc(positions.length ? positions.join(", ") : "a position") + " at " + esc(where) +
      " (" + esc(val("availability")) + ")" + (start ? ", available to start " + esc(start) : "") + ". " +
      "A manager will reach out by phone or email to set up a time to talk. Welcome to the Bubba-N-Frank's family!";
  }, ({ checked }) => checked("positions").length ? "" : "Please choose at least one position of interest.");

  bindSimpleForm("[data-contact-form]", "[data-contact-status]", ({ val }) => {
    const name = val("name") || "friend";
    const loc = val("location");
    const who = loc === "General / Catering" ? "Our team" : "Our " + loc + " team";
    return "<strong>Thanks, " + esc(name) + "! Your message has been sent.</strong><br>" +
      esc(who) + " will reply about your " + esc(val("topic").toLowerCase()) + " soon. For catering or holiday feasts, you can also call <a href=\"tel:+17572391076\" class=\"text-link\">(757) 239-1076</a>.";
  });

  bindSimpleForm("[data-feast-form]", "[data-feast-status]", ({ val, checked }) => {
    const name = val("name") || "friend";
    const picks = checked("selections");
    const guests = val("guests");
    return "<strong>Thanks, " + esc(name) + "! We've received your December Holiday Feast reservation request.</strong><br>" +
      "Pickup at our " + esc(val("location")) + " smokehouse on " + esc(val("pickupDay")) + (guests ? " for about " + esc(guests) + " guests" : "") + ". " +
      (picks.length ? "Selections: " + esc(picks.join(", ")) + ". " : "") +
      "Our catering team will call you to confirm your feast and pickup time. Questions? Call <a href=\"tel:+17572391076\" class=\"text-link\">(757) 239-1076</a>.";
  });

  // Catering inquiry form preview (/catering/)
  const cateringForm = document.querySelector("[data-catering-form]");
  if (cateringForm) {
    cateringForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = document.querySelector("[data-catering-status]");
      if (status) {
        const name = cateringForm.querySelector('[name="name"]')?.value?.trim() || "your team";
        const guests = cateringForm.querySelector('[name="guests"]')?.value || "your group";
        status.innerHTML =
          "<strong>Thanks, " + esc(name) + "! We've received your catering inquiry for " + esc(guests) + " guests.</strong><br>" +
          'Our catering team will be in touch shortly to confirm the details. Need immediate help today? Call <a href="tel:+17572391076" class="text-link">(757) 239-1076</a>.';
        status.classList.add("show");
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
})();
