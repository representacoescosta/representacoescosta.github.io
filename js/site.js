/* Site da Representações Costa: catálogo, Instagram, menu do celular e abas de produtos.
   Fica num arquivo à parte para a página poder usar uma política de segurança (CSP) sem scripts embutidos. */
/* Catálogo. Para colocar a foto de um produto, salve o arquivo em img/produtos/ com o nome indicado em "foto".
   Enquanto a foto não existir, o cartão mostra o nome do produto no lugar. */
const LINHAS = [
  {id:"queijos", nome:"Queijos", marca:"GODAM", itens:[
    {n:"Queijo Minas Frescal", d:"500 g e 1 kg", foto:"godam-minas-frescal.jpg"},
    {n:"Queijo Minas Frescal em pote", d:"500 g · tradicional, Light e Light ZEROLAC", foto:"godam-minas-frescal-pote.jpg"},
    {n:"Queijo Minas Padrão", d:"200 g, 350 g, 400 g e 450 g · também ZEROLAC Light", foto:"godam-minas-padrao.jpg"},
    {n:"Queijo Prato", d:"Peça de 400 g", foto:"godam-prato.jpg"},
    {n:"Queijo Fresco Premium", d:"500 g e 1 kg", foto:"godam-fresco-premium.jpg"},
    {n:"Queijo Coalho Palito", d:"400 g e ZEROLAC 330 g", foto:"godam-coalho-palito.jpg"}
  ]},
  {id:"requeijao", nome:"Requeijão", marca:"GODAM", itens:[
    {n:"Requeijão Cremoso", d:"200 g e 410 g · tradicional e Light", foto:"godam-requeijao.jpg"},
    {n:"Requeijão Cremoso ZEROLAC", d:"Light 200 g", foto:"godam-requeijao-zerolac.jpg"},
    {n:"Requeijão com sabores", d:"Cheddar, Ervas Finas e Gorgonzola · 200 g", foto:"godam-requeijao-sabores.jpg"},
    {n:"DICAMPI", d:"Mistura de requeijão 200 g, 410 g e 1,8 kg", foto:"dicampi.jpg"}
  ]},
  {id:"manteiga-ricota", nome:"Manteiga e ricota", marca:"GODAM", itens:[
    {n:"Manteiga Primeira Qualidade", d:"Com sal · 200 g e 500 g", foto:"godam-manteiga.jpg"},
    {n:"Manteiga Extra ZEROLAC", d:"Com sal · 200 g", foto:"godam-manteiga-zerolac.jpg"},
    {n:"Creme de Ricota", d:"180 g · Tradicional, Light, Peito de Peru, Ervas Finas, Tomate Seco e Alho-poró", foto:"godam-creme-ricota.jpg"}
  ]},
  {id:"leite", nome:"Leites", marca:"GODAM", itens:[
    {n:"Leite UHT Integral", d:"1 L", foto:"godam-leite-integral.jpg"},
    {n:"Leite UHT Semidesnatado", d:"1 L", foto:"godam-leite-semidesnatado.jpg"},
    {n:"Leite UHT Desnatado", d:"1 L", foto:"godam-leite-desnatado.jpg"},
    {n:"Leite em Pó Integral Instantâneo", d:"350 g", foto:"godam-leite-po.jpg"}
  ]},
  {id:"carnes", nome:"Carnes", marca:"Sabor de Minas", itens:[
    {n:"Carcaça bovina", d:"Boi casado", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/f/f0/Remote_Grading_Pilot_for_Beef_%2820231223-USDA-AMS-RDC-0005%29.jpg/500px-Remote_Grading_Pilot_for_Beef_%2820231223-USDA-AMS-RDC-0005%29.jpg"},
    {n:"Traseiro bovino", d:"Quarto traseiro", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/8e/Hindquarter_of_beef.png/500px-Hindquarter_of_beef.png"},
    {n:"Dianteiro bovino", d:"Quarto dianteiro", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/3/35/H%C3%B6grev%2C_r%C3%A5.jpg/500px-H%C3%B6grev%2C_r%C3%A5.jpg"},
    {n:"Ponta de agulha", d:"Costela bovina", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/1/13/Costela_bovina.jpg/500px-Costela_bovina.jpg"},
    {n:"Meia carcaça suína", d:"Resfriada", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/bf/HK_Sai_Ying_Pun_%E8%B1%AC%E8%82%89_Pork_hanging_half_n_half_August_2017_IX1_03.jpg/500px-HK_Sai_Ying_Pun_%E8%B1%AC%E8%82%89_Pork_hanging_half_n_half_August_2017_IX1_03.jpg"}
  ]},
  {id:"miudos", nome:"Miúdos", marca:"Sabor de Minas", itens:[
    {n:"Rabada", d:"Rabo bovino", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/b/b9/Australian_oxtail_%281%29.jpg/500px-Australian_oxtail_%281%29.jpg"},
    {n:"Língua bovina", d:"", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/64/Brazilian_beef_tongue.jpg/500px-Brazilian_beef_tongue.jpg"},
    {n:"Bucho", d:"Estômago bovino", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7a/Beef_tripe.jpg/500px-Beef_tripe.jpg"},
    {n:"Fígado bovino", d:"", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/7/7d/Raw_veal_liver%2C_2010.jpg/500px-Raw_veal_liver%2C_2010.jpg"},
    {n:"Coração bovino", d:"", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/67/Beef_heart_1.jpg/500px-Beef_heart_1.jpg"},
    {n:"Mocotó", d:"Bovino", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/6/6a/%28093947.jpg%29_Carne_P%C3%A9_de_Boi.jpg/500px-%28093947.jpg%29_Carne_P%C3%A9_de_Boi.jpg"},
    {n:"Fressura (fissura)", d:"Bovina · pulmão, coração e fígado", foto:"https://thumb.wikimedia.org/wikipedia/commons/thumb/8/87/Com%C3%A9rcio_de_mi%C3%BAdos_bovinos_-_20250524_090916.jpg/500px-Com%C3%A9rcio_de_mi%C3%BAdos_bovinos_-_20250524_090916.jpg"}
  ]}
];

const esc = s => s.replace(/[&<>"]/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));

/* ===== INSTAGRAM =====
   1) Feed automático: cole em BEHOLD_FEED_ID o "Feed ID" gerado em behold.so depois de conectar o @representacoescostarj.
   2) Destaques escolhidos: cole em DESTAQUES os links dos posts (ex.: "https://www.instagram.com/p/XXXX/").
   Enquanto os dois estiverem vazios, a seção fica escondida. */
const BEHOLD_FEED_ID = "1wIuT9c30U3RoGgbuZAI";
const DESTAQUES = [
  "https://www.instagram.com/p/Db0T1AUjdnz/",
  "https://www.instagram.com/reel/Dej6YJoRE77/",
  "https://www.instagram.com/p/DdZuSuiCLju/"
];

(function instagram(){
  const temFeed = !!BEHOLD_FEED_ID, temDest = DESTAQUES.length > 0;
  if (!temFeed && !temDest) return;
  document.getElementById("instagram").hidden = false;
  document.getElementById("menu-ig").hidden = false;
  if (temFeed) {
    document.getElementById("ig-feed").hidden = false;
    const w = document.createElement("behold-widget");
    w.setAttribute("feed-id", BEHOLD_FEED_ID);
    document.getElementById("ig-feed-alvo").appendChild(w);
    const s = document.createElement("script");
    s.type = "module"; s.src = "https://w.behold.so/widget.js";
    s.onerror = () => { document.getElementById("ig-feed").hidden = true; };
    document.head.appendChild(s);
  }
  if (temDest) {
    document.getElementById("ig-destaques").hidden = false;
    document.getElementById("ig-grade").innerHTML = DESTAQUES.map(u => {
      const link = u.split("?")[0].replace(/\/?$/, "/");
      return `<blockquote class="instagram-media" data-instgrm-permalink="${esc(link)}?utm_source=ig_embed" data-instgrm-version="14"><a class="ig-cartao" href="${esc(link)}" target="_blank" rel="noopener"><img src="img/mascote/costinha-avatar.svg" alt="" width="56" height="60">Post da Representações Costa<span>Ver no Instagram</span></a></blockquote>`;
    }).join("");
    const s = document.createElement("script");
    s.async = true; s.src = "https://www.instagram.com/embed.js";
    document.body.appendChild(s);
  }
})();

/* Menu no celular */
(function(){
  const bt = document.querySelector(".menu-bt"), nav = document.getElementById("menu-principal");
  if (!bt || !nav) return;
  const fechar = () => { nav.classList.remove("aberto"); bt.setAttribute("aria-expanded","false"); bt.setAttribute("aria-label","Abrir menu"); };
  bt.addEventListener("click", () => {
    const abrir = !nav.classList.contains("aberto");
    nav.classList.toggle("aberto", abrir);
    bt.setAttribute("aria-expanded", String(abrir));
    bt.setAttribute("aria-label", abrir ? "Fechar menu" : "Abrir menu");
  });
  nav.addEventListener("click", e => { if (e.target.closest("a")) fechar(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape") fechar(); });
})();

/* Botão flutuante do WhatsApp: no celular só aparece depois do topo, para não cobrir os números */
(function(){
  const wa = document.querySelector(".wa"), topo = document.querySelector(".destaque");
  if (!wa || !topo || !("IntersectionObserver" in window)) return;
  const celular = window.matchMedia("(max-width:860px)");
  new IntersectionObserver(([e]) => {
    wa.classList.toggle("escondido", celular.matches && e.isIntersecting);
  }).observe(topo);
})();

const abas = document.querySelector(".abas");
const grade = document.getElementById("grade");

function mostrar(id, focar){
  const linha = LINHAS.find(l => l.id === id);
  abas.querySelectorAll(".aba").forEach(b => {
    const sel = b.dataset.id === id;
    b.setAttribute("aria-selected", String(sel));
    b.tabIndex = sel ? 0 : -1;
    if (sel) { grade.setAttribute("aria-labelledby", b.id); if (focar) b.focus(); }
  });
  grade.innerHTML = linha.itens.map(p => `
    <article class="prod">
      <figure>
        <img src="${/^https?:/.test(p.foto)?p.foto:"img/produtos/"+p.foto}" class="${/^https?:/.test(p.foto)?"foto-web":""}" referrerpolicy="no-referrer" alt="${esc(p.n)}" loading="lazy">
        <div class="sem">${esc(p.n)}<small>${esc(linha.marca)}</small></div>
      </figure>
      <div class="info">
        <div class="marca-p">${esc(linha.marca)}</div>
        <h3>${esc(p.n)}</h3>
        ${p.d ? `<p>${esc(p.d)}</p>` : ""}
      </div>
    </article>`).join("");
  /* foto que não carregou: o cartão mostra o nome do produto no lugar */
  grade.querySelectorAll("img").forEach(img => img.addEventListener("error", () => img.parentNode.classList.add("vazia"), { once: true }));
}

abas.innerHTML = LINHAS.map(l => `<button class="aba" role="tab" type="button" id="aba-${l.id}" aria-controls="grade" data-id="${l.id}">${esc(l.nome)}</button>`).join("");
abas.addEventListener("click", e => { const b = e.target.closest(".aba"); if (b) mostrar(b.dataset.id); });
/* teclado: setas trocam de aba, Home e End vão para a primeira e a última */
abas.addEventListener("keydown", e => {
  const ids = LINHAS.map(l => l.id), atual = ids.indexOf(document.activeElement.dataset.id);
  if (atual < 0) return;
  let i = null;
  if (e.key === "ArrowRight") i = (atual + 1) % ids.length;
  else if (e.key === "ArrowLeft") i = (atual - 1 + ids.length) % ids.length;
  else if (e.key === "Home") i = 0;
  else if (e.key === "End") i = ids.length - 1;
  if (i === null) return;
  e.preventDefault(); mostrar(ids[i], true);
});
mostrar(LINHAS[0].id);
