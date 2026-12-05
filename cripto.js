/* =========================================================
   CRIPTOGRAFIA DAS FICHAS ENVIADAS POR LINK
   O tablet tem um par de chaves. A chave pública vai junto com o link;
   o celular da cliente tranca a ficha com ela, e só a chave privada,
   que nunca sai do tablet (a não ser no backup protegido), destranca.
   O servidor guarda apenas a ficha trancada.
   ========================================================= */
(() => {
const b64 = buf => { const u = new Uint8Array(buf); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s); };
const deB64 = s => Uint8Array.from(atob(s), c => c.charCodeAt(0));
const RSA = { name: 'RSA-OAEP', hash: 'SHA-256' };

window.CRIPTO = {
  async gerarPar(){
    const k = await crypto.subtle.generateKey({ ...RSA, modulusLength: 2048, publicExponent: new Uint8Array([1, 0, 1]) }, true, ['encrypt', 'decrypt']);
    return { pub: await crypto.subtle.exportKey('jwk', k.publicKey), priv: await crypto.subtle.exportKey('jwk', k.privateKey) };
  },
  async cifrar(pubJwk, obj){
    const pub = await crypto.subtle.importKey('jwk', { kty: pubJwk.kty, n: pubJwk.n, e: pubJwk.e, alg: 'RSA-OAEP-256', ext: true }, RSA, false, ['encrypt']);
    const aes = await crypto.subtle.generateKey({ name: 'AES-GCM', length: 256 }, true, ['encrypt']);
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const dados = await crypto.subtle.encrypt({ name: 'AES-GCM', iv }, aes, new TextEncoder().encode(JSON.stringify(obj)));
    const chave = await crypto.subtle.encrypt({ name: 'RSA-OAEP' }, pub, await crypto.subtle.exportKey('raw', aes));
    return { iv: b64(iv), chave: b64(chave), dados: b64(dados) };
  },
  async decifrar(privJwk, pacote){
    const priv = await crypto.subtle.importKey('jwk', privJwk, RSA, false, ['decrypt']);
    const bruta = await crypto.subtle.decrypt({ name: 'RSA-OAEP' }, priv, deB64(pacote.chave));
    const aes = await crypto.subtle.importKey('raw', bruta, { name: 'AES-GCM' }, false, ['decrypt']);
    const claro = await crypto.subtle.decrypt({ name: 'AES-GCM', iv: deB64(pacote.iv) }, aes, deB64(pacote.dados));
    return JSON.parse(new TextDecoder().decode(claro));
  },
  /* Identificador aleatório e impossível de adivinhar para o link */
  novoId(){ return b64(crypto.getRandomValues(new Uint8Array(24))).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, ''); }
};
})();
