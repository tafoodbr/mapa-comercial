/**
 * Recebe os leads do filtro "Modelo ideal" (landing de parceria) e grava uma linha por lead.
 * Cole este código em Extensões > Apps Script da planilha de leads e publique como App da Web
 * (Executar como: Eu; Quem pode acessar: Qualquer pessoa). Passo a passo no README.
 */
const ABA = "Leads modelo ideal";
const COLUNAS = [
  ["data_hora", "Data/hora"], ["nome", "Nome"], ["whatsapp", "WhatsApp"], ["estabelecimento", "Estabelecimento"],
  ["cidade", "Cidade"], ["segmento", "Segmento"], ["porte", "Porte calculado"], ["refeicoes_dia", "Refeições/dia"],
  ["porte_no_nicho", "Porte no nicho"], ["variedade", "Variedade de utensílios"], ["utensilios", "Utensílios"],
  ["maior_peca_cm", "Maior peça (cm)"], ["espaco", "Espaço"], ["preferencias", "Preferências"],
  ["modelo_principal", "Modelo principal"], ["alternativa", "Alternativa"],
  ["codigo_parceria", "Código do convite"], ["parceiro", "Indicado por"],
];

function doPost(e) {
  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const planilha = SpreadsheetApp.getActiveSpreadsheet();
    const aba = planilha.getSheetByName(ABA) || planilha.insertSheet(ABA);
    if (aba.getLastRow() === 0) aba.appendRow(COLUNAS.map(c => c[1]));
    const p = (e && e.parameter) || {};
    const linha = COLUNAS.map(([chave]) => chave === "data_hora" ? new Date() : limpar(p[chave]));
    aba.appendRow(linha);
    return ContentService.createTextOutput(JSON.stringify({ ok: true })).setMimeType(ContentService.MimeType.JSON);
  } finally {
    lock.releaseLock();
  }
}

// Evita que um texto começando com = + - @ vire fórmula na planilha.
function limpar(v) {
  const s = String(v == null ? "" : v).slice(0, 500);
  return /^[=+\-@]/.test(s) ? "'" + s : s;
}
