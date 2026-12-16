const M = require(process.argv[2] || require("path").join(__dirname, "../parceria/modelo-ideal.js"));
const casos = [
  ["1. Hamburgueria 220, grelhas+coifa+GN, peça 60x30x5, espaço 180x200", { segmento:"hamburgueria", refeicoes:220, utensilios:["grelhas","coifa","gn"], peca:[600,300,50], espaco:{comprimento:1800, profundidade:2000} }, r => r.principal?.m.nome==="M-130" && r.alternativa?.m.nome==="M-100H", "M-130 / alt. M-100H"],
  ["2. Padaria 250, assadeiras, sem medidas", { segmento:"padaria", refeicoes:250, utensilios:["assadeiras"] }, r => r.principal?.m.nome==="M-100H", "M-100H"],
  ["3. Padaria 250, assadeiras, comprimento 100 cm", { segmento:"padaria", refeicoes:250, utensilios:["assadeiras"], espaco:{comprimento:1000} }, r => r.principal?.m.nome==="M-100", "M-100"],
  ["4. Hortifrúti 200, caixas FLV", { segmento:"hortifruti", refeicoes:200, utensilios:["flv"] }, r => r.principal?.m.nome==="M-150", "M-150"],
  ["5. Churrascaria 450, espetos", { segmento:"churrascaria", refeicoes:450, utensilios:["espetos"] }, r => r.principal?.m.nome==="E-270", "E-270"],
  ["6. Restaurante 850", { segmento:"restaurante", refeicoes:850 }, r => r.principal?.m.familia==="SE-350", "família SE-350"],
  ["Extra: hamburgueria pequena, filtro de coifa 79x60x5", { segmento:"hamburgueria", porteNicho:"pequeno", utensilios:["coifa"], peca:[790,600,50] }, r => r.principal?.m.nome==="M-100H" && r.ranking.every(x=>x.m.nome!=="M-100"), "M-100H, sem M-100 na lista"],
  ["7. Indústria, porte grande", { segmento:"industria", porteNicho:"grande" }, r => r.principal?.m.familia==="M-600", "família M-600"],
];
let falhas = 0;
for (const [nome, d, ok, esperado] of casos) {
  const r = M.recomendar(d); const passou = ok(r); if (!passou) falhas++;
  console.log(`${passou?"PASSOU":"FALHOU"} | ${nome} | esperado ${esperado} | obtido ${r.principal?.m.nome} (${r.principal?.pts}) / alt. ${r.alternativa?.m.nome} (${r.alternativa?.pts})`);
}
// Teste 8: varre todos os segmentos, portes, variedades, utensílios e preferências.
const proibidos = ["M-100","E-270T","SE-350","SE-350E","SE-350ITT","SE-350T","M-600E","M-600EIT"];
const segs = ["restaurante","padaria","hamburgueria","churrascaria","bistro","bolos","acougue","hortifruti","industria"];
const uts = ["gn","panelas","coifa","grelhas","assadeiras","flv","espetos","tabuas","fritura","pequenos"];
let combos = 0, violacoes = 0;
for (const s of segs) for (const ref of [50,250,400,700,1200]) for (const v of ["pouca","media","grande"])
 for (const u of [[], ...uts.map(x=>[x]), uts]) for (const el of [false,true]) for (const ta of [false,true]) {
  const r = M.recomendar({ segmento:s, refeicoes:ref, variedade:v, utensilios:u, eletrica:el, talha:ta, espaco:{sobBancada:true, alturaLivre:850} });
  combos++;
  for (const x of [r.principal, r.alternativa, ...r.ranking]) if (x && proibidos.includes(x.m.nome)) violacoes++;
 }
console.log(`${violacoes===0?"PASSOU":"FALHOU"} | 8. Sob bancada, altura livre 85 cm | ${combos} combinações testadas, ${violacoes} vezes apareceu modelo proibido`);
if (violacoes) falhas++;
console.log("Modelos que sobram sob bancada 85 cm:", M.recomendar({segmento:"restaurante",refeicoes:200,espaco:{sobBancada:true,alturaLivre:850}}).ranking.map(x=>x.m.nome).join(", "));
process.exit(falhas?1:0);
