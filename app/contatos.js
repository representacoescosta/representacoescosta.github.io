/* Sistema RC — Contatos (CRM) (21/12/2026, v1; v2 22/12/2026: aviso quando o perfil não cadastra contatos).
   Módulo CRM separado dos pedidos: conversa só com a API do CRM (api-crm), com a sessão desta aba (a mesma do "Entrar").
   Busca o cliente ou fornecedor, mostra os contatos com ligar / WhatsApp / e-mail, cadastra e edita contatos
   e monta a lista de contatos por representada, função e cargo. A lista só é montada na tela: nada é enviado.
   Segurança: tudo que vem da API entra como texto (nunca HTML); links só tel:, mailto: e WhatsApp (wa.me);
   quem pode o quê é decidido no servidor (vendedor que cadastra vira sugestão para o gestor aprovar). */
(function () {
  "use strict";
  var API = "https://fufwenjnnsvxdgnenpch.supabase.co/functions/v1/api-crm/";
  var CHAVE = "rc_sessao";
  var O = null;   // opções: funções, cargos, representadas, cliente avulso, permissões
  var palco = document.getElementById("palco");

  /* ---------- utilidades ---------- */
  function token() { try { return sessionStorage.getItem(CHAVE); } catch (e) { return null; } }
  function el(tag, props) {
    var e = document.createElement(tag), p = props || {};
    Object.keys(p).forEach(function (k) {
      var v = p[k];
      if (v === undefined || v === null || v === false) return;
      if (k === "text") e.textContent = v;
      else if (k === "class") e.className = v;
      else if (k.slice(0, 2) === "on") e.addEventListener(k.slice(2), v);
      else e.setAttribute(k, v === true ? "" : v);
    });
    for (var i = 2; i < arguments.length; i++) {
      var c = arguments[i];
      if (c === null || c === undefined || c === false) continue;
      if (Array.isArray(c)) c.forEach(function (x) { if (x) e.append(typeof x === "string" ? document.createTextNode(x) : x); });
      else e.append(typeof c === "string" ? document.createTextNode(c) : c);
    }
    return e;
  }
  function msg(m, texto, tipo) { m.textContent = texto || ""; m.className = "msg" + (tipo ? " " + tipo : ""); }
  function chamar(acao, dados) {
    var t = token();
    if (!t) { semSessao(); return Promise.resolve({ ok: false, erro: "Sessão encerrada. Entre de novo." }); }
    var corpo = Object.assign({}, dados || {}, { token: t });
    return fetch(API + acao, {
      method: "POST", mode: "cors", credentials: "omit", cache: "no-store", referrerPolicy: "no-referrer",
      headers: { "Content-Type": "application/json" }, body: JSON.stringify(corpo)
    }).then(function (r) {
      if (r.status === 401) { semSessao(); }
      return r.json().catch(function () { return { ok: false, erro: "Resposta inválida. Tente de novo." }; });
    }, function () { return { ok: false, erro: "Sem conexão. Confira a internet e tente de novo." }; });
  }
  function semSessao() {
    palco.replaceChildren(el("section", { class: "cartao" }, el("h1", { text: "Sessão encerrada" }),
      el("p", { text: "Entre de novo para continuar." }), el("a", { href: "entrar.html", text: "Entrar", class: "dica" })));
  }
  var CAMPOS = { nome: "primeiro nome", sobrenome: "sobrenome", observacao: "observação", telefones: "telefone", emails: "e-mail",
    vinculos: "empresa", funcao_id: "função", cargo_id: "cargo", representadas: "representadas" };
  function erroTexto(r) {
    var e = (r && r.erro) || "Não foi possível concluir.";
    if (r && r.campo && !/telefone|e-mail|função|cargo|representada|nome/i.test(e)) {
      var c = String(r.campo).replace(/\[\d+\]/g, "").split(".").pop();
      if (CAMPOS[c]) e += " (" + CAMPOS[c] + ")";
    }
    return e;
  }
  function cnpjF(v) {
    var d = String(v || "").replace(/\D/g, "");
    if (d.length === 14) return d.replace(/^(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})$/, "$1.$2.$3/$4-$5");
    if (d.length === 11) return d.replace(/^(\d{3})(\d{3})(\d{3})(\d{2})$/, "$1.$2.$3-$4");
    return d;
  }
  function trava(b, sim) { if (b) b.disabled = sim; }
  function marca(texto, marcado, valor) {
    var i = el("input", { type: "checkbox", value: valor || "" }); i.checked = !!marcado;
    return { caixa: i, rotulo: el("label", { class: "marca" }, i, texto) };
  }
  function campo(rotulo, entrada, obrig, dica) {
    return el("label", null, el("span", { class: obrig ? "obrig" : null, text: rotulo }), entrada, dica ? el("span", { class: "dica", text: dica }) : null);
  }
  function entrada(tipo, valor, extra) {
    var i = el("input", Object.assign({ type: tipo || "text", autocomplete: "off" }, extra || {}));
    if (valor !== null && valor !== undefined) i.value = valor;
    return i;
  }
  function seletor(lista, vazio, atual) {
    var s = el("select");
    if (vazio !== null) s.append(el("option", { value: "", text: vazio }));
    lista.forEach(function (o) { var op = el("option", { value: o[0], text: o[1] }); if (String(atual || "") === String(o[0])) op.selected = true; s.append(op); });
    return s;
  }

  /* Links de contato: só montados aqui, a partir do número ou e-mail (nunca um endereço qualquer vindo de fora). */
  function linkTel(numero) { var d = String(numero || "").replace(/[^\d+]/g, ""); return /^\+\d{10,15}$/.test(d) ? "tel:" + d : null; }
  function linkZap(numero) { var d = String(numero || "").replace(/\D/g, ""); return /^\d{10,15}$/.test(d) ? "https://wa.me/" + d : null; }
  function linkMail(email) { var m = String(email || "").trim(); return /^[^\s@<>"]+@[^\s@<>"]+\.[^\s@<>"]+$/.test(m) ? "mailto:" + m : null; }
  function exibirTel(t) {
    if (t && t.exibir) return t.exibir;
    var d = String((t && t.numero) || "").replace(/\D/g, "").replace(/^55/, "");
    if (d.length === 11) return "(" + d.slice(0, 2) + ") " + d.slice(2, 7) + "-" + d.slice(7);
    if (d.length === 10) return "(" + d.slice(0, 2) + ") " + d.slice(2, 6) + "-" + d.slice(6);
    return (t && t.numero) || "";
  }
  function emailDe(e) { return typeof e === "string" ? e : (e && e.email) || ""; }
  function linksDoContato(c) {
    var box = el("div", { class: "lks" });
    (c.telefones || []).forEach(function (t) {
      var a = linkTel(t.numero);
      if (a) box.append(el("a", { href: a, text: "Ligar " + exibirTel(t) }));
      if (t.whatsapp) { var w = linkZap(t.numero); if (w) box.append(el("a", { class: "wa", href: w, target: "_blank", rel: "noopener noreferrer", text: "WhatsApp" })); }
    });
    (c.emails || []).forEach(function (e) {
      var m = emailDe(e), a = linkMail(m);
      if (a) box.append(el("a", { href: a, text: "E-mail " + m }));
    });
    return box.childNodes.length ? box : null;
  }

  /* ---------- abas e navegação ---------- */
  var ABAS = { buscar: telaBuscar, lista: telaLista };
  var ABA = null, VOLTAR = null;   // VOLTAR: função que reabre a tela anterior quando há um detalhe aberto
  document.querySelectorAll("nav.abas button").forEach(function (b) {
    b.addEventListener("click", function () { if (O) abrir(b.dataset.aba); });
  });
  function abrir(aba) {
    if (!ABAS[aba]) return;
    ABA = aba; VOLTAR = null;
    document.querySelectorAll("nav.abas button").forEach(function (b) { b.setAttribute("aria-selected", b.dataset.aba === aba ? "true" : "false"); });
    palco.replaceChildren();
    ABAS[aba]();
    window.scrollTo(0, 0);
  }
  function detalhe(voltar) { VOLTAR = voltar; palco.replaceChildren(); window.scrollTo(0, 0); }
  document.getElementById("voltar").addEventListener("click", function () {
    if (O && VOLTAR) { var v = VOLTAR; VOLTAR = null; return v(); }
    if (O && ABA && ABA !== "buscar") return abrir("buscar");
    location.href = "entrar.html";
  });
  function podeGravar() { return !!(O && (O.pode_cadastrar || O.pode_sugerir)); }

  /* ---------- Buscar empresa ---------- */
  var ULTIMA = { texto: "", tipo: "", lista: null };
  function telaBuscar() {
    var busca = entrada("search", ULTIMA.texto, { maxlength: 60, placeholder: "Nome, código RC ou CNPJ" });
    var tipo = seletor([["cliente", "Clientes"], ["fornecedor", "Fornecedores (representadas)"]], "Clientes e fornecedores", ULTIMA.tipo);
    var bBusca = el("button", { type: "button", text: "Buscar" });
    var m = el("p", { class: "msg", role: "alert" }), lista = el("div", { class: "lista" });
    function mostrar(empresas) {
      lista.replaceChildren();
      if (!empresas.length) { lista.append(el("p", { class: "dica", text: "Nenhuma empresa encontrada. Tente outra palavra, o código RC ou o CNPJ." })); return; }
      empresas.forEach(function (e) {
        var sub = [e.tipo === "fornecedor" ? "Fornecedor" : "Cliente", e.codigo, e.razao_social, e.cnpj && !e.avulso ? "CNPJ " + cnpjF(e.cnpj) : null].filter(Boolean).join(" · ");
        lista.append(el("button", { type: "button", class: "item", style: "text-align:left;color:inherit;background:var(--sup)", onclick: function () { abrirEmpresa(e, function () { abrir("buscar"); }); } },
          el("span", { class: "t", text: e.nome || e.razao_social || "" }), el("span", { class: "s", text: sub })));
      });
    }
    function buscar() {
      var t = busca.value.trim();
      if (t.length < 2) return msg(m, "Digite pelo menos 2 letras ou números.", "erro");
      trava(bBusca, true); msg(m, "Buscando…");
      chamar("buscar-empresa", { texto: t, tipo: tipo.value || null }).then(function (r) {
        trava(bBusca, false);
        if (!r || !r.ok) return msg(m, erroTexto(r), "erro");
        msg(m, "");
        ULTIMA = { texto: t, tipo: tipo.value, lista: r.empresas || [] };
        mostrar(ULTIMA.lista);
      });
    }
    bBusca.addEventListener("click", buscar);
    busca.addEventListener("keydown", function (ev) { if (ev.key === "Enter") buscar(); });
    var avulso = O.cliente_avulso ? el("button", { type: "button", class: "sec", text: "Contatos sem empresa", onclick: function () {
      abrirEmpresa({ id: O.cliente_avulso.id, nome: O.cliente_avulso.nome, cnpj: O.cliente_avulso.cnpj, tipo: "cliente", avulso: true }, function () { abrir("buscar"); });
    } }) : null;
    palco.append(el("section", { class: "cartao" },
      el("h1", { text: "Contatos de clientes e fornecedores" }),
      el("p", { class: "dica", text: "Busque a empresa para ver os contatos, ligar, chamar no WhatsApp, mandar e-mail ou cadastrar um contato novo." }),
      el("div", { class: "grade" }, campo("Buscar", busca), campo("Tipo", tipo)),
      el("div", { class: "acoes" }, bBusca, avulso), m, lista));
    if (ULTIMA.lista) mostrar(ULTIMA.lista);
    busca.focus();
  }

  /* ---------- Contatos de uma empresa ---------- */
  function vinculoDe(c, emp) {
    return (c.vinculos || []).filter(function (v) { return v.empresa && v.empresa.id === emp.id; })[0] || (c.vinculos || [])[0] || {};
  }
  function abrirEmpresa(emp, voltar, aviso) {
    detalhe(voltar);
    var m = el("p", { class: "msg", role: "status" }), lista = el("div", { class: "lista" }, el("p", { class: "dica", text: "Carregando…" }));
    if (aviso) msg(m, aviso, "ok");
    var sub = [emp.tipo === "fornecedor" ? "Fornecedor" : "Cliente", emp.codigo, emp.razao_social, emp.cnpj && !emp.avulso ? "CNPJ " + cnpjF(emp.cnpj) : null].filter(Boolean).join(" · ");
    var novo = podeGravar() && (O.pode_cadastrar || emp.tipo === "cliente") ? el("button", { type: "button", text: "Novo contato", onclick: function () {
      formulario(emp, null, function () { abrirEmpresa(emp, voltar); });
    } }) : null;
    palco.append(el("section", { class: "cartao" },
      el("h1", { text: emp.nome || emp.razao_social || "" }), el("p", { class: "dica", text: sub }), m, lista,
      novo ? el("div", { class: "acoes" }, novo) : el("p", { class: "dica", text: "Seu perfil de acesso pode ver os contatos, mas não cadastrar nem editar." })));
    chamar("contatos-empresa", { tipo: emp.tipo === "fornecedor" ? "fornecedor" : "cliente", id: emp.id }).then(function (r) {
      lista.replaceChildren();
      if (!r || !r.ok) { lista.append(el("p", { class: "msg erro", text: erroTexto(r) })); return; }
      var cs = r.contatos || [];
      if (!cs.length) { lista.append(el("p", { class: "dica", text: "Nenhum contato cadastrado para esta empresa." })); return; }
      cs.forEach(function (c) {
        var v = vinculoDe(c, emp);
        var linha = [v.funcao && v.funcao.nome, v.cargo && v.cargo.nome].filter(Boolean).join(" · ");
        var reps = (v.representadas || []).map(function (x) { return x.nome; }).join(", ");
        var ed = (c.editavel || c.pode_sugerir) ? el("div", { class: "acoes" }, el("button", { type: "button", class: "sec", text: c.editavel ? "Editar" : "Sugerir mudança", onclick: function () {
          formulario(emp, c, function () { abrirEmpresa(emp, voltar); });
        } })) : null;
        lista.append(el("div", { class: "item" },
          el("span", { class: "t", text: c.nome_completo || [c.nome, c.sobrenome].filter(Boolean).join(" ") }),
          linha ? el("span", { class: "s", text: linha }) : null,
          reps ? el("span", { class: "s", text: "Atende: " + reps }) : null,
          c.observacao ? el("span", { class: "s", text: c.observacao }) : null,
          linksDoContato(c), ed));
      });
    });
  }

  /* ---------- Novo / editar contato ---------- */
  function formulario(emp, c, depois) {
    detalhe(depois);
    var forn = emp.tipo === "fornecedor";
    var v = c ? vinculoDe(c, emp) : {};
    var tels = (c && c.telefones) || [], ems = ((c && c.emails) || []).map(emailDe);
    var f = {
      nome: entrada("text", c ? c.nome : "", { maxlength: 60, required: true }),
      sobrenome: entrada("text", c ? c.sobrenome : "", { maxlength: 80 }),
      tratamento: seletor([["Sr.", "Sr."], ["Sra.", "Sra."], ["Dr.", "Dr."], ["Dra.", "Dra."]], "Nenhum", c && c.tratamento),
      apelido: entrada("text", c ? c.apelido : "", { maxlength: 80 }),
      funcao: seletor((O.funcoes || []).filter(function (x) { return (x.vale_para || []).indexOf(forn ? "fornecedor" : "cliente") >= 0; })
        .map(function (x) { return [x.id, x.setor ? x.nome + " (" + x.setor + ")" : x.nome]; }), "Escolha…", v.funcao && v.funcao.id),
      cargo: seletor((O.cargos || []).map(function (x) { return [x.id, x.nome]; }), "Escolha…", v.cargo && v.cargo.id),
      observacao: el("textarea", { rows: "2", maxlength: "1000" })
    };
    if (c && c.observacao) f.observacao.value = c.observacao;
    var telIn = [0, 1].map(function (i) {
      var t = tels[i] || {}, num = String(t.numero || "").replace(/^\+55/, "");
      return { num: entrada("tel", num, { inputmode: "tel", maxlength: 20, placeholder: "Ex.: 21 99999-9999" }), zap: marca("É WhatsApp", t.whatsapp) };
    });
    var emIn = [0, 1].map(function (i) { return entrada("email", ems[i] || "", { inputmode: "email", autocapitalize: "off", maxlength: 120 }); });
    var repSel = (v.representadas || []).map(function (x) { return x.id; });
    var reps = (O.representadas || []).map(function (x) { return marca(x.nome, repSel.indexOf(x.id) >= 0, x.id); });
    var informes = marca("Aceita receber informes (tabelas, avisos de produto)", c ? c.aceita_informes !== false : true);
    var marketing = marca("Aceita receber marketing", c ? !!c.aceita_marketing : false);
    var m = el("p", { class: "msg", role: "alert" });
    var sug = !O.pode_cadastrar;
    var bSalvar = el("button", { type: "button", text: sug ? "Enviar para o gestor" : "Salvar" });
    var bCancelar = el("button", { type: "button", class: "sec", text: "Cancelar", onclick: depois });

    bSalvar.addEventListener("click", function () {
      var falta = [];
      var nome = f.nome.value.trim();
      if (!nome) falta.push("primeiro nome");
      var telefones = [];
      telIn.forEach(function (t) {
        var d = t.num.value.replace(/\D/g, "");
        if (!d) return;
        if (d.length >= 12 && d.indexOf("55") === 0) d = d.slice(2);
        if (d.length < 10 || d.length > 11) { falta.push("telefone com DDD de 2 dígitos e o número completo"); return; }
        var w = t.zap.caixa.checked;
        telefones.push({ numero: "+55" + d, rotulo: w ? "whatsapp" : (d.length === 11 ? "celular" : "trabalho"), whatsapp: w });
      });
      var emails = [];
      emIn.forEach(function (e) {
        var x = e.value.trim().toLowerCase();
        if (!x) return;
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(x)) { falta.push("e-mail válido (sem espaço, com @ e domínio)"); return; }
        emails.push({ email: x });
      });
      if (!telefones.length && !emails.length) falta.push("um telefone ou um e-mail");
      if (!f.funcao.value) falta.push("função");
      if (!f.cargo.value) falta.push("cargo");
      var repsMarcadas = reps.filter(function (r) { return r.caixa.checked; }).map(function (r) { return r.caixa.value; });
      if (!forn && !repsMarcadas.length) falta.push("pelo menos uma representada");
      if (falta.length) return msg(m, "Confira: " + falta.join(", ") + ".", "erro");

      var meu = { tipo: forn ? "fornecedor" : "cliente", empresa_id: emp.id, funcao_id: f.funcao.value, cargo_id: f.cargo.value, representadas: repsMarcadas };
      if (v.principal !== undefined) meu.principal = !!v.principal;
      var vinculos = [meu];
      // mantém os outros vínculos do contato (outras lojas da mesma rede, por exemplo) como estão
      if (c) (c.vinculos || []).forEach(function (x) {
        if (!x.empresa || x.empresa.id === emp.id) return;
        vinculos.push({ tipo: x.tipo === "fornecedor" ? "fornecedor" : "cliente", empresa_id: x.empresa.id, funcao_id: x.funcao && x.funcao.id,
          cargo_id: x.cargo && x.cargo.id, principal: !!x.principal, representadas: (x.representadas || []).map(function (y) { return y.id; }) });
      });
      var dados = {
        nome: nome, sobrenome: f.sobrenome.value.trim() || null, tratamento: f.tratamento.value || null, apelido: f.apelido.value.trim() || null,
        observacao: f.observacao.value.trim() || null, aceita_informes: informes.caixa.checked, aceita_marketing: marketing.caixa.checked,
        telefones: telefones, emails: emails, vinculos: vinculos
      };
      var corpo = { dados: dados };
      if (c) { corpo.id = c.id; corpo.versao = c.versao; }
      trava(bSalvar, true); msg(m, "Gravando…");
      chamar("salvar-contato", corpo).then(function (r) {
        trava(bSalvar, false);
        if (r && r.ok) {
          return abrirEmpresa(emp, VOLTAR_EMPRESA(emp), r.sugestao ? "Enviado para o gestor aprovar. O contato aparece aqui depois da aprovação." : "Contato salvo.");
        }
        msg(m, erroTexto(r), "erro");
      });
    });

    var quem = c ? "Editar contato" : "Novo contato";
    palco.append(el("section", { class: "cartao" },
      el("h1", { text: quem }), el("p", { class: "dica", text: emp.nome || "" }),
      el("div", { class: "grade" }, campo("Primeiro nome", f.nome, true), campo("Sobrenome", f.sobrenome), campo("Tratamento", f.tratamento), campo("Apelido", f.apelido)),
      el("h2", { text: "Telefone e e-mail" }),
      el("p", { class: "dica", text: "Informe pelo menos um telefone ou um e-mail. Telefone com DDD de 2 dígitos e o número completo." }),
      el("div", { class: "grade" },
        campo("Telefone 1", telIn[0].num, false), telIn[0].zap.rotulo,
        campo("Telefone 2", telIn[1].num, false), telIn[1].zap.rotulo,
        campo("E-mail", emIn[0]), campo("Outro e-mail", emIn[1])),
      el("h2", { text: "Na empresa" }),
      el("div", { class: "grade" }, campo("Função", f.funcao, true), campo("Cargo", f.cargo, true)),
      forn ? el("p", { class: "dica", text: "Contato de fornecedor: a própria representada entra como quem ele atende." })
        : el("div", null, el("p", { class: "obrig", text: "Representadas que atendem este contato" }), el("div", { class: "marcas" }, reps.map(function (r) { return r.rotulo; }))),
      el("h2", { text: "Comunicação" }),
      el("div", { class: "marcas" }, informes.rotulo, marketing.rotulo),
      campo("Observação", f.observacao),
      sug ? el("p", { class: "dica", text: "O gestor confere antes de o contato entrar no cadastro." }) : null,
      m, el("div", { class: "acoes" }, bSalvar, bCancelar)));
    f.nome.focus();
  }
  // depois de gravar, o Voltar da ficha da empresa leva para a busca
  function VOLTAR_EMPRESA() { return function () { abrir("buscar"); }; }

  /* ---------- Lista de contatos (só monta; não envia nada) ---------- */
  function telaLista() {
    var reps = (O.representadas || []).map(function (x) { return marca(x.nome, false, x.id); });
    var fns = (O.funcoes || []).map(function (x) { return marca(x.nome, false, x.id); });
    var cgs = (O.cargos || []).map(function (x) { return marca(x.nome, false, x.id); });
    var tipo = seletor([["cliente", "Clientes"], ["fornecedor", "Fornecedores"], ["ambos", "Clientes e fornecedores"]], null, "cliente");
    var canal = seletor([["qualquer", "Qualquer"], ["whatsapp", "Tem WhatsApp"], ["telefone", "Tem telefone"], ["email", "Tem e-mail"]], null, "qualquer");
    var aceita = marca("Só quem aceita receber informes", true);
    var bMontar = el("button", { type: "button", text: "Montar lista" });
    var m = el("p", { class: "msg", role: "alert" }), saida = el("div", { class: "lista" });
    function grupo(titulo, itens) {
      return el("details", null, el("summary", { style: "font-weight:900;cursor:pointer", text: titulo + " (deixe tudo desmarcado para todas)" }),
        el("div", { class: "marcas", style: "margin-top:8px" }, itens.map(function (x) { return x.rotulo; })));
    }
    function copiar(texto, botao) {
      if (!navigator.clipboard) return msg(m, "Este navegador não deixa copiar. Selecione a lista e copie.", "erro");
      navigator.clipboard.writeText(texto).then(function () { msg(m, botao + ": copiado.", "ok"); }, function () { msg(m, "Não consegui copiar.", "erro"); });
    }
    bMontar.addEventListener("click", function () {
      var r1 = reps.filter(function (x) { return x.caixa.checked; }).map(function (x) { return x.caixa.value; });
      if (!r1.length) return msg(m, "Marque pelo menos uma representada.", "erro");
      var corpo = {
        representadas: r1,
        funcoes: fns.filter(function (x) { return x.caixa.checked; }).map(function (x) { return x.caixa.value; }),
        cargos: cgs.filter(function (x) { return x.caixa.checked; }).map(function (x) { return x.caixa.value; }),
        canal: canal.value, tipo: tipo.value, so_quem_aceita: aceita.caixa.checked
      };
      trava(bMontar, true); msg(m, "Montando…"); saida.replaceChildren();
      chamar("lista-envio", corpo).then(function (r) {
        trava(bMontar, false);
        if (!r || !r.ok) return msg(m, erroTexto(r), "erro");
        var cs = r.contatos || [];
        msg(m, cs.length + (cs.length === 1 ? " contato" : " contatos") + ". A lista só aparece aqui: nenhuma mensagem é enviada.", "ok");
        if (!cs.length) return;
        var tbody = el("tbody");
        cs.forEach(function (c) {
          var tl = c.telefone ? linkTel(c.link_tel ? String(c.link_tel).replace(/^tel:/, "") : "") : null;
          var celTel = el("td"), celMail = el("td");
          if (c.telefone) celTel.append(tl ? el("a", { href: tl, text: c.telefone }) : c.telefone);
          if (c.telefone && c.whatsapp && c.link_tel) { var w = linkZap(String(c.link_tel).replace(/^tel:/, "")); if (w) celTel.append(" ", el("a", { href: w, target: "_blank", rel: "noopener noreferrer", text: "WhatsApp" })); }
          if (c.email) { var a = linkMail(c.email); celMail.append(a ? el("a", { href: a, text: c.email }) : c.email); }
          tbody.append(el("tr", null, el("td", { text: c.nome || "" }), el("td", { text: c.empresa || "" }),
            el("td", { text: [c.funcao, c.cargo].filter(Boolean).join(" · ") }), celTel, celMail,
            el("td", { text: (c.representadas || []).join(", ") })));
        });
        var fones = cs.filter(function (c) { return c.telefone; }).map(function (c) { return c.nome + " - " + c.telefone; }).join("\n");
        var mails = cs.filter(function (c) { return c.email; }).map(function (c) { return c.email; }).join(", ");
        saida.append(
          el("div", { class: "acoes" },
            fones ? el("button", { type: "button", class: "sec", text: "Copiar telefones", onclick: function () { copiar(fones, "Telefones"); } }) : null,
            mails ? el("button", { type: "button", class: "sec", text: "Copiar e-mails", onclick: function () { copiar(mails, "E-mails"); } }) : null),
          el("div", { class: "rolar" }, el("table", null,
            el("thead", null, el("tr", null, ["Nome", "Empresa", "Função · cargo", "Telefone", "E-mail", "Representadas"].map(function (h) { return el("th", { text: h }); }))),
            tbody)));
      });
    });
    palco.append(el("section", { class: "cartao" },
      el("h1", { text: "Lista de contatos" }),
      el("p", { class: "dica", text: "Monte a lista por representada, função e cargo (por exemplo: GODAM + Comprador). A lista só aparece na tela para você usar: o sistema não envia nada." }),
      el("p", { class: "obrig", text: "Representadas" }), el("div", { class: "marcas" }, reps.map(function (x) { return x.rotulo; })),
      grupo("Funções", fns), grupo("Cargos", cgs),
      el("div", { class: "grade" }, campo("Empresas", tipo), campo("Meio de contato", canal)),
      aceita.rotulo,
      el("div", { class: "acoes" }, bMontar), m, saida));
  }

  /* ---------- início ---------- */
  if (!token()) { semSessao(); return; }
  chamar("opcoes", {}).then(function (r) {
    if (!r || !r.ok) { if (token()) palco.replaceChildren(el("section", { class: "cartao" }, el("p", { class: "msg erro", text: erroTexto(r) }))); return; }
    O = r.opcoes || {};
    abrir("buscar");
  });
})();
