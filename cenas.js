/* Ilustrações desenhadas no navegador (paisagens, folhas, flores) e ícones de traço fino */
(() => {

function curva(p){
  let d = `M${p[0][0]} ${p[0][1]}`;
  for (let i = 0; i < p.length - 1; i++) {
    const a = p[i-1] || p[i], b = p[i], c = p[i+1], e = p[i+2] || c;
    d += ` C${(b[0]+(c[0]-a[0])/6).toFixed(1)} ${(b[1]+(c[1]-a[1])/6).toFixed(1)},${(c[0]-(e[0]-b[0])/6).toFixed(1)} ${(c[1]-(e[1]-b[1])/6).toFixed(1)},${c[0]} ${c[1]}`;
  }
  return d;
}
function serra(W, H, base, amp, seed, cor, n = 6){
  let r = seed; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  const pts = []; for (let i = 0; i <= n; i++) pts.push([Math.round(W * i / n), Math.round(base - amp * (i % 2 ? 0.55 + rnd() * 0.45 : rnd() * 0.45))]);
  return `<path d="${curva(pts)} L${W} ${H} L0 ${H}Z" fill="${cor}"/>`;
}
const folha = (x, y, ang, s, cor) => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M0 0C14-20 46-22 64 0C46 22 14 20 0 0Z" fill="${cor}"/><path d="M2 0H60" stroke="rgba(255,255,255,.28)" stroke-width="1.2"/></g>`;
function ramo(x, y, ang, s, cor){
  let g = `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M0 0C40-10 90-10 150-40" stroke="${cor}" stroke-width="3" fill="none" stroke-linecap="round"/>`;
  [[30,-6,-40],[30,-6,40],[70,-12,-35],[70,-12,45],[110,-24,-30],[110,-24,50],[150,-40,-10]].forEach(([fx,fy,fa]) => g += folha(fx, fy, fa, 0.75, cor));
  return g + '</g>';
}
const flor = (x, y, s, cor, miolo) => `<g transform="translate(${x} ${y}) scale(${s})">${[0,72,144,216,288].map(a => `<ellipse cx="0" cy="-11" rx="7" ry="11" fill="${cor}" transform="rotate(${a})"/>`).join('')}<circle r="4.5" fill="${miolo}"/></g>`;
const pinheiros = (W, H, cor, seed) => { let r = seed, g = ''; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280);
  for (let i = 0; i < 14; i++) { const x = (i / 13) * W + rnd() * 20 - 10, h = 40 + rnd() * 60, y = H - rnd() * 18; g += `<path d="M${x} ${y-h}L${x+h*0.28} ${y}H${x-h*0.28}Z" fill="${cor}"/>`; } return g; };

function paisagem(id, W, H, o){
  let s = `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="${id}c" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.ceu[0]}"/><stop offset="1" stop-color="${o.ceu[1]}"/></linearGradient>
    <radialGradient id="${id}s"><stop offset="0" stop-color="${o.brilho || '#FFF6E2'}" stop-opacity=".95"/><stop offset=".35" stop-color="${o.brilho || '#FFF6E2'}" stop-opacity=".45"/><stop offset="1" stop-color="${o.brilho || '#FFF6E2'}" stop-opacity="0"/></radialGradient>
    <linearGradient id="${id}n" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${o.nevoa || '#F7F3EA'}" stop-opacity="0"/><stop offset=".5" stop-color="${o.nevoa || '#F7F3EA'}" stop-opacity=".75"/><stop offset="1" stop-color="${o.nevoa || '#F7F3EA'}" stop-opacity="0"/></linearGradient>
  </defs><rect width="${W}" height="${H}" fill="url(#${id}c)"/>`;
  const sx = W * (o.sol?.[0] ?? .65), sy = H * (o.sol?.[1] ?? .3), R = Math.min(W, H);
  s += `<circle cx="${sx}" cy="${sy}" r="${R * .55}" fill="url(#${id}s)"/>`;
  if (o.estrelas) { let r = 7; const rnd = () => ((r = (r * 9301 + 49297) % 233280) / 233280); for (let i = 0; i < 40; i++) s += `<circle cx="${rnd() * W}" cy="${rnd() * H * .5}" r="${.6 + rnd() * 1.1}" fill="#fff" opacity="${.4 + rnd() * .5}"/>`; }
  if (o.lua) s += `<mask id="${id}m"><circle cx="${sx}" cy="${sy}" r="${R * .06}" fill="#fff"/><circle cx="${sx + R * .035}" cy="${sy - R * .022}" r="${R * .052}" fill="#000"/></mask><circle cx="${sx}" cy="${sy}" r="${R * .06}" fill="#F4EEDC" mask="url(#${id}m)"/>`;
  else s += `<circle cx="${sx}" cy="${sy}" r="${R * .07}" fill="#FFF8E8" opacity=".9"/>`;
  o.camadas.forEach((c, i) => {
    s += serra(W, H, H * (o.base + i * o.passo), H * (o.amp - i * .03), 11 + i * 17 + (o.seed || 0), c, o.picos || 6);
    if (i === 0 || i === 1) s += `<rect y="${H * (o.base + i * o.passo - .02)}" width="${W}" height="${H * .2}" fill="url(#${id}n)"/>`;
  });
  if (o.lago) { const ly = H * o.lago[1]; s += `<rect y="${ly}" width="${W}" height="${H - ly}" fill="${o.lago[0]}"/>`;
    for (let i = 0; i < 6; i++) s += `<path d="M${W * (.15 + i * .12)} ${ly + 10 + i * 9}h${W * .1}" stroke="rgba(255,255,255,.35)" stroke-width="2" stroke-linecap="round"/>`; }
  if (o.pinheiros) s += pinheiros(W, H, o.pinheiros, 5 + (o.seed || 0));
  return s + (o.extra || '') + '</svg>';
}

const CENAS = {
  hero: (W = 1200, H = 480) => paisagem('h', W, H, { ceu:['#F9E6DC','#F2D6CE'], sol:[.68,.32], brilho:'#FFF3EC', nevoa:'#FBEDE8', camadas:['#EDCFC6','#DFB2A8','#C99289','#AD756D'], base:.56, passo:.09, amp:.26, lago:['#F2DDD6', .86], seed:3, picos:8,
    extra: ramo(W - 40, H - 10, 200, 1.4, '#9C625D') + ramo(W - 10, H - 70, 215, .9, '#C08B84') }),
  rosto: (W = 500, H = 400) => paisagem('a', W, H, { ceu:['#FBEDE7','#F3DCD5'], sol:[.7,.32], brilho:'#FFF4EE', nevoa:'#FCEFEA', camadas:['#EBCDC5','#D9AFA6','#BF8C84'], base:.55, passo:.12, amp:.24, pinheiros:'#A06962', seed:1 }),
  gota: (W = 500, H = 400) => paisagem('b', W, H, { ceu:['#F8E9DE','#F0D5C5'], sol:[.25,.3], brilho:'#FFF1E6', nevoa:'#FBEFE7', camadas:['#EBC9B6','#DDAE97'], base:.72, passo:.1, amp:.14, seed:4,
    extra: `<path d="M500 60C430 110 410 200 360 260" stroke="#9C7B67" stroke-width="3" fill="none"/>` + flor(380,240,1.5,'#F4B9A6','#E28E73') + flor(420,170,1.8,'#F7C9B9','#E28E73') + flor(455,110,1.3,'#F1AE98','#D97E64') + flor(345,300,1.1,'#F7C9B9','#E28E73') + folha(400,200,150,.9,'#C9978F') + folha(440,140,-30,.8,'#C9978F') }),
  pontos: (W = 500, H = 400) => paisagem('c', W, H, { ceu:['#FCF2EE','#F1DDD6'], sol:[.3,.35], brilho:'#FFF6F2', nevoa:'#FCF0EC', camadas:['#ECD3CB'], base:.85, passo:.1, amp:.08, seed:2,
    extra: [[90,320],[150,90],[260,200],[60,150],[330,330]].map(([x,y],i) => `<circle cx="${x}" cy="${y}" r="${14 + i * 5}" fill="#fff" opacity=".35"/>`).join('') + ramo(330, 420, -70, 1.6, '#A8716A') + ramo(520, 330, 200, 1.3, '#C9978F') }),
  vasos: (W = 500, H = 375) => paisagem('d', W, H, { ceu:['#5A3A46','#A9808A'], sol:[.72,.22], brilho:'#F6E3E6', nevoa:'#C6A2AA', estrelas:true, lua:true, camadas:['#86606C','#6A4855','#4E3440'], base:.5, passo:.11, amp:.22, lago:['#73525E', .8], seed:6 }),
  bota: (W = 500, H = 375) => paisagem('e', W, H, { ceu:['#F1E0D8','#D9B9AE'], sol:[.7,.25], brilho:'#FFF1EA', nevoa:'#F5E4DD', camadas:['#CFAA9E'], base:.82, passo:.1, amp:.06, seed:8,
    extra: ramo(470, 90, 160, 1, '#A8716A') + [[380,262,78,19,'#9C7C74'],[380,231,61,16,'#B4948B'],[380,204,46,14,'#8C6C65'],[380,182,32,11,'#C3A69D']].map(([x,y,rx,ry,c]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${c}"/><ellipse cx="${x - rx * .25}" cy="${y - ry * .35}" rx="${rx * .45}" ry="${ry * .3}" fill="#fff" opacity=".18"/>`).join('') }),
  maos: (W = 500, H = 375) => paisagem('f', W, H, { ceu:['#F3CDBD','#C98E86'], sol:[.5,.5], brilho:'#FFE8DD', nevoa:'#F6D9CF', camadas:['#B97F78','#8E5A57'], base:.6, passo:.08, amp:.16, lago:['#A26C68', .76], seed:9 }),
  fita: (W = 500, H = 375) => paisagem('g', W, H, { ceu:['#F6DCD3','#E3B3A8'], sol:[.3,.3], brilho:'#FFEFE8', nevoa:'#F8E3DC', camadas:['#D7A196','#B97F78','#996160'], base:.62, passo:.1, amp:.1, picos:4, seed:12,
    extra: ramo(-20, 120, 10, .9, '#8E5A57') }),
  silhueta: (W = 500, H = 375) => paisagem('i', W, H, { ceu:['#F3E3DA','#DDB8AE'], sol:[.62,.36], brilho:'#FFF2EC', nevoa:'#F6E6E0', camadas:['#CFA59B','#A97A73'], base:.7, passo:.09, amp:.12, picos:5, seed:14,
    extra: flor(90,250,1.4,'#F1C3B6','#D98C79') + flor(130,215,1.1,'#EFB4A4','#D98C79') + folha(70,230,200,.8,'#B98C86') }),
  banner: (W = 1200, H = 300) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs>
    <linearGradient id="bn" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#A9655F"/><stop offset=".55" stop-color="#8E4E4A"/><stop offset="1" stop-color="#703A37"/></linearGradient>
    <radialGradient id="bl"><stop offset="0" stop-color="#FFE7DF" stop-opacity=".3"/><stop offset="1" stop-color="#FFE7DF" stop-opacity="0"/></radialGradient>
    <filter id="bt"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .9  0 0 0 0 .85  0 0 0 .07 0"/></filter></defs>
    <rect width="${W}" height="${H}" fill="url(#bn)"/><circle cx="${W * .22}" cy="${H * .2}" r="${H * 1.1}" fill="url(#bl)"/><rect width="${W}" height="${H}" filter="url(#bt)"/>
    <g opacity=".14">${ramo(W * .62, H + 40, -40, 2.2, '#3C1F1E')}${ramo(W + 30, H * .3, 170, 2, '#3C1F1E')}${ramo(W * .8, -30, 120, 1.6, '#3C1F1E')}</g></svg>`,
  quote: (W = 500, H = 300) => `<svg viewBox="0 0 ${W} ${H}" preserveAspectRatio="xMidYMid slice" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="q" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#FBEEE9"/><stop offset="1" stop-color="#F0D5CD"/></linearGradient></defs><rect width="${W}" height="${H}" fill="url(#q)"/>${ramo(W + 20, 40, 150, 1.5, '#C08B84')}${ramo(W + 10, H - 20, 195, 1.2, '#DDB0A8')}${ramo(W - 60, H + 30, 235, 1, '#A8716A')}</svg>`
};


/* Ícones de traço fino para as categorias (estilo line art) */
const LINHAS = {
  catRosto:'<path d="M32 9c-10 0-16 8-16 19 0 13 7 25 16 25s16-12 16-25C48 17 42 9 32 9z"/><path d="M23.5 28.5c2 1.6 4.5 1.6 6.5 0M34 28.5c2 1.6 4.5 1.6 6.5 0"/><path d="M32 31v6.5"/><path d="M27.5 43c3 2 6 2 9 0"/><path d="M16 26c3-11 9-15 16-15"/><circle cx="55" cy="9" r="1.1"/><path d="M55 3.5v3M55 11.5v3M49.5 9h3M57.5 9h3"/>',
  catCorpo:'<circle cx="34" cy="9.5" r="4"/><path d="M33 15c-1 6-5 10-12 11"/><path d="M33.5 15c3 5 9 7 15 5"/><path d="M32 21c-2 7 0 13 4 16"/><path d="M36 37c-4 4-8 9-9 17"/><path d="M36 37c4 4 6 10 5 18"/>',
  catFita:'<circle cx="25" cy="30" r="14"/><circle cx="25" cy="30" r="4.5"/><path d="M25 16h30v12H39"/><path d="M43 16v4M47 16v6M51 16v4"/><path d="M14 46c6 6 16 7 23 2"/>'
};
const linha = (n, size = 64) => `<svg width="${size}" height="${size}" viewBox="0 0 64 64" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${LINHAS[n] || ''}</svg>`;

window.CENAS = CENAS; window.LINHA = linha;
})();
