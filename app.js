'use strict';
/* mise – Meal Planner · Alle Daten bleiben lokal im Browser (localStorage) */

/* ---------- Konstanten ---------- */
const TAGE = ['Montag','Dienstag','Mittwoch','Donnerstag','Freitag','Samstag','Sonntag'];
const SLOTS = [
  { id:'fruehstueck', name:'Frühstück' },
  { id:'mittag',      name:'Mittagessen' },
  { id:'abend',       name:'Abendessen' },
  { id:'snack',       name:'Snack' }
];
const GAENGE = ['Obst & Gemüse','Fleisch & Fisch','Kühlregal','Trockenwaren','Sonstiges'];
const EINHEITEN = ['','g','kg','ml','l','Stück','EL','TL','Prise','Dose','Packung','Scheiben','Bund','Zehen'];
const SPEICHER_KEY = 'mise-daten-v1';

/* Zutaten bestimmten Gängen zuordnen (eigene Zuordnung) */
const ZUTAT_AUSNAHMEN = {
  'passierte tomaten':'Trockenwaren','gemüsebrühe':'Trockenwaren','olivenöl':'Trockenwaren',
  'sojasoße':'Trockenwaren','oliven':'Trockenwaren','apfelmus':'Trockenwaren','honig':'Trockenwaren'
};
const GANG_REGELN = [
  ['Obst & Gemüse', ['apfel','banane','tomate','gurke','paprika','zucchini','kartoffel','zwiebel','karotte','möhre','brokkoli','salat','zitrone','knoblauch','basilikum','schnittlauch','petersilie','avocado','spinat','lauch','sellerie','ingwer','champignon','pilz','erbse','bohne','kürbis','aubergine','radieschen','feldsalat','rucola','birne','orange','beere','traube','melone','kiwi','mango','pfirsich','zwiebel']],
  ['Fleisch & Fisch', ['hähnchen','huhn','rind','schwein','hack','wurst','schinken','speck','lachs','fisch','thunfisch','garnele','pute','schnitzel','fleisch','forelle','kabeljau','seelachs','bratwurst','salami','leberwurst']],
  ['Kühlregal', ['milch','käse','feta','mozzarella','parmesan','joghurt','butter','ei','eier','frischkäse','sahne','quark','skyr','mascarpone','hüttenkäse']],
  ['Trockenwaren', ['mehl','zucker','salz','pfeffer','reis','nudel','spaghetti','penne','haferflocke','linse','brot','baguette','ciabatta','wrap','öl','essig','zimt','paprikapulver','brühe','couscous','bulgur','quinoa','backpulver','stärke','paniermehl','müsli','cornflakes','kaffee','tee','kakao','hefe','vanille','curry','kreuzkümmel','muskat','oregano','thymian']]
];
function gangFuer(name){
  const n = (name || '').toLowerCase().trim();
  if (ZUTAT_AUSNAHMEN[n]) return ZUTAT_AUSNAHMEN[n];
  for (const [gang, woerter] of GANG_REGELN){
    if (woerter.some(w => n.includes(w))) return gang;
  }
  return 'Sonstiges';
}

/* ---------- Beispiel-Rezepte (eigene, einfache Gerichte) ---------- */
function z(menge, einheit, name){ return { menge, einheit, name }; }
const BEISPIEL_REZEPTE = [
  { id:'b1', name:'Porridge mit Apfel & Zimt', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🥣',
    zutaten:[ z(80,'g','Haferflocken'), z(300,'ml','Milch'), z(1,'Stück','Apfel'), z(1,'EL','Honig'), z(1,'TL','Zimt') ],
    schritte:'Haferflocken mit der Milch in einem Topf aufkochen und 3–4 Minuten quellen lassen.\nApfel waschen, klein würfeln und unterrühren.\nMit Honig und Zimt abschmecken und warm servieren.' },
  { id:'b2', name:'Rührei auf Vollkornbrot', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🍳',
    zutaten:[ z(4,'Stück','Eier'), z(4,'Scheiben','Vollkornbrot'), z(10,'g','Butter'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Eier mit Salz verquirlen.\nButter in einer Pfanne schmelzen, Eier dazugeben und bei mittlerer Hitze stocken lassen, dabei vorsichtig rühren.\nAuf geröstetem Vollkornbrot anrichten und mit Schnittlauch bestreuen.' },
  { id:'b3', name:'Nudeln mit Tomatensoße', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍝',
    zutaten:[ z(250,'g','Spaghetti'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(2,'EL','Olivenöl'), z(30,'g','Parmesan'), z(1,'Bund','Basilikum') ],
    schritte:'Spaghetti in Salzwasser bissfest garen.\nZwiebel und Knoblauch fein hacken und in Olivenöl glasig dünsten.\nPassierte Tomaten dazugeben, salzen und 10 Minuten köcheln lassen.\nNudeln mit der Soße mischen, mit Parmesan und Basilikum servieren.' },
  { id:'b4', name:'Kartoffel-Gemüse-Pfanne', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥘',
    zutaten:[ z(600,'g','Kartoffeln'), z(2,'Stück','Paprika'), z(1,'Stück','Zucchini'), z(1,'Stück','Zwiebel'), z(2,'EL','Olivenöl'), z(1,'TL','Paprikapulver'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln schälen, in kleine Würfel schneiden und in Salzwasser 8 Minuten vorkochen.\nPaprika, Zucchini und Zwiebel in Stücke schneiden.\nAlles in Olivenöl ca. 12 Minuten braten, mit Paprikapulver und Salz würzen.' },
  { id:'b5', name:'Hähnchen mit Reis & Brokkoli', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍗',
    zutaten:[ z(300,'g','Hähnchenbrust'), z(160,'g','Reis'), z(300,'g','Brokkoli'), z(3,'EL','Sojasoße'), z(1,'EL','Olivenöl') ],
    schritte:'Reis nach Packungsangabe garen.\nBrokkoli in Röschen teilen und 5 Minuten in Salzwasser garen.\nHähnchen in Streifen schneiden, in Öl rundum anbraten und mit Sojasoße ablöschen.\nAlles zusammen anrichten.' },
  { id:'b6', name:'Rote Linsensuppe', kategorie:'Suppe', zeit:25, portionen:4, icon:'🍲',
    zutaten:[ z(200,'g','Rote Linsen'), z(2,'Stück','Karotten'), z(2,'Stück','Kartoffeln'), z(1,'Stück','Zwiebel'), z(1000,'ml','Gemüsebrühe'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel, Karotten und Kartoffeln klein würfeln.\nIn Olivenöl kurz andünsten, Linsen und Brühe dazugeben.\nEtwa 18 Minuten köcheln lassen, bis die Linsen zerfallen. Nach Wunsch pürieren und salzen.' },
  { id:'b7', name:'Griechischer Bauernsalat', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    zutaten:[ z(3,'Stück','Tomaten'), z(1,'Stück','Gurke'), z(150,'g','Feta'), z(1,'Stück','Rote Zwiebel'), z(80,'g','Oliven'), z(3,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Tomaten und Gurke in grobe Stücke schneiden.\nRote Zwiebel in feine Ringe schneiden.\nAlles mit Oliven in eine Schüssel geben, Feta darüber bröckeln.\nMit Olivenöl und Salz abschmecken.' },
  { id:'b8', name:'Lachs mit Ofengemüse', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🐟',
    zutaten:[ z(300,'g','Lachsfilet'), z(400,'g','Kartoffeln'), z(3,'Stück','Karotten'), z(1,'Stück','Zitrone'), z(2,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Backofen auf 200 °C vorheizen.\nKartoffeln und Karotten in Spalten schneiden, mit Öl und Salz auf einem Blech verteilen und 20 Minuten backen.\nLachs auf das Gemüse legen und weitere 12 Minuten garen.\nMit Zitronensaft beträufeln und servieren.' },
  { id:'b9', name:'Pfannkuchen mit Apfelmus', kategorie:'Dessert', zeit:20, portionen:2, icon:'🥞',
    zutaten:[ z(200,'g','Mehl'), z(300,'ml','Milch'), z(2,'Stück','Eier'), z(1,'EL','Zucker'), z(200,'g','Apfelmus'), z(10,'g','Butter') ],
    schritte:'Mehl, Milch, Eier und Zucker zu einem glatten Teig verrühren und 10 Minuten ruhen lassen.\nEtwas Butter in einer Pfanne erhitzen und aus dem Teig nacheinander dünne Pfannkuchen backen.\nMit Apfelmus servieren.' },
  { id:'b10', name:'Tomaten-Mozzarella-Brote', kategorie:'Snack', zeit:10, portionen:2, icon:'🍅',
    zutaten:[ z(1,'Stück','Ciabatta'), z(2,'Stück','Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Ciabatta in Scheiben schneiden und kurz toasten.\nTomaten und Mozzarella in Scheiben schneiden und abwechselnd auf die Brote legen.\nMit Basilikum, Olivenöl und Salz vollenden.' },
  { id:'b11', name:'Gemüse-Wraps mit Frischkäse', kategorie:'Snack', zeit:15, portionen:2, icon:'🌯',
    zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(100,'g','Frischkäse'), z(1,'Stück','Paprika'), z(0.5,'Stück','Gurke'), z(100,'g','Eisbergsalat') ],
    schritte:'Paprika und Gurke in feine Streifen, Salat in Stücke schneiden.\nWraps dünn mit Frischkäse bestreichen.\nGemüse darauf verteilen, Seiten einschlagen und fest aufrollen.' }
];
const KATEGORIE_ICONS = { 'Frühstück':'🍳', 'Hauptgericht':'🍽️', 'Suppe':'🍲', 'Salat':'🥗', 'Snack':'🥪', 'Dessert':'🍰' };

/* ---------- Zustand ---------- */
let daten = laden();
function laden(){
  try {
    const roh = localStorage.getItem(SPEICHER_KEY);
    if (roh){
      const d = JSON.parse(roh);
      if (d && Array.isArray(d.rezepte)) return normalisieren(d);
    }
  } catch(e){ /* defekte Daten ignorieren */ }
  return normalisieren({ rezepte: JSON.parse(JSON.stringify(BEISPIEL_REZEPTE)), plan:{}, manuell:[], erledigt:{} });
}
function normalisieren(d){
  d.plan = d.plan || {}; d.manuell = d.manuell || []; d.erledigt = d.erledigt || {};
  return d;
}
function speichern(){ localStorage.setItem(SPEICHER_KEY, JSON.stringify(daten)); }
function rezept(id){ return daten.rezepte.find(r => r.id === id); }
function neueId(){ return 'r' + Date.now().toString(36) + Math.floor(Math.random()*999); }

/* ---------- Helfer ---------- */
function esc(s){ return String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c])); }
function zahl(x){
  if (x == null || isNaN(x)) return '';
  const gerundet = Math.round(x * 10) / 10;
  return (Number.isInteger(gerundet) ? String(gerundet) : gerundet.toFixed(1).replace('.', ','));
}
/* g/kg und ml/l zum Zusammenführen normalisieren */
function normEinheit(menge, einheit){
  if (einheit === 'kg') return { menge: menge * 1000, einheit: 'g' };
  if (einheit === 'l')  return { menge: menge * 1000, einheit: 'ml' };
  return { menge, einheit };
}
function anzeigeMenge(menge, einheit){
  if (einheit === 'g' && menge >= 1000)  return { menge: menge / 1000, einheit: 'kg' };
  if (einheit === 'ml' && menge >= 1000) return { menge: menge / 1000, einheit: 'l' };
  return { menge, einheit };
}
function wochenDaten(){
  const heute = new Date(); heute.setHours(0,0,0,0);
  const wochentag = (heute.getDay() + 6) % 7; // Montag = 0
  const montag = new Date(heute); montag.setDate(heute.getDate() - wochentag);
  return TAGE.map((name, i) => {
    const d = new Date(montag); d.setDate(montag.getDate() + i);
    return { name, datum: d, istHeute: d.getTime() === heute.getTime() };
  });
}
function planKey(tagIdx, slotId){ return tagIdx + '-' + slotId; }

/* ---------- Navigation ---------- */
let aktiveView = 'planer';
const kopfAktion = document.getElementById('kopf-aktion');
const kopfUntertitel = document.getElementById('kopf-untertitel');
const fab = document.getElementById('fab');
document.querySelectorAll('.nav-knopf').forEach(k => {
  k.addEventListener('click', () => wechsleView(k.dataset.view));
});
function wechsleView(view){
  aktiveView = view;
  document.querySelectorAll('.nav-knopf').forEach(k => k.classList.toggle('aktiv', k.dataset.view === view));
  document.querySelectorAll('.view').forEach(v => v.classList.toggle('aktiv', v.id === 'view-' + view));
  fab.hidden = view !== 'rezepte';
  if (view === 'planer'){ kopfUntertitel.textContent = 'Deine Woche auf einen Blick'; kopfAktion.hidden = false; kopfAktion.textContent = 'Woche leeren'; }
  if (view === 'rezepte'){ kopfUntertitel.textContent = 'Deine Rezept-Sammlung'; kopfAktion.hidden = true; }
  if (view === 'liste'){ kopfUntertitel.textContent = 'Alles für deinen Einkauf'; kopfAktion.hidden = false; kopfAktion.textContent = 'Häkchen zurücksetzen'; }
  window.scrollTo({ top: 0 });
}
kopfAktion.addEventListener('click', () => {
  if (aktiveView === 'planer'){
    if (Object.keys(daten.plan).length && confirm('Den ganzen Wochenplan leeren?')){ daten.plan = {}; speichern(); zeigePlaner(); zeigeBadge(); }
  } else if (aktiveView === 'liste'){
    daten.erledigt = {}; daten.manuell.forEach(m => m.erledigt = false); speichern(); zeigeListe();
  }
});

/* ---------- Planer ---------- */
const planRaster = document.getElementById('plan-raster');
function zeigePlaner(){
  const woche = wochenDaten();
  planRaster.innerHTML = woche.map((tag, ti) => {
    const slots = SLOTS.map(slot => {
      const eintrag = daten.plan[planKey(ti, slot.id)];
      const r = eintrag ? rezept(eintrag.rezeptId) : null;
      if (r){
        return `<button type="button" class="slot" data-tag="${ti}" data-slot="${slot.id}">
          <span class="slot-name">${slot.name}</span>
          <span class="slot-gericht">${esc(r.icon || '🍽️')} ${esc(r.name)}</span>
          <span class="slot-meta">${eintrag.portionen} Port. · ${r.zeit} Min.</span>
        </button>`;
      }
      return `<button type="button" class="slot" data-tag="${ti}" data-slot="${slot.id}">
        <span class="slot-name">${slot.name}</span>
        <span class="slot-gericht leer">Noch nichts geplant</span>
        <span class="slot-plus">+</span>
      </button>`;
    }).join('');
    return `<div class="tag-karte${tag.istHeute ? ' heute' : ''}">
      <div class="tag-kopf"><h2>${tag.name}</h2><span class="datum">${tag.datum.toLocaleDateString('de-DE', { day:'numeric', month:'long' })}</span>${tag.istHeute ? '<span class="heute-badge">Heute</span>' : ''}</div>
      ${slots}
    </div>`;
  }).join('');
  planRaster.querySelectorAll('.slot').forEach(s => {
    s.addEventListener('click', () => oeffnePicker(Number(s.dataset.tag), s.dataset.slot));
  });
}

/* ---------- Picker (Gericht wählen) ---------- */
let pickerTag = 0, pickerSlot = 'mittag';
const pickerRahmen = document.getElementById('picker-rahmen');
function oeffnePicker(tagIdx, slotId){
  pickerTag = tagIdx; pickerSlot = slotId;
  const slot = SLOTS.find(s => s.id === slotId);
  document.getElementById('picker-titel').textContent = TAGE[tagIdx] + ' · ' + slot.name;
  document.getElementById('picker-suche').value = '';
  aktualisierePickerAktuell();
  zeigePickerListe('');
  pickerRahmen.hidden = false;
}
function pickerEintrag(){ return daten.plan[planKey(pickerTag, pickerSlot)]; }
function aktualisierePickerAktuell(){
  const box = document.getElementById('picker-aktuell');
  const e = pickerEintrag();
  const r = e ? rezept(e.rezeptId) : null;
  box.hidden = !r;
  if (r){
    document.getElementById('picker-aktuell-name').textContent = (r.icon || '🍽️') + ' ' + r.name;
    document.getElementById('portion-anzeige').textContent = e.portionen + (e.portionen === 1 ? ' Portion' : ' Portionen');
  }
}
function zeigePickerListe(filter){
  const liste = document.getElementById('picker-liste');
  const f = (filter || '').toLowerCase();
  const treffer = daten.rezepte.filter(r =>
    !f || r.name.toLowerCase().includes(f) || r.zutaten.some(zz => zz.name.toLowerCase().includes(f)));
  liste.innerHTML = treffer.length
    ? treffer.map(r => `<button type="button" class="picker-eintrag" data-id="${r.id}">
        <span class="rezept-icon">${esc(r.icon || KATEGORIE_ICONS[r.kategorie] || '🍽️')}</span>
        <span><span class="r-name">${esc(r.name)}</span><span class="r-meta">${esc(r.kategorie)} · ${r.zeit} Min. · ${r.portionen} Portionen</span></span>
      </button>`).join('')
    : '<p class="leer-text">Kein Rezept gefunden.</p>';
  liste.querySelectorAll('.picker-eintrag').forEach(b => {
    b.addEventListener('click', () => {
      const r = rezept(b.dataset.id);
      daten.plan[planKey(pickerTag, pickerSlot)] = { rezeptId: r.id, portionen: r.portionen };
      speichern(); schliesseAlle(); zeigePlaner(); zeigeBadge();
    });
  });
}
document.getElementById('picker-suche').addEventListener('input', e => zeigePickerListe(e.target.value));
document.getElementById('picker-entfernen').addEventListener('click', () => {
  delete daten.plan[planKey(pickerTag, pickerSlot)];
  speichern(); schliesseAlle(); zeigePlaner(); zeigeBadge();
});
document.getElementById('portion-mehr').addEventListener('click', () => aenderePortionen(1));
document.getElementById('portion-weniger').addEventListener('click', () => aenderePortionen(-1));
function aenderePortionen(delta){
  const e = pickerEintrag(); if (!e) return;
  e.portionen = Math.min(24, Math.max(1, e.portionen + delta));
  speichern(); aktualisierePickerAktuell(); zeigePlaner(); zeigeBadge();
}

/* ---------- Rezepte: Liste ---------- */
let rezeptFilterKat = 'Alle';
const filterZeile = document.getElementById('rezept-filter');
function zeigeFilter(){
  const kats = ['Alle', ...new Set(daten.rezepte.map(r => r.kategorie))];
  filterZeile.innerHTML = kats.map(k =>
    `<button type="button" class="chip${k === rezeptFilterKat ? ' aktiv' : ''}" data-kat="${esc(k)}">${esc(k)}</button>`).join('');
  filterZeile.querySelectorAll('.chip').forEach(c => c.addEventListener('click', () => { rezeptFilterKat = c.dataset.kat; zeigeFilter(); zeigeRezepte(); }));
}
function zeigeRezepte(){
  const f = document.getElementById('rezept-suche').value.toLowerCase();
  const liste = document.getElementById('rezept-liste');
  const treffer = daten.rezepte.filter(r =>
    (rezeptFilterKat === 'Alle' || r.kategorie === rezeptFilterKat) &&
    (!f || r.name.toLowerCase().includes(f) || r.zutaten.some(zz => zz.name.toLowerCase().includes(f))));
  liste.innerHTML = treffer.map(r => `<button type="button" class="rezept-karte" data-id="${r.id}">
      <span class="rezept-icon">${esc(r.icon || KATEGORIE_ICONS[r.kategorie] || '🍽️')}</span>
      <span><span class="r-name">${esc(r.name)}</span><span class="r-meta">${esc(r.kategorie)} · ${r.zeit} Min. · ${r.portionen} Portionen · ${r.zutaten.length} Zutaten</span></span>
      <span class="r-pfeil">›</span>
    </button>`).join('');
  document.getElementById('rezept-leer').hidden = treffer.length > 0;
  liste.querySelectorAll('.rezept-karte').forEach(b => b.addEventListener('click', () => oeffneDetail(b.dataset.id)));
}
document.getElementById('rezept-suche').addEventListener('input', zeigeRezepte);

/* ---------- Rezept-Detail ---------- */
let detailId = null, detailPortionen = 2;
const detailRahmen = document.getElementById('detail-rahmen');
function oeffneDetail(id){
  const r = rezept(id); if (!r) return;
  detailId = id; detailPortionen = r.portionen;
  zeigeDetail(); detailRahmen.hidden = false;
}
function zeigeDetail(){
  const r = rezept(detailId); if (!r) return;
  document.getElementById('detail-titel').textContent = (r.icon || '🍽️') + ' ' + r.name;
  const faktor = detailPortionen / r.portionen;
  const zutaten = r.zutaten.map(zz => {
    const menge = zz.menge == null ? '' : zahl(zz.menge * faktor);
    return `<li>${menge ? '<strong>' + menge + (zz.einheit ? ' ' + esc(zz.einheit) : '') + '</strong> ' : ''}${esc(zz.name)}</li>`;
  }).join('');
  const schritte = (r.schritte || '').split('\n').map(s => s.trim()).filter(Boolean);
  document.getElementById('detail-inhalt').innerHTML = `
    <div class="detail-meta">
      <span>${esc(r.kategorie)}</span><span>⏱ ${r.zeit} Minuten</span>
      <span>👥 <button type="button" class="mini-knopf" id="d-weniger" aria-label="Weniger Portionen">−</button> ${detailPortionen} Portionen <button type="button" class="mini-knopf" id="d-mehr" aria-label="Mehr Portionen">+</button></span>
    </div>
    <h3>Zutaten</h3><ul>${zutaten}</ul>
    ${schritte.length ? '<h3>Zubereitung</h3><ol>' + schritte.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : ''}`;
  document.getElementById('d-mehr').addEventListener('click', () => { detailPortionen = Math.min(24, detailPortionen + 1); zeigeDetail(); });
  document.getElementById('d-weniger').addEventListener('click', () => { detailPortionen = Math.max(1, detailPortionen - 1); zeigeDetail(); });
}
document.getElementById('detail-bearbeiten').addEventListener('click', () => { detailRahmen.hidden = true; oeffneFormular(detailId); });
document.getElementById('detail-loeschen').addEventListener('click', () => {
  const r = rezept(detailId); if (!r) return;
  if (!confirm('Rezept „' + r.name + '“ wirklich löschen? Es wird auch aus dem Wochenplan entfernt.')) return;
  daten.rezepte = daten.rezepte.filter(x => x.id !== detailId);
  Object.keys(daten.plan).forEach(k => { if (daten.plan[k].rezeptId === detailId) delete daten.plan[k]; });
  speichern(); detailRahmen.hidden = true; zeigeRezepte(); zeigeFilter(); zeigePlaner(); zeigeBadge();
});

/* ---------- Rezept-Formular ---------- */
let formularId = null;
const formularRahmen = document.getElementById('formular-rahmen');
fab.addEventListener('click', () => oeffneFormular(null));
function zutatZeile(zz){
  const optionen = EINHEITEN.map(e => `<option value="${e}"${zz && zz.einheit === e ? ' selected' : ''}>${e || '–'}</option>`).join('');
  return `<div class="zutat-zeile">
    <input type="number" class="z-menge" step="any" min="0" placeholder="Menge" value="${zz && zz.menge != null ? zz.menge : ''}">
    <select class="z-einheit">${optionen}</select>
    <input type="text" class="z-name" placeholder="Zutat" maxlength="60" value="${zz ? esc(zz.name) : ''}">
    <button type="button" class="z-weg" aria-label="Zutat entfernen">✕</button>
  </div>`;
}
function oeffneFormular(id){
  formularId = id;
  const r = id ? rezept(id) : null;
  document.getElementById('formular-titel').textContent = r ? 'Rezept bearbeiten' : 'Neues Rezept';
  document.getElementById('f-name').value = r ? r.name : '';
  document.getElementById('f-kategorie').value = r ? r.kategorie : 'Hauptgericht';
  document.getElementById('f-zeit').value = r ? r.zeit : 30;
  document.getElementById('f-portionen').value = r ? r.portionen : 2;
  document.getElementById('f-schritte').value = r ? (r.schritte || '') : '';
  const box = document.getElementById('f-zutaten');
  box.innerHTML = (r ? r.zutaten : [null, null, null]).map(zutatZeile).join('');
  bindeZutatLoeschen();
  formularRahmen.hidden = false;
}
function bindeZutatLoeschen(){
  document.querySelectorAll('#f-zutaten .z-weg').forEach(b => {
    b.onclick = () => { b.closest('.zutat-zeile').remove(); };
  });
}
document.getElementById('f-zutat-plus').addEventListener('click', () => {
  document.getElementById('f-zutaten').insertAdjacentHTML('beforeend', zutatZeile(null));
  bindeZutatLoeschen();
});
document.getElementById('rezept-form').addEventListener('submit', e => {
  e.preventDefault();
  const name = document.getElementById('f-name').value.trim();
  if (!name) return;
  const zutaten = [];
  document.querySelectorAll('#f-zutaten .zutat-zeile').forEach(zeile => {
    const zname = zeile.querySelector('.z-name').value.trim();
    if (!zname) return;
    const mengeRoh = zeile.querySelector('.z-menge').value;
    zutaten.push({ menge: mengeRoh === '' ? null : parseFloat(mengeRoh.replace(',', '.')), einheit: zeile.querySelector('.z-einheit').value, name: zname });
  });
  if (!zutaten.length){ alert('Bitte mindestens eine Zutat eintragen.'); return; }
  const kategorie = document.getElementById('f-kategorie').value;
  const datenObj = {
    name, kategorie,
    zeit: Math.max(1, parseInt(document.getElementById('f-zeit').value, 10) || 30),
    portionen: Math.max(1, parseInt(document.getElementById('f-portionen').value, 10) || 2),
    zutaten,
    schritte: document.getElementById('f-schritte').value.trim(),
    icon: KATEGORIE_ICONS[kategorie] || '🍽️'
  };
  if (formularId){
    Object.assign(rezept(formularId), datenObj);
  } else {
    daten.rezepte.push(Object.assign({ id: neueId() }, datenObj));
  }
  speichern(); formularRahmen.hidden = true;
  zeigeFilter(); zeigeRezepte(); zeigePlaner(); zeigeBadge();
});

/* ---------- Einkaufsliste ---------- */
function sammleEinkauf(){
  const sammlung = new Map();
  Object.values(daten.plan).forEach(eintrag => {
    const r = rezept(eintrag.rezeptId); if (!r) return;
    const faktor = eintrag.portionen / r.portionen;
    r.zutaten.forEach(zz => {
      if (zz.menge == null){
        const key = zz.name.toLowerCase() + '|';
        if (!sammlung.has(key)) sammlung.set(key, { name: zz.name, menge: null, einheit: zz.einheit || '', gang: gangFuer(zz.name) });
        return;
      }
      const norm = normEinheit(zz.menge * faktor, zz.einheit || '');
      const key = zz.name.toLowerCase() + '|' + norm.einheit;
      if (sammlung.has(key)) sammlung.get(key).menge += norm.menge;
      else sammlung.set(key, { name: zz.name, menge: norm.menge, einheit: norm.einheit, gang: gangFuer(zz.name) });
    });
  });
  return [...sammlung.values()];
}
function zeigeListe(){
  const inhalt = document.getElementById('einkaufs-inhalt');
  const artikel = sammleEinkauf();
  const gesamt = artikel.length + daten.manuell.length;
  const offen = artikel.filter(a => !daten.erledigt[autoKey(a)]).length + daten.manuell.filter(m => !m.erledigt).length;
  if (!gesamt){
    inhalt.innerHTML = '<p class="leer-text">Deine Liste ist leer.<br>Plane Gerichte im Wochenplaner oder füge unten selbst etwas hinzu.</p>';
    zeigeBadge(); return;
  }
  let html = `<p class="liste-fortschritt">${gesamt - offen} von ${gesamt} Artikeln abgehakt</p>`;
  GAENGE.forEach(gang => {
    const gruppe = artikel.filter(a => a.gang === gang);
    const manuelle = daten.manuell.filter(m => m.gang === gang);
    if (!gruppe.length && !manuelle.length) return;
    html += `<div class="gang-gruppe"><h3>${gangIcon(gang)} ${gang}</h3>`;
    gruppe.sort((a, b) => a.name.localeCompare(b.name, 'de')).forEach(a => {
      const key = autoKey(a);
      const anzeige = a.menge == null ? null : anzeigeMenge(a.menge, a.einheit);
      html += `<label class="eintrag${daten.erledigt[key] ? ' fertig' : ''}">
        <input type="checkbox" data-auto="${esc(key)}"${daten.erledigt[key] ? ' checked' : ''}>
        <span class="e-text">${anzeige ? '<span class="e-menge">' + zahl(anzeige.menge) + (anzeige.einheit ? ' ' + esc(anzeige.einheit) : '') + '</span> ' : ''}${esc(a.name)}</span>
      </label>`;
    });
    manuelle.forEach(m => {
      html += `<div class="eintrag${m.erledigt ? ' fertig' : ''}">
        <input type="checkbox" data-manuell="${m.id}"${m.erledigt ? ' checked' : ''}>
        <span class="e-text">${m.menge ? '<span class="e-menge">' + esc(m.menge) + '</span> ' : ''}${esc(m.name)}</span>
        <button type="button" class="e-loeschen" data-loeschen="${m.id}" aria-label="Eintrag löschen">✕</button>
      </div>`;
    });
    html += '</div>';
  });
  inhalt.innerHTML = html;
  inhalt.querySelectorAll('input[data-auto]').forEach(cb => cb.addEventListener('change', () => {
    if (cb.checked) daten.erledigt[cb.dataset.auto] = true; else delete daten.erledigt[cb.dataset.auto];
    speichern(); zeigeListe();
  }));
  inhalt.querySelectorAll('input[data-manuell]').forEach(cb => cb.addEventListener('change', () => {
    const m = daten.manuell.find(x => x.id === cb.dataset.manuell);
    if (m){ m.erledigt = cb.checked; speichern(); zeigeListe(); }
  }));
  inhalt.querySelectorAll('[data-loeschen]').forEach(b => b.addEventListener('click', () => {
    daten.manuell = daten.manuell.filter(x => x.id !== b.dataset.loeschen);
    speichern(); zeigeListe();
  }));
}
function autoKey(a){ return 'auto:' + a.name.toLowerCase() + '|' + a.einheit; }
function gangIcon(gang){
  return { 'Obst & Gemüse':'🥦', 'Fleisch & Fisch':'🍗', 'Kühlregal':'🧀', 'Trockenwaren':'🥫', 'Sonstiges':'🧺' }[gang] || '•';
}
document.getElementById('manuell-form').addEventListener('submit', e => {
  e.preventDefault();
  const nameFeld = document.getElementById('manuell-name');
  const name = nameFeld.value.trim(); if (!name) return;
  daten.manuell.push({ id: neueId(), name, menge: document.getElementById('manuell-menge').value.trim(), gang: gangFuer(name), erledigt: false });
  nameFeld.value = ''; document.getElementById('manuell-menge').value = '';
  speichern(); zeigeListe();
});
document.getElementById('abgehakte-loeschen').addEventListener('click', () => {
  daten.erledigt = {};
  daten.manuell = daten.manuell.filter(m => !m.erledigt);
  speichern(); zeigeListe();
});
function zeigeBadge(){
  const artikel = sammleEinkauf();
  const offen = artikel.filter(a => !daten.erledigt[autoKey(a)]).length + daten.manuell.filter(m => !m.erledigt).length;
  const badge = document.getElementById('listen-badge');
  badge.hidden = offen === 0; badge.textContent = offen;
}

/* ---------- Sheets schließen ---------- */
function schliesseAlle(){ pickerRahmen.hidden = true; detailRahmen.hidden = true; formularRahmen.hidden = true; }
document.querySelectorAll('[data-schliessen]').forEach(b => b.addEventListener('click', schliesseAlle));
[pickerRahmen, detailRahmen, formularRahmen].forEach(r => {
  r.addEventListener('click', e => { if (e.target === r) schliesseAlle(); });
});

/* ---------- Start ---------- */
zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge(); wechsleView('planer');
if ('serviceWorker' in navigator){
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
