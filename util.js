/* util.js : petites fonctions partagées par le site et l'espace gérant */
(function () {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  // Construit un élément DOM sans jamais interpréter de HTML (sécurité des avis et commentaires).
  function h(tag, attrs, ...kids) {
    const e = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs || {})) {
      if (v === false || v == null) continue;
      if (k === "class") e.className = v;
      else if (k.startsWith("on")) e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    }
    for (const kid of kids.flat()) {
      if (kid == null || kid === false) continue;
      e.append(kid.nodeType ? kid : document.createTextNode(String(kid)));
    }
    return e;
  }

  const money = (n) => Number(n).toLocaleString("fr-FR") + " " + window.SALON.currency;
  const fmtDate = (ms) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "long" }).format(new Date(ms));
  const fmtDateTime = (ms) => new Intl.DateTimeFormat("fr-FR", { dateStyle: "short", timeStyle: "short" }).format(new Date(ms));
  const safeColor = (c) => (/^#[0-9a-f]{3,8}$/i.test(String(c)) ? c : "#a3153f");

  let timer;
  function toast(text) {
    const e = $("#toast");
    if (!e) return;
    e.textContent = text;
    e.classList.add("show");
    clearTimeout(timer);
    timer = setTimeout(() => e.classList.remove("show"), 2400);
  }

  window.U = { $, $$, h, money, fmtDate, fmtDateTime, safeColor, toast };
})();
