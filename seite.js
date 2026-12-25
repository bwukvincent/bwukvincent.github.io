// Bewegung auf der Seite: Einblenden, Zahlen, Scroll-Film. Ohne JavaScript bleibt alles lesbar.
{
const ruhig = matchMedia('(prefers-reduced-motion:reduce)').matches;
const film = document.querySelector('.film'), buehne = film.querySelector('.buehne');

// Zeilen des nachgebauten Altsystems, doppelt, damit die Schleife nahtlos ist
const MELDUNG = ['Preis weicht ab', 'Lieferadresse unvollständig', 'Artikelnummer unbekannt', 'Menge nicht lieferbar'];
const ziele = [24, 18, 14, 8].flatMap((n, k) => Array(n).fill(k)), misch = i => ziele[i * 27 % 64];
const zeilen = ziele.map((_, i) => `<div class="alt-zeile"><span>A-${20417 + i * 7}</span><span>${1 + i * 5 % 9}</span><span>${MELDUNG[misch(i)]}</span><span>offen</span></div>`).join('');
document.getElementById('alt-zeilen').innerHTML = zeilen + zeilen;

film.querySelector('.pops').innerHTML = [['Auftrag', 'Nummer', 'Datum', 'Herkunft'], ['Positionen', 'Artikel', 'Menge', 'Einheit'], ['Kunde', 'Name', 'Gruppe', 'Vertrag'], ['Konditionen', 'Preisliste', 'Rabatt', 'Gültig ab'], ['Versand', 'Adresse', 'Lager', 'Termin']]
  .map(([titel, ...felder], k) => `<div class="pop" style="--k:${k}"><div class="alt-kopf"><span>${titel}</span><i></i><i></i></div>${felder.map(f => `<p><span>${f}</span><i></i></p>`).join('')}</div>`).join('');

// 64 Striche, einer je Fehler. Jeder kennt seinen Platz im Durcheinander und in der Reihe seiner Ursache
const platz = [0, 0, 0, 0];
film.querySelector('.striche').innerHTML = ziele.map((_, i) => {
  const k = misch(i), j = platz[k]++;
  return `<i class="${k ? '' : 'a'}" style="--x:${i % 4 * 26}%;--y:${3 + (i >> 2) * 6}%;--zx:${j * 4.2}%;--zy:${k * 25 + 16.5}%;--k:${k};--j:${j}"></i>`;
}).join('');

const stelle = () => {
  const r = film.getBoundingClientRect(), weg = r.height - innerHeight;
  const step = Math.max(0, Math.min(3, Math.floor(-r.top / weg * 4)));
  if (buehne.dataset.step !== String(step)) buehne.dataset.step = step;
};
addEventListener('scroll', stelle, { passive: true }); addEventListener('resize', stelle); stelle();
new IntersectionObserver(([e]) => film.classList.toggle('sicht', e.isIntersecting)).observe(film);

const sobald = (el, tu, anteil) => new IntersectionObserver((es, o) => { if (es.some(e => e.isIntersecting)) { o.disconnect(); tu(); } }, { threshold: anteil }).observe(el);
sobald(document.getElementById('zeit'), () => document.getElementById('zeit').classList.add('da'), .3);

// Die kleinen Zeichnungen spielen ab, sobald sie zu sehen sind. Ein Klick oder Tipp spielt sie noch einmal ab.
for (const id of ['wandel', 'merk', 'anhaenger']) {
  const bild = document.getElementById(id);
  sobald(bild, () => bild.classList.add('an'), .9);
  bild.addEventListener('click', () => { bild.classList.remove('an'); bild.getBoundingClientRect(); bild.classList.add('an'); });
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
  const NX = 24, NY = 14; let zellen = new Set(), w = 0, h = 0, letzter = null, weg = ruhig, selbst = false, uhr;
  function male() {
    const d = Math.min(2, devicePixelRatio || 1); w = box.clientWidth; h = box.clientHeight; c.width = w * d; c.height = h * d; g.setTransform(d, 0, 0, d, 0, 0); g.globalCompositeOperation = 'source-over'; zellen.clear();
    const t = (s, x, y, f = '#1b1f22', b = '') => { g.fillStyle = f; g.font = b + '14px Tahoma,Verdana,sans-serif'; g.fillText(s, x, y); }, eng = w < 600, L = eng ? 0 : 170;
    g.fillStyle = '#c9cdcf'; g.fillRect(0, 0, w, h);
    const v = g.createLinearGradient(0, 0, w, 0); v.addColorStop(0, '#4b6670'); v.addColorStop(1, '#8ea3ab'); g.fillStyle = v; g.fillRect(0, 0, w, 30); t('Auftragsverwaltung 4.2', 10, 20, '#fff', 'bold ');
    for (let k = 0; k < 3; k++) { g.fillStyle = '#c9cdcf'; g.fillRect(w - 24 - k * 21, 7, 16, 15); }
    t('Datei   Bearbeiten   Ansicht   Fenster   ?', 10, 48);
    if (L) { g.fillStyle = '#4b6670'; g.fillRect(0, 62, L, 26); ['Fehlerliste', 'Auftrag', 'Positionen', 'Kunde', 'Konditionen', 'Versand'].forEach((s, k) => t(s, 12, 80 + k * 28, k ? '#1b1f22' : '#fff')); }
    g.fillStyle = '#fbfbfa'; g.fillRect(L, 60, w - L, h - 88); g.fillStyle = '#dadfe1'; g.fillRect(L, 60, w - L, 26);
    const s = eng ? [10, 90, 120, w - 50] : [12, 120, 180, w - L - 90].map(x => x + L);
    ['Auftrag', 'Pos', 'Meldung', 'Status'].forEach((n, k) => t(n, s[k], 78, '#1b1f22', 'bold '));
    for (let y = 106, k = 0; y < h - 34; y += 26, k++) { [`A-${20417 + k * 7}`, 1 + k * 5 % 9, MELDUNG[misch(k % 64)], 'offen'].forEach((n, j) => t(n, s[j], y)); g.fillStyle = '#dfe2e3'; g.fillRect(L, y + 8, w - L, 1); }
    g.fillStyle = '#c9cdcf'; g.fillRect(0, h - 28, w, 28); t('Fehlerliste: 64 Einträge', 10, h - 10);
    g.setTransform(d, 0, 0, d, 0, 0);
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
    letzter = { x, y }; if (zellen.size > NX * NY * .55) fertig();
  }
  if (!weg) {
    box.classList.add('bedeckt'); schild.hidden = false; male();
    new ResizeObserver(() => { if (!weg && (box.clientWidth !== w || box.clientHeight !== h)) male(); }).observe(box);
    c.addEventListener('pointermove', e => { if (selbst || e.pointerType !== 'mouse') return; const r = c.getBoundingClientRect(); warte(); wisch(e.clientX - r.left, e.clientY - r.top); });
    c.addEventListener('pointerleave', () => { if (!selbst) letzter = null; });
    c.addEventListener('click', e => { if (e.pointerType !== 'mouse') fertig(); });
    schild.querySelector('button').addEventListener('click', fertig); document.getElementById('spiel').addEventListener('focusin', fertig);
    // Den ersten Wisch macht die Seite vor. Auf dem Handy wischt sie alles frei
    sobald(box, () => {
      const alles = matchMedia('(hover:none)').matches, bahnen = alles ? Math.ceil(h / 95) : 1, dauer = alles ? 230 * bahnen : 900; let t0; selbst = true; letzter = null;
      const tick = t => { t0 ??= t; const u = Math.min(.9999, (t - t0) / dauer) * bahnen, k = u | 0, f = (1 - Math.cos((u - k) * Math.PI)) / 2; wisch(w * (k % 2 ? 1 - f : f) * (alles ? 1 : .55), alles ? 50 + k * 95 : h * .2 + f * 30); if (t - t0 < dauer && !weg) requestAnimationFrame(tick); else { selbst = false; letzter = null; if (!weg) warte(); } };
      setTimeout(() => requestAnimationFrame(tick), 700);
    }, innerWidth < 821 ? .25 : .55);
  }
}
}
