# Planilha Google para os leads do filtro "Modelo ideal"

1. No Google Drive, crie uma planilha nova (ex.: "Leads RestoClean - Modelo ideal").
2. Na planilha, abra **Extensões > Apps Script**.
3. Apague o que estiver no editor, cole todo o conteúdo de `modelo-ideal.gs` e clique em **Salvar** (ícone de disquete).
4. Clique em **Implantar > Nova implantação**. Na engrenagem "Selecionar tipo", escolha **App da Web**.
   - Executar como: **Eu**
   - Quem pode acessar: **Qualquer pessoa**
5. Clique em **Implantar**. O Google pede para autorizar: escolha a sua conta, depois "Avançado" e "Acessar (não seguro)". Isso aparece porque o script é seu e ainda não foi verificado pelo Google; ele só grava na sua planilha.
6. Copie o **URL do app da Web** (termina em `/exec`).
7. Em `parceria/index.html`, coloque esse link entre as aspas de `const PLANILHA_LEADS_URL = "";`.

A aba "Leads modelo ideal" é criada sozinha no primeiro lead, com o cabeçalho.
Enquanto o link estiver vazio, o lead é enviado pelo WhatsApp da RestoClean (o botão abre o WhatsApp com o resumo).

Se um dia mudar o código do script: **Implantar > Gerenciar implantações > lápis > Versão: Nova versão > Implantar**. Assim o link continua o mesmo.

## Testes da lógica
No terminal, na pasta do repositório: `node testes/modelo-ideal.test.js`
