// Yönetici paneli. Girişi okurlarınkiyle aynıdır: adres + postaya gelen kod. Yalnız kütüphane sahibinin adresi girer.
// Eski onay postalarındaki #anahtar da kabul edilir. Kullandığı işlemler: programIste, giris (yonetici:1) ve
//   liste -> {tamam, talepler:[{id,fasikul,eposta,tarih,durum}], kisi:[{eposta}]}      karar {id | [id], durum} -> aynı liste
// Okurdan gelen her yazı düz metin olarak basılır.
{
const API = 'https://script.google.com/macros/s/AKfycbzU39Kglls99e0rAseXuAKg5ZC4tQJk0wE46nzkpY_GWtftCF-95_l69zZ2ui5_MWz6gQ/exec';
const KITAP = ['', 'Trigonometry', 'Logarithms', 'Quadratics', 'Calculus', 'Counting and Probability', 'Functions', 'Coordinate Geometry', 'Triangles', 'Polygons and Quadrilaterals', 'Circles', 'Solids', 'Vectors', 'Sequences and Series', 'Statistics', 'Polynomials', 'Complex Numbers', 'Numbers', 'Sets, Logic and Relations', 'Algebra', 'Matrices'];
KITAP[100] = 'One of Every Kind';
[['Beginner', 101, 3], ['Elementary', 104, 7], ['Intermediate', 111, 10], ['Upper Intermediate', 121, 10], ['Advanced', 131, 6]].forEach(([ad, n, k]) => { for (let i = 0; i < k; i++) KITAP[n + i] = `${ad} Book ${i + 1}`; });
['Matter', 'Atoms', 'The Periodic Table', 'Bonds', 'Reactions', 'Counting Atoms', 'Gases', 'Water and Solutions', 'Acids and Bases', 'Energy and Speed', 'Equilibrium', 'Electrons at Work', 'Metals', 'Carbon'].forEach((ad, i) => KITAP[201 + i] = ad); // Kimya seti
for (let i = 1; i <= 10; i++) KITAP[310 + i] = `500 Su Hayvanı ${i}`;
for (let i = 1; i <= 5; i++) KITAP[300 + i] = `500 Su Hayvanı ${2 * i - 1} ve ${2 * i}`; // eski beş cildin izni iki yeni cildi açar
KITAP[401] = 'IQ Book for Mesudalim';
KITAP[601] = 'Olympiad Mathematics';
KITAP[602] = 'Olympiad Informatics · Junior';
KITAP[603] = 'Olympiad Informatics · Senior';
KITAP[604] = 'Olympiad Mathematics · Junior';
KITAP[605] = 'Olympiad Mathematics · Senior';
KITAP[606] = 'Olympiad Physics';
KITAP[607] = 'Olympiad Chemistry';
KITAP[608] = 'Olympiad Biology';
KITAP[609] = 'Olympiad Science · Junior';
KITAP[701] = 'Pocket Formula Book';
['Scientific Method', 'Classification', 'Evolution', 'Diversity of Life', 'Molecules of Life', 'Cell Structure', 'Membranes and Transport', 'Enzymes', 'Cell Division', 'ATP and Energy', 'Glycolysis and Fermentation', 'Aerobic Respiration', 'Photosynthesis', 'Metabolic Pathways', 'Mendelian Genetics', 'Population Genetics', 'DNA to Protein', 'Gene Regulation and Mutations', 'Biotechnology', 'Circulation and Respiration', 'Digestion and Excretion', 'Nerves and Senses', 'Hormones and Reproduction', 'Muscles, Bones and Immunity', 'Bacteria', 'Viruses and Prions', 'Fungi and Protozoa', 'Antimicrobials', 'A Year of Discovery'].forEach((ad, i) => KITAP[501 + i] = ad); // Biyoloji seti: tek izin 29 kitabın hepsini açar
const biyo = n => +n >= 501 && +n <= 529, ayni = (a, b) => +a === +b || biyo(a) && biyo(b);
const $ = i => document.getElementById(i);
const h = (t, o, ...c) => { const e = document.createElement(t); for (const k in o || {}) { const v = o[k]; if (v == null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'class') e.className = v; else e.setAttribute(k, v === true ? '' : v) } e.append(...c.flat(9).filter(x => x != null && x !== false)); return e };
const dg = (y, f, c) => h('button', { type: 'button', class: c, onclick: f }, y);
const canli = async p => { const r = await fetch(API, { method: 'POST', body: JSON.stringify(p), credentials: 'omit', redirect: 'follow' }); if (!r.ok) throw Error(r.status); return r.json() };
const HATA = { eposta: 'Bu bir e-posta adresine benzemiyor.', kod: 'Kod uymadı ya da süresi geçti. Postandaki son kodu yaz.', kilit: 'Çok yanlış deneme oldu. Bir saat sonra dene ya da yeni kod iste.', cok: 'Bugün bu adrese 5 posta gitti. Yarın yeniden dene.', posta: 'Posta şu an gönderilemedi. Biraz sonra yeniden dene.', ag: 'Bağlantı kurulamadı. İnterneti kontrol edip yeniden dene.', anahtar: 'Anahtar doğru değil.' };
let anahtar = null, jeton = null, v = null, sekme = 'ozet', ara = '', acik = null, mesgul = false, alan, zh;
const al = async p => { try { return await (self.ORNEK_API || canli)({ ...p, ...(jeton ? { jeton } : anahtar ? { anahtar } : {}) }) } catch (e) { return { hata: 'ag' } } };
const haber = m => { $('hb').textContent = m; clearTimeout(zh); zh = setTimeout(() => $('hb').textContent = '', 4500) };
const sakla = (ad, k) => { try { k ? localStorage.setItem(ad, k) : localStorage.removeItem(ad) } catch (e) { } };
const ad = n => biyo(n) ? `Biyoloji seti, 29 kitap (${KITAP[+n]})` : KITAP[+n] || 'Fasikül ' + n;
const kucuk = s => String(s).trim().toLowerCase();
const tarih = t => { const d = new Date(t); return isNaN(d) ? '' : d.toLocaleString('tr-TR', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' }) };
const yeni = (a, b) => String(b.tarih).localeCompare(String(a.tarih));
const say = (l, d) => l.filter(o => o.durum === d).length;
const oku = () => { const m = new Map(); for (const k of v.kisi || []) m.set(kucuk(k.eposta), []); for (const o of v.talepler) { const k = kucuk(o.eposta); m.has(k) || m.set(k, []); m.get(k).push(o) } return [...m].map(([e, l]) => ({ e, l: l.sort(yeni) })).sort((a, b) => say(b.l, 'Bekliyor') - say(a.l, 'Bekliyor') || a.e.localeCompare(b.e)) };

const sor = (b, m, e, f) => { $('sb').textContent = b; $('sm').textContent = m; $('se').textContent = e; $('se').onclick = () => { $('sor').close(); f() }; $('sv').onclick = () => $('sor').close(); $('sor').showModal(); $('sv').focus() };
const karar = async (id, durum) => { if (mesgul) return; mesgul = true; const r = await al({ islem: 'karar', id, durum }); mesgul = false; if (!r.tamam) return haber(HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.'); v = r; ciz(); haber(durum !== 'Onaylandı' ? 'Kaydedildi.' : (Array.isArray(id) && id.length > 1 ? `${id.length} istek onaylandı. ` : 'Onaylandı. ') + (r.postasiz ? 'Bugünkü posta hakkı bitti, haber gitmedi. Kitap yine de açık.' : 'Okura haber gitti.')) };
const toplu = (l, kim) => sor(`${l.length} isteği onayla`, `${kim}: ${l.length > 6 ? l.slice(0, 6).map(o => ad(o.fasikul)).join(', ') + ' ve ötekiler' : l.map(o => ad(o.fasikul)).join(', ')}.`, 'Hepsini onayla', () => karar(l.map(o => o.id), 'Onaylandı'));
const kapat = o => o.durum === 'Onaylandı' ? sor('İzni kaldır', `${ad(o.fasikul)} kitabı ${o.eposta} adresinde kapanır.`, 'İzni kaldır', () => karar(o.id, 'Reddedildi')) : karar(o.id, 'Reddedildi');
// kim: satırda okur mu, kitap mı yazsın
const satir = (o, kim) => h('li', { class: 'st' }, h('img', { src: `kapak/${+o.fasikul}.jpg`, alt: '' }), h('div', {}, h('b', {}, kim === 'okur' ? o.eposta : ad(o.fasikul)), h('span', {}, kim === 'ikisi' ? o.eposta + ' · ' + tarih(o.tarih) : tarih(o.tarih)), kim !== 'ikisi' && h('span', { class: 'et ' + o.durum }, o.durum === 'Onaylandı' ? 'Açık' : o.durum)),
  h('div', { class: 'dy' }, o.durum !== 'Onaylandı' && dg('Onayla', () => karar(o.id, 'Onaylandı'), 'ana'), o.durum !== 'Reddedildi' && dg(o.durum === 'Onaylandı' ? 'İzni kaldır' : 'Reddet', () => kapat(o))));

const ozet = () => { const O = oku(), T = v.talepler, B = T.filter(o => o.durum === 'Bekliyor').sort(yeni), c = KITAP.map((_, n) => [n, T.filter(o => +o.fasikul === n).length]).filter(x => x[0] && x[1]).sort((a, b) => b[1] - a[1]).slice(0, 8), en = c[0] ? c[0][1] : 1;
  return [h('div', { class: 'sy' }, [[O.length, 'okur'], [B.length, 'bekleyen istek'], [say(T, 'Onaylandı'), 'açık izin'], [O.filter(k => !k.l.length).length, 'okur henüz kitap istemedi']].map(([n, y]) => h('div', {}, h('b', {}, String(n)), h('span', {}, y)))),
    h('div', { class: 'iki' }, h('section', {}, h('div', { class: 'bas' }, h('h2', {}, 'Bekleyen istekler'), B.length > 1 && dg(`${B.length} isteğin hepsini onayla`, () => toplu(B, `${new Set(B.map(o => kucuk(o.eposta))).size} okur`))), B.length ? h('ul', {}, B.map(o => satir(o, 'ikisi'))) : h('p', { class: 'bo' }, 'Bekleyen istek yok. Yeni istek gelince burada görünür.')),
      h('section', {}, h('div', { class: 'bas' }, h('h2', {}, 'En çok istenen kitaplar')), c.length ? c.map(([n, k]) => { const i = h('i'); i.style.width = 100 * k / en + '%'; return h('div', { class: 'cb' }, h('span', {}, KITAP[n]), h('div', {}, i), h('span', {}, String(k))) }) : h('p', { class: 'bo' }, 'Henüz istek yok.')))] };

// Kullanım: isimsiz sayım. konu "3.2" = 3. ünite 2. bölüm (adı kesfet.js'deki DERS listesinden), "3.0" = o ünitenin alıştırma ve testi.
let donem = 'ay';
const konuAd = (n, k) => { const [u, b] = k.split('.').map(Number), U = typeof DERS === 'undefined' ? null : (DERS[n] || [])[u - 1]; return b === 0 ? `Ünite ${u} alıştırma ve test` : U && U[1][b - 1] ? `${k} ${U[1][b - 1]}` : `Konu ${k}` };
const kullanim = () => { const bu = new Date().toISOString().slice(0, 7), S = (v.sayac || []).filter(o => donem === 'hep' || o.ay === bu);
  const top = (tur, konulu) => { const m = new Map(); for (const o of S) if (o.tur === tur) { const a = konulu ? o.kitap + '|' + o.konu : String(o.kitap); const e = m.get(a) || [0, 0]; m.set(a, [e[0] + o.adet, e[1] + (o.kisi || 0)]) } return [...m].sort((a, b) => b[1][0] - a[1][0]).slice(0, konulu ? 15 : 10) };
  const cubuk = (bas, l, yaz, bos) => h('section', {}, h('div', { class: 'bas' }, h('h2', {}, bas)), l.length ? l.map(([a, [k, y]]) => { const i = h('i'); i.style.width = 100 * k / l[0][1][0] + '%'; return h('div', { class: 'cb ks' }, h('span', {}, yaz(a)), h('div', {}, i), h('span', {}, `${y} kişi`, h('small', {}, `${k} kez`))) }) : h('p', { class: 'bo' }, bos));
  return [h('div', { class: 'don', role: 'group', 'aria-label': 'Dönem' }, [['ay', 'Bu ay'], ['hep', 'Bütün zamanlar']].map(([k, y]) => h('button', { type: 'button', 'aria-pressed': String(donem === k), onclick: () => { donem = k; ciz() } }, y))),
    h('p', { class: 'gir' }, h('b', {}, String(S.filter(o => o.tur === 'site').reduce((a, o) => a + (o.kisi || 0), 0))), ` kişi siteye girdi (${S.filter(o => o.tur === 'site').reduce((a, o) => a + o.adet, 0)} giriş)`),
    h('div', { class: 'ucl' }, cubuk('En çok bakılan kitaplar', top('bak'), ad, 'Henüz sayım yok.'), cubuk('En çok açılan kitaplar', top('ac'), ad, 'Henüz kitap açılmadı.'), cubuk('En çok açılan konular', top('konu', 1), a => { const [n, k] = a.split('|'); return [konuAd(n, k), h('small', {}, ad(n))] }, 'Henüz konu sayımı yok.')),
    h('p', { class: 'bo' }, 'Sayım isimsizdir, kimin açtığı yazılmaz. Her cihaz ayda bir kişi sayılır. Bir konu, okur orada en az 8 saniye kalınca sayılır.')] };

const acilir = (anah, bas, ic) => { const a = acik === anah; return h('li', {}, h('button', { type: 'button', class: 'sr' + (bas.k ? ' kt' : ''), 'aria-expanded': String(a), 'data-a': anah, onclick: () => { acik = a ? null : anah; liste(); alan.querySelector(`[data-a="${CSS.escape(anah)}"]`)?.focus() } }, bas.ic), a && h('div', { class: 'ic' }, ic())) };
const ozt = l => { const b = say(l, 'Bekliyor'), a = say(l, 'Onaylandı'), r = say(l, 'Reddedildi'); return h('small', {}, b ? h('b', {}, `${b} bekliyor`) : '', [b && (a || r) ? ', ' : '', a ? `${a} açık` : '', a && r ? ', ' : '', r ? `${r} reddedildi` : ''].join('') || (b ? '' : 'istek yok')) };
const okurlar = () => { const q = kucuk(ara), L = oku().filter(k => k.e.includes(q)); $('bil').textContent = `${L.length} okur`;
  return L.length ? h('ul', {}, L.map(k => acilir('o:' + k.e, { ic: [h('span', {}, k.e), ozt(k.l)] }, () => { const b = k.l.filter(o => o.durum === 'Bekliyor'); return k.l.length ? [b.length > 1 && h('div', { class: 'tp' }, dg(`Bekleyen ${b.length} isteği onayla`, () => toplu(b, k.e), 'ana')), h('ul', {}, k.l.map(o => satir(o, 'kitap')))] : h('p', { class: 'bo' }, 'Bu okur kod istedi, henüz kitap istemedi.') }))) : h('p', { class: 'bo' }, 'Bu adresle okur yok.') };
const kitaplar = () => { const q = kucuk(ara), N = KITAP.map((_, n) => n).filter(n => n && kucuk(KITAP[n]).includes(q)); $('bil').textContent = `${N.length} kitap`;
  return N.length ? h('ul', {}, N.map(n => { const l = v.talepler.filter(o => ayni(o.fasikul, n)).sort(yeni); return acilir('k:' + n, { k: 1, ic: [h('img', { src: `kapak/${n}.jpg`, alt: '' }), h('span', {}, n < 100 ? `${n}. ${KITAP[n]}` : KITAP[n]), ozt(l)] }, () => l.length ? h('ul', {}, l.map(o => satir(o, 'okur'))) : h('p', { class: 'bo' }, 'Bu kitabı henüz kimse istemedi.')) })) : h('p', { class: 'bo' }, 'Bu adla kitap yok.') };

// Excel'e yapıştırmak için sekmeyle ayrılmış tablo; = + - @ ile başlayan yazı formül sayılmasın diye önüne ' konur
const kopyala = async () => { const g = s => { s = String(s).replace(/[\t\r\n]+/g, ' '); return /^[=+\-@]/.test(s) ? "'" + s : s }, s = [['Okur', 'Açık kitaplar', 'Bekleyen istekler', 'Reddedilenler'], ...oku().map(k => [k.e, ...['Onaylandı', 'Bekliyor', 'Reddedildi'].map(d => k.l.filter(o => o.durum === d).map(o => ad(o.fasikul)).join('; '))])];
  try { await navigator.clipboard.writeText(s.map(r => r.map(g).join('\t')).join('\n')); haber(`${s.length - 1} okur kopyalandı. Excel'de bir hücreye yapıştır.`) } catch (e) { haber('Tarayıcı kopyalamaya izin vermedi.') } };

const liste = () => alan.replaceChildren(sekme === 'okurlar' ? okurlar() : kitaplar());
const BAS = document.title;
const ciz = () => { const B = say(v.talepler, 'Bekliyor'), kalan = document.activeElement?.id === 'ara', git = s => { sekme = s; ara = ''; acik = null; ciz(); $('kok').querySelector('[aria-current]').focus() };
  document.title = (B ? `(${B}) ` : '') + BAS;
  const m = h('main'); $('kok').replaceChildren(h('div', { class: 'ust' }, h('div', { class: 'bs' }, h('h1', {}, 'Yönetici paneli'), h('a', { href: '../', class: 'kt' }, 'Kitaplık'), dg('Yenile', () => yenile(true), 'bag'), dg('Çıkış', () => sor('Çıkış', 'Panel bu cihazda kapanır. Kitaplıkta senin adresin açık kalırsa panel oradan yine açılır.', 'Çık', () => { sakla('gureba-yonetici'); sakla('gureba-yonetici-jeton'); anahtar = jeton = v = null; sekme = 'ozet'; ara = ''; acik = null; document.title = BAS; giris() }), 'bag')),
    h('nav', { 'aria-label': 'Bölümler' }, [['ozet', 'Özet'], ['okurlar', 'Okurlar'], ['kitaplar', 'Kitaplar'], ['kullanim', 'Kullanım']].map(([k, y]) => h('button', { type: 'button', 'aria-current': sekme === k ? 'page' : null, onclick: () => git(k) }, y, k === 'ozet' && B > 0 && h('i', { 'aria-label': `${B} bekleyen` }, String(B)))))), m);
  if (sekme === 'ozet') return m.append(...ozet()); if (sekme === 'kullanim') return m.append(...kullanim());
  alan = h('div'); m.append(h('div', { class: 'ara' }, h('input', { id: 'ara', type: 'search', autocomplete: 'off', 'aria-label': sekme === 'okurlar' ? 'Okur ara' : 'Kitap ara', placeholder: sekme === 'okurlar' ? 'E-posta adresiyle ara' : 'Kitap adıyla ara', oninput: e => { ara = e.target.value; liste() } }), sekme === 'okurlar' && dg('Listeyi kopyala', kopyala)), h('p', { class: 'bil', id: 'bil', role: 'status' }), alan); $('ara').value = ara; liste(); if (kalan) $('ara').focus() };
const yenile = async ses => { if (!v || mesgul) return; const r = await al({ islem: 'liste' }); if (!v || mesgul) return; if (!r.tamam) { if (ses) haber(HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.'); return } const f = JSON.stringify(r) !== JSON.stringify(v); v = r; if (f && !$('sor').open) { const y = scrollY; ciz(); scrollTo(0, y) } if (ses) haber(f ? 'Liste yenilendi.' : 'Liste güncel.') };
const giris = (m0 = '') => {
  const e = h('input', { id: 'adres', type: 'email', autocomplete: 'email', inputmode: 'email', placeholder: 'ad@ornek.com' }), k = h('input', { id: 'kod', inputmode: 'numeric', autocomplete: 'one-time-code', maxlength: 14, placeholder: '000 000' }), m = h('p', { class: 'ht', role: 'alert' }, m0), b = h('button', { type: 'submit', class: 'ana' }, 'Giriş yap');
  const ters = r => { m.textContent = HATA[r.hata] || 'Bir şey ters gitti. Yeniden dene.' };
  const f = h('form', { onsubmit: async x => { x.preventDefault(); if (b.disabled) return; b.disabled = true; m.textContent = ''; const r = await al({ islem: 'giris', eposta: e.value.trim(), kod: k.value, yonetici: 1 }); b.disabled = false; if (!r.tamam) { ters(r); return } jeton = r.jeton; sakla('gureba-yonetici-jeton', jeton); const l = await al({ islem: 'liste' }); if (!l.tamam) return ters(l); yukle(l) } },
    h('label', { for: 'adres' }, 'E-posta (kütüphane sahibinin)'), e, h('label', { for: 'kod' }, 'Kod'), k, m, b,
    dg('Kodum yok ya da unuttum', async x => { m.textContent = ''; x.target.disabled = true; const r = await al({ islem: 'programIste', eposta: e.value.trim(), dil: 'tr' }); x.target.disabled = false; if (!r.tamam) return ters(r); haber('Kod postana gönderildi.'); k.focus() }, 'bag'));
  $('kok').replaceChildren(h('div', { class: 'gr' }, h('h1', {}, 'Yönetici paneli'), f, h('a', { href: '../', class: 'kt' }, 'Kitaplığa dön'))); e.focus() };
const yukle = l => { v = l; ciz() };
// Kitaplıkta sahibin adresiyle girilmişse panel yeniden sormaz: aynı sitenin cihazdaki giriş kaydını kullanır.
const kitaplikGirisi = () => new Promise(r => { try { const q = indexedDB.open('gureba-kutuphane', 1); q.onupgradeneeded = () => q.result.createObjectStore('kv'); q.onerror = q.onblocked = () => r(null); q.onsuccess = () => { const g = q.result.transaction('kv').objectStore('kv').get('kimlik'); g.onsuccess = () => { q.result.close(); r(g.result ? g.result.jeton : null) }; g.onerror = () => r(null) } } catch (x) { r(null) } });
(async () => {
  try { if (/^#[\w-]{24,}$/.test(location.hash)) { sakla('gureba-yonetici', location.hash.slice(1)); history.replaceState(null, '', location.pathname) } jeton = localStorage.getItem('gureba-yonetici-jeton'); anahtar = localStorage.getItem('gureba-yonetici') } catch (e) { }
  if (self.ORNEK_API) jeton = 'ornek'; if (!jeton) { const j = await kitaplikGirisi(); if (j) { jeton = j; const r = await al({ islem: 'liste' }); if (r.tamam) return yukle(r); jeton = null } }
  if (!jeton && !anahtar) return giris();
  let r = await al({ islem: 'liste' }); if (r.hata === 'anahtar' && jeton && anahtar) { jeton = null; r = await al({ islem: 'liste' }) }
  if (r.tamam) { v = r; ciz() } else if (r.hata === 'anahtar') { anahtar = jeton = null; giris('Bu cihazın izni kapanmış. Yeniden kod iste.') } else { giris(HATA.ag) } })();
setInterval(() => document.hidden || yenile(), 30000);
self.panelYenile = () => yenile();
}
