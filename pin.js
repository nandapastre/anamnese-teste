/* =========================================================
   PIN DE 4 DÍGITOS E SENHA DE SEGURANÇA DA ÁREA DA ESTETICISTA
   - PIN: abre a área no dia a dia.
   - Senha de segurança: recupera o PIN esquecido, desbloqueia depois
     de 5 PINs errados e protege os arquivos de backup.
   Ficam guardados neste aparelho apenas como "resumo" criptográfico.
   ========================================================= */
(() => {
const KEY = 'anamnese-pin-v2', SENHA = 'anamnese-senha-v1', TRIES = 'anamnese-pin-tentativas', COD = 'anamnese-codigo', MAX = 5;
const mem = {};
const get = k => { try { return localStorage.getItem(k); } catch (e) { return mem[k] ?? null; } };
const set = (k, v) => { try { localStorage.setItem(k, v); } catch (e) { mem[k] = v; } };
const del = k => { try { localStorage.removeItem(k); } catch (e) {} delete mem[k]; };

async function derivar(txt, salt, iter = 150000){
  if (window.crypto?.subtle) {
    const enc = new TextEncoder();
    const key = await crypto.subtle.importKey('raw', enc.encode(txt), 'PBKDF2', false, ['deriveBits']);
    const bits = await crypto.subtle.deriveBits({ name:'PBKDF2', salt: enc.encode(salt), iterations: iter, hash:'SHA-256' }, key, 256);
    return btoa(String.fromCharCode(...new Uint8Array(bits)));
  }
  let h = 0; for (const c of salt + txt) h = (h * 31 + c.charCodeAt(0)) | 0; return String(h);
}
const ler = k => { try { return JSON.parse(get(k) || 'null'); } catch (e) { return null; } };
async function guardar(k, txt){ const salt = DADOS.novoId(); set(k, JSON.stringify({ salt, hash: await derivar(txt, salt) })); }
async function confere(k, txt){ const s = ler(k); return !!s && (await derivar(txt, s.salt)) === s.hash; }

window.PIN = {
  MAX,
  existe: () => !!ler(KEY),
  temSenha: () => !!ler(SENHA),
  bloqueado: () => (+get(TRIES) || 0) >= MAX,
  async definir(pin){ await guardar(KEY, pin); del(TRIES); },
  async definirSenha(senha){ await guardar(SENHA, senha); },
  conferirSenha: senha => confere(SENHA, senha),
  /* Código de 6 dígitos enviado por e-mail para recuperar o acesso (vale 15 minutos) */
  async gerarCodigo(){
    const n = crypto.getRandomValues(new Uint32Array(1))[0] % 1000000, codigo = String(n).padStart(6, '0');
    const salt = DADOS.novoId();
    set(COD, JSON.stringify({ salt, hash: await derivar(codigo, salt, 60000), expira: Date.now() + 15 * 60000, tentativas: 0 }));
    return codigo;
  },
  async conferirCodigo(codigo){
    const c = ler(COD);
    if (!c || Date.now() > c.expira) return { ok: false, motivo: 'expirado' };
    if (c.tentativas >= MAX) return { ok: false, motivo: 'tentativas' };
    if ((await derivar(String(codigo).trim(), c.salt, 60000)) === c.hash) { del(COD); del(TRIES); return { ok: true }; }
    c.tentativas++; set(COD, JSON.stringify(c));
    return { ok: false, motivo: c.tentativas >= MAX ? 'tentativas' : 'errado', restantes: MAX - c.tentativas };
  },
  async conferir(pin){
    if (!ler(KEY)) return { ok: false, restantes: 0 };
    if (await confere(KEY, pin)) { del(TRIES); return { ok: true }; }
    const n = (+get(TRIES) || 0) + 1; set(TRIES, String(n));
    return { ok: false, restantes: Math.max(0, MAX - n) };
  }
};
})();
