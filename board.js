// Kleine Nachbildung von Applicanvas: Firmen verschieben, Stelle anklicken, Unterlagen ansehen. Alles erfunden, nichts wird gespeichert.
{
const brett = document.getElementById('brett'), mappe = document.getElementById('blatt');
const STATUS = { idea: 'Idea', ready: 'Ready to send', sent: 'Sent', interview: 'Interview', rejected: 'Rejected' };
const FIRMEN = [
  { name: 'Boulder Software', ort: 'Stuttgart', jobs: [
    { titel: 'Product Management Internship', status: 'interview', warum: 'Your team talks to customers every week and turns what it hears into small releases. That is how I like to work.', kann: 'In a student project I collected requirements, sorted them by value and explained each decision to the client.' },
    { titel: 'Web Development Internship', status: 'idea', warum: 'You build tools for climbing gyms, and I would like to work on an interface that people use with chalk on their hands.', kann: 'I have built two small web apps with HTML, CSS and JavaScript and tested them with real users.' }] },
  { name: 'Northlight Robotics', ort: 'Hamburg', jobs: [
    { titel: 'AI Assistants Internship', status: 'ready', warum: 'Your assistant helps technicians find the right repair step. I would like to find out what makes such an answer trustworthy.', kann: 'For a course project I built a small assistant that answers questions about a manual and always shows its source.' },
    { titel: 'Data Analysis Internship', status: 'idea', warum: 'Your robots record thousands of trips a day. I would like to help turn those records into decisions.', kann: 'I work with Python and SQL and enjoy finding out why a number looks wrong.' }] },
  { name: 'Heron Energy', ort: 'Bremen', jobs: [
    { titel: 'Automation Internship', status: 'sent', warum: 'Your team still copies meter readings by hand, and your posting says you want to change that. I would like to help.', kann: 'I automated a weekly report for our student council. It now takes two minutes instead of two hours.' }] },
  { name: 'Seagull Medtech', ort: 'Kiel', jobs: [
    { titel: 'AI Imaging Internship', status: 'sent', warum: 'Your software marks unclear spots on an image and leaves the decision to a doctor. I like that division of work.', kann: 'In a lab course I trained a small image classifier and learned how much depends on clean data.' }] },
  { name: 'Thistleworks', ort: 'Leipzig', jobs: [
    { titel: 'Digitalization Internship', status: 'rejected', warum: 'You are moving a paper archive from 40 years into one searchable system. I would like to see how that works in practice.', kann: 'I sorted and tagged 600 documents for our faculty library and wrote the rules for it.' }] },
];
const el = (tag, klasse, text) => { const e = document.createElement(tag); if (klasse) e.className = klasse; if (text) e.textContent = text; return e; };

// Aufbau
const leiste = el('div', 'b-leiste'), ordnen = el('button', 'b-rund');
leiste.append(el('b', '', 'Applicanvas'), ordnen);
ordnen.type = 'button'; ordnen.title = 'Tidy up'; ordnen.setAttribute('aria-label', 'Tidy up');
ordnen.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M2 2h7v9H2zM12 2h6v5h-6zM12 10h6v8h-6zM2 14h7v4H2z"/></svg>';
const griff = (text) => { const g = el('button', 'b-griff', text); g.type = 'button'; g.setAttribute('aria-label', text + ', move with the arrow keys'); return g; };
const bereich = el('div', 'b-bereich');
bereich.append(griff('Send this week'));
const rahmen = FIRMEN.map((f, i) => {
  const r = el('div', 'b-firma');
  r.append(griff(f.name));
  f.jobs.forEach((j, k) => {
    const b = el('button', 'b-stelle ' + j.status);
    b.type = 'button'; b.dataset.firma = i; b.dataset.stelle = k;
    b.append(el('b', '', j.titel), el('span', '', STATUS[j.status]));
    j.karte = b; r.append(b);
  });
  return r;
});
const tafel = el('div', 'b-tafel');
tafel.setAttribute('role', 'region'); tafel.setAttribute('aria-label', 'Application details'); tafel.lang = 'en'; tafel.hidden = true;
brett.append(bereich, ...rahmen, leiste, tafel);

// Anordnung: drei Fassungen je nach Breite
const teile = [bereich, ...rahmen];
const setze = (e, x, y) => { e.x = x; e.y = y; e.style.transform = `translate(${x}px,${y}px)`; };
let vorn = 1;
function anordnen() {
  const w = brett.clientWidth, schmal = w < 700, luft = schmal ? 8 : 18;
  brett.classList.toggle('schmal', schmal);
  const b = schmal ? (w - 4 * luft) / 2 : w < 1080 ? 226 : 246, oben = schmal ? 66 : 84;
  rahmen.forEach(r => r.style.width = b + 'px');
  const hoch = r => r.offsetHeight, kopf = schmal ? 46 : 58;
  const paar = Math.max(hoch(rahmen[0]), hoch(rahmen[1]));
  bereich.style.width = (schmal ? w - 2 * 4 : 2 * b + 3 * luft) + 'px';
  bereich.style.height = kopf + paar + (schmal ? 12 : 44) + 'px';
  const x0 = schmal ? 4 : 24;
  setze(bereich, x0, oben);
  const xi = schmal ? 1.5 * luft : x0 + luft;
  setze(rahmen[0], xi, oben + kopf); setze(rahmen[1], xi + b + luft, oben + kopf);
  let ende;
  if (schmal) {
    const y = oben + bereich.offsetHeight + 14, y2 = y + Math.max(hoch(rahmen[2]), hoch(rahmen[3])) + 12;
    setze(rahmen[2], xi, y); setze(rahmen[3], xi + b + luft, y); setze(rahmen[4], xi, y2);
    ende = y2 + hoch(rahmen[4]) + 20;
  } else {
    const x = x0 + bereich.offsetWidth + 28;
    if (w - x >= 2 * b + luft + 12) {
      setze(rahmen[2], x, oben); setze(rahmen[3], x + b + luft, oben); setze(rahmen[4], x, oben + hoch(rahmen[2]) + 60);
    } else {
      let y = oben;
      for (const r of rahmen.slice(2)) { setze(r, x, y); y += hoch(r) + luft; }
    }
    ende = 580;
  }
  brett.style.height = ende + 'px';
}

// Wer auf dem Bereich liegt, wandert mit
const mitnehmen = e => e !== bereich ? [e] : [e, ...rahmen.filter(r => {
  const x = r.x + r.offsetWidth / 2, y = r.y + r.offsetHeight / 2;
  return x > e.x && x < e.x + e.offsetWidth && y > e.y && y < e.y + e.offsetHeight;
})];
const start = gruppe => gruppe.map(e => ({ e, x: e.x, y: e.y }));
function schiebe(gruppe, dx, dy) {
  const W = brett.clientWidth, H = brett.clientHeight;
  const klemm = (d, von, bis) => Math.max(von, Math.min(bis, d));
  dx = klemm(dx, Math.max(...gruppe.map(g => -g.x)), Math.min(...gruppe.map(g => W - g.x - g.e.offsetWidth)));
  dy = klemm(dy, Math.max(...gruppe.map(g => -g.y)), Math.min(...gruppe.map(g => H - g.y - g.e.offsetHeight)));
  for (const g of gruppe) setze(g.e, g.x + dx, g.y + dy);
}
const nachVorn = e => { if (e !== bereich) e.style.zIndex = ++vorn; };

let zug = null, geschoben = false;
brett.addEventListener('pointerdown', ev => {
  geschoben = false;
  const e = ev.target.closest('.b-firma,.b-bereich');
  if (!e || ev.button || !ev.isPrimary) return;
  // Mit dem Finger nur am Namen ziehen, sonst ließe sich die Seite hier nicht mehr scrollen
  if (ev.pointerType !== 'mouse' && !ev.target.closest('.b-griff')) return;
  zug = { id: ev.pointerId, x: ev.clientX, y: ev.clientY, sy: scrollY, e, gruppe: start(mitnehmen(e)) };
});
brett.addEventListener('pointermove', ev => {
  if (!zug || ev.pointerId !== zug.id) return;
  const dx = ev.clientX - zug.x, dy = ev.clientY - zug.y + scrollY - zug.sy;
  if (!geschoben) {
    if (Math.hypot(dx, dy) < 5) return;
    geschoben = true; brett.setPointerCapture(ev.pointerId); nachVorn(zug.e); zug.e.classList.add('zieht'); brett.classList.add('zieht');
  }
  schiebe(zug.gruppe, dx, dy);
});
const los = ev => { if (!zug || ev.pointerId !== zug.id) return; zug.e.classList.remove('zieht'); brett.classList.remove('zieht'); zug = null; };
brett.addEventListener('pointerup', los); brett.addEventListener('pointercancel', los);
brett.addEventListener('dragstart', ev => ev.preventDefault());
brett.addEventListener('keydown', ev => {
  if (ev.key === 'Escape' && !tafel.hidden) return zu();
  const g = ev.target.closest('.b-griff'), weg = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[ev.key];
  if (!g || !weg) return;
  ev.preventDefault(); nachVorn(g.parentNode); schiebe(start(mitnehmen(g.parentNode)), ...weg);
});

// Unterlagen als gezeichnete Seiten
const NAME = 'Robin Sample';
const absatz = (...t) => t.map(x => el('p', '', x));
const block = (titel, ...zeilen) => { const d = el('div', 's-block'); d.append(el('h4', '', titel), ...absatz(...zeilen)); return d; };
function seite(art, f, j) {
  const s = el('div', 'seite');
  if (art === 'Cover letter') {
    s.append(el('p', 's-kopf', NAME), ...absatz('12 Sample Street, 12345 Sampletown', 'robin@example.com'), el('p', 's-an', f.name), ...absatz('Hiring team', f.ort), el('h3', '', 'Application: ' + j.titel), ...absatz('Dear hiring team,', j.warum, j.kann, 'I study computer science in my fourth semester and am looking for a six-month internship from 1 March 2027. I would be happy to tell you more in a conversation.', 'Kind regards,'), el('p', 's-schrift', NAME));
  } else {
    s.append(el('p', 's-kopf', NAME), ...absatz('robin@example.com', 'Looking for: ' + j.titel),
      block('Education', 'B.Sc. Computer Science, Sampletown University', 'Since 2025, fourth semester'),
      block('Projects', 'Campus lost and found, web app', 'Course project with four people, 2026', j.kann),
      block('Work experience', 'Bike shop assistant, part-time', 'Orders, repairs and customer questions'),
      block('Skills', 'Python, SQL, JavaScript, Git', 'German (native), English (C1)'),
      block('Interests', 'Bouldering, board games, sourdough'));
  }
  s.append(el('p', 's-fuss', 'Sample document, invented for this demo'));
  return s;
}
const datei = (art, f) => `${art.replace(' ', '_')}_${f.name.replace(' ', '_')}.pdf`;

// Seitentafel zur Stelle
let offen = null;
function auf(i, k) {
  const f = FIRMEN[i], j = f.jobs[k];
  offen?.classList.remove('gewaehlt'); offen = j.karte; offen.classList.add('gewaehlt');
  const x = el('button', 'b-rund b-zu'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>'; x.onclick = zu;
  const wahl = el('select'); Object.entries(STATUS).forEach(([w, t]) => wahl.add(new Option(t, w, false, w === j.status)));
  wahl.onchange = () => { j.karte.classList.replace(j.status, wahl.value); j.status = wahl.value; j.karte.lastChild.textContent = STATUS[wahl.value]; };
  const feld = el('label', 'b-feld', 'Status'); feld.append(wahl);
  const paar = el('div', 'b-paar');
  for (const art of ['Cover letter', 'Resume']) {
    const b = el('button', 'b-pdf'); b.type = 'button'; b.setAttribute('aria-label', `Open ${art} for ${f.name}`);
    const bild = el('span', 'b-bild'); bild.setAttribute('aria-hidden', 'true'); bild.append(seite(art, f, j));
    b.append(el('b', '', art), bild); b.onclick = () => zeige(art, f, j); paar.append(b);
  }
  tafel.replaceChildren(x, el('h3', '', j.titel), el('p', '', `${f.name}, ${f.ort}`), el('p', '', 'Start: 1 Mar 2027'), feld, el('h4', '', 'Documents'), paar);
  tafel.hidden = false; tafel.scrollTop = 0; brett.classList.add('offen'); x.focus({ preventScroll: true });
  if (brett.classList.contains('schmal')) brett.scrollIntoView({ block: 'start' });
}
function zu() { tafel.hidden = true; brett.classList.remove('offen'); offen?.classList.remove('gewaehlt'); offen?.focus({ preventScroll: true }); offen = null; }

function zeige(art, f, j) {
  const kopf = el('div', 'blatt-kopf'), x = el('button', 'b-rund'); x.type = 'button'; x.setAttribute('aria-label', 'Close'); x.innerHTML = '<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M4 4l12 12M16 4L4 16"/></svg>'; x.onclick = () => mappe.close();
  kopf.append(el('b', '', datei(art, f).replaceAll('_', '_\u200b')), el('span', '', '1 / 1'), x);
  mappe.setAttribute('aria-label', art); mappe.replaceChildren(kopf, seite(art, f, j)); mappe.showModal(); mappe.scrollTop = 0;
}
mappe.addEventListener('click', ev => { if (ev.target === mappe) mappe.close(); });

brett.addEventListener('click', ev => {
  if (geschoben) { geschoben = false; return; }
  const s = ev.target.closest('.b-stelle');
  if (s) auf(+s.dataset.firma, +s.dataset.stelle);
});
ordnen.onclick = () => { brett.classList.add('ordnet'); anordnen(); setTimeout(() => brett.classList.remove('ordnet'), 450); };

anordnen();
let breite = brett.clientWidth;
new ResizeObserver(() => { if (brett.clientWidth !== breite) { breite = brett.clientWidth; anordnen(); } }).observe(brett);
document.fonts?.ready.then(() => { if (!geschoben) anordnen(); });
}
