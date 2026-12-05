/* Montagem e leitura dos campos (usado pela ficha e pelo histórico) */
(() => {
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const pill = (type, name, v, i) => `<label class="pill"><input type="${type}" name="${name}" id="${name}_${i}" value="${esc(v)}"><span>${esc(v)}</span></label>`;
const star = f => f.req ? ' <span class="req">*</span>' : '';

function fieldHTML(f){
  if (f.type === 'yesno') return `<div class="yn" data-f="${f.id}"><div class="row"><span class="q">${esc(f.label)}${star(f)}</span><div class="pills">${pill('radio',f.id,'Sim',0)}${pill('radio',f.id,'Não',1)}</div></div>${f.more ? `<div class="more" id="${f.id}_more"><input type="text" id="${f.id}_det" placeholder="${esc(f.more)}"></div>` : ''}</div>`;
  const cls = `field${f.full ? ' full' : ''}`;
  const lbl = `<label class="lbl" for="${f.id}">${esc(f.label)}${star(f)}</label>`;
  const lblG = `<span class="lbl">${esc(f.label)}${star(f)}</span>`;
  switch (f.type) {
    case 'textarea': return `<div class="${cls}" data-f="${f.id}">${lbl}<textarea id="${f.id}" placeholder="${esc(f.ph||'')}"></textarea></div>`;
    case 'select': return `<div class="${cls}" data-f="${f.id}">${lbl}<select id="${f.id}"><option value="">Selecione</option>${f.options.map(o=>`<option>${esc(o)}</option>`).join('')}</select></div>`;
    case 'checks': return `<div class="${cls}" data-f="${f.id}">${lblG}<div class="pills">${f.options.map((o,i)=>pill('checkbox',f.id,o,i)).join('')}</div>${f.other ? `<div class="more" id="${f.id}_more"><input type="text" id="${f.id}_det" placeholder="Qual?"></div>` : ''}</div>`;
    case 'radio': return `<div class="${cls}" data-f="${f.id}">${lblG}<div class="pills">${f.options.map((o,i)=>pill('radio',f.id,o,i)).join('')}</div></div>`;
    default: return `<div class="${cls}" data-f="${f.id}">${lbl}<input type="${f.type}" id="${f.id}"${f.type==='tel'?' inputmode="tel"':''}></div>`;
  }
}

const q = s => document.querySelector(s);
function ler(f){
  if (f.type === 'checks') return { list:[...document.querySelectorAll(`input[name="${f.id}"]:checked`)].map(i=>i.value), det:(q('#'+f.id+'_det')?.value||'').trim() };
  if (f.type === 'radio') return q(`input[name="${f.id}"]:checked`)?.value || '';
  if (f.type === 'yesno') return { ans:q(`input[name="${f.id}"]:checked`)?.value || '', det:(q('#'+f.id+'_det')?.value||'').trim() };
  return (q('#'+f.id)?.value || '').trim();
}
function preencher(f, v){
  const marcar = val => document.querySelectorAll(`input[name="${f.id}"]`).forEach(i => i.checked = Array.isArray(val) ? val.includes(i.value) : i.value === val);
  if (f.type === 'checks') { marcar(v?.list || []); const d = q('#'+f.id+'_det'); if (d) d.value = v?.det || ''; }
  else if (f.type === 'radio') marcar(v || '');
  else if (f.type === 'yesno') { marcar(v?.ans || ''); const d = q('#'+f.id+'_det'); if (d) d.value = v?.det || ''; }
  else { const el = q('#'+f.id); if (el) el.value = v || ''; }
  atualizarMais(f.id);
}
function atualizarMais(name){
  const more = document.getElementById(name + '_more'); if (!more) return;
  const f = FICHA.ALL[name];
  const show = f.type === 'yesno' ? q(`input[name="${name}"]:checked`)?.value === 'Sim' : !!q(`input[name="${name}"][value="Outro"]:checked`);
  more.classList.toggle('show', show);
}
function ligar(root){
  root.addEventListener('change', e => { if (e.target.name) atualizarMais(e.target.name); e.target.closest('.bad')?.classList.remove('bad'); });
  root.addEventListener('input', e => e.target.closest('.bad')?.classList.remove('bad'));
}
let tt;
function toast(m){ const t = q('#toast'); t.textContent = m; t.classList.add('show'); clearTimeout(tt); tt = setTimeout(() => t.classList.remove('show'), 4000); }

const ICONES = {
  rosto:'<path d="M12 3c-4 0-6.5 3-6.5 7.5 0 4.5 3 9.5 6.5 9.5s6.5-5 6.5-9.5C18.5 6 16 3 12 3z"/><path d="M9.5 10.5h.01M14.5 10.5h.01M10 15c1.2.8 2.8.8 4 0"/>',
  gota:'<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/><path d="M9.5 15a2.5 2.5 0 0 0 2.5 2.5"/>',
  pontos:'<rect x="9" y="2.5" width="6" height="10" rx="2"/><path d="M12 12.5V16"/><path d="M6 19h.01M9 21h.01M12 19h.01M15 21h.01M18 19h.01"/>',
  vasos:'<path d="M9 2v7c0 3.5-1.5 6-1.5 9 0 2 1.2 3.5 3.5 3.5h4.5"/><path d="M15.5 2v8c0 3 1 5.5 1 8"/><path d="M11.5 7c1.2.8 1.8 1.6 1.2 2.8-.6 1.2.4 2 1.3 2.7M13 12.5c-.8.9-1.6 1.2-2.4 1"/>',
  bota:'<path d="M8 2.5h6.5V13l4.6 3.3c1.3.9 1 3.2-.8 3.2H8z"/><path d="M8 7h6.5M8 10.5h6.5"/>',
  maos:'<path d="M3 8c3-3 6 3 9 0s6 3 9 0"/><path d="M3 13c3-3 6 3 9 0s6 3 9 0"/><path d="M3 18c3-3 6 3 9 0s6 3 9 0"/>',
  cadeado:'<rect x="5" y="11" width="14" height="10" rx="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>',
  pessoa:'<circle cx="10" cy="8" r="4"/><path d="M3 21c0-4 3-6.5 7-6.5s7 2.5 7 6.5"/><path d="M19 8v6M16 11h6"/>',
  casa:'<path d="M4 10.5 12 4l8 6.5V20a1 1 0 0 1-1 1h-4.5v-6h-5v6H5a1 1 0 0 1-1-1z"/>',
  folha:'<path d="M5 19C5 10 10 5 20 4c0 10-5 15-14 15z"/><path d="M5 19c3-4 6-7 10-9"/>',
  grupo:'<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c0-3.6 2.9-6 6.5-6s6.5 2.4 6.5 6"/><circle cx="17" cy="9" r="2.8"/><path d="M16.5 14.2c3 .2 5 2.3 5 5.3"/>',
  fita:'<circle cx="9" cy="11" r="6"/><circle cx="9" cy="11" r="1.8"/><path d="M9 5h12v5h-6"/><path d="M15 5v2M18 5v2.5"/>',
  grafico:'<path d="M4 19h16"/><path d="M5 15l4-4 3 3 6-7"/><path d="M15 7h3v3"/>',
  painel:'<rect x="4" y="4" width="7" height="7" rx="2"/><rect x="13" y="4" width="7" height="5" rx="2"/><rect x="13" y="11" width="7" height="9" rx="2"/><rect x="4" y="13" width="7" height="7" rx="2"/>',
  mais:'<path d="M12 5v14M5 12h14"/>',
  nuvem:'<path d="M7 18.5a4.5 4.5 0 0 1-.6-8.96A6 6 0 0 1 18 9a4.5 4.5 0 0 1-.5 9.5z"/><path d="M12 11.5v5M9.8 13.6 12 11.4l2.2 2.2"/>',
  ajustes:'<path d="M4 7h10M18 7h2M4 17h4M12 17h8"/><circle cx="16" cy="7" r="2.2"/><circle cx="10" cy="17" r="2.2"/>',
  envio:'<path d="M4 12 20 4l-4 16-4.5-6.5z"/><path d="M11.5 13.5 20 4"/>',
  lista:'<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
  link:'<path d="M10 14a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 0 0-6.4-6.4l-1 1"/><path d="M14 10a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 0 0 6.4 6.4l1-1"/>',
  cima:'<path d="M6 15l6-6 6 6"/>',
  baixo:'<path d="M6 9l6 6 6-6"/>',
  lapis:'<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
  lixo:'<path d="M5 7h14M10 7V4.5h4V7M7 7l1 13h8l1-13"/>',
  seta:'<path d="M5 12h14M13 6l6 6-6 6"/>'
};
const icone = (n, size = 24) => `<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONES[n] || ''}</svg>`;

/* Monograma da marca (ex.: SG) em todos os elementos [data-mono] */
function monograma(){
  const C = window.CONFIG || {};
  const m = (C.monograma || String(C.studio || 'S').split(/\s+/).map(w => w[0]).join('').slice(0, 2)).toUpperCase();
  document.querySelectorAll('[data-mono]').forEach(el => el.innerHTML = [...m].map(l => `<i>${esc(l)}</i>`).join(''));
}

/* Instala o app no tablet (funciona sem internet depois do primeiro acesso) */
if (!window.SEM_SW && 'serviceWorker' in navigator && (location.protocol === 'https:' || location.hostname === 'localhost')) {
  try {
    const tinha = !!navigator.serviceWorker.controller;
    navigator.serviceWorker.register('sw.js').catch(() => {});
    /* Quando chega uma versão nova do app, recarrega uma vez para já usá-la */
    let recarregou = false;
    navigator.serviceWorker.addEventListener('controllerchange', () => { if (tinha && !recarregou) { recarregou = true; location.reload(); } });
  } catch (e) {}
}

window.UI = { esc, fieldHTML, ler, preencher, ligar, toast, icone, monograma };
})();
