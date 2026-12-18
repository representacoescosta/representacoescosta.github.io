/* Área RC: abre o App RC (Apps Script) dentro do site. Arquivo à parte para a página ter política de segurança (CSP) sem script embutido. */
(function(){
  /* Link oficial do App RC (Apps Script). Ao publicar nova versão no mesmo link, não precisa mudar nada aqui. */
  var APP = "https://script.google.com/macros/s/AKfycbzFPXp5s-U3uFUNDkOudNS4dbjhAe2RF_G65WODgTb1YdYqE1xDcI6s9fQh1EtT4bc5mQ/exec";
  /* Repassa o que vier no endereço (?pagina=pedido&t=... ou ?painel=geral) e avisa o app que está no site. */
  var q = new URLSearchParams(location.search), p = new URLSearchParams();
  ["pagina", "t", "painel"].forEach(function(k){ var v = q.get(k); if (v) p.set(k, v); });
  p.set("site", "1");
  var src = APP + "?" + p.toString();
  var f = document.getElementById("app");
  f.addEventListener("load", function(){ var a = document.getElementById("aviso"); if (a) a.remove(); });
  f.src = src;
  var n = new URLSearchParams(p); n.delete("site");
  document.getElementById("novaAba").href = APP + (n.toString() ? "?" + n.toString() : "");
  if (q.get("pagina") === "pedido") document.title = "Pedido · Área RC";
  /* tira o código de acesso (t) da barra de endereço, para não ficar no histórico do navegador */
  if (q.has("t") && window.history && history.replaceState) {
    q.delete("t");
    history.replaceState(null, "", location.pathname + (q.toString() ? "?" + q.toString() : "") + location.hash);
  }
})();
