/* =========================================================
   CONFIGURAÇÃO DO STUDIO
   Edite só este arquivo para personalizar.
   Depois de mudar qualquer arquivo, aumente a VERSAO no sw.js
   para os tablets baixarem a atualização.
   ========================================================= */
window.CONFIG = {
  studio: 'Sabrina Galdino',
  monograma: 'SG',
  profissional: 'Sabrina',   // nome usado na saudação da área da esteticista
  subtitulo: 'Esteticista',
  rodape: 'Sabrina Galdino · Esteticista',   // inclua telefone e @ do Instagram

  // Cores usadas no PDF (RGB)
  corAcento: [181, 112, 107],
  corTinta: [94, 55, 52],

  // Área da esteticista: bloqueia sozinha depois de X minutos sem uso
  bloqueioMinutos: 5,

  // Envio das fichas por e-mail (função api/enviar-ficha.js na Vercel).
  // Deixe emailEndpoint vazio para não enviar e-mails.
  emailEndpoint: '',   // versão de teste: sem envio de e-mail
  emailToken: 'troque-este-codigo',   // o mesmo valor de FICHA_TOKEN na Vercel

  // true = começa com clientes de exemplo (só para demonstração)
  exemplos: true   // versão de teste: começa com clientes de exemplo
};
