/* Sistema RC — proteção contra "clique sequestrado" (18/12/2026).
   O GitHub Pages não deixa enviar o cabeçalho que proíbe outro site de mostrar estas telas dentro de um quadro.
   Então: se a tela estiver dentro de um quadro de outro endereço, ela não aparece. */
(function () {
  "use strict";
  if (window.top === window.self) return;
  var mesmoSite = false;
  try { mesmoSite = window.top.location.origin === window.location.origin; } catch (e) { mesmoSite = false; }
  if (!mesmoSite) {
    document.documentElement.style.display = "none";
    try { window.top.location.replace(window.location.href); } catch (e) {}
  }
})();
