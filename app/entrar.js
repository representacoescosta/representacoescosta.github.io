/* Sistema RC — entrada (06/11/2026; v2 13/11/2026: os botões das telas aparecem conforme as permissões da sessão).
   Conversa só com a API do Sistema RC (api-rc). A senha nunca é guardada. A sessão fica só nesta aba
   (sessionStorage: some ao fechar a aba) e vale o tempo que o servidor decide (administrador: 30 min sem uso).
   Todo texto vindo da API entra na tela como texto (textContent), nunca como HTML.
   Os botões só escondem o caminho: quem decide o acesso é sempre o servidor (cada API confere a permissão). */
(function () {
  "use strict";
  var API = "https://fufwenjnnsvxdgnenpch.supabase.co/functions/v1/api-rc/";
  var CHAVE = "rc_sessao", PERFIS = { administrador: "Administrador", gestor: "Gestor", vendedor: "Vendedor", backoffice: "Escritório", leitura: "Consulta" };
  // Botão da tela -> permissão necessária (rc.permissao.codigo)
  var BOTOES = { irPedido: "pedido.criar", irPrecos: "preco.ajustar", irGestao: "pedido.cancelar" };
  var tokenCodigo = null, ocupado = false;
  var $ = function (id) { return document.getElementById(id); };

  function msg(el, texto, tipo) { el.textContent = texto || ""; el.className = "msg" + (tipo ? " " + tipo : ""); }
  function chamar(acao, dados) {
    return fetch(API + acao, {
      method: "POST", mode: "cors", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(dados)
    }).then(function (r) {
      return r.json().catch(function () { return { ok: false, erro: "Resposta inválida. Tente de novo." }; });
    }, function () { return { ok: false, erro: "Sem conexão. Confira a internet e tente de novo." }; });
  }
  function guardar(t) { try { sessionStorage.setItem(CHAVE, t); } catch (e) {} }
  function lida() { try { return sessionStorage.getItem(CHAVE); } catch (e) { return null; } }
  function esquecer() { try { sessionStorage.removeItem(CHAVE); } catch (e) {} }
  /* Ao sair ou ao entrar outra pessoa: apaga desta aba tudo o que o Sistema RC guardou (carteira, preços, rascunho,
     lista de usuários), para o próximo usuário não ver os dados de quem saiu. A fila de pedidos fica no aparelho,
     marcada com o dono: só o próprio dono vê e envia (pedido.js). */
  function limparAba() {
    try {
      var k = [];
      for (var i = 0; i < sessionStorage.length; i++) { var n = sessionStorage.key(i); if (n && n.indexOf("rc_") === 0) k.push(n); }
      k.forEach(function (n) { sessionStorage.removeItem(n); });
    } catch (e) {}
  }
  function mostrar(n) { ["passo1", "passo2", "passo3"].forEach(function (p, i) { $(p).hidden = i !== n - 1; }); }
  // Voltar: da etapa do código volta para e-mail e senha; nas outras, volta para o site.
  $("voltar").addEventListener("click", function () {
    if (!$("passo2").hidden) { tokenCodigo = null; $("codigo").value = ""; msg($("m2"), ""); return mostrar(1); }
    location.href = "../";
  });
  function trava(b, sim) { ocupado = sim; b.disabled = sim; }
  function mostrarBotoes(permissoes) {
    var tem = {};
    if (Array.isArray(permissoes)) permissoes.forEach(function (c) { if (typeof c === "string") tem[c] = 1; });
    Object.keys(BOTOES).forEach(function (id) { if ($(id)) $(id).hidden = !tem[BOTOES[id]]; });
  }

  function abrirSessao(t, m) {
    chamar("sessao", { token: t }).then(function (r) {
      if (!r || !r.ok) { esquecer(); mostrarBotoes(null); mostrar(1); return msg($("m1"), m ? (r && r.erro) || "Sessão encerrada. Entre de novo." : "", m ? "erro" : ""); }
      if (m) limparAba();   // login novo: começa a aba do zero
      guardar(t);
      mostrarBotoes(r.permissoes);
      mostrar(3);
      msg($("m3"), "Olá, " + r.nome + ".", "ok");
      $("info").textContent = "Perfil: " + (PERFIS[r.perfil] || r.perfil) + " · " + r.email;
    });
  }

  $("b1").addEventListener("click", function () {
    if (ocupado) return;
    var e = $("email").value.trim(), s = $("senha").value;
    if (!e || !s) return msg($("m1"), "Preencha e-mail e senha.", "erro");
    trava($("b1"), true); msg($("m1"), "Conferindo…");
    chamar("entrar", { email: e, senha: s }).then(function (r) {
      trava($("b1"), false); $("senha").value = "";
      if (!r || !r.ok) return msg($("m1"), (r && r.erro) || "Não foi possível entrar.", "erro");
      if (r.etapa === "aguardando_2fa") { tokenCodigo = r.token; msg($("m1"), ""); mostrar(2); return $("codigo").focus(); }
      abrirSessao(r.token, true);
    });
  });

  $("b2").addEventListener("click", function () {
    if (ocupado) return;
    var c = $("codigo").value.replace(/\s/g, "");
    if (!/^\d{6}$/.test(c)) return msg($("m2"), "Digite os 6 números do app.", "erro");
    trava($("b2"), true); msg($("m2"), "Conferindo…");
    chamar("codigo", { token: tokenCodigo, codigo: c }).then(function (r) {
      trava($("b2"), false); $("codigo").value = "";
      if (!r || !r.ok) {
        if (/entre de novo/i.test((r && r.erro) || "")) { tokenCodigo = null; mostrar(1); return msg($("m1"), r.erro, "erro"); }
        return msg($("m2"), (r && r.erro) || "Código incorreto.", "erro");
      }
      tokenCodigo = null; msg($("m2"), "");
      abrirSessao(r.token, true);
    });
  });

  $("sair").addEventListener("click", function () {
    var t = lida(); esquecer(); limparAba(); mostrarBotoes(null);
    chamar("sair", { token: t || "" }).then(function () { mostrar(1); msg($("m1"), "Você saiu.", "ok"); });
  });

  ["senha", "codigo"].forEach(function (id) {
    $(id).addEventListener("keydown", function (ev) { if (ev.key === "Enter") $(id === "senha" ? "b1" : "b2").click(); });
  });

  var t = lida();
  if (t) abrirSessao(t, false);
})();
