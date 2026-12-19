/* admin.js : espace gérant (commandes, nouveautés, avis) */
(function () {
  "use strict";

  const { $, h, money, fmtDate, fmtDateTime, toast } = window.U;
  const S = window.SALON;
  const STATUSES = ["nouvelle", "confirmée", "prête", "livrée", "annulée"];
  const code = (id) => String(id).slice(-6).toUpperCase();
  const DENIED = "Accès refusé. Connectez-vous avec l'adresse e-mail du gérant et vérifiez les règles de sécurité (voir LISEZMOI.md).";

  let orders = [];
  let signedIn = false;

  const fail = (err, fallback) => (err && err.code === "permission-denied" ? DENIED : fallback);
  const showError = (box, text) => box.replaceChildren(h("p", { class: "error" }, text));

  /* ---------- Connexion ---------- */
  function setup() {
    $("#brand-name").textContent = S.shortName;
    if (window.DB.mode === "local") $("#demo-banner").hidden = false;

    window.DB.auth.onChange((user) => {
      signedIn = !!user;
      $("#login").hidden = signedIn;
      $("#panel").hidden = !signedIn;
      $("#signout").hidden = !signedIn || window.DB.mode === "local";
      if (signedIn) { loadOrders(); }
    });

    $("#login-form").addEventListener("submit", async (e) => {
      e.preventDefault();
      const msg = $("#login-msg");
      msg.textContent = "";
      const email = $("#lg-email").value.trim();
      const pass = $("#lg-pass").value;
      if (!email || !pass) { msg.textContent = "Indiquez votre e-mail et votre mot de passe."; return; }
      try {
        await window.DB.auth.signIn(email, pass);
      } catch (err) {
        msg.textContent = "E-mail ou mot de passe incorrect.";
      }
    });

    $("#signout").addEventListener("click", () => window.DB.auth.signOut());

    ["orders", "news", "reviews"].forEach((n) =>
      $("#tabbtn-" + n).addEventListener("click", () => selectTab(n)));

    $("#refresh").addEventListener("click", () => loadOrders(true));
    $("#news-form").addEventListener("submit", publishNews);

    // Actualisation automatique des commandes (sans toucher à un champ en cours d'édition)
    setInterval(() => {
      if (!signedIn || $("#tab-orders").hidden) return;
      if ($("#orders-list").contains(document.activeElement)) return;
      loadOrders();
    }, 30000);
  }

  function selectTab(name) {
    ["orders", "news", "reviews"].forEach((n) => {
      $("#tab-" + n).hidden = n !== name;
      $("#tabbtn-" + n).setAttribute("aria-selected", String(n === name));
    });
    if (name === "orders") loadOrders();
    if (name === "news") loadNews();
    if (name === "reviews") loadReviews();
  }

  /* ---------- Commandes ---------- */
  async function loadOrders(manual) {
    const box = $("#orders-list");
    try {
      orders = await window.DB.orders.list();
    } catch (err) {
      showError(box, fail(err, "Impossible de charger les commandes. Vérifiez votre connexion."));
      return;
    }
    const fresh = orders.filter((o) => o.status === "nouvelle").length;
    $("#tabbtn-orders").textContent = fresh ? "Commandes (" + fresh + " nouvelle" + (fresh > 1 ? "s" : "") + ")" : "Commandes";
    renderOrders();
    if (manual) toast("Commandes actualisées");
  }

  function renderOrders() {
    const box = $("#orders-list");
    if (!orders.length) {
      box.replaceChildren(h("p", { class: "empty" }, "Aucune commande pour le moment."));
      return;
    }
    box.replaceChildren(...orders.map((o) => {
      const items = Array.isArray(o.items) ? o.items : [];
      const phone = String(o.phone || "").replace(/[^\d+]/g, "");
      const select = h("select", {
        "aria-label": "Statut de la commande " + code(o.id),
        onchange: async (e) => {
          try {
            await window.DB.orders.update(o.id, { status: e.target.value });
            o.status = e.target.value;
            toast("Statut mis à jour");
            loadOrders();
          } catch (err) {
            toast("Statut non modifié");
            e.target.value = o.status;
          }
        }
      }, STATUSES.map((s) => h("option", { value: s, selected: s === o.status }, s)));

      return h("article", { class: "order" + (o.status === "nouvelle" ? " is-new" : "") },
        h("div", { class: "order-top" },
          h("strong", {}, "Commande " + code(o.id)),
          h("time", {}, fmtDateTime(o.createdAt)),
          select),
        h("p", {}, h("strong", {}, o.name), " – ", h("a", { href: "tel:" + phone }, o.phone)),
        h("p", {}, o.mode + (o.address ? " : " + o.address : "")),
        h("ul", { class: "order-items" },
          items.map((i) => h("li", {}, h("span", {}, i.qty + " × " + i.name), h("span", {}, money(i.qty * i.price))))),
        o.note ? h("p", { class: "hint" }, "Précisions : " + o.note) : null,
        h("div", { class: "order-foot" },
          h("strong", {}, "Total " + money(o.total)),
          h("button", {
            class: "btn btn-danger btn-sm", type: "button",
            onclick: async () => {
              if (!confirm("Supprimer la commande " + code(o.id) + " ?")) return;
              try { await window.DB.orders.remove(o.id); toast("Commande supprimée"); loadOrders(); }
              catch (err) { toast("Suppression impossible"); }
            }
          }, "Supprimer")));
    }));
  }

  /* ---------- Nouveautés ---------- */
  async function loadNews() {
    const box = $("#news-admin-list");
    let list;
    try {
      list = await window.DB.news.list();
    } catch (err) {
      showError(box, fail(err, "Impossible de charger les nouveautés."));
      return;
    }
    if (!list.length) { box.replaceChildren(h("p", { class: "empty" }, "Aucune nouveauté publiée.")); return; }
    box.replaceChildren(...list.map((n) =>
      h("div", { class: "item-row" },
        h("div", {}, h("strong", {}, n.title), h("p", { class: "hint" }, fmtDate(n.createdAt)), h("p", {}, n.text)),
        h("button", {
          class: "btn btn-danger btn-sm", type: "button",
          onclick: async () => {
            if (!confirm("Supprimer cette nouveauté ?")) return;
            try { await window.DB.news.remove(n.id); toast("Nouveauté supprimée"); loadNews(); }
            catch (err) { toast("Suppression impossible"); }
          }
        }, "Supprimer"))));
  }

  async function publishNews(e) {
    e.preventDefault();
    const msg = $("#news-msg");
    msg.textContent = "";
    const title = $("#nw-title").value.trim();
    const text = $("#nw-text").value.trim();
    if (!title || !text) { msg.textContent = "Remplissez le titre et le texte."; return; }
    const btn = e.currentTarget.querySelector("button[type=submit]");
    btn.disabled = true;
    try {
      await window.DB.news.add({ title: title.slice(0, 100), text: text.slice(0, 1000) });
      e.currentTarget.reset();
      toast("Nouveauté publiée");
      loadNews();
    } catch (err) {
      msg.textContent = fail(err, "La nouveauté n'a pas pu être publiée. Réessayez.");
    } finally {
      btn.disabled = false;
    }
  }

  /* ---------- Avis ---------- */
  async function loadReviews() {
    const box = $("#reviews-admin-list");
    let list;
    try {
      list = await window.DB.reviews.list();
    } catch (err) {
      showError(box, fail(err, "Impossible de charger les avis."));
      return;
    }
    if (!list.length) { box.replaceChildren(h("p", { class: "empty" }, "Aucun avis pour le moment.")); return; }
    box.replaceChildren(...list.map((r) =>
      h("div", { class: "item-row" },
        h("div", {},
          h("strong", {}, r.name + " – " + r.rating + " sur 5"),
          h("p", { class: "hint" }, fmtDate(r.createdAt)),
          h("p", {}, r.text)),
        h("button", {
          class: "btn btn-danger btn-sm", type: "button",
          onclick: async () => {
            if (!confirm("Supprimer cet avis ?")) return;
            try { await window.DB.reviews.remove(r.id); toast("Avis supprimé"); loadReviews(); }
            catch (err) { toast("Suppression impossible"); }
          }
        }, "Supprimer"))));
  }

  setup();
})();
