/* =========================================================
   PROCEDIMENTOS, PERGUNTAS, AVALIAÇÕES E GERADOR DE PDF
   Para criar um procedimento novo: copie um item de PROCEDIMENTOS
   e escolha quais blocos de perguntas (módulos) ele usa.
   Perguntas com alert:'...' entram em "Pontos de atenção" quando a resposta é Sim.
   ========================================================= */
(() => {
const yn = (id, label, o = {}) => ({ id, label, type:'yesno', ...o });
const R = (id, label, options, o = {}) => ({ id, label, type:'radio', full:true, options, ...o });

/* ---------- blocos de perguntas ---------- */
const M = {
 pessoais: {title:'Dados pessoais', fields:[
  {id:'nome', label:'Nome completo', type:'text', req:true, full:true},
  {id:'nascimento', label:'Data de nascimento', type:'date', req:true},
  {id:'telefone', label:'Telefone / WhatsApp', type:'tel', req:true},
  {id:'email', label:'E-mail', type:'email'},
  {id:'profissao', label:'Profissão', type:'text'},
  {id:'cidade', label:'Cidade', type:'text'},
  {id:'indicacao', label:'Como conheceu o studio?', type:'select', options:['Instagram','Indicação','Google','Passou em frente','Outro']}
 ]},
 saude: {title:'Saúde geral', hint:'Responda todas as perguntas. Se marcar “Sim”, conte um pouquinho mais.', fields:[
  yn('gestante','Está grávida, tentando engravidar ou amamentando?', {req:true, alert:'Gestante / lactante'}),
  yn('alergia','Tem alergia a medicamento, cosmético ou alimento?', {req:true, more:'Quais?', alert:'Alergias'}),
  yn('medicamentos','Usa algum medicamento contínuo?', {req:true, more:'Quais?', alert:'Medicamentos contínuos'}),
  yn('diabetes','Tem diabetes?', {req:true, alert:'Diabetes'}),
  yn('pressao','Tem pressão alta ou baixa?', {req:true, more:'Alta ou baixa?', alert:'Pressão arterial'}),
  yn('cardiaco','Tem problema cardíaco ou usa marca-passo?', {req:true, more:'Qual?', alert:'Cardíaco / marca-passo'}),
  yn('epilepsia','Tem epilepsia ou já teve convulsões?', {req:true, alert:'Epilepsia'}),
  yn('oncologico','Tem ou teve câncer, ou está em tratamento oncológico?', {req:true, more:'Conte mais, se quiser', alert:'Histórico oncológico'}),
  yn('cirurgia','Fez alguma cirurgia nos últimos 6 meses?', {req:true, more:'Qual e quando?', alert:'Cirurgia recente'}),
  yn('outraCond','Tem alguma outra condição de saúde que devemos saber?', {req:true, more:'Qual?', alert:'Outra condição'})
 ]},
 facialObjetivo: {title:'Sobre a sua pele', fields:[
  {id:'queixa', label:'O que mais te incomoda na pele hoje?', type:'textarea', full:true, ph:'Ex.: cravos no nariz, manchas, oleosidade…'},
  yn('jaFez','Já fez este procedimento antes?', {more:'Como foi? Teve alguma reação?'})
 ]},
 facialSaude: {title:'Saúde da pele', fields:[
  yn('isotretinoina','Usou isotretinoína (Roacutan) nos últimos 6 meses?', {req:true, more:'Quando parou?', alert:'Isotretinoína recente'}),
  yn('acidos','Está usando ácidos ou cremes receitados (ex.: ácido retinoico)?', {req:true, more:'Quais?', alert:'Uso de ácidos'}),
  yn('hormonal','Usa anticoncepcional ou faz reposição hormonal?', {req:true, more:'Qual?'}),
  yn('disturbio','Tem alteração hormonal (tireoide, ovário policístico etc.)?', {req:true, more:'Qual?', alert:'Alteração hormonal'}),
  yn('herpes','Tem ou já teve herpes labial?', {req:true, alert:'Herpes'}),
  yn('dermato','Tem doença de pele (rosácea, dermatite, psoríase, vitiligo)?', {req:true, more:'Qual?', alert:'Doença de pele'}),
  yn('queloide','Tem tendência a queloide ou cicatrização difícil?', {req:true, alert:'Queloide'}),
  yn('procRecente','Fez procedimento no rosto nos últimos 30 dias (botox, preenchimento, laser)?', {req:true, more:'Qual e quando?', alert:'Procedimento facial recente'}),
  yn('reativa','Sua pele costuma arder, coçar ou avermelhar com produtos?', {req:true, more:'Com quais?', alert:'Pele reativa'})
 ]},
 peelingExtra: {title:'Antes do peeling', fields:[
  yn('bronzeado','Tomou sol forte ou se bronzeou nos últimos 15 dias?', {req:true, alert:'Exposição solar recente'}),
  yn('depilacaoRosto','Fez depilação com cera ou laser no rosto na última semana?', {req:true, alert:'Depilação facial recente'})
 ]},
 microExtra: {title:'Antes do microagulhamento', fields:[
  yn('anticoagulante','Usa anticoagulante ou AAS (aspirina)?', {req:true, more:'Qual?', alert:'Anticoagulante / AAS'}),
  yn('coagulacao','Tem algum problema de coagulação ou cicatrização?', {req:true, more:'Qual?', alert:'Distúrbio de coagulação'}),
  yn('lesaoAtiva','Está com acne inflamada, ferida ou infecção no rosto agora?', {req:true, alert:'Lesão ativa no rosto'})
 ]},
 facialHabitos: {title:'Hábitos e cuidados', fields:[
  R('protetor','Usa protetor solar?',['Todos os dias','Às vezes','Não uso']),
  R('sol','Exposição ao sol',['Pouca','Moderada','Muita']),
  R('agua','Água por dia',['Menos de 1 L','1 a 2 L','Mais de 2 L']),
  R('sono','Qualidade do sono',['Boa','Regular','Ruim']),
  yn('fuma','Fuma?'),
  R('pelePercebida','Como você sente a sua pele?',['Seca','Normal','Mista','Oleosa','Sensível','Não sei']),
  {id:'produtos', label:'O que você usa no dia a dia?', type:'checks', full:true, options:['Sabonete facial','Tônico','Hidratante','Sérum / vitamina C','Ácidos','Protetor solar','Maquiagem','Nada']},
  {id:'marcas', label:'Marcas ou produtos (se lembrar)', type:'textarea', full:true}
 ]},
 /* --- versões para o público masculino --- */
 saudeM: {title:'Saúde geral', hint:'Responda todas as perguntas. Se marcar “Sim”, conte um pouquinho mais.', fields:[]},
 facialSaudeM: {title:'Saúde da pele', fields:[]},
 barba: {title:'Barba e barbear', fields:[
  R('barbear','Com que frequência você faz a barba?',['Todos os dias','Algumas vezes por semana','Raramente','Uso barba']),
  R('comoBarbeia','Como costuma fazer?',['Lâmina','Máquina ou aparador','No barbeiro','Não faço']),
  yn('barbeouHoje','Fez a barba nas últimas 24 horas?', {req:true, alert:'Barbeado nas últimas 24 h'}),
  yn('foliculite','Tem pelos encravados ou bolinhas depois de barbear (foliculite)?', {req:true, more:'Onde?', alert:'Foliculite / pelos encravados'}),
  yn('irritacaoBarba','A pele arde, coça ou fica vermelha depois de barbear?', {more:'Conte mais'}),
  yn('posBarba','Usa loção pós-barba ou perfume no rosto?', {more:'Qual?'})
 ]},
 facialHabitosM: {title:'Hábitos e cuidados', fields:[]},
 vascular: {title:'Pernas e circulação', fields:[
  {id:'queixaPernas', label:'Onde ficam os vasinhos que te incomodam e há quanto tempo?', type:'textarea', full:true, ph:'Ex.: parte de trás dos joelhos, há uns 3 anos'},
  yn('jaFez','Já fez PEIM ou escleroterapia antes?', {more:'Como foi? Teve manchas ou alguma reação?'}),
  yn('trombose','Já teve trombose, embolia ou flebite?', {req:true, more:'Quando?', alert:'Trombose / embolia'}),
  yn('anticoagulante','Usa anticoagulante ou AAS (aspirina)?', {req:true, more:'Qual?', alert:'Anticoagulante / AAS'}),
  yn('coagulacao','Tem algum problema de coagulação?', {req:true, more:'Qual?', alert:'Distúrbio de coagulação'}),
  yn('hormonalV','Usa anticoncepcional ou faz reposição hormonal?', {req:true, more:'Qual?', alert:'Uso hormonal'}),
  yn('fumaV','Fuma?', {req:true, alert:'Tabagismo'}),
  yn('alergiaInjetavel','Já teve reação alérgica a algum procedimento injetável?', {req:true, more:'Qual?', alert:'Reação a injetáveis'}),
  yn('solPernas','Tomou sol forte ou se bronzeou nas pernas nos últimos 15 dias?', {req:true, alert:'Exposição solar recente'}),
  yn('sintomasPernas','Sente dor, inchaço ou cansaço nas pernas com frequência?', {more:'Conte mais'}),
  yn('meia','Usa meia de compressão?'),
  yn('atividade','Pratica atividade física?', {more:'Qual e quantas vezes por semana?'})
 ]},
 lipedema: {title:'Sobre o lipedema', fields:[
  yn('diagLipedema','Tem diagnóstico médico de lipedema?', {req:true, more:'Desde quando? Qual médico acompanha?'}),
  {id:'regioesLip', label:'Regiões afetadas', type:'checks', full:true, options:['Coxas','Pernas','Joelhos','Quadril','Glúteos','Braços']},
  yn('dorToque','Sente dor ao toque nas regiões afetadas?'),
  yn('hematomas','Fica roxa com facilidade?', {alert:'Hematomas fáceis'}),
  yn('pesoPernas','Sente peso, cansaço ou inchaço nas pernas?', {more:'Em que momento do dia?'}),
  yn('familiaLip','Alguém da família tem lipedema?'),
  yn('acompanhamento','Faz acompanhamento médico ou nutricional?', {more:'Com quem?'}),
  yn('meiaLip','Usa meia de compressão?', {more:'Qual e quantas horas por dia?'}),
  {id:'objetivoLip', label:'O que você espera do tratamento?', type:'textarea', full:true, ph:'Ex.: diminuir a dor, reduzir o volume das pernas…'}
 ]},
 emagrecimento: {title:'Objetivo e rotina', fields:[
  {id:'objetivoEm', label:'Qual o seu objetivo?', type:'checks', full:true, other:true, options:['Redução de medidas','Gordura localizada','Celulite','Flacidez','Contorno corporal','Outro']},
  {id:'regioesEm', label:'Regiões que mais te incomodam', type:'checks', full:true, options:['Abdômen','Flancos','Coxas','Glúteos','Braços','Costas']},
  yn('remedioEm','Usa medicamento para emagrecer (ex.: semaglutida, tirzepatida)?', {req:true, more:'Qual e desde quando?', alert:'Medicamento para emagrecer'}),
  yn('bariatrica','Já fez cirurgia bariátrica ou plástica corporal?', {req:true, more:'Qual e quando?', alert:'Cirurgia corporal prévia'}),
  yn('dieta','Faz acompanhamento nutricional?', {more:'Com quem?'}),
  R('alimentacaoEm','Como está a sua alimentação?',['Equilibrada','Regular','Desregrada']),
  R('sonoEm','Qualidade do sono',['Boa','Regular','Ruim'])
 ]},
 corporal: {title:'Objetivo e saúde corporal', fields:[
  {id:'objetivo', label:'Qual o seu objetivo?', type:'checks', full:true, other:true, options:['Retenção de líquido','Relaxamento','Pós-operatório','Celulite','Pernas cansadas','Outro']},
  yn('posOp','Está em pós-operatório?', {req:true, more:'Qual cirurgia, data e se tem liberação médica', alert:'Pós-operatório'}),
  yn('tromboseC','Já teve trombose, embolia ou flebite?', {req:true, more:'Quando?', alert:'Trombose / embolia'}),
  yn('varizes','Tem varizes?', {req:true, alert:'Varizes'}),
  yn('feridas','Tem feridas, infecção ou micose nas pernas ou no corpo?', {req:true, more:'Onde?', alert:'Feridas / infecção na pele'}),
  yn('renal','Tem problema nos rins?', {req:true, more:'Qual?', alert:'Problema renal'}),
  yn('lesao','Teve fratura ou lesão recente nas pernas ou braços?', {req:true, more:'Qual e quando?', alert:'Fratura / lesão recente'}),
  yn('inchaco','Costuma ter inchaço nas pernas ou pés?', {more:'Em que momento do dia?'}),
  yn('hormonalC','Usa anticoncepcional ou faz reposição hormonal?', {more:'Qual?'}),
  R('aguaC','Água por dia',['Menos de 1 L','1 a 2 L','Mais de 2 L']),
  yn('fumaC','Fuma?'),
  yn('atividadeC','Pratica atividade física?', {more:'Qual e quantas vezes por semana?'})
 ]}
};
/* Blocos masculinos: tiram o que é só do público feminino e acrescentam o que pesa na pele masculina */
M.saudeM.fields = M.saude.fields.filter(f => f.id !== 'gestante');
M.facialSaudeM.fields = [
  ...M.facialSaude.fields.filter(f => !['hormonal', 'disturbio'].includes(f.id)),
  yn('hormonalM','Usa testosterona, anabolizantes ou outro hormônio?', {req:true, more:'Qual e há quanto tempo?', alert:'Uso hormonal'}),
  yn('disturbioM','Tem alteração hormonal ou de tireoide?', {req:true, more:'Qual?', alert:'Alteração hormonal'}),
  yn('capilar','Faz tratamento para queda de cabelo (minoxidil, finasterida)?', {more:'Qual?'})
];
M.facialHabitosM.fields = [
  ...M.facialHabitos.fields.filter(f => !['produtos', 'marcas'].includes(f.id)),
  yn('suor','Treina ou transpira muito no dia a dia?'),
  {id:'produtos', label:'O que você usa no dia a dia?', type:'checks', full:true, options:['Sabonete facial','Hidratante','Protetor solar','Pós-barba','Óleo ou balm de barba','Ácidos','Nada']},
  {id:'marcas', label:'Marcas ou produtos (se lembrar)', type:'textarea', full:true}
];


/* ---------- avaliação da profissional ---------- */
const AV_COMUM = [
  {id:'realizado', label:'Procedimento realizado', type:'text', full:true},
  {id:'ativos', label:'Produtos e ativos utilizados', type:'textarea', full:true},
  {id:'homecare', label:'Orientações para casa', type:'textarea', full:true},
  {id:'retorno', label:'Retorno sugerido', type:'date'},
  {id:'obsPro', label:'Observações', type:'textarea', full:true}
];
const AV = {
 facial: [
  R('fototipo','Fototipo (Fitzpatrick)',['I','II','III','IV','V','VI']),
  R('tipoPele','Tipo de pele',['Normal','Seca','Oleosa','Mista','Acneica','Sensível']),
  {id:'achados', label:'Observado na avaliação', type:'checks', full:true, options:['Comedões','Pápulas','Pústulas','Milium','Manchas / melasma','Cicatrizes de acne','Telangiectasias','Desidratação','Poros dilatados','Flacidez']},
  ...AV_COMUM],
 vascular: [
  R('fototipo','Fototipo (Fitzpatrick)',['I','II','III','IV','V','VI']),
  {id:'regiao', label:'Regiões tratadas', type:'checks', full:true, options:['Coxa D','Coxa E','Joelho D','Joelho E','Perna D','Perna E','Tornozelo / pé']},
  {id:'produto', label:'Produto e concentração', type:'text', full:true},
  {id:'aplicacoes', label:'Número de aplicações', type:'text'},
  yn('intercorrencia','Houve intercorrência?', {more:'Qual?'}),
  ...AV_COMUM.filter(f => f.id !== 'ativos')],
 corporal: [
  {id:'regiao', label:'Regiões tratadas', type:'checks', full:true, options:['Pernas','Abdômen','Braços','Glúteos','Costas','Corpo todo']},
  {id:'protocolo', label:'Protocolo (tempo, pressão, intensidade)', type:'text', full:true},
  {id:'medidas', label:'Medidas ou peso (se fizer)', type:'text', full:true},
  ...AV_COMUM.filter(f => f.id !== 'ativos')]
};

/* ---------- procedimentos padrão (a esteticista pode editar tudo em Formulários) ---------- */
const PADRAO = [
  {slug:'limpeza-de-pele', nome:'Limpeza de pele', grupo:'Facial', desc:'Extração, higienização e hidratação', icone:'rosto', modulos:['pessoais','facialObjetivo','saude','facialSaude','facialHabitos'], avaliacao:'facial'},
  {slug:'limpeza-de-pele-masculina', nome:'Limpeza de pele masculina', grupo:'Facial', desc:'Para a pele masculina, com cuidados com a barba', icone:'rosto', modulos:['pessoais','facialObjetivo','saudeM','facialSaudeM','barba','facialHabitosM'], avaliacao:'facial'},
  {slug:'peeling', nome:'Peeling', grupo:'Facial', desc:'Renovação com ácidos', icone:'gota', modulos:['pessoais','facialObjetivo','saude','facialSaude','peelingExtra','facialHabitos'], avaliacao:'facial'},
  {slug:'microagulhamento', nome:'Microagulhamento', grupo:'Facial', desc:'Indução de colágeno', icone:'pontos', modulos:['pessoais','facialObjetivo','saude','facialSaude','microExtra','facialHabitos'], avaliacao:'facial'},
  {slug:'peim', nome:'PEIM', grupo:'Corporal', desc:'Tratamento de microvasos', icone:'vasos', modulos:['pessoais','saude','vascular'], avaliacao:'vascular'},
  {slug:'botas-pneumaticas', nome:'Botas pneumáticas', grupo:'Corporal', desc:'Pressoterapia', icone:'bota', modulos:['pessoais','saude','corporal'], avaliacao:'corporal'},
  {slug:'drenagem', nome:'Drenagem linfática', grupo:'Corporal', desc:'Manual, corporal', icone:'maos', modulos:['pessoais','saude','corporal'], avaliacao:'corporal'},
  {slug:'lipedema', nome:'Tratamento de lipedema', grupo:'Tratamento', desc:'Protocolo com acompanhamento de medidas', icone:'fita', modulos:['pessoais','saude','lipedema','corporal'], avaliacao:'corporal', evolucao:true},
  {slug:'emagrecimento', nome:'Emagrecimento e modelagem', grupo:'Tratamento', desc:'Redução de medidas e contorno', icone:'silhueta', modulos:['pessoais','saude','emagrecimento','corporal'], avaliacao:'corporal', evolucao:true}
];
/* Categorias da home (primeira camada) */
const GRUPOS = [
  {id:'faciais', grupo:'Facial', nome:'Faciais', desc:'Limpeza, peeling e microagulhamento', icone:'catRosto'},
  {id:'corporais', grupo:'Corporal', nome:'Corporais', desc:'PEIM, botas pneumáticas e drenagem', icone:'catCorpo'},
  {id:'tratamentos', grupo:'Tratamento', nome:'Tratamentos', desc:'Lipedema e emagrecimento, com evolução', icone:'catFita'}
];
/* Medidas acompanhadas na evolução */
const MEDIDAS = [
  {id:'peso', label:'Peso', un:'kg'},
  {id:'cintura', label:'Cintura', un:'cm'}, {id:'abdomen', label:'Abdômen', un:'cm'}, {id:'quadril', label:'Quadril', un:'cm'},
  {id:'coxaD', label:'Coxa direita', un:'cm'}, {id:'coxaE', label:'Coxa esquerda', un:'cm'},
  {id:'panturrilhaD', label:'Panturrilha direita', un:'cm'}, {id:'panturrilhaE', label:'Panturrilha esquerda', un:'cm'},
  {id:'bracoD', label:'Braço direito', un:'cm'}, {id:'bracoE', label:'Braço esquerdo', un:'cm'}
];
const clone = o => JSON.parse(JSON.stringify(o));
const expandir = p => ({ slug:p.slug, nome:p.nome, grupo:p.grupo, desc:p.desc, icone:p.icone, avaliacao:p.avaliacao, evolucao:!!p.evolucao, ativo:true, padrao:true,
  secoes: p.modulos.map(m => ({ id:m, ...clone(M[m]) })) });
const padroes = () => PADRAO.map(expandir);
const TERMO_PADRAO = 'Declaro que as informações acima são verdadeiras e que não omiti dados sobre a minha saúde. Fui informada sobre o procedimento, seus cuidados e possíveis reações, e me comprometo a seguir as orientações pós-procedimento. Estou ciente de que devo avisar sobre qualquer mudança no meu estado de saúde antes de novas sessões. Autorizo o studio a guardar estes dados apenas para fins de atendimento, conforme a LGPD.';

/* Definições em uso: começam com os padrões e podem ser trocadas pelas da esteticista */
let LISTA = [], PROC = {}, TERMO = TERMO_PADRAO;
const ALL = {};
function usar(lista, termo){
  LISTA = Array.isArray(lista) && lista.length ? lista : padroes();
  /* Procedimentos novos que vieram numa atualização do app entram também na lista já salva */
  if (LISTA !== lista || !lista) {} else {
    const tem = new Set(LISTA.map(p => p.slug));
    const novos = padroes().filter(p => !tem.has(p.slug));
    if (novos.length) LISTA = [...LISTA, ...novos];
  }
  PROC = Object.fromEntries(LISTA.map(p => [p.slug, p]));
  for (const k in ALL) delete ALL[k];
  [...Object.values(M).flatMap(x => x.fields), ...Object.values(AV).flat(), ...LISTA.flatMap(p => p.secoes.flatMap(x => x.fields))].forEach(f => ALL[f.id] = f);
  TERMO = termo || TERMO_PADRAO;
}
usar();
const procedimento = slug => PROC[slug] || null;
const secoes = slug => PROC[slug]?.secoes || [];
/* Cada ficha guarda uma "foto" da estrutura usada no dia: assim, editar o formulário não muda fichas antigas */
const secoesDe = reg => reg?.estrutura?.secoes || secoes(reg?.procedimento);
const nomeProcDe = reg => reg?.estrutura?.nome || PROC[reg?.procedimento]?.nome || '';
const avaliacaoDe = x => {
  const tipo = typeof x === 'string' ? PROC[x]?.avaliacao : (x?.estrutura?.avaliacao || x?.av_tipo || PROC[x?.procedimento]?.avaliacao);
  return { id:'avaliacao', title:'Avaliação da profissional', fields: AV[tipo] || AV_COMUM };
};
const estruturaPadrao = slug => { const p = padroes().find(x => x.slug === slug); return p ? { nome:p.nome, grupo:p.grupo, avaliacao:p.avaliacao, evolucao:!!p.evolucao, secoes: p.secoes, termo: TERMO_PADRAO } : null; };
const estruturaDe = slug => { const p = PROC[slug]; return p ? { nome:p.nome, grupo:p.grupo, avaliacao:p.avaliacao, evolucao:!!p.evolucao, secoes: clone(p.secoes), termo: TERMO } : null; };

/* ---------- helpers ---------- */
const pad = n => String(n).padStart(2, '0');
const brDate = d => `${pad(d.getDate())}/${pad(d.getMonth()+1)}/${d.getFullYear()}`;
const brDateTime = d => `${brDate(d)} às ${pad(d.getHours())}:${pad(d.getMinutes())}`;
const isoLocal = d => `${d.getFullYear()}-${pad(d.getMonth()+1)}-${pad(d.getDate())}`;
const fmtDate = v => { const [y,m,d] = v.split('-'); return `${d}/${m}/${y}`; };
const norm = s => String(s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
const chaveCliente = (nome, nasc) => `${norm(nome)}|${nasc || ''}`;

function isEmpty(f, v){
  if (v == null) return true;
  if (f.type === 'checks') return !(v.list && v.list.length);
  if (f.type === 'yesno') return !v.ans;
  return !v;
}
function fmt(f, v){
  if (isEmpty(f, v)) return '-';
  if (f.type === 'checks') return v.list.map(o => o === 'Outro' && v.det ? `Outro: ${v.det}` : o).join(', ');
  if (f.type === 'yesno') return v.ans === 'Sim' ? (v.det ? `Sim - ${v.det}` : 'Sim') : v.ans;
  if (f.type === 'date') return fmtDate(v);
  return String(v);
}
function idade(nasc, ref = new Date()){
  if (!nasc) return '';
  const [y,m,d] = nasc.split('-').map(Number);
  let a = ref.getFullYear() - y;
  if (ref.getMonth()+1 < m || (ref.getMonth()+1 === m && ref.getDate() < d)) a--;
  return a >= 0 && a < 120 ? a : '';
}
function alertas(origem, dados){
  const out = [];
  (Array.isArray(origem) ? origem : secoes(origem)).forEach(s => s.fields.forEach(f => {
    const v = dados[f.id];
    if (f.alert && v && v.ans === 'Sim') out.push(f.alert + (v.det ? `: ${v.det}` : ''));
  }));
  return out;
}
const avaliada = reg => { const av = reg.avaliacao; return !!av && avaliacaoDe(reg).fields.some(f => !isEmpty(f, av[f.id])); };
function nomeArquivo(reg){
  const d = new Date(reg.criado_em);
  const safe = s => String(s || '').normalize('NFC').replace(/[^\p{L}\p{N} ._-]/gu, '').replace(/\s+/g, ' ').trim();
  return `Anamnese ${safe(nomeProcDe(reg))} - ${safe(reg.dados.nome) || 'cliente'} - ${isoLocal(d)}.pdf`;
}

/* ---------- PDF ---------- */
function buildPDF(reg){
  const C = window.CONFIG;
  const { jsPDF } = window.jspdf;
  const dados = reg.dados, av = reg.avaliacao || {}, procNome = nomeProcDe(reg);
  const quando = new Date(reg.criado_em);
  const doc = new jsPDF({unit:'mm', format:'a4', compress:true});
  const W = 210, H = 297, Mg = 16, LBL = 62, VX = Mg + LBL + 4, VW = W - VX - Mg;
  const ACC = C.corAcento, INK = C.corTinta, MUT = [156,122,118], RED = [178,58,58];
  const lh = pt => pt * 0.3528 * 1.35;
  const col = c => doc.setTextColor(...c);
  let y = 0;
  const ensure = h => { if (y + h > H - 20) { doc.addPage(); y = 20; } };

  doc.setFillColor(247,228,223); doc.rect(0,0,W,32,'F');
  doc.setFont('times','italic'); doc.setFontSize(21); col(ACC); doc.text(C.studio, Mg, 15);
  doc.setFont('helvetica','normal'); doc.setFontSize(8); col(MUT); doc.setCharSpace(1.2); doc.text(C.subtitulo.toUpperCase(), Mg, 21.5); doc.setCharSpace(0);
  doc.setFont('helvetica','bold'); doc.setFontSize(10); col(INK); doc.text('FICHA DE ANAMNESE', W-Mg, 12.5, {align:'right'});
  doc.setFont('helvetica','normal'); doc.setFontSize(9.5); col(ACC); doc.text(procNome, W-Mg, 18, {align:'right'});
  doc.setFontSize(8.5); col(MUT); doc.text(`Preenchida em ${brDateTime(quando)}`, W-Mg, 23.5, {align:'right'});
  y = 44;

  const nome = dados.nome || '', id = idade(dados.nascimento, quando);
  doc.setFont('times','bold'); doc.setFontSize(17); col(INK); doc.text(nome, Mg, y);
  y += 6.5; doc.setFont('helvetica','normal'); doc.setFontSize(9.5); col(MUT);
  doc.text([id !== '' ? `${id} anos` : '', dados.telefone, dados.email].filter(Boolean).join('   |   '), Mg, y);
  y += 8;

  const flags = alertas(secoesDe(reg), dados);
  doc.setFontSize(9.5);
  const flagLines = flags.flatMap(t => doc.splitTextToSize('•  ' + t, W - 2*Mg - 10));
  const boxH = flags.length ? 11 + flagLines.length * lh(9.5) + 3 : 12;
  if (flags.length) { doc.setFillColor(252,236,236); doc.setDrawColor(...RED); } else { doc.setFillColor(240,247,242); doc.setDrawColor(120,160,135); }
  doc.setLineWidth(0.3); doc.roundedRect(Mg, y, W-2*Mg, boxH, 2, 2, 'FD');
  doc.setFont('helvetica','bold'); doc.setFontSize(8.5);
  if (flags.length) {
    col(RED); doc.text('PONTOS DE ATENÇÃO (declarados pela cliente)', Mg+5, y+6.5);
    doc.setFont('helvetica','normal'); doc.setFontSize(9.5); col(INK); doc.text(flagLines, Mg+5, y+12.5);
  } else { col([70,120,90]); doc.text('Nenhuma contraindicação declarada pela cliente.', Mg+5, y+7.5); }
  y += boxH + 9;

  const title = t => { ensure(16); doc.setFont('times','bold'); doc.setFontSize(13); col(INK); doc.text(t, Mg, y); y += 2.2; doc.setDrawColor(...ACC); doc.setLineWidth(0.35); doc.line(Mg, y, W-Mg, y); y += 5.5; };
  const row = (label, value, hot) => {
    doc.setFont('helvetica','normal'); doc.setFontSize(8.5); const ll = doc.splitTextToSize(label, LBL);
    doc.setFont('helvetica', hot ? 'bold' : 'normal'); doc.setFontSize(9.5); const vl = doc.splitTextToSize(String(value), VW);
    const h = Math.max(ll.length * lh(8.5), vl.length * lh(9.5)) + 2.6; ensure(h);
    col(hot ? RED : INK); doc.text(vl, VX, y);
    doc.setFont('helvetica','normal'); doc.setFontSize(8.5); col(MUT); doc.text(ll, Mg, y);
    y += h - 2; doc.setDrawColor(238,221,216); doc.setLineWidth(0.2); doc.line(Mg, y, W-Mg, y); y += 3.6;
  };
  const block = (s, src) => {
    title(s.title);
    s.fields.filter(f => f.id !== 'nome').forEach(f => {
      const v = src[f.id];
      const txt = f.id === 'nascimento' && id !== '' ? `${fmt(f,v)} (${id} anos)` : fmt(f, v);
      row(f.label, txt, !!f.alert && v && v.ans === 'Sim');
    });
    y += 4;
  };
  secoesDe(reg).forEach(s => block(s, dados));
  const avs = avaliacaoDe(reg);
  if (avs.fields.some(f => !isEmpty(f, av[f.id]))) block(avs, av);

  title('Termo de responsabilidade');
  doc.setFont('helvetica','normal'); doc.setFontSize(9); col(INK);
  const tl = doc.splitTextToSize(reg.estrutura?.termo || TERMO, W - 2*Mg); ensure(tl.length * lh(9) + 4); doc.text(tl, Mg, y); y += tl.length * lh(9) + 3;
  row('Aceite do termo', 'Sim, li e concordo');
  row('Uso de imagem', dados.imagem ? 'Autorizado' : 'Não autorizado');
  const sw = 70, sh = sw * (dados.assinaturaProp || 0.3);
  ensure(sh + 18); y += 2;
  if (dados.assinatura) doc.addImage(dados.assinatura, 'PNG', (W - sw)/2, y, sw, sh);
  y += sh + 1;
  doc.setDrawColor(...INK); doc.setLineWidth(0.3); doc.line((W-80)/2, y, (W+80)/2, y); y += 4.5;
  doc.setFontSize(9); col(INK); doc.text(nome, W/2, y, {align:'center'}); y += 4.2;
  doc.setFontSize(8); col(MUT); doc.text(`Assinatura da cliente  |  ${brDate(quando)}`, W/2, y, {align:'center'});

  const n = doc.getNumberOfPages();
  for (let i = 1; i <= n; i++) {
    doc.setPage(i); doc.setDrawColor(236,214,208); doc.setLineWidth(0.2); doc.line(Mg, H-13, W-Mg, H-13);
    doc.setFont('helvetica','normal'); doc.setFontSize(7.5); col(MUT);
    doc.text(`${C.rodape}   |   Documento confidencial com dados de saúde (LGPD)`, Mg, H-8.5);
    doc.text(`Página ${i} de ${n}`, W-Mg, H-8.5, {align:'right'});
  }
  return doc;
}

/* ---------- evolução ---------- */
const num = v => (v === '' || v == null || isNaN(+v)) ? null : +v;
const fmtNum = (v, un) => v == null ? '-' : `${String(Math.round(v * 10) / 10).replace('.', ',')} ${un}`;
function resumoEvolucao(medidas){
  const ord = medidas.slice().sort((a, b) => a.data.localeCompare(b.data));
  const linhas = MEDIDAS.map(m => {
    const serie = ord.filter(x => num(x.valores?.[m.id]) != null).map(x => ({ data: x.data, v: num(x.valores[m.id]) }));
    if (!serie.length) return null;
    const ini = serie[0].v, fim = serie[serie.length - 1].v;
    return { ...m, serie, ini, fim, dif: fim - ini };
  }).filter(Boolean);
  const totalCm = linhas.filter(l => l.un === 'cm' && l.serie.length > 1).reduce((t, l) => t + l.dif, 0);
  return { ord, linhas, totalCm, peso: linhas.find(l => l.id === 'peso') };
}
function buildRelatorio(cliente, medidas, tratamento){
  const C = window.CONFIG, { jsPDF } = window.jspdf, r = resumoEvolucao(medidas);
  const doc = new jsPDF({unit:'mm', format:'a4', compress:true}), W = 210, Mg = 16;
  const ACC = C.corAcento, INK = C.corTinta, MUT = [156,122,118], OK = [78,122,91];
  const col = c => doc.setTextColor(...c);
  doc.setFillColor(247,228,223); doc.rect(0,0,W,32,'F');
  doc.setFont('times','italic'); doc.setFontSize(21); col(ACC); doc.text(C.studio, Mg, 15);
  doc.setFont('helvetica','normal'); doc.setFontSize(8); col(MUT); doc.setCharSpace(1.2); doc.text(C.subtitulo.toUpperCase(), Mg, 21.5); doc.setCharSpace(0);
  doc.setFont('helvetica','bold'); doc.setFontSize(10); col(INK); doc.text('RELATÓRIO DE EVOLUÇÃO', W-Mg, 14, {align:'right'});
  doc.setFont('helvetica','normal'); doc.setFontSize(9); col(ACC); doc.text(tratamento || '', W-Mg, 20, {align:'right'});
  let y = 46;
  doc.setFont('times','bold'); doc.setFontSize(18); col(INK); doc.text(cliente.nome || '', Mg, y);
  const d = s => fmtDate(s);
  y += 7; doc.setFont('helvetica','normal'); doc.setFontSize(9.5); col(MUT);
  if (r.ord.length) doc.text(`${r.ord.length} medições  |  de ${d(r.ord[0].data)} a ${d(r.ord[r.ord.length-1].data)}`, Mg, y);
  y += 10;
  // destaques
  const box = (x, w, titulo, valor, sub) => {
    doc.setFillColor(251,240,236); doc.roundedRect(x, y, w, 26, 3, 3, 'F');
    doc.setFontSize(8.5); col(MUT); doc.text(titulo, x + 5, y + 7);
    doc.setFont('times','bold'); doc.setFontSize(17); col(INK); doc.text(valor, x + 5, y + 16);
    doc.setFont('helvetica','normal'); doc.setFontSize(8.5); col(MUT); doc.text(sub, x + 5, y + 22);
  };
  const bw = (W - 2*Mg - 8) / 2;
  const sinal = v => (v > 0 ? '+' : v < 0 ? '-' : '') + String(Math.abs(Math.round(v * 10) / 10)).replace('.', ',');
  box(Mg, bw, 'Medidas somadas', r.totalCm ? `${sinal(r.totalCm)} cm` : '-', 'diferença entre a primeira e a última medição');
  box(Mg + bw + 8, bw, 'Peso', r.peso ? fmtNum(r.peso.fim, 'kg') : '-', r.peso && r.peso.serie.length > 1 ? `${sinal(r.peso.dif)} kg desde o início` : 'sem variação registrada');
  y += 36;
  // tabela
  doc.setFont('times','bold'); doc.setFontSize(13); col(INK); doc.text('Comparativo', Mg, y); y += 2.2;
  doc.setDrawColor(...ACC); doc.setLineWidth(.35); doc.line(Mg, y, W-Mg, y); y += 6;
  const cx = [Mg, Mg + 70, Mg + 105, Mg + 140];
  doc.setFont('helvetica','bold'); doc.setFontSize(8.5); col(MUT);
  ['Medida','Início','Atual','Diferença'].forEach((t, i) => doc.text(t, cx[i], y)); y += 5;
  doc.setFont('helvetica','normal'); doc.setFontSize(10);
  r.linhas.forEach(l => {
    col(INK); doc.text(l.label, cx[0], y); doc.text(fmtNum(l.ini, l.un), cx[1], y); doc.text(fmtNum(l.fim, l.un), cx[2], y);
    col(l.dif < 0 ? OK : l.dif > 0 ? [166,63,58] : MUT); doc.text(l.serie.length > 1 ? `${sinal(l.dif)} ${l.un}` : '-', cx[3], y);
    y += 2.6; doc.setDrawColor(238,221,216); doc.setLineWidth(.2); doc.line(Mg, y, W-Mg, y); y += 5;
  });
  // gráfico do peso ou da primeira medida com mais de um ponto
  const g = (r.peso && r.peso.serie.length > 1) ? r.peso : r.linhas.find(l => l.serie.length > 1);
  if (g) {
    y += 6; doc.setFont('times','bold'); doc.setFontSize(13); col(INK); doc.text(`Evolução: ${g.label.toLowerCase()}`, Mg, y); y += 6;
    const gx = Mg + 8, gw = W - 2*Mg - 12, gh = 50, gy = y;
    const vs = g.serie.map(p => p.v), mn = Math.min(...vs), mx = Math.max(...vs), pad = (mx - mn) * .15 || 1;
    const X = i => gx + (g.serie.length === 1 ? gw/2 : i * gw / (g.serie.length - 1)), Y = v => gy + gh - (v - mn + pad) / (mx - mn + 2*pad) * gh;
    doc.setDrawColor(238,221,216); doc.setLineWidth(.2); [0,.5,1].forEach(f => doc.line(gx, gy + gh*f, gx + gw, gy + gh*f));
    doc.setDrawColor(...ACC); doc.setLineWidth(.8);
    g.serie.forEach((p, i) => { if (i) doc.line(X(i-1), Y(g.serie[i-1].v), X(i), Y(p.v)); });
    doc.setFillColor(...ACC); g.serie.forEach((p, i) => doc.circle(X(i), Y(p.v), 1.1, 'F'));
    doc.setFontSize(7.5); col(MUT);
    g.serie.forEach((p, i) => { doc.text(d(p.data).slice(0,5), X(i), gy + gh + 5, {align:'center'}); doc.text(fmtNum(p.v, '').trim(), X(i), Y(p.v) - 2.5, {align:'center'}); });
    y = gy + gh + 12;
  }
  doc.setFontSize(7.5); col(MUT); doc.text(`${C.rodape}   |   Gerado em ${brDate(new Date())}`, Mg, 289);
  return doc;
}

window.FICHA = {
  get PROCEDIMENTOS(){ return LISTA.filter(p => p.ativo !== false); },
  get TODOS(){ return LISTA; },
  get TERMO(){ return TERMO; },
  TERMO_PADRAO, padroes, usar, secoesDe, nomeProcDe, estruturaDe, estruturaPadrao, clone, BLOCOS: M, TIPOS_AVALIACAO: Object.keys(AV),
  GRUPOS, MEDIDAS, resumoEvolucao, buildRelatorio, fmtNum, procedimento, secoes, avaliacaoDe, ALL, fmt, isEmpty, idade, alertas, avaliada,
  brDate, brDateTime, isoLocal, norm, chaveCliente, nomeArquivo, buildPDF };
})();
