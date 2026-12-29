// Yönetici paneli. Yönetici ya programa kendi adresiyle girmiştir (jeton), ya da onay anahtarını yazar. İki işlem kullanır:
//   liste -> {tamam, talepler:[{id,fasikul,eposta,tarih,durum}], kisi:[{eposta}]}      karar {id | [id], durum} -> aynı liste
// Sunucu (Apps Script), program ve onay ekranı değişmez. Okurdan gelen her yazı düz metin olarak basılır.
{
const API = 'https://script.google.com/macros/s/AKfycbzU39Kglls99e0rAseXuAKg5ZC4tQJk0wE46nzkpY_GWtftCF-95_l69zZ2ui5_MWz6gQ/exec';
const KITAP = ['', 'Trigonometry', 'Logarithms', 'Quadratics', 'Calculus', 'Counting and Probability', 'Functions', 'Coordinate Geometry', 'Triangles', 'Polygons and Quadrilaterals', 'Circles', 'Solids', 'Vectors', 'Sequences and Series', 'Statistics', 'Polynomials', 'Complex Numbers', 'Numbers', 'Sets, Logic and Relations', 'Algebra', 'Matrices'];
const $ = i => document.getElementById(i);
const h = (t, o, ...c) => { const e = document.createElement(t); for (const k in o || {}) { const v = o[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v) } e.append(...c.flat(9).filter(x => x != null && x !== false)); return e };
const dg = (y, f, c) => h('button', { type: 'button', class: c, onclick: f }, y);
const canli = async p => { const r = await fetch(API, { method: 'POST', body: JSON.stringify(p), credentials: 'omit', redirect: 'follow' }); if (!r.ok) throw Error(r.status); return r.json() };
const HATA = { ag: 'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.', anahtar: 'Anahtar doğru değil.', yetki: 'Kütüphaneye girdiğin adres yönetici adresi değil.' };
let anahtar = null, jeton = null, v = null, sekme = 'ozet', ara = '', acik = null, mesgul = false, alan, zh;
const al = async p => { try { return await (self.ORNEK_API || canli)({ ...p, ...(anahtar ? { anahtar } : { jeton }) }) } catch (e) { return { hata: 'ag' } } };
const haber = m => { $('hb').textContent = m; clearTimeout(zh); zh = setTimeout(() => $('hb').textContent = '', 4500) };
const sakla = k => { try { k ? localStorage.setItem('gureba-yonetici', k) : localStorage.removeItem('gureba-yonetici') } catch (e) { } };
// Programın sakladığı giriş (aynı site). Veritabanı yoksa kurulmaz: boş kurulum programı bozar.
const programGirisi = () => new Promise(r => { try { const q = indexedDB.open('gureba-kutuphane'); q.onupgradeneeded = () => q.transaction.abort(); q.onerror = q.onblocked = () => r(null); q.onsuccess = () => { const d = q.result, s = x => { d.close(); r(x) }; try { const g = d.transaction('kv').objectStore('kv').get('kimlik'); g.onsuccess = () => s(g.result?.jeton || null); g.onerror = () => s(null) } catch (e) { s(null) } } } catch (e) { r(null) } });
const kutuphane = () => { location.href = '../program/' };
const ad = n => KITAP[+n] || 'Fasikül ' + n;
const kucuk = s => String(s).trim().toLowerCase();
const tarih = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) };
const yeni = (a, b) => String(b.tarih).localeCompare(String(a.tarih));
const say = (l, d) => l.filter(o => o.durum === d).length;
const oku = () => { const m = new Map(); for (const k of v.kisi || []) m.set(kucuk(k.eposta), []); for (const o of v.talepler) { const k = kucuk(o.eposta); m.has(k) || m.set(k, []); m.get(k).push(o) } return [...m].map(([e, l]) => ({ e, l: l.sort(yeni) })).sort((a, b) => say(b.l, 'Bekliyor') - say(a.l, 'Bekliyor') || a.e.localeCompare(b.e)) };

const sor = (b, m, e, f) => { $('sb').textContent = b; $('sm').textContent = m; $('se').textContent = e; $('se').onclick = () => { $('sor').close(); f() }; $('sv').onclick = () => $('sor').close(); $('sor').showModal(); $('sv').focus() };
const karar = async (id, durum) => { if (mesgul) return; mesgul = true; const r = await al({ islem: 'karar', id, durum }); mesgul = false; if (!r.tamam) return haber(HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.'); v = r; ciz(); haber(durum === 'Onaylandı' ? (Array.isArray(id) && id.length > 1 ? `${id.length} istek onaylandı.` : 'Onaylandı. Fasikül okurun programında açılır.') : 'Kaydedildi.') };
const toplu = (l, kim) => sor(`${l.length} isteği onayla`, `${kim}: ${l.length > 6 ? l.slice(0, 6).map(o => ad(o.fasikul)).join(', ') + ' ve ötekiler' : l.map(o => ad(o.fasikul)).join(', ')}.`, 'Hepsini onayla', () => karar(l.map(o => o.id), 'Onaylandı'));
const kapat = o => o.durum === 'Onaylandı' ? sor('İzni kaldır', `${ad(o.fasikul)} fasikülü ${o.eposta} adresinde kapanır.`, 'İzni kaldır', () => karar(o.id, 'Reddedildi')) : karar(o.id, 'Reddedildi');
// kim: satırda okur mu, kitap mı yazsın
const satir = (o, kim) => h('li', { class: 'st' }, h('img', { src: `kapak/${+o.fasikul}.jpg`, alt: '' }), h('div', {}, h('b', {}, kim === 'okur' ? o.eposta : ad(o.fasikul)), h('span', {}, kim === 'ikisi' ? o.eposta + ' · ' + tarih(o.tarih) : tarih(o.tarih)), kim !== 'ikisi' && h('span', { class: 'et ' + o.durum }, o.durum === 'Onaylandı' ? 'Açık' : o.durum)),
  h('div', { class: 'dy' }, o.durum !== 'Onaylandı' && dg('Onayla', () => karar(o.id, 'Onaylandı'), 'ana'), o.durum !== 'Reddedildi' && dg(o.durum === 'Onaylandı' ? 'İzni kaldır' : 'Reddet', () => kapat(o))));

const ozet = () => { const O = oku(), T = v.talepler, B = T.filter(o => o.durum === 'Bekliyor').sort(yeni), c = KITAP.map((_, n) => [n, T.filter(o => +o.fasikul === n).length]).filter(x => x[0] && x[1]).sort((a, b) => b[1] - a[1]).slice(0, 8), en = c[0] ? c[0][1] : 1;
  return [h('div', { class: 'sy' }, [[O.length, 'okur'], [B.length, 'bekleyen istek'], [say(T, 'Onaylandı'), 'açık izin'], [O.filter(k => !k.l.length).length, 'okur henüz kitap istemedi']].map(([n, y]) => h('div', {}, h('b', {}, String(n)), h('span', {}, y)))),
    h('div', { class: 'iki' }, h('section', {}, h('div', { class: 'bas' }, h('h2', {}, 'Bekleyen istekler'), B.length > 1 && dg(`${B.length} isteğin hepsini onayla`, () => toplu(B, `${new Set(B.map(o => kucuk(o.eposta))).size} okur`))), B.length ? h('ul', {}, B.map(o => satir(o, 'ikisi'))) : h('p', { class: 'bo' }, 'Bekleyen istek yok. Yeni istek gelince burada görünür.')),
      h('section', {}, h('div', { class: 'bas' }, h('h2', {}, 'En çok istenen kitaplar')), c.length ? c.map(([n, k]) => { const i = h('i'); i.style.width = 100 * k / en + '%'; return h('div', { class: 'cb' }, h('span', {}, KITAP[n]), h('div', {}, i), h('span', {}, String(k))) }) : h('p', { class: 'bo' }, 'Henüz istek yok.')))] };

const acilir = (anah, bas, ic) => { const a = acik === anah; return h('li', {}, h('button', { type: 'button', class: 'sr' + (bas.k ? ' kt' : ''), 'aria-expanded': String(a), 'data-a': anah, onclick: () => { acik = a ? null : anah; liste(); alan.querySelector(`[data-a="${CSS.escape(anah)}"]`)?.focus() } }, bas.ic), a && h('div', { class: 'ic' }, ic())) };
const ozt = l => { const b = say(l, 'Bekliyor'), a = say(l, 'Onaylandı'), r = say(l, 'Reddedildi'); return h('small', {}, b ? h('b', {}, `${b} bekliyor`) : '', [b && (a || r) ? ', ' : '', a ? `${a} açık` : '', a && r ? ', ' : '', r ? `${r} reddedildi` : ''].join('') || (b ? '' : 'istek yok')) };
const okurlar = () => { const q = kucuk(ara), L = oku().filter(k => k.e.includes(q)); $('bil').textContent = `${L.length} okur`;
  return L.length ? h('ul', {}, L.map(k => acilir('o:' + k.e, { ic: [h('span', {}, k.e), ozt(k.l)] }, () => { const b = k.l.filter(o => o.durum === 'Bekliyor'); return k.l.length ? [b.length > 1 && h('div', { class: 'tp' }, dg(`Bekleyen ${b.length} isteği onayla`, () => toplu(b, k.e), 'ana')), h('ul', {}, k.l.map(o => satir(o, 'kitap')))] : h('p', { class: 'bo' }, 'Bu okur programı aldı, henüz kitap istemedi.') }))) : h('p', { class: 'bo' }, 'Bu adresle okur yok.') };
const kitaplar = () => { const q = kucuk(ara), N = KITAP.map((_, n) => n).filter(n => n && kucuk(KITAP[n]).includes(q)); $('bil').textContent = `${N.length} kitap`;
  return N.length ? h('ul', {}, N.map(n => { const l = v.talepler.filter(o => +o.fasikul === n).sort(yeni); return acilir('k:' + n, { k: 1, ic: [h('img', { src: `kapak/${n}.jpg`, alt: '' }), h('span', {}, `${n}. ${KITAP[n]}`), ozt(l)] }, () => l.length ? h('ul', {}, l.map(o => satir(o, 'okur'))) : h('p', { class: 'bo' }, 'Bu kitabı henüz kimse istemedi.')) })) : h('p', { class: 'bo' }, 'Bu adla kitap yok.') };

// Excel'e yapıştırmak için sekmeyle ayrılmış tablo; = + - @ ile başlayan yazı formül sayılmasın diye önüne ' konur
const kopyala = async () => { const g = s => { s = String(s).replace(/[\t\r\n]+/g, ' '); return /^[=+\-@]/.test(s) ? "'" + s : s }, s = [['Okur', 'Açık kitaplar', 'Bekleyen istekler', 'Reddedilenler'], ...oku().map(k => [k.e, ...['Onaylandı', 'Bekliyor', 'Reddedildi'].map(d => k.l.filter(o => o.durum === d).map(o => ad(o.fasikul)).join('; '))])];
  try { await navigator.clipboard.writeText(s.map(r => r.map(g).join('\t')).join('\n')); haber(`${s.length - 1} okur kopyalandı. Excel'de bir hücreye yapıştır.`) } catch (e) { haber('Tarayıcı kopyalamaya izin vermedi.') } };

const liste = () => alan.replaceChildren(sekme === 'okurlar' ? okurlar() : kitaplar());
const ciz = () => { const B = say(v.talepler, 'Bekliyor'), kalan = document.activeElement?.id === 'ara', git = s => { sekme = s; ara = ''; acik = null; ciz(); $('kok').querySelector('[aria-current]').focus() };
  const m = h('main'); $('kok').replaceChildren(h('div', { class: 'ust' }, h('div', { class: 'bs' }, h('h1', {}, 'Yönetici paneli'), dg('Yenile', () => yenile(true), 'bag'), dg('Kütüphane', kutuphane, 'bag'), anahtar && dg('Çıkış', () => sor('Çıkış', 'Anahtar bu cihazdan silinir. Onay ekranı da yeniden anahtar ister.', 'Çık', () => { sakla(null); anahtar = v = null; basla() }), 'bag')),
    h('nav', { 'aria-label': 'Bölümler' }, [['ozet', 'Özet'], ['okurlar', 'Okurlar'], ['kitaplar', 'Kitaplar']].map(([k, y]) => h('button', { type: 'button', 'aria-current': sekme === k ? 'page' : null, onclick: () => git(k) }, y, k === 'ozet' && B > 0 && h('i', { 'aria-label': `${B} bekleyen` }, String(B)))))), m);
  if (sekme === 'ozet') return m.append(...ozet());
  alan = h('div'); m.append(h('div', { class: 'ara' }, h('input', { id: 'ara', type: 'search', autocomplete: 'off', 'aria-label': sekme === 'okurlar' ? 'Okur ara' : 'Kitap ara', placeholder: sekme === 'okurlar' ? 'E-posta adresiyle ara' : 'Kitap adıyla ara', oninput: e => { ara = e.target.value; liste() } }), sekme === 'okurlar' && dg('Listeyi kopyala', kopyala)), h('p', { class: 'bil', id: 'bil', role: 'status' }), alan); $('ara').value = ara; liste(); if (kalan) $('ara').focus() };
const yenile = async ses => { if (!v || mesgul) return; const r = await al({ islem: 'liste' }); if (!v || mesgul) return; if (!r.tamam) { if (ses) haber(HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.'); return } const f = JSON.stringify(r) !== JSON.stringify(v); v = r; if (f && !$('sor').open) { const y = scrollY; ciz(); scrollTo(0, y) } if (ses) haber(f ? 'Liste yenilendi.' : 'Liste güncel.') };
const giris = (m0 = '') => { const i = h('input', { id: 'anahtar', type: 'password', autocomplete: 'current-password' }), m = h('p', { class: 'ht', role: 'alert' }, m0), b = h('button', { type: 'submit' }, 'Anahtarla aç');
  $('kok').replaceChildren(h('form', { class: 'gr', onsubmit: async e => { e.preventDefault(); b.disabled = true; anahtar = i.value.trim(); const r = await al({ islem: 'liste' }); b.disabled = false; if (!r.tamam) { anahtar = null; m.textContent = HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.'; return } sakla(anahtar); v = r; ciz() } }, h('h1', {}, 'Yönetici paneli'), h('p', {}, 'Kütüphaneye yönetici e-postanla gir, sonra yukarıdaki Yönetici düğmesine bas.'), dg('Kütüphaneye gir', kutuphane, 'ana'), h('details', {}, h('summary', {}, 'Onay anahtarım var'), h('label', { for: 'anahtar' }, 'Onay anahtarı (postadaki 6 haneli kod değil)'), i, b), m)) };
const basla = async () => { try { anahtar = localStorage.getItem('gureba-yonetici') } catch (e) { } if (self.ORNEK_API) anahtar = 'ornek'; jeton = await programGirisi(); let r = null;
  if (anahtar) r = await al({ islem: 'liste' }); if (jeton && (!r || r.hata === 'anahtar')) { anahtar = null; r = await al({ islem: 'liste' }); if (r.hata === 'anahtar') r.hata = 'yetki' }
  if (!r) return giris(); if (r.tamam) { v = r; ciz() } else { anahtar = null; giris(HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.') } };
basla();
setInterval(() => document.hidden || yenile(), 30000);
}
