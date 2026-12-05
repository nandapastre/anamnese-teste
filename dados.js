/* =========================================================
   ONDE OS DADOS FICAM GUARDADOS
   Tudo fica no próprio tablet (IndexedDB), e o app funciona sem internet.
   A internet só é usada para enviar as fichas por e-mail: sem conexão,
   elas entram numa fila e são enviadas sozinhas quando a internet voltar.
   ========================================================= */
(() => {
const C = window.CONFIG;
const enviaEmail = !!C.emailEndpoint;

function resumo(slug, d, estrutura){
  return { procedimento: slug, cliente_chave: FICHA.chaveCliente(d.nome, d.nascimento), nome: d.nome, nascimento: d.nascimento || null,
    telefone: d.telefone, email: d.email || null, alertas: FICHA.alertas(estrutura?.secoes || slug, d) };
}
const novoId = () => crypto.randomUUID ? crypto.randomUUID() : 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, c => { const r = Math.random()*16|0; return (c === 'x' ? r : (r&3|8)).toString(16); });

/* ---------- banco local (IndexedDB), com reserva em memória ---------- */
const STORES = ['fichas', 'clientes', 'atendimentos', 'medidas', 'fila', 'meta', 'convites'];
let dbp = null, memoria = null;
function abrir(){
  return new Promise((ok, no) => {
    try {
      const r = indexedDB.open('anamnese', 2);
      r.onupgradeneeded = () => STORES.forEach(st => { if (!r.result.objectStoreNames.contains(st)) r.result.createObjectStore(st, { keyPath: 'id' }); });
      r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); r.onblocked = () => no(new Error('bloqueado'));
    } catch (e) { no(e); }
  });
}
const db = () => dbp ||= abrir().catch(e => { console.warn('IndexedDB indisponível, usando memória', e); memoria = Object.fromEntries(STORES.map(st => [st, new Map()])); return null; });
const req = r => new Promise((ok, no) => { r.onsuccess = () => ok(r.result); r.onerror = () => no(r.error); });
const fim = t => new Promise((ok, no) => { t.oncomplete = () => ok(); t.onerror = () => no(t.error); t.onabort = () => no(t.error); });
const copia = o => o == null ? o : JSON.parse(JSON.stringify(o));
async function todos(st){ const d = await db(); return d ? req(d.transaction(st).objectStore(st).getAll()) : [...memoria[st].values()].map(copia); }
async function um(st, id){ const d = await db(); return d ? req(d.transaction(st).objectStore(st).get(id)) : copia(memoria[st].get(id)); }
async function gravar(st, objs){ objs = [].concat(objs); const d = await db();
  if (!d) { objs.forEach(o => memoria[st].set(o.id, copia(o))); return; }
  const t = d.transaction(st, 'readwrite'); objs.forEach(o => t.objectStore(st).put(o)); return fim(t); }
async function apagar(st, id){ const d = await db(); if (!d) { memoria[st].delete(id); return; } const t = d.transaction(st, 'readwrite'); t.objectStore(st).delete(id); return fim(t); }
async function limpar(st){ const d = await db(); if (!d) { memoria[st].clear(); return; } const t = d.transaction(st, 'readwrite'); t.objectStore(st).clear(); return fim(t); }
const getMeta = async k => (await um('meta', k))?.v;
const setMeta = (k, v) => gravar('meta', { id: k, v });

/* ---------- dados de exemplo (só quando CONFIG.exemplos = true) ---------- */
function exemplo(slug, diasAtras, dados, avaliacao = null){
  const d = {};
  FICHA.secoes(slug).forEach(s => s.fields.forEach(f => { if (f.type === 'yesno' && f.req) d[f.id] = { ans:'Não', det:'' }; }));
  Object.assign(d, { imagem:false, assinatura:null }, dados);
  const criado_em = new Date(Date.now() - diasAtras * 864e5).toISOString();
  return { id: 'demo-' + Math.random().toString(36).slice(2, 10), criado_em, dados: d, avaliacao, ...resumo(slug, d) };
}
const s = (ans, det = '') => ({ ans, det });
function seed(){
  const ju = { nome:'Juliana Martins Rocha', nascimento:'1991-07-22', telefone:'(34) 99812-4410', email:'juliana.rocha@email.com', cidade:'Araxá' };
  const ca = { nome:'Camila Ferreira Duarte', nascimento:'1987-02-10', telefone:'(34) 99177-3021' };
  const be = { nome:'Beatriz Lopes Andrade', nascimento:'2001-11-03', telefone:'(34) 98845-0098', email:'bia.andrade@email.com' };
  const fichas = [
    exemplo('peim', 2, { ...ju, queixaPernas:'Vasinhos atrás dos joelhos, há uns 3 anos.', hormonalV:s('Sim','Anticoncepcional oral'), alergia:s('Sim','Dipirona'), meia:s('Não') }),
    exemplo('limpeza-de-pele', 40, { ...ju, queixa:'Cravos no nariz e no queixo.', alergia:s('Sim','Dipirona'), herpes:s('Sim'), protetor:'Às vezes', pelePercebida:'Oleosa' },
      { fototipo:'III', tipoPele:'Oleosa', achados:{list:['Comedões','Poros dilatados'],det:''}, realizado:'Limpeza de pele profunda', homecare:'Gel de limpeza e FPS 50.' }),
    exemplo('peeling', 9, { ...ca, queixa:'Manchas na bochecha depois da gravidez.', hormonal:s('Sim','Anticoncepcional oral'), protetor:'Todos os dias', pelePercebida:'Mista' },
      { fototipo:'III', tipoPele:'Mista', achados:{list:['Manchas / melasma'],det:''}, realizado:'Peeling de ácido mandélico 10%', homecare:'FPS 50 de 3 em 3 horas. Evitar sol por 7 dias.' }),
    exemplo('botas-pneumaticas', 21, { ...be, objetivo:{list:['Retenção de líquido','Pernas cansadas'],det:''}, inchaco:s('Sim','No fim do dia'), varizes:s('Sim') },
      { regiao:{list:['Pernas'],det:''}, protocolo:'30 min, pressão média', realizado:'Pressoterapia' })
  ];
  const hoje = new Date(), dia = n => FICHA.isoLocal(new Date(hoje - n * 864e5));
  const atendimentos = [
    { id:'demo-a1', cliente_chave: fichas[3].cliente_chave, procedimento:'botas-pneumaticas', data: dia(14), observacoes:'Sessão 2 de 10. Relatou pernas mais leves.' },
    { id:'demo-a2', cliente_chave: fichas[3].cliente_chave, procedimento:'botas-pneumaticas', data: dia(7), observacoes:'Sessão 3 de 10.' },
    { id:'demo-a3', cliente_chave: fichas[0].cliente_chave, procedimento:'limpeza-de-pele', data: dia(12), observacoes:'Manutenção. Pele menos oleosa.' }
  ];
  // Cliente em tratamento de lipedema, com medições a cada ~10 dias
  const re = { nome:'Renata Alves Moreira', nascimento:'1989-09-30', telefone:'(34) 99230-5567', email:'renata.moreira@email.com', cidade:'Araxá' };
  const fRe = exemplo('lipedema', 62, { ...re, diagLipedema:s('Sim','Há 2 anos, com angiologista'), regioesLip:{list:['Coxas','Pernas','Joelhos'],det:''}, dorToque:s('Sim'), hematomas:s('Sim'),
    pesoPernas:s('Sim','No fim do dia'), meiaLip:s('Sim','Meia 20-30 mmHg, 8 h/dia'), objetivoLip:'Diminuir a dor e o volume das pernas.' },
    { regiao:{list:['Pernas'],det:''}, protocolo:'Drenagem + pressoterapia, 2x por semana', realizado:'Início do protocolo de lipedema' });
  fichas.push(fRe);
  [55, 41, 27, 13].forEach((n, i) => atendimentos.push({ id:'demo-ar' + i, cliente_chave: fRe.cliente_chave, procedimento:'lipedema', data: dia(n), observacoes: `Sessão ${i + 2} do protocolo. ${i > 1 ? 'Relatou menos dor nas coxas.' : ''}`.trim() }));
  const be2 = fichas[3].cliente_chave;
  const serie = (k, base, passos) => passos.map((p, i) => ({ id:'demo-m' + k + i, cliente_chave: k === 're' ? fRe.cliente_chave : be2, data: dia(62 - i * 10),
    valores: Object.fromEntries(Object.entries(base).map(([m, v]) => [m, Math.round((v - p * (m === 'peso' ? .35 : (m.startsWith('coxa') ? .9 : .55))) * 10) / 10])),
    observacoes: i === 0 ? 'Medição inicial.' : '' }));
  const medidas = [
    ...serie('re', { peso:82.4, cintura:84, abdomen:98, quadril:118, coxaD:71, coxaE:72, panturrilhaD:44, panturrilhaE:44.5 }, [0, 1.5, 2.4, 3.8, 4.6, 5.9, 6.8]),
    ...serie('be', { peso:64, cintura:72, abdomen:84, quadril:101, coxaD:58, coxaE:58 }, [0, 1.2, 2]).slice(0, 3)
  ];
  const clientes = [
    { id:'demo-c1', chave: fichas[0].cliente_chave, criado_em: fichas[1].criado_em, ...ju, cpf:'', indicacao:'Instagram', observacoes:'Prefere horários pela manhã.' },
    { id:'demo-c2', chave: FICHA.chaveCliente('Larissa Nunes Prado', '1996-04-18'), criado_em: new Date().toISOString(),
      nome:'Larissa Nunes Prado', nascimento:'1996-04-18', telefone:'(34) 99654-7781', email:'', cpf:'', cidade:'Araxá', indicacao:'Indicação', observacoes:'Indicada pela Juliana. Interesse em limpeza de pele.' }
  ];
  return { fichas, atendimentos, clientes, medidas };
}

let pronto = null;
function iniciar(){
  return pronto ||= (async () => {
    if (C.exemplos && !(await getMeta('exemplos'))) {
      const d = seed();
      await gravar('fichas', d.fichas); await gravar('atendimentos', d.atendimentos);
      await gravar('clientes', d.clientes); await gravar('medidas', d.medidas);
      await setMeta('exemplos', true);
    }
    try { if (navigator.storage?.persist && !(await navigator.storage.persisted())) await navigator.storage.persist(); } catch (e) {}
    FICHA.usar(await getMeta('formularios'), await getMeta('termo'));
  })();
}

/* ---------- fila de e-mail ---------- */
const blobB64 = blob => new Promise((ok, no) => { const fr = new FileReader(); fr.onload = () => ok(String(fr.result).split(',')[1]); fr.onerror = no; fr.readAsDataURL(blob); });
let enviando = null;
async function processarFila(){
  if (!enviaEmail || !navigator.onLine) return estadoFila();
  if (enviando) return enviando;
  const tok = await codigo();
  if (!tok) return estadoFila();
  enviando = (async () => {
    const itens = (await todos('fila')).sort((a, b) => a.criado_em.localeCompare(b.criado_em));
    const destino = (await ajustes()).emailPro || undefined;
    for (const it of itens) {
      try {
        const r = await fetch(C.emailEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ token: tok, tipo: it.tipo || 'ficha', para: it.para, destino, nome: it.nome, procedimento: it.procedimento, alertas: it.alertas, criado_em: it.criado_em, arquivo: it.arquivo, pdf: it.pdf }) });
        const j = await r.json().catch(() => ({}));
        if (r.ok && j.ok) { await apagar('fila', it.id); if ((it.tipo || 'ficha') === 'ficha') await marcarEnviada(it.id); }
        else await gravar('fila', { ...it, tentativas: (it.tentativas || 0) + 1, erro: j.erro || `HTTP ${r.status}` });
      } catch (e) { await gravar('fila', { ...it, tentativas: (it.tentativas || 0) + 1, erro: 'sem conexão' }); break; }
    }
    return estadoFila();
  })().finally(() => { enviando = null; avisar(); });
  return enviando;
}
async function estadoFila(){ const f = await todos('fila'); return { pendentes: new Set(f.map(x => x.id.replace(/-cliente$/, ''))).size, itens: f.map(({ pdf, ...x }) => x), online: navigator.onLine, ativo: enviaEmail, ativado: !!(await codigo()) }; }
const ouvintes = new Set();
const avisar = async () => { const e = await estadoFila(); ouvintes.forEach(fn => { try { fn(e); } catch (err) {} }); };
addEventListener('online', () => processarFila());
addEventListener('offline', avisar);
setInterval(() => { if (navigator.onLine) processarFila(); }, 60000);

async function marcarEnviada(id){ const f = await um('fichas', id); if (f && !f.enviado_em) await gravar('fichas', { ...f, enviado_em: new Date().toISOString() }); }
const emailValido = e => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(e || '').trim());
/* Coloca a ficha na fila (para o studio e, se ativado, cópia para a cliente) */
async function enfileirar(ficha, pdfB64, aj){
  const base = { criado_em: ficha.criado_em, nome: ficha.dados?.nome || ficha.nome, procedimento: FICHA.nomeProcDe(ficha),
    alertas: ficha.alertas, arquivo: FICHA.nomeArquivo(ficha), pdf: pdfB64, tentativas: 0 };
  await gravar('fila', { id: ficha.id, tipo: 'ficha', ...base });
  const email = ficha.dados?.email || ficha.email;
  if (aj.copiaCliente && emailValido(email)) await gravar('fila', { id: ficha.id + '-cliente', tipo: 'cliente', para: String(email).trim(), ...base });
}
const AJ_PADRAO = { envio: 'auto', copiaCliente: false, emailPro: '' };
async function ajustes(){ await iniciar(); return { ...AJ_PADRAO, ...((await getMeta('ajustes')) || {}) }; }
/* Código de ativação: liga ESTE aparelho ao servidor (e-mail e fichas por link).
   Não fica nos arquivos do app: a esteticista digita uma vez em Ajustes. */
async function codigo(){ return (await ajustes()).codigo || C.emailToken || ''; }

/* ---------- backup criptografado (senha de segurança) ---------- */
const b64 = buf => { const u = new Uint8Array(buf); let bin = ''; for (let i = 0; i < u.length; i += 32768) bin += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(bin); };
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
async function chave(senha, salt){
  const base = await crypto.subtle.importKey('raw', new TextEncoder().encode(senha), 'PBKDF2', false, ['deriveKey']);
  return crypto.subtle.deriveKey({ name: 'PBKDF2', salt, iterations: 200000, hash: 'SHA-256' }, base, { name: 'AES-GCM', length: 256 }, false, ['encrypt', 'decrypt']);
}

/* ---------- API usada pelas páginas ---------- */
window.DADOS = {
  modo: C.exemplos ? 'demo' : 'local',
  emailAtivo: enviaEmail,
  novoId,
  iniciar,

  /* Ficha preenchida pela cliente. Retorna { email: true | 'fila' | null } */
  async salvarFicha(reg, pdfBlob){
    await iniciar();
    const row = { id: reg.id, criado_em: reg.criado_em, dados: reg.dados, avaliacao: null, estrutura: reg.estrutura || FICHA.estruturaDe(reg.procedimento), origem: reg.origem || 'tablet', ...resumo(reg.procedimento, reg.dados, reg.estrutura) };
    if (reg.cliente_chave) row.cliente_chave = reg.cliente_chave;
    if (reg.convite_id) row.convite_id = reg.convite_id;
    await gravar('fichas', row);
    if (!enviaEmail) return { email: null };
    const aj = await ajustes();
    if (aj.envio === 'manual') return { email: 'manual' };
    await enfileirar(row, await blobB64(pdfBlob), aj);
    const e = await processarFila();
    return { email: e.itens.some(x => x.id === reg.id) ? 'fila' : true };
  },
  /* Envio individual, a partir do histórico (gera o PDF atualizado) */
  async enviarFicha(ficha, pdfBlob){
    if (!enviaEmail) throw new Error('desligado');
    await enfileirar(ficha, await blobB64(pdfBlob), await ajustes());
    const e = await processarFila();
    return e.itens.some(x => x.id === ficha.id) ? 'fila' : true;
  },
  /* Envio direto de um lote (fichas do período e/ou backup) para o e-mail do studio */
  async enviarLote(assunto, resumoTxt, anexos){
    if (!enviaEmail) throw new Error('desligado');
    if (!navigator.onLine) throw new Error('offline');
    const r = await fetch(C.emailEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: await codigo(), tipo: 'lote', destino: (await ajustes()).emailPro || undefined, assunto, resumo: resumoTxt, anexos }) });
    const j = await r.json().catch(() => ({}));
    if (!(r.ok && j.ok)) throw new Error(j.erro || `HTTP ${r.status}`);
  },
  /* Código de recuperação de acesso para o e-mail cadastrado */
  async enviarCodigo(cod){
    const para = (await ajustes()).emailPro;
    if (!enviaEmail || !para) throw new Error('sem-email');
    if (!(await codigo())) throw new Error('semcodigo');
    if (!navigator.onLine) throw new Error('offline');
    const r = await fetch(C.emailEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ token: await codigo(), tipo: 'codigo', para, codigo: cod }) });
    const j = await r.json().catch(() => ({}));
    if (!(r.ok && j.ok)) throw new Error(j.erro || `HTTP ${r.status}`);
  },
  emailValido,
  async marcarEnviadas(ids){ for (const id of ids) await marcarEnviada(id); },
  ajustes,
  async salvarAjustes(a){ await setMeta('ajustes', { ...(await ajustes()), ...a }); },
  processarFila, estadoFila,
  aoMudarFila(fn){ ouvintes.add(fn); return () => ouvintes.delete(fn); },

  async listarFichas(){ await iniciar(); return (await todos('fichas')).map(({ dados, estrutura, ...r }) => ({ ...r, proc_nome: estrutura?.nome, av_tipo: estrutura?.avaliacao, evolucao: estrutura?.evolucao })).sort((a, b) => b.criado_em.localeCompare(a.criado_em)); },
  async obterFicha(id){ await iniciar(); return um('fichas', id); },
  async salvarAvaliacao(id, avaliacao){ const f = await um('fichas', id); if (f) await gravar('fichas', { ...f, avaliacao }); },
  async excluirFicha(id){ await apagar('fichas', id); await apagar('fila', id); },

  async listarClientes(){ await iniciar(); return (await todos('clientes')).sort((a, b) => String(a.nome).localeCompare(b.nome)); },
  async salvarCliente(c){
    const atual = c.id ? await um('clientes', c.id) : null;
    const row = { criado_em: new Date().toISOString(), ...(atual || {}), ...c, id: c.id || novoId() };
    await gravar('clientes', row); return row;
  },

  async listarMedidas(){ await iniciar(); return (await todos('medidas')).sort((a, b) => a.data.localeCompare(b.data)); },
  async criarMedida(m){ const row = { id: novoId(), criado_em: new Date().toISOString(), ...m }; await gravar('medidas', row); return row; },
  async excluirMedida(id){ await apagar('medidas', id); },

  async listarAtendimentos(){ await iniciar(); return (await todos('atendimentos')).sort((a, b) => b.data.localeCompare(a.data)); },
  async criarAtendimento(a){ const row = { id: novoId(), criado_em: new Date().toISOString(), ...a }; await gravar('atendimentos', row); return row; },
  async excluirAtendimento(id){ await apagar('atendimentos', id); },

  /* Backup: um arquivo .json criptografado com a senha de segurança */
  async exportarBackup(senha){
    await iniciar();
    const dados = {}; for (const st of ['fichas', 'clientes', 'atendimentos', 'medidas', 'fila', 'convites']) dados[st] = await todos(st);
    dados.meta = (await todos('meta')).filter(m => ['formularios', 'termo', 'chaves', 'ajustes'].includes(m.id));
    const salt = crypto.getRandomValues(new Uint8Array(16)), iv = crypto.getRandomValues(new Uint8Array(12));
    const cifra = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, await chave(senha, salt), new TextEncoder().encode(JSON.stringify(dados)));
    await setMeta('ultimoBackup', new Date().toISOString());
    const total = Object.values(dados).reduce((t, a) => t + a.length, 0);
    return { conteudo: JSON.stringify({ app: 'anamnese', versao: 1, criado_em: new Date().toISOString(), salt: b64(salt), iv: b64(iv), dados: b64(cifra) }), total };
  },
  async importarBackup(texto, senha){
    let pacote; try { pacote = JSON.parse(texto); } catch (e) { throw new Error('arquivo'); }
    if (pacote.app !== 'anamnese' || !pacote.dados) throw new Error('arquivo');
    let dados;
    try { const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(pacote.iv) }, await chave(senha, deB64(pacote.salt)), deB64(pacote.dados)); dados = JSON.parse(new TextDecoder().decode(claro)); }
    catch (e) { throw new Error('senha'); }
    for (const st of ['fichas', 'clientes', 'atendimentos', 'medidas', 'fila', 'convites']) { await limpar(st); if (dados[st]?.length) await gravar(st, dados[st]); }
    if (dados.meta?.length) await gravar('meta', dados.meta);
    await setMeta('exemplos', true);
    FICHA.usar(await getMeta('formularios'), await getMeta('termo'));
    return Object.values(dados).reduce((t, a) => t + (a?.length || 0), 0);
  },
  ultimoBackup: () => getMeta('ultimoBackup'),

  /* Formulários editados pela esteticista */
  async salvarFormularios(lista){ await setMeta('formularios', lista); FICHA.usar(lista, FICHA.TERMO); },
  async salvarTermo(texto){ await setMeta('termo', texto || null); FICHA.usar(FICHA.TODOS, texto); },
  async espaco(){ try { const e = await navigator.storage.estimate(); const p = await navigator.storage.persisted?.(); return { usado: e.usage, total: e.quota, persistente: !!p }; } catch (e) { return null; } }
};

/* ---------- fichas pelo link (cliente preenche no celular dela) ---------- */
const remotoAtivo = !!C.remotoEndpoint;
async function postRemoto(body){
  const r = await fetch(C.remotoEndpoint, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ token: await codigo(), ...body }) });
  const j = await r.json().catch(() => ({}));
  if (!(r.ok && j.ok)) throw new Error(j.erro || `HTTP ${r.status}`);
  return j;
}
async function chaves(){
  let k = await getMeta('chaves');
  if (!k) k = await CRIPTO.gerarPar();
  if (!k.ec) { k = { ...k, ec: await CRIPTO.gerarParEC() }; await setMeta('chaves', k); }
  else if (!(await getMeta('chaves'))) await setMeta('chaves', k);
  return k;
}
const ouvintesLink = new Set();
let sincronizando = null;
async function sincronizarLinks(){
  if (!remotoAtivo || !navigator.onLine || !window.CRIPTO) return 0;
  if (sincronizando) return sincronizando;
  if (!(await codigo())) return 0;
  sincronizando = (async () => {
    await iniciar();
    const pend = (await todos('convites')).filter(c => c.status === 'aguardando');
    if (!pend.length) return 0;
    const { respostas } = await postRemoto({ acao: 'buscar', ids: pend.map(c => c.id) });
    const k = await chaves(); let n = 0;
    for (const conv of pend) {
      const resp = respostas[conv.id];
      if (!resp) {
        if (Date.now() > new Date(conv.expira).getTime() + 864e5) await gravar('convites', { ...conv, status: 'expirado' });
        continue;
      }
      try {
        const claro = await CRIPTO.decifrar(k.priv, resp);
        const reg = { id: novoId(), criado_em: claro.criado_em || resp.recebido_em, procedimento: conv.slug, estrutura: conv.estrutura, dados: claro.dados, avaliacao: null, origem: 'link',
          cliente_chave: conv.cliente_chave || undefined };
        const pdf = window.jspdf ? FICHA.buildPDF(reg).output('blob') : null;
        await DADOS.salvarFicha(reg, pdf);
        await gravar('convites', { ...conv, status: 'recebido', ficha_id: reg.id, recebido_em: new Date().toISOString(), cliente_nome: conv.cliente_nome || claro.dados?.nome });
        await postRemoto({ acao: 'apagar', ids: [conv.id] }).catch(() => {});
        n++;
      } catch (e) { console.error('Não foi possível abrir a ficha do link', e); }
    }
    if (n) ouvintesLink.forEach(fn => { try { fn(n); } catch (e) {} });
    return n;
  })().catch(e => { console.warn(e); return 0; }).finally(() => { sincronizando = null; });
  return sincronizando;
}
/* Link sem servidor: o formulário e o cadeado vão dentro do próprio link,
   e a ficha volta trancada num arquivo que a cliente manda pelo WhatsApp. */
const linkAtivo = !!(window.CRIPTO && window.CompressionStream && crypto.subtle);
const modoLink = remotoAtivo ? 'servidor' : 'arquivo';
const b64url = u8 => { let s = ''; for (let i = 0; i < u8.length; i += 32768) s += String.fromCharCode(...u8.subarray(i, i + 32768)); return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); };
async function comprimir(obj){
  const st = new Blob([JSON.stringify(obj)]).stream().pipeThrough(new CompressionStream('deflate'));
  return b64url(new Uint8Array(await new Response(st).arrayBuffer()));
}
/* Tira da estrutura o que a página da cliente não usa, para o link ficar menor */
const enxuta = e => ({ nome: e.nome, grupo: e.grupo, avaliacao: e.avaliacao, evolucao: e.evolucao, termo: e.termo && e.termo !== FICHA.TERMO_PADRAO ? e.termo : undefined,
  secoes: e.secoes.map(sec => ({ title: sec.title, hint: sec.hint || undefined, fields: sec.fields })) });

Object.assign(window.DADOS, {
  /* Ativação do aparelho */
  servidor: enviaEmail || remotoAtivo,
  async ativado(){ return !!(await codigo()); },
  async ativar(cod){
    cod = String(cod || '').trim();
    if (!cod) throw new Error('vazio');
    if (!navigator.onLine) throw new Error('offline');
    const url = remotoAtivo ? C.remotoEndpoint : C.emailEndpoint;
    const corpo = remotoAtivo ? { token: cod, acao: 'buscar', ids: [] } : { token: cod, tipo: 'teste' };
    let r;
    try { r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(corpo) }); }
    catch (e) { throw new Error('offline'); }
    if (r.status === 401) throw new Error('invalido');
    if (!r.ok) throw new Error('servidor');
    await DADOS.salvarAjustes({ codigo: cod });
    processarFila(); sincronizarLinks();
    return true;
  },
  async desativar(){ await DADOS.salvarAjustes({ codigo: '' }); },
  remotoAtivo,
  linkAtivo,
  modoLink,
  sincronizarLinks,
  aoReceberLink(fn){ ouvintesLink.add(fn); return () => ouvintesLink.delete(fn); },
  async listarConvites(){ await iniciar(); return (await todos('convites')).sort((a, b) => b.criado_em.localeCompare(a.criado_em)); },
  /* Cria o link e devolve o endereço para enviar à cliente */
  async criarConvite(slug, cliente){
    if (!linkAtivo) throw new Error('desligado');
    const k = await chaves(), aj = await ajustes(), estrutura = FICHA.estruturaDe(slug);
    let id = CRIPTO.novoId(); const dias = C.linkDias || 7, expira = new Date(Date.now() + dias * 864e5).toISOString();
    let link;
    if (modoLink === 'servidor') {
      if (!(await codigo())) throw new Error('semcodigo');
      if (!navigator.onLine) throw new Error('offline');
      await postRemoto({ acao: 'criar', id, dias, convite: { procedimento: estrutura.nome, estrutura, chave: k.pub, destino: aj.emailPro || undefined, expira } });
      link = DADOS.linkDe(id);
    } else {
      const base = new URL('remota.html', C.linkBase || location.href).href, wa = (aj.whatsapp || '').replace(/\D/g, '');
      const padrao = FICHA.estruturaPadrao(slug), igual = padrao && JSON.stringify(padrao) === JSON.stringify(estrutura);
      if (igual) {
        /* Formulário que veio pronto: o link leva só o nome, o prazo e o cadeado (fica curto) */
        id = CRIPTO.novoId(9);
        link = `${base}#2.${id}.${slug}.${Math.ceil(Date.parse(expira) / 864e5)}.${k.ec.pub}${wa ? '.' + wa : ''}`;
      } else {
        /* Formulário criado ou editado pela esteticista: vai inteiro dentro do link */
        link = base + '#f=' + await comprimir({ v: 1, i: id, x: expira, q: k.ec.pub, w: wa || undefined, e: enxuta(estrutura) });
      }
    }
    const conv = { id, slug, proc_nome: estrutura.nome, estrutura, cliente_chave: cliente?.chave || null, cliente_nome: cliente?.nome || null,
      telefone: cliente?.telefone || null, criado_em: new Date().toISOString(), expira, status: 'aguardando', modo: modoLink, link };
    await gravar('convites', conv);
    return conv;
  },
  linkDe: id => new URL('remota.html#' + id, location.href).href,
  async cancelarConvite(id){
    const c = await um('convites', id); if (!c) return;
    if (c.modo !== 'arquivo') await postRemoto({ acao: 'apagar', ids: [id] }).catch(() => {});
    await gravar('convites', { ...c, status: 'cancelado' });
  },
  /* Abre o arquivo trancado que a cliente mandou pelo WhatsApp */
  async receberArquivo(texto){
    await iniciar();
    let pac, claro;
    const m = texto.match(/ANAMNESE-DADOS:([A-Za-z0-9+\/=\s]+):FIM/);
    if (m) {
      /* PDF que a cliente mandou: os dados vêm guardados dentro dele */
      try { const bin = atob(m[1].replace(/\s/g, '')); pac = JSON.parse(new TextDecoder().decode(Uint8Array.from(bin, c => c.charCodeAt(0)))); } catch (e) { throw new Error('invalido'); }
      if (pac?.t !== 'anamnese-ficha' || !pac.f?.dados) throw new Error('invalido');
      claro = pac.f;
    } else {
      if (texto.startsWith('%PDF')) throw new Error('pdfcomum');
      const ini = texto.indexOf('{');
      try { pac = JSON.parse(texto.slice(ini)); } catch (e) { throw new Error('invalido'); }
      if (ini < 0 || pac?.t !== 'anamnese-ficha' || !pac.c) throw new Error('invalido');
      const k = await chaves();
      try { claro = await CRIPTO.decifrar(pac.c.alg === 'ec' ? k.ec.priv : k.priv, pac.c); } catch (e) { throw new Error('chave'); }
    }
    const conv = pac.i ? await um('convites', pac.i) : null;
    if (conv?.status === 'recebido') { const e = new Error('repetida'); e.conv = conv; throw e; }
    const todas = await todos('fichas');
    if (pac.i && todas.some(f => f.convite_id === pac.i)) throw new Error('repetida');
    const estrutura = conv?.estrutura || (claro.estrutura && { ...claro.estrutura, termo: claro.estrutura.termo || FICHA.TERMO_PADRAO });
    if (!estrutura) throw new Error('invalido');
    const reg = { id: novoId(), criado_em: claro.criado_em || new Date().toISOString(), procedimento: conv?.slug || 'link', estrutura, dados: claro.dados,
      avaliacao: null, origem: 'link', convite_id: pac.i || undefined, cliente_chave: conv?.cliente_chave || undefined };
    const pdf = window.jspdf ? FICHA.buildPDF(reg).output('blob') : null;
    await DADOS.salvarFicha(reg, pdf);
    if (conv) await gravar('convites', { ...conv, status: 'recebido', ficha_id: reg.id, recebido_em: new Date().toISOString(), cliente_nome: conv.cliente_nome || claro.dados?.nome });
    return { nome: claro.dados?.nome || '', proc: estrutura.nome, alertas: FICHA.alertas(estrutura.secoes, claro.dados), fichaId: reg.id };
  }
});
if (remotoAtivo) {
  addEventListener('online', () => sincronizarLinks());
  setInterval(() => { if (navigator.onLine && document.visibilityState === 'visible') sincronizarLinks(); }, 120000);
}

/* Download de arquivo (funciona no app e também na prévia do Claude) */
let dl = null;
try { window.claude?.use?.('downloads').then(x => dl = x).catch(() => {}); } catch (e) {}
window.baixar = async (blob, filename) => {
  if (dl) return dl.save({ filename, data: blob });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a'); a.href = url; a.download = filename;
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 5000);
};

/* Compartilhar um PDF pelo tablet (WhatsApp, e-mail, AirDrop, salvar em Arquivos...).
   Onde o navegador não permite, baixa o arquivo. Retorna 'compartilhado', 'baixado' ou 'cancelado'. */
window.podeCompartilhar = () => { try { return !!navigator.canShare && navigator.canShare({ files: [new File(['x'], 'a.pdf', { type: 'application/pdf' })] }); } catch (e) { return false; } };
window.compartilhar = async (blob, filename, texto) => {
  if (podeCompartilhar()) {
    try { await navigator.share({ files: [new File([blob], filename, { type: 'application/pdf' })], title: filename.replace(/\.pdf$/, ''), text: texto || '' }); return 'compartilhado'; }
    catch (e) { if (e && e.name === 'AbortError') return 'cancelado'; }
  }
  await baixar(blob, filename); return 'baixado';
};

/* Ao abrir qualquer página: prepara o banco, carrega os formulários e tenta enviar o que estiver na fila */
window.FORMS_PRONTOS = iniciar().catch(e => console.error(e));
window.FORMS_PRONTOS.then(() => { processarFila(); sincronizarLinks(); });
})();
