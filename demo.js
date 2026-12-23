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
const WEG = ['Lösen', 'Freigeben', 'Nutzen', 'Prüfen'];
const name = f => FELDER.find(([k]) => k === f)[1];
const spiel = document.getElementById('spiel'), anleitung = document.getElementById('anleitung');
const FORM = {
  stift: '<path d="M4 20h4L19 9l-4-4L4 16zM13 7l4 4"/>', haken: '<path d="m4 12.5 5.5 5.5L20 6.5"/>', achtung: '<path d="M12 3.5 2.5 20h19zM12 10v4.5M12 17.4v.1"/>',
  lampe: '<path d="M9 18h6M10 21.5h4M8.5 15a6.5 6.5 0 1 1 7 0v3h-7z"/>', kreuz: '<path d="m6 6 12 12M18 6 6 18"/>', weiter: '<path d="M5 12h14M13 6l6 6-6 6"/>',
};
const symbol = n => `<svg class="symbol" viewBox="0 0 24 24" aria-hidden="true">${FORM[n]}</svg>`;
let i, gelernt, frei, abgelehnt, geloest, falsch, wackel, gegen, sagt, ende;

function neu() { i = 0; gelernt = 0; frei = abgelehnt = geloest = gegen = ende = false; falsch = new Set(); wackel = null; sagt = START[0]; }
const START = [
  'Der Kunde hat einen Rahmenvertrag, trotzdem stimmt der Preis nicht. Welches Feld ist schuld? Korrigieren Sie es.',
  'Dieselbe Meldung bei einem anderen Kunden mit Rahmenvertrag. Den Weg kennen Sie jetzt.',
  'Und noch einmal. Das Programm zählt mit.',
  'Stellen Sie sich vor, es ist Ihr erster Tag. Der Hinweis zeigt, was anderen geholfen hat.',
  'Wieder dieselbe Meldung, wieder der Hinweis. Aber schauen Sie genau hin: Passt er hier?',
];
const phase = () => ende ? 4 : gelernt === 3 && !frei && !geloest ? 1 : i < 3 ? 0 : i === 3 ? 2 : 3;

function zeichne(fokus) {
  const p = phase(), f = FAELLE[i], tipp = frei && !gegen && !geloest;
  const text = ende ? 'Sie haben gelöst, das Programm hat gezählt. Freigegeben haben wieder Sie, und beim letzten Auftrag hatten Sie das letzte Wort.'
    : p === 1 ? (abgelehnt ? 'Dann bleibt alles, wie es war. Ohne Freigabe gibt es keinen Hinweis.' : 'Dreimal derselbe Weg, das ist dem Programm aufgefallen. Jetzt entscheiden Sie: Soll daraus ein Hinweis für alle werden?') : sagt;
  anleitung.innerHTML = `<ol class="weg">${WEG.map((w, n) => `<li data-nr="${n + 1}" class="${n < p ? 'fertig' : n === p ? 'jetzt' : ''}" ${n === p ? 'aria-current="step"' : ''}>${w}</li>`).join('')}</ol><p class="sagt" role="status">${text}</p>`;
  const reihe = FAELLE.map((a, n) => {
    const ok = n < i || (n === i && geloest) || ende || p === 1 && n < 3;
    return `<li class="${ok ? 'ok' : ''} ${n === i && p !== 1 && !ende ? 'an' : ''}">${symbol(ok ? 'haken' : 'achtung')}<b>${a.nr}</b><small>${ok ? 'gelöst' : 'Preis weicht ab'}</small>${frei && !ok ? '<span class="tag">Hinweis</span>' : ''}</li>`;
  }).join('');
  const feld = ([k, n]) => {
    const ja = geloest && k === f.schuld, t = tipp && k === 'liste', gut = falsch.has(k), zu = geloest || gut;
    const art = ja ? 'ja gut' : gut ? 'gut' : t ? 'tipp' : '';
    return `<button class="feld ${art} ${k === wackel ? 'nein' : ''}" data-feld="${k}" ${zu ? 'disabled' : ''}><span>${n}</span><b>${ja ? RICHTIG[k] : f[k]}</b><i>${ja ? symbol('haken') + 'Korrigiert' : gut ? symbol('haken') + 'Passt' : geloest ? '' : symbol('stift') + 'Korrigieren'}</i>${t ? `<em>${symbol('lampe')}Hinweis: Das hat hier schon 3-mal geholfen</em>` : ''}</button>`;
  };
  let mitte;
  if (ende) mitte = `<h3 tabindex="-1" id="kopf">Alle Aufträge gelöst</h3><p class="melde gut">${symbol('haken')}5 von 5 Aufträgen sind in Ordnung</p><p>Der Hinweis bleibt aktiv. Nach drei Widersprüchen würde er neu geprüft.</p><div class="knopf"><button class="go" data-tu="neu">Noch einmal</button></div>`;
  else if (p === 1) mitte = `<h3 tabindex="-1" id="kopf">Neuer Lösungsweg erkannt</h3><p class="feld fest"><span>Meldung</span><b>Preis weicht ab</b></p><p class="feld fest"><span>Kunde</span><b>mit Rahmenvertrag</b></p><p class="feld fest"><span>Lösung</span><b>Preisliste prüfen</b><i>3-mal so gelöst</i></p><div class="knopf"><button class="go" data-tu="frei">${symbol('haken')}${abgelehnt ? 'Doch freigeben' : 'Freigeben'}</button>${abgelehnt ? '' : `<button data-tu="ab">${symbol('kreuz')}Ablehnen</button>`}</div>`;
  else mitte = `<h3 tabindex="-1" id="kopf">Auftrag ${f.nr}</h3><p class="melde ${geloest ? 'gut' : ''}">${geloest ? symbol('haken') + 'Gelöst, der Preis stimmt wieder' : symbol('achtung') + 'Fehler: Preis weicht ab'}</p>
<p class="feld fest"><span>Kunde</span><b>${f.kunde}</b><i>Rahmenvertrag</i></p>${FELDER.map(feld).join('')}<div class="knopf">${geloest ? `<button class="go" data-tu="weiter">${i === 2 ? 'Was hat das Programm gelernt?' : i === 4 ? 'Fertig' : 'Nächster Auftrag'}${symbol('weiter')}</button>` : tipp && i === 4 ? `<button data-tu="gegen">${symbol('kreuz')}Hinweis passt hier nicht</button>` : ''}</div>`;
  const merkt = `<h4>Gemerkter Lösungsweg</h4>${gelernt ? `<div class="lernt">Preis weicht ab: Preisliste prüfen</div><div class="punkte" role="img" aria-label="${gelernt} von 3 Mal so gelöst">${[0, 1, 2].map(n => `<i class="${n < gelernt ? 'voll' : ''}"></i>`).join('')}</div><p>${frei ? 'Freigegeben. Der Hinweis erscheint jetzt bei gleichen Meldungen.' : `${gelernt} von 3 gleichen Lösungen`}</p>${gegen ? '<div class="punkte" role="img" aria-label="1 von 3 Widersprüchen"><i class="gegen"></i><i></i><i></i></div><p>1 von 3 Widersprüchen</p>' : ''}` : '<p>Noch keiner.</p>'}<p>Nicht gespeichert werden Werte, Kunden und wer es gelöst hat.</p>`;
  spiel.innerHTML = `<div class="spiel"><div class="links"><h4>Fehlerliste</h4><ol class="reihe">${reihe}</ol></div><div class="fall">${mitte}</div><aside class="merkt">${merkt}</aside></div>`;
  if (!fokus) return;
  spiel.querySelector(fokus)?.focus({ preventScroll: true });
  // Liegt der neue Auftrag oberhalb des Bildschirms (Handy), zurück nach oben
  const platz = document.getElementById('platz');
  if (fokus === '#kopf' && platz.getBoundingClientRect().top < -40) platz.scrollIntoView({ block: 'start' });
}

spiel.addEventListener('click', e => {
  const b = e.target.closest('button'); if (!b) return;
  const f = FAELLE[i], { feld, tu } = b.dataset;
  wackel = null;
  if (feld) {
    if (feld === f.schuld) {
      geloest = true;
      if (i < 3) gelernt++;
      if (i === 4) gegen = true;
      sagt = i === 0 ? 'Genau. Hier galt die Standardliste statt des Rahmenvertrags.' : i < 3 ? 'Gelöst.' : i === 3 ? 'Ein Klick, ohne zu suchen und ohne jemanden zu fragen.' : 'Gelöst. Hier lag es am abgelaufenen Rabattcode. Das hätte der Hinweis allein nicht gefunden.';
      return zeichne('[data-tu=weiter]');
    }
    falsch.add(feld); wackel = feld;
    sagt = i === 4 && feld === 'liste' ? 'Die Preisliste stimmt hier schon. Der Hinweis passt also nicht.' : `${name(feld)} stimmt. Suchen Sie weiter.`;
    return zeichne(`[data-feld=${feld}]`);
  }
  if (tu === 'weiter') { if (i === 4) ende = true; else if (i !== 2) i++; geloest = false; falsch = new Set(); sagt = START[i]; }
  if (tu === 'frei') { frei = true; i = 3; sagt = START[3]; }
  if (tu === 'ab') { abgelehnt = true; return zeichne('[data-tu=frei]'); }
  if (tu === 'gegen') { gegen = true; falsch.add('liste'); sagt = 'Notiert. Und woran liegt es wirklich?'; }
  if (tu === 'neu') neu();
  zeichne('#kopf');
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
