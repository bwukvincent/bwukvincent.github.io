// Spielbare Demo mit erfundenen Daten. Kein Server, keine Bibliothek.
{
// ---------- Spiel: der Demo einen Lösungsweg beibringen ----------
const FELDER = [['artikel', 'Artikel'], ['menge', 'Menge'], ['liste', 'Preisliste'], ['rabatt', 'Rabattcode'], ['adresse', 'Lieferadresse']];
const FAELLE = [
  { nr: 4101, kunde: 'Radhaus Nord', artikel: 'Kette 11-fach', menge: '40', liste: 'Standard', rabatt: 'keiner', adresse: 'vollständig', schuld: 'liste' },
  { nr: 4118, kunde: 'Zweirad Beck', artikel: 'Bremsbelag', menge: '120', liste: 'Standard', rabatt: 'keiner', adresse: 'vollständig', schuld: 'liste' },
  { nr: 4123, kunde: 'Velo Kontor', artikel: 'Sattel Tour', menge: '25', liste: 'Standard', rabatt: 'keiner', adresse: 'vollständig', schuld: 'liste' },
  { nr: 4132, kunde: 'Pedalwerk', artikel: 'Schlauch 28"', menge: '300', liste: 'Standard', rabatt: 'keiner', adresse: 'vollständig', schuld: 'liste' },
  { nr: 4140, kunde: 'Rad am Ring', artikel: 'Lenkerband', menge: '60', liste: 'Rahmenvertrag', rabatt: 'SOMMER26, abgelaufen', adresse: 'vollständig', schuld: 'rabatt' },
];
const RICHTIG = { liste: 'Rahmenvertrag', rabatt: 'entfernt' };
// Farben für Smart-Tags, die Besucher wählen eine. Die übrigen tragen die Beispiele aus dem Team.
const FARBEN = [['Blau', '#1550bd'], ['Orange', '#b34700'], ['Grün', '#17753f'], ['Violett', '#6d3bb0']];
const TEAM = ['Adresse ergänzen', 'Artikel ersetzen', 'Teillieferung anbieten'];
const WEG = ['Lösen', 'Freigeben', 'Nutzen', 'Prüfen'];
const name = f => FELDER.find(([k]) => k === f)[1];
const spiel = document.getElementById('spiel'), anleitung = document.getElementById('anleitung');
const FORM = {
  stift: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', haken: '<path d="m4 12.5 5.5 5.5L20 6.5"/>', achtung: '<path d="M12 3.5 2.5 20h19zM12 10v4.5M12 17.4v.1"/>',
  strich: '<path d="M6 12h12"/>', kreuz: '<path d="m6 6 12 12M18 6 6 18"/>', weiter: '<path d="M5 12h14M13 6l6 6-6 6"/>',
  // Ein Symbol je Angabe, gleich in den Zeilen des Auftrags und im erkannten Lösungsweg
  fahne: '<path d="M5 21.5V3.5M5 4.5h13l-2.5 4.25L18 13H5"/>', kunde: '<circle cx="12" cy="8" r="4"/><path d="M4.5 20.5a7.5 7.5 0 0 1 15 0"/>', artikel: '<path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4 7.5l8 4.5 8-4.5M12 12v9"/>', menge: '<path d="M9.5 4 7 20M17 4l-2.5 16M4.5 9h16M3.5 15h16"/>',
  liste: '<path d="M5 2.5h14v19H5zM15.2 8.6a4 4 0 1 0 0 6.8M8 11h5M8 13.2h5"/>', rabatt: '<path d="M19 5 5 19"/><circle cx="7" cy="7" r="2.6"/><circle cx="17" cy="17" r="2.6"/>', adresse: '<path d="M12 21.5s7-6.6 7-12a7 7 0 0 0-14 0c0 5.4 7 12 7 12z"/><circle cx="12" cy="9.5" r="2.5"/>',
  farbe: '<path d="M12 3a9 9 0 1 0 0 18c1.7 0 2.2-1.1 1.8-2.3-.5-1.5.4-2.7 2-2.7H18a3 3 0 0 0 3-3c0-5.5-4-10-9-10zM7.5 12v.1M10 7.7v.1M15 7.7v.1"/>',
};
const symbol = n => `<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true">${FORM[n]}</svg>`;
let i, gelernt, frei, abgelehnt, geloest, falsch, gegen, frisch, sagt, ende, farbe = 0;
const schild = (text, f, art = '') => `<span class="schild ${art}" style="--tag:${FARBEN[f][1]}"><svg class="ic" aria-hidden="true"><use href="#i-tag"/></svg><span>${text}</span></span>`;

const balken = (n, art) => `<span class="punkte" role="img" aria-label="${n} von 3 ${art === 'voll' ? 'gleichen Lösungen' : 'Widersprüchen'}">${[0, 1, 2].map(k => `<i class="${k < n ? art : ''}"></i>`).join('')}</span>`;
function neu() { i = 0; gelernt = 0; frei = abgelehnt = geloest = gegen = ende = false; falsch = new Set(); sagt = START[0]; }
const START = [
  'Der Kunde hat einen Rahmenvertrag, trotzdem stimmt der Preis nicht. Welches Feld ist schuld? Korrigieren Sie es.',
  'Dieselbe Meldung bei einem anderen Kunden mit Rahmenvertrag. Den Weg kennen Sie jetzt.',
  'Und noch einmal. Das Programm zählt mit.',
  'Stellen Sie sich vor, es ist Ihr erster Tag. Das Smart-Tag zeigt, was anderen geholfen hat.',
  'Wieder dieselbe Meldung, wieder das Smart-Tag. Aber schauen Sie genau hin: Passt es hier?',
];
const phase = () => ende ? 4 : gelernt === 3 && !frei && !geloest ? 1 : i < 3 ? 0 : i === 3 ? 2 : 3;

// Neuer Stand leuchtet auf, sobald er im Bild ist. Auf dem Handy liegt er unter dem Auftrag.
let blick;
function betone(el, wie = 'frisch') {
  blick?.disconnect();
  if (!el) return;
  blick = new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); el.classList.add(wie); } }, { threshold: .8 });
  blick.observe(el);
}

function zeichne(fokus) {
  const p = phase(), f = FAELLE[i], tipp = frei && !gegen && !geloest;
  const text = ende ? 'Sie haben gelöst, das Programm hat gezählt. Freigegeben haben wieder Sie, und beim letzten Auftrag hatten Sie das letzte Wort.'
    : p === 1 ? (abgelehnt ? 'Dann bleibt alles, wie es war. Ohne Freigabe gibt es kein Smart-Tag.' : 'Dreimal derselbe Weg, das ist dem Programm aufgefallen. Jetzt entscheiden Sie: Soll daraus ein Smart-Tag für alle werden?') : sagt;
  anleitung.innerHTML = `<ol class="weg">${WEG.map((w, n) => `<li data-nr="${n + 1}" class="${n < p ? 'fertig' : n === p ? 'jetzt' : ''}" ${n === p ? 'aria-current="step"' : ''}>${w}</li>`).join('')}</ol><p class="sagt" role="status">${text}</p>`;
  const reihe = FAELLE.map((a, n) => {
    const ok = n < i || (n === i && geloest) || ende || p === 1 && n < 3;
    return `<li class="${ok ? 'ok' : ''} ${n === i && p !== 1 && !ende ? 'an' : ''}">${symbol(ok ? 'haken' : 'achtung')}<b>${a.nr}</b><small>${ok ? 'gelöst' : 'Preis weicht ab'}</small>${frei && !ok ? schild('Smart-Tag', farbe, 'tag') : ''}</li>`;
  }).join('');
  const feld = ([k, n]) => {
    // Geprüft und ohne Fehler bleibt grau, nur die echte Korrektur wird grün
    const ja = geloest && k === f.schuld, t = tipp && k === 'liste', ok = !ja && falsch.has(k), zu = geloest || ok;
    const art = ja ? 'ja' : ok ? 'ohne' : t ? 'tipp' : '';
    return `<button class="feld ${art}" data-feld="${k}" ${zu ? 'disabled' : ''}><span>${symbol(k)}${n}</span><b>${ja ? `<s>${f[k]}</s> ${RICHTIG[k]}` : f[k]}</b><i>${ja ? symbol('haken') + 'Korrigiert' : ok ? symbol('strich') + 'Kein Fehler' : geloest ? '' : symbol('stift') + 'Korrigieren'}</i>${t ? `<em><svg class="ic" aria-hidden="true"><use href="#i-tag"/></svg>Smart-Tag: Das hat hier schon dreimal geholfen</em>` : ''}</button>`;
  };
  let mitte;
  if (ende) mitte = `<h3 tabindex="-1" id="kopf">Alle Aufträge gelöst</h3><p class="melde gut">${symbol('haken')}5 von 5 Aufträgen sind in Ordnung</p><p>Das Smart-Tag bleibt aktiv. Nach drei Widersprüchen würde es neu geprüft.</p><div class="knopf"><button class="go" data-tu="neu">Noch einmal</button></div>`;
  else if (p === 1) mitte = `<h3 tabindex="-1" id="kopf">Neuer Lösungsweg erkannt</h3><p class="feld fest"><span>${symbol('achtung')}Meldung</span><b>Preis weicht ab</b></p><p class="feld fest"><span>${symbol('kunde')}Kunde</span><b>mit Rahmenvertrag</b></p><p class="feld fest"><span>${symbol('liste')}Lösung</span><b>Preisliste prüfen</b><i>3-mal so gelöst</i></p>
<div class="feld fest farben" role="group" aria-label="Farbe des Smart-Tags"><span>${symbol('farbe')}Farbe</span><div>${FARBEN.map(([n, w], k) => `<button data-farbe="${k}" aria-label="${n}" aria-pressed="${k === farbe}" style="--tag:${w}"></button>`).join('')}</div>${schild('Smart-Tag', farbe)}</div><div class="knopf"><button class="go" data-tu="frei">${symbol('haken')}${abgelehnt ? 'Doch freigeben' : 'Freigeben'}</button>${abgelehnt ? '' : `<button data-tu="ab">${symbol('kreuz')}Ablehnen</button>`}</div>`;
  else mitte = `<h3 tabindex="-1" id="kopf">Auftrag ${f.nr}</h3><p class="melde ${geloest ? 'gut' : ''}">${geloest ? symbol('haken') + 'Gelöst, der Preis stimmt wieder' : symbol('achtung') + 'Fehler: Preis weicht ab'}</p>
<p class="feld fest"><span>${symbol('kunde')}Kunde</span><b>${f.kunde}</b><i>Rahmenvertrag</i></p>${FELDER.map(feld).join('')}<div class="knopf">${geloest ? `<button class="go" data-tu="weiter">${i === 2 ? 'Was hat das Programm gelernt?' : i === 4 ? 'Fertig' : 'Nächster Auftrag'}${symbol('weiter')}</button>` : tipp && i === 4 ? `<button data-tu="gegen">${symbol('kreuz')}Smart-Tag passt hier nicht</button>` : ''}</div>`;
  const merkt = `<h4>Gemerkter Lösungsweg</h4>${gelernt ? `<div class="stand ${frisch === 'weg' ? 'dazu' : ''}"><div class="lernt">Preis weicht ab${frei ? '</div>' + schild('Preisliste prüfen', farbe) : ': Preisliste prüfen</div>'}${balken(gelernt, 'voll')}<p>${frei ? 'Freigegeben. Das Smart-Tag erscheint jetzt bei gleichen Meldungen.' : `${gelernt} von 3 gleichen Lösungen`}</p></div>${gegen ? `<div class="einspruch ${frisch === 'gegen' ? 'dazu' : ''}"><b>${symbol('fahne')}Widerspruch notiert</b>${balken(1, 'gegen')}<p>1 von 3. Ein Smart-Tag lernt aus früheren Fällen und passt nicht immer. Nach drei Widersprüchen wird es neu geprüft.</p></div>` : ''}` : '<p>Noch keiner.</p>'}<p>Nicht gespeichert werden Werte, Kunden und wer es gelöst hat.</p>${frei ? `<h4 class="team">Weitere Smart-Tags im Team</h4>${FARBEN.map((_, k) => k).filter(k => k !== farbe).map((k, n) => schild(TEAM[n], k)).join('')}` : ''}`;
  spiel.style.setProperty('--tag', FARBEN[farbe][1]);
  spiel.innerHTML = `<div class="spiel"><div class="links"><h4>Fehlerliste</h4><ol class="reihe">${reihe}</ol></div><div class="fall">${mitte}</div><aside class="merkt">${merkt}</aside></div>`;
  frisch = false;
  betone(spiel.querySelector('.dazu'));
  if (!fokus) return;
  spiel.querySelector(fokus)?.focus({ preventScroll: true });
  // Liegt der neue Auftrag oberhalb des Bildschirms (Handy), zurück nach oben
  const platz = document.getElementById('platz');
  if (fokus === '#kopf' && platz.getBoundingClientRect().top < -40) platz.scrollIntoView({ block: 'start' });
}

// Neues Smart-Tag: fällt groß ins Bild und fliegt dann an seinen Platz in der Fehlerliste
function feiere() {
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  const v = document.createElement('div');
  v.className = 'neues'; v.setAttribute('aria-hidden', 'true'); v.style.setProperty('--tag', FARBEN[farbe][1]);
  const striche = Array.from({ length: 28 }, (_, n) => { const a = n / 28 * 6.283 + Math.random() * .2, r = 150 + Math.random() * 110; return `<i style="--x:${(Math.cos(a) * r).toFixed(0)}px;--y:${(Math.sin(a) * r).toFixed(0)}px;--r:${(Math.random() * 540 - 270).toFixed(0)}deg;background:${n % 5 ? FARBEN[n % 4][1] : '#fff'}"></i>`; }).join('');
  v.innerHTML = `<div class="buehne-tag">${striche}<svg viewBox="26 -14 88 142"><path class="faden" d="M70 -12C66 6 74 18 70 40"/><path class="karte-neu" d="M50 28H90L106 46V118a6 6 0 0 1-6 6H40a6 6 0 0 1-6-6V46Z"/><circle cx="70" cy="42" r="5"/><path class="faden" d="M70 26V40"/><path class="haken" pathLength="1" d="M59 66l8 8 15-17"/><text x="70" y="95">Preisliste</text><text x="70" y="109">prüfen</text></svg></div><p>Smart-Tag hinzugefügt</p>`;
  document.body.append(v);
  const ziel = () => spiel.querySelector('.an .tag');
  ziel()?.classList.add('wartet');
  let fertig = false;
  const lande = () => {
    if (fertig) return; fertig = true;
    clearTimeout(uhr); removeEventListener('keydown', lande);
    const z = ziel(), g = v.querySelector('svg'), a = g.getBoundingClientRect(), b = z?.getBoundingClientRect();
    v.classList.add('weg');
    const schluss = () => { v.remove(); const t = ziel(); if (t) { t.classList.remove('wartet'); t.classList.add('gelandet'); } };
    if (!b) return schluss();
    g.animate([{ transform: 'none' }, { transform: `translate(${b.x + b.width / 2 - a.x - a.width / 2}px,${b.y + b.height / 2 - a.y - a.height / 2}px) rotate(-90deg) scale(.12)` }], { duration: 520, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' }).onfinish = schluss;
  };
  const uhr = setTimeout(lande, 2100);
  v.addEventListener('click', lande); addEventListener('keydown', lande);
}

// Beim allerersten Mal kommt der Zähler groß in die Mitte, füllt sich und fliegt an seinen Platz zurück
let vorgestellt = false;
function stelleVor() {
  if (vorgestellt || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  vorgestellt = true;
  const v = document.createElement('div');
  v.className = 'schau'; v.setAttribute('aria-hidden', 'true');
  v.innerHTML = `<div class="schau-karte"><span>Gemerkter Lösungsweg</span><b>Preis weicht ab: Preisliste prüfen</b>${balken(1, 'voll')}<span>1 von 3 gleichen Lösungen</span></div>`;
  document.body.append(v);
  const ziel = () => spiel.querySelector('.stand');
  const karte = v.firstElementChild, k = karte.getBoundingClientRect();
  const beim = z => { const r = z.getBoundingClientRect(); return `translate(${r.x + r.width / 2 - k.x - k.width / 2}px,${r.y + r.height / 2 - k.y - k.height / 2}px) scale(${r.width / k.width})`; };
  betone(null); ziel().classList.remove('dazu');
  karte.animate([{ transform: beim(ziel()), opacity: 0 }, { opacity: 1, offset: .3 }, { transform: 'none' }], { duration: 550, easing: 'cubic-bezier(.2,.8,.2,1)' });
  let fertig = false;
  const zurueck = () => {
    if (fertig) return; fertig = true;
    clearTimeout(uhr); removeEventListener('keydown', zurueck);
    v.classList.add('weg');
    const z = ziel(); if (!z) return v.remove();
    karte.animate([{ transform: 'none', opacity: 1 }, { opacity: 1, offset: .75 }, { transform: beim(z), opacity: 0 }], { duration: 550, easing: 'cubic-bezier(.6,0,.3,1)', fill: 'both' }).onfinish = () => { v.remove(); betone(ziel(), 'da'); };
  };
  const uhr = setTimeout(zurueck, 2700);
  v.addEventListener('click', zurueck); addEventListener('keydown', zurueck);
}

spiel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = FAELLE[i], { feld, tu } = b.dataset;
  if (b.dataset.farbe) { farbe = +b.dataset.farbe; return zeichne(`[data-farbe="${farbe}"]`); }
  if (feld) {
    if (feld === f.schuld) {
      geloest = true;
      if (i < 3) { gelernt++; frisch = 'weg'; }
      if (i === 4) { if (!gegen) frisch = 'gegen'; gegen = true; }
      sagt = i === 0 ? 'Genau. Hier galt die Standardliste statt des Rahmenvertrags.' : i < 3 ? `Gelöst. Das war derselbe Weg zum ${i === 1 ? 'zweiten' : 'dritten'} Mal.` : i === 3 ? 'Ein Klick, ohne zu suchen und ohne jemanden zu fragen.' : 'Gelöst. Hier lag es am abgelaufenen Rabattcode. Das hätte das Smart-Tag allein nicht gefunden.';
      zeichne('[data-tu=weiter]');
      if (i === 0) stelleVor();
      return;
    }
    falsch.add(feld);
    sagt = i === 4 && feld === 'liste' ? 'Die Preisliste stimmt hier schon. Das Smart-Tag passt also nicht.' : `${name(feld)} stimmt schon. Der Fehler liegt woanders.`;
    return zeichne(`[data-feld=${feld}]`);
  }
  if (tu === 'weiter') { if (i === 4) ende = true; else if (i !== 2) i++; geloest = false; falsch = new Set(); sagt = START[i]; }
  if (tu === 'frei') { frei = true; i = 3; sagt = START[3]; }
  if (tu === 'ab') { abgelehnt = true; return zeichne('[data-tu=frei]'); }
  if (tu === 'gegen') { gegen = true; frisch = 'gegen'; falsch.add('liste'); sagt = 'Ihr Widerspruch ist notiert. Und woran liegt es wirklich?'; }
  if (tu === 'neu') neu();
  zeichne('#kopf');
  if (tu === 'frei') feiere();
});
neu(); zeichne();

// ---------- Messung: Treffen gezählte Vorschläge zu? ----------
// Übliche Lösung je Fehlerart und Herkunft (3 Herkünfte), als Nummer
const UEBLICH = [[0, 1, 2], [0, 0, 1], [0, 1, 2], [0, 1, 0], [0, 0, 1]];
const rng = seed => () => { seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
// In 12 % der Fälle war etwas anderes richtig als üblich, aus Gründen, die nicht in den Daten stehen
function fall(rand) {
  const art = Math.floor(rand() * 5), her = Math.floor(rand() * 3), fix = UEBLICH[art][her];
  const andere = [...new Set(UEBLICH[art])].filter(x => x !== fix);
  return { art, her, fix: rand() < .12 ? andere[Math.floor(rand() * andere.length)] : fix };
}
const MIN_FAELLE = 4, MIN_ANTEIL = .6;
function vorschlag(faelle, art, her, mitHerkunft) {
  const n = [0, 0, 0]; let summe = 0;
  for (const c of faelle) if (c.art === art && (!mitHerkunft || c.her === her)) { n[c.fix]++; summe++; }
  const max = Math.max(...n);
  return summe >= MIN_FAELLE && max / summe >= MIN_ANTEIL ? n.indexOf(max) : null;
}
function miss(seed, mitHerkunft) {
  let treffer = 0, gegeben = 0, alle = 0;
  for (let r = 0; r < 20; r++) {
    const rand = rng(seed + r * 101), alt = Array.from({ length: 150 }, () => fall(rand));
    for (let k = 0; k < 300; k++) { const c = fall(rand), v = vorschlag(alt, c.art, c.her, mitHerkunft); alle++; if (v !== null) { gegeben++; if (v === c.fix) treffer++; } }
  }
  return [treffer / gegeben, gegeben / alle];
}
const res = document.getElementById('res');
res.innerHTML = ['Nur Fehlerart', 'Fehlerart und Herkunft'].map(n => `<div class="m"><h4>${n}</h4>` + ['Trefferquote', 'Abdeckung'].map((l, k) => `<div class="mr ${k ? '' : 'h'}"><span>${l}</span><div><b style="width:0"></b></div><b></b></div>`).join('') + '</div>').join('');
function zeigeMessung(seed) {
  const werte = [...miss(seed, false), ...miss(seed, true)];
  res.querySelectorAll('.mr').forEach((z, k) => { const p = Math.round(werte[k] * 100); z.querySelector('div b').style.width = p + '%'; z.lastElementChild.textContent = p + ' %'; });
}
document.getElementById('again').addEventListener('click', () => zeigeMessung(Math.floor(Math.random() * 1e9)));
new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); zeigeMessung(1); } }).observe(res);
}
