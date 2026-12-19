/* app.js : le site public (carte, nouveautés, avis, panier et commande) */
(function () {
  "use strict";

  const { $, $$, h, money, fmtDate, safeColor, toast } = window.U;
  const S = window.SALON;

  const store = {
    get(k, fallback) {
      try {
        const v = localStorage.getItem("mirana_" + k);
        return v == null ? fallback : JSON.parse(v);
      } catch (e) { return fallback; }
    },
    set(k, v) {
      try { localStorage.setItem("mirana_" + k, JSON.stringify(v)); } catch (e) { /* ignoré */ }
    }
  };

  const norm = (s) => String(s).normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
  const slug = (s) => norm(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

  /* ---------- Produits, construits à partir de window.MENU (config.js) ---------- */
  const GROUPS = [];
  const SECTIONS = [];   // { group, title, items: [produits] }
  const PRODUCTS = [];
  const seen = {};

  (window.MENU || []).forEach((g) => {
    GROUPS.push(g.group);
    g.sections.forEach((sec) => {
      const section = { group: g.group, title: sec.title, items: [] };
      sec.items.forEach((it) => {
        const name = it[0], price = it[1], desc = it[2] || "", opt = it[3] || {};
        const variants = price && typeof price === "object"
          ? Object.entries(price).map(([label, p]) => ({ label: label, price: Number(p) }))
          : null;
        let id = slug(sec.title + " " + name);
        seen[id] = (seen[id] || 0) + 1;
        if (seen[id] > 1) id += "-" + seen[id];
        const p = {
          id: id, group: g.group, section: sec.title, name: name, desc: desc,
          price: variants ? variants[0].price : Number(price),
          variants: variants, advance: !!opt.advance, available: opt.available !== false
        };
        PRODUCTS.push(p);
        section.items.push(p);
      });
      SECTIONS.push(section);
    });
  });

  const byId = (id) => PRODUCTS.find((p) => p.id === id);

  /* ---------- Éléments communs ---------- */
  function setupStatic() {
    document.title = S.name;
    $("#brand-name").textContent = S.shortName;
    $("#hero-title").textContent = S.name;
    $$("[data-tel]").forEach((a) => {
      a.href = "tel:" + S.phoneLink;
      if (a.hasAttribute("data-tel-show")) a.textContent = S.phoneDisplay;
    });
    $("#about-body").replaceChildren(...S.about.map((t) => h("p", {}, t)));

    const mapUrl = "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent(S.address + " " + S.shortName);
    const facts = [
      h("dt", {}, "Adresse"),
      h("dd", {}, S.address, h("br"), h("a", { href: mapUrl, target: "_blank", rel: "noopener" }, "Voir sur la carte"))
    ];
    if (S.hours && S.hours.length) {
      facts.push(
        h("dt", {}, "Horaires"),
        h("dd", {}, h("div", { class: "hours" }, S.hours.flatMap((x) => [h("span", {}, x.days), h("span", {}, x.time)])))
      );
    }
    facts.push(h("dt", {}, "Téléphone"), h("dd", {}, h("a", { href: "tel:" + S.phoneLink }, S.phoneDisplay)));
    $("#facts").replaceChildren(...facts);

    $("#footer-text").textContent = "© " + new Date().getFullYear() + " " + S.name + ", " + S.address;
    if (window.DB.mode === "local") $("#demo-banner").hidden = false;
  }

  function setupNav() {
    const nav = $("#nav"), toggle = $("#menu-toggle");
    toggle.addEventListener("click", () => {
      const open = nav.classList.toggle("open");
      toggle.setAttribute("aria-expanded", String(open));
    });
    nav.addEventListener("click", (e) => {
      if (e.target.closest("a")) {
        nav.classList.remove("open");
        toggle.setAttribute("aria-expanded", "false");
      }
    });
  }

  /* ---------- Accueil : la tasse change de boisson ---------- */
  function initHero() {
    const v = $("#hero-vessel"), cap = $("#hero-caption");
    const cups = window.HERO_CUPS || [];
    if (!cups.length) { v.hidden = true; return; }
    let i = 0;
    const show = (c) => {
      v.style.setProperty("--liquor", safeColor(c[1]));
      cap.textContent = c[0];
    };
    show(cups[0]);
    if (cups.length < 2 || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    setInterval(() => { i = (i + 1) % cups.length; show(cups[i]); }, 3200);
  }

  /* ---------- La carte ---------- */
  const ALL = "Tout le menu";
  let activeGroup = GROUPS[0];
  let query = "";

  function renderChips() {
    const box = $("#chips");
    const searching = norm(query.trim()) !== "";
    box.replaceChildren(...[...GROUPS, ALL].map((c) =>
      h("button", {
        class: "chip", type: "button",
        "aria-pressed": String(!searching && c === activeGroup),
        onclick: () => {
          activeGroup = c;
          query = "";
          $("#menu-search").value = "";
          renderChips();
          renderMenu();
        }
      }, c)));
  }

  function addButtons(p) {
    const out = !p.available;
    if (p.variants) {
      return p.variants.map((v) =>
        h("button", {
          class: "btn btn-outline btn-sm add-variant", type: "button", disabled: out,
          "aria-label": "Ajouter " + p.name + ", " + v.label + ", " + money(v.price),
          onclick: () => { addToCart(p.id, v.label); toast(p.name + " (" + v.label + ") ajouté"); }
        }, h("span", {}, v.label), h("span", { class: "add-price" }, money(v.price)), h("span", { "aria-hidden": "true" }, "+")));
    }
    return [
      h("span", { class: "dish-price" }, money(p.price)),
      h("button", {
        class: "btn btn-outline btn-sm", type: "button", disabled: out,
        "aria-label": "Ajouter " + p.name + " au panier",
        onclick: () => { addToCart(p.id); toast(p.name + " ajouté au panier"); }
      }, "Ajouter")
    ];
  }

  function dishRow(p) {
    const out = !p.available;
    return h("li", { class: "dish" + (out ? " is-out" : "") },
      h("div", { class: "dish-main" },
        h("span", { class: "dish-name" }, p.name, out && h("span", { class: "tag" }, "Épuisé")),
        p.desc && h("span", { class: "dish-desc" }, p.desc)),
      h("div", { class: "dish-actions" }, addButtons(p)));
  }

  function renderMenu() {
    const q = norm(query.trim());
    let list = SECTIONS;
    if (q) {
      list = SECTIONS
        .map((s) => Object.assign({}, s, { items: s.items.filter((p) => norm(p.name + " " + p.desc + " " + p.section).includes(q)) }))
        .filter((s) => s.items.length);
    } else if (activeGroup !== ALL) {
      list = SECTIONS.filter((s) => s.group === activeGroup);
    }

    const status = $("#menu-status");
    const count = list.reduce((n, s) => n + s.items.length, 0);
    status.textContent = q
      ? (count ? count + (count > 1 ? " produits trouvés" : " produit trouvé") : "Aucun produit ne correspond à « " + query.trim() + " ». Essayez un autre mot.")
      : "";

    const nodes = [];
    let lastGroup = null;
    list.forEach((s) => {
      if (!q && activeGroup === ALL && s.group !== lastGroup) {
        nodes.push(h("h3", { class: "group-label" }, s.group));
        lastGroup = s.group;
      }
      nodes.push(h("div", { class: "menu-group" },
        h("h3", {}, s.title),
        h("ul", { class: "dishes" }, s.items.map(dishRow))));
    });
    $("#menu").replaceChildren(...nodes);
  }

  /* ---------- Nouveautés ---------- */
  let newsAll = [];
  let newsShown = 5;

  async function loadNews() {
    try {
      newsAll = await window.DB.news.list();
    } catch (e) {
      $("#news-list").replaceChildren(h("p", { class: "error" }, "Les nouveautés ne se chargent pas pour le moment. Rechargez la page dans quelques instants."));
      return;
    }
    renderNews();
  }

  function renderNews() {
    const box = $("#news-list");
    if (!newsAll.length) {
      box.replaceChildren(h("p", { class: "empty" }, "Aucune nouveauté pour le moment. Revenez bientôt."));
      $("#news-more").hidden = true;
      return;
    }
    box.replaceChildren(...newsAll.slice(0, newsShown).map((n) =>
      h("article", { class: "news-item" },
        h("time", { datetime: new Date(n.createdAt).toISOString() }, fmtDate(n.createdAt)),
        h("div", {}, h("h3", {}, n.title), h("p", {}, n.text)))));
    $("#news-more").hidden = newsAll.length <= newsShown;
  }

  /* ---------- Avis ---------- */
  let reviews = [];
  let reviewsShown = 6;
  const starsText = (n) => "★".repeat(n) + "☆".repeat(5 - n);

  async function loadReviews() {
    try {
      reviews = await window.DB.reviews.list();
    } catch (e) {
      $("#review-list").replaceChildren(h("p", { class: "error" }, "Les avis ne se chargent pas pour le moment. Rechargez la page dans quelques instants."));
      return;
    }
    renderReviews();
  }

  function renderReviews() {
    const summary = $("#rating-summary"), list = $("#review-list");
    if (!reviews.length) {
      summary.hidden = true;
      $("#reviews-more").hidden = true;
      list.replaceChildren(h("p", { class: "empty" }, "Pas encore d'avis. Soyez le premier à écrire le vôtre."));
      return;
    }
    const avg = reviews.reduce((s, r) => s + Number(r.rating), 0) / reviews.length;
    summary.hidden = false;
    $("#rating-avg").textContent = avg.toFixed(1).replace(".", ",");
    const stars = $("#rating-stars");
    stars.textContent = starsText(Math.round(avg));
    stars.setAttribute("aria-label", "Note moyenne : " + avg.toFixed(1).replace(".", ",") + " sur 5");
    $("#rating-count").textContent = reviews.length + " avis";
    list.replaceChildren(...reviews.slice(0, reviewsShown).map((r) =>
      h("article", { class: "review" },
        h("div", { class: "review-top" },
          h("span", { class: "stars", role: "img", "aria-label": r.rating + " sur 5" }, starsText(Number(r.rating))),
          h("span", { class: "review-name" }, r.name),
          h("time", { datetime: new Date(r.createdAt).toISOString() }, fmtDate(r.createdAt))),
        h("p", {}, r.text))));
    $("#reviews-more").hidden = reviews.length <= reviewsShown;
  }

  function setupReviewForm() {
    const f = $("#review-form"), msg = $("#review-msg");
    const get = (n) => f.elements.namedItem(n);
    const say = (cls, text) => { msg.className = cls; msg.textContent = text; };

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      if (get("site").value) return; // champ piège pour les robots
      const rating = Number(get("rating").value || 0);
      const name = get("name").value.trim();
      const text = get("text").value.trim();
      if (!rating) return say("error", "Choisissez une note de 1 à 5 étoiles.");
      if (!name) return say("error", "Indiquez votre prénom.");
      if (!text) return say("error", "Écrivez un commentaire.");
      if (Date.now() - Number(store.get("last_review", 0)) < 60000) {
        return say("error", "Patientez une minute avant d'envoyer un autre avis.");
      }
      const btn = f.querySelector("button[type=submit]");
      btn.disabled = true;
      say("hint", "Envoi en cours…");
      try {
        await window.DB.reviews.add({ name: name.slice(0, 50), rating: rating, text: text.slice(0, 600) });
        store.set("last_review", Date.now());
        f.reset();
        say("ok", "Merci, votre avis est publié.");
        await loadReviews();
      } catch (err) {
        say("error", "L'avis n'a pas pu être envoyé. Vérifiez votre connexion et réessayez.");
      } finally {
        btn.disabled = false;
      }
    });
  }

  /* ---------- Panier ----------
     Clé d'une ligne : l'id du produit, ou "id|Format" (ex. « …|Tasse ») pour les produits à formats. */
  let cart = store.get("cart", {});
  if (!cart || typeof cart !== "object" || Array.isArray(cart)) cart = {};

  const keyOf = (id, variant) => (variant ? id + "|" + variant : id);

  function resolve(key) {
    const i = key.indexOf("|");
    const id = i < 0 ? key : key.slice(0, i);
    const label = i < 0 ? "" : key.slice(i + 1);
    const p = byId(id);
    if (!p || !p.available) return null;
    if (p.variants) {
      const v = p.variants.find((x) => x.label === label);
      return v ? { key: key, p: p, label: v.label, price: v.price } : null;
    }
    return label ? null : { key: key, p: p, label: "", price: p.price };
  }

  const cartEntries = () => Object.entries(cart)
    .map(([key, qty]) => { const r = resolve(key); return r && Number(qty) > 0 ? Object.assign(r, { qty: Number(qty) }) : null; })
    .filter(Boolean);

  const lineName = (e) => (e.label ? e.p.name + " (" + e.label + ")" : e.p.name);

  function addToCart(id, variant) { changeQty(keyOf(id, variant), 1); }

  function changeQty(key, delta, focusDir) {
    const next = (cart[key] || 0) + delta;
    if (next <= 0) delete cart[key]; else cart[key] = Math.min(next, 50);
    store.set("cart", cart);
    renderCart();
    if (focusDir) {
      const b = $$("#cart-items button").find((x) => x.dataset.key === key && x.dataset.dir === focusDir);
      if (b) b.focus();
    }
  }

  function renderCart() {
    const entries = cartEntries();
    const count = entries.reduce((s, e) => s + e.qty, 0);
    const total = entries.reduce((s, e) => s + e.qty * e.price, 0);
    $("#cart-count").textContent = count;
    $("#cart-total").textContent = money(total);
    $("#send-order").disabled = !entries.length;
    $("#cart-items").replaceChildren(...(entries.length
      ? entries.map((e) =>
          h("div", { class: "cart-row" },
            h("div", { class: "cart-info" },
              h("strong", {}, lineName(e)),
              h("span", {}, money(e.price)),
              e.p.advance && h("span", { class: "hint" }, "À commander la veille")),
            h("div", { class: "qty" },
              h("button", { type: "button", "data-key": e.key, "data-dir": "dec", "aria-label": "Retirer un " + lineName(e),
                onclick: () => changeQty(e.key, -1, "dec") }, "−"),
              h("span", {}, String(e.qty)),
              h("button", { type: "button", "data-key": e.key, "data-dir": "inc", "aria-label": "Ajouter un " + lineName(e),
                onclick: () => changeQty(e.key, 1, "inc") }, "+"))))
      : [h("p", { class: "empty" }, "Votre panier est vide. Ajoutez des produits depuis la carte.")]));
  }

  let lastFocus = null;
  const showView = (v) => { $("#cart-main").hidden = v !== "main"; $("#cart-done").hidden = v !== "done"; };

  function openCart() {
    lastFocus = document.activeElement;
    showView("main");
    $("#cart").classList.add("open");
    $("#cart-overlay").hidden = false;
    document.body.classList.add("no-scroll");
    setTimeout(() => $("#close-cart").focus(), 60);
  }

  function closeCart() {
    $("#cart").classList.remove("open");
    $("#cart-overlay").hidden = true;
    document.body.classList.remove("no-scroll");
    if (lastFocus && lastFocus.focus) lastFocus.focus();
  }

  /* ---------- Commande ---------- */
  function syncAddress() {
    const f = $("#order-form");
    const m = S.orderModes.find((x) => x.label === f.elements.namedItem("mode").value) || S.orderModes[0];
    $("#addr-field").hidden = !m.address;
  }

  function setupOrderForm() {
    const f = $("#order-form");
    const get = (n) => f.elements.namedItem(n);
    const msg = $("#order-msg");

    $("#mode-row").replaceChildren(...S.orderModes.map((m, i) =>
      h("label", {}, h("input", { type: "radio", name: "mode", value: m.label, checked: i === 0 }), m.label)));
    $("#mode-row").addEventListener("change", syncAddress);
    syncAddress();

    const saved = store.get("contact", {});
    get("name").value = saved.name || "";
    get("phone").value = saved.phone || "";

    f.addEventListener("submit", async (e) => {
      e.preventDefault();
      msg.textContent = "";
      if (get("site").value) return; // champ piège pour les robots
      const entries = cartEntries();
      if (!entries.length) { msg.textContent = "Votre panier est vide."; return; }
      const name = get("name").value.trim();
      const phone = get("phone").value.trim();
      const mode = S.orderModes.find((x) => x.label === get("mode").value) || S.orderModes[0];
      const address = get("address").value.trim();
      const note = get("note").value.trim();
      if (!name) { msg.textContent = "Indiquez votre nom."; return; }
      if (!/^[+\d][\d\s().-]{4,}$/.test(phone)) { msg.textContent = "Indiquez un numéro de téléphone valide, par exemple " + S.phoneDisplay + "."; return; }
      if (mode.address && !address) { msg.textContent = "Indiquez l'adresse de livraison."; return; }

      const items = entries.map((e2) => ({ id: e2.p.id, name: lineName(e2), price: e2.price, qty: e2.qty }));
      const total = items.reduce((s, i) => s + i.qty * i.price, 0);
      const btn = $("#send-order");
      btn.disabled = true;
      btn.textContent = "Envoi en cours…";
      try {
        const id = await window.DB.orders.add({
          name: name, phone: phone, mode: mode.label,
          address: mode.address ? address : "", note: note,
          items: items, total: total, status: "nouvelle"
        });
        store.set("contact", { name: name, phone: phone });
        cart = {};
        store.set("cart", cart);
        renderCart();
        get("note").value = "";
        $("#done-code").textContent = "Numéro de commande : " + String(id).slice(-6).toUpperCase();
        $("#done-text").textContent = S.confirmation;
        $("#done-demo").hidden = window.DB.mode !== "local";
        showView("done");
      } catch (err) {
        msg.textContent = "La commande n'a pas pu être envoyée. Réessayez, ou appelez le salon au " + S.phoneDisplay + ".";
      } finally {
        btn.textContent = "Envoyer la commande";
        btn.disabled = !cartEntries().length;
      }
    });
  }

  /* ---------- Démarrage ---------- */
  setupStatic();
  setupNav();
  initHero();
  renderChips();
  renderMenu();
  renderCart();
  setupOrderForm();
  setupReviewForm();

  $("#menu-search").addEventListener("input", (e) => {
    query = e.target.value;
    renderChips();
    renderMenu();
  });

  $("#open-cart").addEventListener("click", openCart);
  $("#order-site").addEventListener("click", openCart);
  $("#close-cart").addEventListener("click", closeCart);
  $("#done-close").addEventListener("click", closeCart);
  $("#cart-overlay").addEventListener("click", closeCart);
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && $("#cart").classList.contains("open")) closeCart();
  });

  $("#news-more").addEventListener("click", () => { newsShown += 5; renderNews(); });
  $("#reviews-more").addEventListener("click", () => { reviewsShown += 6; renderReviews(); });

  loadNews();
  loadReviews();
})();
