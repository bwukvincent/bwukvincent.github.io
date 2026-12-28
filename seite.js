// Bewegung auf der Seite: Einblenden, Zahlen, Scroll-Film. Ohne JavaScript bleibt alles lesbar.
{
const EN = document.documentElement.lang === 'en', tx = (de, en) => EN ? en : de; // Beide Sprachen nutzen dieselben Skripte
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const film = document.querySelector('.film'), buehne = film.querySelector('.buehne');

// Zeilen des nachgebauten Altsystems, doppelt, damit die Schleife nahtlos ist
const MELDUNG = [tx('Preis weicht ab', 'Price mismatch'), tx('Lieferadresse unvollständig', 'Delivery address incomplete'), tx('Artikelnummer unbekannt', 'Item number unknown'), tx('Menge nicht lieferbar', 'Quantity not available')];
const ziele = [24, 18, 14, 8].flatMap((n, k) => Array(n).fill(k)), misch = i => ziele[i * 27 % 64];
const zeilen = ziele.map((_, i) => `<div class="alt-zeile"><span>A-${20417 + i * 7}</span><span>${1 + i * 5 % 9}</span><span>${MELDUNG[misch(i)]}</span><span>${tx('offen', 'open')}</span></div>`).join('');
document.getElementById('alt-zeilen').innerHTML = zeilen + zeilen;

film.querySelector('.pops').innerHTML = tx([['Auftrag', 'Nummer', 'Datum', 'Herkunft'], ['Positionen', 'Artikel', 'Menge', 'Einheit'], ['Kunde', 'Name', 'Gruppe', 'Vertrag'], ['Konditionen', 'Preisliste', 'Rabatt', 'Gültig ab'], ['Versand', 'Adresse', 'Lager', 'Termin']], [['Order', 'Number', 'Date', 'Origin'], ['Items', 'Item', 'Quantity', 'Unit'], ['Customer', 'Name', 'Group', 'Contract'], ['Terms', 'Price list', 'Discount', 'Valid from'], ['Shipping', 'Address', 'Warehouse', 'Date']])
  .map(([titel, ...felder], k) => `<div class="pop" style="--k:${k}"><div class="alt-kopf"><span>${titel}</span><i></i><i></i></div>${felder.map(f => `<p><span>${f}</span><i></i></p>`).join('')}</div>`).join('');

// 64 Striche, einer je Fehler. Jeder kennt seinen Platz im Durcheinander und in der Reihe seiner Ursache
const platz = [0, 0, 0, 0];
film.querySelector('.striche').innerHTML = ziele.map((_, i) => {
  const k = misch(i), j = platz[k]++;
  return `<i class="${k ? '' : 'a'}" style="--x:${i % 4 * 26}%;--y:${3 + (i >> 2) * 6}%;--zx:${j * 4.2}%;--zy:${k * 25 + 19.5}%;--k:${k};--j:${j}"></i>`;
}).join('');

// Scrollweg in Bildschirmhöhen (%): Die Fenster kommen schon nach 40, jeder weitere Schritt bekommt 90. Summe + 100 = Höhe von .film in style.css
const AB = [40, 130, 220], WEG = 310;
const stelle = () => {
  const r = film.getBoundingClientRect(), weg = r.height - innerHeight;
  const step = AB.filter(a => -r.top / weg * WEG >= a).length;
  if (buehne.dataset.step !== String(step)) buehne.dataset.step = step;
};
addEventListener('scroll', stelle, { passive: true }); addEventListener('resize', stelle); stelle();
new IntersectionObserver(([e]) => film.classList.toggle('sicht', e.isIntersecting)).observe(film);

const sobald = (el, tu, anteil) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); tu(); } }, { threshold: anteil }).observe(el);
// Leerer Rand über und unter dem Film, damit der Abstand zu den Nachbarn überall gleich ist
{
  const buehne = document.querySelector('.buehne'), innen = buehne.querySelector('.in');
  const messen = () => buehne.parentNode.style.setProperty('--luft', Math.max(0, (buehne.clientHeight - innen.offsetHeight) / 2) + 'px');
  messen(); new ResizeObserver(messen).observe(innen); addEventListener('resize', messen);
}
sobald(document.getElementById('zeit'), () => document.getElementById('zeit').classList.add('da'), .3);

// Die kleinen Zeichnungen spielen ab, sobald sie zu sehen sind. Ein Klick oder Tipp spielt sie noch einmal ab.
for (const id of ['wandel', 'merk', 'anhaenger', 'pinnwand']) {
  const bild = document.getElementById(id);
  sobald(bild, () => bild.classList.add('an'), .9);
  bild.addEventListener('click', () => { bild.classList.remove('an'); bild.getBoundingClientRect(); bild.classList.add('an'); });
}

// Sprachschalter: Der Knopf gleitet hinüber, dann öffnet sich die andere Fassung
{
  const schalter = document.querySelector('.sprache'), ziel = schalter.querySelector('a:not([aria-current])');
  if (location.protocol === 'file:') ziel.href += 'index.html'; // Vom Rechner geöffnet gibt es keine Startdatei je Ordner
  ziel.addEventListener('click', e => {
    if (ruhig || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault(); schalter.classList.add('gleitet'); setTimeout(() => { location.href = ziel.href; }, 220);
  });
  addEventListener('pageshow', () => schalter.classList.remove('gleitet'));
}

// ---------- Schnur: ordnet verstreute Striche in eine Reihe ----------
const TOENE = 22, SCHNUR = document.querySelector('#schnur canvas');
const farbe = n => { const d = document.createElement('i'); d.style.color = `var(${n})`; document.body.append(d); const c = getComputedStyle(d).color; d.remove(); return c; };
const schnur = {
  c: SCHNUR, g: SCHNUR.getContext('2d'), a: null, zug: null, auto: null, an: false, geordnet: false, teile: [],
  miss() {
    const r = this.c.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1);
    this.w = r.width; this.h = r.height; this.d = d; this.m = r.height / 2; this.c.width = this.w * d; this.c.height = this.h * d;
    this.blau = farbe('--blue'); this.tinte = farbe('--ink'); this.grau = farbe('--soft');
    const n = this.w < 600 ? 32 : 64; this.lang = this.w / n * .74;
    if (this.teile.length !== n) this.teile = Array.from({ length: n }, () => ({ u: Math.random(), v: Math.random(), r: (Math.random() - .5) * 2.6, vx: 0, vy: 0, vr: 0, p: this.geordnet ? 1 : 0 }));
    this.teile.forEach((t, k) => { t.zx = (k + .5) * this.w / n; if (this.geordnet) { t.x = t.zx; t.y = 0; t.r = 0; } else { t.x = 10 + t.u * (this.w - 20); t.y = (t.v - .5) * (this.h - 14); } });
  },
  y(x) { // Auslenkung der Schnur an der Stelle x (0 bis 1)
    if (this.zug) { const { p, h } = this.zug; return x < p ? h * x / p : h * (1 - x) / (1 - p); }
    if (!this.a) return 0;
    let y = 0; for (let n = 1; n <= TOENE; n++) y += this.a[n] * Math.sin(n * Math.PI * x) * Math.cos(n * 34 * this.t) * Math.exp(-(1.5 + n * .32) * this.t);
    return y;
  },
  male() {
    const { g, w, m } = this; if (!w) return;
    g.setTransform(this.d, 0, 0, this.d, 0, 0); g.clearRect(0, 0, w, this.h);
    g.beginPath(); for (let k = 0; k <= 160; k++) { const x = k / 160; g.lineTo(3 + x * (w - 6), m + this.y(x)); }
    g.strokeStyle = this.tinte; g.lineWidth = 1.5; g.stroke(); g.fillStyle = this.tinte; g.fillRect(0, m - 9, 5, 18); g.fillRect(w - 5, m - 9, 5, 18);
    for (const t of this.teile) {
      g.save(); g.translate(t.x, m + t.y + (t.p === 1 ? this.y(t.x / w) : 0)); g.rotate(t.r);
      g.globalAlpha = 1 - t.p; g.fillStyle = this.grau; g.fillRect(-this.lang / 2, -3, this.lang, 6); g.globalAlpha = t.p; g.fillStyle = this.blau; g.fillRect(-this.lang / 2, -3, this.lang, 6); g.restore();
    }
  },
  los() {
    const { p, h } = this.zug, st = Math.min(1, Math.abs(h) / 60); this.zug = null; this.t = 0; this.a = [0];
    for (let n = 1; n <= TOENE; n++) this.a[n] = 2 * h * Math.sin(n * Math.PI * p) / (n * n * Math.PI * Math.PI * p * (1 - p));
    // Die Welle läuft von der gezupften Stelle nach außen und wirft die Striche hoch
    for (const t of this.teile) { t.warte = Math.abs(t.x / this.w - p) * .35; t.flug = .28; t.wurf = [(Math.random() - .5) * 420 * st, (Math.random() - .5) * 900 * st, (Math.random() - .5) * 16 * st]; if (t.p === 1) t.y += this.y(t.x / this.w); t.p = Math.min(t.p, .999); }
    this.geordnet = true; this.lauf();
  },
  lauf() {
    if (this.an) return; this.an = true; let alt = performance.now();
    const tick = z => {
      const dt = Math.min(.025, Math.max(0, (z - alt) / 1000)); alt = z;
      if (this.auto) { const q = this.auto, u = Math.min(1, (q.z += dt) / .7); this.zug = { p: q.p, h: q.h * (1 - (1 - u) ** 3) }; if (u === 1) { this.auto = null; this.los(); } }
      if (this.a && (this.t += dt) > 3) this.a = null;
      let offen = false;
      if (this.geordnet) for (const t of this.teile) {
        if (t.p === 1) continue; offen = true;
        if ((t.warte -= dt) > 0) continue;
        if (t.wurf) { [t.vx, t.vy, t.vr] = t.wurf; t.wurf = null; }
        if ((t.flug -= dt) > 0) { const b = Math.exp(-5 * dt); t.vx *= b; t.vy *= b; t.vr *= b; }
        else { t.vx += (70 * (t.zx - t.x) - 15 * t.vx) * dt; t.vy += (70 * -t.y - 15 * t.vy) * dt; t.vr += (70 * -t.r - 15 * t.vr) * dt; t.p = Math.min(.999, t.p + dt * 1.6); }
        t.x += t.vx * dt; t.y += t.vy * dt; t.r += t.vr * dt;
        const rand = this.h / 2 - 5; if (Math.abs(t.y) > rand) { t.y = Math.sign(t.y) * rand; t.vy *= -.4; }
        if (t.flug < 0 && t.p > .99 && Math.hypot(t.zx - t.x, t.y) < .4 && Math.abs(t.r) < .02) { t.x = t.zx; t.y = 0; t.r = 0; t.p = 1; }
      }
      this.male();
      if (this.auto || this.a || offen) requestAnimationFrame(tick); else this.an = false;
    };
    requestAnimationFrame(tick);
  },
  zupf(p = .5, h = this.h * .36) { if (this.zug || !this.w) return; if (ruhig) { this.geordnet = true; for (const t of this.teile) t.p = 1; this.miss(); this.male(); return; } this.a = null; this.auto = { p, h, z: 0 }; this.lauf(); },
};
{
  const neu = () => { schnur.miss(); schnur.male(); };
  new ResizeObserver(neu).observe(SCHNUR); matchMedia('(prefers-color-scheme:dark)').addEventListener('change', neu);
  const ort = e => { const r = SCHNUR.getBoundingClientRect(), g = schnur.m - 6; return { p: Math.max(.04, Math.min(.96, (e.clientX - r.left) / r.width)), h: Math.max(-g, Math.min(g, e.clientY - r.top - schnur.m)) }; };
  let haelt = false;
  SCHNUR.addEventListener('pointerdown', e => { if (ruhig || schnur.auto || e.pointerType !== 'mouse') return; haelt = true; SCHNUR.setPointerCapture(e.pointerId); schnur.a = null; schnur.zug = ort(e); schnur.male(); });
  SCHNUR.addEventListener('pointermove', e => { if (haelt) { schnur.zug = ort(e); if (!schnur.an) schnur.male(); } });
  const ende = () => { if (!haelt) return; haelt = false; if (Math.abs(schnur.zug.h) < 6) { const p = schnur.zug.p; schnur.zug = null; schnur.zupf(p); } else schnur.los(); };
  SCHNUR.addEventListener('pointerup', ende); SCHNUR.addEventListener('pointercancel', ende);
  // Finger: antippen zupft, Wischen scrollt weiter
  SCHNUR.addEventListener('click', e => { if (e.pointerType !== 'mouse' && !schnur.auto) schnur.zupf(ort(e).p); });
  setTimeout(() => { if (!schnur.geordnet) schnur.zupf(.38); }, ruhig ? 0 : 1500);
}

// ---------- Das alte System liegt über der Demo und lässt sich wegwischen ----------
{
  const box = document.getElementById('fenster'), c = box.querySelector('canvas'), g = c.getContext('2d'), schild = document.getElementById('wisch');
  const NX = 24, NY = 14; let zellen = new Set(), w = 0, h = 0, letzter = null, weg = ruhig, uhr;
  const finger = matchMedia('(hover:none)').matches, hand = document.getElementById('hand');
  function male() {
    const d = Math.min(2, devicePixelRatio || 1); w = box.clientWidth; h = box.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; zellen.clear();
    // Angelehnt an Bürosoftware um 2000: Befehlsfeld, bunte Knöpfe, Gittertabelle mit Ampeln. Alles selbst gezeichnet.
    const eng = w < 600, L = eng ? 0 : 172, R = w - 5, GRAU = '#ccd5db', DUNKEL = '#4b6670', INK = '#1b1f22', BLATT = '#f6f7f4', LINIE = '#aebbc4';
    const f = (x, y, b, h, farbe) => { g.fillStyle = farbe; g.fillRect(x, y, b, h); };
    const t = (s, x, y, farbe = INK, art = '14px') => { g.fillStyle = farbe; g.font = art + ' Tahoma,Verdana,sans-serif'; g.fillText(s, x, y); return g.measureText(s).width; };
    const kreis = (x, y, r, farbe, rand) => { g.beginPath(); g.arc(x, y, r, 0, 7); g.fillStyle = farbe; g.fill(); if (rand) { g.strokeStyle = rand; g.lineWidth = 1; g.stroke(); } };
    const strich = (farbe, dick, ...p) => { g.strokeStyle = farbe; g.lineWidth = dick; g.beginPath(); p.forEach(([x, y], i) => i ? g.lineTo(x, y) : g.moveTo(x, y)); g.stroke(); };
    // Kasten mit harter Kante: hebt sich heraus oder ist eingelassen
    const kasten = (x, y, b, h, hoch = true, farbe = GRAU) => { f(x, y, b, h, hoch ? '#f7f9fa' : '#75828a'); f(x + 1, y + 1, b - 1, h - 1, hoch ? '#75828a' : '#f7f9fa'); f(x + 1, y + 1, b - 2, h - 2, farbe); };
    const quer = (y, h, oben, unten) => { const v = g.createLinearGradient(0, y, 0, y + h); v.addColorStop(0, oben); v.addColorStop(1, unten); f(4, y, w - 8, h, v); };
    f(0, 0, w, h, '#5d6367'); f(0, 0, w - 2, h - 2, '#f2f4f5'); f(2, 2, w - 4, h - 4, GRAU);
    const v = g.createLinearGradient(0, 0, w, 0); v.addColorStop(0, DUNKEL); v.addColorStop(1, '#8ea3ab'); f(4, 4, w - 8, 27, v); t(tx('Auftragsverwaltung 4.2', 'Order Management 4.2'), 12, 22, '#fff', 'bold 14px');
    for (let k = 0; k < 3; k++) kasten(w - 26 - k * 21, 9, 18, 17);
    t(tx('Datei   Bearbeiten   Ansicht   Fenster   ?', 'File   Edit   View   Window   ?'), 12, 49);
    // Befehlsfeld und Knopfleiste
    quer(57, 34, '#dfe6ea', '#b9c5cd'); f(4, 90, w - 8, 1, '#8b99a2');
    kreis(21, 74, 9, '#3f9a4a', '#256b2e'); strich('#fff', 2.2, [16.5, 74], [20, 78], [26, 70]);
    const cb = eng ? 74 : 150; kasten(37, 63, cb, 22, false, '#fff'); t('AV42', 43, 79); kasten(37 + cb - 18, 64, 17, 20); g.fillStyle = INK; g.beginPath(); g.moveTo(37 + cb - 14, 72); g.lineTo(37 + cb - 5, 72); g.lineTo(37 + cb - 9.5, 77); g.fill();
    let x = 37 + cb + 12; const luecke = () => { f(x, 63, 1, 22, '#8b99a2'); f(x + 1, 63, 1, 22, '#fff'); x += 11; };
    luecke(); f(x, 66, 17, 16, '#3d62a8'); f(x + 4, 66, 9, 6, '#e8edf5'); f(x + 3, 75, 11, 7, '#c9d3e6'); x += 28; if (!eng) luecke();
    for (const [farbe, rand, art] of [['#4aa455', '#256b2e', 0], ['#f0b62f', '#a07409', 1], ['#d4483b', '#8c241b', 2]]) {
      kreis(x + 9, 74, 9.5, farbe, rand);
      if (art === 0) strich('#fff', 2.2, [x + 14, 74], [x + 5, 74], [x + 9, 70], [x + 5, 74], [x + 9, 78]); else if (art === 1) strich('#fff', 2.2, [x + 9, 79], [x + 9, 70], [x + 5, 74], [x + 9, 70], [x + 13, 74]); else { strich('#fff', 2.2, [x + 5.5, 70.5], [x + 12.5, 77.5]); strich('#fff', 2.2, [x + 12.5, 70.5], [x + 5.5, 77.5]); }
      x += eng ? 24 : 27;
    }
    if (w > 340) { luecke(); f(x + 3, 65, 12, 6, '#fff'); f(x, 70, 18, 9, '#7a868d'); f(x + 3, 76, 12, 6, '#fff'); x += 28; kreis(x + 7, 72, 6, '#e8f1f7', '#46555e'); strich('#46555e', 2.6, [x + 11.5, 76.5], [x + 17, 82]); x += 30; }
    if (!eng) { luecke(); for (let k = 0; k < 4; k++) { f(x, 66, 13, 16, '#fff'); g.strokeStyle = '#75828a'; g.lineWidth = 1; g.strokeRect(x + .5, 66.5, 13, 16); g.fillStyle = '#3d62a8'; g.beginPath(); if (k < 2) { g.moveTo(x + 7, 70); g.lineTo(x + 11, 75); g.lineTo(x + 3, 75); } else { g.moveTo(x + 7, 78); g.lineTo(x + 11, 73); g.lineTo(x + 3, 73); } g.fill(); if (k % 3 === 0) f(x + 3, k ? 79 : 68, 8, 1.5, '#3d62a8'); x += 23; } }
    // Titelzeile und Funktionen
    quer(91, 32, '#e9eef1', '#d3dce1'); t(tx('Fehlerliste anzeigen', 'Display error list'), 12, 113, '#23343c', 'bold 18px');
    x = 8; for (const s of tx(['Anzeigen', 'Ändern', 'Protokoll', 'Sortieren', 'Filtern', 'Summe'], ['Display', 'Change', 'Log', 'Sort', 'Filter', 'Total']).slice(0, eng ? 3 : 6)) { g.font = '14px Tahoma,Verdana,sans-serif'; const b = g.measureText(s).width + 20; kasten(x, 126, b, 24); t(s, x + 10, 143); x += b + 5; }
    const o = 155, u = h - 32;
    if (L) { kasten(4, o, L - 4, u - o, false, BLATT); tx(['Fehlerliste', 'Auftrag', 'Positionen', 'Kunde', 'Konditionen', 'Versand'], ['Error list', 'Order', 'Items', 'Customer', 'Terms', 'Shipping']).forEach((s, k) => { const y = o + 7 + k * 26; if (!k) f(28, y - 2, L - 32, 22, '#ffd27a'); f(11, y + 3, 14, 11, '#e8b84a'); f(11, y + 1, 7, 3, '#c99a2e'); t(s, 33, y + 14); }); }
    const l = L ? L + 3 : 4; kasten(l, o, R - l + 1, u - o, false, BLATT);
    const s = (eng ? [20, 88, 124, R - l - 76] : [24, 118, 168, R - l - 100]).map(x => x + l + 2), ende = R - 18;
    const passt = (n, breit) => { while (g.measureText(n).width > breit) n = n.slice(0, -1); return n; };
    g.save(); g.beginPath(); g.rect(l + 2, o + 2, ende - l - 2, u - o - 3); g.clip();
    for (let y = o + 27, k = 0; y < u; y += 25, k++) {
      const an = k === 2, a = l + 2; f(a, y, ende - a, 24, an ? '#ffd27a' : k % 2 ? '#e9eff2' : BLATT); f(s[0], y, s[1] - s[0], 24, an ? '#ffc04f' : '#c3d7e6'); kasten(a, y, s[0] - a, 25);
      [`A-${20417 + k * 7}`, 1 + k * 5 % 9, MELDUNG[misch(k % 64)]].forEach((n, i) => { g.font = '14px Tahoma,Verdana,sans-serif'; t(passt(String(n), s[i + 1] - s[i] - 8), s[i] + 6, y + 17); });
      f(a, y + 24, ende - a, 1, LINIE);
      const m = s[3] + (eng ? 11 : 14); f(m - 7, y + 5, 42, 14, '#5b666c'); kreis(m, y + 12, 4.6, '#e23b2e'); kreis(m + 14, y + 12, 4.6, '#8a8f78'); kreis(m + 28, y + 12, 4.6, '#7b8f7e');
    }
    kasten(l + 2, o + 2, s[0] - l - 2, 25); s.forEach((x, i) => { f(x - 1, o + 2, 1, u - o, LINIE); kasten(x, o + 2, (s[i + 1] ?? ende) - x, 25, true, '#b7c6d1'); t(tx(['Auftrag', 'Pos', 'Meldung', 'Status'], ['Order', 'Item', 'Message', 'Status'])[i], x + 6, o + 19, INK, 'bold 14px'); });
    g.restore();
    // Bildlaufleiste und Statuszeile
    f(ende, o + 1, 17, u - o - 2, '#dde0e1'); kasten(ende, o + 1, 17, 17); kasten(ende, u - 18, 17, 17); kasten(ende, o + 24, 17, 54);
    g.fillStyle = INK; for (const [y, r] of [[o + 7, 1], [u - 8, -1]]) { g.beginPath(); g.moveTo(ende + 8.5, y); g.lineTo(ende + 13, y + 5 * r); g.lineTo(ende + 4, y + 5 * r); g.fill(); }
    const rest = eng ? 0 : 156; kasten(4, h - 28, w - 9 - rest, 23, false); kreis(17, h - 16.5, 6.5, '#3f9a4a'); strich('#fff', 1.8, [13.5, h - 16.5], [16, h - 14], [20.5, h - 19]); t(tx('64 Fehler gefunden', '64 errors found'), 30, h - 12);
    if (!eng) { kasten(w - 158, h - 28, 96, 23, false); t('AV1 (1) 100', w - 151, h - 12); kasten(w - 59, h - 28, 54, 23, false); t('INS', w - 51, h - 12); }
  }
  const fertig = () => { if (weg) return; weg = true; clearTimeout(uhr); box.classList.remove('bedeckt'); schild.hidden = true; };
  const warte = () => { clearTimeout(uhr); uhr = setTimeout(fertig, 7000); }; // Wer nur liest, bekommt die Demo von selbst frei
  function wisch(x, y) {
    if (weg) return; const r = Math.max(52, w * .062), von = letzter || { x, y }, n = Math.max(1, Math.ceil(Math.hypot(x - von.x, y - von.y) / (r * .25)));
    g.globalCompositeOperation = 'destination-out'; g.fillStyle = '#000';
    for (let k = 1; k <= n; k++) {
      const X = von.x + (x - von.x) * k / n, Y = von.y + (y - von.y) * k / n; g.beginPath(); g.arc(X, Y, r, 0, 7); g.fill();
      for (let i = 0; i < NX; i++) for (let j = 0; j < NY; j++) if (Math.hypot((i + .5) * w / NX - X, (j + .5) * h / NY - Y) < r) zellen.add(i * NY + j);
    }
    letzter = { x, y }; if (zellen.size > NX * NY * (finger ? .22 : .55)) fertig();
  }
  if (!weg) {
    box.classList.add('bedeckt'); schild.hidden = false; male();
    new ResizeObserver(() => { if (!weg && (box.clientWidth !== w || box.clientHeight !== h)) male(); }).observe(box);
    let zeigt = 0, beruehrt = false, startX = 0;
    // Maus: darüberfahren genügt. Finger: quer wischen, hoch und runter scrollt weiter
    c.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse') { startX = e.clientX; letzter = null; } });
    c.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' && !beruehrt) { if (Math.abs(e.clientX - startX) < 12) return; beruehrt = true; letzter = null; }
      const r = c.getBoundingClientRect(); warte(); wisch(e.clientX - r.left, e.clientY - r.top);
    });
    for (const n of ['pointerleave', 'pointerup', 'pointercancel']) c.addEventListener(n, () => { letzter = null; });
    c.addEventListener('click', e => { if (e.pointerType !== 'mouse') fertig(); });
    schild.querySelector('button').addEventListener('click', fertig); document.getElementById('spiel').addEventListener('focusin', fertig);
    // Auf dem Handy macht ein Finger das Wischen vor. Wer dreimal nur zuschaut, bekommt die Demo von selbst frei
    if (finger) sobald(box, () => {
      const vor = n => {
        if (weg || beruehrt) return; if (n === 3) return fertig();
        const y = Math.min(h * .3, 190) + n * 95; let t0; letzter = null;
        const tick = t => {
          if (weg || beruehrt) { hand.style.opacity = 0; return; }
          t0 ??= t; const z = t - t0, u = Math.max(0, Math.min(1, (z - 350) / 900)), x = w * (.2 + .6 * (1 - Math.cos(u * Math.PI)) / 2);
          hand.style.opacity = Math.min(1, z / 250, Math.max(0, (1650 - z) / 250)); hand.style.transform = `translate(${x}px,${y}px) scale(${z < 350 ? 1.15 - .15 * z / 350 : 1})`;
          if (u > 0 && u < 1) wisch(x, y);
          if (z < 1650) zeigt = requestAnimationFrame(tick); else { hand.style.opacity = 0; letzter = null; setTimeout(vor, 2200, n + 1); }
        };
        zeigt = requestAnimationFrame(tick);
      };
      setTimeout(vor, 500, 0);
    }, .25);
  }
}
}
