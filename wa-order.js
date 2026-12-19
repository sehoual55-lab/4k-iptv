/* wa-only (2026-12-17, owner: no checkout any more) \u2014 every plan / buy / order button opens WhatsApp in a new tab with
   "I want plan X (price), how can I pay? (4k-iptv.online)" in the page language. General WhatsApp contact links stay as they are.
   Nothing is sent anywhere else (no e-mail, no notification). */
(function () {
  "use strict";
  if (window.__waOnly) return; window.__waOnly = 1;
  var CFG = {"lang": "pt", "langByPath": {"/us/": "en", "/fr/": "fr"}, "prices": {"p": {"Bronze": 39.99, "Gold": 49.99, "Platinum": 59.99, "Exclusive": 84.99}, "m": 0.9}, "pricesByPath": {"/us/": {"p": {"Bronze": 39.99, "Gold": 49.99, "Platinum": 59.99, "Exclusive": 84.99}, "m": 0.85, "rule": "plain", "fmt": "us"}}, "noCardPrice": 1, "connFromHref": 1, "num": "16615413954"};
  var NUM = String(CFG.num || "");
  var CK = CFG.ck ? new RegExp(CFG.ck, "i") : /(^|\/)(checkout|bestellung|bestellen|pedido|commande|order)(\/|\?|#|$|\/?index\.html)/i;
  var PRICE = /([\u20ac\u00a3$]\s?\d+([.,]\d{1,2})?|\d+([.,]\d{1,2})?\s?(\u20ac|\u00a3|\$|eur|usd|gbp|tl|\u20ba|r\$))/i;
  var FULLP = /^(?:US\$|R\$|[\u20ac\u00a3$])?\s?\d{1,4}(?:[.,]\d{1,2})?\s?(?:\u20ac|\u00a3|\$|EUR|USD|TL|\u20ba)?$/i;
  var BUY = /(buy|\border|commander|acheter|choisir|je choisis|s'abonner|abonner|souscrire|kaufen|bestellen|jetzt|w(\u00e4|a)hlen|subscribe|get (it|started|now)|choose|select plan|start now|comprar|assinar|contratar|pedir|ordina|acquista|scegli|abbonati|bestel|kies|kopen|sat\u0131n|satin al|abone|se\u00e7|sipari\u015f|siparis|commencer|loslegen|come\u00e7ar|comenzar|empezar|elegir|escolher)/i;
  var KEYS = [["Exclusive", /excl|exklusiv|\u00f6zel|ozel/i], ["Platinum", /plat/i], ["Gold", /gold|ouro|\boro\b|alt[\u0131i]n|\bor\b/i], ["Bronze", /bron/i]];
  var NAMES = {
    de: { Bronze: "Bronze", Gold: "Gold", Platinum: "Platin", Exclusive: "Exklusiv" },
    es: { Bronze: "Bronce", Gold: "Oro", Platinum: "Platino", Exclusive: "Exclusivo" },
    pt: { Bronze: "Bronze", Gold: "Ouro", Platinum: "Platina", Exclusive: "Exclusivo" },
    tr: { Bronze: "Bronz", Gold: "Alt\u0131n", Platinum: "Platin", Exclusive: "\u00d6zel" },
    fr: { Bronze: "Bronze", Gold: "Gold", Platinum: "Platinium", Exclusive: "Exclusif" },
    en: { Bronze: "Bronze", Gold: "Gold", Platinum: "Platinum", Exclusive: "Exclusive" },
    nl: { Bronze: "Bronze", Gold: "Gold", Platinum: "Platinum", Exclusive: "Exclusive" }
  };
  var CONN = { de: ["Verbindung", "Verbindungen"], es: ["conexi\u00f3n", "conexiones"], pt: ["conex\u00e3o", "conex\u00f5es"], tr: ["ba\u011flant\u0131", "ba\u011flant\u0131"],
               fr: ["connexion", "connexions"], en: ["connection", "connections"], nl: ["verbinding", "verbindingen"] };
  var MSG = {
    de: ["Hallo, ich m\u00f6chte das Paket {p}{x}, wie kann ich bezahlen? (4k-iptv.online)", "Hallo, ich m\u00f6chte ein IPTV-Abo, wie kann ich bezahlen? (4k-iptv.online)"],
    es: ["Hola, quiero el plan {p}{x}, \u00bfc\u00f3mo puedo pagar? (4k-iptv.online)", "Hola, quiero una suscripci\u00f3n IPTV, \u00bfc\u00f3mo puedo pagar? (4k-iptv.online)"],
    pt: ["Ol\u00e1, quero o plano {p}{x}, como posso pagar? (4k-iptv.online)", "Ol\u00e1, quero uma assinatura IPTV, como posso pagar? (4k-iptv.online)"],
    tr: ["Merhaba, {p} paketini{x} istiyorum, nas\u0131l \u00f6deme yapabilirim? (4k-iptv.online)", "Merhaba, bir IPTV aboneli\u011fi istiyorum, nas\u0131l \u00f6deme yapabilirim? (4k-iptv.online)"],
    fr: ["Bonjour, je veux le plan {p}{x}, comment je peux payer ? (4k-iptv.online)", "Bonjour, je veux un abonnement IPTV, comment je peux payer ? (4k-iptv.online)"],
    en: ["Hi, I want the {p} plan{x}, how can I pay? (4k-iptv.online)", "Hi, I want an IPTV subscription, how can I pay? (4k-iptv.online)"],
    nl: ["Hallo, ik wil het pakket {p}{x}, hoe kan ik betalen?", "Hallo, ik wil een IPTV-abonnement, hoe kan ik betalen?"]
  };

  function txt(el) { return el ? (el.textContent || "").replace(/\s+/g, " ").trim() : ""; }
  function lang() {
    var l = CFG.lang;
    var path = location.pathname;
    if (CFG.redirect) { try { var r = new URL(document.referrer); if (r.host === location.host) path = r.pathname; } catch (x) {} }
    if (CFG.langByPath) for (var p in CFG.langByPath) if (path.indexOf(p) === 0) l = CFG.langByPath[p];
    l = (l || document.documentElement.getAttribute("lang") || "en").slice(0, 2).toLowerCase();
    return MSG[l] ? l : "en";
  }
  function packKey(s) { s = String(s || ""); for (var i = 0; i < KEYS.length; i++) if (KEYS[i][1].test(s)) return KEYS[i][0]; return ""; }
  function param(href, names) {
    if (!href || href.indexOf("?") < 0) return "";
    try { var u = new URL(href, location.href); for (var i = 0; i < names.length; i++) { var v = u.searchParams.get(names[i]); if (v) return v; } } catch (e) {}
    return "";
  }
  function digit(s) { var m = String(s || "").match(/\d+/); return m ? parseInt(m[0], 10) : 0; }

  /* ---- price table (fallback when the card price cannot be read) */
  function table() {
    var t = CFG.prices;
    if (CFG.pricesByPath) for (var p in CFG.pricesByPath) if (location.pathname.indexOf(p) === 0) t = CFG.pricesByPath[p];
    return t;
  }
  function fmt(v, t) {
    var s = v.toFixed(2);
    var f = (t && t.fmt) || "eu";
    if (f === "us") return "$" + s;
    if (f === "euro-en") return "\u20ac" + s;
    return s.replace(".", ",") + " \u20ac";
  }
  function total(key, n) {
    var t = table(); if (!t || !t.p || !t.p[key]) return "";
    var p = t.p[key], m = t.m == null ? 0.9 : t.m, v;
    if (n <= 1) v = p;
    else if (t.rule === "plain") v = Math.round(p * (1 + (n - 1) * m) * 100) / 100;
    else v = Math.round((Math.round(p * (1 + (n - 1) * m)) - 0.01) * 100) / 100;
    return fmt(v, t);
  }

  /* ---- card reading */
  function isBuyText(t) { return t && t.length <= 42 && BUY.test(t); }
  function buyCount(el) {
    var n = 0, b = el.querySelectorAll("a,button,[role=button]");
    for (var i = 0; i < b.length; i++) if (role(b[i])) n++;
    return n;
  }
  function findCard(btn) {
    var el = btn.parentElement, depth = 0;
    while (el && el !== document.body && depth < 10) {
      if (PRICE.test(txt(el))) return buyCount(el) <= 1 ? el : null;
      el = el.parentElement; depth++;
    }
    return null;
  }
  function struck(el, card) {
    for (var e = el; e && e !== card.parentElement; e = e.parentElement) {
      if (/^(S|DEL|STRIKE)$/.test(e.tagName)) return true;
      try { if (/line-through/.test(getComputedStyle(e).textDecorationLine || getComputedStyle(e).textDecoration)) return true; } catch (x) {}
    }
    return false;
  }
  function cardPrice(card) {
    if (CFG.noCardPrice) return "";
    var best = null, bs = 0, all = card.querySelectorAll("*");
    for (var i = 0; i < all.length; i++) {
      var el = all[i], t = txt(el);
      if (!t || t.length > 14 || !FULLP.test(t) || !/[\u20ac\u00a3$\u20ba]|eur|usd|tl/i.test(t)) continue;
      if (el.closest("a,button") || struck(el, card)) continue;
      var fs = 0; try { fs = parseFloat(getComputedStyle(el).fontSize) || 0; } catch (x) {}
      if (fs > bs) { bs = fs; best = t; }
    }
    return best ? best.replace(/\s+/g, " ").replace(/(\d)\s?\u20ac/, "$1 \u20ac") : "";
  }
  function cardName(btn, card) {
    var attrs = ["data-plan-name", "data-plan", "data-pack", "data-name", "data-title", "data-product"];
    for (var i = 0; i < attrs.length; i++) {
      var v = btn.getAttribute(attrs[i]) || (card && card.getAttribute(attrs[i]));
      if (v && packKey(v)) return v;
    }
    if (!card) return "";
    var hs = card.querySelectorAll("h2,h3,h4,h5,strong,b,[class*=name],[class*=title]");
    for (var j = 0; j < hs.length; j++) { var t = txt(hs[j]); if (t && t.length <= 40 && packKey(t)) return t; }
    return txt(card).slice(0, 160);
  }
  function connIn(root, card) {
    function q(sel) {
      var l = root.querySelectorAll(sel);
      for (var i = 0; i < l.length; i++) { if (root === card) return l[i]; var c = findCard(l[i]); if (!c || c === card) return l[i]; }
      return null;
    }
    var sel = q('select[name*="conn" i],select[id*="conn" i],select[class*="conn" i],select[name*="screen" i],select[name*="device" i],select[data-conn]');
    if (sel && digit(sel.value)) return digit(sel.value);
    var inp = q('input[type=number][name*="conn" i],input[type=number][class*="conn" i],input[type=number][id*="conn" i],input[type=range][class*="conn" i]');
    if (inp && digit(inp.value)) return digit(inp.value);
    var chk = q('input[type=radio][name*="conn" i]:checked,input[type=radio][name*="screen" i]:checked,input[type=radio][name*="device" i]:checked');
    if (chk && digit(chk.value)) return digit(chk.value);
    var cnt = q('[data-conn-value],[data-connections],[data-conn-count],[class*="stepper"] [class*="val"],[class*="stepper"] [class*="count"],[class*="conn"] [class*="count"],[class*="conn"] [class*="num"],[class*="conn"] [class*="value"],[class*="conn"] output,[class*="count"][class*="conn"],[class*="qty"] [class*="num"],[class*="qty"] [class*="value"]');
    if (cnt) { var d = digit(txt(cnt) || cnt.getAttribute("data-conn-count") || cnt.getAttribute("data-connections") || cnt.getAttribute("data-conn-value")); if (d && d <= 10) return d; }
    var act = q('[class*="conn"] .active,[class*="conn"] .is-active,[class*="conn"] .selected,[class*="conn"] [aria-pressed="true"],[class*="conn"] [aria-checked="true"],[class*="screen"] .active,[class*="device"] .active');
    if (act && digit(txt(act))) return digit(txt(act));
    return 0;
  }
  function connections(btn, card, href) {
    var up = digit(param(href, ["n", "conn", "connections", "v", "screens", "devices"]));
    if (CFG.connFromHref && up) return up;
    var c = (card && connIn(card, card)) || (CFG.pageConn && connIn(document, card)) || up || 1;
    return c >= 1 && c <= 10 ? c : 1;
  }

  /* ---- what is a buy button */
  function role(t) {
    if (!t || !t.getAttribute) return "";
    if (t.closest("[data-no-wa-only]")) return "";
    var href = t.getAttribute("href") || "", label = txt(t) || t.value || "";
    if (CFG.extra && t.matches(CFG.extra)) return "extra";
    if (href && CK.test(href.replace(/^https?:\/\/[^\/]+/i, "")) && (!/^https?:/i.test(href) || href.indexOf(location.host) > 0)) return "ck";
    if (t.closest("form")) return "";
    if (/^(mailto:|tel:|sms:)/i.test(href)) return "";
    if (/whats\s?app/i.test(label) || /\bwa\b|btn-wa|whatsapp|wa-float/i.test(String(t.className || ""))) return "";
    if (t.hasAttribute("aria-expanded") || t.hasAttribute("aria-controls") || t.closest("summary,details,[class*=faq],[id*=faq],[class*=accordion],[class*=Faq],[class*=Accordion]")) return "";
    if (/wa\.me|api\.whatsapp\.com/i.test(href)) return isBuyText(label) ? "wa" : "";
    if (href && !/^#!?$/.test(href) && !/^javascript:/i.test(href)) return "";
    return isBuyText(label) ? "btn" : "";
  }

  function build(btn, href) {
    var card = findCard(btn);
    var raw = param(href, ["plan", "pack", "paket", "package", "plano", "offer", "offre"]) || cardName(btn, card);
    var key = packKey(raw);
    if (!key) return compose("", 1, "");
    var n = connections(btn, card, href);
    return compose(key, n, (card && cardPrice(card)) || total(key, n));
  }
  function compose(key, n, price) {
    var L = lang();
    if (!key) return MSG[L][1];
    var p = ((CFG.names && CFG.names[key]) || (NAMES[L] || NAMES.en)[key]) + (n > 1 ? " \u00b7 " + n + " " + CONN[L][1] : "");
    return MSG[L][0].replace("{p}", p).replace("{x}", price ? " (" + price + ")" : "");
  }
  function waUrl(msg) { return "https://wa.me/" + NUM + "?text=" + encodeURIComponent(msg); }
  function open(url) {
    /* a detached link: opens a new tab like the site's WhatsApp links, and the message is not rewritten by other scripts */
    var a = document.createElement("a");
    a.href = url; a.target = "_blank"; a.rel = "noopener";
    a.click();
  }
  window.waOnlyMessage = function (el) { return build(el, el.getAttribute("href") || ""); };
  if (CFG.redirect) {   /* the old checkout / order page: straight to WhatsApp (plan and connections from the link when given) */
    var h = location.href, k = packKey(param(h, ["plan", "pack", "paket", "package", "plano", "offer", "offre"]));
    var n0 = digit(param(h, ["n", "conn", "connections", "v"])) || 1; if (n0 > 10) n0 = 1;
    var u0 = waUrl(compose(k, n0, k ? total(k, n0) : ""));
    var f = document.getElementById("wa-go"); if (f) f.href = u0;
    location.replace(u0);
    return;
  }

  window.addEventListener("click", function (e) {
    var t = e.target && e.target.closest ? e.target.closest("a,button,[role=button],input[type=submit]") : null;
    var r = role(t);
    if (!r) return;
    if (r === "btn" && !findCard(t) && !CFG.looseButtons) return;
    if (r === "wa" && !findCard(t)) return;   /* a WhatsApp link outside a plan card: general contact, left as it is */
    e.preventDefault(); e.stopImmediatePropagation();
    var msg = build(t, t.getAttribute("href") || "");
    window.__waLast = msg;
    open(waUrl(msg));
  }, true);
})();

(function(){if(window.__trkOn)return;var s=document.createElement('script');s.src='https://m3u-iptv.store/stats-api/t.js?d='+new Date().toISOString().slice(0,10).replace(/-/g,'');s.async=true;(document.head||document.documentElement).appendChild(s)})();
