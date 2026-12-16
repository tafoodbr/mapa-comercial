/* Motor do filtro "Modelo ideal" RestoClean.
   Regras e medidas tiradas do prompt do Fábio (16/12/2026). Pesos = calibração inicial. */
(function (raiz) {
  // Medidas em mm. ext = externo C x L x A; cesto = C x L x A útil.
  const MODELOS = [
    { nome: "M-550",     familia: "M-550",  porte: "P",  ext: [781, 634, 787],   cesto: [482, 521, 410], x10: 8,  sob: true  },
    { nome: "M-100",     familia: "M-100",  porte: "P",  ext: [941, 434, 1023],  cesto: [642, 321, 410], x10: 8,  sob: false },
    { nome: "M-100H",    familia: "M-100H", porte: "P",  ext: [1141, 434, 827],  cesto: [842, 321, 410], x10: 8,  sob: true  },
    { nome: "M-130",     familia: "M-130",  porte: "P",  ext: [941, 434, 787],   cesto: [642, 321, 310], x10: 4,  sob: true  },
    { nome: "M-150",     familia: "M-150",  porte: "P",  ext: [941, 494, 787],   cesto: [642, 381, 310], x10: 5,  sob: true  },
    { nome: "E-270",     familia: "E-270",  porte: "M",  ext: [1191, 494, 833],  cesto: [892, 381, 310], x10: 12, sob: true  },
    { nome: "E-270T",    familia: "E-270",  porte: "M",  ext: [1191, 494, 2021], cesto: [931, 381, 310], x10: 12, sob: false, talha: true },
    { nome: "SE-350",    familia: "SE-350", porte: "G",  ext: [1221, 634, 787],  cesto: [922, 522, 310], x10: 15, sob: false },
    { nome: "SE-350E",   familia: "SE-350", porte: "G",  ext: [1397, 924, 1320], cesto: [961, 524, 310], x10: 15, sob: false, eletrico: true, alturaAberto: 1881 },
    { nome: "SE-350ITT", familia: "SE-350", porte: "G",  ext: [1398, 727, 1999], cesto: [961, 522, 310], x10: 15, sob: false, talha: true },
    { nome: "SE-350T",   familia: "SE-350", porte: "G",  ext: [1221, 634, 1975], cesto: [961, 522, 310], x10: 15, sob: false, talha: true },
    { nome: "M-600E",    familia: "M-600",  porte: "GG", ext: [1481, 1057, 1298],cesto: [1072, 621, 600],x10: 20, sob: false, eletrico: true, alturaAberto: 2101 },
    { nome: "M-600EIT",  familia: "M-600",  porte: "GG", ext: [1651, 1155, 1293],cesto: [1072, 621, 600],x10: 20, sob: false, eletrico: true, alturaAberto: 2101 },
  ];
  const NIVEL = { P: 0, M: 1, G: 2, GG: 3 };

  // Bônus por segmento (chave = modelo ou família).
  const BONUS_SEGMENTO = {
    padaria:      { "M-100H": 25, "E-270": 15, "SE-350": 10, "M-550": -30, "M-130": -30, "M-150": -30 },
    hamburgueria: { "M-100H": 15, "M-130": 15, "M-550": 10 },
    churrascaria: { "E-270": 15, "SE-350": 10 },
    hortifruti:   { "M-150": 20, "E-270": 10 },
    industria:    { "M-600": 25, "SE-350": 10 },
    bolos:        { "M-550": 15 },
    restaurante:  { "M-130": 10, "M-550": 5 },
  };
  // Bônus por utensílio (cada utensílio marcado soma o seu bônus).
  const BONUS_UTENSILIO = {
    flv:        { "M-150": 20, "E-270": 10 },
    assadeiras: { "M-100H": 15, "E-270": 10 },
    coifa:      { "M-130": 10, "M-100H": 10 },
    grelhas:    { "M-130": 10, "M-100H": 10 },
    espetos:    { "E-270": 15, "SE-350": 10 },
    panelas:    { "M-100H": 5, "M-550": 5, "M-600": 5 },
  };
  const bonusDe = (tabela, m) => (tabela[m.nome] ?? 0) + (m.nome !== m.familia ? (tabela[m.familia] ?? 0) : 0);

  function porteDoLead(d) {
    const r = Number(d.refeicoes);
    if (r > 0) return r <= 300 ? "P" : r <= 500 ? "M" : r <= 900 ? "G" : "GG";
    if (d.porteNicho === "grande") return d.segmento === "industria" ? "GG" : "G";
    if (d.porteNicho === "medio") return "M";
    if (d.porteNicho === "pequeno") return "P";
    return null;
  }

  // Altura interna do tanque (mm). Confirmado pelo Fábio em 16/12/2026: a peça pode ficar em pé no tanque
  // (ex.: filtro de coifa 79 x 60 x 5 cm no M-100H: 79 no comprimento, 5 na largura, 60 na altura).
  const ALTURA_TANQUE = { "M-100H": 690, "E-270": 700, "M-100": 890, "M-600": 848 };
  const alturaTanque = (m) => ALTURA_TANQUE[m.nome] ?? ALTURA_TANQUE[m.familia] ?? 650;

  // Procura uma posição (girando a peça em qualquer sentido) em que ela caiba:
  // comprimento e largura dentro do fundo do cesto, altura até a altura interna do tanque.
  // Devolve [comprimento, largura, altura] da peça nessa posição, ou null.
  function encaixe(m, peca) {
    const [a, b, c] = peca, H = alturaTanque(m);
    const fundoMaior = Math.max(m.cesto[0], m.cesto[1]), fundoMenor = Math.min(m.cesto[0], m.cesto[1]);
    const opcoes = [[a, b, c], [a, c, b], [b, c, a]]
      .filter(([x, y, z]) => Math.max(x, y) <= fundoMaior && Math.min(x, y) <= fundoMenor && z <= H)
      .sort((u, v) => u[2] - v[2]); // prefere a peça deitada (menor altura)
    return opcoes[0] || null;
  }

  // Devolve o motivo da eliminação, ou null se o modelo passa.
  function eliminado(m, d) {
    if (d.peca && d.peca.every(v => v > 0) && !encaixe(m, d.peca)) return "a maior peça não cabe no tanque";
    const e = d.espaco || {};
    if (e.comprimento > 0 && m.ext[0] > e.comprimento) return "não cabe no comprimento livre";
    if (e.profundidade > 0 && m.ext[1] + 1000 > e.profundidade) return "não sobra 1 m livre à frente";
    if (e.sobBancada) {
      if (!m.sob) return "não pode ficar debaixo da bancada";
      if (e.alturaLivre > 0 && m.ext[2] > e.alturaLivre) return "mais alto que o espaço sob a bancada";
    }
    return null;
  }

  function pontuar(m, d, porte, todos) {
    let pts = 0; const motivos = [];
    // Porte: grande variedade puxa meio nível acima.
    const alvo = NIVEL[porte] + (d.variedade === "grande" ? 0.5 : 0);
    const dif = NIVEL[m.porte] - alvo;
    pts -= dif > 0 ? 25 * dif : 50 * -dif;
    if (dif === 0 || Math.abs(dif) === 0.5) motivos.push("porte compatível com o volume da operação");
    const bs = bonusDe(BONUS_SEGMENTO[d.segmento] || {}, m);
    pts += bs; if (bs > 0) motivos.push("indicado para o seu segmento");
    for (const u of d.utensilios || []) {
      const bu = bonusDe(BONUS_UTENSILIO[u] || {}, m);
      pts += bu; if (bu > 0) motivos.push("atende " + (ROTULO_UTENSILIO[u] || u));
    }
    if (m.nome === "M-100") {
      const h = todos.find(x => x.nome === "M-100H");
      if (eliminado(h, d) === "não cabe no comprimento livre") { pts += 20; motivos.push("cabe no comprimento disponível, onde o M-100H não cabe"); }
      else pts -= 15;
    }
    if (d.eletrica) {
      if (m.eletrico) { pts += 12; motivos.push("elevação elétrica do cesto"); }
      else if (m.familia === "SE-350" || m.familia === "M-600") pts -= 12;
    }
    if (d.talha) {
      if (m.talha) { pts += 12; motivos.push("versão com talha"); }
      else if (NIVEL[m.porte] >= 1) pts -= 8;
    } else if (m.talha) pts -= 8;
    return { pts, motivos };
  }

  const ROTULO_UTENSILIO = { gn: "GN's", panelas: "panelas grandes", coifa: "filtros de coifa", grelhas: "grelhas",
    assadeiras: "assadeiras", flv: "caixas plásticas FLV", espetos: "espetos", tabuas: "tábuas de corte",
    fritura: "cestos de fritura", pequenos: "espátulas e utensílios pequenos" };

  function recomendar(d) {
    const porte = porteDoLead(d);
    // M-100 só aparece (como principal ou alternativa) quando falta comprimento para o M-100H (Fábio, 16/12/2026).
    const semEspacoM100H = eliminado(MODELOS.find(x => x.nome === "M-100H"), d) === "não cabe no comprimento livre";
    const lista = MODELOS.map(m => ({ m, motivo: eliminado(m, d) || (m.nome === "M-100" && !semEspacoM100H ? "só indicado quando o M-100H não cabe no comprimento" : null) }));
    const ok = lista.filter(x => !x.motivo).map(x => ({ m: x.m, ...pontuar(x.m, d, porte || "P", MODELOS) }));
    ok.sort((a, b) => b.pts - a.pts || (a.m.ext[0] * a.m.ext[1]) - (b.m.ext[0] * b.m.ext[1]));
    const principal = ok[0] || null;
    const alternativa = principal ? ok.find(x => x.m.familia !== principal.m.familia) || null : null;
    return { porte, principal, alternativa, ranking: ok, eliminados: lista.filter(x => x.motivo).map(x => ({ nome: x.m.nome, motivo: x.motivo })) };
  }

  raiz.ModeloIdeal = { MODELOS, ROTULO_UTENSILIO, porteDoLead, recomendar, encaixe, alturaTanque };
  if (typeof module !== "undefined") module.exports = raiz.ModeloIdeal;
})(typeof window !== "undefined" ? window : globalThis);
