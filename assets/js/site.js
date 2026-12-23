/* Bubba-N-Frank's Smokehouse BBQ — Shared Interactivity
   - Persists preferred store (Carrollton, Hampton, Portsmouth)
   - Updates live open/closed hours status in America/New_York
   - Rewrites dynamic Toast ordering links to the selected store
   - Powers mobile drawer, menu category tabs, dietary filters, and catering inquiry preview */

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

  let activeKey = "carrollton";
  try {
    const saved = localStorage.getItem("bnf_store");
    if (saved && STORES[saved]) activeKey = saved;
  } catch {}

  function applyStore(key) {
    if (!STORES[key]) return;
    activeKey = key;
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
  }

  document.querySelectorAll("[data-store-tab]").forEach(btn => {
    btn.addEventListener("click", () => applyStore(btn.getAttribute("data-store-tab")));
  });
  applyStore(activeKey);

  // Header scroll state over full-bleed hero
  const header = document.querySelector(".site-header.over-hero");
  if (header) {
    const onScroll = () => header.classList.toggle("scrolled", window.scrollY > 36);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  // Mobile menu drawer
  const toggle = document.querySelector("[data-menu-toggle]");
  const drawer = document.querySelector("[data-mobile-drawer]");
  if (toggle && drawer) {
    toggle.addEventListener("click", () => {
      const open = drawer.classList.toggle("open");
      toggle.setAttribute("aria-expanded", open ? "true" : "false");
    });
    drawer.querySelectorAll("a").forEach(a => {
      a.addEventListener("click", () => {
        drawer.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      });
    });
  }

  // Menu category tabs & dietary filters
  const catBtns = document.querySelectorAll("[data-cat-tab]");
  const dietBtns = document.querySelectorAll("[data-diet-filter]");
  const cats = document.querySelectorAll("[data-menu-cat]");
  if (catBtns.length && cats.length) {
    let activeCat = "all";
    let activeDiet = "all";

    function filterMenu() {
      cats.forEach(sec => {
        const catMatch = activeCat === "all" || sec.getAttribute("data-menu-cat") === activeCat;
        if (!catMatch) {
          sec.classList.add("hidden");
          return;
        }
        let visibleRows = 0;
        sec.querySelectorAll("[data-dish-row]").forEach(row => {
          const tags = (row.getAttribute("data-diet") || "").split(" ");
          const dietMatch = activeDiet === "all" || tags.includes(activeDiet);
          row.classList.toggle("hidden", !dietMatch);
          if (dietMatch) visibleRows++;
        });
        sec.classList.toggle("hidden", visibleRows === 0);
      });
    }

    catBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        activeCat = btn.getAttribute("data-cat-tab") || "all";
        catBtns.forEach(b => b.classList.toggle("active", b === btn));
        filterMenu();
      });
    });

    dietBtns.forEach(btn => {
      btn.addEventListener("click", () => {
        activeDiet = btn.getAttribute("data-diet-filter") || "all";
        dietBtns.forEach(b => b.classList.toggle("active", b === btn));
        filterMenu();
      });
    });
  }

  // Catering inquiry form (preview handler — never submits externally)
  const catForm = document.querySelector("[data-catering-form]");
  const catStatus = document.querySelector("[data-catering-status]");
  if (catForm && catStatus) {
    catForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const fd = new FormData(catForm);
      const name = String(fd.get("name") || "").trim();
      const guests = String(fd.get("guests") || "").trim();
      const date = String(fd.get("date") || "").trim();
      catStatus.innerHTML =
        "<strong>Inquiry preview ready" + (name ? " for " + name.replace(/</g, "&lt;") : "") + ".</strong> " +
        "This mockup does not transmit live form submissions. For real catering orders" +
        (guests ? " (" + guests.replace(/</g, "&lt;") + " guests" + (date ? " on " + date.replace(/</g, "&lt;") : "") + ")" : "") +
        ", call Bubba-N-Frank's catering line directly at <a href=\"tel:+17572391076\" class=\"text-link\">(757) 239-1076</a>.";
      catStatus.classList.add("show");
      catStatus.scrollIntoView({ behavior: "smooth", block: "nearest" });
    });
  }
})();
