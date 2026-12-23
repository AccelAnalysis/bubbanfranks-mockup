/* Bubba-N-Frank’s Smokehouse BBQ — Unified Site & Interactive On-Site Ordering Engine
   - Persistent store selector (Carrollton, Hampton, Portsmouth) + live America/New_York status
   - Segmented Ordering Mode Toggle ("On-Site Ordering" vs "Order on Toast") with WCAG hover/focus/tap tooltip
   - Photo-first menu catalog renderer using real local Bubba-N-Frank’s food photography
   - Item customization modal (size/combo, meats, sides, sauce, add-ons, instructions, quantity, live pricing)
   - Persistent slide-out cart drawer + interactive on-site demo checkout & confirmed receipt across every page */

(function () {
  const STORES = {
    carrollton: {
      name: "Carrollton",
      address: "15149 Carrollton Blvd., Suite 51, Carrollton, VA 23314",
      phone: "(757) 238-2148",
      tel: "tel:+17572382148",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-carrollton-15149-carrollton",
      maps: "https://www.google.com/maps/search/?api=1&query=15149+Carrollton+Blvd+Suite+51+Carrollton+VA+23314"
    },
    hampton: {
      name: "Hampton",
      address: "299 Floyd Thompson Blvd., Hampton, VA 23666",
      phone: "(757) 788-7060",
      tel: "tel:+17577887060",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-frank-smokehouse-bbq-hampton-299-floyd-thompson-drive",
      maps: "https://www.google.com/maps/search/?api=1&query=299+Floyd+Thompson+Blvd+Hampton+VA+23666"
    },
    portsmouth: {
      name: "Portsmouth",
      address: "5405 Portsmouth Blvd., Portsmouth, VA 23701",
      phone: "(757) 337-0359",
      tel: "tel:+17573370359",
      hours: "Tue–Sun 11:00 AM – 8:30 PM · Closed Mondays",
      toast: "https://order.toasttab.com/online/bubba-n-franks-smokehouse-bbq-portsmouth-5405-portsmouth-boulevard",
      maps: "https://www.google.com/maps/search/?api=1&query=5405+Portsmouth+Blvd+Portsmouth+VA+23701"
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
    if (s && STORES[s]) activeStore = s;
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

  function applyStore(key) {
    if (!STORES[key]) return;
    activeStore = key;
    try { localStorage.setItem("bnf_store", key); } catch {}
    const s = STORES[key];
    const st = getStoreStatus();

    document.querySelectorAll("[data-store-tab]").forEach(btn => {
      const isAct = btn.getAttribute("data-store-tab") === key;
      btn.classList.toggle("active", isAct);
      btn.setAttribute("aria-pressed", isAct ? "true" : "false");
    });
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
    renderCartUI();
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
        el.innerHTML = '<strong>On-Site Ordering (Interactive Preview):</strong> Customize dishes, build your bag, and preview native checkout right here.';
      } else {
        el.innerHTML = '<strong>Order on Toast (Live Today):</strong> Direct per-item pickup links to <strong>' + esc(STORES[activeStore].name) + '</strong> Toast ordering.';
      }
    });
    if (mode === "toast") {
      closeCartDrawer();
      closeItemModal();
    }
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
            '<button type="button" class="seg-btn" data-order-mode="onsite" aria-pressed="true">On-Site Ordering <span class="seg-tag">Preview</span></button>' +
            '<button type="button" class="seg-btn" data-order-mode="toast" aria-pressed="false">Order on Toast</button>' +
          '</div>' +
          '<button type="button" class="mode-info-btn" aria-label="Why two ordering modes?" aria-describedby="' + tipId + '" aria-expanded="false" data-tooltip-trigger>i</button>' +
          '<div class="mode-tooltip" id="' + tipId + '" role="tooltip">' +
            '<strong>Two Ordering Paths:</strong> "Order on Toast" links are the immediate interim step over Bubba-N-Frank’s current review-only website while Toast approves native on-site ordering. Flip to <strong>On-Site Ordering</strong> to preview the full native cart &amp; checkout experience.' +
          '</div>' +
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
        mods: summaryParts.join(" · ")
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
          '<span class="receipt-badge">Order Confirmed (Demo)</span>' +
          '<div class="receipt-num">Order #' + esc(lastReceipt.orderNumber) + '</div>' +
          '<p class="sub-note" style="margin-top:0;color:var(--ink);"><strong>' + esc(lastReceipt.guestName) + '</strong>, your smokehouse pickup preview is confirmed.</p>' +
          '<div style="margin-top:14px;padding-top:12px;border-top:1px solid rgba(15,93,112,0.2);font-size:0.88rem;display:flex;flex-direction:column;gap:6px;">' +
            '<div><strong>Pickup Location:</strong> ' + esc(lastReceipt.storeName) + '</div>' +
            '<div><strong>Address:</strong> ' + esc(lastReceipt.storeAddress) + '</div>' +
            '<div><strong>Estimated Ready:</strong> ' + esc(lastReceipt.pickupWhen) + '</div>' +
            '<div><strong>Items:</strong> ' + lastReceipt.itemCount + ' item(s) · <strong>Total: ' + money(lastReceipt.total) + '</strong></div>' +
          '</div>' +
          '<p class="sub-note" style="margin-top:12px;font-size:0.8rem;">Interactive Prototype Note: No real payment was charged and no kitchen ticket was fired. This demonstrates the native on-site ordering flow for the Bubba-N-Frank’s team.</p>' +
          '<div style="margin-top:16px;display:flex;flex-wrap:wrap;gap:10px;">' +
            '<button type="button" class="btn btn-teal btn-sm" data-start-new-order>Start Another Order</button>' +
            '<a class="btn btn-outline btn-sm" href="' + esc(s.toast) + '" target="_blank" rel="noopener">Open Live Toast Storefront &rarr;</a>' +
          '</div>' +
        '</div>'
      );
    }

    const storeBox =
      '<div class="cart-store-box">' +
        '<div class="cart-store-row">' +
          '<span style="font-size:0.82rem;font-weight:700;color:var(--teal-deep);">Pickup Store</span>' +
          '<select aria-label="Pickup store" data-cart-store-select>' +
            Object.entries(STORES).map(([k, v]) => '<option value="' + k + '"' + (k === activeStore ? ' selected' : '') + '>' + esc(v.name) + ', VA</option>').join("") +
          '</select>' +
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
          '<p class="sub-note" style="margin:0 auto 18px;max-width:30ch;">Add brisket, St. Louis ribs, chopped pork, or homemade Southern sides to preview native on-site ordering.</p>' +
          (context === "drawer" ? '<a class="btn btn-primary btn-sm" href="' + ASSET_PREFIX + 'menu/">Browse Menu with Photos</a>' : '') +
        '</div>'
      );
    }

    if (drawerView === "checkout") {
      return (
        storeBox +
        '<div class="demo-banner"><strong>Interactive Ordering Preview:</strong> Demonstrates guest pickup checkout directly on bubbanfranks.com. No real card is charged.</div>' +
        '<form data-checkout-form>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-name-' + context + '">Full Name *</label>' +
            '<input id="co-name-' + context + '" name="guestName" type="text" required placeholder="Jonathan Holman" value="Jonathan Holman">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-phone-' + context + '">Mobile Phone (for Ready Text) *</label>' +
            '<input id="co-phone-' + context + '" name="guestPhone" type="tel" required placeholder="(757) 555-0192" value="(757) 555-0192">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:12px;">' +
            '<label for="co-email-' + context + '">Email for Receipt</label>' +
            '<input id="co-email-' + context + '" name="guestEmail" type="email" placeholder="guest@example.com" value="guest@example.com">' +
          '</div>' +
          '<div class="form-field" style="margin-bottom:14px;">' +
            '<label for="co-pay-' + context + '">Payment Preview (Demo Only)</label>' +
            '<select id="co-pay-' + context + '" name="payMethod">' +
              '<option value="card">Visa ending in 4242 (Demo)</option>' +
              '<option value="apple">Apple Pay (Demo)</option>' +
              '<option value="instore">Pay at Smokehouse Counter (Demo)</option>' +
            '</select>' +
          '</div>' +
          '<div class="totals-list">' +
            '<div class="totals-row"><span>Subtotal (' + totals.count + ' items)</span><span>' + money(totals.subtotal) + '</span></div>' +
            '<div class="totals-row"><span>VA Sales &amp; Meal Tax (est.)</span><span>' + money(totals.tax) + '</span></div>' +
            '<div class="totals-row"><span>Crew Tip</span><span>' + money(totals.tip) + '</span></div>' +
            '<div class="totals-row grand"><span>Total</span><span>' + money(totals.total) + '</span></div>' +
          '</div>' +
          '<div style="display:flex;flex-direction:column;gap:8px;">' +
            '<button type="submit" class="btn btn-primary" style="width:100%;">Place Order (Demo) &middot; ' + money(totals.total) + '</button>' +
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
        '<button type="button" class="btn btn-primary" style="width:100%;" data-go-checkout>Proceed to Checkout (Preview) &rarr;</button>' +
        '<a class="text-link" style="justify-content:center;font-size:0.84rem;border:0;" href="' + esc(s.toast) + '" target="_blank" rel="noopener">Or order live on Toast (' + esc(s.name) + ') &rarr;</a>' +
      '</div>'
    );
  }

  // === RENDER CART UI (header badges, slide-out drawer, inline /order/ panel) ===
  function drawerTitle() {
    if (drawerView === "receipt" && lastReceipt) return "Order Confirmed";
    if (drawerView === "checkout" && cart.length) return "Checkout Preview";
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

  function bindOrderContainer(root) {
    if (!root) return;
    root.querySelector("[data-cart-store-select]")?.addEventListener("change", (e) => applyStore(e.target.value));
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
      lastReceipt = {
        orderNumber: "BNF-" + String(Math.floor(1000 + Math.random() * 9000)),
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

    // Store selector tabs
    document.querySelectorAll("[data-store-tab]").forEach(btn => {
      btn.addEventListener("click", () => applyStore(btn.getAttribute("data-store-tab")));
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
    applyStore(activeStore);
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

  initSite();

  // Catering inquiry form preview (/catering/)
  const cateringForm = document.querySelector("[data-catering-form]");
  if (cateringForm) {
    cateringForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const status = document.querySelector("[data-form-status]");
      if (status) {
        const name = cateringForm.querySelector('[name="name"]')?.value?.trim() || "your team";
        const guests = cateringForm.querySelector('[name="guests"]')?.value || "your group";
        status.innerHTML =
          "<strong>Inquiry preview ready for " + esc(name) + " (" + esc(guests) + " guests).</strong><br>" +
          'In production this sends straight to Bubba-N-Frank\u2019s catering team. Need immediate help today? Call <a href="tel:+17572391076" class="text-link">(757) 239-1076</a>.';
        status.classList.add("show");
        status.scrollIntoView({ behavior: "smooth", block: "nearest" });
      }
    });
  }
})();
