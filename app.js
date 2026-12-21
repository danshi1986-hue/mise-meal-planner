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
const GAENGE = ['Obst & Gemüse','Fleisch & Fisch','Milch & Käse','Brot & Backwaren','Tiefkühl','Gewürze & Saucen','Getränke','Snacks & Süßes','Haushalt','Trockenwaren','Sonstiges'];
const EINHEITEN = ['','g','kg','ml','l','Stück','EL','TL','Prise','Dose','Packung','Scheiben','Bund','Zehen'];
const SPEICHER_KEY = 'mise-daten-v1';
/* Seed-Version der mitgelieferten Rezepte: Bei Erhöhung werden neue Preset-Rezepte
   bei bestehenden Installationen per ID nachgefüllt (eigene Rezepte und Plan bleiben unberührt). */
const SEED_VERSION = 5;
const ALT_PRESET_IDS = ['b1','b2','b3','b4','b5','b6','b7','b8','b9','b10','b11'];

/* Zutaten bestimmten Gängen zuordnen (eigene Zuordnung) */
const ZUTAT_AUSNAHMEN = {
  'eiweißpulver': 'Trockenwaren', 'porridge apfel-zimt (fertigprodukt)': 'Trockenwaren',
  'passierte tomaten':'Trockenwaren','gehackte tomaten':'Trockenwaren','tomatenmark':'Trockenwaren',
  'kokosmilch':'Trockenwaren','kichererbsen':'Trockenwaren','kidneybohnen':'Trockenwaren',
  'weiße bohnen':'Trockenwaren','mais':'Trockenwaren','oliven':'Trockenwaren','apfelmus':'Trockenwaren',
  'milchreis':'Trockenwaren','gemüsebrühe':'Trockenwaren','erdnussbutter':'Snacks & Süßes',
  'honig':'Snacks & Süßes','eisbergsalat':'Obst & Gemüse','frischkäse':'Milch & Käse',
  'paprikapulver':'Gewürze & Saucen','chiliflocken':'Gewürze & Saucen','chilipulver':'Gewürze & Saucen',
  'kürbiskerne':'Trockenwaren','kürbiskern':'Trockenwaren','tortilla-chips':'Snacks & Süßes',
  'gouda':'Milch & Käse','pizzateig':'Brot & Backwaren'
};
/* Reihenfolge ist wichtig: Die erste passende Gruppe gewinnt. Deshalb stehen
   frische Gruppen vor Gewürzen/Getränken (z. B. „Weintrauben“ vor „Wein“,
   „Weinessig“ wird über „Essig“ bei den Gewürzen gefangen, nicht bei Getränken). */
const GANG_REGELN = [
  ['Obst & Gemüse', ['apfel','äpfel','banane','tomate','gurke','paprika','zucchini','kartoffel','zwiebel','karotte','möhre','brokkoli','salat','zitrone','knoblauch','basilikum','schnittlauch','petersilie','avocado','spinat','lauch','sellerie','ingwer','champignon','pilz','erbse','bohne','kürbis','aubergine','radieschen','feldsalat','rucola','birne','orange','beere','traube','melone','kiwi','mango','pfirsich','chili','limette','feige','fenchel','pastinake','rote bete','weißkohl','rotkohl','chinakohl','wirsing','grünkohl','rosenkohl','blumenkohl','kohlrabi','rettich','schalotte','mangold','kresse','dill','koriander','minze','artischocke','kirsche','sprossen','pak choi','zuckerschote','edamame','frühlingszwiebel','stangensellerie','heidelbeere','granatapfel','zwiebel','spargel','ananas']],
  ['Fleisch & Fisch', ['hähnchen','huhn','rind','schwein','hack','wurst','schinken','speck','lachs','fisch','thunfisch','garnele','pute','schnitzel','fleisch','forelle','kabeljau','seelachs','bratwurst','würst','salami','leberwurst','lamm','kalb','chorizo','pancetta','muschel','matjes','hering','zander','dorade','sardine','sardelle','kassler']],
  ['Tiefkühl', ['tiefkühl','gefroren','tk-','fischstäbchen','speiseeis','vanilleeis','schokoeis','eiscreme','tiefkühlpizza','pommes']],
  ['Milch & Käse', ['milch','käse','feta','mozzarella','parmesan','joghurt','butter','eier','eigelb','eiweiß','frischkäse','sahne','quark','skyr','mascarpone','hüttenkäse','schmand','crème','ricotta','halloumi','tofu','pecorino','camembert','cheddar','hummus','gnocchi','maultasche','tortellini','rahm','buttermilch','kefir']],
  ['Brot & Backwaren', ['brot','brötchen','baguette','ciabatta','toast','wrap','tortilla','croissant','pita','fladenbrot','brezel','knäckebrot','zwieback','pumpernickel','semmel','focaccia','laugengebäck','blätterteig']],
  ['Gewürze & Saucen', ['salz','pfeffer','zimt','paprikapulver','curry','kreuzkümmel','muskat','oregano','thymian','gewürz','senf','essig','balsamico','olivenöl','sonnenblumenöl','rapsöl','öl','sojasoße','fischsoße','ketchup','mayonnaise','pesto','kapern','harissa','brühe','chiliflocken','chilipulver','cayenne','kurkuma','kardamom','lorbeer','majoran','tahini','sriracha','tabasco','meerrettich','wasabi','miso','worcester','kümmel']],
  ['Getränke', ['wein','bier','saft','sekt','prosecco','cola','limonade','wasser','kaffee','tee','espresso','schnaps','likör','whisky','wodka','gin','aperol','eistee','kombucha']],
  ['Snacks & Süßes', ['schokolade','kuvertüre','keks','chips','gummibär','bonbon','marmelade','konfitüre','nutella','nougat','ahornsirup','sirup','löffelbiskuit','waffel','popcorn','fruchtgummi','lakritz','schokoriegel','müsliriegel']],
  ['Haushalt', ['küchenpapier','spülmittel','alufolie','frischhaltefolie','backpapier','müllbeutel','serviette','kerze','waschmittel','putzmittel','schwamm','geschirrspül','toilettenpapier','taschentücher','batterie','glühbirne','hundefutter','katzenfutter']],
  ['Trockenwaren', ['mehl','zucker','reis','nudel','haferflocke','linse','couscous','bulgur','quinoa','backpulver','stärke','paniermehl','müsli','cornflakes','kakao','hefe','vanille','spätzle','mandel','walnuss','haselnuss','nüsse','pinienkern','sonnenblumenkern','kürbiskern','sesam','erdnuss','rosine','dattel','kokos','leinsamen','chiasamen','nori','gelatine','grieß','sauerkraut','polenta','hirse']]
];
/* ---------- Eigene Slots, Gang-Reihenfolge, Design, Kalorien-Ziel (Runde 3) ----------
   Die festen SLOTS/GAENGE bleiben der Standard. Sobald der Nutzer in den
   Einstellungen eigene Slots oder eine eigene Gang-Reihenfolge speichert,
   gelten diese (daten.einstellungen.slots / .gangReihenfolge). */
const SLOT_UHRZEITEN = { fruehstueck: '07:30', mittag: '12:30', abend: '18:30', snack: '15:00' };
function aktiveSlots(){
  const eigene = (daten && daten.einstellungen && Array.isArray(daten.einstellungen.slots) && daten.einstellungen.slots.length)
    ? daten.einstellungen.slots : null;
  const basis = eigene || SLOTS;
  return basis.map(s => ({ id: s.id, name: s.name, uhrzeit: s.uhrzeit || SLOT_UHRZEITEN[s.id] || '' }));
}
function aktiveGaenge(){
  const eigene = (daten && daten.einstellungen && Array.isArray(daten.einstellungen.gangReihenfolge)) ? daten.einstellungen.gangReihenfolge : [];
  const gueltig = eigene.filter(g => GAENGE.includes(g));
  GAENGE.forEach(g => { if (!gueltig.includes(g)) gueltig.push(g); });
  return gueltig;
}
function designModus(){
  const d = daten && daten.einstellungen && daten.einstellungen.design;
  return ['hell', 'dunkel', 'system'].includes(d) ? d : 'system';
}
function kalorienZiel(){
  const k = (daten && daten.einstellungen && daten.einstellungen.kalorienZiel) || null;
  if (!k || !(k.min > 0) || !(k.max >= k.min)) return null;
  return { min: k.min, max: k.max };
}
/* Enthält ein Backup-/Code-Objekt ein Lager? (Runde 3, Fehler 12) */
function backupEnthaeltLager(g){
  return !!(g && g.lager && typeof g.lager === 'object' && !Array.isArray(g.lager));
}
function gangFuer(name){
  const n = (name || '').toLowerCase().trim();
  if (n === 'ei' || n.startsWith('ei ')) return 'Milch & Käse';
  if (ZUTAT_AUSNAHMEN[n]) return ZUTAT_AUSNAHMEN[n];
  for (const [gang, woerter] of GANG_REGELN){
    if (woerter.some(w => n.includes(w))) return gang;
  }
  return 'Sonstiges';
}

/* ---------- wochenessen-v19: Nudel-Zusammenführung, Ernährung- und
   Geräte-Mehrfachauswahl ---------- */
/* Chanties Regel: „Nudeln bleiben Nudeln“ – alle italienischen
   Pasta-Formen sind EINE Zutat „Nudeln“; für chinesische Gerichte
   gibt es nur „Chinanudeln“ (auch Mie-/Ramen-/Reis-/Glasnudeln
   laufen darunter). Die Map dient der Migration gespeicherter
   Rezepte und Lager-Bestände (alte Namen → Sammel-Zutat). */
const NUDEL_SAMMEL = {
  'spaghetti': 'nudeln', 'penne': 'nudeln', 'fusilli': 'nudeln', 'makkaroni': 'nudeln',
  'tagliatelle': 'nudeln', 'bandnudeln': 'nudeln', 'lasagneplatten': 'nudeln', 'suppennudeln': 'nudeln',
  'mie-nudeln': 'chinanudeln', 'ramen-nudeln': 'chinanudeln', 'reisnudeln': 'chinanudeln', 'glasnudeln': 'chinanudeln'
};
function sammelZutat(name){
  return NUDEL_SAMMEL[(name || '').toLowerCase().trim()] || null;
}
/* Ernährungs-Kriterien (Mehrfachauswahl in den Einstellungen):
   Ein Rezept muss ALLE gewählten Kriterien erfüllen. */
const ERNAEHRUNG_MODI = ['vegetarisch', 'vegan', 'glutenfrei', 'laktosefrei', 'nussfrei', 'lowcarb'];
const ERNAEHRUNG_LABELS = { vegetarisch: 'Vegetarisch', vegan: 'Vegan', glutenfrei: 'Glutenfrei', laktosefrei: 'Laktosefrei', nussfrei: 'Nussfrei', lowcarb: 'Low Carb' };
function aktiveErnaehrungen(){
  const a = daten && daten.einstellungen && daten.einstellungen.ernaehrungen;
  return Array.isArray(a) ? ERNAEHRUNG_MODI.filter(m => a.includes(m)) : [];
}
/* Küchen-Geräte (Mehrfachauswahl in den Einstellungen). Jedes Rezept
   trägt sein benötigtes Gerät; „keins“ (z. B. Salate, belegte Brote)
   ist kein Gerät und geht immer. Standard ist Chanties bisherige
   Auswahl: Herd, Backofen, Airfryer. */
const GERAETE = [
  { id: 'herd', name: 'Herd' }, { id: 'backofen', name: 'Backofen' },
  { id: 'airfryer', name: 'Airfryer' }, { id: 'mikrowelle', name: 'Mikrowelle' },
  { id: 'grill', name: 'Grill' }, { id: 'toaster', name: 'Toaster' },
  { id: 'wasserkocher', name: 'Wasserkocher' }
];
const GERAET_STANDARD = ['herd', 'backofen', 'airfryer'];
function istGeraet(g){ return g === 'keins' || GERAETE.some(x => x.id === g); }
function geraetName(g){
  if (g === 'keins') return 'Kein Gerät';
  const e = GERAETE.find(x => x.id === g);
  return e ? e.name : g;
}
function aktiveGeraete(){
  const a = daten && daten.einstellungen && daten.einstellungen.geraete;
  return Array.isArray(a) ? GERAETE.map(g => g.id).filter(id => a.includes(id)) : GERAET_STANDARD.slice();
}
/* Gerät aus den Zubereitungs-Schritten ableiten (für Rezepte ohne
   gesetztes Gerät, z. B. ältere eigene Rezepte): Das „speziellste“
   benötigte Gerät gewinnt (Airfryer/Mikrowelle vor Backofen vor
   Herd) – wer nur den Herd auswählt, bekommt kein Ofengericht. */
function geraetAusSchritten(schritte){
  const t = (schritte || '').toLowerCase();
  if (/airfryer|heißluftfritteuse/.test(t)) return 'airfryer';
  if (t.includes('mikrowelle')) return 'mikrowelle';
  if (/backofen|im ofen|ofen vorheizen|auflaufform|backblech|backform|\d+\s*°c|grillfunktion|überbacken|ofenfest/.test(t)) return 'backofen';
  if (/pfanne|topf|herd|kochen|köcheln|braten|dünsten|schmoren|salzwasser|erhitzen|aufkochen|garen|rösten|pochieren|blanchieren|stocken/.test(t)) return 'herd';
  return 'keins';
}
function rezeptGeraet(r){
  if (r && istGeraet(r.geraet)) return r.geraet;
  return geraetAusSchritten(r && r.schritte);
}

/* ---------- Beispiel-Rezepte (eigene, einfache Gerichte) ---------- */
function z(menge, einheit, name){ return { menge, einheit, name }; }
const BEISPIEL_REZEPTE = [
  { id:'b1', name:'Porridge mit Apfel & Zimt', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🥣',
    geraet:'herd', zutaten:[ z(130,'g','Porridge Apfel-Zimt (Fertigprodukt)'), z(400,'ml','Protein-Milch') ],
    schritte:'Protein-Milch in einem Topf auf dem Herd erhitzen (nicht kochen).\nDas Porridge-Fertigprodukt einrühren und nach Packungsangabe quellen lassen.\nWarm servieren – das Fertigprodukt bringt Apfel und Zimt schon mit.' },
  { id:'b2', name:'Rührei auf Vollkornbrot', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🍳',
    geraet:'herd', zutaten:[ z(4,'Stück','Eier'), z(4,'Scheiben','Vollkornbrot'), z(10,'g','Butter'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Eier mit Salz verquirlen.\nButter in einer Pfanne schmelzen, Eier dazugeben und bei mittlerer Hitze stocken lassen, dabei vorsichtig rühren.\nAuf geröstetem Vollkornbrot anrichten und mit Schnittlauch bestreuen.' },
  { id:'b3', name:'Nudeln mit Tomatensoße', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(2,'EL','Olivenöl'), z(30,'g','Parmesan'), z(1,'Bund','Basilikum') ],
    schritte:'Nudeln in Salzwasser bissfest garen.\nZwiebel und Knoblauch fein hacken und in Olivenöl glasig dünsten.\nPassierte Tomaten dazugeben, salzen und 10 Minuten köcheln lassen.\nNudeln mit der Soße mischen, mit Parmesan und Basilikum servieren.' },
  { id:'b4', name:'Kartoffel-Gemüse-Pfanne', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥘',
    geraet:'herd', zutaten:[ z(600,'g','Kartoffeln'), z(2,'Stück','Paprika'), z(1,'Stück','Zucchini'), z(1,'Stück','Zwiebel'), z(2,'EL','Olivenöl'), z(1,'TL','Paprikapulver'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln schälen, in kleine Würfel schneiden und in Salzwasser 8 Minuten vorkochen.\nPaprika, Zucchini und Zwiebel in Stücke schneiden.\nAlles in Olivenöl ca. 12 Minuten braten, mit Paprikapulver und Salz würzen.' },
  { id:'b5', name:'Hähnchen mit Reis & Brokkoli', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍗',
    geraet:'herd', zutaten:[ z(300,'g','Hähnchenbrust'), z(160,'g','Reis'), z(300,'g','Brokkoli'), z(3,'EL','Sojasoße'), z(1,'EL','Olivenöl') ],
    schritte:'Reis nach Packungsangabe garen.\nBrokkoli in Röschen teilen und 5 Minuten in Salzwasser garen.\nHähnchen in Streifen schneiden, in Öl rundum anbraten und mit Sojasoße ablöschen.\nAlles zusammen anrichten.' },
  { id:'b6', name:'Rote Linsensuppe', kategorie:'Suppe', zeit:25, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(200,'g','Rote Linsen'), z(2,'Stück','Karotten'), z(2,'Stück','Kartoffeln'), z(1,'Stück','Zwiebel'), z(1000,'ml','Gemüsebrühe'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel, Karotten und Kartoffeln klein würfeln.\nIn Olivenöl kurz andünsten, Linsen und Brühe dazugeben.\nEtwa 18 Minuten köcheln lassen, bis die Linsen zerfallen. Nach Wunsch pürieren und salzen.' },
  { id:'b7', name:'Griechischer Bauernsalat', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    geraet:'keins', zutaten:[ z(3,'Stück','Tomaten'), z(1,'Stück','Gurke'), z(150,'g','Feta'), z(1,'Stück','Rote Zwiebel'), z(80,'g','Oliven'), z(3,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Tomaten und Gurke in grobe Stücke schneiden.\nRote Zwiebel in feine Ringe schneiden.\nAlles mit Oliven in eine Schüssel geben, Feta darüber bröckeln.\nMit Olivenöl und Salz abschmecken.' },
  { id:'b8', name:'Lachs mit Ofengemüse', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🐟',
    geraet:'backofen', zutaten:[ z(300,'g','Lachsfilet'), z(400,'g','Kartoffeln'), z(3,'Stück','Karotten'), z(1,'Stück','Zitrone'), z(2,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Backofen auf 200 °C vorheizen.\nKartoffeln und Karotten in Spalten schneiden, mit Öl und Salz auf einem Blech verteilen und 20 Minuten backen.\nLachs auf das Gemüse legen und weitere 12 Minuten garen.\nMit Zitronensaft beträufeln und servieren.' },
  { id:'b9', name:'Pfannkuchen mit Apfelmus', kategorie:'Dessert', zeit:20, portionen:2, icon:'🥞',
    geraet:'herd', zutaten:[ z(200,'g','Mehl'), z(300,'ml','Milch'), z(2,'Stück','Eier'), z(1,'EL','Zucker'), z(200,'g','Apfelmus'), z(10,'g','Butter') ],
    schritte:'Mehl, Milch, Eier und Zucker zu einem glatten Teig verrühren und 10 Minuten ruhen lassen.\nEtwas Butter in einer Pfanne erhitzen und aus dem Teig nacheinander dünne Pfannkuchen backen.\nMit Apfelmus servieren.' },
  { id:'b10', name:'Tomaten-Mozzarella-Brote', kategorie:'Snack', zeit:10, portionen:2, icon:'🍅',
    geraet:'backofen', zutaten:[ z(1,'Stück','Ciabatta'), z(2,'Stück','Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Ciabatta in Scheiben schneiden und in einer trockenen Pfanne oder im Backofen kurz rösten.\nTomaten und Mozzarella in Scheiben schneiden und abwechselnd auf die Brote legen.\nMit Basilikum, Olivenöl und Salz vollenden.' },
  { id:'b11', name:'Gemüse-Wraps mit Frischkäse', kategorie:'Snack', zeit:15, portionen:2, icon:'🌯',
    geraet:'keins', zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(100,'g','Frischkäse'), z(1,'Stück','Paprika'), z(0.5,'Stück','Gurke'), z(100,'g','Eisbergsalat') ],
    schritte:'Paprika und Gurke in feine Streifen, Salat in Stücke schneiden.\nWraps dünn mit Frischkäse bestreichen.\nGemüse darauf verteilen, Seiten einschlagen und fest aufrollen.' },
  { id:'b13', name:'Joghurt-Bowl mit Cornflakes', kategorie:'Frühstück', zeit:5, portionen:2, icon:'🥣',
    geraet:'keins', zutaten:[ z(300,'g','Griechischer Joghurt'), z(60,'g','Cornflakes'), z(1,'Stück','Banane'), z(80,'g','Blaubeeren'), z(1,'EL','Honig') ],
    schritte:'Joghurt auf zwei Schüsseln verteilen.\nBanane in Scheiben schneiden und mit den Blaubeeren darauf anrichten.\nCornflakes darüberstreuen und mit Honig beträufeln.' },
  { id:'b14', name:'Avocado-Brot mit Ei', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🥑',
    geraet:'herd', zutaten:[ z(4,'Scheiben','Vollkornbrot'), z(1,'Stück','Avocado'), z(2,'Stück','Eier'), z(0.5,'Stück','Zitrone'), z(1,'Prise','Salz'), z(1,'Prise','Chiliflocken') ],
    schritte:'Die Eier in kochendem Wasser etwa 7 Minuten wachsweich garen, abschrecken und pellen.\nAvocado mit einer Gabel zerdrücken, mit Zitronensaft und Salz würzen.\nBrot in einer trockenen Pfanne oder im Backofen rösten, mit Avocado bestreichen und je ein halbiertes Ei darauflegen. Mit Chiliflocken bestreuen.' },
  { id:'b16', name:'Käse-Schinken-Omelett', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍳',
    geraet:'herd', zutaten:[ z(4,'Stück','Eier'), z(50,'ml','Milch'), z(60,'g','Kochschinken'), z(40,'g','Geriebener Käse'), z(10,'g','Butter'), z(1,'EL','Schnittlauch') ],
    schritte:'Eier mit Milch und einer Prise Salz verquirlen.\nButter in einer Pfanne schmelzen, Eier hineingeben und bei mittlerer Hitze stocken lassen.\nSchinkenwürfel und Käse auf eine Hälfte geben, Omelett zusammenklappen und kurz weiterbraten. Mit Schnittlauch bestreuen.' },
  { id:'b17', name:'Beeren-Smoothie', kategorie:'Frühstück', zeit:5, portionen:2, icon:'🥤',
    geraet:'keins', zutaten:[ z(200,'g','Beeren'), z(1,'Stück','Banane'), z(250,'ml','Milch'), z(20,'g','Chiasamen'), z(1,'EL','Honig') ],
    schritte:'Chiasamen kurz in der Milch quellen lassen, dann alle Zutaten in einen Mixer geben.\nEtwa 1 Minute fein pürieren, bis der Smoothie cremig ist.\nIn Gläser füllen und sofort trinken.' },
  { id:'b18', name:'Quark mit Honig, Walnüssen & Birne', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🍐',
    geraet:'keins', zutaten:[ z(250,'g','Magerquark'), z(2,'EL','Honig'), z(30,'g','Walnüsse'), z(1,'Stück','Birne'), z(1,'TL','Zimt'), z(2,'EL','Milch') ],
    schritte:'Quark mit Milch und Zimt glatt rühren.\nBirne waschen und in Spalten oder Würfel schneiden.\nQuark in Schüsseln geben, Birne und grob gehackte Walnüsse darauf verteilen und mit Honig beträufeln.' },
  { id:'b19', name:'Bauernfrühstück', kategorie:'Frühstück', zeit:25, portionen:2, icon:'🥔',
    geraet:'herd', zutaten:[ z(400,'g','Kartoffeln'), z(3,'Stück','Eier'), z(60,'g','Speck'), z(1,'Stück','Zwiebel'), z(10,'g','Butter'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Scheiben schneiden und in Salzwasser etwa 8 Minuten vorkochen.\nSpeck und Zwiebel würfeln und in einer großen Pfanne knusprig braten, Kartoffeln dazugeben und goldbraun rösten.\nEier verquirlen, darüber gießen und stocken lassen. Mit Schnittlauch bestreuen.' },
  { id:'b20', name:'Nudeln Bolognese', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🍝',
    geraet:'herd', zutaten:[ z(400,'g','Nudeln'), z(400,'g','Rinderhack'), z(1,'Stück','Zwiebel'), z(2,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(2,'Zehen','Knoblauch'), z(400,'g','Passierte Tomaten'), z(1,'EL','Tomatenmark'), z(100,'ml','Rotwein'), z(2,'EL','Olivenöl'), z(40,'g','Parmesan') ],
    schritte:'Zwiebel, Karotten, Sellerie und Knoblauch fein würfeln und in Olivenöl andünsten.\nHackfleisch dazugeben und krümelig anbraten, Tomatenmark unterrühren und mit Rotwein ablöschen.\nPassierte Tomaten dazugeben, salzen und etwa 25 Minuten leise köcheln lassen.\nNudeln bissfest garen und mit der Soße und Parmesan servieren.' },
  { id:'b21', name:'Lasagne Bolognese', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🍝',
    geraet:'backofen', zutaten:[ z(250,'g','Nudeln'), z(500,'g','Rinderhack'), z(500,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(500,'ml','Milch'), z(40,'g','Butter'), z(40,'g','Mehl'), z(100,'g','Geriebener Käse'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch andünsten, Hack anbraten, passierte Tomaten dazugeben und 15 Minuten köcheln lassen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine cremige Béchamel entsteht. Mit Salz und Muskat würzen.\nHacksoße, Nudelplatten und Béchamel abwechselnd in eine Auflaufform schichten, mit Käse abschließen.\nBei 200 °C etwa 35 Minuten backen und kurz ruhen lassen.' },
  { id:'b22', name:'Nudeln Arrabbiata', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌶️',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(400,'g','Passierte Tomaten'), z(3,'Zehen','Knoblauch'), z(1,'Stück','Chili'), z(2,'EL','Olivenöl'), z(0.5,'Bund','Petersilie'), z(1,'Prise','Salz') ],
    schritte:'Knoblauch in Scheiben und Chili in feine Ringe schneiden, in Olivenöl kurz andünsten.\nPassierte Tomaten dazugeben, salzen und 12 Minuten köcheln lassen.\nNudeln bissfest garen, in die Soße geben und kurz durchschwenken. Mit Petersilie servieren.' },
  { id:'b23', name:'Pasta mit Lachs & Spinat', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🐟',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(250,'g','Lachsfilet'), z(200,'g','Blattspinat'), z(150,'ml','Sahne'), z(0.5,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(1,'EL','Olivenöl') ],
    schritte:'Nudeln in Salzwasser garen, etwas Nudelwasser aufheben.\nLachs in Würfel schneiden und in Olivenöl rundum kurz anbraten, Knoblauch dazugeben.\nSahne angießen, Spinat dazugeben und zusammenfallen lassen. Mit Zitronensaft und Salz abschmecken.\nNudeln unterheben und sofort servieren.' },
  { id:'b24', name:'Hähnchen-Curry mit Reis', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍛',
    geraet:'herd', zutaten:[ z(300,'g','Hähnchenbrust'), z(160,'g','Basmatireis'), z(400,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(1,'Stück','Zwiebel'), z(1,'Stück','Paprika'), z(10,'g','Ingwer'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis nach Packungsangabe garen.\nHähnchen in Stücke schneiden und in Öl anbraten, Zwiebel, Paprika und geriebenen Ingwer dazugeben.\nCurrypulver kurz mitrösten, Kokosmilch angießen und 12 Minuten köcheln lassen. Mit Salz abschmecken und auf dem Reis servieren.' },
  { id:'b25', name:'Gemüse-Curry mit Kokosmilch', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍛',
    geraet:'herd', zutaten:[ z(300,'g','Süßkartoffeln'), z(240,'g','Kichererbsen'), z(400,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(100,'g','Blattspinat'), z(1,'Stück','Zwiebel'), z(160,'g','Reis'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Süßkartoffeln schälen und würfeln, Zwiebel hacken.\nZwiebel in Öl andünsten, Currypulver einrühren, Kokosmilch und Süßkartoffeln dazugeben und 12 Minuten köcheln lassen.\nKichererbsen und Spinat unterrühren, weitere 3 Minuten garen und mit dem Reis servieren.' },
  { id:'b26', name:'Chili con Carne', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🌶️',
    geraet:'herd', zutaten:[ z(500,'g','Rinderhack'), z(240,'g','Kidneybohnen'), z(150,'g','Mais'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Paprika'), z(1,'Stück','Chili'), z(1,'TL','Kreuzkümmel'), z(1,'EL','Pflanzenöl') ],
    schritte:'Zwiebel, Paprika, Chili und Knoblauch klein schneiden und in Öl andünsten.\nHackfleisch dazugeben und kräftig anbraten.\nPassierte Tomaten, abgetropfte Bohnen und Mais dazugeben, mit Kreuzkümmel und Salz würzen und 20 Minuten köcheln lassen.' },
  { id:'b27', name:'Gefüllte Paprika mit Hackfleisch', kategorie:'Hauptgericht', zeit:50, portionen:2, icon:'🫑',
    geraet:'backofen', zutaten:[ z(4,'Stück','Paprika'), z(300,'g','Rinderhack'), z(100,'g','Reis'), z(300,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(50,'g','Geriebener Käse'), z(1,'Prise','Salz') ],
    schritte:'Reis halb gar kochen. Paprika einen Deckel abschneiden und entkernen.\nHack mit Reis, gehackter Zwiebel und Salz mischen und in die Paprika füllen.\nPaprika in eine Form setzen, passierte Tomaten angießen, mit Käse bestreuen und bei 190 °C etwa 30 Minuten backen.' },
  { id:'b28', name:'Königsberger Klopse', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🍽️',
    geraet:'herd', zutaten:[ z(500,'g','Gemischtes Hackfleisch'), z(1,'Stück','Ei'), z(3,'EL','Paniermehl'), z(2,'EL','Kapern'), z(150,'ml','Sahne'), z(1,'Stück','Zitrone'), z(600,'g','Kartoffeln'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(700,'ml','Gemüsebrühe') ],
    schritte:'Hackfleisch mit Ei, Paniermehl und Salz verkneten und kleine Klopse formen.\nKlopse in der heißen Brühe etwa 15 Minuten ziehen lassen, herausnehmen und die Brühe aufheben.\nButter schmelzen, Mehl einrühren, mit Brühe und Sahne eine Soße kochen. Kapern und Zitronensaft dazugeben.\nKlopse in der Soße erwärmen und mit Salzkartoffeln servieren.' },
  { id:'b29', name:'Rindergulasch mit Spätzle', kategorie:'Hauptgericht', zeit:90, portionen:4, icon:'🥘',
    geraet:'herd', zutaten:[ z(600,'g','Rindfleisch'), z(3,'Stück','Zwiebeln'), z(2,'EL','Paprikapulver'), z(1,'EL','Tomatenmark'), z(150,'ml','Rotwein'), z(500,'ml','Gemüsebrühe'), z(400,'g','Spätzle'), z(2,'EL','Pflanzenöl') ],
    schritte:'Rindfleisch in Würfel schneiden und in Öl portionsweise scharf anbraten.\nZwiebeln würfeln, dazugeben und glasig dünsten. Paprikapulver und Tomatenmark einrühren, mit Rotwein ablöschen.\nBrühe angießen und zugedeckt etwa 75 Minuten schmoren, bis das Fleisch weich ist. Mit Salz abschmecken.\nSpätzle nach Packungsangabe garen und dazu servieren.' },
  { id:'b30', name:'Schnitzel mit Bratkartoffeln', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🍽️',
    geraet:'herd', zutaten:[ z(2,'Stück','Schweineschnitzel'), z(500,'g','Kartoffeln'), z(50,'g','Mehl'), z(2,'Stück','Eier'), z(80,'g','Paniermehl'), z(1,'Stück','Zitrone'), z(3,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Scheiben schneiden, vorkochen und in wenig Öl knusprig braten, salzen.\nSchnitzel flach klopfen, salzen und nacheinander in Mehl, verquirltem Ei und Paniermehl wenden.\nIn heißem Öl von jeder Seite etwa 3 Minuten goldbraun braten. Mit Zitrone und Bratkartoffeln servieren.' },
  { id:'b31', name:'Frikadellen mit Kartoffelpüree', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    geraet:'herd', zutaten:[ z(400,'g','Gemischtes Hackfleisch'), z(600,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(1,'Stück','Ei'), z(2,'EL','Paniermehl'), z(80,'ml','Milch'), z(20,'g','Butter'), z(1,'Prise','Muskat'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen, in Salzwasser weich kochen und mit Milch, Butter und Muskat zu Püree stampfen.\nHackfleisch mit gehackter Zwiebel, Ei, Paniermehl und Salz verkneten und Frikadellen formen.\nIn Öl von jeder Seite etwa 5 Minuten braten und mit dem Püree servieren.' },
  { id:'b32', name:'Bratwurst mit Sauerkraut', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🌭',
    geraet:'herd', zutaten:[ z(4,'Stück','Bratwurst'), z(400,'g','Sauerkraut'), z(400,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(2,'EL','Senf'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen.\nSauerkraut mit der gehackten Zwiebel in einem Topf etwa 15 Minuten erwärmen.\nBratwürste in wenig Öl rundum braun braten und mit Kartoffeln, Sauerkraut und Senf servieren.' },
  { id:'b33', name:'Fischstäbchen mit Kartoffeln & Erbsen', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🐟',
    geraet:'herd', zutaten:[ z(300,'g','Seelachsfilet'), z(50,'g','Mehl'), z(1,'Stück','Ei'), z(80,'g','Paniermehl'), z(500,'g','Kartoffeln'), z(150,'g','Erbsen'), z(1,'Stück','Zitrone'), z(3,'EL','Mayonnaise'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen, Erbsen in den letzten 5 Minuten mitgaren.\nFisch in Stäbchen schneiden, salzen und in Mehl, Ei und Paniermehl panieren.\nIn Öl goldbraun braten und mit Kartoffeln, Erbsen, Zitrone und Mayonnaise servieren.' },
  { id:'b34', name:'Thunfisch-Pasta mit Tomaten', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(1,'Dose','Thunfisch'), z(300,'g','Passierte Tomaten'), z(50,'g','Oliven'), z(1,'EL','Kapern'), z(1,'Stück','Zwiebel'), z(1,'EL','Olivenöl') ],
    schritte:'Nudeln in Salzwasser bissfest garen.\nZwiebel würfeln und in Olivenöl andünsten, passierte Tomaten dazugeben und 8 Minuten köcheln lassen.\nThunfisch, Oliven und Kapern unterrühren, kurz erwärmen und mit den Nudeln mischen.' },
  { id:'b35', name:'Pizza Margherita', kategorie:'Hauptgericht', zeit:75, portionen:2, icon:'🍕',
    geraet:'backofen', zutaten:[ z(300,'g','Mehl'), z(1,'Packung','Trockenhefe'), z(200,'g','Passierte Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(2,'EL','Olivenöl'), z(1,'TL','Salz') ],
    schritte:'Mehl, Hefe, Salz, 180 ml lauwarmes Wasser und Olivenöl zu einem Teig kneten und 45 Minuten gehen lassen.\nTeig dünn ausrollen, mit passierten Tomaten bestreichen und mit Mozzarellascheiben belegen.\nBei 250 °C etwa 10 Minuten knusprig backen und mit Basilikum servieren.' },
  { id:'b36', name:'Flammkuchen mit Zwiebeln & Speck', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍕',
    geraet:'backofen', zutaten:[ z(250,'g','Mehl'), z(200,'g','Schmand'), z(2,'Stück','Zwiebeln'), z(100,'g','Speck'), z(2,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Mehl mit 125 ml Wasser, Öl und Salz zu einem Teig kneten und sehr dünn ausrollen.\nSchmand auf dem Teig verstreichen.\nZwiebeln in feine Ringe und Speck in Streifen schneiden, darauf verteilen.\nBei 250 °C etwa 10 Minuten backen, bis der Rand knusprig ist.' },
  { id:'b37', name:'Hähnchen-Quesadillas', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌮',
    geraet:'herd', zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(250,'g','Hähnchenbrust'), z(100,'g','Geriebener Käse'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(100,'g','Mais'), z(1,'EL','Pflanzenöl') ],
    schritte:'Hähnchen in kleine Stücke schneiden und in Öl durchbraten, Paprika und Zwiebel kurz mitbraten.\nDie Mischung mit Mais auf den Wraps verteilen, Käse darüberstreuen und Wraps zusammenklappen.\nIn einer trockenen Pfanne von beiden Seiten knusprig rösten, bis der Käse schmilzt.' },
  { id:'b38', name:'Hackfleisch-Wraps', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌯',
    geraet:'herd', zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(300,'g','Rinderhack'), z(100,'g','Eisbergsalat'), z(2,'Stück','Tomaten'), z(80,'g','Geriebener Käse'), z(100,'g','Schmand'), z(1,'TL','Paprikapulver') ],
    schritte:'Hackfleisch in einer Pfanne krümelig anbraten und mit Paprikapulver und Salz würzen.\nWraps kurz erwärmen und mit Schmand bestreichen.\nHack, Salatstreifen, Tomatenwürfel und Käse darauf verteilen, einrollen und servieren.' },
  { id:'b39', name:'Gebratene Nudeln mit Gemüse', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍜',
    geraet:'herd', zutaten:[ z(200,'g','Chinanudeln'), z(1,'Stück','Paprika'), z(2,'Stück','Karotten'), z(3,'Stück','Frühlingszwiebeln'), z(4,'EL','Sojasoße'), z(2,'Stück','Eier'), z(2,'EL','Pflanzenöl'), z(10,'g','Ingwer') ],
    schritte:'Nudeln nach Packungsangabe garen und abtropfen lassen.\nPaprika und Karotten in feine Streifen schneiden und in heißem Öl kräftig anbraten, geriebenen Ingwer dazugeben.\nNudeln und Sojasoße unterrühren, verquirlte Eier dazugeben und unter Rühren stocken lassen. Mit Frühlingszwiebelringen servieren.' },
  { id:'b40', name:'Gebratener Reis mit Ei & Gemüse', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍚',
    geraet:'herd', zutaten:[ z(200,'g','Reis'), z(2,'Stück','Eier'), z(100,'g','Erbsen'), z(1,'Stück','Karotte'), z(2,'Stück','Frühlingszwiebeln'), z(3,'EL','Sojasoße'), z(2,'EL','Pflanzenöl') ],
    schritte:'Reis garen und am besten etwas auskühlen lassen.\nKarotte fein würfeln und in Öl anbraten, Erbsen und Reis dazugeben und kräftig weiterbraten.\nEier verquirlen, darüber gießen und unter Rühren stocken lassen. Mit Sojasoße und Frühlingszwiebeln abschmecken.' },
  { id:'b41', name:'Chinanudel-Pfanne mit Erdnusssoße', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥜',
    geraet:'herd', zutaten:[ z(200,'g','Chinanudeln'), z(200,'g','Hähnchenbrust'), z(2,'EL','Erdnussbutter'), z(2,'EL','Sojasoße'), z(1,'Stück','Limette'), z(1,'Stück','Paprika'), z(1,'Stück','Karotte'), z(30,'g','Erdnüsse'), z(1,'EL','Pflanzenöl') ],
    schritte:'Chinanudeln mit heißem Wasser übergießen und nach Packungsangabe ziehen lassen.\nErdnussbutter mit Sojasoße, Limettensaft und etwas warmem Wasser zu einer Soße verrühren.\nHähnchen, Paprika und Karotte in Streifen in Öl anbraten, Nudeln und Soße unterheben. Mit gehackten Erdnüssen servieren.' },
  { id:'b42', name:'Ramen mit Hähnchen & Ei', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍜',
    geraet:'herd', zutaten:[ z(180,'g','Chinanudeln'), z(200,'g','Hähnchenbrust'), z(2,'Stück','Eier'), z(2,'Stück','Frühlingszwiebeln'), z(10,'g','Ingwer'), z(3,'EL','Sojasoße'), z(800,'ml','Gemüsebrühe'), z(80,'g','Mais'), z(60,'g','Blattspinat') ],
    schritte:'Eier etwa 7 Minuten wachsweich kochen, pellen und halbieren.\nHähnchen in der Brühe mit Ingwer und Sojasoße etwa 10 Minuten gar ziehen lassen, herausnehmen und in Scheiben schneiden.\nNudeln, Mais und Spinat in der Brühe garen. Alles in Schüsseln anrichten und mit Ei und Frühlingszwiebeln toppen.' },
  { id:'b43', name:'Quinoa-Bowl mit Hummus', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥗',
    geraet:'herd', zutaten:[ z(160,'g','Quinoa'), z(200,'g','Kichererbsen'), z(1,'Stück','Avocado'), z(2,'Stück','Tomaten'), z(0.5,'Stück','Gurke'), z(100,'g','Hummus'), z(1,'Stück','Zitrone'), z(1,'EL','Olivenöl') ],
    schritte:'Quinoa nach Packungsangabe in Salzwasser garen.\nKichererbsen abspülen und in Olivenöl mit etwas Salz kurz anrösten.\nTomaten und Gurke würfeln. Alles in Schüsseln anrichten, Avocado darauf geben und mit Hummus und Zitronensaft servieren.' },
  { id:'b44', name:'Falafel-Wraps mit Joghurtsoße', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🧆',
    geraet:'herd', zutaten:[ z(240,'g','Kichererbsen'), z(4,'Stück','Tortilla-Wraps'), z(150,'g','Naturjoghurt'), z(2,'Stück','Tomaten'), z(80,'g','Eisbergsalat'), z(1,'Stück','Zwiebel'), z(1,'TL','Kreuzkümmel'), z(2,'EL','Mehl'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kichererbsen mit Zwiebel, Mehl, Kreuzkümmel und Salz grob pürieren und kleine Bällchen formen.\nFalafel in Öl rundum goldbraun braten.\nWraps mit Joghurt bestreichen, mit Salat, Tomaten und Falafel füllen und einrollen.' },
  { id:'b45', name:'Kichererbsen-Curry mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍛',
    geraet:'herd', zutaten:[ z(480,'g','Kichererbsen'), z(400,'g','Passierte Tomaten'), z(200,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(1,'Stück','Zwiebel'), z(160,'g','Reis'), z(80,'g','Blattspinat'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Zwiebel hacken und in Öl andünsten, Currypulver kurz mitrösten.\nPassierte Tomaten und Kokosmilch dazugeben, Kichererbsen unterrühren und 12 Minuten köcheln lassen.\nSpinat unterheben, mit Salz abschmecken und auf dem Reis servieren.' },
  { id:'b46', name:'Rotes Linsen-Dal mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍲',
    geraet:'herd', zutaten:[ z(200,'g','Rote Linsen'), z(300,'ml','Kokosmilch'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(10,'g','Ingwer'), z(1,'EL','Currypulver'), z(160,'g','Reis'), z(1,'Stück','Limette') ],
    schritte:'Reis garen. Zwiebel, Knoblauch und Ingwer fein hacken und in etwas Öl andünsten.\nLinsen, Currypulver, Kokosmilch und 300 ml Wasser dazugeben und etwa 15 Minuten köcheln lassen, bis die Linsen weich sind.\nMit Salz und Limettensaft abschmecken und auf dem Reis servieren.' },
  { id:'b47', name:'Kartoffelgratin', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🥔',
    geraet:'backofen', zutaten:[ z(800,'g','Kartoffeln'), z(250,'ml','Sahne'), z(150,'ml','Milch'), z(80,'g','Geriebener Käse'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Muskat'), z(10,'g','Butter') ],
    schritte:'Kartoffeln schälen und in dünne Scheiben schneiden.\nScheiben in eine gefettete Auflaufform schichten, jede Lage leicht salzen.\nSahne und Milch mit Knoblauch und Muskat verrühren, darübergießen und mit Käse bestreuen.\nBei 190 °C etwa 45 Minuten backen, bis die Kartoffeln weich sind.' },
  { id:'b48', name:'Ofengemüse mit Feta', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🥘',
    geraet:'backofen', zutaten:[ z(400,'g','Kartoffeln'), z(1,'Stück','Zucchini'), z(2,'Stück','Paprika'), z(1,'Stück','Rote Zwiebel'), z(150,'g','Feta'), z(3,'EL','Olivenöl'), z(1,'TL','Oregano'), z(1,'Prise','Salz') ],
    schritte:'Backofen auf 200 °C vorheizen. Gemüse und Kartoffeln in Stücke schneiden.\nMit Olivenöl, Oregano und Salz mischen und auf einem Blech etwa 25 Minuten backen.\nFeta darüber bröckeln und weitere 8 Minuten backen, bis er leicht bräunt.' },
  { id:'b49', name:'Gnocchi-Pfanne mit Tomaten & Mozzarella', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(500,'g','Gnocchi'), z(3,'Stück','Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl'), z(1,'Zehen','Knoblauch') ],
    schritte:'Gnocchi in einer Pfanne mit Olivenöl goldbraun anbraten.\nTomaten würfeln und mit dem Knoblauch dazugeben, kurz schmoren lassen.\nMozzarella in Stücken darauf verteilen, Deckel auflegen und schmelzen lassen. Mit Basilikum servieren.' },
  { id:'b50', name:'Spinat-Lasagne', kategorie:'Hauptgericht', zeit:55, portionen:4, icon:'🍝',
    geraet:'backofen', zutaten:[ z(200,'g','Nudeln'), z(500,'g','Blattspinat'), z(250,'g','Ricotta'), z(400,'g','Passierte Tomaten'), z(80,'g','Geriebener Käse'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch') ],
    schritte:'Zwiebel und Knoblauch andünsten, Spinat dazugeben und zusammenfallen lassen. Ricotta unterrühren und salzen.\nSpinatmasse, Nudelplatten und passierte Tomaten abwechselnd in eine Auflaufform schichten.\nMit Käse bestreuen und bei 200 °C etwa 30 Minuten backen.' },
  { id:'b51', name:'Mac and Cheese', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🧀',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(300,'ml','Milch'), z(150,'g','Cheddar'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(1,'Prise','Muskat') ],
    schritte:'Nudeln in Salzwasser bissfest garen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine cremige Soße entsteht.\nGeraspelten Cheddar unterrühren und schmelzen lassen, mit Salz und Muskat würzen. Nudeln unterheben und sofort servieren.' },
  { id:'b52', name:'Champignon-Risotto', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🍄',
    geraet:'herd', zutaten:[ z(200,'g','Risottoreis'), z(250,'g','Champignons'), z(1,'Stück','Zwiebel'), z(700,'ml','Gemüsebrühe'), z(40,'g','Parmesan'), z(20,'g','Butter'), z(100,'ml','Weißwein'), z(1,'EL','Olivenöl') ],
    schritte:'Champignons in Scheiben schneiden und in Olivenöl anbraten, herausnehmen.\nZwiebel würfeln, andünsten, Reis dazugeben und glasig rösten. Mit Weißwein ablöschen.\nBrühe nach und nach dazugeben und unter Rühren etwa 20 Minuten garen. Champignons, Butter und Parmesan unterrühren.' },
  { id:'b53', name:'Spanische Reispfanne mit Hähnchen', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🥘',
    geraet:'herd', zutaten:[ z(300,'g','Reis'), z(300,'g','Hähnchenbrust'), z(2,'Stück','Paprika'), z(150,'g','Erbsen'), z(2,'Stück','Tomaten'), z(700,'ml','Gemüsebrühe'), z(2,'TL','Paprikapulver'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Zitrone'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in Stücke schneiden und in Olivenöl anbraten, herausnehmen.\nPaprika und Knoblauch andünsten, Reis und Paprikapulver einrühren, Brühe und gewürfelte Tomaten dazugeben.\nHähnchen wieder dazugeben und alles etwa 20 Minuten zugedeckt garen. Erbsen in den letzten 5 Minuten unterrühren und mit Zitrone servieren.' },
  { id:'b54', name:'Geschnetzeltes mit Spätzle', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    geraet:'herd', zutaten:[ z(300,'g','Schweinefilet'), z(300,'g','Spätzle'), z(200,'g','Champignons'), z(200,'ml','Sahne'), z(1,'Stück','Zwiebel'), z(1,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Schweinefilet in Streifen schneiden und in heißem Öl scharf anbraten, herausnehmen.\nChampignons und Zwiebel in der Pfanne anbraten, Sahne angießen und kurz einköcheln lassen.\nFleisch wieder dazugeben, salzen und mit frisch gekochten Spätzle servieren.' },
  { id:'b55', name:'Linsen mit Spätzle', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🍽️',
    geraet:'herd', zutaten:[ z(250,'g','Braune Linsen'), z(400,'g','Spätzle'), z(2,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(1,'Stück','Zwiebel'), z(80,'g','Speck'), z(2,'EL','Essig'), z(1,'EL','Pflanzenöl') ],
    schritte:'Linsen in Wasser ohne Salz etwa 25 Minuten weich garen.\nSpeck, Zwiebel, Karotten und Sellerie würfeln und in Öl andünsten.\nLinsen mit etwas Kochwasser dazugeben, mit Essig und Salz abschmecken. Spätzle garen und dazu servieren.' },
  { id:'b56', name:'Maultaschen mit Zwiebelbutter', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🥟',
    geraet:'herd', zutaten:[ z(400,'g','Maultaschen'), z(2,'Stück','Zwiebeln'), z(30,'g','Butter'), z(200,'ml','Gemüsebrühe') ],
    schritte:'Maultaschen in der heißen Brühe nach Packungsangabe gar ziehen lassen.\nZwiebeln in Ringe schneiden und in Butter langsam goldbraun rösten.\nMaultaschen abtropfen lassen, auf Teller geben und die Zwiebelbutter darüber verteilen.' },
  { id:'b57', name:'Shakshuka', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍳',
    geraet:'herd', zutaten:[ z(400,'g','Gehackte Tomaten'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(4,'Stück','Eier'), z(1,'TL','Kreuzkümmel'), z(80,'g','Feta'), z(0.5,'Bund','Petersilie'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Paprika in Streifen in Olivenöl andünsten.\nGehackte Tomaten und Kreuzkümmel dazugeben, salzen und 10 Minuten köcheln lassen.\nMulden in die Soße drücken, je ein Ei hineingleiten lassen und zugedeckt etwa 7 Minuten stocken lassen. Mit Feta und Petersilie servieren.' },
  { id:'b58', name:'Kartoffelsuppe mit Würstchen', kategorie:'Suppe', zeit:35, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(700,'g','Kartoffeln'), z(4,'Stück','Wiener Würstchen'), z(2,'Stück','Karotten'), z(1,'Stück','Lauch'), z(1000,'ml','Gemüsebrühe'), z(1,'Bund','Petersilie') ],
    schritte:'Kartoffeln und Karotten würfeln, Lauch in Ringe schneiden.\nGemüse in der Brühe etwa 20 Minuten weich kochen, einen Teil grob zerstampfen, damit die Suppe sämig wird.\nWürstchen in Scheiben dazugeben, kurz erwärmen und mit Petersilie servieren.' },
  { id:'b59', name:'Tomatensuppe mit Reis', kategorie:'Suppe', zeit:25, portionen:2, icon:'🍅',
    geraet:'herd', zutaten:[ z(800,'g','Gehackte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(100,'ml','Sahne'), z(60,'g','Reis'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch in Olivenöl andünsten.\nTomaten und 200 ml Wasser dazugeben, Reis einrühren und etwa 15 Minuten köcheln lassen, bis der Reis gar ist.\nSuppe fein pürieren, Sahne unterrühren und mit Basilikum servieren.' },
  { id:'b60', name:'Kürbiscremesuppe', kategorie:'Suppe', zeit:35, portionen:4, icon:'🎃',
    geraet:'herd', zutaten:[ z(800,'g','Kürbis'), z(1,'Stück','Zwiebel'), z(15,'g','Ingwer'), z(200,'ml','Kokosmilch'), z(600,'ml','Gemüsebrühe'), z(2,'EL','Kürbiskerne'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kürbis entkernen und in Stücke schneiden, Zwiebel und Ingwer hacken.\nAlles in Öl andünsten, Brühe angießen und etwa 20 Minuten weich kochen.\nFein pürieren, Kokosmilch unterrühren und mit gerösteten Kürbiskernen servieren.' },
  { id:'b61', name:'Hühnersuppe mit Nudeln', kategorie:'Suppe', zeit:50, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(300,'g','Hähnchenbrust'), z(100,'g','Nudeln'), z(3,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(1,'Stück','Lauch'), z(1200,'ml','Gemüsebrühe'), z(1,'Bund','Petersilie') ],
    schritte:'Hähnchen in der Brühe etwa 20 Minuten garen, herausnehmen und in Stücke zupfen.\nKarotten, Sellerie und Lauch klein schneiden und in der Brühe etwa 12 Minuten garen.\nNudeln und Hähnchen dazugeben, noch 5 Minuten ziehen lassen und mit Petersilie servieren.' },
  { id:'b62', name:'Erbseneintopf mit Speck', kategorie:'Suppe', zeit:45, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(300,'g','Erbsen'), z(300,'g','Kartoffeln'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(900,'ml','Gemüsebrühe'), z(1,'Prise','Salz') ],
    schritte:'Speck und Zwiebel würfeln und in einem Topf anbraten.\nKartoffelwürfel, Erbsen und Brühe dazugeben und etwa 30 Minuten köcheln lassen.\nEinen Teil der Suppe zerstampfen, mit Salz abschmecken und servieren.' },
  { id:'b63', name:'Zwiebelsuppe mit Käsebrot', kategorie:'Suppe', zeit:40, portionen:2, icon:'🧅',
    geraet:'backofen', zutaten:[ z(500,'g','Zwiebeln'), z(700,'ml','Gemüsebrühe'), z(100,'ml','Weißwein'), z(2,'Scheiben','Weißbrot'), z(60,'g','Geriebener Käse'), z(20,'g','Butter') ],
    schritte:'Zwiebeln in Ringe schneiden und in Butter langsam etwa 15 Minuten dunkel rösten.\nMit Weißwein ablöschen, Brühe angießen und 10 Minuten köcheln lassen.\nSuppe in ofenfeste Schüsseln füllen, Brot darauflegen, mit Käse bestreuen und kurz überbacken.' },
  { id:'b64', name:'Brokkolicremesuppe', kategorie:'Suppe', zeit:25, portionen:2, icon:'🥦',
    geraet:'herd', zutaten:[ z(400,'g','Brokkoli'), z(150,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(100,'ml','Sahne'), z(500,'ml','Gemüsebrühe'), z(1,'Prise','Muskat') ],
    schritte:'Zwiebel würfeln und andünsten, Kartoffelwürfel und Brühe dazugeben und 10 Minuten kochen.\nBrokkoliröschen dazugeben und weitere 6 Minuten garen.\nAlles pürieren, Sahne unterrühren und mit Muskat und Salz abschmecken.' },
  { id:'b65', name:'Caesar Salad mit Hähnchen', kategorie:'Salat', zeit:25, portionen:2, icon:'🥗',
    geraet:'herd', zutaten:[ z(250,'g','Hähnchenbrust'), z(1,'Stück','Römersalat'), z(30,'g','Parmesan'), z(2,'Scheiben','Weißbrot'), z(100,'g','Naturjoghurt'), z(0.5,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in Streifen schneiden, in Olivenöl durchbraten und würzen.\nBrot würfeln und in der Pfanne knusprig rösten.\nJoghurt mit Zitronensaft, geriebenem Knoblauch und Salz zu einem Dressing verrühren.\nSalatblätter mit Dressing mischen, Hähnchen, Brotwürfel und Parmesanspäne darauf anrichten.' },
  { id:'b66', name:'Nudelsalat mit Pesto', kategorie:'Salat', zeit:20, portionen:4, icon:'🥗',
    geraet:'herd', zutaten:[ z(300,'g','Nudeln'), z(100,'g','Pesto'), z(200,'g','Kirschtomaten'), z(125,'g','Mozzarella'), z(60,'g','Rucola'), z(1,'EL','Olivenöl') ],
    schritte:'Nudeln in Salzwasser garen, abgießen und etwas abkühlen lassen.\nNudeln mit Pesto und Olivenöl mischen.\nHalbierte Kirschtomaten, Mozzarellastücke und Rucola unterheben und kurz ziehen lassen.' },
  { id:'b67', name:'Schwäbischer Kartoffelsalat', kategorie:'Salat', zeit:35, portionen:4, icon:'🥗',
    geraet:'herd', zutaten:[ z(800,'g','Kartoffeln'), z(150,'ml','Gemüsebrühe'), z(1,'Stück','Zwiebel'), z(3,'EL','Essig'), z(1,'EL','Senf'), z(4,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln in der Schale garen, noch warm pellen und in Scheiben schneiden.\nBrühe mit gehackter Zwiebel, Essig, Senf, Öl und Salz verrühren und warm über die Kartoffeln gießen.\nMindestens 30 Minuten ziehen lassen und lauwarm servieren.' },
  { id:'b68', name:'Couscous-Salat mit Feta', kategorie:'Salat', zeit:20, portionen:2, icon:'🥗',
    geraet:'keins', zutaten:[ z(180,'g','Couscous'), z(120,'g','Feta'), z(1,'Stück','Gurke'), z(2,'Stück','Tomaten'), z(1,'Stück','Paprika'), z(1,'Bund','Petersilie'), z(1,'Stück','Zitrone'), z(3,'EL','Olivenöl') ],
    schritte:'Couscous mit heißem Wasser übergießen und 5 Minuten quellen lassen, dann mit einer Gabel auflockern.\nGurke, Tomaten und Paprika klein würfeln, Petersilie hacken.\nAlles mit Couscous, Zitronensaft und Olivenöl mischen und den Feta darüber bröckeln.' },
  { id:'b69', name:'Thunfischsalat mit Bohnen', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    geraet:'keins', zutaten:[ z(1,'Dose','Thunfisch'), z(240,'g','Weiße Bohnen'), z(1,'Stück','Rote Zwiebel'), z(2,'Stück','Tomaten'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Zitrone'), z(2,'EL','Olivenöl') ],
    schritte:'Bohnen abspülen und abtropfen lassen, Thunfisch abtropfen und zerpflücken.\nRote Zwiebel in feine Ringe und Tomaten in Stücke schneiden.\nAlles in einer Schüssel mit Zitronensaft, Olivenöl, Salz und Petersilie mischen.' },
  { id:'b70', name:'Rote-Bete-Salat mit Feta & Walnüssen', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    geraet:'keins', zutaten:[ z(300,'g','Rote Bete'), z(100,'g','Feta'), z(30,'g','Walnüsse'), z(50,'g','Rucola'), z(1,'EL','Honig'), z(1,'EL','Balsamico-Essig'), z(2,'EL','Olivenöl') ],
    schritte:'Rote Bete in Scheiben oder Würfel schneiden und auf dem Rucola anrichten.\nFeta darüber bröckeln und Walnüsse darüberstreuen.\nHonig, Balsamico-Essig, Olivenöl und Salz zu einem Dressing verrühren und darüberträufeln.' },
  { id:'b71', name:'Bruschetta mit Tomaten', kategorie:'Snack', zeit:15, portionen:2, icon:'🍅',
    geraet:'herd', zutaten:[ z(1,'Stück','Ciabatta'), z(3,'Stück','Tomaten'), z(1,'Zehen','Knoblauch'), z(1,'Bund','Basilikum'), z(2,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Tomaten klein würfeln, mit gehacktem Basilikum, Olivenöl und Salz mischen und kurz ziehen lassen.\nCiabattascheiben rösten und mit der Knoblauchzehe einreiben.\nTomatenmischung auf den Broten verteilen und sofort servieren.' },
  { id:'b72', name:'Hummus mit Gemüsesticks', kategorie:'Snack', zeit:15, portionen:2, icon:'🥕',
    geraet:'keins', zutaten:[ z(240,'g','Kichererbsen'), z(2,'EL','Tahini'), z(1,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(2,'Stück','Karotten'), z(1,'Stück','Gurke'), z(1,'Stück','Paprika'), z(1,'EL','Olivenöl') ],
    schritte:'Kichererbsen mit Tahini, Zitronensaft, Knoblauch, Salz und etwas kaltem Wasser cremig pürieren.\nKarotten, Gurke und Paprika in Stifte schneiden.\nHummus in eine Schale geben, mit Olivenöl beträufeln und mit den Gemüsesticks servieren.' },
  { id:'b73', name:'Herzhafte Käse-Muffins', kategorie:'Snack', zeit:35, portionen:4, icon:'🧁',
    geraet:'backofen', zutaten:[ z(250,'g','Mehl'), z(2,'TL','Backpulver'), z(2,'Stück','Eier'), z(150,'ml','Milch'), z(100,'g','Geriebener Käse'), z(1,'Stück','Lauch'), z(60,'ml','Pflanzenöl') ],
    schritte:'Lauch in feine Ringe schneiden und kurz andünsten.\nMehl, Backpulver, Eier, Milch und Öl zu einem Teig verrühren, Käse und Lauch unterheben.\nTeig in Muffinförmchen füllen und bei 180 °C etwa 20 Minuten backen.' },
  { id:'b74', name:'Energiebällchen mit Datteln', kategorie:'Snack', zeit:15, portionen:4, icon:'🍬',
    geraet:'keins', zutaten:[ z(150,'g','Datteln'), z(100,'g','Mandeln'), z(2,'EL','Erdnussbutter'), z(1,'EL','Kakao'), z(30,'g','Kokosraspel') ],
    schritte:'Datteln entsteinen und mit den Mandeln, Erdnussbutter und Kakao im Mixer zu einer klebrigen Masse verarbeiten.\nAus der Masse kleine Bällchen formen.\nBällchen in Kokosraspeln wälzen und kalt stellen.' },
  { id:'b75', name:'Kartoffelecken mit Kräuterdip', kategorie:'Snack', zeit:40, portionen:2, icon:'🍟',
    geraet:'backofen', zutaten:[ z(600,'g','Kartoffeln'), z(1,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl'), z(150,'g','Schmand'), z(1,'EL','Schnittlauch'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Spalten schneiden, mit Öl, Paprikapulver und Salz mischen.\nAuf einem Blech bei 200 °C etwa 30 Minuten knusprig backen.\nSchmand mit Schnittlauch, geriebenem Knoblauch und Salz verrühren und als Dip dazu servieren.' },
  { id:'b76', name:'Schokoladen-Brownies', kategorie:'Dessert', zeit:40, portionen:4, icon:'🍫',
    geraet:'backofen', zutaten:[ z(200,'g','Zartbitterschokolade'), z(120,'g','Butter'), z(150,'g','Zucker'), z(3,'Stück','Eier'), z(90,'g','Mehl'), z(2,'EL','Kakao'), z(50,'g','Walnüsse') ],
    schritte:'Schokolade mit Butter über einem Wasserbad schmelzen und etwas abkühlen lassen.\nEier und Zucker schaumig schlagen, Schokoladenmasse unterrühren, dann Mehl, Kakao und gehackte Walnüsse unterheben.\nIn eine gefettete Form geben und bei 180 °C etwa 22 Minuten backen – innen dürfen die Brownies noch saftig sein.' },
  { id:'b77', name:'Einfacher Apfelkuchen', kategorie:'Dessert', zeit:60, portionen:4, icon:'🥧',
    geraet:'backofen', zutaten:[ z(4,'Stück','Äpfel'), z(250,'g','Mehl'), z(150,'g','Zucker'), z(125,'g','Butter'), z(2,'Stück','Eier'), z(2,'TL','Backpulver'), z(1,'TL','Zimt'), z(50,'ml','Milch') ],
    schritte:'Butter, Zucker und Eier schaumig rühren. Mehl mit Backpulver mischen und mit der Milch unterrühren.\nÄpfel schälen, in Spalten schneiden und auf dem Teig in einer gefetteten Springform verteilen, mit Zimt bestreuen.\nBei 180 °C etwa 40 Minuten goldbraun backen.' },
  { id:'b78', name:'Tiramisu (einfach)', kategorie:'Dessert', zeit:30, portionen:4, icon:'🍰',
    geraet:'keins', zutaten:[ z(250,'g','Mascarpone'), z(200,'ml','Sahne'), z(200,'g','Löffelbiskuits'), z(200,'ml','Kaffee'), z(60,'g','Zucker'), z(1,'EL','Kakao') ],
    schritte:'Sahne steif schlagen. Mascarpone mit Zucker glatt rühren und die Sahne unterheben.\nLöffelbiskuits kurz in kalten Kaffee tauchen und eine Form damit auslegen.\nDie Hälfte der Creme darauf verteilen, eine zweite Schicht Biskuits und Creme folgen lassen. Mit Kakao bestäuben und mindestens 2 Stunden kalt stellen.' },
  { id:'b79', name:'Panna Cotta mit Beeren', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍮',
    geraet:'herd', zutaten:[ z(400,'ml','Sahne'), z(50,'g','Zucker'), z(1,'Packung','Gelatine'), z(1,'Packung','Vanillezucker'), z(200,'g','Beeren') ],
    schritte:'Sahne mit Zucker und Vanillezucker aufkochen und vom Herd nehmen.\nGelatine nach Packungsangabe einweichen, ausdrücken und in der heißen Sahne auflösen.\nIn Gläser füllen und mindestens 3 Stunden kalt stellen. Mit Beeren servieren.' },
  { id:'b80', name:'Milchreis mit Kirschen', kategorie:'Dessert', zeit:35, portionen:2, icon:'🍒',
    geraet:'herd', zutaten:[ z(125,'g','Milchreis'), z(600,'ml','Milch'), z(2,'EL','Zucker'), z(200,'g','Kirschen'), z(1,'TL','Zimt') ],
    schritte:'Milch aufkochen, Milchreis und Zucker einrühren.\nBei kleiner Hitze etwa 25 Minuten quellen lassen und immer wieder umrühren.\nMit warmen Kirschen und Zimt servieren.' },
  { id:'b81', name:'Zitronen-Muffins', kategorie:'Dessert', zeit:35, portionen:4, icon:'🧁',
    geraet:'backofen', zutaten:[ z(250,'g','Mehl'), z(120,'g','Zucker'), z(100,'g','Butter'), z(2,'Stück','Eier'), z(2,'Stück','Zitronen'), z(2,'TL','Backpulver'), z(80,'ml','Milch'), z(50,'g','Puderzucker') ],
    schritte:'Butter, Zucker und Eier cremig rühren. Zitronenschale abreiben und Saft auspressen, beides mit der Milch unterrühren.\nMehl und Backpulver unterheben, Teig in Muffinförmchen füllen und bei 180 °C etwa 20 Minuten backen.\nPuderzucker mit etwas Zitronensaft zu einem Guss verrühren und über die Muffins geben.' },
  { id:'b82', name:'Grießbrei mit Kirschen', kategorie:'Dessert', zeit:15, portionen:2, icon:'🍒',
    geraet:'herd', zutaten:[ z(60,'g','Grieß'), z(500,'ml','Milch'), z(2,'EL','Zucker'), z(200,'g','Kirschen'), z(1,'TL','Zimt') ],
    schritte:'Milch aufkochen, Grieß unter Rühren einrieseln lassen.\nEtwa 5 Minuten bei kleiner Hitze quellen lassen und den Zucker unterrühren.\nMit warmen Kirschen und Zimt servieren.' },
  { id:'b83', name:'Arme Ritter mit Beeren', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍞',
    geraet:'herd', zutaten:[ z(4,'Scheiben','Weißbrot'), z(2,'Stück','Eier'), z(100,'ml','Milch'), z(1,'EL','Zucker'), z(1,'TL','Zimt'), z(20,'g','Butter'), z(100,'g','Beeren') ],
    schritte:'Eier mit Milch, Zucker und Zimt in einem tiefen Teller verquirlen.\nBrotscheiben nacheinander in der Eiermilch wenden, bis sie sich vollgesogen haben.\nIn heißer Butter von beiden Seiten goldbraun braten und mit den Beeren servieren.' },
  { id:'b84', name:'Knusper-Cornflakes aus der Pfanne', kategorie:'Frühstück', zeit:15, portionen:4, icon:'🥣',
    geraet:'herd', zutaten:[ z(200,'g','Cornflakes'), z(50,'g','Walnüsse'), z(50,'g','Mandeln'), z(3,'EL','Honig'), z(2,'EL','Pflanzenöl'), z(1,'TL','Zimt'), z(50,'g','Rosinen') ],
    schritte:'Walnüsse und Mandeln grob hacken.\nHonig und Öl in einer großen Pfanne erwärmen, Cornflakes und Nüsse dazugeben und bei mittlerer Hitze unter Rühren etwa 5 Minuten rösten, bis alles leicht goldbraun ist.\nZimt und Rosinen unterrühren, vollständig abkühlen lassen und in einem Glas aufbewahren.' },
  { id:'b85', name:'Chia-Pudding mit Mango', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🥭',
    geraet:'keins', zutaten:[ z(6,'EL','Chiasamen'), z(300,'ml','Kokosmilch'), z(1,'Stück','Mango'), z(1,'EL','Honig'), z(0.5,'Stück','Limette') ],
    schritte:'Chiasamen mit Kokosmilch, Honig und Limettensaft verrühren und mindestens 30 Minuten, besser über Nacht, quellen lassen.\nMango schälen und in Würfel schneiden.\nPudding in Gläser füllen und mit den Mangowürfeln servieren.' },
  { id:'b86', name:'Frühstücks-Burrito mit Ei & Käse', kategorie:'Frühstück', zeit:20, portionen:2, icon:'🌯',
    geraet:'herd', zutaten:[ z(2,'Stück','Tortilla-Wraps'), z(4,'Stück','Eier'), z(60,'g','Geriebener Käse'), z(1,'Stück','Paprika'), z(1,'Stück','Avocado'), z(10,'g','Butter'), z(1,'Prise','Salz') ],
    schritte:'Paprika in kleine Würfel schneiden und in der Butter kurz anbraten.\nEier verquirlen, dazugeben und zu einem saftigen Rührei stocken lassen, Käse darüberstreuen.\nWraps erwärmen, mit Rührei und Avocadospalten füllen, einrollen und sofort servieren.' },
  { id:'b88', name:'Kräuter-Rührei mit Räucherlachs', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍳',
    geraet:'herd', zutaten:[ z(4,'Stück','Eier'), z(100,'g','Räucherlachs'), z(50,'ml','Sahne'), z(1,'Bund','Dill'), z(4,'Scheiben','Vollkornbrot'), z(10,'g','Butter') ],
    schritte:'Eier mit Sahne und einer Prise Salz verquirlen.\nIn der geschmolzenen Butter bei kleiner Hitze langsam zu einem cremigen Rührei stocken lassen.\nAuf geröstetem Brot anrichten, Lachsstreifen darauflegen und mit Dill bestreuen.' },
  { id:'b89', name:'Rinderrouladen mit Rotkohl', kategorie:'Hauptgericht', zeit:120, portionen:4, icon:'🥩',
    geraet:'herd', zutaten:[ z(4,'Stück','Rinderrouladen'), z(80,'g','Speck'), z(100,'g','Gewürzgurken'), z(2,'EL','Senf'), z(300,'g','Zwiebeln'), z(600,'g','Rotkohl'), z(800,'g','Kartoffeln'), z(400,'ml','Gemüsebrühe'), z(2,'EL','Pflanzenöl') ],
    schritte:'Rouladen flach ausbreiten, mit Senf bestreichen und mit Speckstreifen und Gurkenstiften belegen. Fest aufrollen und mit Küchengarn oder Rouladennadeln fixieren.\nRouladen in heißem Öl rundum kräftig anbraten, Zwiebelwürfel dazugeben und mit Brühe ablöschen. Zugedeckt etwa 90 Minuten schmoren lassen.\nRotkohl erwärmen, Kartoffeln als Salzkartoffeln garen und alles mit der Schmorsoße servieren.' },
  { id:'b90', name:'Käsespätzle mit Röstzwiebeln', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🧀',
    geraet:'herd', zutaten:[ z(400,'g','Spätzle'), z(150,'g','Bergkäse'), z(300,'g','Zwiebeln'), z(30,'g','Butter'), z(1,'Prise','Salz') ],
    schritte:'Zwiebeln in Ringe schneiden und in der Butter langsam goldbraun und knusprig rösten.\nSpätzle nach Packungsangabe in Salzwasser garen und abtropfen lassen.\nSpätzle mit dem geriebenen Bergkäse in einer Pfanne schwenken, bis der Käse schmilzt. Mit den Röstzwiebeln servieren.' },
  { id:'b91', name:'Hühnerfrikassee mit Reis', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🍽️',
    geraet:'herd', zutaten:[ z(500,'g','Hähnchenbrust'), z(200,'g','Champignons'), z(150,'g','Erbsen'), z(200,'ml','Sahne'), z(240,'g','Reis'), z(1,'Stück','Zitrone'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(300,'ml','Gemüsebrühe') ],
    schritte:'Hähnchen in der Brühe etwa 15 Minuten gar ziehen lassen, herausnehmen und in Stücke schneiden. Die Brühe aufheben, den Reis garen.\nButter schmelzen, Mehl einrühren und mit Brühe und Sahne eine helle Soße kochen.\nChampignonscheiben, Erbsen und Hähnchen in der Soße etwa 5 Minuten erwärmen. Mit Zitronensaft und Salz abschmecken und auf dem Reis servieren.' },
  { id:'b92', name:'Senfeier mit Salzkartoffeln', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥚',
    geraet:'herd', zutaten:[ z(4,'Stück','Eier'), z(600,'g','Kartoffeln'), z(3,'EL','Senf'), z(250,'ml','Milch'), z(20,'g','Butter'), z(1,'EL','Mehl'), z(0.5,'Bund','Petersilie') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen. Eier etwa 9 Minuten hart kochen, abschrecken und pellen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine glatte Soße entsteht. Senf unterrühren und mit Salz abschmecken.\nEier halbieren, in der Senfsoße erwärmen und mit Kartoffeln und Petersilie servieren.' },
  { id:'b93', name:'Jägerschnitzel mit Pommes frites', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    geraet:'backofen', zutaten:[ z(2,'Stück','Schweineschnitzel'), z(250,'g','Champignons'), z(150,'ml','Sahne'), z(400,'g','Pommes frites'), z(1,'Stück','Zwiebel'), z(30,'g','Mehl'), z(1,'Stück','Ei'), z(60,'g','Paniermehl'), z(3,'EL','Pflanzenöl') ],
    schritte:'Pommes frites im Ofen nach Packungsangabe knusprig backen.\nSchnitzel salzen, in Mehl, verquirltem Ei und Paniermehl wenden und in heißem Öl von jeder Seite etwa 3 Minuten braten.\nChampignons und Zwiebel in der Pfanne anbraten, Sahne angießen und kurz einköcheln lassen. Soße über die Schnitzel geben und mit den Pommes servieren.' },
  { id:'b94', name:'Currywurst mit Pommes frites', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌭',
    geraet:'backofen', zutaten:[ z(4,'Stück','Bratwurst'), z(150,'ml','Ketchup'), z(2,'TL','Currypulver'), z(400,'g','Pommes frites'), z(3,'EL','Mayonnaise') ],
    schritte:'Pommes frites im Ofen nach Packungsangabe knusprig backen.\nBratwürste in einer Pfanne rundum braun braten und in Stücke schneiden.\nKetchup mit der Hälfte des Currypulvers in einem kleinen Topf erwärmen. Würste mit der Soße überziehen, mit dem restlichen Currypulver bestäuben und mit Pommes und Mayonnaise servieren.' },
  { id:'b95', name:'Kassler mit Sauerkraut', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    geraet:'herd', zutaten:[ z(400,'g','Kassler'), z(400,'g','Sauerkraut'), z(500,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(100,'ml','Gemüsebrühe') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen.\nSauerkraut mit der gehackten Zwiebel und der Brühe in einem Topf etwa 20 Minuten schmoren.\nKasslerscheiben auf das Kraut legen und zugedeckt weitere 10 Minuten mit erwärmen. Mit den Kartoffeln servieren.' },
  { id:'b96', name:'Schweinebraten mit Rotkohl', kategorie:'Hauptgericht', zeit:120, portionen:4, icon:'🍖',
    geraet:'backofen', zutaten:[ z(800,'g','Schweinebraten'), z(700,'g','Rotkohl'), z(800,'g','Kartoffeln'), z(200,'g','Zwiebeln'), z(1,'Stück','Apfel'), z(300,'ml','Gemüsebrühe'), z(1,'TL','Kümmel'), z(2,'EL','Pflanzenöl') ],
    schritte:'Fleisch salzen, mit Kümmel einreiben und in einem Bräter in heißem Öl rundum anbraten. Zwiebelwürfel dazugeben und mit Brühe ablöschen.\nZugedeckt bei 180 °C etwa 90 Minuten schmoren, dabei gelegentlich mit Bratensaft übergießen.\nRotkohl mit dem geriebenen Apfel erwärmen. Braten in Scheiben schneiden und mit Rotkohl und Salzkartoffeln servieren.' },
  { id:'b97', name:'Hackbraten mit Salzkartoffeln', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🍽️',
    geraet:'backofen', zutaten:[ z(600,'g','Gemischtes Hackfleisch'), z(1,'Stück','Ei'), z(50,'g','Paniermehl'), z(1,'Stück','Zwiebel'), z(800,'g','Kartoffeln'), z(300,'g','Karotten'), z(1,'EL','Senf'), z(200,'ml','Gemüsebrühe') ],
    schritte:'Hackfleisch mit Ei, Paniermehl, gehackter Zwiebel, Senf und Salz verkneten und zu einem Laib formen.\nIn eine Auflaufform setzen, Karottenstücke darum verteilen, Brühe angießen und bei 190 °C etwa 45 Minuten garen.\nKartoffeln als Salzkartoffeln kochen. Braten kurz ruhen lassen, in Scheiben schneiden und mit dem Bratensaft servieren.' },
  { id:'b98', name:'Bauerntopf mit Hackfleisch', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🥘',
    geraet:'herd', zutaten:[ z(500,'g','Rinderhack'), z(700,'g','Kartoffeln'), z(2,'Stück','Paprika'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(2,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und würfeln, Paprika in Stücke und Zwiebel und Knoblauch klein schneiden.\nHackfleisch in Öl krümelig anbraten, Zwiebel, Paprika und Knoblauch kurz mitbraten.\nKartoffeln und passierte Tomaten dazugeben, mit Paprikapulver und Salz würzen und zugedeckt etwa 25 Minuten garen, bis die Kartoffeln weich sind.' },
  { id:'b99', name:'Soljanka', kategorie:'Hauptgericht', zeit:35, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(300,'g','Fleischwurst'), z(150,'g','Gewürzgurken'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'EL','Kapern'), z(150,'g','Schmand'), z(1,'Stück','Zitrone'), z(500,'ml','Gemüsebrühe'), z(1,'TL','Paprikapulver') ],
    schritte:'Fleischwurst und Gewürzgurken in Streifen, Zwiebel in Würfel schneiden.\nWurst und Zwiebel in einem Topf kurz anbraten, passierte Tomaten und Brühe angießen.\nGurken und Kapern dazugeben, mit Paprikapulver und Salz würzen und etwa 15 Minuten köcheln lassen. Mit einem Klecks Schmand und Zitrone servieren.' },
  { id:'b100', name:'Backfisch im Bierteig', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🐟',
    geraet:'herd', zutaten:[ z(300,'g','Kabeljau'), z(120,'g','Mehl'), z(150,'ml','Bier'), z(1,'Stück','Ei'), z(500,'g','Kartoffeln'), z(4,'EL','Mayonnaise'), z(1,'Stück','Zitrone'), z(3,'EL','Pflanzenöl') ],
    schritte:'Mehl, Bier und Ei zu einem glatten Teig verrühren und salzen. Kartoffeln schälen und in Salzwasser garen.\nFischstücke salzen, durch den Teig ziehen und in heißem Öl von beiden Seiten goldbraun ausbacken.\nAuf Küchenpapier abtropfen lassen und mit Kartoffeln, Mayonnaise und Zitrone servieren.' },
  { id:'b101', name:'Kabeljau in Senfsoße mit Reis', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🐟',
    geraet:'herd', zutaten:[ z(300,'g','Kabeljau'), z(2,'EL','Senf'), z(150,'ml','Sahne'), z(160,'g','Reis'), z(0.5,'Bund','Dill'), z(20,'g','Butter'), z(1,'EL','Mehl') ],
    schritte:'Reis nach Packungsangabe garen.\nButter schmelzen, Mehl einrühren und mit der Sahne und 100 ml Wasser eine glatte Soße kochen. Senf unterrühren und salzen.\nFisch in Stücke schneiden, in die Soße legen und zugedeckt etwa 6 Minuten gar ziehen lassen. Mit Dill bestreuen und auf dem Reis servieren.' },
  { id:'b102', name:'Nudeln mit Garnelen & Knoblauch', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍤',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(250,'g','Garnelen'), z(3,'Zehen','Knoblauch'), z(1,'Stück','Chili'), z(3,'EL','Olivenöl'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Zitrone') ],
    schritte:'Nudeln in Salzwasser bissfest garen, etwas Nudelwasser aufheben.\nKnoblauchscheiben und Chiliringe in Olivenöl kurz andünsten, Garnelen dazugeben und von jeder Seite etwa 2 Minuten braten.\nNudeln mit etwas Nudelwasser in die Pfanne geben, durchschwenken und mit Zitronensaft, Salz und Petersilie servieren.' },
  { id:'b103', name:'Hähnchen süß-sauer mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍍',
    geraet:'herd', zutaten:[ z(300,'g','Hähnchenbrust'), z(2,'Stück','Paprika'), z(200,'g','Ananas'), z(3,'EL','Essig'), z(2,'EL','Zucker'), z(2,'EL','Sojasoße'), z(1,'EL','Speisestärke'), z(160,'g','Reis'), z(2,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Hähnchen in Stücke schneiden und in heißem Öl rundum anbraten, Paprikastücke kurz mitbraten.\nEssig, Zucker, Sojasoße und 150 ml Wasser verrühren und in die Pfanne gießen.\nSpeisestärke mit wenig Wasser anrühren, unterrühren und kurz aufkochen, bis die Soße glänzt. Ananasstücke unterheben und auf dem Reis servieren.' },
  { id:'b104', name:'Hähnchen-Gyros mit Joghurtdip & Fladenbrot', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥙',
    geraet:'herd', zutaten:[ z(350,'g','Hähnchenbrust'), z(1,'Stück','Fladenbrot'), z(200,'g','Naturjoghurt'), z(0.5,'Stück','Gurke'), z(1,'Zehen','Knoblauch'), z(100,'g','Eisbergsalat'), z(2,'Stück','Tomaten'), z(1,'TL','Oregano'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in feine Streifen schneiden und mit Oregano, Salz und Olivenöl marinieren, dann in einer heißen Pfanne knusprig braten.\nGurke grob raspeln, leicht salzen und mit Joghurt und geriebenem Knoblauch zu einem Dip verrühren.\nFladenbrot erwärmen, mit Salat, Tomaten und Gyros füllen und den Dip dazu reichen.' },
  { id:'b105', name:'Bifteki mit Reis & Tomatensalat', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    geraet:'herd', zutaten:[ z(350,'g','Rinderhack'), z(80,'g','Feta'), z(160,'g','Reis'), z(3,'Stück','Tomaten'), z(1,'Stück','Rote Zwiebel'), z(1,'TL','Kreuzkümmel'), z(2,'EL','Olivenöl'), z(0.5,'Bund','Petersilie') ],
    schritte:'Reis garen. Hackfleisch mit Kreuzkümmel, Salz und der Hälfte der gehackten Zwiebel verkneten.\nAus der Masse flache Frikadellen formen, je ein Stück Feta in die Mitte drücken und gut verschließen.\nBifteki in Olivenöl von jeder Seite etwa 5 Minuten braten. Mit Reis und einem Salat aus Tomaten, Zwiebelringen, Petersilie und Olivenöl servieren.' },
  { id:'b106', name:'Moussaka', kategorie:'Hauptgericht', zeit:70, portionen:4, icon:'🍆',
    geraet:'backofen', zutaten:[ z(500,'g','Rinderhack'), z(2,'Stück','Aubergine'), z(400,'g','Kartoffeln'), z(400,'g','Passierte Tomaten'), z(400,'ml','Milch'), z(40,'g','Butter'), z(40,'g','Mehl'), z(80,'g','Geriebener Käse'), z(1,'TL','Zimt'), z(2,'EL','Olivenöl') ],
    schritte:'Auberginen in Scheiben schneiden, salzen und in Olivenöl von beiden Seiten anbraten. Kartoffelscheiben in Salzwasser etwa 8 Minuten vorkochen.\nHackfleisch krümelig anbraten, passierte Tomaten und Zimt dazugeben und 10 Minuten köcheln lassen.\nButter schmelzen, Mehl einrühren und mit der Milch eine Béchamel kochen. Hack, Kartoffeln und Auberginen in eine Form schichten, Béchamel und Käse darübergeben und bei 190 °C etwa 35 Minuten backen.' },
  { id:'b107', name:'Ratatouille mit Couscous', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍆',
    geraet:'herd', zutaten:[ z(1,'Stück','Zucchini'), z(1,'Stück','Aubergine'), z(2,'Stück','Paprika'), z(3,'Stück','Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(160,'g','Couscous'), z(3,'EL','Olivenöl'), z(1,'TL','Oregano') ],
    schritte:'Gemüse in mundgerechte Stücke schneiden. Zwiebel und Knoblauch in Olivenöl andünsten.\nAubergine und Paprika dazugeben und 5 Minuten braten, dann Zucchini und Tomaten unterrühren. Mit Oregano und Salz würzen und zugedeckt etwa 15 Minuten schmoren.\nCouscous mit heißem Wasser quellen lassen, auflockern und das Ratatouille darauf anrichten.' },
  { id:'b108', name:'Gemüse-Quiche', kategorie:'Hauptgericht', zeit:50, portionen:4, icon:'🥧',
    geraet:'backofen', zutaten:[ z(1,'Packung','Blätterteig'), z(3,'Stück','Eier'), z(200,'ml','Sahne'), z(1,'Stück','Zucchini'), z(1,'Stück','Paprika'), z(100,'g','Geriebener Käse'), z(1,'Prise','Muskat') ],
    schritte:'Blätterteig in eine gefettete Quiche- oder Springform legen und einen Rand hochziehen.\nZucchini und Paprika klein würfeln und auf dem Teig verteilen.\nEier mit Sahne, Salz und Muskat verquirlen, darübergießen und mit Käse bestreuen. Bei 190 °C etwa 30 Minuten goldbraun backen.' },
  { id:'b109', name:'Spinat-Feta-Strudel', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🥬',
    geraet:'backofen', zutaten:[ z(1,'Packung','Blätterteig'), z(400,'g','Blattspinat'), z(150,'g','Feta'), z(1,'Stück','Ei'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Zwiebel'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch in Olivenöl andünsten, Spinat dazugeben und zusammenfallen lassen. Gut ausdrücken und mit zerbröckeltem Feta mischen.\nDie Füllung auf dem Blätterteig verteilen, Seiten einschlagen und aufrollen.\nMit verquirltem Ei bestreichen und bei 200 °C etwa 22 Minuten knusprig backen.' },
  { id:'b110', name:'Tortellini in Schinken-Sahne-Soße', kategorie:'Hauptgericht', zeit:15, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(400,'g','Tortellini'), z(100,'g','Kochschinken'), z(200,'ml','Sahne'), z(100,'g','Erbsen'), z(30,'g','Parmesan') ],
    schritte:'Tortellini in Salzwasser nach Packungsangabe garen.\nSchinkenstreifen in einer Pfanne kurz anbraten, Sahne und Erbsen dazugeben und 3 Minuten köcheln lassen.\nTortellini abgießen, in der Soße schwenken und mit Parmesan servieren.' },
  { id:'b111', name:'Nudeln Carbonara', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(120,'g','Speck'), z(2,'Stück','Eier'), z(50,'g','Parmesan'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Pfeffer') ],
    schritte:'Nudeln in Salzwasser bissfest garen, eine Tasse Nudelwasser aufheben.\nSpeckwürfel in einer Pfanne knusprig auslassen, Knoblauch kurz mitrösten und die Pfanne vom Herd nehmen.\nEier mit geriebenem Parmesan verquirlen. Nudeln in die Pfanne geben, Eiermischung mit etwas Nudelwasser unterrühren, bis eine cremige Soße entsteht. Mit Pfeffer servieren.' },
  { id:'b112', name:'Pasta mit Spargel & Schinken', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍝',
    geraet:'herd', zutaten:[ z(250,'g','Nudeln'), z(400,'g','Spargel'), z(100,'g','Kochschinken'), z(150,'ml','Sahne'), z(30,'g','Parmesan'), z(20,'g','Butter') ],
    schritte:'Spargel schälen, holzige Enden abschneiden und die Stangen in Stücke schneiden.\nNudeln garen und die Spargelstücke in den letzten 5 Minuten mit ins Nudelwasser geben.\nSchinkenstreifen in Butter anbraten, Sahne angießen und kurz köcheln lassen. Nudeln und Spargel unterheben und mit Parmesan servieren.' },
  { id:'b113', name:'Ofenkartoffeln mit Kräuterquark', kategorie:'Hauptgericht', zeit:45, portionen:2, icon:'🥔',
    geraet:'backofen', zutaten:[ z(600,'g','Kartoffeln'), z(250,'g','Magerquark'), z(2,'EL','Schnittlauch'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Gurke'), z(1,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln gründlich waschen, mit Olivenöl und Salz einreiben und bei 200 °C etwa 40 Minuten backen, bis sie weich sind.\nQuark mit gehackten Kräutern und fein gewürfelter Gurke verrühren und salzen.\nKartoffeln aufschneiden, leicht auseinanderdrücken und mit dem Kräuterquark füllen.' },
  { id:'b114', name:'Kartoffelpuffer mit Apfelmus', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥔',
    geraet:'herd', zutaten:[ z(600,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(2,'Stück','Eier'), z(2,'EL','Mehl'), z(200,'g','Apfelmus'), z(3,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln schälen und grob reiben, Zwiebel fein reiben und beides gut ausdrücken.\nMit Eiern, Mehl und Salz zu einer Masse verrühren.\nPortionsweise in heißem Öl flache Puffer von beiden Seiten knusprig braten und mit Apfelmus servieren.' },
  { id:'b115', name:'Semmelknödel mit Pilzrahm', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍄',
    geraet:'herd', zutaten:[ z(400,'g','Semmelknödel'), z(300,'g','Champignons'), z(200,'ml','Sahne'), z(1,'Stück','Zwiebel'), z(0.5,'Bund','Petersilie'), z(20,'g','Butter') ],
    schritte:'Semmelknödel in leicht siedendem Salzwasser nach Packungsangabe gar ziehen lassen.\nChampignons in Scheiben schneiden und mit der Zwiebel in Butter kräftig anbraten.\nSahne angießen, kurz einköcheln lassen und mit Salz abschmecken. Knödel mit der Pilzsoße und Petersilie servieren.' },
  { id:'b116', name:'Ofen-Hähnchenkeulen mit Kartoffeln', kategorie:'Hauptgericht', zeit:50, portionen:2, icon:'🍗',
    geraet:'backofen', zutaten:[ z(600,'g','Hähnchenkeulen'), z(500,'g','Kartoffeln'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(2,'TL','Paprikapulver'), z(2,'EL','Olivenöl'), z(2,'Zehen','Knoblauch') ],
    schritte:'Hähnchenkeulen mit Olivenöl, Paprikapulver, Salz und gepresstem Knoblauch einreiben.\nKartoffeln in Spalten und Paprika und Zwiebel in Stücke schneiden, alles auf einem Blech verteilen und die Keulen darauflegen.\nBei 200 °C etwa 40 Minuten backen, bis das Hähnchen knusprig und die Kartoffeln gar sind.' },
  { id:'b117', name:'Wirsing-Eintopf mit Hackfleisch', kategorie:'Suppe', zeit:40, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(500,'g','Wirsing'), z(500,'g','Kartoffeln'), z(300,'g','Rinderhack'), z(800,'ml','Gemüsebrühe'), z(1,'TL','Kümmel'), z(1,'Stück','Zwiebel'), z(1,'EL','Pflanzenöl') ],
    schritte:'Wirsing in Streifen und Kartoffeln in Würfel schneiden, Zwiebel hacken.\nHackfleisch in Öl krümelig anbraten, Zwiebel kurz mitbraten.\nWirsing, Kartoffeln und Brühe dazugeben, mit Kümmel und Salz würzen und zugedeckt etwa 25 Minuten garen.' },
  { id:'b118', name:'Käse-Lauch-Suppe mit Hackfleisch', kategorie:'Suppe', zeit:30, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(2,'Stück','Lauch'), z(300,'g','Rinderhack'), z(200,'g','Schmelzkäse'), z(100,'ml','Sahne'), z(700,'ml','Gemüsebrühe'), z(1,'Prise','Muskat') ],
    schritte:'Lauch putzen und in feine Ringe schneiden.\nHackfleisch in einem Topf krümelig anbraten, Lauch dazugeben und kurz mitdünsten.\nBrühe angießen und 10 Minuten köcheln lassen. Schmelzkäse und Sahne einrühren, bis der Käse geschmolzen ist, und mit Muskat und Salz abschmecken.' },
  { id:'b119', name:'Möhren-Ingwer-Suppe', kategorie:'Suppe', zeit:30, portionen:2, icon:'🥕',
    geraet:'herd', zutaten:[ z(600,'g','Karotten'), z(20,'g','Ingwer'), z(200,'ml','Kokosmilch'), z(1,'Stück','Zwiebel'), z(1,'Stück','Orange'), z(500,'ml','Gemüsebrühe'), z(1,'EL','Pflanzenöl') ],
    schritte:'Karotten in Scheiben, Zwiebel und Ingwer klein schneiden und in Öl andünsten.\nBrühe angießen und etwa 15 Minuten weich kochen.\nAlles fein pürieren, Kokosmilch und den Saft der Orange unterrühren und mit Salz abschmecken.' },
  { id:'b120', name:'Grüne-Bohnen-Eintopf', kategorie:'Suppe', zeit:35, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(500,'g','Grüne Bohnen'), z(500,'g','Kartoffeln'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(700,'ml','Gemüsebrühe') ],
    schritte:'Bohnen putzen und in Stücke schneiden, Kartoffeln würfeln.\nSpeck und Zwiebel in einem Topf anbraten.\nBohnen, Kartoffeln und Brühe dazugeben, salzen und zugedeckt etwa 25 Minuten garen.' },
  { id:'b121', name:'Linseneintopf mit Würstchen', kategorie:'Suppe', zeit:40, portionen:4, icon:'🍲',
    geraet:'herd', zutaten:[ z(250,'g','Braune Linsen'), z(400,'g','Kartoffeln'), z(2,'Stück','Karotten'), z(0.5,'Stück','Sellerie'), z(4,'Stück','Wiener Würstchen'), z(2,'EL','Essig'), z(900,'ml','Gemüsebrühe') ],
    schritte:'Linsen in der Brühe etwa 20 Minuten vorgaren.\nKartoffel-, Karotten- und Selleriewürfel dazugeben und weitere 15 Minuten garen.\nWürstchen in Scheiben in der Suppe erwärmen und den Eintopf mit Essig und Salz abschmecken.' },
  { id:'b122', name:'Blumenkohlsuppe', kategorie:'Suppe', zeit:25, portionen:2, icon:'🍲',
    geraet:'herd', zutaten:[ z(500,'g','Blumenkohl'), z(150,'g','Kartoffeln'), z(100,'ml','Sahne'), z(500,'ml','Gemüsebrühe'), z(1,'Prise','Muskat'), z(15,'g','Butter') ],
    schritte:'Blumenkohl in Röschen teilen, Kartoffeln würfeln.\nBeides in der Brühe etwa 15 Minuten weich kochen.\nSuppe fein pürieren, Sahne und Butter unterrühren und mit Muskat und Salz abschmecken.' },
  { id:'b123', name:'Spargelcremesuppe', kategorie:'Suppe', zeit:30, portionen:2, icon:'🍲',
    geraet:'herd', zutaten:[ z(500,'g','Spargel'), z(25,'g','Butter'), z(2,'EL','Mehl'), z(100,'ml','Sahne'), z(600,'ml','Gemüsebrühe'), z(0.5,'Stück','Zitrone'), z(1,'TL','Zucker') ],
    schritte:'Spargel schälen, die Spitzen abschneiden und den Rest in Stücke schneiden.\nSpargelstücke in der Brühe mit Zucker und einer Prise Salz etwa 12 Minuten garen, Spitzen in den letzten 4 Minuten mitgaren und herausnehmen.\nSuppe pürieren. Butter schmelzen, Mehl einrühren, mit der Suppe und der Sahne aufkochen. Mit Zitronensaft abschmecken und die Spitzen wieder einlegen.' },
  { id:'b124', name:'Pizzasuppe', kategorie:'Suppe', zeit:30, portionen:4, icon:'🍕',
    geraet:'herd', zutaten:[ z(400,'g','Rinderhack'), z(2,'Stück','Paprika'), z(200,'g','Champignons'), z(400,'g','Passierte Tomaten'), z(150,'ml','Sahne'), z(80,'g','Geriebener Käse'), z(1,'TL','Oregano'), z(400,'ml','Gemüsebrühe'), z(1,'EL','Pflanzenöl') ],
    schritte:'Hackfleisch in Öl krümelig anbraten. Paprikawürfel und Champignonscheiben dazugeben und kurz mitbraten.\nPassierte Tomaten und Brühe angießen und etwa 10 Minuten köcheln lassen.\nSahne unterrühren, mit Oregano und Salz würzen und mit dem Käse bestreut servieren.' },
  { id:'b125', name:'Feldsalat mit Ei & Speck', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    geraet:'herd', zutaten:[ z(100,'g','Feldsalat'), z(2,'Stück','Eier'), z(60,'g','Speck'), z(1,'Stück','Zwiebel'), z(2,'EL','Essig'), z(2,'EL','Pflanzenöl'), z(1,'TL','Senf') ],
    schritte:'Eier etwa 9 Minuten hart kochen, abschrecken, pellen und vierteln. Feldsalat gründlich waschen und trocken schleudern.\nSpeckwürfel in einer Pfanne knusprig auslassen.\nEssig, Öl, Senf und gehackte Zwiebel zu einem Dressing verrühren. Salat damit mischen und mit Ei und warmem Speck anrichten.' },
  { id:'b126', name:'Möhrensalat mit Apfel', kategorie:'Salat', zeit:10, portionen:2, icon:'🥕',
    geraet:'keins', zutaten:[ z(400,'g','Karotten'), z(1,'Stück','Apfel'), z(0.5,'Stück','Zitrone'), z(1,'EL','Honig'), z(30,'g','Walnüsse') ],
    schritte:'Karotten schälen und grob raspeln, Apfel ebenfalls raspeln oder in feine Stifte schneiden.\nAlles mit Zitronensaft und Honig mischen.\nWalnüsse grob hacken, darüberstreuen und den Salat kurz ziehen lassen.' },
  { id:'b127', name:'Gurkensalat mit Dill', kategorie:'Salat', zeit:10, portionen:2, icon:'🥒',
    geraet:'keins', zutaten:[ z(1,'Stück','Gurke'), z(150,'g','Schmand'), z(1,'Bund','Dill'), z(1,'EL','Essig'), z(1,'TL','Zucker'), z(1,'Prise','Salz') ],
    schritte:'Gurke in dünne Scheiben hobeln, leicht salzen und 10 Minuten ziehen lassen, dann das Wasser abgießen.\nSchmand mit Essig, Zucker und gehacktem Dill verrühren.\nGurkenscheiben unter das Dressing heben und kalt servieren.' },
  { id:'b128', name:'Eiersalat', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    geraet:'herd', zutaten:[ z(4,'Stück','Eier'), z(4,'EL','Mayonnaise'), z(1,'TL','Senf'), z(80,'g','Gewürzgurken'), z(1,'EL','Schnittlauch') ],
    schritte:'Eier etwa 9 Minuten hart kochen, abschrecken und pellen.\nEier und Gewürzgurken in kleine Würfel schneiden.\nMit Mayonnaise, Senf und Schnittlauch mischen und mit Salz und Pfeffer abschmecken. Kurz durchziehen lassen.' },
  { id:'b129', name:'Matjes nach Hausfrauenart', kategorie:'Salat', zeit:20, portionen:2, icon:'🐟',
    geraet:'keins', zutaten:[ z(250,'g','Matjes'), z(1,'Stück','Apfel'), z(1,'Stück','Rote Zwiebel'), z(150,'g','Schmand'), z(80,'g','Gewürzgurken'), z(0.5,'Bund','Dill') ],
    schritte:'Matjes in mundgerechte Stücke schneiden.\nApfel, Zwiebel und Gurken klein würfeln und mit dem Schmand verrühren.\nMatjesstücke unterheben, mit Dill bestreuen und gut gekühlt servieren. Dazu passen Pellkartoffeln.' },
  { id:'b130', name:'Bayerischer Krautsalat mit Speck', kategorie:'Salat', zeit:25, portionen:4, icon:'🥗',
    geraet:'herd', zutaten:[ z(600,'g','Weißkohl'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(4,'EL','Essig'), z(1,'TL','Kümmel'), z(2,'EL','Pflanzenöl'), z(1,'TL','Zucker') ],
    schritte:'Weißkohl fein hobeln, salzen und kräftig durchkneten, bis er weich wird.\nSpeck und Zwiebel würfeln und in einer Pfanne auslassen.\nEssig, Öl, Zucker und Kümmel verrühren, alles über den Kohl geben und mindestens 30 Minuten ziehen lassen.' },
  { id:'b131', name:'Strammer Max', kategorie:'Snack', zeit:10, portionen:2, icon:'🍳',
    geraet:'herd', zutaten:[ z(4,'Scheiben','Vollkornbrot'), z(100,'g','Kochschinken'), z(2,'Stück','Eier'), z(60,'g','Gewürzgurken'), z(15,'g','Butter') ],
    schritte:'Brote mit Butter bestreichen und mit dem Kochschinken belegen.\nAus den Eiern in einer Pfanne zwei Spiegeleier braten.\nJe ein Spiegelei auf die Brote setzen und mit Gurkenscheiben servieren.' },
  { id:'b132', name:'Pizzabrötchen', kategorie:'Snack', zeit:20, portionen:2, icon:'🍕',
    geraet:'backofen', zutaten:[ z(2,'Stück','Brötchen'), z(150,'g','Passierte Tomaten'), z(60,'g','Salami'), z(80,'g','Geriebener Käse'), z(1,'TL','Oregano') ],
    schritte:'Brötchen halbieren und die Hälften mit den passierten Tomaten bestreichen.\nMit Oregano bestreuen, Salamischeiben darauflegen und mit Käse bedecken.\nBei 200 °C etwa 10 Minuten backen, bis der Käse goldbraun ist.' },
  { id:'b133', name:'Gebackener Feta mit Kirschtomaten', kategorie:'Snack', zeit:25, portionen:2, icon:'🍅',
    geraet:'backofen', zutaten:[ z(200,'g','Feta'), z(250,'g','Kirschtomaten'), z(2,'Zehen','Knoblauch'), z(2,'EL','Olivenöl'), z(1,'TL','Oregano') ],
    schritte:'Feta in eine kleine Auflaufform legen und die halbierten Kirschtomaten darum verteilen.\nKnoblauch in Scheiben darübergeben, mit Olivenöl beträufeln und mit Oregano bestreuen.\nBei 200 °C etwa 18 Minuten backen, bis der Feta weich ist. Mit Brot servieren.' },
  { id:'b134', name:'Süßkartoffel-Pommes mit Dip', kategorie:'Snack', zeit:35, portionen:2, icon:'🍟',
    geraet:'backofen', zutaten:[ z(500,'g','Süßkartoffeln'), z(1,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl'), z(120,'g','Schmand'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Süßkartoffeln schälen, in Stifte schneiden und mit Öl, Paprikapulver und Salz mischen.\nAuf einem Blech verteilen und bei 200 °C etwa 25 Minuten backen, einmal wenden.\nSchmand mit Schnittlauch und Salz verrühren und als Dip dazu servieren.' },
  { id:'b135', name:'Zwiebelkuchen', kategorie:'Snack', zeit:60, portionen:4, icon:'🧅',
    geraet:'backofen', zutaten:[ z(300,'g','Mehl'), z(1,'Packung','Trockenhefe'), z(700,'g','Zwiebeln'), z(100,'g','Speck'), z(200,'g','Schmand'), z(2,'Stück','Eier'), z(1,'TL','Kümmel'), z(20,'g','Butter') ],
    schritte:'Mehl, Hefe, Salz und etwa 180 ml lauwarmes Wasser zu einem Teig kneten und 30 Minuten gehen lassen.\nZwiebelringe mit Speckwürfeln in der Butter glasig dünsten und etwas abkühlen lassen.\nTeig auf einem Blech ausrollen, Zwiebelmasse darauf verteilen und mit der Mischung aus Schmand, Eiern und Kümmel übergießen. Bei 200 °C etwa 30 Minuten backen.' },
  { id:'b136', name:'Guacamole mit Tortilla-Chips', kategorie:'Snack', zeit:15, portionen:2, icon:'🥑',
    geraet:'keins', zutaten:[ z(2,'Stück','Avocado'), z(100,'g','Tortilla-Chips'), z(1,'Stück','Limette'), z(1,'Stück','Tomaten'), z(0.5,'Stück','Rote Zwiebel'), z(0.5,'Bund','Koriander'), z(1,'Prise','Salz') ],
    schritte:'Avocados halbieren, entkernen und das Fruchtfleisch mit einer Gabel grob zerdrücken.\nTomate und Zwiebel fein würfeln und mit Limettensaft, gehacktem Koriander und Salz unterrühren.\nKurz durchziehen lassen und mit den Tortilla-Chips servieren.' },
  { id:'b137', name:'Käsekuchen', kategorie:'Dessert', zeit:70, portionen:4, icon:'🍰',
    geraet:'backofen', zutaten:[ z(500,'g','Magerquark'), z(200,'g','Mehl'), z(100,'g','Butter'), z(150,'g','Zucker'), z(3,'Stück','Eier'), z(1,'Packung','Vanillezucker'), z(1,'Stück','Zitrone'), z(1,'TL','Backpulver') ],
    schritte:'Mehl, die Hälfte des Zuckers, Backpulver und Butter zu einem Teig verkneten und eine gefettete Springform damit auskleiden.\nQuark mit dem restlichen Zucker, Eiern, Vanillezucker und Zitronenabrieb glatt rühren.\nDie Quarkmasse auf den Boden geben und bei 175 °C etwa 50 Minuten backen. Im ausgeschalteten Ofen auskühlen lassen.' },
  { id:'b138', name:'Rote Grütze mit Vanillesoße', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍓',
    geraet:'herd', zutaten:[ z(400,'g','Beeren'), z(200,'g','Kirschen'), z(2,'EL','Speisestärke'), z(80,'g','Zucker'), z(400,'ml','Milch'), z(1,'Packung','Vanillezucker') ],
    schritte:'Beeren und Kirschen mit der Hälfte des Zuckers und 100 ml Wasser kurz aufkochen.\nSpeisestärke mit wenig kaltem Wasser anrühren, unterrühren und einmal aufkochen, bis die Grütze bindet. Abkühlen lassen.\nMilch mit dem restlichen Zucker und Vanillezucker erwärmen und als Soße zur Grütze servieren.' },
  { id:'b139', name:'Bratapfel mit Vanillesoße', kategorie:'Dessert', zeit:40, portionen:2, icon:'🍎',
    geraet:'backofen', zutaten:[ z(2,'Stück','Äpfel'), z(30,'g','Walnüsse'), z(30,'g','Rosinen'), z(2,'EL','Honig'), z(1,'TL','Zimt'), z(10,'g','Butter'), z(250,'ml','Milch'), z(1,'Packung','Vanillezucker'), z(1,'EL','Speisestärke') ],
    schritte:'Äpfel waschen und das Kerngehäuse ausstechen. Walnüsse hacken und mit Rosinen, Honig und Zimt mischen.\nDie Mischung in die Äpfel füllen, je eine Butterflocke daraufsetzen und bei 180 °C etwa 25 Minuten backen.\nMilch mit Vanillezucker aufkochen, mit der angerührten Speisestärke binden und warm zu den Bratäpfeln servieren.' },
  { id:'b140', name:'Schokoladenmousse', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍫',
    geraet:'keins', zutaten:[ z(200,'g','Zartbitterschokolade'), z(300,'ml','Sahne'), z(2,'Stück','Eier'), z(1,'EL','Zucker') ],
    schritte:'Schokolade grob hacken und über einem Wasserbad schmelzen, dann etwas abkühlen lassen.\nEier mit dem Zucker über dem Wasserbad warm und schaumig aufschlagen und unter die Schokolade rühren.\nSahne steif schlagen und vorsichtig unterheben. Die Mousse auf Gläser verteilen und mindestens 2 Stunden kalt stellen.' },
  { id:'b141', name:'Marmorkuchen', kategorie:'Dessert', zeit:60, portionen:4, icon:'🍰',
    geraet:'backofen', zutaten:[ z(250,'g','Mehl'), z(200,'g','Butter'), z(180,'g','Zucker'), z(4,'Stück','Eier'), z(80,'ml','Milch'), z(2,'EL','Kakao'), z(2,'TL','Backpulver'), z(1,'Packung','Vanillezucker') ],
    schritte:'Butter, Zucker und Vanillezucker cremig rühren, die Eier einzeln unterrühren. Mehl mit Backpulver mischen und mit der Milch unterrühren.\nZwei Drittel des Teigs in eine gefettete Kastenform geben. Den Rest mit Kakao und einem Schuss Milch verrühren und darauf verteilen.\nMit einer Gabel spiralförmig durch den Teig ziehen und bei 175 °C etwa 50 Minuten backen.' },
  { id:'b142', name:'Apfelstrudel mit Vanilleeis', kategorie:'Dessert', zeit:45, portionen:4, icon:'🍏',
    geraet:'backofen', zutaten:[ z(1,'Packung','Blätterteig'), z(4,'Stück','Äpfel'), z(50,'g','Rosinen'), z(1,'TL','Zimt'), z(50,'g','Zucker'), z(30,'g','Paniermehl'), z(30,'g','Butter'), z(200,'g','Vanilleeis') ],
    schritte:'Äpfel schälen, in dünne Scheiben schneiden und mit Rosinen, Zimt, Zucker und Paniermehl mischen.\nDie Füllung auf dem Blätterteig verteilen, die Ränder einschlagen und den Strudel aufrollen.\nMit geschmolzener Butter bestreichen und bei 190 °C etwa 25 Minuten goldbraun backen. Warm mit Vanilleeis servieren.' },
  { id:'b143', name:'Eiweiß-Shake mit Banane', kategorie:'Frühstück', zeit:5, portionen:1, icon:'🥤',
    geraet:'keins', zutaten:[ z(250,'ml','Protein-Milch'), z(30,'g','Eiweißpulver'), z(1,'Stück','Banane') ],
    schritte:'Banane schälen und in Stücke brechen.\nAlles in einen Mixer geben oder in einem hohen Gefäß mit dem Pürierstab fein mixen.\nSofort trinken.' },
  { id:'b144', name:'Porridge Apfel-Zimt mit Eiweißpulver', kategorie:'Frühstück', zeit:10, portionen:1, icon:'🥣',
    geraet:'herd', zutaten:[ z(65,'g','Porridge Apfel-Zimt (Fertigprodukt)'), z(200,'ml','Protein-Milch'), z(20,'g','Eiweißpulver') ],
    schritte:'Protein-Milch in einem Topf auf dem Herd erhitzen (nicht kochen).\nDas Porridge-Fertigprodukt einrühren und nach Packungsangabe quellen lassen.\nVom Herd nehmen, das Eiweißpulver kräftig unterrühren und warm servieren.' },
  { id:'b145', name:'Eiweiß-Quark mit Beeren', kategorie:'Snack', zeit:5, portionen:1, icon:'🍓',
    geraet:'keins', zutaten:[ z(250,'g','Magerquark'), z(30,'g','Eiweißpulver'), z(100,'g','Beeren') ],
    schritte:'Magerquark mit dem Eiweißpulver glatt rühren; bei Bedarf einen Schluck Protein-Milch oder Wasser dazugeben.\nBeeren waschen und darübergeben.' },
  { id:'b146', name:'Pellkartoffeln mit Kräuterquark (Mikrowelle)', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🥔', geraet:'mikrowelle',
    zutaten:[ z(600,'g','Kartoffeln'), z(250,'g','Magerquark'), z(30,'ml','Milch'), z(10,'g','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln gründlich waschen und rundherum mit einer Gabel einstechen.\nIn ein mikrowellengeeignetes Gefäß mit Deckel legen und bei 800 Watt etwa 12 Minuten garen, nach der Hälfte der Zeit wenden. Danach 2 Minuten ruhen lassen.\nMagerquark mit Milch glatt rühren, Schnittlauch in Röllchen schneiden und unterrühren, mit Salz abschmecken.\nKartoffeln längs aufschneiden, leicht auseinanderdrücken und mit dem Kräuterquark füllen.' },
  { id:'b147', name:'Rührei aus der Mikrowelle', kategorie:'Frühstück', zeit:5, portionen:2, icon:'🍳', geraet:'mikrowelle',
    zutaten:[ z(4,'Stück','Eier'), z(30,'ml','Milch'), z(10,'g','Butter'), z(1,'Prise','Salz'), z(1,'EL','Schnittlauch') ],
    schritte:'Eier mit Milch und Salz in einer mikrowellengeeigneten Schüssel verquirlen, Butter in Flöckchen dazugeben.\nBei 600 Watt 30 Sekunden garen, gut umrühren und in 30-Sekunden-Schritten weitergaren, bis das Ei cremig gestockt ist (insgesamt etwa 2 Minuten).\nMit Schnittlauch bestreuen und sofort servieren.' },
  { id:'b148', name:'Schoko-Tassenkuchen aus der Mikrowelle', kategorie:'Dessert', zeit:5, portionen:1, icon:'🍫', geraet:'mikrowelle',
    zutaten:[ z(4,'EL','Mehl'), z(2,'EL','Kakao'), z(2,'EL','Zucker'), z(1,'TL','Backpulver'), z(45,'ml','Milch'), z(2,'EL','Pflanzenöl') ],
    schritte:'Alle trockenen Zutaten in einer großen mikrowellengeeigneten Tasse vermischen.\nMilch und Öl dazugeben und zu einem glatten Teig verrühren.\nBei 800 Watt etwa 90 Sekunden backen, bis der Kuchen aufgegangen und in der Mitte gerade fest ist. Kurz abkühlen lassen und direkt aus der Tasse essen.' }
];
/* Dauerhaft deaktivierte Presets (mise-v15): Diese Rezepte basieren
   grundlegend auf Haferflocken, die Chanti nicht essen möchte. Sie
   stehen nicht mehr in BEISPIEL_REZEPTE, werden bei jedem Laden aus
   gespeicherten Daten entfernt und in entferntePresets eingetragen,
   damit sie nicht wieder nachgefüllt werden. Plan-Einträge, die noch
   auf sie zeigen, verfallen einfach (das Rezept fehlt dann im Plan);
   der Plan selbst wird nicht angefasst. */
const DEAKTIVIERTE_PRESETS = ['b12', 'b15', 'b87'];
/* Einmalige Anpassung gespeicherter Presets (mise-v15): Bei diesen
   Rezepten wurden Haferflocken-/Knuspermüsli-Zutaten ersetzt. Enthält
   die gespeicherte Fassung noch die alte Zutat, wird sie durch die
   neue Preset-Fassung ersetzt. Selbst angelegte Rezepte des Nutzers
   werden nie angefasst. */
const MIGRATION_V15_IDS = ['b1', 'b13', 'b17', 'b74', 'b84'];
const KATEGORIE_ICONS = { 'Frühstück':'🍳', 'Hauptgericht':'🍽️', 'Suppe':'🍲', 'Salat':'🥗', 'Snack':'🥪', 'Dessert':'🍰' };

/* ---------- Preis-Richtwerte (Teil 1: Kosten-Schätzung) ---------- */
/* Durchschnittliche deutsche Supermarkt-Preise als RICHTWERTE (Schätzung,
   keine echten Ladenpreise). p = Preis in € pro Basiseinheit, f = Familie:
   'g' → pro Gramm, 'ml' → pro Milliliter, sonst pro Stück/Dose/Packung/Bund/
   Zehen/Scheiben. Jede Zutat der mitgelieferten Rezepte hat einen Eintrag,
   damit jedes Rezept berechenbar ist (Test prüft das). */
const PREISE = {
  'apfel':{p:0.45,f:'Stück'}, 'äpfel':{p:0.45,f:'Stück'}, 'apfelmus':{p:0.0035,f:'g'},
  'avocado':{p:1.19,f:'Stück'}, 'backpulver':{p:0.008,f:'g'}, 'balsamico-essig':{p:0.012,f:'ml'},
  'banane':{p:0.35,f:'Stück'}, 'basilikum':{p:0.79,f:'Bund'}, 'basmatireis':{p:0.0028,f:'g'},
  'beeren':{p:0.012,f:'g'}, 'birne':{p:0.50,f:'Stück'}, 'blattspinat':{p:0.008,f:'g'},
  'blaubeeren':{p:0.016,f:'g'}, 'bratwurst':{p:0.85,f:'Stück'}, 'braune linsen':{p:0.0025,f:'g'},
  'brokkoli':{p:0.0035,f:'g'}, 'butter':{p:0.011,f:'g'}, 'champignons':{p:0.009,f:'g'},
  'cheddar':{p:0.016,f:'g'}, 'chiasamen':{p:0.012,f:'g'}, 'chili':{p:0.20,f:'Stück'},
  'chiliflocken':{p:0.02,f:'g'}, 'ciabatta':{p:1.29,f:'Stück'}, 'couscous':{p:0.0022,f:'g'},
  'currypulver':{p:0.012,f:'g'}, 'datteln':{p:0.012,f:'g'}, 'ei':{p:0.32,f:'Stück'},
  'eier':{p:0.32,f:'Stück'}, 'eiweißpulver':{p:0.02,f:'g'}, 'eisbergsalat':{p:0.005,f:'g'}, 'erbsen':{p:0.0028,f:'g'},
  'erdnussbutter':{p:0.008,f:'ml'}, 'erdnüsse':{p:0.009,f:'g'}, 'essig':{p:0.002,f:'ml'},
  'feta':{p:0.013,f:'g'}, 'frischkäse':{p:0.006,f:'g'}, 'frühlingszwiebeln':{p:0.15,f:'Stück'},
  'gehackte tomaten':{p:0.0022,f:'g'}, 'gelatine':{p:0.89,f:'Packung'},
  'gemischtes hackfleisch':{p:0.009,f:'g'}, 'gemüsebrühe':{p:0.0015,f:'ml'},
  'geriebener käse':{p:0.011,f:'g'}, 'gnocchi':{p:0.005,f:'g'}, 'griechischer joghurt':{p:0.0045,f:'g'},
  'grieß':{p:0.0018,f:'g'}, 'gurke':{p:0.79,f:'Stück'},
  'hähnchenbrust':{p:0.011,f:'g'}, 'haselnüsse':{p:0.016,f:'g'}, 'honig':{p:0.011,f:'ml'},
  'hummus':{p:0.008,f:'g'}, 'ingwer':{p:0.012,f:'g'}, 'kaffee':{p:0.001,f:'ml'},
  'kakao':{p:0.012,f:'g'}, 'kapern':{p:0.015,f:'g'}, 'karotte':{p:0.15,f:'Stück'},
  'karotten':{p:0.15,f:'Stück'}, 'kartoffeln':{p:0.0013,f:'g'}, 'kichererbsen':{p:0.003,f:'g'},
  'kidneybohnen':{p:0.003,f:'g'}, 'kirschen':{p:0.009,f:'g'}, 'kirschtomaten':{p:0.008,f:'g'},
  'knoblauch':{p:0.12,f:'Zehen'}, 'knuspermüsli':{p:0.006,f:'g'}, 'kochschinken':{p:0.014,f:'g'},
  'kokosmilch':{p:0.0035,f:'ml'}, 'kokosraspel':{p:0.008,f:'g'}, 'kreuzkümmel':{p:0.02,f:'g'},
  'kürbis':{p:0.0025,f:'g'}, 'kürbiskerne':{p:0.014,f:'g'}, 'lachsfilet':{p:0.025,f:'g'},
  'lauch':{p:0.79,f:'Stück'}, 'limette':{p:0.40,f:'Stück'},
  'löffelbiskuits':{p:0.008,f:'g'}, 'magerquark':{p:0.0028,f:'g'}, 'mais':{p:0.003,f:'g'},
  'mascarpone':{p:0.011,f:'g'}, 'maultaschen':{p:0.007,f:'g'},
  'mayonnaise':{p:0.005,f:'ml'}, 'mehl':{p:0.0012,f:'g'},
  'milch':{p:0.0013,f:'ml'}, 'protein-milch':{p:0.0018,f:'ml'}, 'milchreis':{p:0.0022,f:'g'}, 'mozzarella':{p:0.011,f:'g'},
  'muskat':{p:0.04,f:'g'}, 'naturjoghurt':{p:0.003,f:'g'}, 'oliven':{p:0.012,f:'g'},
  'olivenöl':{p:0.011,f:'ml'}, 'oregano':{p:0.02,f:'g'}, 'paniermehl':{p:0.003,f:'g'},
  'paprika':{p:0.89,f:'Stück'}, 'paprikapulver':{p:0.012,f:'g'}, 'parmesan':{p:0.024,f:'g'},
  'passierte tomaten':{p:0.002,f:'g'}, 'pesto':{p:0.014,f:'g'},
  'petersilie':{p:0.79,f:'Bund'}, 'pflanzenöl':{p:0.002,f:'ml'}, 'puderzucker':{p:0.002,f:'g'},
  'quinoa':{p:0.005,f:'g'}, 'reis':{p:0.002,f:'g'},
  'ricotta':{p:0.009,f:'g'}, 'rinderhack':{p:0.013,f:'g'},
  'rindfleisch':{p:0.017,f:'g'}, 'risottoreis':{p:0.003,f:'g'}, 'römersalat':{p:1.19,f:'Stück'},
  'rote bete':{p:0.004,f:'g'}, 'rote linsen':{p:0.0028,f:'g'}, 'rote zwiebel':{p:0.30,f:'Stück'},
  'rotwein':{p:0.005,f:'ml'}, 'rucola':{p:0.014,f:'g'}, 'sahne':{p:0.003,f:'ml'},
  'salz':{p:0.001,f:'g'}, 'sauerkraut':{p:0.0025,f:'g'}, 'schmand':{p:0.005,f:'g'},
  'schnittlauch':{p:0.03,f:'g'}, 'schweinefilet':{p:0.013,f:'g'}, 'schweineschnitzel':{p:1.10,f:'Stück'},
  'seelachsfilet':{p:0.016,f:'g'}, 'sellerie':{p:1.49,f:'Stück'}, 'senf':{p:0.004,f:'ml'},
  'sojasoße':{p:0.006,f:'ml'}, 'spätzle':{p:0.005,f:'g'},
  'speck':{p:0.015,f:'g'}, 'süßkartoffeln':{p:0.003,f:'g'},
  'tahini':{p:0.012,f:'ml'}, 'thunfisch':{p:1.79,f:'Dose'},
  'tomaten':{p:0.45,f:'Stück'}, 'tomatenmark':{p:0.004,f:'ml'}, 'tortilla-wraps':{p:0.45,f:'Stück'},
  'trockenhefe':{p:0.39,f:'Packung'}, 'vanillezucker':{p:0.15,f:'Packung'},
  'vollkornbrot':{p:0.22,f:'Scheiben'}, 'walnüsse':{p:0.018,f:'g'}, 'weißbrot':{p:0.15,f:'Scheiben'},
  'weiße bohnen':{p:0.003,f:'g'}, 'weißwein':{p:0.005,f:'ml'}, 'wiener würstchen':{p:0.55,f:'Stück'},
  'zartbitterschokolade':{p:0.011,f:'g'}, 'zimt':{p:0.015,f:'g'}, 'zitrone':{p:0.39,f:'Stück'},
  'zitronen':{p:0.39,f:'Stück'}, 'zucchini':{p:0.69,f:'Stück'}, 'zucker':{p:0.0012,f:'g'},
  'zwiebel':{p:0.20,f:'Stück'}, 'zwiebeln':{p:0.0016,f:'g'},
  'ananas':{p:0.004,f:'g'}, 'aubergine':{p:1.19,f:'Stück'}, 'bergkäse':{p:0.014,f:'g'},
  'bier':{p:0.0012,f:'ml'}, 'blätterteig':{p:1.19,f:'Packung'}, 'blumenkohl':{p:0.0035,f:'g'},
  'brötchen':{p:0.45,f:'Stück'}, 'dill':{p:0.79,f:'Bund'}, 'feldsalat':{p:0.014,f:'g'},
  'fleischwurst':{p:0.009,f:'g'}, 'fladenbrot':{p:0.99,f:'Stück'}, 'garnelen':{p:0.028,f:'g'},
  'gewürzgurken':{p:0.006,f:'g'}, 'grüne bohnen':{p:0.006,f:'g'}, 'hähnchenkeulen':{p:0.008,f:'g'},
  'kabeljau':{p:0.018,f:'g'}, 'kassler':{p:0.011,f:'g'}, 'ketchup':{p:0.004,f:'ml'},
  'koriander':{p:0.79,f:'Bund'}, 'kümmel':{p:0.02,f:'g'}, 'mandeln':{p:0.016,f:'g'},
  'mango':{p:1.29,f:'Stück'}, 'matjes':{p:0.016,f:'g'}, 'orange':{p:0.45,f:'Stück'},
  'pfeffer':{p:0.03,f:'g'}, 'pommes frites':{p:0.003,f:'g'}, 'porridge apfel-zimt (fertigprodukt)':{p:0.008,f:'g'}, 'räucherlachs':{p:0.03,f:'g'},
  'rinderrouladen':{p:1.80,f:'Stück'}, 'rosinen':{p:0.009,f:'g'}, 'rotkohl':{p:0.0022,f:'g'},
  'salami':{p:0.014,f:'g'}, 'schmelzkäse':{p:0.009,f:'g'}, 'schweinebraten':{p:0.012,f:'g'},
  'semmelknödel':{p:0.007,f:'g'}, 'spargel':{p:0.012,f:'g'}, 'speisestärke':{p:0.004,f:'g'},
  'tortellini':{p:0.008,f:'g'}, 'tortilla-chips':{p:0.008,f:'g'}, 'vanilleeis':{p:0.005,f:'g'},
  'weißkohl':{p:0.0018,f:'g'}, 'wirsing':{p:0.0028,f:'g'},
  /* Haushalts-Standard (nachträglich ergänzt): generische Nudeln und weitere
     Alltags-Zutaten, die in einem normalen Haushalt erwartet werden. */
  'nudeln':{p:0.0022,f:'g'}, 'chinanudeln':{p:0.004,f:'g'}, 'sonnenblumenöl':{p:0.0018,f:'ml'},
  'cornflakes':{p:0.006,f:'g'}, 'tee':{p:0.06,f:'Stück'}, 'marmelade':{p:0.005,f:'g'},
  'nutella':{p:0.008,f:'g'}, 'pizzateig':{p:0.003,f:'g'}, 'tk-gemüsemischung':{p:0.003,f:'g'},
  'frischhefe':{p:0.0036,f:'g'}, 'gouda':{p:0.011,f:'g'}
};
/* Stückgewichte (Gramm pro Stück) – für Umrechnungen zwischen Stück- und
   Gewichtsangaben, z. B. wenn ein Angebot pro 500 g gilt, die Liste aber
   Stück zählt (Zitronen) oder umgekehrt (Wiener Würstchen). */
const STUECK_GEWICHT = {
  'zwiebel':110, 'zwiebeln':110, 'rote zwiebel':120, 'kartoffeln':120, 'zitrone':120,
  'zitronen':120, 'apfel':180, 'äpfel':180, 'banane':130, 'birne':160, 'avocado':160,
  'paprika':160, 'gurke':300, 'zucchini':200, 'karotte':100, 'karotten':100, 'tomaten':120,
  'limette':60, 'chili':15, 'lauch':180, 'sellerie':300, 'frühlingszwiebeln':15, 'ei':60,
  'eier':60, 'eisbergsalat':300, 'römersalat':250, 'wiener würstchen':50, 'bratwurst':100,
  'schweineschnitzel':150, 'ciabatta':250, 'tortilla-wraps':60, 'aubergine':300,
  'orange':150, 'mango':200, 'fladenbrot':200, 'blumenkohl':800
};
/* Löffel-Maße in Gramm für trockene Zutaten (EL/TL) */
const EL_GEWICHT = { 'mehl':10, 'zucker':15, 'paniermehl':8, 'kakao':6, 'currypulver':7, 'paprikapulver':8, 'chiasamen':10, 'kürbiskerne':10, 'kapern':12, 'schnittlauch':3 };
const TL_GEWICHT = { 'backpulver':3, 'kreuzkümmel':2, 'oregano':1.5, 'zimt':2.5, 'salz':6, 'paprikapulver':3 };
/* Flüssige/pastöse Zutaten: EL/TL werden in ml umgerechnet */
const FLUESSIG = new Set(['olivenöl','pflanzenöl','sojasoße','essig','balsamico-essig','honig','tomatenmark','mayonnaise','senf','erdnussbutter','tahini','milch']);
function euro(x){ return (Math.round(x * 100) / 100).toFixed(2).replace('.', ',') + ' €'; }
/* Menge einer Zutat in ihre Basisfamilie umrechnen (g, ml oder Zähleinheit) */
function basisBetrag(zz){
  if (!zz || zz.menge == null) return null;
  const e = zz.einheit || '';
  const norm = normEinheit(zz.menge, e);
  if (norm.einheit === 'g' || norm.einheit === 'ml') return { menge: norm.menge, familie: norm.einheit };
  if (e === 'Stück') return { menge: zz.menge, familie: 'Stück' };
  if (['Dose','Packung','Bund','Zehen','Scheiben'].includes(e)) return { menge: zz.menge, familie: e };
  if (e === 'EL' || e === 'TL'){
    const name = (zz.name || '').toLowerCase();
    if (FLUESSIG.has(name)) return { menge: zz.menge * (e === 'EL' ? 15 : 5), familie: 'ml' };
    const pro = (e === 'EL' ? EL_GEWICHT[name] : TL_GEWICHT[name]) || (e === 'EL' ? 10 : 3);
    return { menge: zz.menge * pro, familie: 'g' };
  }
  if (e === 'Prise') return { menge: zz.menge * 0.5, familie: 'g' };
  return { menge: zz.menge, familie: 'Stück' };
}
/* Richtwert-Kosten einer einzelnen Zutat (mit konkreter Menge/Einheit).
   null, wenn kein Richtwert hinterlegt oder nicht umrechenbar ist. */
function kostenZutat(zz){
  const b = basisBetrag(zz);
  if (!b) return null;
  const name = (zz.name || '').toLowerCase();
  const eintrag = PREISE[name];
  if (!eintrag) return null;
  if (b.familie === eintrag.f) return b.menge * eintrag.p;
  if (b.familie === 'g' && eintrag.f === 'Stück'){
    const gewicht = STUECK_GEWICHT[name];
    return gewicht ? (b.menge / gewicht) * eintrag.p : null;
  }
  if (b.familie === 'Stück' && eintrag.f === 'g'){
    const gewicht = STUECK_GEWICHT[name];
    return gewicht ? b.menge * gewicht * eintrag.p : null;
  }
  return null;
}
/* Richtwert-Kosten eines Rezepts für eine Ziel-Portionszahl.
   null, wenn mindestens eine Zutat keinen Richtwert hat. */
function rezeptKosten(r, zielPortionen){
  if (!r || !Array.isArray(r.zutaten) || !r.portionen) return null;
  const ziel = zielPortionen || r.portionen;
  const faktor = ziel / r.portionen;
  let summe = 0;
  for (const zz of r.zutaten){
    const k = kostenZutat({ menge: zz.menge == null ? null : zz.menge * faktor, einheit: zz.einheit, name: zz.name });
    if (k == null) return null;
    summe += k;
  }
  return summe;
}

/* ---------- Regionale Angebote (Teil 3) ---------- */
/* Eingebaute Fallback-Kopie der angebote.json (Stand der Auslieferung).
   Die App lädt zur Laufzeit die aktuelle angebote.json vom Server und
   ersetzt diese Kopie; offline oder bei Ladefehlern gilt die Kopie. */
const ANGEBOTE_FALLBACK = { stand:'2026-12-21', angebote:[
  { laden:"Aldi Nord", produkt:"Frisches gemischtes Hackfleisch", preis:4.99, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Aldi Nord", produkt:"Barilla Pasta (1-kg-Packung)", preis:1.39, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:3.99, stichwoerter:["nudel"], nicht:["mie","ramen","reisnudel","suppennudel","china"] },
  { laden:"Aldi Nord", produkt:"Weihenstephan Frische Milch (1 l)", preis:0.95, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.49, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Aldi Nord", produkt:"Meggle Feine Butter (250 g)", preis:1.39, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:3.59, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Aldi Nord", produkt:"Milsani Reibekäse XXL (500 g)", preis:2.99, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["geriebener käse","reibekäse"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Raclette-Kartoffeln (1,5 kg)", preis:1.39, menge:1500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Aldi Nord", produkt:"Speisemöhren (2 kg)", preis:1.11, menge:2000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Cucina Nobile Lasagneblätter (500 g)", preis:0.99, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.19, stichwoerter:["lasagne"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Lachsfiletportionen (300 g)", preis:4.79, menge:300, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["lachs"], nicht:["seelachs"] },
  { laden:"Aldi Nord", produkt:"Black-Angus-Rindergulasch (600 g)", preis:9.99, menge:600, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["rindfleisch","gulasch"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Zitronen (500-g-Netz)", preis:0.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.49, stichwoerter:["zitrone"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Arla Buko Frischkäse (200 g)", preis:0.88, menge:200, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.99, stichwoerter:["frischkäse"], nicht:[] },
  { laden:"Lidl", produkt:"Deluxe Wildlachsfilet (700 g)", preis:7.99, menge:700, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["lachs"], nicht:["seelachs"] },
  { laden:"Lidl", produkt:"Bärenmarke Haltbare Milch (1 l)", preis:0.79, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Lidl", produkt:"Frisches gemischtes Hackfleisch (1,5 kg)", preis:7.49, menge:1500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Lidl", produkt:"Frische Hähnchenbrustfilets (600 g)", preis:4.99, menge:600, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hähnchen"], nicht:["keulen","schenkel"] },
  { laden:"Netto Marken-Discount", produkt:"Sachsenmilch Unsere Butter (250 g)", preis:0.88, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Netto Marken-Discount", produkt:"GUT PONHOLZ Hackfleisch gemischt (800 g)", preis:5.29, menge:800, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:6.49, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Netto Marken-Discount", produkt:"GUT PONHOLZ Rinder-Hackfleisch (500 g)", preis:4.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:5.79, stichwoerter:["rinderhack"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Möhren (2 kg)", preis:1.19, menge:2000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Eisbergsalat (Stück)", preis:0.88, menge:1, einheit:"Stück", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.19, stichwoerter:["eisbergsalat"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Minipflaumentomaten (500 g)", preis:1.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:2.49, stichwoerter:["tomaten"], nicht:["passierte","gehackte"] },
  { laden:"Kaufland", produkt:"Barilla Classic Pasta (500 g)", preis:0.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["nudel"], nicht:["mie","ramen","reisnudel","suppennudel","china"] },
  { laden:"Kaufland", produkt:"Meggle Butter oder Streichzart (250 g)", preis:0.99, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Kaufland", produkt:"Landliebe Haltbare Landmilch (1 l)", preis:0.99, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Kaufland", produkt:"K-PURLAND Rinderhackfleisch (500 g)", preis:4.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["rinderhack"], nicht:[] },
  { laden:"Kaufland", produkt:"K-PURLAND Rindergulasch (500 g)", preis:6.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:7.69, stichwoerter:["rindfleisch","gulasch"], nicht:[] },
  { laden:"Kaufland", produkt:"Deutsche Speisekartoffeln XXL (7,5 kg)", preis:5.99, menge:7500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Kaufland", produkt:"K-CLASSIC Wiener Würstchen (400 g)", preis:2.49, menge:400, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["wiener"], nicht:[] },
  { laden:"Edeka", produkt:"Philadelphia Frischkäse (195 g)", preis:0.99, menge:195, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["frischkäse"], nicht:[] },
  { laden:"Edeka", produkt:"Barilla Klassische Teigwaren (500 g)", preis:0.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["nudel"], nicht:["mie","ramen","reisnudel","suppennudel","china"] },
  { laden:"Penny", produkt:"Avocado (Stück)", preis:0.79, menge:1, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["avocado"], nicht:[] },
  { laden:"Penny", produkt:"Deutsche Möhren (2-kg-Beutel)", preis:1.11, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Penny", produkt:"Romana Salatherzen (2-Stück-Packung)", preis:0.79, menge:2, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["römersalat","romana"], nicht:[] },
  { laden:"Penny", produkt:"Rotschalige Kartoffeln (1-kg-Beutel)", preis:1.29, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Penny", produkt:"Rosé-Orangen (1-kg-Netz)", preis:2.22, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:2.99, stichwoerter:["orange"], nicht:[] },
  { laden:"Penny", produkt:"Deutsche rote Äpfel (2-kg-Netz)", preis:2.22, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["apfel","äpfel"], nicht:["mus"] },
  { laden:"Penny", produkt:"MÜHLENHOF Kasseler-Minutensteaks (400 g)", preis:3.29, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.99, stichwoerter:["kassler"], nicht:[] },
  { laden:"Penny", produkt:"MÜHLENHOF Hähnchen-Innenbrustfilets (800 g)", preis:6.99, menge:800, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:8.99, stichwoerter:["hähnchen"], nicht:["keulen","schenkel"] },
  { laden:"Penny", produkt:"MÜHLENHOF Hähnchen-Schenkel (2-kg-Packung)", preis:6.99, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hähnchenschenkel","hähnchenkeulen"], nicht:[] },
  { laden:"Penny", produkt:"WOLF Thüringer Bratwurst (700 g)", preis:3.99, menge:700, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["bratwurst"], nicht:[] },
  { laden:"Penny", produkt:"TILLMAN'S Schweinefilet (500 g)", preis:3.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["schweinefilet"], nicht:[] },
  { laden:"Penny", produkt:"Frische Hähnchen-Minutenschnitzel (400 g)", preis:3.99, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:4.99, stichwoerter:["hähnchen"], nicht:["keulen","schenkel"] },
  { laden:"Penny", produkt:"SALAKIS Schafskäse (180 g)", preis:1.99, menge:180, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.99, stichwoerter:["feta","schafskäse"], nicht:[] },
  { laden:"Penny", produkt:"MILKANA Schmelzkäse (190 g)", preis:1.99, menge:190, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:2.69, stichwoerter:["schmelzkäse"], nicht:[] },
  { laden:"Penny", produkt:"BÄRENMARKE Frischmilch (1 l)", preis:0.99, menge:1000, einheit:"ml", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.59, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Penny", produkt:"BÄRENMARKE Frische Schlagsahne (500 g)", preis:1.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.29, stichwoerter:["sahne"], nicht:[] },
  { laden:"Penny", produkt:"BERIDA XXL Räucherlachs (220 g)", preis:4.29, menge:220, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["räucherlachs"], nicht:[] },
  { laden:"Penny", produkt:"Dallmayr Classic Kaffee (500 g)", preis:4.88, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Penny", produkt:"Langnese Cremissimo Bourbon Vanille (1300 ml)", preis:1.49, menge:1300, einheit:"ml", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["vanilleeis"], nicht:[] },
  { laden:"Norma", produkt:"Fjordkrone Norwegische Lachsfilets (2×125 g)", preis:4.99, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["lachsfilet"], nicht:["seelachs"] },
  { laden:"Norma", produkt:"Leckerrom Gratinkäse (250 g)", preis:1.79, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["geriebener käse","reibekäse","gratinkäse"], nicht:[] },
  { laden:"Norma", produkt:"Erntekrone Champignons, Dose (280 g)", preis:0.99, menge:280, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["champignon"], nicht:[] },
  { laden:"Norma", produkt:"Muses Griechischer Honig (450 g)", preis:4.49, menge:450, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:5.49, stichwoerter:["honig"], nicht:[] },
  { laden:"Norma", produkt:"Gut Bartenhof Koch-Hinterschinken (300 g)", preis:1.79, menge:300, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:1.99, stichwoerter:["kochschinken"], nicht:[] },
  { laden:"Norma", produkt:"Stockmeyer Genießer-Salami XXL (165 g)", preis:2.59, menge:165, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:2.99, stichwoerter:["salami"], nicht:[] },
  { laden:"Norma", produkt:"Sprehe Chicken Haxen (750 g)", preis:4.99, menge:750, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:5.99, stichwoerter:["hähnchenkeulen","hähnchenschenkel"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Bio Möhren (1-kg-Beutel)", preis:1.49, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Rote Paprika (500-g-Packung)", preis:2.22, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["paprika"], nicht:["pulver"] },
  { laden:"Netto (Scottie)", produkt:"Minigurken (750-g-Netz)", preis:2.22, menge:750, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["gurke"], nicht:["gewürz"] },
  { laden:"Netto (Scottie)", produkt:"Mini-Romana-Salat (2 Stück)", preis:0.99, menge:2, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["römersalat","romana"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Blumenkohl (Stück)", preis:2.29, menge:1, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["blumenkohl"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Brokkoli (500 g)", preis:1.29, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["brokkoli"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Lavazza Qualità Rossa Kaffee gemahlen (250 g)", preis:4.99, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Lavazza Qualità Rossa Kaffeebohnen (1 kg)", preis:14.99, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Meine Fleischerei Frische Hähncheninnenfilets (400 g)", preis:3.99, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:4.99, stichwoerter:["hähnchen"], nicht:["keulen","schenkel"] },
  { laden:"REWE", produkt:"Frische Kräuter Schnittlauch (25 g)", preis:0.69, menge:25, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-26", normalpreis:null, stichwoerter:["schnittlauch"], nicht:[] },
  { laden:"nah & gut", produkt:"GUT&GÜNSTIG Champignons (400 g)", preis:1.59, menge:400, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.99, stichwoerter:["champignon"], nicht:[] },
  { laden:"nah & gut", produkt:"Spitzpaprika rot (500 g)", preis:1.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.99, stichwoerter:["paprika"], nicht:["pulver"] },
  { laden:"nah & gut", produkt:"EDEKA Regional Zucchini grün (1 kg)", preis:0.99, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.29, stichwoerter:["zucchini"], nicht:[] },
  { laden:"nah & gut", produkt:"Weihenstephan Butter (250 g)", preis:1.29, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:2.79, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"nah & gut", produkt:"Bärenmarke Die haltbare Milch (1 l)", preis:0.88, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.49, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"NP Discount", produkt:"GUT&GÜNSTIG Champignons (400 g)", preis:1.59, menge:400, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.99, stichwoerter:["champignon"], nicht:[] },
  { laden:"NP Discount", produkt:"Spitzpaprika rot (500 g)", preis:1.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.99, stichwoerter:["paprika"], nicht:["pulver"] },
  { laden:"NP Discount", produkt:"EDEKA Regional Zucchini grün (1 kg)", preis:0.99, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.29, stichwoerter:["zucchini"], nicht:[] },
  { laden:"NP Discount", produkt:"Weihenstephan Butter (250 g)", preis:1.29, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:2.79, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"NP Discount", produkt:"Bärenmarke Die haltbare Milch (1 l)", preis:0.88, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.49, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"nahkauf", produkt:"Kerrygold Cheddar Käse Scheiben (130 g)", preis:1.59, menge:130, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["cheddar"], nicht:[] },
  { laden:"nahkauf", produkt:"Kerrygold Cheddar gerieben (150 g)", preis:1.59, menge:150, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["cheddar","geriebener käse"], nicht:[] },
  { laden:"nahkauf", produkt:"Zitronen (500-g-Netz)", preis:1.00, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["zitrone"], nicht:[] },
  { laden:"nahkauf", produkt:"Barilla Pesto Rosso (200-g-Glas)", preis:1.59, menge:200, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["pesto"], nicht:[] }
] };
let ANGEBOTE = JSON.parse(JSON.stringify(ANGEBOTE_FALLBACK));
function normText(s){ return (s || '').toLowerCase().trim(); }
/* Passt ein Angebot (Stichwort-Regeln) zu einem Einkaufslisten-Posten? */
/* Harte Ausschluss-Regeln gegen Fehlpaarungen (Runde 3, Fehler 2).
   Diese Regeln gelten unabhängig von den Angebotsdaten, damit künftige
   Wochen-Angebote die sechs belegten Fehlpaarungen nicht zurückbringen:
   Paprikapulver ≠ frische Paprika, Seelachs ≠ Lachs, Gewürzgurken ≠
   frische Gurken, Hähnchenkeulen ≠ Brustfilet/Schnitzel, frische
   Champignons ≠ Dosenware, Kirschtomaten ≠ Pflaumentomaten. */
function angebotAusgeschlossen(name, angebot){
  const n = normText(name);
  const prod = normText(angebot && angebot.produkt);
  if (!prod) return false;
  if (n === 'paprikapulver' && !prod.includes('pulver')) return true;
  if (n.startsWith('seelachs') && prod.includes('lachs') && !prod.includes('seelachs')) return true;
  if (n === 'gewürzgurken' && !prod.includes('gewürz')) return true;
  if ((n.includes('keulen') || n.includes('schenkel')) &&
      (prod.includes('brust') || prod.includes('schnitzel') || prod.includes('innenfilet'))) return true;
  if (n === 'champignons' && (prod.includes('dose') || prod.includes('dosen'))) return true;
  if (n === 'kirschtomaten' && prod.includes('pflaume')) return true;
  /* wochenessen-v19: Italienische Pasta-Angebote (Barilla & Co.) gelten
     für die Sammel-Zutat „Nudeln“, aber NIE für „Chinanudeln“ – die
     Stichwort-Regel („nudel“) würde sonst auch dort treffen. */
  if (n === 'chinanudeln' && (prod.includes('barilla') || prod.includes('pasta') || prod.includes('teigwaren') || prod.includes('lasagne'))) return true;
  return false;
}
function angebotPasst(name, angebot){
  const n = normText(name);
  if (!n || !angebot) return false;
  if (angebotAusgeschlossen(name, angebot)) return false;
  if ((angebot.nicht || []).some(w => n.includes(normText(w)))) return false;
  return (angebot.stichwoerter || []).some(w => n.includes(normText(w)));
}
/* Dichte (g pro ml) für Zutaten, die in der App in ml geführt werden,
   im Handel aber nach Gewicht verkauft werden (und umgekehrt) –
   Einheiten-Brücke für Angebotspreise (Runde 3, Fehler 3). */
const DICHTE = { 'honig': 1.4, 'sahne': 1.0, 'vanilleeis': 0.55 };
/* Kaffee-Angebote sind ehrlich nur ein Hinweis: Bohnen-/Pulvergewicht
   lässt sich nicht sinnvoll auf die Brühmenge (ml) der App umrechnen.
   Sie bekommen ein Hinweis-Badge, aber KEINE Preiswirkung (Fehler 3). */
function angebotNurHinweis(angebot){
  return !!angebot && (angebot.stichwoerter || []).some(w => normText(w) === 'kaffee');
}
/* Kosten eines Postens zum Angebotspreis (für die benötigte Menge).
   null, wenn Preis und Menge nicht ineinander umrechenbar sind. */
function angebotKosten(posten, angebot){
  if (!posten || posten.menge == null || !angebot || !(angebot.menge > 0)) return null;
  const b = basisBetrag({ menge: posten.menge, einheit: posten.einheit, name: posten.name });
  if (!b) return null;
  const bezug = normEinheit(angebot.menge, angebot.einheit || '');
  const name = normText(posten.name);
  if ((b.familie === 'g' || b.familie === 'ml') && bezug.einheit === b.familie){
    return b.menge * (angebot.preis / bezug.menge);
  }
  if (b.familie === 'Stück' && bezug.einheit === 'g'){
    const gewicht = STUECK_GEWICHT[name];
    return gewicht ? b.menge * gewicht * (angebot.preis / bezug.menge) : null;
  }
  if (b.familie === 'g' && angebot.einheit === 'Stück'){
    const gewicht = STUECK_GEWICHT[name];
    return gewicht ? (b.menge / gewicht) * (angebot.preis / angebot.menge) : null;
  }
  const dichte = DICHTE[name];
  if (dichte){
    if (b.familie === 'ml' && bezug.einheit === 'g') return b.menge * dichte * (angebot.preis / bezug.menge);
    if (b.familie === 'g' && bezug.einheit === 'ml') return (b.menge / dichte) * (angebot.preis / bezug.menge);
  }
  if (b.familie === angebot.einheit) return b.menge * (angebot.preis / angebot.menge);
  return null;
}
function datumVonText(t){ const teile = String(t).split('-').map(Number); return new Date(teile[0], (teile[1] || 1) - 1, teile[2] || 1); }
/* Angebote, die für die angezeigte Woche zählen (Runde 3, Fehler 8).
   Regel: Ein Angebot bepreist Liste und Planer-Bonus nur, wenn es die
   Woche nennenswert berührt – es gilt an mindestens 3 Tagen der Woche
   ODER es läuft bis mindestens zur Wochenmitte (4. Tag der Woche).
   Ein Angebot, das nur Mo–Di gilt, bepreist also nicht mehr den
   Samstag-Einkauf. In der App steht diese Regel an der Angebots-Box. */
function angeboteAktiv(tage){
  const alle = (ANGEBOTE && Array.isArray(ANGEBOTE.angebote)) ? ANGEBOTE.angebote : [];
  if (!tage || !tage.length) return alle;
  const erster = tage[0].datum, letzter = tage[tage.length - 1].datum;
  const mitte = new Date(erster); mitte.setDate(mitte.getDate() + 3);
  return alle.filter(a => {
    const von = datumVonText(a.gueltigVon), bis = datumVonText(a.gueltigBis);
    if (bis < erster || von > letzter) return false;
    const ueberlappung = Math.round((Math.min(bis, letzter) - Math.max(von, erster)) / 86400000) + 1;
    return ueberlappung >= 3 || bis >= mitte;
  });
}
/* Bestes (günstigstes) passendes Angebot für einen Posten in der Woche.
   Gibt { angebot, kosten } oder null zurück. */
function bestesAngebot(posten, tage){
  let best = null;
  angeboteAktiv(tage).forEach(a => {
    if (angebotNurHinweis(a)) return;
    if (!angebotPasst(posten.name, a)) return;
    const k = angebotKosten(posten, a);
    if (k != null && (best === null || k < best.kosten)) best = { angebot: a, kosten: k };
  });
  return best;
}
/* Angebot zu einem Posten für die Anzeige (Runde 3, Fehler 3):
   Das Badge gibt es nur noch, wenn der Angebotspreis berechenbar UND
   günstiger als der Richtwert ist – also nur mit echter Preiswirkung. */
function anzeigeAngebot(posten, tage){
  const best = bestesAngebot(posten, tage);
  if (!best) return null;
  const rw = kostenZutat(posten);
  if (rw != null && !(best.kosten < rw - 1e-9)) return null;
  return best.angebot;
}
/* Hinweis-Angebot ohne Preiswirkung (z. B. Kaffee): wird in der Liste
   als reiner Hinweis gezeigt und ausdrücklich so beschriftet. */
function hinweisAngebot(posten, tage){
  const treffer = angeboteAktiv(tage).filter(a => angebotNurHinweis(a) && angebotPasst(posten.name, a));
  return treffer.length ? treffer[0] : null;
}
/* ---------- Lager (Vorrat) & Packungsgrößen ----------
   PACKUNGEN: übliche deutsche Verkaufs-Packungsgröße je Zutat, recherchiert
   auf Händler-/Hersteller-Seiten und in den eigenen Angebotsdaten
   (Stand Dezember 2026). Format: [Menge in der Basis-Einheit der Zutat
   (siehe PREISE), Bezeichnung, lose?]. „lose = 1“ heißt: Die Ware wird
   typischerweise lose/nach Gewicht verkauft; die Menge ist dann eine
   sinnvolle Referenzmenge (z. B. 1 Netz Zwiebeln = 1 kg).
   Beispiele: Nudeln 500 g, Mehl 1 kg, Butter 250 g, Milch 1 l,
   Eier 10 Stück, Dosentomaten 400 g, Hackfleisch 500 g, TK-Erbsen 1 kg. */
const PACKUNGEN = {
  'apfelmus': [720, 'Glas'], 'backpulver': [160, 'Packung'], 'basmatireis': [500, 'Packung'],
  'beeren': [300, 'Schale'], 'blattspinat': [200, 'Beutel'], 'blaubeeren': [300, 'Schale'],
  'braune linsen': [500, 'Packung'], 'brokkoli': [500, 'Kopf', 1], 'butter': [250, 'Packung'],
  'champignons': [400, 'Schale'], 'cheddar': [150, 'Packung'], 'chiasamen': [250, 'Packung'],
  'chiliflocken': [50, 'Packung'], 'couscous': [500, 'Packung'], 'currypulver': [50, 'Packung'],
  'datteln': [200, 'Packung'], 'eisbergsalat': [300, 'Kopf', 1], 'erbsen': [1000, 'Beutel'], 'eiweißpulver': [1000, 'Packung'],
  'erdnüsse': [200, 'Packung'], 'feta': [200, 'Packung'], 'frischkäse': [200, 'Becher'],
  'gehackte tomaten': [400, 'Dose'], 'geriebener käse': [200, 'Beutel'],
  'gnocchi': [500, 'Packung'], 'griechischer joghurt': [500, 'Becher'], 'grieß': [500, 'Packung'],
  'hähnchenbrust': [600, 'Schale'], 'haselnüsse': [200, 'Packung'],
  'hummus': [200, 'Becher'], 'ingwer': [100, 'Stück', 1], 'kakao': [125, 'Packung'],
  'kapern': [100, 'Glas'], 'karotten': [20, 'Beutel'], 'kartoffeln': [2000, 'Netz'],
  'kichererbsen': [400, 'Dose'], 'kidneybohnen': [400, 'Dose'], 'kirschen': [500, 'Schale'],
  'kirschtomaten': [500, 'Schale'], 'knuspermüsli': [750, 'Packung'], 'kochschinken': [200, 'Packung'],
  'kokosraspel': [200, 'Beutel'], 'kreuzkümmel': [50, 'Packung'], 'kürbis': [1000, 'Stück', 1],
  'kürbiskerne': [200, 'Beutel'], 'lachsfilet': [250, 'Schale'],
  'löffelbiskuits': [200, 'Packung'], 'magerquark': [500, 'Becher'], 'mais': [300, 'Dose'],
  'mascarpone': [250, 'Becher'], 'maultaschen': [300, 'Packung'],
  'mehl': [1000, 'Packung'], 'milchreis': [500, 'Packung'],
  'mozzarella': [125, 'Beutel'], 'muskat': [50, 'Packung'], 'naturjoghurt': [500, 'Becher'],
  'oliven': [200, 'Glas'], 'oregano': [25, 'Packung'], 'paniermehl': [400, 'Beutel'],
  'paprikapulver': [50, 'Packung'], 'parmesan': [200, 'Stück'], 'passierte tomaten': [500, 'Packung'],
  'pesto': [190, 'Glas'], 'puderzucker': [250, 'Packung'],
  'quinoa': [500, 'Packung'], 'reis': [1000, 'Packung'],
  'ricotta': [250, 'Becher'], 'rinderhack': [500, 'Packung'],
  'rindfleisch': [500, 'Packung'], 'risottoreis': [500, 'Packung'], 'rote bete': [500, 'Packung'],
  'rote linsen': [500, 'Packung'], 'rucola': [125, 'Schale'], 'salz': [500, 'Packung'],
  'sauerkraut': [500, 'Beutel'], 'schmand': [200, 'Becher'], 'schnittlauch': [25, 'Bund'],
  'schweinefilet': [500, 'Packung'], 'seelachsfilet': [400, 'Packung'],
  'spätzle': [500, 'Packung'], 'speck': [200, 'Packung'],
  'süßkartoffeln': [500, 'Stück', 1], 'tortellini': [400, 'Packung'],
  'vanilleeis': [550, 'Becher'], 'walnüsse': [200, 'Beutel'], 'weiße bohnen': [400, 'Dose'],
  'zimt': [50, 'Packung'], 'zucker': [1000, 'Packung'], 'zwiebeln': [1000, 'Netz'],
  'ananas': [1200, 'Stück', 1], 'bergkäse': [300, 'Stück', 1], 'blumenkohl': [800, 'Kopf', 1],
  'feldsalat': [150, 'Schale'], 'fleischwurst': [500, 'Stück', 1], 'garnelen': [250, 'Beutel'],
  'gewürzgurken': [370, 'Glas'], 'grüne bohnen': [500, 'Beutel'], 'hähnchenkeulen': [1000, 'Schale'],
  'kabeljau': [400, 'Packung'], 'kassler': [400, 'Packung'], 'kümmel': [50, 'Packung'],
  'mandeln': [200, 'Beutel'], 'matjes': [250, 'Schale'], 'pfeffer': [50, 'Packung'],
  'pommes frites': [1000, 'Beutel'], 'räucherlachs': [200, 'Packung'], 'rosinen': [250, 'Packung'],
  'rotkohl': [1000, 'Kopf', 1], 'salami': [200, 'Packung'], 'schmelzkäse': [200, 'Packung'],
  'schweinebraten': [1000, 'Stück', 1], 'semmelknödel': [360, 'Packung'], 'spargel': [500, 'Bund'],
  'speisestärke': [400, 'Packung'], 'tortilla-chips': [200, 'Tüte'], 'weißkohl': [1000, 'Kopf', 1],
  'wirsing': [800, 'Kopf', 1], 'gemischtes hackfleisch': [500, 'Packung'], 'zartbitterschokolade': [100, 'Tafel'],
  'balsamico-essig': [500, 'Flasche'], 'bier': [500, 'Flasche'], 'erdnussbutter': [350, 'Glas'],
  'essig': [750, 'Flasche'], 'gemüsebrühe': [1000, 'Packung'], 'honig': [350, 'Glas'],
  'kaffee': [500, 'Packung'], 'kokosmilch': [400, 'Dose'], 'mayonnaise': [500, 'Glas'],
  'milch': [1000, 'Packung'], 'protein-milch': [1000, 'Packung'], 'porridge apfel-zimt (fertigprodukt)': [500, 'Packung'], 'olivenöl': [500, 'Flasche'], 'pflanzenöl': [1000, 'Flasche'],
  'rotwein': [750, 'Flasche'], 'sahne': [200, 'Becher'], 'senf': [250, 'Glas'],
  'sojasoße': [250, 'Flasche'], 'tahini': [300, 'Glas'], 'tomatenmark': [200, 'Tube'],
  'weißwein': [750, 'Flasche'], 'ketchup': [500, 'Flasche'],
  'apfel': [1, 'Stück', 1], 'äpfel': [1, 'Stück', 1], 'avocado': [1, 'Stück', 1],
  'banane': [1, 'Stück', 1], 'birne': [1, 'Stück', 1], 'bratwurst': [5, 'Packung'],
  'chili': [5, 'Schale'], 'ei': [10, 'Karton'], 'eier': [10, 'Karton'],
  'frühlingszwiebeln': [6, 'Bund'], 'gurke': [1, 'Stück', 1], 'karotte': [1, 'Stück', 1],
  'lauch': [1, 'Stück', 1], 'limette': [1, 'Stück', 1], 'orange': [1, 'Stück', 1],
  'paprika': [1, 'Stück', 1], 'römersalat': [2, 'Packung'], 'rote zwiebel': [1, 'Stück', 1],
  'schweineschnitzel': [4, 'Schale'], 'sellerie': [1, 'Stück', 1], 'tomaten': [1, 'Stück', 1],
  'tortilla-wraps': [6, 'Packung'], 'wiener würstchen': [8, 'Glas'], 'zitrone': [1, 'Stück', 1],
  'zitronen': [1, 'Stück', 1], 'zucchini': [1, 'Stück', 1], 'zwiebel': [1, 'Stück', 1],
  'aubergine': [1, 'Stück', 1], 'ciabatta': [1, 'Stück', 1], 'brötchen': [1, 'Stück', 1],
  'fladenbrot': [1, 'Stück', 1], 'mango': [1, 'Stück', 1], 'rinderrouladen': [4, 'Packung'],
  'basilikum': [1, 'Bund'], 'petersilie': [1, 'Bund'], 'dill': [1, 'Bund'], 'koriander': [1, 'Bund'],
  'blätterteig': [1, 'Packung'], 'gelatine': [1, 'Packung'], 'trockenhefe': [1, 'Packung'],
  'vanillezucker': [1, 'Packung'], 'vollkornbrot': [20, 'Packung'], 'weißbrot': [20, 'Packung'],
  'thunfisch': [1, 'Dose'], 'knoblauch': [12, 'Knolle'],
  'nudeln': [500, 'Packung'], 'chinanudeln': [250, 'Packung'], 'sonnenblumenöl': [1000, 'Flasche'],
  'cornflakes': [500, 'Packung'], 'tee': [25, 'Packung'], 'marmelade': [450, 'Glas'],
  'nutella': [450, 'Glas'], 'pizzateig': [400, 'Packung'], 'tk-gemüsemischung': [1000, 'Beutel'],
  'frischhefe': [42, 'Würfel'], 'gouda': [200, 'Packung']
};
function packungFuer(name){
  const p = PACKUNGEN[String(name || '').toLowerCase()];
  if (!p) return { m: 1, b: 'Packung', lose: false };
  return { m: p[0], b: p[1], lose: !!p[2] };
}
function rund3(x){ return Math.round(x * 1000) / 1000; }
/* Kanonische Basis-Familie einer Zutat (aus der Preis-Tabelle, z. B. 'g') */
function basisFamilie(name){
  const preis = PREISE[String(name || '').toLowerCase()];
  return preis ? preis.f : null;
}
/* Wandelt eine Mengenangabe in die kanonische Basis-Einheit der Zutat um
   (inkl. EL/TL-Umrechnung über basisBetrag und Stück↔Gewicht über
   STUECK_GEWICHT). Gibt { menge, familie } zurück oder null. */
function basisMenge(name, menge, einheit){
  if (menge == null || !(menge > 0)) return null;
  const b = basisBetrag({ menge, einheit, name });
  if (!b) return null;
  const ziel = basisFamilie(name);
  if (!ziel || b.familie === ziel) return { menge: rund3(b.menge), familie: b.familie };
  const gewicht = STUECK_GEWICHT[String(name || '').toLowerCase()];
  if (b.familie === 'g' && ziel === 'Stück' && gewicht) return { menge: rund3(b.menge / gewicht), familie: 'Stück' };
  if (b.familie === 'Stück' && ziel === 'g' && gewicht) return { menge: rund3(b.menge * gewicht), familie: 'g' };
  return null;
}
/* Lager-Bestand: eigener localStorage-Schlüssel, Mengen in der
   Basis-Einheit der jeweiligen Zutat. Bestehende Daten (mise-daten-v1)
   bleiben unberührt. */
const LAGER_KEY = 'mise-lager-v1';
function lagerLaden(){
  try {
    const roh = JSON.parse(localStorage.getItem(LAGER_KEY) || 'null');
    if (!roh || typeof roh !== 'object') return {};
    const sauber = {};
    Object.entries(roh).forEach(([k, v]) => {
      const n = Number(v);
      if (k && isFinite(n) && n > 0) sauber[k.toLowerCase()] = rund3(n);
    });
    return sauber;
  } catch (e) { return {}; }
}
function lagerSpeichern(){
  try { localStorage.setItem(LAGER_KEY, JSON.stringify(lager)); } catch (e) {}
}
let lager = lagerLaden();
function lagerBestand(name){
  const v = lager[String(name || '').toLowerCase()];
  return (typeof v === 'number' && v > 0) ? v : 0;
}
function lagerSetzen(name, menge){
  const k = String(name || '').toLowerCase();
  const n = rund3(Math.max(0, Number(menge) || 0));
  if (n > 0) lager[k] = n; else delete lager[k];
  lagerSpeichern();
}
/* Netto-Rechnung für einen Einkaufslisten-Posten:
   Bedarf (Basis-Einheit) − Lagerbestand = Fehlmenge; die Fehlmenge wird
   auf ganze Packungen aufgerundet (Kaufmenge). Reicht der Bestand, ist
   der Posten „vorhanden“ und zählt in keiner Kaufsumme mit.
   bedarfBasis = null → keine Umrechnung möglich (z. B. ohne Mengenangabe),
   dann wird wie bisher mit der Originalmenge gerechnet. */
function nettoPosten(artikel){
  const ergebnis = { bedarfBasis: null, bestand: 0, fehlmenge: null, packungen: 0, kaufmenge: null, vorhanden: false, packung: packungFuer(artikel ? artikel.name : '') };
  if (!artikel || artikel.menge == null) return ergebnis;
  const bedarf = basisMenge(artikel.name, artikel.menge, artikel.einheit);
  if (!bedarf) return ergebnis;
  ergebnis.bedarfBasis = bedarf;
  ergebnis.bestand = lagerBestand(artikel.name);
  const fehl = Math.max(0, rund3(bedarf.menge - ergebnis.bestand));
  ergebnis.fehlmenge = fehl;
  if (fehl <= 0){ ergebnis.vorhanden = true; ergebnis.kaufmenge = 0; return ergebnis; }
  ergebnis.packungen = Math.max(1, Math.ceil(fehl / ergebnis.packung.m - 1e-9));
  ergebnis.kaufmenge = rund3(ergebnis.packungen * ergebnis.packung.m);
  return ergebnis;
}
/* Kauf-Posten: Netto-Rechnung plus Richtwert und bestes Angebot auf Basis
   der KAUFMENGE (ganze Packungen). Ein Angebot zählt nur, wenn es
   günstiger ist als der Richtwert der Kaufmenge. */
function kaufPosten(artikel, tage){
  const netto = nettoPosten(artikel);
  const kp = { artikel, netto, kaufArtikel: null, richtwert: null, angebot: null, kosten: null };
  if (netto.vorhanden) return kp;
  kp.kaufArtikel = (netto.kaufmenge != null && netto.bedarfBasis)
    ? { name: artikel.name, menge: netto.kaufmenge, einheit: netto.bedarfBasis.familie, gang: artikel.gang }
    : { name: artikel.name, menge: artikel.menge, einheit: artikel.einheit, gang: artikel.gang };
  kp.richtwert = kostenZutat(kp.kaufArtikel);
  const best = bestesAngebot(kp.kaufArtikel, tage);
  if (best && (kp.richtwert == null || best.kosten < kp.richtwert - 1e-9)){ kp.angebot = best.angebot; kp.kosten = best.kosten; }
  else kp.kosten = kp.richtwert;
  return kp;
}
/* Aktion (a): Kaufmengen der übergebenen (abgehakten) Posten auf den
   Lagerbestand addieren. Gibt die Zahl der übernommenen Artikel zurück. */
function lagerUebernehmen(postenListe){
  let n = 0;
  (postenListe || []).forEach(p => {
    if (!p || !p.artikel || !p.netto || p.netto.kaufmenge == null || p.netto.kaufmenge <= 0) return;
    lagerSetzen(p.artikel.name, lagerBestand(p.artikel.name) + p.netto.kaufmenge);
    n++;
  });
  return n;
}
/* Aktion (b): Bedarf einer Woche (Posten aus sammleEinkauf) vom
   Lagerbestand abziehen, nie unter 0. Gibt die Zahl der angepassten
   Zutaten zurück. */
function wochenverbrauchAbziehen(artikelListe){
  const bedarfMap = new Map();
  (artikelListe || []).forEach(a => {
    if (!a || a.menge == null) return;
    const b = basisMenge(a.name, a.menge, a.einheit);
    if (!b) return;
    const k = String(a.name).toLowerCase();
    bedarfMap.set(k, (bedarfMap.get(k) || 0) + b.menge);
  });
  let n = 0;
  bedarfMap.forEach((menge, name) => {
    const vorher = lagerBestand(name);
    if (vorher > 0){ lagerSetzen(name, Math.max(0, vorher - menge)); n++; }
  });
  return n;
}


/* ---------- Erweiterungspaket Runde 2 (Punkte 1–18) ---------- */
/* Nährwerte je Zutat: [kcal, Eiweiß (g), Fett (g), Kohlenhydrate (g),
   Eisen (mg), Vitamin C (mg)]. Die Werte stehen als normale
   Rezept-Infos im Katalog; seit wochenessen-v17 sind sie weder
   Planungs-Ziel noch besonders hervorgehobene Anzeige mehr.
   Bei g-/ml-Zutaten je 100 g bzw. 100 ml, bei Zähl-Einheiten (Stück,
   Bund, Dose, Packung, Scheiben, Zehen) je Einheit. Standard-
   Referenzwerte in der Größenordnung des Bundeslebensmittelschlüssels
   (BLS) bzw. von Open Food Facts, gerundet – in der App durchgehend
   als Richtwerte/Schätzung gekennzeichnet, keine Laborwerte. */
const NAEHRWERTE = {
  'apfel':[95,0.5,0.3,25,0.2,17], 'äpfel':[95,0.5,0.3,25,0.2,17], 'apfelmus':[50,0.3,0.1,12,0.2,1],
  'avocado':[250,3,23,9,0.6,15], 'backpulver':[170,0,0,42,0,0], 'balsamico-essig':[88,0.5,0,15,0.5,0],
  'banane':[115,1.4,0.4,28,0.3,12], 'basilikum':[6,0.8,0.1,0.6,3.2,9], 'basmatireis':[350,7,1,78,0.9,0],
  'beeren':[35,1,0.4,7,0.4,25], 'birne':[90,0.6,0.2,22,0.2,8], 'blattspinat':[23,2.9,0.4,1.4,3.5,28],
  'blaubeeren':[46,0.7,0.6,7.4,0.3,10], 'bratwurst':[283,12,25,1,1,0], 'braune linsen':[310,23,1.5,42,7,2],
  'brokkoli':[34,3.5,0.4,2.7,0.9,89], 'butter':[741,0.7,82,0.1,0.05,0], 'champignons':[22,3.1,0.3,0.6,0.5,2],
  'cheddar':[416,25,34,0.1,0.7,0], 'chiasamen':[486,17,31,42,7.7,2], 'chili':[6,0.3,0.1,1,0.2,7],
  'chiliflocken':[300,12,17,25,6,0], 'ciabatta':[330,9,2,70,1.8,0], 'couscous':[353,12,1.5,72,1,0],
  'currypulver':[325,14,14,26,12,1], 'datteln':[282,2.5,0.4,67,1,0], 'ei':[78,6.3,5.3,0.6,1,0],
  'eier':[78,6.3,5.3,0.6,1,0], 'eiweißpulver':[380,77,5,8,0.5,0], 'eisbergsalat':[14,0.9,0.2,1.8,0.4,3], 'erbsen':[81,5,0.4,14,1.5,40],
  'erdnussbutter':[590,25,50,20,1.9,0], 'erdnüsse':[567,26,49,16,4.6,0], 'essig':[20,0.1,0,0.6,0.1,0],
  'feta':[264,14,21,0.7,0.7,0], 'frischkäse':[250,7,23,3,0.2,1], 'frühlingszwiebeln':[5,0.3,0,1,0.1,3],
  'gehackte tomaten':[18,0.9,0.2,3,0.5,13], 'gelatine':[30,7,0,0,0.2,0],
  'gemischtes hackfleisch':[245,24,16,0,2.2,0], 'gemüsebrühe':[5,0.3,0.1,0.6,0.1,0],
  'geriebener käse':[380,24,30,0.5,0.3,0], 'gnocchi':[150,4,1,30,0.6,5], 'griechischer joghurt':[110,8,6,4,0.1,1],
  'grieß':[340,10,1,72,1,0], 'gurke':[45,2,0.6,6,0.3,10],
  'hähnchenbrust':[110,23,2,0,0.7,0], 'haselnüsse':[628,15,61,17,4.7,6], 'honig':[425,0.5,0,115,0.4,1],
  'hummus':[166,8,10,14,2.4,8], 'ingwer':[80,1.8,0.8,18,0.6,5], 'kaffee':[2,0.3,0,0.2,0.1,0],
  'kakao':[340,20,11,25,12,0], 'kapern':[23,2.4,0.9,1.7,1.7,4], 'karotte':[41,0.9,0.2,6.8,0.3,5],
  'karotten':[41,0.9,0.2,6.8,0.3,5], 'kartoffeln':[77,2,0.1,17,0.8,17], 'kichererbsen':[164,9,2.6,27,2.9,4],
  'kidneybohnen':[125,8,0.6,20,2,1], 'kirschen':[63,1.1,0.2,16,0.4,7], 'kirschtomaten':[18,0.9,0.2,2.6,0.3,14],
  'knoblauch':[7,0.3,0,1.5,0.1,1], 'knuspermüsli':[450,8,18,62,2.5,0], 'kochschinken':[107,19,3,1,1,0],
  'kokosmilch':[185,1.8,18,2.7,0.5,2], 'kokosraspel':[660,6.9,65,7,3.5,3], 'kreuzkümmel':[375,18,22,33,66,8],
  'kürbis':[26,1,0.1,6.5,0.8,9], 'kürbiskerne':[559,30,49,11,12,2], 'lachsfilet':[208,20,13,0,0.4,0],
  'lauch':[110,2.7,0.5,25,1,30], 'limette':[18,0.4,0.1,5,0.1,9],
  'löffelbiskuits':[390,7,3,83,0.8,0], 'magerquark':[67,12,0.3,4.1,0.1,1], 'mais':[100,3,1.4,19,0.5,7],
  'mascarpone':[417,4.5,42,4.5,0.1,0], 'maultaschen':[180,8,7,21,1.2,1],
  'mayonnaise':[660,1,72,1.5,0.2,0], 'mehl':[364,10,1,76,1.2,0],
  'milch':[64,3.3,3.5,4.8,0.05,1], 'protein-milch':[52,8,0.5,4.5,0,0], 'milchreis':[350,6.5,0.6,78,0.9,0], 'mozzarella':[260,19,20,1,0.2,0],
  'muskat':[500,6,36,40,3,3], 'naturjoghurt':[61,3.5,3.3,4.7,0.1,1], 'oliven':[130,1,13,3,1.5,1],
  'olivenöl':[820,0,91,0,0,0], 'oregano':[265,9,4,26,36,2], 'paniermehl':[350,13,2,70,1.5,0],
  'paprika':[50,1.6,0.5,10,0.5,190], 'paprikapulver':[280,14,13,35,21,70], 'parmesan':[431,38,29,0.1,0.8,0],
  'passierte tomaten':[18,0.9,0.2,3,0.5,13], 'pesto':[470,5,45,7,1,5],
  'petersilie':[9,0.9,0.1,1,6,40], 'pflanzenöl':[820,0,91,0,0,0], 'puderzucker':[400,0,0,100,0,0],
  'quinoa':[368,14,6,64,4.6,0], 'reis':[360,6.7,0.6,79,0.9,0],
  'ricotta':[174,11,13,3,0.4,0], 'rinderhack':[240,26,15,0,2.6,0],
  'rindfleisch':[250,26,15,0,2.8,0], 'risottoreis':[360,6.5,0.5,79,0.9,0], 'römersalat':[42,3,0.8,5,1,10],
  'rote bete':[43,1.6,0.2,10,0.9,10], 'rote linsen':[330,24,1.5,50,7.5,2], 'rote zwiebel':[48,1.3,0.1,11,0.2,6],
  'rotwein':[83,0.1,0,2.6,0.9,0], 'rucola':[25,2.6,0.7,2.1,1.5,15], 'sahne':[290,2.4,30,3.1,0.1,1],
  'salz':[0,0,0,0,0,0], 'sauerkraut':[19,1.5,0.2,2.2,0.5,15], 'schmand':[235,3,24,3,0.1,1],
  'schnittlauch':[30,3.3,0.7,1.9,1.6,58], 'schweinefilet':[147,22,6,0,1,0], 'schweineschnitzel':[300,39,15,0,1.2,0],
  'seelachsfilet':[80,17,1,0,0.4,0], 'sellerie':[48,2.4,0.6,7,0.4,15], 'senf':[105,6,3.8,6,1.5,3],
  'sojasoße':[55,8,0.6,5,1.8,0], 'spätzle':[160,5.5,3,27,0.8,0],
  'speck':[330,13,30,0,0.8,0], 'süßkartoffeln':[86,1.6,0.1,20,0.6,2],
  'tahini':[590,17,53,12,9,0], 'thunfisch':[185,38,2.5,0,1.2,0],
  'tomaten':[22,1,0.2,3,0.3,15], 'tomatenmark':[82,4.3,0.5,13,2.5,22], 'tortilla-wraps':[190,4,4,33,1.2,0],
  'trockenhefe':[23,3,0.6,3,0.3,0], 'vanillezucker':[30,0,0,7.5,0,0],
  'vollkornbrot':[105,3.5,1.5,19,0.9,0], 'walnüsse':[654,15,65,14,2.9,1], 'weißbrot':[62,2.2,0.8,12,0.3,0],
  'weiße bohnen':[125,8,0.6,20,2,1], 'weißwein':[82,0.1,0,2.6,0.6,0], 'wiener würstchen':[140,6.5,12,1,0.6,0],
  'zartbitterschokolade':[540,5.5,31,58,4,0], 'zimt':[250,4,1,50,8,4], 'zitrone':[35,1.3,0.4,3.5,0.2,30],
  'zitronen':[35,1.3,0.4,3.5,0.2,30], 'zucchini':[34,2.4,0.4,4,0.4,35], 'zucker':[400,0,0,100,0,0],
  'zwiebel':[44,1.2,0.1,10,0.2,6], 'zwiebeln':[40,1.1,0.1,9,0.2,7],
  'ananas':[50,0.5,0.1,13,0.3,48], 'aubergine':[75,3,0.5,9,0.2,5], 'bergkäse':[380,27,30,0.1,0.3,0],
  'bier':[43,0.5,0,3.6,0,0], 'blätterteig':[630,7,37,66,1,0], 'blumenkohl':[25,2.5,0.3,2.3,0.5,48],
  'brötchen':[150,5,2,30,1,0], 'dill':[8,0.8,0.1,1,5,26], 'feldsalat':[21,1.8,0.4,0.7,2,35],
  'fleischwurst':[280,12,25,1,1.2,0], 'fladenbrot':[260,8,2,52,1.4,0], 'garnelen':[99,24,0.3,0.2,0.6,2],
  'gewürzgurken':[20,1,0.1,4,0.2,2], 'grüne bohnen':[31,1.8,0.2,5,1,12], 'hähnchenkeulen':[180,26,8,0,1,0],
  'kabeljau':[82,18,0.7,0,0.4,0], 'kassler':[150,20,7,0.5,1,0], 'ketchup':[112,1.2,0.1,26,0.3,2],
  'koriander':[6,0.6,0.1,0.8,1.8,8], 'kümmel':[330,20,15,35,16,21], 'mandeln':[579,21,50,22,4.1,0],
  'mango':[120,1.6,0.8,25,0.3,55], 'matjes':[205,14,16,0,0.9,0], 'orange':[70,1.3,0.2,13,0.2,75],
  'pfeffer':[250,10,3,40,10,21], 'pommes frites':[290,3.2,14,39,0.8,13], 'porridge apfel-zimt (fertigprodukt)':[385,9,7,66,1.5,0], 'räucherlachs':[130,19,6,0,0.4,0],
  'rinderrouladen':[330,42,17,0,2.8,0], 'rosinen':[299,3.1,0.5,79,2,2], 'rotkohl':[29,1.5,0.2,3.5,0.5,57],
  'salami':[350,22,28,1,1.5,0], 'schmelzkäse':[290,11,24,7,0.3,0], 'schweinebraten':[230,26,13,0,1,0],
  'semmelknödel':[160,5,3,28,0.7,2], 'spargel':[20,2.2,0.1,2,1.1,6], 'speisestärke':[381,0.3,0,87,0.1,0],
  'tortellini':[260,10,8,37,1.2,1], 'tortilla-chips':[480,7,21,63,1,0], 'vanilleeis':[207,3.5,11,24,0.2,1],
  'weißkohl':[25,1.3,0.1,4,0.4,36], 'wirsing':[27,2,0.2,2.9,0.4,31],
  'nudeln':[352,12,1.5,72,1.5,0], 'chinanudeln':[350,11,1.5,73,1.5,0], 'sonnenblumenöl':[820,0,91,0,0,0],
  'cornflakes':[380,7,1,84,2.5,12], 'tee':[2,0,0,0,0,0], 'marmelade':[250,0.5,0.2,60,0.3,3],
  'nutella':[539,6.3,30.9,57.5,1.5,0], 'pizzateig':[270,8,3.5,50,1,0], 'tk-gemüsemischung':[55,3,0.5,9,0.7,20],
  'frischhefe':[100,8,2,11,1.5,0], 'gouda':[356,25,27,0,0.2,0]
};
/* Nährwerte einer Zutat mit konkreter Menge/Einheit (über basisBetrag
   umgerechnet). g-/ml-Werte gelten je 100 Einheiten, Zähl-Einheiten je
   Stück/Einheit. null, wenn kein Wert hinterlegt ist. */
function naehrwerteZutat(zz){
  if (!zz || zz.menge == null) return null;
  const w = NAEHRWERTE[(zz.name || '').toLowerCase()];
  if (!w) return null;
  const b = basisBetrag(zz);
  if (!b) return null;
  const faktor = (b.familie === 'g' || b.familie === 'ml') ? b.menge / 100 : b.menge;
  return { kcal: w[0] * faktor, eiweiss: w[1] * faktor, fett: w[2] * faktor, kh: w[3] * faktor, eisen: (w[4] || 0) * faktor, vitC: (w[5] || 0) * faktor };
}
/* Nährwert-Summe eines Rezepts für eine Ziel-Portionszahl.
   null, wenn eine Zutat keinen Wert hat. */
function naehrwerteRezept(r, zielPortionen){
  if (!r || !Array.isArray(r.zutaten) || !r.portionen) return null;
  const ziel = zielPortionen || r.portionen;
  const faktor = ziel / r.portionen;
  const summe = { kcal: 0, eiweiss: 0, fett: 0, kh: 0, eisen: 0, vitC: 0 };
  for (const zz of r.zutaten){
    if (zz.menge == null) continue;
    const n = naehrwerteZutat({ menge: zz.menge * faktor, einheit: zz.einheit, name: zz.name });
    if (!n) return null;
    summe.kcal += n.kcal; summe.eiweiss += n.eiweiss; summe.fett += n.fett; summe.kh += n.kh; summe.eisen += n.eisen; summe.vitC += n.vitC;
  }
  return summe;
}
/* Nährwert-Summe der angezeigten Woche (alle geplanten Gerichte mit den
   geplanten Portionen). */
function wochenNaehrwerte(){
  const summe = { kcal: 0, eiweiss: 0, fett: 0, kh: 0, eisen: 0, vitC: 0 };
  let gerichte = 0;
  angezeigteTage().forEach(tag => {
    aktiveSlots().forEach(slot => {
      const eintrag = planEintrag(tag.datum, slot.id);
      if (!eintrag) return;
      const r = rezept(eintrag.rezeptId);
      if (!r) return;
      const n = naehrwerteRezept(r, eintrag.portionen);
      if (!n) return;
      summe.kcal += n.kcal; summe.eiweiss += n.eiweiss; summe.fett += n.fett; summe.kh += n.kh; summe.eisen += n.eisen; summe.vitC += n.vitC;
      gerichte++;
    });
  });
  return gerichte ? Object.assign(summe, { gerichte }) : null;
}

/* ---------- Ernährungs-Kennzeichen (Punkt 5) ----------
   Aus den Zutaten abgeleitet: Fleisch/Fisch/Gelatine → nicht
   vegetarisch; Milchprodukte, Ei und Honig → nicht vegan; klar
   glutenhaltige Zutaten → nicht glutenfrei. Nur Orientierung,
   keine medizinische Garantie (in der App so beschriftet). */
const NICHT_VEGETARISCH = new Set(['bratwurst','fleischwurst','garnelen','gemischtes hackfleisch','hähnchenbrust','hähnchenkeulen','kabeljau','kassler','kochschinken','lachsfilet','matjes','maultaschen','räucherlachs','rinderhack','rinderrouladen','rindfleisch','salami','schweinebraten','schweinefilet','schweineschnitzel','seelachsfilet','speck','thunfisch','tortellini','wiener würstchen','gelatine']);
const NICHT_VEGAN_EXTRA = new Set(['butter','cheddar','bergkäse','ei','eier','feta','frischkäse','geriebener käse','griechischer joghurt','honig','magerquark','mascarpone','mayonnaise','milch','mozzarella','naturjoghurt','parmesan','ricotta','sahne','schmand','schmelzkäse','vanilleeis','blätterteig','rotwein','weißwein','gouda','nutella','eiweißpulver','protein-milch','porridge apfel-zimt (fertigprodukt)']);
/* Weitere Kennzeichen (Runde 3, Verbesserung 29): Laktose und Nüsse,
   ebenfalls aus den Zutaten abgeleitet – Orientierung, keine Garantie. */
const LAKTOSEHALTIG = new Set(['milch','butter','sahne','schmand','frischkäse','mozzarella','parmesan','geriebener käse','cheddar','bergkäse','feta','mascarpone','ricotta','griechischer joghurt','naturjoghurt','magerquark','schmelzkäse','vanilleeis','milchreis','gouda','nutella','eiweißpulver','protein-milch','porridge apfel-zimt (fertigprodukt)']);
const NUSSHALTIG = new Set(['walnüsse','haselnüsse','mandeln','erdnüsse','erdnussbutter','pinienkerne','cashewkerne','nutella']);
const GLUTENHALTIG = new Set(['mehl','couscous','paniermehl','vollkornbrot','weißbrot','ciabatta','brötchen','fladenbrot','tortilla-wraps','blätterteig','gnocchi','maultaschen','tortellini','spätzle','semmelknödel','löffelbiskuits','sojasoße','bier','knuspermüsli','grieß','nudeln','chinanudeln','pizzateig','cornflakes','porridge apfel-zimt (fertigprodukt)']);
function rezeptFlags(r){
  let vegetarisch = true, vegan = true, glutenfrei = true, laktosefrei = true, nussfrei = true;
  (r && r.zutaten ? r.zutaten : []).forEach(zz => {
    const n = (zz.name || '').toLowerCase();
    if (NICHT_VEGETARISCH.has(n)){ vegetarisch = false; vegan = false; }
    if (NICHT_VEGAN_EXTRA.has(n)) vegan = false;
    if (GLUTENHALTIG.has(n)) glutenfrei = false;
    if (LAKTOSEHALTIG.has(n)) laktosefrei = false;
    if (NUSSHALTIG.has(n)) nussfrei = false;
  });
  return { vegetarisch, vegan, glutenfrei, laktosefrei, nussfrei };
}
/* Low Carb (Runde 3, Verbesserung 29): Richtwert ≤ 20 g Kohlenhydrate
   pro Portion, aus den Nährwerten des Rezepts abgeleitet. */
function rezeptLowCarb(r){
  if (!r || !r.portionen) return false;
  const nw = naehrwerteRezept(r, r.portionen);
  if (!nw) return false;
  return (nw.kh / r.portionen) <= 20;
}
/* Passt ein Rezept zur gewählten Ernährung? modus: 'alle',
   'vegetarisch', 'vegan' oder 'glutenfrei'. */
function rezeptDiaetOk(r, modus){
  if (!modus || modus === 'alle') return true;
  const f = rezeptFlags(r);
  if (modus === 'vegetarisch') return f.vegetarisch;
  if (modus === 'vegan') return f.vegan;
  if (modus === 'glutenfrei') return f.glutenfrei;
  if (modus === 'laktosefrei') return f.laktosefrei;
  if (modus === 'nussfrei') return f.nussfrei;
  if (modus === 'lowcarb') return rezeptLowCarb(r);
  return true;
}

/* ---------- Saison (Punkt 10) ----------
   Saison-Monate (1–12) für Obst- und Gemüse-Zutaten nach dem
   BZfE-Saisonkalender (Freiland- und Lagersaison in Deutschland,
   vereinfacht). Zutaten ohne Eintrag haben keine ausgeprägte
   deutsche Saison (Import-/Ganzjahresware). */
const SAISON = {
  'apfel':[1,2,3,8,9,10,11,12], 'äpfel':[1,2,3,8,9,10,11,12], 'birne':[8,9,10,11],
  'beeren':[6,7,8,9], 'blaubeeren':[7,8,9], 'kirschen':[6,7],
  'orange':[1,2,3,11,12], 'zitrone':[1,2,3,11,12], 'zitronen':[1,2,3,11,12],
  'tomaten':[7,8,9,10], 'kirschtomaten':[7,8,9], 'gurke':[6,7,8,9],
  'paprika':[7,8,9,10], 'zucchini':[6,7,8,9,10], 'aubergine':[7,8,9],
  'kartoffeln':[6,7,8,9,10,11], 'zwiebel':[1,2,3,8,9,10,11,12], 'zwiebeln':[1,2,3,8,9,10,11,12],
  'karotte':[1,2,3,6,7,8,9,10,11,12], 'karotten':[1,2,3,6,7,8,9,10,11,12],
  'brokkoli':[6,7,8,9,10,11], 'blumenkohl':[6,7,8,9,10],
  'weißkohl':[1,2,3,9,10,11,12], 'rotkohl':[1,2,12,9,10,11], 'wirsing':[1,2,3,9,10,11,12],
  'kürbis':[1,9,10,11,12], 'rote bete':[1,2,3,7,8,9,10,11,12],
  'sellerie':[1,2,3,8,9,10,11,12], 'lauch':[1,2,3,7,8,9,10,11,12],
  'blattspinat':[3,4,5,9,10], 'eisbergsalat':[5,6,7,8,9,10], 'feldsalat':[1,2,3,9,10,11,12],
  'rucola':[4,5,6,7,8,9], 'grüne bohnen':[7,8,9], 'erbsen':[6,7],
  'champignons':[1,2,3,4,5,6,7,8,9,10,11,12], 'spargel':[4,5,6], 'mais':[8,9],
  'frühlingszwiebeln':[4,5,6,7,8,9], 'basilikum':[6,7,8,9], 'petersilie':[5,6,7,8,9,10],
  'schnittlauch':[4,5,6,7,8,9], 'dill':[6,7,8], 'koriander':[6,7,8,9]
};
function hatSaison(name, monat){
  const s = SAISON[(name || '').toLowerCase()];
  return s ? s.includes(monat) : false;
}
/* Wie viele Zutaten eines Rezepts haben im Monat gerade Saison? */
function saisonTreffer(r, monat){
  return (r && r.zutaten ? r.zutaten : []).filter(zz => hatSaison(zz.name, monat)).length;
}

/* ---------- Lagerorte & Lagerungs-Tipps (Punkt 11) ---------- */
const LAGERORTE = [
  { id:'kuehlschrank', name:'Kühlschrank', icon:'🧊' },
  { id:'gefrierfach', name:'Gefrierfach', icon:'❄️' },
  { id:'vorrat', name:'Vorrat', icon:'🗄️' }
];
const ORT_AUSNAHMEN = {
  'kartoffeln':'vorrat', 'zwiebel':'vorrat', 'zwiebeln':'vorrat', 'knoblauch':'vorrat',
  'kürbis':'vorrat', 'tomaten':'vorrat', 'kirschtomaten':'vorrat', 'banane':'vorrat',
  'avocado':'vorrat', 'erbsen':'gefrierfach', 'garnelen':'gefrierfach',
  'vanilleeis':'gefrierfach', 'pommes frites':'gefrierfach', 'grüne bohnen':'gefrierfach'
};
const ORT_KUEHL_EXTRA = new Set(['gnocchi','tortellini','maultaschen','spätzle','semmelknödel','blätterteig','hummus','pesto','frischkäse','pizzateig']);
function lagerortStandard(name){
  const n = (name || '').toLowerCase();
  if (ORT_AUSNAHMEN[n]) return ORT_AUSNAHMEN[n];
  if (ORT_KUEHL_EXTRA.has(n)) return 'kuehlschrank';
  const gang = gangFuer(name);
  if (gang === 'Milch & Käse' || gang === 'Fleisch & Fisch' || gang === 'Obst & Gemüse') return 'kuehlschrank';
  if (gang === 'Tiefkühl') return 'gefrierfach';
  return 'vorrat';
}
const LAGER_TIPPS_GANG = {
  'Obst & Gemüse':'Frisches Gemüse gehört meist ins Gemüsefach des Kühlschranks.',
  'Fleisch & Fisch':'Kühl und getrennt lagern, zuerst verbrauchen – oder einfrieren.',
  'Milch & Käse':'Im Kühlschrank lagern; Käse am Stück hält länger als gerieben.',
  'Brot & Backwaren':'Brot bleibt im Brotkasten oder Tuch frisch – nicht in den Kühlschrank.',
  'Tiefkühl':'Bei −18 °C lagern; einmal Aufgetautes nicht wieder einfrieren.',
  'Gewürze & Saucen':'Trocken, dunkel und gut verschlossen lagern.',
  'Getränke':'Kühl und dunkel lagern; angebrochene Flaschen in den Kühlschrank.',
  'Snacks & Süßes':'Trocken und dunkel lagern, nach dem Öffnen gut verschließen.',
  'Haushalt':'Trocken lagern, von Lebensmitteln getrennt aufbewahren.',
  'Trockenwaren':'Trocken, kühl und in dichten Gefäßen lagern – schützt vor Feuchtigkeit und Schädlingen.',
  'Sonstiges':'Kühl und trocken lagern.'
};
const LAGER_TIPPS = {
  'tomaten':'Nicht in den Kühlschrank – Tomaten verlieren dort Aroma und werden mehlig.',
  'kirschtomaten':'Nicht in den Kühlschrank – sie verlieren dort Aroma.',
  'kartoffeln':'Dunkel und kühl lagern, nicht zusammen mit Zwiebeln (sie lassen sich gegenseitig schneller keimen).',
  'zwiebel':'Trocken und luftig lagern, nicht neben Kartoffeln.',
  'zwiebeln':'Trocken und luftig lagern, nicht neben Kartoffeln.',
  'banane':'Nicht in den Kühlschrank – Bananen werden dort braun und mehlig.',
  'avocado':'Unreife Avocados bei Raumtemperatur nachreifen lassen, reife in den Kühlschrank.',
  'eier':'Im Kühlschrank lagern; das MHD ist kein Wegwerfdatum – Geruchsprobe machen.',
  'ei':'Im Kühlschrank lagern; das MHD ist kein Wegwerfdatum – Geruchsprobe machen.',
  'milch':'Nach dem Öffnen im Kühlschrank aufbrauchen; MHD abgelaufen heißt nicht automatisch verdorben.',
  'honig':'Honig wird mit der Zeit fest – im warmen Wasserbad wird er wieder flüssig. Praktisch unbegrenzt haltbar.',
  'olivenöl':'Dunkel und kühl lagern; in der Kälte kann es flocken – das ist harmlos.',
  'mehl':'In einem dichten Gefäß lagern und vor Lebensmittelmotten schützen.',
  'reis':'Trocken in einem dichten Gefäß lagern; gekochter Reis gehört in den Kühlschrank und sollte binnen 1–2 Tagen gegessen werden.',
  'brot':'Im Brotkasten oder Leinentuch aufbewahren; in Scheiben eingefroren lässt es sich portionsweise toasten.'
};
function lagerTipp(name){
  const n = (name || '').toLowerCase();
  return LAGER_TIPPS[n] || LAGER_TIPPS_GANG[gangFuer(name)] || '';
}

/* ---------- Zutaten-Ersetzungen (Punkt 17) ----------
   Gängige Austausch-Paare; alle Ziele sind Zutaten unserer Sammlung,
   damit die Lager-Prüfung (Punkt 3) sie auch findet. */
const ERSETZUNGEN = {
  'magerquark':['naturjoghurt','griechischer joghurt'],
  'naturjoghurt':['magerquark','griechischer joghurt'],
  'griechischer joghurt':['naturjoghurt','magerquark'],
  'schmand':['frischkäse','naturjoghurt'],
  'frischkäse':['schmand','mascarpone','ricotta'],
  'mascarpone':['frischkäse','schmand'],
  'ricotta':['magerquark','frischkäse'],
  'sahne':['milch'],
  'butter':['pflanzenöl','olivenöl'],
  'olivenöl':['pflanzenöl'],
  'pflanzenöl':['olivenöl'],
  'honig':['zucker'],
  'parmesan':['bergkäse','geriebener käse'],
  'bergkäse':['parmesan','cheddar'],
  'cheddar':['bergkäse','geriebener käse'],
  'mozzarella':['geriebener käse'],
  'hähnchenbrust':['schweinefilet','hähnchenkeulen'],
  'rinderhack':['gemischtes hackfleisch'],
  'gemischtes hackfleisch':['rinderhack'],
  'lachsfilet':['seelachsfilet','kabeljau'],
  'seelachsfilet':['kabeljau','lachsfilet'],
  'kabeljau':['seelachsfilet'],
  'speck':['kochschinken','kassler'],
  'kochschinken':['speck'],
  'reis':['couscous','quinoa'],
  'couscous':['quinoa','reis'],
  'nudeln':['chinanudeln'],
  'chinanudeln':['nudeln'],
  'sonnenblumenöl':['pflanzenöl'],
  'gouda':['geriebener käse'],
  'frischhefe':['trockenhefe'],
  'trockenhefe':['frischhefe'],
  'kartoffeln':['süßkartoffeln'],
  'tomatenmark':['passierte tomaten'],
  'passierte tomaten':['gehackte tomaten'],
  'gehackte tomaten':['passierte tomaten','tomaten'],
  'kokosmilch':['sahne'],
  'tahini':['erdnussbutter'],
  'erdnussbutter':['tahini'],
  'basilikum':['petersilie'],
  'walnüsse':['haselnüsse','mandeln'],
  'haselnüsse':['mandeln','walnüsse'],
  'mandeln':['haselnüsse'],
  'rosinen':['datteln'],
  'weißwein':['gemüsebrühe'],
  'rotwein':['gemüsebrühe']
};
function ersatzFuer(name){
  return ERSETZUNGEN[(name || '').toLowerCase()] || [];
}

/* ---------- Lager-Meta: MHD, Mindestbestand, Lagerort, Wegwerf-Tagebuch ----------
   Eigener Speicher neben mise-lager-v1, damit bestehende Bestände
   unverändert bleiben (Punkte 1, 11, 12, 18). */
const LAGER_META_KEY = 'mise-lager-meta-v1';
/* Heutiges Datum (lokal) als 'JJJJ-MM-TT'. */
function heuteIso(){
  const d = new Date();
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}
function lagerMetaLaden(){
  try {
    const roh = localStorage.getItem(LAGER_META_KEY);
    if (roh){
      const m = JSON.parse(roh);
      return {
        mhd: (m && m.mhd) || {}, mindest: (m && m.mindest) || {},
        ort: (m && m.ort) || {}, weggeworfen: Array.isArray(m && m.weggeworfen) ? m.weggeworfen : [],
        migrationV19: !!(m && m.migrationV19)
      };
    }
  } catch (e) { /* defekte Daten → leer starten */ }
  return { mhd:{}, mindest:{}, ort:{}, weggeworfen:[] };
}
let lagerMeta = lagerMetaLaden();
function lagerMetaSpeichern(){
  try { localStorage.setItem(LAGER_META_KEY, JSON.stringify(lagerMeta)); } catch (e) { /* ignorieren */ }
}
/* wochenessen-v19: Lager-Migration zur Nudel-Zusammenführung. Die
   Bestände der alten Einzel-Zutaten (Spaghetti, Penne, … bzw.
   Mie-/Ramen-/Reisnudeln) werden auf die Sammel-Zutaten „Nudeln“
   bzw. „Chinanudeln“ übertragen – nichts geht verloren:
   - Bestand: Mengen werden addiert (alle in Gramm geführt).
   - MHD: Das früheste Datum gewinnt (Sicherheit zuerst).
   - Mindestbestand: wird addiert, damit kein Soll-Bestand fehlt.
   - Lagerort: Der Ort der Sammel-Zutat bleibt; sonst wird der erste
     gesetzte Ort einer Quell-Zutat übernommen.
   - Wegwerf-Tagebuch: Einträge werden auf die Sammel-Zutat
     umgeschrieben.
   Läuft genau einmal (Merker in der Lager-Meta); ein später
   importierter Alt-Datenstand (Backup/Code) löst sie erneut aus,
   weil der Merker dort fehlt. */
const LAGER_SAMMEL_GRUPPEN = [
  ['nudeln', ['spaghetti', 'penne', 'fusilli', 'makkaroni', 'tagliatelle', 'bandnudeln', 'lasagneplatten', 'suppennudeln']],
  ['chinanudeln', ['mie-nudeln', 'ramen-nudeln', 'reisnudeln', 'glasnudeln']]
];
function lagerMigrationV19(){
  if (!lagerMeta || lagerMeta.migrationV19) return false;
  LAGER_SAMMEL_GRUPPEN.forEach(([ziel, quellen]) => {
    let summe = 0, hatBestand = false;
    quellen.forEach(q => {
      if (typeof lager[q] === 'number'){ summe += lager[q]; hatBestand = true; delete lager[q]; }
    });
    if (hatBestand) lager[ziel] = (typeof lager[ziel] === 'number' ? lager[ziel] : 0) + summe;
    let fruehestes = lagerMeta.mhd[ziel] || null;
    quellen.forEach(q => {
      const d = lagerMeta.mhd[q];
      if (d && (!fruehestes || d < fruehestes)) fruehestes = d;
      delete lagerMeta.mhd[q];
    });
    if (fruehestes) lagerMeta.mhd[ziel] = fruehestes;
    let mind = 0, hatMind = false;
    quellen.forEach(q => {
      if (typeof lagerMeta.mindest[q] === 'number'){ mind += lagerMeta.mindest[q]; hatMind = true; delete lagerMeta.mindest[q]; }
    });
    if (hatMind) lagerMeta.mindest[ziel] = (lagerMeta.mindest[ziel] || 0) + mind;
    if (!lagerMeta.ort[ziel]){
      for (const q of quellen){ if (lagerMeta.ort[q]){ lagerMeta.ort[ziel] = lagerMeta.ort[q]; break; } }
    }
    quellen.forEach(q => { delete lagerMeta.ort[q]; });
    (lagerMeta.weggeworfen || []).forEach(e => {
      if (e && quellen.includes((e.name || '').toLowerCase())) e.name = ziel;
    });
  });
  lagerMeta.migrationV19 = true;
  lagerSpeichern();
  lagerMetaSpeichern();
  return true;
}
lagerMigrationV19();
/* Ganze Tage von heute (lokal) bis zum Datum 'JJJJ-MM-TT'; negativ =
   bereits abgelaufen; null ohne gültiges Datum. */
function tageBisDatum(datumStr, heuteStr){
  if (!datumStr || !/^\d{4}-\d{2}-\d{2}$/.test(datumStr)) return null;
  const a = new Date((heuteStr || heuteIso()) + 'T00:00:00');
  const b = new Date(datumStr + 'T00:00:00');
  if (isNaN(a) || isNaN(b)) return null;
  return Math.round((b - a) / 86400000);
}
function mhdFuer(name){ return lagerMeta.mhd[(name || '').toLowerCase()] || ''; }
function mhdSetzen(name, datumStr){
  const n = (name || '').toLowerCase();
  if (datumStr) lagerMeta.mhd[n] = datumStr; else delete lagerMeta.mhd[n];
  lagerMetaSpeichern();
}
/* Ablauf-Status einer Zutat: 'abgelaufen' (MHD vorbei), 'bald'
   (≤ schwelle Tage, Standard 3) oder 'ok'. null ohne MHD.
   Für den Planer-Bonus zählt nur Bestand > 0 – das prüft der Aufrufer. */
function ablaufStatus(name, schwelle){
  const tage = tageBisDatum(mhdFuer(name));
  if (tage === null) return null;
  const s = (schwelle == null) ? 3 : schwelle;
  return { tage, status: tage < 0 ? 'abgelaufen' : (tage <= s ? 'bald' : 'ok') };
}
/* Zutaten mit Bestand, deren MHD erreicht ist oder in ≤ 3 Tagen abläuft
   (Punkt 1), sortiert nach Dringlichkeit. */
function baldAblaufendListe(){
  return Object.keys(lagerMeta.mhd)
    .map(n => ({ name: n, mhd: lagerMeta.mhd[n], bestand: lagerBestand(n), st: ablaufStatus(n) }))
    .filter(x => x.st && x.bestand > 0 && x.st.status !== 'ok')
    .sort((a, b) => a.st.tage - b.st.tage);
}
function mindestFuer(name){ return Math.max(0, lagerMeta.mindest[(name || '').toLowerCase()] || 0); }
function mindestSetzen(name, menge){
  const n = (name || '').toLowerCase();
  const m = Math.max(0, Math.round((+menge || 0) * 100) / 100);
  if (m > 0) lagerMeta.mindest[n] = m; else delete lagerMeta.mindest[n];
  lagerMetaSpeichern();
}
/* „Geht zur Neige“ (Punkt 12): Mindestbestand gesetzt und Bestand darunter. */
function gehtZurNeige(name){
  const mind = mindestFuer(name);
  return mind > 0 && lagerBestand(name) < mind;
}
/* Fehlmengen zum Mindestbestand (Punkt 12), kaufmännisch auf Packungen
   aufgerundet wie die Wochenliste. */
function grundvorratListe(){
  return Object.keys(lagerMeta.mindest)
    .filter(n => gehtZurNeige(n))
    .map(n => {
      /* nettoPosten mit dem Mindestbestand als Bedarf aufrufen: Seine
         Fehlmenge ist dann genau die Lücke zum Mindestbestand, seine
         Kaufmenge die auf ganze Packungen aufgerundete Auffüllmenge. */
      const np = nettoPosten({ name: n, menge: mindestFuer(n), einheit: basisFamilie(n) });
      return { name: n, bestand: lagerBestand(n), mindest: mindestFuer(n), fehlmenge: np.fehlmenge,
        packungen: np.packungen,
        kauf: np.kaufmenge != null ? { menge: np.kaufmenge, einheit: basisFamilie(n) } : null };
    })
    .sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
function lagerortFuer(name){
  return lagerMeta.ort[(name || '').toLowerCase()] || lagerortStandard(name);
}
function lagerortSetzen(name, ort){
  const n = (name || '').toLowerCase();
  if (ort && ort !== lagerortStandard(n)) lagerMeta.ort[n] = ort; else delete lagerMeta.ort[n];
  lagerMetaSpeichern();
}
/* Wegwerfen (Punkt 18): Bestand reduzieren und im Tagebuch festhalten.
   Gibt false zurück, wenn die Menge den Bestand übersteigt. */
function wegwerfen(name, menge, grund){
  const n = (name || '').toLowerCase();
  const m = Math.round((+menge || 0) * 100) / 100;
  if (!(m > 0) || m > lagerBestand(n) + 1e-9) return false;
  lagerSetzen(n, lagerBestand(n) - m);
  lagerMeta.weggeworfen.push({ name: n, menge: m, grund: (grund || '').trim(), datum: heuteIso() });
  lagerMetaSpeichern();
  return true;
}
/* Wegwerf-Statistik (Punkt 18): Anzahl Einträge, Gesamtmenge und
   geschätzter Wert (Richtpreise). */
function wegwerfStatistik(){
  let wert = 0;
  lagerMeta.weggeworfen.forEach(e => {
    const k = kostenZutat({ menge: e.menge, einheit: basisFamilie(e.name), name: e.name });
    if (k) wert += k;
  });
  return { eintraege: lagerMeta.weggeworfen.length, wert: Math.round(wert * 100) / 100 };
}

/* ---------- Spracheingabe ins Lager: sicher umrechnen (Runde 3, Fehler 15) ----------
   Die gesprochene Menge wird IMMER in die Basis-Einheit der Zutat
   übersetzt: „500 Gramm Eier“ wird über das Stückgewicht zu Stück,
   „zwei Milch“ ohne Einheit zu 2 Packungen (Standardmenge). Geht die
   Umrechnung nicht, kommt null zurück – dann wird NICHT gebucht,
   sondern eine Rückfrage angezeigt statt einer Fehlbuchung. */
function sprachMengeFuerLager(name, parseErgebnis){
  if (!parseErgebnis || parseErgebnis.mengeZahl == null) return null;
  const ziel = basisFamilie(name);
  if (!ziel) return null;
  if (parseErgebnis.einheit){
    return basisMenge(name, parseErgebnis.mengeZahl, parseErgebnis.einheit);
  }
  if (ziel === 'g' || ziel === 'ml'){
    const pack = packungFuer(name);
    return { menge: rund3(parseErgebnis.mengeZahl * pack.m), familie: ziel };
  }
  return { menge: parseErgebnis.mengeZahl, familie: ziel };
}

/* ---------- Haltbarkeits-Vorschlag beim Einbuchen (Runde 3, Verbesserung 21) ----------
   Typische Lagerdauer in Tagen (Größenordnungen nach StillTasty /
   USDA FoodKeeper / „Zu gut für die Tonne“), je Zutat oder Warengruppe.
   Daraus wird beim Einbuchen ein vorbelegtes, änderbares MHD gebaut. */
const HALTBARKEIT_TAGE_GANG = { 'Obst & Gemüse': 5, 'Fleisch & Fisch': 2, 'Milch & Käse': 7, 'Brot & Backwaren': 4, 'Tiefkühl': 90, 'Gewürze & Saucen': 180, 'Getränke': 30, 'Snacks & Süßes': 60, 'Haushalt': 365, 'Trockenwaren': 180, 'Sonstiges': 30 };
const HALTBARKEIT_TAGE = {
  'gemischtes hackfleisch': 1, 'rinderhack': 1, 'hähnchenbrust': 2, 'hähnchenkeulen': 2,
  'lachsfilet': 2, 'seelachsfilet': 2, 'kabeljau': 2, 'räucherlachs': 5, 'garnelen': 2,
  'milch': 7, 'protein-milch': 90, 'sahne': 5, 'frischkäse': 7, 'naturjoghurt': 14, 'griechischer joghurt': 14,
  'magerquark': 10, 'mozzarella': 7, 'feta': 14, 'geriebener käse': 14, 'parmesan': 30,
  'bergkäse': 21, 'cheddar': 21, 'butter': 30, 'eier': 21, 'ei': 21, 'schmand': 7,
  'mascarpone': 7, 'ricotta': 5, 'schmelzkäse': 14, 'vanilleeis': 90,
  'banane': 5, 'beeren': 3, 'blaubeeren': 5, 'blattspinat': 2, 'champignons': 4,
  'tomaten': 7, 'kirschtomaten': 7, 'gurke': 7, 'avocado': 4, 'kartoffeln': 14,
  'zwiebel': 30, 'zwiebeln': 30, 'knoblauch': 60, 'karotte': 10, 'karotten': 10,
  'brokkoli': 5, 'blumenkohl': 5, 'zucchini': 5, 'paprika': 7, 'aubergine': 5,
  'mehl': 180, 'eiweißpulver': 270, 'porridge apfel-zimt (fertigprodukt)': 180, 'reis': 365, 'basmatireis': 365,
  'honig': 365, 'zucker': 365, 'salz': 365,
  'vollkornbrot': 5, 'weißbrot': 4, 'ciabatta': 2, 'fladenbrot': 3, 'brötchen': 2,
  'kochschinken': 5, 'salami': 14, 'speck': 7, 'bratwurst': 3, 'wiener würstchen': 7,
  'nudeln': 365, 'chinanudeln': 365, 'tee': 365, 'cornflakes': 120, 'marmelade': 180,
  'nutella': 90, 'frischhefe': 14, 'gouda': 21, 'pizzateig': 5
};
function haltbarkeitTage(name){
  const n = (name || '').toLowerCase();
  if (HALTBARKEIT_TAGE[n] != null) return HALTBARKEIT_TAGE[n];
  return HALTBARKEIT_TAGE_GANG[gangFuer(name)] || 30;
}
/* Vorgeschlagenes MHD (ISO-Datum) ab einem Datum (Standard: heute). */
function mhdVorschlag(name, abIso){
  const tage = haltbarkeitTage(name);
  if (!tage) return '';
  const d = abIso ? datumVonText(abIso) : new Date();
  d.setDate(d.getDate() + tage);
  return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
}

/* ---------- MHD-Erinnerung per Kalender-Export (Runde 3, Verbesserung 22) ----------
   Echte Push-Erinnerungen kann eine statische PWA ohne Server nicht.
   Umweg: .ics-Datei mit einem Termin am Tag VOR dem MHD (9 Uhr) inkl.
   Wecker (VALARM) – ehrlich in der App so beschriftet. */
function mhdExportListe(){
  return Object.keys(lagerMeta.mhd)
    .map(n => ({ name: n, mhd: lagerMeta.mhd[n], bestand: lagerBestand(n) }))
    .filter(x => x.bestand > 0 && x.mhd)
    .sort((a, b) => a.mhd < b.mhd ? -1 : 1);
}
function icsErstellen(eintraege){
  const ds = d => d.getFullYear() + String(d.getMonth() + 1).padStart(2, '0') + String(d.getDate()).padStart(2, '0');
  const zeilen = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//WochenEssen//MHD//DE', 'CALSCALE:GREGORIAN'];
  (eintraege || []).forEach((e, i) => {
    const vortag = datumVonText(e.mhd); vortag.setDate(vortag.getDate() - 1);
    zeilen.push('BEGIN:VEVENT',
      'UID:mise-mhd-' + ds(datumVonText(e.mhd)) + '-' + i + '@mise.local',
      'DTSTART:' + ds(vortag) + 'T090000',
      'DTEND:' + ds(vortag) + 'T093000',
      'SUMMARY:MHD morgen: ' + (e.name.charAt(0).toUpperCase() + e.name.slice(1)) + ' läuft ab (' + datumVonText(e.mhd).toLocaleDateString('de-DE') + ')',
      'DESCRIPTION:Erinnerung von WochenEssen: Bestand prüfen und zuerst verbrauchen.',
      'BEGIN:VALARM', 'ACTION:DISPLAY', 'TRIGGER:-PT0M', 'DESCRIPTION:MHD-Erinnerung', 'END:VALARM',
      'END:VEVENT');
  });
  zeilen.push('END:VCALENDAR');
  return zeilen.join('\r\n');
}

/* ---------- „Nur diese Zutaten“-Restesuche (Runde 3, Verbesserung 26) ----------
   Bis zu 3 Zutaten vorgeben → Rezepte, die daraus kochbar sind.
   Grundvorräte (Salz, Pfeffer, Öl …) dürfen zusätzlich vorhanden sein. */
const GRUNDVORRAETE = ['salz','pfeffer','olivenöl','pflanzenöl','rapsöl','sonnenblumenöl','essig','balsamico-essig','zucker','senf','gemüsebrühe','wasser'];
function resteSuche(zutatenNamen){
  const gegeben = (zutatenNamen || []).map(s => (s || '').toLowerCase().trim()).filter(Boolean).slice(0, 3);
  if (!gegeben.length) return [];
  const abgedeckt = name => {
    const n = (name || '').toLowerCase();
    if (GRUNDVORRAETE.includes(n)) return true;
    return gegeben.some(g => n === g || n.includes(g) || g.includes(n));
  };
  return daten.rezepte
    .filter(r => !r.archiviert && r.zutaten.length && r.zutaten.every(zz => abgedeckt(zz.name)))
    .sort((a, b) => a.zutaten.length - b.zutaten.length || a.name.localeCompare(b.name, 'de'));
}

/* ---------- Rezept-Zutaten als manuelle Listeneinträge (Runde 3, Verbesserung 27) ---------- */
function rezeptAlsManuelleEintraege(r, portionen){
  if (!r || !Array.isArray(r.zutaten)) return [];
  const ziel = portionen || r.portionen || 1;
  const faktor = ziel / (r.portionen || 1);
  return r.zutaten.map(zz => {
    let mengeText = '';
    if (zz.menge != null){
      const norm = normEinheit(zz.menge * faktor, zz.einheit || '');
      const anz = anzeigeMenge(norm.menge, norm.einheit);
      mengeText = zahl(anz.menge) + (anz.einheit ? ' ' + anz.einheit : '');
    }
    return { name: zz.name, menge: mengeText, gang: gangFuer(zz.name) };
  });
}

/* Kalorien-Summe eines Plans pro Tag (für Punkt 30 und Berichte). */
function planKalorienProTag(eintraege){
  let summe = 0;
  for (const e of (eintraege || [])){
    const r = rezept(e.rezeptId);
    if (!r) return null;
    const nw = naehrwerteRezept(r, e.portionen);
    if (!nw) return null;
    summe += nw.kcal;
  }
  return Math.round(summe / 7);
}

/* Nährwert-Summen eines Plans pro Tag (interne Rechengröße, z. B.
   für die Kalorien-Anzeige). null, sobald ein Gericht nicht
   berechenbar ist. */
function planNaehrwerteProTag(eintraege){
  const summe = { kcal: 0, eiweiss: 0, eisen: 0, vitC: 0 };
  for (const e of (eintraege || [])){
    const r = rezept(e.rezeptId);
    if (!r) return null;
    const nw = naehrwerteRezept(r, e.portionen);
    if (!nw) return null;
    summe.kcal += nw.kcal; summe.eiweiss += nw.eiweiss; summe.eisen += nw.eisen; summe.vitC += nw.vitC;
  }
  return {
    kcal: Math.round(summe.kcal / 7),
    eiweiss: Math.round(summe.eiweiss / 7),
    eisen: Math.round((summe.eisen / 7) * 10) / 10,
    vitC: Math.round(summe.vitC / 7)
  };
}

/* Hinweis: Die früheren Nährwert-Basiswerte des Auto-Planers
   (nahrungsBonusFuer, nahrungsWerteProPortion, naehrstoffWertung)
   sind mit wochenessen-v17 entfallen – Eisen, Eiweiß und Vitamin C
   spielen bei der Planung keine Rolle mehr. Die Nährwert-Daten der
   Zutaten bleiben als normale Rezept-Infos im Katalog bestehen. */

/* ---------- Rezept-Meta: Favoriten, Sterne, Notiz, zuletzt gekocht (Punkt 7) ----------
   Liegt in daten.rezeptMeta[rezeptId] und wandert mit ins Backup. */
function rezeptMeta(id){
  return (typeof daten !== 'undefined' && daten.rezeptMeta && daten.rezeptMeta[id]) || {};
}
function rezeptMetaSetzen(id, patch){
  daten.rezeptMeta = daten.rezeptMeta || {};
  daten.rezeptMeta[id] = Object.assign({}, daten.rezeptMeta[id] || {}, patch);
  speichern();
}
/* Kleiner Planer-Bonus für Favoriten und gute Bewertungen (Punkt 7). */
function favoritenBonus(id){
  const m = rezeptMeta(id);
  let b = 0;
  if (m.fav) b += 0.4;
  if (m.sterne >= 4) b += 0.3; else if (m.sterne === 3) b += 0.1;
  return b;
}
function schlechtBewertet(id){
  const s = rezeptMeta(id).sterne;
  return s > 0 && s <= 2;
}

/* ---------- „Was kann ich damit kochen?“ (Punkt 3) ----------
   Lager-Abdeckung eines Rezepts: Wie viele Zutaten sind in ausreichender
   Menge da? Ersetzungen (Punkt 17) zählen als vorhanden, werden aber als
   solche gezählt und gekennzeichnet. */
function lagerAbdeckung(r, zielPortionen){
  const ergebnis = { vorhanden: 0, perErsatz: 0, gesamt: 0, fehlend: [], komplett: false };
  if (!r || !Array.isArray(r.zutaten)) return ergebnis;
  /* Portionen zählen mit (Runde 3, Fehler 4): geprüft wird der Bedarf
     für die Ziel-Portionszahl (Standard: Portionszahl des Rezepts). */
  const faktor = (zielPortionen || r.portionen || 1) / (r.portionen || 1);
  r.zutaten.forEach(zz => {
    ergebnis.gesamt++;
    const braucht = zz.menge == null ? null : basisBetrag({ menge: zz.menge * faktor, einheit: zz.einheit, name: zz.name });
    const hatGenug = name => {
      if (braucht === null) return lagerBestand(name) > 0;
      const b = basisBetrag({ menge: braucht.menge, einheit: braucht.familie, name });
      return b && lagerBestand(name) >= b.menge - 1e-9;
    };
    if (hatGenug(zz.name)){ ergebnis.vorhanden++; return; }
    const ersatz = ersatzFuer(zz.name).find(e => hatGenug(e));
    if (ersatz){ ergebnis.vorhanden++; ergebnis.perErsatz++; return; }
    ergebnis.fehlend.push(zz.name);
  });
  ergebnis.komplett = ergebnis.gesamt > 0 && ergebnis.fehlend.length === 0;
  return ergebnis;
}

/* ---------- Preisvergleich Laden-Mix vs. ein Laden (Punkt 15) ----------
   Nur über Artikel MIT Angebot(en) gerechnet – ehrlich beschriftet.
   Mix = jeder Artikel beim jeweils günstigsten Laden. Einzel-Laden =
   alles bei einem Laden; fehlt dort ein Angebot, wird für diesen
   Artikel der Richtpreis angesetzt (so steht es auch in der App). */
function korbVergleich(artikel, tage){
  const aktive = angeboteAktiv(tage);
  const positionen = [];
  let ohneRichtwert = 0;
  (artikel || []).forEach(a => {
    const kp = kaufPosten(a, tage);
    if (!kp.kaufArtikel || kp.netto.vorhanden) return;
    const per = {};
    aktive.forEach(o => {
      if (angebotNurHinweis(o)) return;
      if (!angebotPasst(kp.kaufArtikel.name, o)) return;
      const k = angebotKosten(kp.kaufArtikel, o);
      if (k !== null && (per[o.laden] === undefined || k < per[o.laden])) per[o.laden] = k;
    });
    if (!Object.keys(per).length) return;
    /* Posten ohne Richtwert werden NICHT mit 0 € in den Vergleich
       geschmuggelt (Runde 3, Fehler 14), sondern ausgeschlossen und
       in der Beschriftung der Liste offen erwähnt. */
    if (kp.richtwert == null){ ohneRichtwert++; return; }
    positionen.push({ name: a.name, richtwert: kp.richtwert, per });
  });
  if (!positionen.length) return null;
  const mix = positionen.reduce((s, p) => s + Math.min.apply(null, Object.keys(p.per).map(l => p.per[l]).concat([p.richtwert])), 0);
  const laeden = {};
  positionen.forEach(p => Object.keys(p.per).forEach(l => { laeden[l] = true; }));
  let bester = null;
  Object.keys(laeden).forEach(l => {
    const summe = positionen.reduce((s, p) => s + (p.per[l] !== undefined ? p.per[l] : p.richtwert), 0);
    if (!bester || summe < bester.summe) bester = { laden: l, summe };
  });
  if (!bester) return null;
  return {
    artikel: positionen.length,
    ohneRichtwert,
    mix: Math.round(mix * 100) / 100,
    einzelLaden: bester.laden,
    einzelSumme: Math.round(bester.summe * 100) / 100,
    ersparnis: Math.round((bester.summe - mix) * 100) / 100
  };
}

/* ---------- Wochen-Vorlagen (Punkt 13) ----------
   Eine Vorlage speichert die Plan-Einträge einer Woche als
   (Wochentag-Index, Slot, Rezept, Portionen) – ohne konkrete Daten,
   damit sie auf jede Woche passt. */
function vorlageAusWoche(tage){
  const eintraege = [];
  (tage || []).forEach(tag => {
    aktiveSlots().forEach(slot => {
      const e = planEintrag(tag.datum, slot.id);
      if (e) eintraege.push({ tagIdx: tagesIndex(tag.datum), slotId: slot.id, rezeptId: e.rezeptId, portionen: e.portionen });
    });
  });
  return eintraege;
}
/* Vorlage auf die übergebenen Tage anwenden: Die Woche wird zuerst
   geleert, dann werden die Einträge der Vorlage gesetzt. */
function vorlageAnwenden(eintraege, tage){
  (tage || []).forEach(tag => aktiveSlots().forEach(slot => setzePlanEintrag(tag.datum, slot.id, null)));
  (eintraege || []).forEach(e => {
    const tag = (tage || []).find(t => tagesIndex(t.datum) === e.tagIdx);
    if (tag) setzePlanEintrag(tag.datum, e.slotId, { rezeptId: e.rezeptId, portionen: e.portionen });
  });
}

/* ---------- Teilen & Export-Code (Punkt 14) ----------
   Kein Live-Abgleich (mit der statischen Technik nicht möglich),
   sondern lesbare Text-Fassungen zum Weitergeben und ein
   Schnappschuss-Code zum Übertragen aller Daten. */
function datumKurz(iso){
  const d = new Date(iso + 'T00:00:00');
  return isNaN(d) ? iso : d.toLocaleDateString('de-DE', { weekday: 'short', day: '2-digit', month: '2-digit' });
}
function teilenTextPlan(tage){
  const zeilen = ['🍽️ Mein Wochenplan (WochenEssen)'];
  (tage || []).forEach(tag => {
    const eintraege = aktiveSlots().map(slot => {
      const e = planEintrag(tag.datum, slot.id);
      if (!e) return null;
      const r = rezept(e.rezeptId);
      return r ? slot.name + ': ' + r.name + ' (' + e.portionen + ' Port.)' : null;
    }).filter(Boolean);
    if (eintraege.length) zeilen.push(datumKurz(tag.datum) + ' – ' + eintraege.join(' · '));
  });
  return zeilen.join('\n');
}
function teilenTextListe(artikel, tage, manuell, erledigt){
  const zeilen = ['🛒 Meine Einkaufsliste (WochenEssen)'];
  const gruppen = listeGruppieren(artikel, tage, manuell);
  const postenText = p => {
    if (p.manuell) return '• ' + (p.manuell.menge ? p.manuell.menge + ' ' : '') + p.manuell.name;
    const a = p.artikel;
    const anzeige = a.menge == null ? null : anzeigeMenge(a.menge, a.einheit);
    return '• ' + (anzeige ? zahl(anzeige.menge) + (anzeige.einheit ? ' ' + anzeige.einheit : '') + ' ' : '') + a.name;
  };
  const istErledigt = p => p.manuell ? !!p.manuell.erledigt
    : !!(erledigt && erledigt.has('auto:' + p.artikel.name.toLowerCase() + '|' + p.artikel.einheit));
  gruppen.ladenGruppen.forEach(gr => {
    const offene = gr.posten.filter(p => !istErledigt(p));
    if (!offene.length) return;
    zeilen.push('', 'Bei ' + gr.laden + ' kaufen (Angebote):');
    offene.forEach(p => zeilen.push(postenText(p)));
  });
  const ohneOffen = gruppen.ohneAngebot.posten.filter(p => !istErledigt(p));
  if (ohneOffen.length){
    zeilen.push('', 'Ohne Angebot:');
    ohneOffen.forEach(p => zeilen.push(postenText(p)));
  }
  if (gruppen.imLager.posten.length){
    zeilen.push('', 'Im Lager vorhanden (nicht kaufen):');
    gruppen.imLager.posten.forEach(p => zeilen.push(postenText(p)));
  }
  return zeilen.join('\n');
}
/* Export-Code: kompletter Datenstand (inkl. Lager und Lager-Meta) als
   kopierbarer Text; Import ersetzt den aktuellen Stand (mit Rückfrage). */
function exportCodeErstellen(){
  const datenstand = Object.assign({}, daten, { lager, lagerMeta });
  return 'MISE1.' + btoa(unescape(encodeURIComponent(JSON.stringify(datenstand))));
}
function exportCodeLesen(code){
  try {
    const text = (code || '').trim();
    if (!text.startsWith('MISE1.')) return null;
    const obj = JSON.parse(decodeURIComponent(escape(atob(text.slice(6)))));
    if (!obj || !Array.isArray(obj.rezepte) || typeof obj.wochen !== 'object') return null;
    return obj;
  } catch (e) { return null; }
}

/* ---------- Spracheingabe-Verständnis (Punkt 9) ----------
   Einfache deutsche Mengen-Erkennung für diktierte Einträge wie
   „zwei Liter Milch“ oder „500 Gramm Mehl“. */
const ZAHLWOERTER = { 'ein':1, 'eine':1, 'einen':1, 'eins':1, 'zwei':2, 'drei':3, 'vier':4, 'fünf':5, 'sechs':6, 'sieben':7, 'acht':8, 'neun':9, 'zehn':10, 'elf':11, 'zwölf':12, 'halb':0.5, 'halbe':0.5, 'halben':0.5, 'anderthalb':1.5 };
const SPRACH_EINHEITEN = { 'liter':'l', 'l':'l', 'milliliter':'ml', 'ml':'ml', 'kilo':'kg', 'kilogramm':'kg', 'kg':'kg', 'gramm':'g', 'g':'g', 'stück':'Stück', 'stk':'Stück', 'packung':'Packung', 'packungen':'Packung', 'dose':'Dose', 'dosen':'Dose', 'bund':'Bund', 'glas':'Glas', 'becher':'Becher', 'flasche':'Flasche', 'el':'EL', 'esslöffel':'EL', 'tl':'TL', 'teelöffel':'TL' };
function parseSprachEingabe(text){
  const woerter = (text || '').trim().toLowerCase().replace(/[.,;!]$/, '').split(/\s+/).filter(Boolean);
  if (!woerter.length) return null;
  let mengeZahl = null, einheit = '', i = 0;
  if (/^\d+(?:[.,]\d+)?$/.test(woerter[0])){ mengeZahl = parseFloat(woerter[0].replace(',', '.')); i = 1; }
  else if (ZAHLWOERTER[woerter[0]] !== undefined){ mengeZahl = ZAHLWOERTER[woerter[0]]; i = 1; }
  if (mengeZahl !== null && woerter[i] && SPRACH_EINHEITEN[woerter[i]]){ einheit = SPRACH_EINHEITEN[woerter[i]]; i++; }
  else if (mengeZahl === null && woerter[0] && SPRACH_EINHEITEN[woerter[0]]){ einheit = SPRACH_EINHEITEN[woerter[0]]; mengeZahl = 1; i = 1; }
  const name = woerter.slice(i).join(' ').trim();
  if (!name) return null;
  const nameGross = name.charAt(0).toUpperCase() + name.slice(1);
  const mengeText = mengeZahl !== null ? (String(mengeZahl).replace('.', ',') + (einheit ? ' ' + einheit : '')) : '';
  return { menge: mengeText, name: nameGross, mengeZahl, einheit };
}
/* Such-Aliasse: Wer „Nudeln“ sucht, meint auch Spaghetti & Co. Jede Gruppe
   listet gleichbedeutende oder eng zusammengehörige Zutaten; eine Suche,
   die ein Gruppenmitglied trifft (exakt oder als Wortanfang), findet alle
   Mitglieder der Gruppe. Genutzt in Lager-, Rezept- und Picker-Suche. */
const ZUTAT_ALIAS_GRUPPEN = [
  ['nudeln','chinanudeln'],
  ['möhren','karotten','karotte'],
  ['hackfleisch','gemischtes hackfleisch','rinderhack'],
  ['käse','geriebener käse','gouda','parmesan','mozzarella','cheddar','bergkäse','schmelzkäse','feta'],
  ['joghurt','naturjoghurt','griechischer joghurt'],
  ['quark','magerquark'],
  ['hefe','trockenhefe','frischhefe'],
  ['pflanzenöl','sonnenblumenöl','olivenöl'],
  ['brühe','gemüsebrühe'],
  ['curry','currypulver'],
  ['zwiebeln','zwiebel','rote zwiebel'],
  ['äpfel','apfel'],
  ['zitronen','zitrone'],
  ['bohnen','kidneybohnen','weiße bohnen','grüne bohnen'],
  ['linsen','rote linsen','braune linsen'],
  ['schokolade','zartbitterschokolade'],
  ['brot','vollkornbrot','weißbrot'],
  ['essig','balsamico-essig']
];
function aliasGruppeFuer(suche){
  const s = (suche || '').toLowerCase().trim();
  if (s.length < 3) return null;
  return ZUTAT_ALIAS_GRUPPEN.find(g => g.some(w => w === s || w.startsWith(s) || s.startsWith(w))) || null;
}
/* Trefferprüfung für Zutaten-Suchfelder: Teilwort wie bisher, zusätzlich
   finden Alias-Gruppen ihre Mitglieder (Suche „Nudeln“ → auch Spaghetti). */
function zutatSuchTreffer(name, suche){
  const n = (name || '').toLowerCase(), s = (suche || '').toLowerCase().trim();
  if (!s) return true;
  if (n.includes(s)) return true;
  const g = aliasGruppeFuer(s);
  return !!g && g.includes(n);
}

/* Zutaten-Vorschläge zu einem Produkt- oder Suchtext (Punkt 2 & 16):
   Token-Abgleich gegen alle Zutaten des Katalogs, beste Treffer zuerst. */
function zutatScore(produktText, zutatName){
  const text = ' ' + (produktText || '').toLowerCase() + ' ';
  const teile = (zutatName || '').toLowerCase().split(/[\s-]+/).filter(t => t.length >= 3);
  let score = 0;
  teile.forEach(t => {
    if (text.includes(t)) score += t.length;
    else {
      const treffer = (produktText || '').toLowerCase().split(/[\s,;.]+/).some(w => w.length >= 4 && (w.startsWith(t.slice(0, 5)) || t.startsWith(w.slice(0, 5))));
      if (treffer) score += 3;
    }
  });
  if (text.includes(' ' + (zutatName || '').toLowerCase() + ' ')) score += 10;
  return score;
}
function zutatVorschlaege(produktText, limit){
  return Object.keys(PREISE)
    .map(n => ({ name: n, score: zutatScore(produktText, n) }))
    .filter(x => x.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name, 'de'))
    .slice(0, limit || 5)
    .map(x => x.name);
}

/* ---------- Rezept-Import per Link: JSON-LD lesen (Punkt 6) ---------- */
function dauerZuMinuten(iso){
  if (!iso || typeof iso !== 'string') return null;
  const m = iso.match(/PT(?:(\d+(?:[.,]\d+)?)H)?(?:(\d+(?:[.,]\d+)?)M)?(?:(\d+(?:[.,]\d+)?)S)?/i);
  if (!m) return null;
  const h = parseFloat((m[1] || '0').replace(',', '.')), min = parseFloat((m[2] || '0').replace(',', '.')), s = parseFloat((m[3] || '0').replace(',', '.'));
  const gesamt = Math.round(h * 60 + min + s / 60);
  return gesamt > 0 ? gesamt : null;
}
/* Eine Zutaten-Zeile aus einem Rezept (z. B. „200 g Mehl“ oder
   „1/2 TL Salz“) in Menge/Einheit/Name zerlegen. */
function parseZutatText(zeile){
  let rest = (zeile || '').replace(/<[^>]+>/g, '').trim();
  if (!rest) return null;
  let menge = null, einheit = '';
  const bruch = rest.match(/^(\d+)\s*\/\s*(\d+)\s*/);
  const zahl = rest.match(/^(\d+(?:[.,]\d+)?)\s*/);
  if (bruch){ menge = parseInt(bruch[1], 10) / parseInt(bruch[2], 10); rest = rest.slice(bruch[0].length); }
  else if (zahl){ menge = parseFloat(zahl[1].replace(',', '.')); rest = rest.slice(zahl[0].length); }
  if (menge !== null){
    const em = rest.match(/^(kg|mg|ml|cl|dl|g|l|EL|TL|Stück|Stk\.?|Dose|Packung|Bund|Prise|Zehen?|Scheiben?)\s+/i);
    if (em){ einheit = em[1]; rest = rest.slice(em[0].length); }
  }
  /* Klammer-Zusätze („Mehl (Type 405)“) entfernen, damit Preis-, Gang-
     und Nährwert-Zuordnung greifen (Runde 3, Fehler 11). */
  const name = rest.replace(/\s*\([^)]*\)/g, ' ').replace(/^\s*(frische[nrs]?|frisch)\s+/i, '').replace(/\s+/g, ' ').replace(/,+$/, '').trim();
  if (!name) return null;
  return { menge, einheit, name };
}
/* schema.org/Recipe aus dem HTML einer Seite ziehen (JSON-LD-Blöcke,
   auch verschachtelt in @graph oder Arrays). null, wenn nichts drin ist. */
function extrahiereJsonLdRezept(html){
  if (!html) return null;
  const bloecke = [];
  const re = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let m;
  while ((m = re.exec(html)) !== null) bloecke.push(m[1]);
  const findeRezept = knoten => {
    if (!knoten || typeof knoten !== 'object') return null;
    if (Array.isArray(knoten)){ for (const k of knoten){ const f = findeRezept(k); if (f) return f; } return null; }
    const typen = Array.isArray(knoten['@type']) ? knoten['@type'] : [knoten['@type']];
    if (typen.includes('Recipe')) return knoten;
    if (Array.isArray(knoten['@graph'])) return findeRezept(knoten['@graph']);
    return null;
  };
  for (const block of bloecke){
    let datenJson = null;
    try { datenJson = JSON.parse(block.trim()); } catch (e) { continue; }
    const r = findeRezept(datenJson);
    if (!r) continue;
    const zutaten = (Array.isArray(r.recipeIngredient) ? r.recipeIngredient : [])
      .map(parseZutatText).filter(Boolean);
    let schritte = '';
    if (typeof r.recipeInstructions === 'string') schritte = r.recipeInstructions.replace(/<[^>]+>/g, '').trim();
    else if (Array.isArray(r.recipeInstructions)){
      schritte = r.recipeInstructions.map(s => {
        if (typeof s === 'string') return s.replace(/<[^>]+>/g, '').trim();
        if (s && typeof s.text === 'string') return s.text.replace(/<[^>]+>/g, '').trim();
        if (s && Array.isArray(s.itemListElement)) return s.itemListElement.map(x => (x && x.text) || '').join(' ').trim();
        return '';
      }).filter(Boolean).join('\n');
    }
    let portionen = null;
    const yieldText = Array.isArray(r.recipeYield) ? r.recipeYield[0] : r.recipeYield;
    if (typeof yieldText === 'number') portionen = yieldText;
    else if (typeof yieldText === 'string'){ const ym = yieldText.match(/\d+/); if (ym) portionen = parseInt(ym[0], 10); }
    const zeit = dauerZuMinuten(r.totalTime) || dauerZuMinuten(r.cookTime) || dauerZuMinuten(r.prepTime);
    return { name: (r.name || '').replace(/<[^>]+>/g, '').trim(), zutaten, schritte, zeit, portionen };
  }
  return null;
}

/* ---------- Koch-Timer: Zeitangaben in Schritten finden (Punkt 8) ---------- */
function findeZeiten(text){
  const fund = [];
  const t = text || '';
  const benutzt = [];
  const nimm = (start, ende, sekunden, anzeige) => {
    if (benutzt.some(b => start < b.ende && ende > b.start)) return;
    benutzt.push({ start, ende });
    fund.push({ text: anzeige, sekunden, start, ende });
  };
  let m;
  const faktorFuer = einheit => /^(stunde|std|h)/.test(einheit) ? 3600 : (/^(sek|sekunde)/.test(einheit) ? 1 : 60);
  /* Bereiche „20–25 Minuten“: es zählt der obere Wert, die Anzeige
     zeigt den ganzen Bereich (Runde 3, Fehler 11). */
  const reBereich = /(\d+(?:[.,]\d+)?)\s*[–-]\s*(\d+(?:[.,]\d+)?)\s*(stunden?|std\.?|h|minuten?|min\.?|sekunden?|sek\.?)\b/gi;
  while ((m = reBereich.exec(t)) !== null){
    nimm(m.index, m.index + m[0].length, Math.round(parseFloat(m[2].replace(',', '.')) * faktorFuer(m[3].toLowerCase())), m[0]);
  }
  /* Gemischte Brüche „1 1/2 Stunden“ (Fehler 11) */
  const reBruch = /(\d+)\s+(\d+)\s*\/\s*(\d+)\s*(stunden?|std\.?|h|minuten?|min\.?)\b/gi;
  while ((m = reBruch.exec(t)) !== null){
    const wert = parseInt(m[1], 10) + parseInt(m[2], 10) / parseInt(m[3], 10);
    nimm(m.index, m.index + m[0].length, Math.round(wert * faktorFuer(m[4].toLowerCase())), m[0]);
  }
  /* Einfache Angaben „20 Minuten“, „2,5 Stunden“, „45 Sek.“ */
  const re = /(\d+(?:[.,]\d+)?)\s*(stunden?|std\.?|h|minuten?|min\.?|sekunden?|sek\.?)\b/gi;
  while ((m = re.exec(t)) !== null){
    nimm(m.index, m.index + m[0].length, Math.round(parseFloat(m[1].replace(',', '.')) * faktorFuer(m[2].toLowerCase())), m[0]);
  }
  /* Wort-Angaben: „viertel Stunde“, „dreiviertel Stunde“, „halbe Stunde“ */
  const woerter = [['dreiviertel stunde', 2700], ['viertel stunde', 900], ['viertelstunde', 900], ['halbe stunde', 1800], ['halben stunde', 1800]];
  const lower = t.toLowerCase();
  woerter.forEach(([w, sek]) => {
    let idx = lower.indexOf(w);
    while (idx >= 0){ nimm(idx, idx + w.length, sek, t.slice(idx, idx + w.length)); idx = lower.indexOf(w, idx + 1); }
  });
  return fund.sort((a, b) => a.start - b.start);
}

/* ---------- Kassenbon-Abgleich (Punkt 16) ----------
   OCR-Text Zeile für Zeile gegen die Zutaten abgleichen. Zeilen mit
   Summen-/Zahlungs-Begriffen werden übersprungen; ein erkannter
   Endpreis wird mit ausgegeben. */
const BON_IGNORIEREN = /(summe|gesamt|mwst|mehrwertsteuer|rückgeld|rueckgeld|bar\b|karte|ec\b|visa|danke|bon-?nr|kasse|filiale|datum|uhrzeit|steuer|brutto|netto|betrag eur|zu zahlen|wechselgeld|tse|kundenbon|beleg)/i;
function bonZeilenZuordnen(ocrText){
  const ergebnis = [];
  (ocrText || '').split(/\r?\n/).forEach(rohe => {
    const zeile = rohe.trim();
    if (zeile.length < 3 || BON_IGNORIEREN.test(zeile)) return;
    const preisM = zeile.match(/(\d{1,3}[.,]\d{2})\s*(€|eur)?\s*[ab]?\s*$/i);
    const ohnePreis = preisM ? zeile.slice(0, preisM.index).trim() : zeile;
    if (!/[a-zäöüß]/i.test(ohnePreis)) return;
    const vorschlaege = zutatVorschlaege(ohnePreis, 3);
    /* Zeilen ganz ohne Preis und ohne Zutaten-Treffer sind Kopf-/
       Fußzeilen des Bons (Marktname, Adresse, Werbung) – überspringen. */
    if (!preisM && !vorschlaege.length) return;
    ergebnis.push({
      zeile,
      text: ohnePreis,
      preis: preisM ? parseFloat(preisM[1].replace(',', '.')) : null,
      vorschlaege,
      zutat: vorschlaege.length ? vorschlaege[0] : ''
    });
  });
  return ergebnis;
}

/* Geschätzte Kosten der angezeigten Woche aus der Einkaufsliste:
   Richtwerte vs. effektive Kosten (Angebotspreis, wo günstiger). */
function wochenKosten(){
  const tage = angezeigteTage();
  const artikel = sammleEinkauf();
  let richtwert = 0, effektiv = 0, treffer = 0, unbekannt = 0, imLager = 0;
  artikel.forEach(a => {
    /* Netto-Rechnung: Was schon im Lager ist, zählt nicht mit; gekauft
       werden ganze Packungen der Fehlmenge – die Summen laufen über die
       Kaufmengen. */
    const kp = kaufPosten(a, tage);
    if (kp.netto.vorhanden){ imLager++; return; }
    if (kp.richtwert == null){ unbekannt++; return; }
    richtwert += kp.richtwert;
    effektiv += (kp.kosten != null ? kp.kosten : kp.richtwert);
    if (kp.angebot) treffer++;
  });
  return { richtwert, effektiv, ersparnis: Math.max(0, richtwert - effektiv), treffer, unbekannt, artikel: artikel.length, imLager };
}

/* Verbrauchswert der angezeigten Woche (Runde 3, Fehler 1): Was die
   geplanten Gerichte an Zutaten VERBRAUCHEN – Bedarfsmenge (nicht
   Packungen), ohne Lager-Abzug, Angebotspreise eingerechnet, wo sie
   günstiger sind als der Richtwert. Das ist die eine Größe, gegen die
   der Auto-Planer und die Budget-Übersicht das Budget prüfen. */
function wochenVerbrauch(){
  const tage = angezeigteTage();
  const artikel = sammleEinkauf();
  let richtwert = 0, effektiv = 0, treffer = 0, unbekannt = 0;
  artikel.forEach(a => {
    if (a.menge == null){ unbekannt++; return; }
    const rw = kostenZutat(a);
    if (rw == null){ unbekannt++; return; }
    richtwert += rw;
    const best = bestesAngebot(a, tage);
    if (best && best.kosten < rw - 1e-9){ effektiv += best.kosten; treffer++; }
    else effektiv += rw;
  });
  return { richtwert, effektiv, ersparnis: Math.max(0, richtwert - effektiv), treffer, unbekannt, artikel: artikel.length };
}

/* Budget-Übersicht für die aktuell angezeigte Woche (Runde 3, Fehler 1):
   Zwei klar benannte Beträge statt drei vermischter Wahrheiten –
   · gesamt = VERBRAUCHSWERT der Woche (mit Angeboten): dagegen wird
     das Budget geprüft (Rest = Budget − Verbrauchswert).
   · kassenpreis = KASSENPREIS inkl. Packungen (wochenKosten, abzüglich
     Lagerbestand): das, was an der Kasse zu zahlen wäre. Er ist meist
     höher, weil ganze Packungen gekauft werden und Reste als Vorrat
     bleiben („erste Woche teurer durch Vorratsaufbau“) – er löst aber
     KEIN „Budget überschritten“ mehr aus.
   Alle Werte sind Richtwerte/Schätzungen. */
function budgetUebersicht(){
  const budget = (typeof daten !== 'undefined' && daten && daten.einstellungen && typeof daten.einstellungen.budget === 'number' && daten.einstellungen.budget > 0)
    ? daten.einstellungen.budget : 100;
  const wv = wochenVerbrauch();
  const wk = wochenKosten();
  const gesamt = wv.effektiv;
  const rest = budget - gesamt;
  const nw = wochenNaehrwerte();
  const ziel = kalorienZiel();
  const kalorienProTag = nw ? Math.round(nw.kcal / 7) : 0;
  return { budget, gesamt, richtwertGesamt: wv.richtwert, ersparnis: wv.ersparnis, rest,
    ueberschritten: rest < -0.005, treffer: wv.treffer, unbekannt: wv.unbekannt, artikel: wk.artikel,
    kassenpreis: wk.effektiv, kassenRichtwert: wk.richtwert, imLager: wk.imLager,
    kalorien: nw ? Math.round(nw.kcal) : 0, kalorienProTag,
    kalorienZiel: ziel,
    kalorienImZiel: (ziel && nw) ? (kalorienProTag >= ziel.min && kalorienProTag <= ziel.max) : null };
}

/* Einkaufsliste nach Supermarkt gruppieren: Zuerst wird jeder Posten mit
   dem Lagerbestand verrechnet (Netto-Rechnung, siehe nettoPosten).
   Posten, die vollständig im Lager vorhanden sind, landen in der Gruppe
   „imLager“ und zählen in KEINER Kaufsumme mit. Für die Fehlmenge gilt:
   Jeder Posten, für den ein Angebot rechnerisch günstiger ist als der
   Richtwert der Kaufmenge (ganze Packungen), wird dem Laden des besten
   (günstigsten) Angebots zugeordnet. Alle übrigen Posten und die
   manuellen Einträge landen in „Ohne Angebot“. Innerhalb jeder Gruppe wird
   in der bisherigen Gang-Reihenfolge (GAENGE) sortiert, dann nach Name.
   Zwischensummen: Laden-Gruppen = Summe der Angebotspreise (für die
   Kaufmenge), „Ohne Angebot“ = Summe der Richtwerte (Kaufmenge). */
function listeGruppieren(artikel, tage, manuell){
  const reihenfolge = aktiveGaenge();
  const gangIdx = g => { const i = reihenfolge.indexOf(g); return i < 0 ? reihenfolge.length : i; };
  const postenGang = p => p.artikel ? p.artikel.gang : (p.manuell ? p.manuell.gang : 'Sonstiges');
  const postenName = p => p.artikel ? p.artikel.name : (p.manuell ? p.manuell.name : '');
  const sortieren = liste => liste.sort((x, y) =>
    (gangIdx(postenGang(x)) - gangIdx(postenGang(y))) || postenName(x).localeCompare(postenName(y), 'de'));
  const ladenMap = new Map();
  const ohne = [];
  const imLager = [];
  (artikel || []).forEach(a => {
    const kp = kaufPosten(a, tage);
    if (kp.netto.vorhanden){
      imLager.push({ artikel: a, manuell: null, angebot: null, kosten: null, richtwert: null, netto: kp.netto, kaufArtikel: null });
      return;
    }
    if (kp.angebot){
      if (!ladenMap.has(kp.angebot.laden)) ladenMap.set(kp.angebot.laden, []);
      ladenMap.get(kp.angebot.laden).push({ artikel: a, manuell: null, angebot: kp.angebot, kosten: kp.kosten, richtwert: kp.richtwert, netto: kp.netto, kaufArtikel: kp.kaufArtikel });
    } else {
      ohne.push({ artikel: a, manuell: null, angebot: null, kosten: null, richtwert: kp.richtwert, netto: kp.netto, kaufArtikel: kp.kaufArtikel });
    }
  });
  (manuell || []).forEach(m => ohne.push({ artikel: null, manuell: m, angebot: null, kosten: null, richtwert: null, netto: null, kaufArtikel: null }));
  const ladenGruppen = [...ladenMap.entries()]
    .map(([laden, posten]) => ({ laden, posten: sortieren(posten), summe: posten.reduce((s, p) => s + (p.kosten || 0), 0) }))
    .sort((x, y) => x.laden.localeCompare(y.laden, 'de'));
  const ohneSortiert = sortieren(ohne);
  const kaufPostenZahl = ladenGruppen.reduce((s, g) => s + g.posten.length, 0) + ohneSortiert.length;
  return {
    ladenGruppen,
    ohneAngebot: { posten: ohneSortiert, summe: ohneSortiert.reduce((s, p) => s + (p.richtwert || 0), 0) },
    imLager: { posten: sortieren(imLager) },
    gesamtPosten: kaufPostenZahl
  };
}

/* ---------- Auto-Planer: Abwechslung + Angebots-Bevorzugung (wochenessen-v17) ---------- */
/* Von Chanti am 20. Dezember 2026 neu angeordnet – ersetzt das
   Nährstoff-Maximum und die 2-Wochen-Rotation aus mise-v15:
   1. ABWECHSLUNG: Der Planer füllt die Woche Tag für Tag mit
      unterschiedlichen Gerichten – kein Gericht kommt in derselben
      Woche zweimal vor (auch nicht mittags und abends am selben
      Tag). Nur wenn für einen Platz kein unverbrauchtes Gericht
      mehr da ist, wird wiederholt; die Wiederholungen werden
      gezählt und in der Erfolgsmeldung ehrlich benannt.
   2. ANGEBOTS-BEVORZUGUNG: Gerichte, deren Zutaten in den aktuell
      gültigen Angeboten der Woche sind, werden deutlich bevorzugt
      (Angebots-Wertung = größter Score-Anteil, siehe planKandidaten).
      Am geplanten Gericht steht „🏷️ X Angebots-Zutaten“. Reicht
      das Angebot nicht für eine volle Woche, wird ehrlich mit
      anderen Gerichten aufgefüllt – kein Zwang.
   3. BUDGET IST NUR WARNUNG: Warnhinweis statt Sperre (wie seit
      mise-v15); die Kosten sind nur ein kleiner Tiebreak.
   4. Kleine Boni bleiben: MHD-Verwertung, Saison, Favoriten/gute
      Bewertungen und das weiche Kalorien-Ziel. Eisen, Eiweiß und
      Vitamin C spielen seit v17 KEINE Rolle mehr bei der Auswahl.
   5. wochenessen-v18: Die Ernährungs-Vorgabe (Einstellungen) darf
      die Abwechslung nicht mehr kippen – sie gilt nur, wenn alle
      drei Haupt-Pools danach noch mindestens 7 Rezepte hergeben
      (siehe planKandidaten). Vorher konnte z. B. „Low Carb“ den
      Frühstücks-Pool auf 1 Rezept schrumpfen (jeden Tag dasselbe
      Frühstück), während Mittag/Abend abwechslungsreich blieben.
   Mahlzeiten-Logik wie bisher: Frühstück = Frühstücks-Gerichte,
   Mittag = Hauptgericht/Suppe/Salat, Abend = nur Hauptgerichte.
   Snacks kommen nur mit Anlass in den Plan (Angebots-Zutat, bald
   ablaufende Lager-Zutat oder Favorit). Alle Bewertungen rechnen
   pro Portion; die Auswahl ist deterministisch (Wochen-Seed nur
   als Gleichstands-Entscheider). */

/* Weiche Kalorien-Wertung (Runde 3, Verbesserung 30): Ist ein
   Kalorien-Zielbereich eingestellt, bekommen Gerichte, deren
   Kalorien je Mahlzeit nahe an einem Drittel des Tagesziels liegen,
   einen kleinen Bonus (max. 0,3 Rohpunkte). Wirkt seit mise-v15 nur
   noch als kleiner Wertungsanteil. */
function kalorienBonusFuer(x, personen){
  const ziel = kalorienZiel();
  if (!ziel) return 0;
  const nw = naehrwerteRezept(x.r, personen);
  if (!nw) return 0;
  const zielProMahlzeit = ((ziel.min + ziel.max) / 2) / 3;
  if (!(zielProMahlzeit > 0)) return 0;
  const abstand = Math.abs(nw.kcal - zielProMahlzeit) / zielProMahlzeit;
  return Math.max(0, 0.3 - abstand * 0.3);
}
/* Angebots-Daten eines Rezepts (pro Portion, personenunabhängig):
   Richtwert gegen bestes aktives Angebot je Zutat.
   treffer     = Anzahl der Zutaten mit gültigem, günstigerem Angebot
   ersparnisPP = absolute Ersparnis pro Portion in €
   effektivPP  = Verbrauchswert pro Portion MIT Angeboten. */
function rezeptAngebotsDaten(r, personen, tage){
  const kosten = rezeptKosten(r, personen);
  if (kosten == null) return null;
  const aktiveAngebote = angeboteAktiv(tage);
  let richtwert = 0, effektiv = 0, treffer = 0;
  r.zutaten.forEach(zz => {
    if (zz.menge == null) return;
    const posten = { menge: zz.menge / r.portionen, einheit: zz.einheit, name: zz.name };
    const rk = kostenZutat(posten);
    if (rk == null) return;
    richtwert += rk;
    let best = null;
    aktiveAngebote.forEach(a => {
      if (!angebotPasst(zz.name, a)) return;
      const k = angebotKosten(posten, a);
      if (k != null && (best === null || k < best)) best = k;
    });
    if (best != null && best < rk){ treffer++; effektiv += best; }
    else effektiv += rk;
  });
  const ersparnisPP = Math.max(0, richtwert - effektiv);
  return { kosten, kostenPP: kosten / personen, treffer, ersparnisPP,
    angebotWert: treffer + ersparnisPP,
    quote: richtwert > 0 ? Math.max(0, (richtwert - effektiv) / richtwert) : 0,
    effektivPP: Math.max(0, effektiv) };
}
/* Kandidaten-Listen mit allen Wertungen (wochenessen-v17:
   Angebots-Wertung als größter Anteil, kleine Boni daneben,
   Kosten als sanfter Gleichstands-Entscheider). */
function planKandidaten(tage, personen){
  const start = tage && tage.length ? tage[0].datum : new Date();
  const seed = start.getFullYear() + '-' + String(start.getMonth() + 1).padStart(2, '0') +
    '-' + String(start.getDate()).padStart(2, '0');
  function zufall(schluessel){
    const text = seed + '|' + schluessel;
    let h = 2166136261;
    for (let i = 0; i < text.length; i++){ h ^= text.charCodeAt(i); h = Math.imul(h, 16777619); }
    h ^= h >>> 15; h = Math.imul(h, 2246822519);
    h ^= h >>> 13; h = Math.imul(h, 3266489917);
    h ^= h >>> 16;
    return (h >>> 0) / 4294967296;
  }
  const planMonat = start.getMonth() + 1;
  const listen = { frueh: [], mittagAlle: [], abend: [], snack: [] };
  daten.rezepte.forEach(r => {
    if (r.archiviert) return;
    const ad = rezeptAngebotsDaten(r, personen, tage);
    if (!ad) return;
    let mhdTreffer = 0;
    r.zutaten.forEach(zz => {
      if (!(lagerBestand(zz.name) > 0)) return;
      const st = ablaufStatus(zz.name, 5);
      if (st && st.status !== 'ok') mhdTreffer++;
    });
    const x = { r, kosten: ad.kosten, kostenPP: ad.kostenPP, zufall: zufall(r.id),
      treffer: ad.treffer, ersparnisPP: ad.ersparnisPP, angebotWert: ad.angebotWert, quote: ad.quote,
      effektivPP: ad.effektivPP, mhdTreffer, saisonTreffer: saisonTreffer(r, planMonat),
      schlecht: schlechtBewertet(r.id), score: 0 };
    /* Angebots-Wertung ist der größte Score-Anteil (v17): Jede
       Angebots-Zutat zählt voll, dazu die Ersparnis je Portion.
       MHD-Verwertung, Saison, Favoriten und das Kalorien-Ziel sind
       kleine Boni; die Kosten wirken nur als sanfter Gleichstands-
       Entscheider. Eisen/Eiweiß/Vitamin C spielen keine Rolle mehr. */
    x.score = x.angebotWert
      + Math.min(mhdTreffer, 2) * 0.3
      + Math.min(x.saisonTreffer, 2) * 0.1
      + favoritenBonus(r.id)
      + kalorienBonusFuer(x, personen) * 0.1
      - x.effektivPP * 0.02
      - (x.schlecht ? 1 : 0);
    if (r.kategorie === 'Frühstück') listen.frueh.push(x);
    else if (['Hauptgericht', 'Suppe', 'Salat'].includes(r.kategorie)){
      listen.mittagAlle.push(x);
      if (r.kategorie === 'Hauptgericht') listen.abend.push(x);
    }
    else if (r.kategorie === 'Snack') listen.snack.push(x);
  });
  /* Vorgaben aus den Einstellungen – beide sind seit wochenessen-v19
     MEHRFACHAUSWAHLEN und werden nacheinander angewendet:
     1) Geräte: Geplant werden nur Gerichte, deren Gerät ausgewählt
        ist; Gerichte ganz ohne Gerät (Salate, belegte Brote) gehen
        immer. Die Geräte kommen ZUERST, weil sie eine harte Grenze
        sind: Was nicht im Haus ist, kann nicht gekocht werden.
     2) Ernährung: Ein Rezept muss ALLE gewählten Kriterien erfüllen.
     SCHUTZREGEL (aus v18, Chanties Meldung „Frühstück ist jeden Tag
     gleich“): Jeder Filter gilt nur, wenn ALLE drei Haupt-Pools
     danach noch mindestens 7 Rezepte enthalten – genug für eine
     volle Woche ohne Wiederholung. Vorher reichte „nicht leer“: Bei
     z. B. Low Carb schrumpfte der Frühstücks-Pool auf 1 Rezept und
     der Planer musste dasselbe Frühstück 7× einplanen. Reicht ein
     Pool nicht, bleibt die ungefilterte Auswahl und das jeweilige
     Fallback-Flag weist ehrlich darauf hin – die ABWECHSLUNG hat
     Vorrang vor jeder Vorgabe. (Pro-Slot-Fallback wurde verworfen:
     Mittag und Abend teilen sich die Hauptgerichte, ein knapper
     Abend-Pool würde sonst durch den Mittags-Verbrauch trotzdem
     leerlaufen.)
     ZIEL-REIHENFOLGE (v19, Chanti): Erst Abwechslung sichern (kein
     Gericht zweimal in der Woche, solange der Gesamtkatalog es
     hergibt – dafür sorgt waehle() mit der Verbrauchs-Sperre),
     innerhalb dessen die Angebots-Bevorzugung über den Score. */
  const MIN_POOL = 7; // Tage einer Woche: so viele verschiedene Gerichte braucht jeder Slot ohne Wiederholung
  const geraete = aktiveGeraete();
  let geraetFallback = false;
  if (geraete.length < GERAETE.length){
    const passtGeraet = x => { const g = rezeptGeraet(x.r); return g === 'keins' || geraete.includes(g); };
    const gf = listen.frueh.filter(passtGeraet);
    const gm = listen.mittagAlle.filter(passtGeraet);
    const ga = listen.abend.filter(passtGeraet);
    const entferntEtwas = gf.length !== listen.frueh.length || gm.length !== listen.mittagAlle.length || ga.length !== listen.abend.length;
    if (entferntEtwas){
      if (gf.length >= MIN_POOL && gm.length >= MIN_POOL && ga.length >= MIN_POOL){
        listen.frueh = gf; listen.mittagAlle = gm; listen.abend = ga;
        listen.snack = listen.snack.filter(passtGeraet);
      }
      else geraetFallback = true;
    }
  }
  const modi = aktiveErnaehrungen();
  let dietFallback = false;
  if (modi.length){
    const passtDiaet = x => modi.every(m => rezeptDiaetOk(x.r, m));
    const ff = listen.frueh.filter(passtDiaet);
    const fm = listen.mittagAlle.filter(passtDiaet);
    const fa = listen.abend.filter(passtDiaet);
    if (ff.length >= MIN_POOL && fm.length >= MIN_POOL && fa.length >= MIN_POOL){
      listen.frueh = ff; listen.mittagAlle = fm; listen.abend = fa;
      listen.snack = listen.snack.filter(passtDiaet);
    }
    else dietFallback = true;
  }
  return { listen, dietFallback, geraetFallback };
}
/* Füllt die Woche abwechslungsreich: Tag für Tag wird je Slot das
   bestbewertete noch unverbrauchte Gericht genommen (Angebots-
   Gerichte zuerst). Wiederholungen gibt es nur bei erschöpftem
   Pool – sie werden gezählt und ehrlich ausgewiesen. */
function autoPlanGenerieren(tage, budget, personen){
  const { listen, dietFallback, geraetFallback } = planKandidaten(tage, personen);
  if (!listen.frueh.length || !listen.mittagAlle.length || !listen.abend.length)
    return { eintraege: [], kosten: 0, ueberBudget: false, mindestKosten: 0, unvollstaendig: true, dietFallback, geraetFallback };
  const sortiert = liste => liste.slice().sort((a, b) =>
    (b.score - a.score) || (a.effektivPP - b.effektivPP) || (b.zufall - a.zufall) || (a.r.id < b.r.id ? -1 : 1));
  const pools = { fruehstueck: sortiert(listen.frueh), mittag: sortiert(listen.mittagAlle),
    abend: sortiert(listen.abend), snack: sortiert(listen.snack) };
  const perId = {};
  Object.values(pools).forEach(pool => pool.forEach(x => { perId[x.r.id] = x; }));
  const genutzt = new Set();
  let wiederholungen = 0;
  function waehle(slotKey, tagIds){
    const pool = pools[slotKey];
    if (!pool.length) return null;
    let kand = pool.find(x => !genutzt.has(x.r.id) && !tagIds.has(x.r.id));
    if (!kand){ kand = pool.find(x => !tagIds.has(x.r.id)); if (kand) wiederholungen++; }
    if (!kand){ kand = pool[0]; wiederholungen++; }
    genutzt.add(kand.r.id); tagIds.add(kand.r.id);
    return kand;
  }
  const eintraege = [];
  (tage || []).forEach(tag => {
    const tagIds = new Set();
    ['fruehstueck', 'mittag', 'abend'].forEach(slotKey => {
      const kand = waehle(slotKey, tagIds);
      if (kand) eintraege.push({ datum: tag.datum, slotId: slotKey, rezeptId: kand.r.id, portionen: personen });
    });
    /* Snack nur mit Anlass: Angebots-Zutat, MHD-Verwertung oder Favorit. */
    const snackKand = pools.snack.find(x => !genutzt.has(x.r.id) && !tagIds.has(x.r.id) &&
      (x.treffer > 0 || x.mhdTreffer > 0 || favoritenBonus(x.r.id) > 0));
    if (snackKand){
      genutzt.add(snackKand.r.id);
      eintraege.push({ datum: tag.datum, slotId: 'snack', rezeptId: snackKand.r.id, portionen: personen });
    }
  });
  let kosten = 0;
  eintraege.forEach(e => { const x = perId[e.rezeptId]; if (x) kosten += x.effektivPP * personen; });
  kosten = Math.round(kosten * 100) / 100;
  /* Rechnerisch günstigste ABWECHSLUNGSREICHE Woche (nur ehrliche
     Info-Größe): je Slot die 7 günstigsten verschiedenen Gerichte. */
  const minSlot = liste => {
    const s = liste.slice().sort((a, b) => (a.effektivPP - b.effektivPP) || (b.zufall - a.zufall));
    let summe = 0;
    for (let i = 0; i < 7; i++) summe += (s[i] || s[0]).effektivPP;
    return summe;
  };
  const mindestKosten = Math.round((minSlot(listen.frueh) + minSlot(listen.mittagAlle) + minSlot(listen.abend)) * personen * 100) / 100;
  const statistik = { angebot: 0, angebotsZutaten: 0, mhd: 0, saison: 0, favoriten: 0 };
  eintraege.forEach(e => {
    const x = perId[e.rezeptId]; if (!x) return;
    if (x.treffer > 0){ statistik.angebot++; statistik.angebotsZutaten += x.treffer; }
    if (x.mhdTreffer > 0) statistik.mhd++;
    if (x.saisonTreffer > 0) statistik.saison++;
    if (favoritenBonus(x.r.id) > 0) statistik.favoriten++;
  });
  const kalorienProTagWert = planKalorienProTag(eintraege);
  const zielAktiv = kalorienZiel();
  return {
    eintraege, kosten,
    ueberBudget: typeof budget === 'number' && kosten > budget + 1e-9,
    mindestKosten, unvollstaendig: false, dietFallback, geraetFallback,
    statistik,
    gerichteVerschieden: new Set(eintraege.map(e => e.rezeptId)).size,
    wiederholungen,
    kalorienProTag: kalorienProTagWert,
    kalorienImZiel: (zielAktiv && kalorienProTagWert != null)
      ? (kalorienProTagWert >= zielAktiv.min && kalorienProTagWert <= zielAktiv.max) : null
  };
}
/* Zutaten-Bedarf aus den gespeicherten Rotations-Menüs – NUR noch
   für die einmalige v17-Migration in normalisieren() gebraucht
   (rotations-abgeleitete Mindestbestände erkennen und zurücksetzen).
   Die Rotation selbst ist seit wochenessen-v17 abgeschafft. */
function rotationsBedarfAusMenues(rot, rezepteListe){
  const personen = (rot && rot.personen) || 1;
  const bedarf = {};
  const finde = id => (rezepteListe || []).find(r => r.id === id);
  ['a', 'b'].forEach(k => {
    const ids = ((rot && rot.menues) || {})[k] || {};
    ['fruehstueck', 'mittag', 'abend', 'snack'].forEach(slot => {
      const r = finde(ids[slot]); if (!r) return;
      const faktor = (7 * personen) / (r.portionen || 1);
      (r.zutaten || []).forEach(zz => {
        if (zz.menge == null) return;
        const b = basisMenge(zz.name, zz.menge * faktor, zz.einheit);
        if (!b) return;
        const key = (zz.name || '').toLowerCase();
        if (!bedarf[key]) bedarf[key] = { name: zz.name, menge: 0, familie: b.familie };
        if (bedarf[key].familie === b.familie)
          bedarf[key].menge = Math.round((bedarf[key].menge + b.menge) * 1000) / 1000;
      });
    });
  });
  return bedarf;
}
/* Zutaten-Bedarf des aktuell angezeigten Wochenplans (Basis-
   Einheiten je Zutat) – Grundlage der Vorratskauf-Vorschläge
   seit v17 (die frühere Rotations-Basis ist entfallen). */
function wochenplanBedarf(){
  const bedarf = {};
  sammleEinkauf().forEach(a => {
    if (a.menge == null) return;
    const b = basisMenge(a.name, a.menge, a.einheit);
    if (!b) return;
    const key = (a.name || '').toLowerCase();
    if (!bedarf[key]) bedarf[key] = { name: a.name, menge: 0, familie: b.familie };
    if (bedarf[key].familie === b.familie)
      bedarf[key].menge = Math.round((bedarf[key].menge + b.menge) * 1000) / 1000;
  });
  return bedarf;
}
/* Vorratskauf-Vorschläge (Basis seit v17: der aktuelle Wochenplan):
   Ist eine Zutat des Wochenplans aktuell im Angebot (echte
   Preiswirkung: Angebot günstiger als Richtwert), wird vorgeschlagen,
   wie viel man auf Vorrat kaufen kann: Wochenbedarf × Wochen bis
   zur sinnvollen Lagergrenze – begrenzt durch die Haltbarkeit der
   Zutat (Trockenwaren/TK/UHT lang, Frischware kurz), höchstens
   26 Wochen. Formel und Grenze stehen in der Anzeige; es ist ein
   Vorschlag, keine Kaufgarantie. */
function vorratskaufVorschlaege(tage){
  const bedarf = wochenplanBedarf();
  const t = (tage && tage.length) ? tage : angezeigteTage();
  const liste = [];
  Object.values(bedarf).forEach(bd => {
    const wochenBedarf = bd.menge;
    if (!(wochenBedarf > 0)) return;
    const pk = packungFuer(bd.name);
    if (!pk || !(pk.m > 0)) return;
    const posten = { name: bd.name, menge: pk.m, einheit: basisFamilie(bd.name) || bd.familie };
    const rw = kostenZutat(posten);
    const best = bestesAngebot(posten, t);
    if (!best || rw == null || !(best.kosten < rw - 1e-9)) return;
    const haltTage = haltbarkeitTage(bd.name);
    let wochen = Math.floor(haltTage / 7);
    wochen = Math.max(1, Math.min(wochen, 26));
    const packungen = Math.max(1, Math.ceil((wochenBedarf * wochen) / pk.m - 1e-9));
    liste.push({ name: bd.name, laden: best.angebot.laden, produkt: best.angebot.produkt,
      preis: best.angebot.preis, angebotMenge: best.angebot.menge, angebotEinheit: best.angebot.einheit || '',
      gueltigBis: best.angebot.gueltigBis, wochen, haltbarkeitTage: haltTage,
      bedarfProWoche: wochenBedarf, familie: bd.familie, packungen,
      packungM: pk.m, packungB: pk.b });
  });
  return liste.sort((a, b) => a.name.localeCompare(b.name, 'de'));
}
/* Info-Box im Planer (v17): erklärt das Planungs-Prinzip und zählt
   ehrlich, wie viele Gerichte der angezeigten Woche Angebots-
   Zutaten enthalten. */
function zeigePlanerInfo(){
  const box = document.getElementById('planer-info');
  if (!box) return;
  const tage = angezeigteTage();
  let plaetze = 0, mitAngebot = 0, angebotsZutaten = 0;
  const ids = new Set();
  tage.forEach(tag => {
    aktiveSlots().forEach(slot => {
      const e = planEintrag(tag.datum, slot.id);
      if (!e) return;
      const r = rezept(e.rezeptId);
      if (!r) return;
      plaetze++; ids.add(e.rezeptId);
      const ad = rezeptAngebotsDaten(r, e.portionen, tage);
      if (ad && ad.treffer > 0){ mitAngebot++; angebotsZutaten += ad.treffer; }
    });
  });
  const ernAktiv = aktiveErnaehrungen();
  const gerAktiv = aktiveGeraete();
  box.innerHTML = '<h4>🧭 So plant die App</h4>' +
    '<p class="budget-hinweis">Der Auto-Planer stellt die Woche zuerst <strong>abwechslungsreich</strong> zusammen – jeden Tag andere Gerichte – und <strong>bevorzugt innerhalb dessen Gerichte mit Zutaten aus den aktuellen Angeboten der Woche</strong> (am Gericht mit 🏷️ gekennzeichnet). Reicht das Angebot nicht für genug Abwechslung, wird selbstverständlich mit anderen Gerichten aufgefüllt. Das Budget ist nur ein Warnhinweis, keine Sperre.</p>' +
    '<p class="budget-hinweis">Deine Vorgaben: Ernährung: <strong>' + (ernAktiv.length ? ernAktiv.map(m => ERNAEHRUNG_LABELS[m]).join(' + ') : 'keine') + '</strong> · Geräte: <strong>' + gerAktiv.map(geraetName).join(', ') + '</strong> (Gerichte ohne Gerät gehen immer). Reichen die passenden Rezepte für eine volle Woche nicht, weist der Planer ehrlich darauf hin und plant ausnahmsweise breiter – Abwechslung geht vor.</p>' +
    (plaetze
      ? '<div class="budget-zeile"><span>Geplante Gerichte diese Woche</span><strong>' + ids.size + ' verschiedene auf ' + plaetze + ' Plätzen</strong></div>' +
        '<div class="budget-zeile"><span>davon mit Angebots-Zutaten</span><strong>' + mitAngebot + ' Gerichte · ' + angebotsZutaten + ' Angebots-Zutaten</strong></div>'
      : '<p class="budget-hinweis">Für diese Woche ist noch nichts geplant.</p>');
}
/* Vorratskauf-Box in der Einkaufsliste (siehe vorratskaufVorschlaege). */
function zeigeVorratskauf(){
  const box = document.getElementById('vorratskauf-box');
  if (!box) return;
  const vorschlaege = vorratskaufVorschlaege(angezeigteTage());
  if (!vorschlaege.length){
    box.innerHTML = '<p class="angebote-summary">🛒 Vorratskauf: Aktuell ist keine Zutat deines Wochenplans günstiger im Angebot – kein Vorratskauf-Vorschlag.</p>';
    return;
  }
  const fmt = (m, fam) => { const z = anzeigeMenge(m, fam); return zahl(z.menge) + (z.einheit ? ' ' + z.einheit : ''); };
  box.innerHTML = '<div class="vorratskauf-box"><h4>🛒 Vorratskauf-Vorschläge (Zutaten deines Wochenplans im Angebot)</h4>' +
    vorschlaege.map(v => '<p class="vorratskauf-zeile"><strong>' + esc(v.name) + '</strong> bei ' + esc(v.laden) +
      ' im Angebot (' + esc(v.produkt) + ', ' + euro(v.preis) + (v.angebotMenge ? ' je ' + zahl(v.angebotMenge) + ' ' + esc(v.angebotEinheit) : '') + '). ' +
      'Bedarf ca. ' + fmt(v.bedarfProWoche, v.familie) + ' pro Woche (laut Wochenplan) · hält ca. ' + v.haltbarkeitTage + ' Tage → Vorrat für ' + v.wochen +
      (v.wochen === 1 ? ' Woche' : ' Wochen') + ' sinnvoll: <strong>' + v.packungen + '× ' + esc(v.packungB) + ' à ' + fmt(v.packungM, v.familie) + '</strong>. ' +
      '<span class="angebote-stand">Vorschlag auf Basis von Bedarf und Haltbarkeit – keine Kaufgarantie. Preise sind Angebots-/Richtwerte.</span></p>').join('') +
    '</div>';
}

/* ---------- Zustand ---------- */
/* Der Plan wird pro Kalenderwoche gespeichert: daten.wochen['2026-W52'] =
   { plan:{}, erledigt:{}, manuell:[] }. So bleiben alte Wochen einsehbar und
   Häkchen der Einkaufsliste hängen an der konkreten Woche statt für immer. */
let daten = laden();
let wochenVersatz = 0; // 0 = aktuelle Woche, -1 = letzte, +1 = nächste …
function laden(){
  try {
    const roh = localStorage.getItem(SPEICHER_KEY);
    if (roh){
      const d = JSON.parse(roh);
      if (d && Array.isArray(d.rezepte)) return normalisieren(d);
    }
  } catch(e){ /* defekte Daten ignorieren */ }
  return normalisieren({ rezepte: JSON.parse(JSON.stringify(BEISPIEL_REZEPTE)), wochen:{}, seedVersion: SEED_VERSION, entferntePresets: [], einstellungen:{ wochenstart:'montag' } });
}
function leereWoche(){ return { plan:{}, erledigt:{}, manuell:[] }; }
function normalisieren(d){
  d.rezepte = Array.isArray(d.rezepte) ? d.rezepte : [];
  /* Migration: altes Format (ein flacher Plan ohne Wochenbezug) in die
     aktuelle Woche übernehmen – Plan, Häkchen und manuelle Einträge bleiben. */
  if (!d.wochen || typeof d.wochen !== 'object' || Array.isArray(d.wochen)){
    d.wochen = {};
    d.wochen[isoKey(new Date())] = { plan: d.plan || {}, erledigt: d.erledigt || {}, manuell: d.manuell || [] };
  }
  Object.values(d.wochen).forEach(w => {
    if (!w || typeof w !== 'object'){ return; }
    w.plan = w.plan || {}; w.erledigt = w.erledigt || {}; w.manuell = Array.isArray(w.manuell) ? w.manuell : [];
  });
  delete d.plan; delete d.erledigt; delete d.manuell;
  if (!d.rezeptMeta || typeof d.rezeptMeta !== 'object' || Array.isArray(d.rezeptMeta)) d.rezeptMeta = {};
  if (!Array.isArray(d.vorlagen)) d.vorlagen = [];
  if (!d.einstellungen || typeof d.einstellungen !== 'object') d.einstellungen = { wochenstart:'montag' };
  if (d.einstellungen.wochenstart !== 'sonntag') d.einstellungen.wochenstart = 'montag';
  /* wochenessen-v19: Die Ernährung ist eine MEHRFACHAUSWAHL
     (daten.einstellungen.ernaehrungen, Array von Modi). Die alte
     Einzel-Auswahl (String in .ernaehrung) wird als eine Auswahl
     übernommen; ohne alte Auswahl startet die Liste leer (= alles). */
  if (!Array.isArray(d.einstellungen.ernaehrungen)){
    const altErn = d.einstellungen.ernaehrung;
    d.einstellungen.ernaehrungen = ERNAEHRUNG_MODI.includes(altErn) ? [altErn] : [];
  }
  d.einstellungen.ernaehrungen = ERNAEHRUNG_MODI.filter(m => d.einstellungen.ernaehrungen.includes(m));
  delete d.einstellungen.ernaehrung;
  /* wochenessen-v19: Geräte-Mehrfachauswahl absichern. Fehlt sie
     (Alt-Daten), gilt Chanties Standard: Herd, Backofen, Airfryer. */
  if (!Array.isArray(d.einstellungen.geraete)) d.einstellungen.geraete = GERAET_STANDARD.slice();
  d.einstellungen.geraete = GERAETE.map(g => g.id).filter(id => d.einstellungen.geraete.includes(id));
  /* Runde 3: eigene Slots (Punkt 24), Gang-Reihenfolge (Punkt 24),
     Design (Punkt 25) und Kalorien-Ziel (Punkt 30) absichern. */
  if (Array.isArray(d.einstellungen.slots)){
    d.einstellungen.slots = d.einstellungen.slots
      .filter(s => s && typeof s.id === 'string' && typeof s.name === 'string' && s.name.trim())
      .map(s => ({ id: s.id, name: s.name.trim(), uhrzeit: typeof s.uhrzeit === 'string' ? s.uhrzeit : '' }));
    if (!d.einstellungen.slots.length) d.einstellungen.slots = null;
  } else d.einstellungen.slots = null;
  if (Array.isArray(d.einstellungen.gangReihenfolge)){
    d.einstellungen.gangReihenfolge = d.einstellungen.gangReihenfolge.filter(g => GAENGE.includes(g));
    if (!d.einstellungen.gangReihenfolge.length) d.einstellungen.gangReihenfolge = null;
  } else d.einstellungen.gangReihenfolge = null;
  if (!['hell', 'dunkel', 'system'].includes(d.einstellungen.design)) d.einstellungen.design = 'system';
  const kz = d.einstellungen.kalorienZiel;
  d.einstellungen.kalorienZiel = (kz && typeof kz === 'object')
    ? { min: Math.max(0, Math.round(Number(kz.min) || 0)), max: Math.max(0, Math.round(Number(kz.max) || 0)) }
    : { min: 0, max: 0 };
  /* Auto-Planer: Budget pro Woche (Standard 100 €) und Personen (Standard 1, 1–8).
     Die App ist nur für Chanti (1 Person): Die Personen-Einstellung wird
     einmalig auf 1 gesetzt (ausdrücklicher Wunsch, mise-v14); danach
     bleibt eine bewusst geänderte Auswahl als Option bestehen. */
  if (typeof d.einstellungen.budget !== 'number' || !(d.einstellungen.budget > 0)) d.einstellungen.budget = 100;
  d.einstellungen.personen = Math.min(8, Math.max(1, Math.round(Number(d.einstellungen.personen) || 1)));
  if (!d.einstellungen.personenStandard1){
    d.einstellungen.personen = 1;
    d.einstellungen.personenStandard1 = true;
  }
  /* mise-v15: Haferflocken-Presets deaktivieren (bei jedem Laden,
     idempotent) und angepasste Presets einmalig ersetzen. Bestehende
     Wochenpläne und Lager-Bestände werden dabei NICHT angefasst. */
  if (!Array.isArray(d.entferntePresets)){
    const vorhandeneIds = new Set(d.rezepte.map(r => r.id));
    d.entferntePresets = ALT_PRESET_IDS.filter(id => !vorhandeneIds.has(id));
  }
  DEAKTIVIERTE_PRESETS.forEach(id => {
    if (!d.entferntePresets.includes(id)) d.entferntePresets.push(id);
  });
  d.rezepte = d.rezepte.filter(r => !DEAKTIVIERTE_PRESETS.includes(r.id));
  MIGRATION_V15_IDS.forEach(id => {
    const idx = d.rezepte.findIndex(r => r.id === id);
    if (idx < 0) return;
    const alt = d.rezepte[idx];
    const hatAlt = (alt.zutaten || []).some(zz => ['haferflocken', 'knuspermüsli'].includes((zz.name || '').toLowerCase()));
    if (!hatAlt) return;
    const neu = BEISPIEL_REZEPTE.find(p => p.id === id);
    if (neu) d.rezepte[idx] = JSON.parse(JSON.stringify(neu));
  });
  /* wochenessen-v17: Die 2-Wochen-Rotation ist abgeschafft. Eine noch
     gespeicherte Rotation wird entfernt; die von ihr abgeleiteten
     Mindestbestände (exakt der packungsgerundete 2-Wochen-Bedarf)
     werden zurückgesetzt. Selbst gesetzte Mindestbestände mit
     anderem Wert bleiben stehen, Bestände, Wochenpläne und eigene
     Rezepte werden nicht angefasst. */
  if (d.rotation && d.rotation.menues){
    const bedarf17 = rotationsBedarfAusMenues(d.rotation, d.rezepte);
    Object.values(bedarf17).forEach(bd => {
      const pk = packungFuer(bd.name);
      const ziel = (pk && pk.m > 0)
        ? Math.round(Math.ceil(bd.menge / pk.m - 1e-9) * pk.m * 1000) / 1000
        : Math.round(bd.menge * 100) / 100;
      if (Math.abs(mindestFuer(bd.name) - ziel) < 1e-9) mindestSetzen(bd.name, 0);
    });
  }
  delete d.rotation;
  /* wochenessen-v19: Nudel-Zusammenführung in ALLEN gespeicherten
     Rezepten (mitgelieferte wie eigene): italienische Pasta-Formen
     werden zu „Nudeln“, Asia-Nudeln zu „Chinanudeln“. Entstehen
     dadurch zwei Einträge derselben Zutat mit gleicher Einheit,
     werden ihre Mengen addiert – es geht nichts verloren. Außerdem
     bekommt jedes Rezept ohne gültiges Gerät das Gerät eingetragen:
     bei mitgelieferten Rezepten der Wert des aktuellen Presets,
     sonst der aus den Zubereitungs-Schritten abgeleitete Wert. */
  const presetGeraet = {};
  BEISPIEL_REZEPTE.forEach(p => { presetGeraet[p.id] = p.geraet; });
  d.rezepte.forEach(r => {
    const gesehen = {};
    const neueZutaten = [];
    (r.zutaten || []).forEach(zz => {
      const ziel = sammelZutat(zz.name);
      const eintrag = ziel
        ? Object.assign({}, zz, { name: ziel === 'nudeln' ? 'Nudeln' : 'Chinanudeln' })
        : zz;
      const schluessel = (eintrag.name || '').toLowerCase() + '|' + (eintrag.einheit || '');
      const vorhanden = gesehen[schluessel];
      if (vorhanden && typeof vorhanden.menge === 'number' && typeof eintrag.menge === 'number'){
        vorhanden.menge = Math.round((vorhanden.menge + eintrag.menge) * 1000) / 1000;
      } else {
        if (!vorhanden) gesehen[schluessel] = eintrag;
        neueZutaten.push(eintrag);
      }
    });
    r.zutaten = neueZutaten;
    if (!istGeraet(r.geraet)) r.geraet = presetGeraet[r.id] || geraetAusSchritten(r.schritte);
  });
  if (d.seedVersion !== SEED_VERSION){
    const vorhanden = new Set(d.rezepte.map(r => r.id));
    if (!Array.isArray(d.entferntePresets)){
      /* Altbestand (Seed v1): Alt-Presets, die fehlen, hatte der Nutzer gelöscht –
         sie werden als entfernt vermerkt und nicht wieder nachgefüllt. */
      d.entferntePresets = ALT_PRESET_IDS.filter(id => !vorhanden.has(id));
    }
    BEISPIEL_REZEPTE.forEach(p => {
      if (!vorhanden.has(p.id) && !d.entferntePresets.includes(p.id)){
        d.rezepte.push(JSON.parse(JSON.stringify(p)));
      }
    });
    d.seedVersion = SEED_VERSION;
  }
  if (!Array.isArray(d.entferntePresets)) d.entferntePresets = [];
  return d;
}
function speichern(){
  try { localStorage.setItem(SPEICHER_KEY, JSON.stringify(daten)); return true; }
  catch (e) { return false; }
}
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
/* ---------- Wochen-Logik (ISO-Kalenderwochen, Montag = Wochenanfang) ---------- */
function tagesIndex(datum){ return (datum.getDay() + 6) % 7; } // Montag = 0 … Sonntag = 6
function montagVon(datum){
  const d = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  d.setDate(d.getDate() - tagesIndex(d));
  return d;
}
/* ISO-8601-Wochenschlüssel, z. B. '2026-W52' (Jahr + Kalenderwoche) */
function isoKey(datum){
  const donnerstag = montagVon(datum); donnerstag.setDate(donnerstag.getDate() + 3);
  const jahr = donnerstag.getFullYear();
  const jan4 = new Date(jahr, 0, 4);
  const ersterDonnerstag = montagVon(jan4); ersterDonnerstag.setDate(ersterDonnerstag.getDate() + 3);
  const kw = 1 + Math.round((donnerstag - ersterDonnerstag) / 604800000);
  return jahr + '-W' + String(kw).padStart(2, '0');
}
function wochenstart(){ return daten.einstellungen && daten.einstellungen.wochenstart === 'sonntag' ? 'sonntag' : 'montag'; }
function angezeigterMontag(){
  const m = montagVon(new Date());
  m.setDate(m.getDate() + wochenVersatz * 7);
  return m;
}
function wochenObjekt(key){
  if (!daten.wochen[key]) daten.wochen[key] = leereWoche();
  const w = daten.wochen[key];
  w.plan = w.plan || {}; w.erledigt = w.erledigt || {}; w.manuell = Array.isArray(w.manuell) ? w.manuell : [];
  return w;
}
/* Die angezeigte Woche (für Häkchen und manuelle Einträge maßgeblich) */
/* Maßgeblich ist die ANGEZEIGTE Woche: Ihr erster Tag (je nach
   Wochenstart-Einstellung Montag oder Sonntag) bestimmt den Schlüssel.
   So landen Häkchen und manuelle Einträge immer in der Woche, die der
   Nutzer gerade sieht – auch nach einem Wechsel Montag/Sonntag
   (Runde 3, Fehler 13). Bei Montagsstart ist das wie bisher die
   ISO-Woche des Montags. */
function aktiveWochenId(){ return isoKey(angezeigteTage()[0].datum); }
function aktiveWoche(){ return wochenObjekt(aktiveWochenId()); }
/* Die 7 Tage der angezeigten Woche – Reihenfolge je nach Wochenstart-Einstellung.
   Bei Sonntagsstart beginnt die Anzeige am Sonntag vor dem Montag. */
function angezeigteTage(){
  const start = angezeigterMontag();
  if (wochenstart() === 'sonntag') start.setDate(start.getDate() - 1);
  const heute = new Date(); heute.setHours(0,0,0,0);
  const tage = [];
  for (let i = 0; i < 7; i++){
    const d = new Date(start); d.setDate(start.getDate() + i);
    tage.push({ name: TAGE[tagesIndex(d)], datum: d, istHeute: d.getTime() === heute.getTime() });
  }
  return tage;
}
function planKey(tagIdx, slotId){ return tagIdx + '-' + slotId; }
/* Plan-Zugriff über das konkrete Datum – funktioniert auch, wenn die angezeigte
   Woche (Sonntagsstart) zwei gespeicherte ISO-Wochen berührt. */
function planEintrag(datum, slotId){
  const w = daten.wochen[isoKey(datum)];
  if (!w || !w.plan) return undefined;
  return w.plan[planKey(tagesIndex(datum), slotId)];
}
function setzePlanEintrag(datum, slotId, eintrag){
  const w = wochenObjekt(isoKey(datum));
  const key = planKey(tagesIndex(datum), slotId);
  if (eintrag) w.plan[key] = eintrag; else delete w.plan[key];
  return w.plan[key];
}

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
  if (view === 'lager'){ kopfUntertitel.textContent = 'Dein Vorrat zu Hause'; kopfAktion.hidden = true; zeigeLager(); }
  if (view === 'einstellungen'){ kopfUntertitel.textContent = 'Einstellungen & deine Daten'; kopfAktion.hidden = true; zeigeEinstellungen(); }
  window.scrollTo({ top: 0 });
}
kopfAktion.addEventListener('click', () => {
  if (aktiveView === 'planer'){
    const tage = angezeigteTage();
    const hatEintraege = tage.some(t => aktiveSlots().some(s => planEintrag(t.datum, s.id)));
    if (hatEintraege && confirm('Den Plan dieser Woche leeren? Auch die Häkchen der Einkaufsliste werden zurückgesetzt.')){
      tage.forEach(t => aktiveSlots().forEach(s => setzePlanEintrag(t.datum, s.id, null)));
      const w = aktiveWoche();
      w.erledigt = {}; w.manuell.forEach(m => m.erledigt = false);
      speichern(); zeigePlaner(); zeigeListe(); zeigeBadge();
    }
  } else if (aktiveView === 'liste'){
    const w = aktiveWoche();
    w.erledigt = {}; w.manuell.forEach(m => m.erledigt = false); speichern(); zeigeListe(); zeigeBadge();
  }
});

/* ---------- Planer ---------- */
const planRaster = document.getElementById('plan-raster');
function datumText(d){ return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
/* datumVonText ist im Kopfteil definiert (wird auch vom Angebots-Abgleich genutzt) */
/* Budget-Übersicht in der Auto-Planer-Box: zeigt immer den Stand der
   aktuell angezeigten Woche und wird bei jeder Plan-Änderung über
   zeigePlaner() neu gerendert. */
function zeigeBudgetUebersicht(){
  const box = document.getElementById('budget-uebersicht');
  if (!box) return;
  const b = budgetUebersicht();
  if (!b.artikel){
    box.innerHTML = '<p class="budget-leer">Noch nichts geplant – sobald Gerichte in dieser Woche stehen, siehst du hier Verbrauchswert und Kassenpreis.</p>';
    return;
  }
  const restZeile = b.ueberschritten
    ? '<div class="budget-zeile rest ueberschritten"><span>Rest vom Budget (gegen Verbrauchswert)</span><strong>' + euro(b.rest) + ' – Budget überschritten!</strong></div>'
    : '<div class="budget-zeile rest"><span>Rest vom Budget (gegen Verbrauchswert)</span><strong>' + euro(b.rest) + '</strong></div>';
  const kalZeile = b.kalorien
    ? '<div class="budget-zeile"><span>Kalorien der geplanten Gerichte</span><strong>ca. ' + b.kalorien.toLocaleString('de-DE') + ' kcal diese Woche (≈ ' + b.kalorienProTag.toLocaleString('de-DE') + ' kcal/Tag)</strong></div>' +
      (b.kalorienZiel ? '<div class="budget-zeile"><span>Kalorien-Ziel: ' + b.kalorienZiel.min.toLocaleString('de-DE') + '–' + b.kalorienZiel.max.toLocaleString('de-DE') + ' kcal/Tag</span><strong>' + (b.kalorienImZiel ? '✓ im Zielbereich' : 'außerhalb des Zielbereichs') + '</strong></div>' : '')
    : '';
  box.innerHTML =
    '<h4>💰 Budget-Übersicht dieser Woche</h4>' +
    '<div class="budget-zeile"><span>Budget</span><strong>' + euro(b.budget) + '</strong></div>' +
    '<div class="budget-zeile"><span>Verbrauchswert der Woche (mit Angeboten)</span><strong>ca. ' + euro(b.gesamt) + '</strong></div>' +
    '<div class="budget-zeile"><span>Ersparnis durch Angebote (auf den Verbrauch)</span><strong>ca. ' + euro(b.ersparnis) + '</strong></div>' +
    '<div class="budget-zeile"><span>Kassenpreis inkl. Packungen (abzgl. Lagerbestand)</span><strong>ca. ' + euro(b.kassenpreis) + '</strong></div>' +
    kalZeile +
    restZeile +
    '<p class="budget-hinweis">Zwei Beträge, zwei Bedeutungen: Der <strong>Verbrauchswert</strong> ist das, was die geplanten Gerichte an Zutaten verbrauchen – dagegen wird dein Budget geprüft. Der <strong>Kassenpreis</strong> ist das, was du an der Kasse zahlst: Es werden ganze Packungen gekauft und dein Lagerbestand abgezogen. Er ist meist höher als der Verbrauchswert, weil Reste als Vorrat für die nächsten Wochen bleiben – die erste Woche ist dadurch teurer (Vorratsaufbau). Richtwerte/Schätzung – keine echten Ladenpreise.' +
    (b.unbekannt ? ' ' + b.unbekannt + ' Posten ohne Richtwert sind nicht eingerechnet.' : '') + '</p>';
}
function zeigePlaner(){
  const tage = angezeigteTage();
  const kw = aktiveWochenId().split('-W')[1];
  const erster = tage[0].datum, letzter = tage[6].datum;
  const zeitraum = erster.toLocaleDateString('de-DE', { day:'numeric', month:'short' }) + ' – ' +
    letzter.toLocaleDateString('de-DE', { day:'numeric', month:'short', year:'numeric' });
  document.getElementById('wochen-titel').textContent =
    wochenVersatz === 0 ? 'Diese Woche' : wochenVersatz === -1 ? 'Letzte Woche' : wochenVersatz === 1 ? 'Nächste Woche' : 'Kalenderwoche ' + Number(kw);
  document.getElementById('wochen-zeitraum').textContent = 'KW ' + Number(kw) + ' · ' + zeitraum;
  document.getElementById('woche-heute').hidden = wochenVersatz === 0;
  /* Geschätzte Wochenkosten (Richtwerte, Angebotspreise eingerechnet) */
  const wkEl = document.getElementById('wochen-kosten');
  if (wkEl){
    const wk = wochenKosten();
    const wv = wochenVerbrauch();
    if (!wk.artikel){ wkEl.textContent = ''; }
    else {
      let text = 'Verbrauchswert dieser Woche: ca. ' + euro(wv.effektiv) + ' (mit Angeboten) · Kassenpreis inkl. Packungen: ca. ' + euro(wk.effektiv);
      text += ' – Richtwerte/Schätzung';
      if (wk.unbekannt) text += ' · ' + wk.unbekannt + ' Posten ohne Richtwert';
      wkEl.textContent = text;
    }
  }
  zeigeBudgetUebersicht();
  zeigePlanerInfo();
  zeigeVorlagen();
  /* Auto-Planer-Felder mit den gespeicherten Werten synchronisieren */
  const bFeld = document.getElementById('ap-budget'), pFeld = document.getElementById('ap-personen');
  if (bFeld && document.activeElement !== bFeld) bFeld.value = daten.einstellungen.budget;
  if (pFeld && document.activeElement !== pFeld) pFeld.value = daten.einstellungen.personen;
  const kMinF = document.getElementById('ap-kal-min'), kMaxF = document.getElementById('ap-kal-max');
  const kzWerte = daten.einstellungen.kalorienZiel || { min: 0, max: 0 };
  if (kMinF && document.activeElement !== kMinF) kMinF.value = kzWerte.min || 0;
  if (kMaxF && document.activeElement !== kMaxF) kMaxF.value = kzWerte.max || 0;
  planRaster.innerHTML = tage.map(tag => {
    const slots = aktiveSlots().map(slot => {
      const eintrag = planEintrag(tag.datum, slot.id);
      const r = eintrag ? rezept(eintrag.rezeptId) : null;
      if (r){
        const adSlot = rezeptAngebotsDaten(r, eintrag.portionen, tage);
        const angebotHinweis = adSlot && adSlot.treffer > 0 ? ` · 🏷️ ${adSlot.treffer} Angebots-Zutat${adSlot.treffer === 1 ? '' : 'en'}` : '';
        return `<button type="button" class="slot slot-geplant" data-datum="${datumText(tag.datum)}" data-slot="${slot.id}" title="Antippen: Rezept mit Zutaten und Zubereitung ansehen">
          <span class="slot-name">${slot.name}${slot.uhrzeit ? ' · ' + slot.uhrzeit : ''}</span>
          <span class="slot-gericht">${esc(r.icon || '🍽️')} ${esc(r.name)}</span>
          <span class="slot-meta">${eintrag.portionen} Port. · ${r.zeit} Min.${angebotHinweis} · <span class="slot-hinweis">Zubereitung ›</span></span>
        </button>`;
      }
      return `<button type="button" class="slot" data-datum="${datumText(tag.datum)}" data-slot="${slot.id}">
        <span class="slot-name">${slot.name}${slot.uhrzeit ? ' · ' + slot.uhrzeit : ''}</span>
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
    s.addEventListener('click', () => {
      const eintrag = planEintrag(datumVonText(s.dataset.datum), s.dataset.slot);
      /* Belegter Slot: Detail mit Zutaten + Zubereitung öffnen (Ändern/
         Entfernen geht von dort über „Im Planer ändern oder entfernen“).
         Leerer Slot: wie bisher die Gericht-Auswahl (Picker). */
      if (eintrag && rezept(eintrag.rezeptId)) oeffneDetailAusPlaner(s.dataset.datum, s.dataset.slot, eintrag);
      else oeffnePicker(datumVonText(s.dataset.datum), s.dataset.slot);
    });
  });
}
document.getElementById('woche-zurueck').addEventListener('click', () => { wochenVersatz--; zeigePlaner(); zeigeListe(); zeigeBadge(); });
document.getElementById('woche-vor').addEventListener('click', () => { wochenVersatz++; zeigePlaner(); zeigeListe(); zeigeBadge(); });
document.getElementById('woche-heute').addEventListener('click', () => { wochenVersatz = 0; zeigePlaner(); zeigeListe(); zeigeBadge(); });

/* ---------- Auto-Planer: Steuerung ---------- */
const apBudgetFeld = document.getElementById('ap-budget');
const apPersonenFeld = document.getElementById('ap-personen');
function apWerteSpeichern(){
  const b = parseFloat(String(apBudgetFeld.value).replace(',', '.'));
  if (!isNaN(b) && b > 0) daten.einstellungen.budget = Math.round(b * 100) / 100;
  const p = parseInt(apPersonenFeld.value, 10);
  if (!isNaN(p)) daten.einstellungen.personen = Math.min(8, Math.max(1, p));
  const kMinF = document.getElementById('ap-kal-min'), kMaxF = document.getElementById('ap-kal-max');
  if (kMinF && kMaxF){
    const mn = parseInt(kMinF.value, 10), mx = parseInt(kMaxF.value, 10);
    daten.einstellungen.kalorienZiel = { min: isNaN(mn) ? 0 : Math.max(0, mn), max: isNaN(mx) ? 0 : Math.max(0, mx) };
  }
  speichern();
  zeigeBudgetUebersicht();
}
apBudgetFeld.addEventListener('change', apWerteSpeichern);
apPersonenFeld.addEventListener('change', apWerteSpeichern);
document.getElementById('ap-kal-min').addEventListener('change', apWerteSpeichern);
document.getElementById('ap-kal-max').addEventListener('change', apWerteSpeichern);
document.getElementById('auto-plan').addEventListener('click', () => {
  apWerteSpeichern();
  const budget = daten.einstellungen.budget, personen = daten.einstellungen.personen;
  const tage = angezeigteTage();
  const belegt = tage.some(t => ['fruehstueck', 'mittag', 'abend'].some(s => planEintrag(t.datum, s)));
  if (belegt && !confirm('Diese Woche hat schon einen Plan (Frühstück/Mittag/Abend). Durch den automatisch erstellten Plan ersetzen? Snacks bleiben unverändert.')) return;
  const erg = autoPlanGenerieren(tage, budget, personen);
  const info = document.getElementById('auto-plan-info');
  if (erg.unvollstaendig || !erg.eintraege.length){
    info.textContent = 'Automatische Planung nicht möglich – zu wenige berechenbare Rezepte vorhanden.';
    return;
  }
  erg.eintraege.forEach(e => setzePlanEintrag(e.datum, e.slotId, { rezeptId: e.rezeptId, portionen: e.portionen }));
  speichern(); zeigePlaner(); zeigeListe(); zeigeBadge();
  const bu = budgetUebersicht();
  info.textContent = '✅ Abwechslungsreicher Wochenplan erstellt für ' + personen + (personen === 1 ? ' Person' : ' Personen') +
    ' – jeden Tag andere Gerichte (' + erg.gerichteVerschieden + ' verschiedene Gerichte), bevorzugt mit Zutaten aus den aktuellen Angeboten der Woche.' +
    (erg.statistik && erg.statistik.angebot
      ? ' ' + erg.statistik.angebot + ' der geplanten Gerichte enthalten Angebots-Zutaten (insgesamt ' + erg.statistik.angebotsZutaten + ' Angebots-Zutaten).'
      : ' Diese Woche greift kein aktuelles Angebot bei den geplanten Gerichten – der Plan wurde ehrlich mit anderen Gerichten aufgefüllt.') +
    ' Wochenkosten (Verbrauchswert mit Angeboten): ca. ' + euro(erg.kosten) + ' (Richtwerte/Schätzung' +
    (bu.ersparnis > 0.005 ? ', aktuelle Angebote eingerechnet' : '') +
    '). An der Kasse wären es ca. ' + euro(bu.kassenpreis) + ' (ganze Packungen – der Rest bleibt als Vorrat).' +
    (erg.ueberBudget
      ? ' ⚠️ Hinweis: Die Wochenkosten liegen über deinem eingestellten Budget von ' + euro(budget) + ' – das Budget ist nur ein Warnhinweis, keine Sperre.'
      : ' Dein Budget von ' + euro(budget) + ' wird eingehalten.');
  if (erg.wiederholungen > 0){
    info.textContent += ' Ehrlich: Für ' + erg.wiederholungen + ' Plätze musste ein Gericht wiederholt werden – es gibt nicht genug verschiedene passende Rezepte für eine volle Woche ganz ohne Wiederholung.';
  }
  if (erg.statistik){
    const s = erg.statistik, teile = [];
    if (s.angebot) teile.push(s.angebot + '× Angebot');
    if (s.mhd) teile.push(s.mhd + '× läuft bald ab');
    if (s.saison) teile.push(s.saison + '× Saison');
    if (s.favoriten) teile.push(s.favoriten + '× Favorit');
    if (teile.length) info.textContent += ' Berücksichtigt: ' + teile.join(' · ') + '.';
  }
  if (erg.kalorienProTag != null && kalorienZiel()){
    info.textContent += ' Kalorien: ca. ' + erg.kalorienProTag.toLocaleString('de-DE') + ' kcal/Tag – ' + (erg.kalorienImZiel ? 'im Zielbereich ✓.' : 'außerhalb deines Zielbereichs.');
  }
  if (erg.dietFallback){
    info.textContent += ' Hinweis: Für die eingestellte Ernährung (' + aktiveErnaehrungen().map(m => ERNAEHRUNG_LABELS[m]).join(' + ') + ') gibt es nicht genug passende Rezepte für alle Mahlzeiten – der Plan enthält ausnahmsweise auch andere Gerichte, damit die Woche abwechslungsreich bleibt.';
  }
  if (erg.geraetFallback){
    info.textContent += ' Hinweis: Für die eingestellten Geräte (' + aktiveGeraete().map(geraetName).join(', ') + ') gibt es nicht genug passende Rezepte für alle Mahlzeiten – der Plan enthält ausnahmsweise auch Gerichte für andere Geräte, damit die Woche abwechslungsreich bleibt.';
  }
});

/* ---------- Picker (Gericht wählen) ---------- */
let pickerDatum = new Date(), pickerSlot = 'mittag';
const pickerRahmen = document.getElementById('picker-rahmen');
function oeffnePicker(datum, slotId){
  pickerDatum = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  pickerSlot = slotId;
  const slot = aktiveSlots().find(s => s.id === slotId) || { name: slotId };
  document.getElementById('picker-titel').textContent =
    TAGE[tagesIndex(pickerDatum)] + ', ' + pickerDatum.toLocaleDateString('de-DE', { day:'numeric', month:'long' }) + ' · ' + slot.name;
  document.getElementById('picker-suche').value = '';
  aktualisierePickerAktuell();
  zeigePickerListe('');
  pickerRahmen.hidden = false;
}
function pickerEintrag(){ return planEintrag(pickerDatum, pickerSlot); }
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
    !f || r.name.toLowerCase().includes(f) || r.zutaten.some(zz => zutatSuchTreffer(zz.name, f)));
  liste.innerHTML = treffer.length
    ? treffer.map(r => `<button type="button" class="picker-eintrag" data-id="${r.id}">
        ${r.foto ? '<img class="rezept-foto" src="' + r.foto + '" alt="">' : '<span class="rezept-icon">' + esc(r.icon || KATEGORIE_ICONS[r.kategorie] || '🍽️') + '</span>'}
        <span><span class="r-name">${esc(r.name)}</span><span class="r-meta">${esc(r.kategorie)} · ${r.zeit} Min. · ${r.portionen} Portionen</span></span>
      </button>`).join('')
    : '<p class="leer-text">Kein Rezept gefunden.</p>';
  liste.querySelectorAll('.picker-eintrag').forEach(b => {
    b.addEventListener('click', () => {
      const r = rezept(b.dataset.id);
      /* Neue Einträge starten mit der Personen-Einstellung (Standard 1 –
         die App ist nur für Chanti); anpassen geht im Picker wie bisher. */
      setzePlanEintrag(pickerDatum, pickerSlot, { rezeptId: r.id, portionen: daten.einstellungen.personen || 1 });
      speichern(); schliesseAlle(); zeigePlaner(); zeigeBadge();
    });
  });
}
document.getElementById('picker-suche').addEventListener('input', e => zeigePickerListe(e.target.value));
document.getElementById('picker-entfernen').addEventListener('click', () => {
  setzePlanEintrag(pickerDatum, pickerSlot, null);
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
/* Sonderfilter (Punkte 3, 5, 7): Favoriten, Ernährung, Lager-Modus */
let rezeptNurFav = false, rezeptDiaet = 'alle', rezeptLagerModus = false, rezeptNurKochbar = false;
let resteAktiv = false, resteZutaten = [];
const sonderfilterZeile = document.getElementById('rezept-sonderfilter');
function zeigeSonderfilter(){
  if (!sonderfilterZeile) return;
  const chips = [
    { id: 'fav', label: '⭐ Nur Favoriten', aktiv: rezeptNurFav },
    { id: 'vegetarisch', label: '🥦 Vegetarisch', aktiv: rezeptDiaet === 'vegetarisch' },
    { id: 'vegan', label: '🌱 Vegan', aktiv: rezeptDiaet === 'vegan' },
    { id: 'glutenfrei', label: '🌾 Glutenfrei', aktiv: rezeptDiaet === 'glutenfrei' },
    { id: 'laktosefrei', label: '🥛 Laktosefrei', aktiv: rezeptDiaet === 'laktosefrei' },
    { id: 'nussfrei', label: '🥜 Nussfrei', aktiv: rezeptDiaet === 'nussfrei' },
    { id: 'lowcarb', label: '🥩 Low Carb', aktiv: rezeptDiaet === 'lowcarb' },
    { id: 'lager', label: '🗄️ Was kann ich damit kochen?', aktiv: rezeptLagerModus }
  ];
  if (rezeptLagerModus) chips.push({ id: 'kochbar', label: '✅ Nur komplett kochbar', aktiv: rezeptNurKochbar });
  sonderfilterZeile.innerHTML = chips.map(c =>
    `<button type="button" class="chip${c.aktiv ? ' aktiv' : ''}" data-sonder="${c.id}">${c.label}</button>`).join('') +
    '<span class="sonderfilter-hinweis">Ernährungs-Kennzeichen werden aus den Zutaten abgeleitet – Orientierung, keine Garantie.</span>';
  sonderfilterZeile.querySelectorAll('[data-sonder]').forEach(b => b.addEventListener('click', () => {
    const id = b.dataset.sonder;
    if (id === 'fav') rezeptNurFav = !rezeptNurFav;
    else if (id === 'lager'){ rezeptLagerModus = !rezeptLagerModus; if (!rezeptLagerModus) rezeptNurKochbar = false; }
    else if (id === 'kochbar') rezeptNurKochbar = !rezeptNurKochbar;
    else rezeptDiaet = (rezeptDiaet === id) ? 'alle' : id;
    zeigeSonderfilter(); zeigeRezepte();
  }));
}
function zeigeRezepte(){
  const f = document.getElementById('rezept-suche').value.toLowerCase();
  const liste = document.getElementById('rezept-liste');
  let treffer = daten.rezepte.filter(r =>
    !r.archiviert &&
    (rezeptFilterKat === 'Alle' || r.kategorie === rezeptFilterKat) &&
    (!f || r.name.toLowerCase().includes(f) || r.zutaten.some(zz => zutatSuchTreffer(zz.name, f))) &&
    (!rezeptNurFav || rezeptMeta(r.id).fav) &&
    rezeptDiaetOk(r, rezeptDiaet));
  /* Resteküche (Punkt 26): nur Rezepte aus den vorgegebenen Zutaten */
  if (resteAktiv && resteZutaten.length){
    const ids = new Set(resteSuche(resteZutaten).map(r => r.id));
    treffer = treffer.filter(r => ids.has(r.id));
  }
  /* „Was kann ich damit kochen?“ (Punkt 3): nach Lager-Abdeckung
     sortieren; Ersetzungen zählen als vorhanden (gekennzeichnet). */
  const deckungen = new Map();
  if (rezeptLagerModus){
    treffer.forEach(r => deckungen.set(r.id, lagerAbdeckung(r)));
    if (rezeptNurKochbar) treffer = treffer.filter(r => deckungen.get(r.id).komplett);
    treffer = treffer.slice().sort((a, b) => {
      const da = deckungen.get(a.id), db = deckungen.get(b.id);
      return ((db.vorhanden / Math.max(1, db.gesamt)) - (da.vorhanden / Math.max(1, da.gesamt))) ||
        (db.vorhanden - da.vorhanden) || a.name.localeCompare(b.name, 'de');
    });
  }
  liste.innerHTML = treffer.map(r => {
    const meta = rezeptMeta(r.id);
    const flags = rezeptFlags(r);
    const badges = (meta.fav ? ' ⭐' : '') + (meta.sterne ? ' ' + '★'.repeat(meta.sterne) : '') +
      (flags.vegan ? ' 🌱' : (flags.vegetarisch ? ' 🥦' : ''));
    let lagerZeile = '';
    if (rezeptLagerModus){
      const d = deckungen.get(r.id);
      lagerZeile = `<span class="r-lager">🗄️ Du hast ${d.vorhanden} von ${d.gesamt} Zutaten` +
        (d.perErsatz ? ' (davon ' + d.perErsatz + '× per Ersatz-Zutat)' : '') +
        (d.komplett ? ' – komplett kochbar ✅' : (d.fehlend.length ? ' · fehlt: ' + esc(d.fehlend.slice(0, 3).join(', ')) + (d.fehlend.length > 3 ? ' …' : '') : '')) + '</span>';
    }
    return `<button type="button" class="rezept-karte" data-id="${r.id}">
      ${r.foto ? '<img class="rezept-foto" src="' + r.foto + '" alt="">' : '<span class="rezept-icon">' + esc(r.icon || KATEGORIE_ICONS[r.kategorie] || '🍽️') + '</span>'}
      <span><span class="r-name">${esc(r.name)}${badges}</span><span class="r-meta">${esc(r.kategorie)} · ${r.zeit} Min. · ${r.portionen} Portionen · ${r.zutaten.length} Zutaten</span>${lagerZeile}</span>
      <span class="r-pfeil">›</span>
    </button>`;
  }).join('');
  document.getElementById('rezept-leer').hidden = treffer.length > 0;
  liste.querySelectorAll('.rezept-karte').forEach(b => b.addEventListener('click', () => oeffneDetail(b.dataset.id)));
  zeigeArchiv();
}
/* Archiv-Bereich (Punkt 28): archivierte Rezepte bleiben erhalten und
   lassen sich wiederherstellen; sie zählen nicht in Planer/Listen. */
function zeigeArchiv(){
  const box = document.getElementById('rezept-archiv');
  if (!box) return;
  const archivierte = daten.rezepte.filter(r => r.archiviert);
  box.innerHTML = archivierte.length
    ? '<h3 class="archiv-titel">📦 Archiv (' + archivierte.length + ')</h3>' + archivierte.map(r =>
      '<div class="archiv-zeile"><span>' + esc(r.icon || '🍽️') + ' ' + esc(r.name) + '</span>' +
      '<button type="button" class="knopf sekundaer klein" data-wieder="' + r.id + '">Wiederherstellen</button></div>').join('')
    : '';
  box.querySelectorAll('[data-wieder]').forEach(b => b.addEventListener('click', () => {
    const r = rezept(b.dataset.wieder);
    if (r){ delete r.archiviert; speichern(); zeigeRezepte(); zeigeFilter(); }
  }));
}
document.getElementById('rezept-suche').addEventListener('input', zeigeRezepte);
/* Resteküche (Punkt 26): bis zu 3 Zutaten → nur daraus kochbare Rezepte */
document.getElementById('reste-suchen').addEventListener('click', () => {
  const status = document.getElementById('reste-status');
  const werte = document.getElementById('reste-eingabe').value.split(',').map(s => s.trim()).filter(Boolean).slice(0, 3);
  if (!werte.length){ status.textContent = 'Bitte mindestens eine Zutat eingeben (max. 3, mit Komma trennen).'; return; }
  resteZutaten = werte; resteAktiv = true;
  document.getElementById('reste-aus').hidden = false;
  zeigeRezepte();
  const n = resteSuche(werte).length;
  status.textContent = n
    ? '✓ ' + n + ' Rezept' + (n === 1 ? '' : 'e') + ' kannst du aus diesen Zutaten kochen (Grundvorräte wie Salz, Pfeffer und Öl dürfen zusätzlich da sein):'
    : 'Kein Rezept ist nur aus diesen Zutaten kochbar. Tipp: Der Filter „Was kann ich damit kochen?“ oben zeigt auch fast passende Gerichte aus deinem Lager.';
});
document.getElementById('reste-aus').addEventListener('click', () => {
  resteAktiv = false; resteZutaten = [];
  document.getElementById('reste-aus').hidden = true;
  document.getElementById('reste-status').textContent = '';
  zeigeRezepte();
});

/* ---------- Rezept-Detail ---------- */
let detailId = null, detailPortionen = 1;
/* Plan-Kontext, wenn das Detail per Tipp auf ein geplantes Gericht im
   Wochenplaner geöffnet wurde: { datum:'JJJJ-MM-TT', slotId }. Nur dann
   zeigt das Detail den Weg zurück in den Picker (ändern/entfernen). */
let detailPlanKontext = null;
const detailRahmen = document.getElementById('detail-rahmen');
function oeffneDetail(id){
  const r = rezept(id); if (!r) return;
  detailPlanKontext = null;
  /* Die App ist nur für Chanti: Die Detailansicht startet immer mit
     1 Portion (hoch-/runterstellen geht wie bisher). */
  detailId = id; detailPortionen = 1;
  zeigeDetail(); detailRahmen.hidden = false;
}
/* Klick auf ein eingeplantes Gericht im Wochenplaner: Detail mit den
   Portionen des Plan-Eintrags öffnen (Zutaten + Zubereitung). */
function oeffneDetailAusPlaner(datumTextWert, slotId, eintrag){
  const r = eintrag ? rezept(eintrag.rezeptId) : null;
  if (!r) return;
  oeffneDetail(r.id);
  detailPlanKontext = { datum: datumTextWert, slotId };
  detailPortionen = eintrag.portionen;
  zeigeDetail();
}
function zeigeDetail(){
  const r = rezept(detailId); if (!r) return;
  document.getElementById('detail-titel').textContent = (r.icon || '🍽️') + ' ' + r.name;
  const faktor = detailPortionen / r.portionen;
  const zutaten = r.zutaten.map(zz => {
    /* Ersetzungs-Hinweis (Punkt 17) */
    const ersatz = ersatzFuer(zz.name);
    const ersatzHtml = ersatz.length ? ` <span class="ersatz-hinweis">(Ersetzen: ${esc(ersatz.join(' oder '))})</span>` : '';
    if (zz.menge == null) return `<li>${esc(zz.name)}${ersatzHtml}</li>`;
    /* Wie in der Einkaufsliste: erst auf g/ml normalisieren, dann wieder
       hübsch anzeigen (1000 ml → 1 l, 1200 ml → 1,2 l, 1000 g → 1 kg) */
    const norm = normEinheit(zz.menge * faktor, zz.einheit || '');
    const anz = anzeigeMenge(norm.menge, norm.einheit);
    return `<li><strong>${zahl(anz.menge)}${anz.einheit ? ' ' + esc(anz.einheit) : ''}</strong> ${esc(zz.name)}${ersatzHtml}</li>`;
  }).join('');
  const schritte = (r.schritte || '').split('\n').map(s => s.trim()).filter(Boolean);
  const presets = [1, 2, 4, 6, 8].map(n =>
    `<button type="button" class="chip preset${n === detailPortionen ? ' aktiv' : ''}" data-preset="${n}">${n}</button>`).join('');
  const kostenGesamt = rezeptKosten(r, detailPortionen);
  const kostenZeile = kostenGesamt != null
    ? `<p class="kosten-zeile">💶 ca. ${euro(kostenGesamt / detailPortionen)} pro Portion · ca. ${euro(kostenGesamt)} für ${detailPortionen} ${detailPortionen === 1 ? 'Portion' : 'Portionen'} <span class="kosten-hinweis">(Richtwerte/Schätzung – keine echten Ladenpreise)</span></p>`
    : `<p class="kosten-zeile">💶 Kosten nicht berechenbar – für mindestens eine Zutat fehlt ein Richtwert. <span class="kosten-hinweis">(Richtwerte/Schätzung)</span></p>`;
  /* Erweiterungspaket: Meta (Punkt 7), Kennzeichen (Punkt 5),
     Saison (Punkt 10), Nährwerte (Punkt 4), Lager-Abdeckung (Punkt 3) */
  const meta = rezeptMeta(r.id);
  const flags = rezeptFlags(r);
  const flagText = (flags.vegan ? '🌱 Vegan' : (flags.vegetarisch ? '🥦 Vegetarisch' : '🍗 Mit Fleisch oder Fisch')) +
    (flags.glutenfrei ? ' · 🌾 Glutenfrei' : '') + (flags.laktosefrei ? ' · 🥛 Laktosefrei' : '') +
    (flags.nussfrei ? ' · 🥜 Nussfrei' : '') + (rezeptLowCarb(r) ? ' · 🥩 Low Carb' : '') +
    ' <span class="kosten-hinweis">(aus den Zutaten abgeleitet – Orientierung, keine Garantie; Low Carb = Richtwert ≤ 20 g Kohlenhydrate pro Portion)</span>';
  const saisonZutaten = r.zutaten.filter(zz => hatSaison(zz.name, new Date().getMonth() + 1)).map(zz => zz.name);
  const nw = naehrwerteRezept(r, detailPortionen);
  const nwZeile = nw
    ? `<p class="kosten-zeile">🔥 Nährwerte: ca. ${Math.round(nw.kcal / detailPortionen)} kcal pro Portion · Eiweiß ca. ${Math.round(nw.eiweiss / detailPortionen)} g · Fett ca. ${Math.round(nw.fett / detailPortionen)} g · Kohlenhydrate ca. ${Math.round(nw.kh / detailPortionen)} g <span class="kosten-hinweis">(Richtwerte aus Standard-Nährwerttabellen, z. B. Bundeslebensmittelschlüssel – Schätzung, keine Laborwerte.)</span></p>`
    : '';
  const deckung = lagerAbdeckung(r, detailPortionen);
  const lagerZeile = `<p class="kosten-zeile">🗄️ Lager-Abdeckung (für ${detailPortionen} Portionen): Du hast ${deckung.vorhanden} von ${deckung.gesamt} Zutaten` +
    (deckung.perErsatz ? ' (davon ' + deckung.perErsatz + '× per Ersatz-Zutat)' : '') +
    (deckung.komplett ? ' – komplett kochbar ✅' : (deckung.fehlend.length ? ' · fehlt: ' + esc(deckung.fehlend.join(', ')) : '')) + '</p>';
  const sterneHtml = [1, 2, 3, 4, 5].map(n =>
    `<button type="button" class="stern${meta.sterne >= n ? ' an' : ''}" data-stern="${n}" aria-label="${n} von 5 Sternen">★</button>`).join('');
  const metaBlock = `
    <div class="rezept-meta-box">
      <div class="meta-zeile">
        <button type="button" class="knopf sekundaer klein" id="d-fav">${meta.fav ? '⭐ Favorit' : '☆ Als Favorit merken'}</button>
        <span class="sterne">${sterneHtml}</span>
        ${meta.sterne ? '<button type="button" class="mini-link" id="d-sterne-weg">Bewertung löschen</button>' : ''}
      </div>
      <div class="meta-zeile"><span>Zuletzt gekocht: <strong>${meta.zuletztGekocht ? datumVonText(meta.zuletztGekocht).toLocaleDateString('de-DE', { day: 'numeric', month: 'long', year: 'numeric' }) : 'noch nie'}</strong></span></div>
      <label class="meta-notiz">Deine Notiz zum Rezept
        <textarea id="d-notiz" rows="2" maxlength="300" placeholder="z. B. Nächstes Mal weniger Salz …">${esc(meta.notiz || '')}</textarea>
      </label>
    </div>`;
  /* Plan-Kontext anzeigen, wenn das Detail aus dem Wochenplaner kam:
     welcher Tag/Slot, plus Knopf zurück in den Picker (dort lässt sich
     das Gericht ändern, entfernen oder die Portionenzahl anpassen). */
  let planBox = '';
  if (detailPlanKontext){
    const slot = aktiveSlots().find(s => s.id === detailPlanKontext.slotId);
    const tagDatum = datumVonText(detailPlanKontext.datum);
    planBox = `<div class="plan-kontext-box">
      <span>📅 Geplant: ${TAGE[tagesIndex(tagDatum)]}, ${tagDatum.toLocaleDateString('de-DE', { day: 'numeric', month: 'long' })}${slot ? ' · ' + esc(slot.name) : ''}</span>
      <button type="button" class="knopf sekundaer klein" id="d-plan-aendern">✏️ Im Planer ändern oder entfernen</button>
    </div>`;
  }
  document.getElementById('detail-inhalt').innerHTML = `
    ${r.foto ? '<img class="rezept-foto-gross" src="' + r.foto + '" alt="Foto von ' + esc(r.name) + '">' : ''}
    ${planBox}
    <div class="detail-meta">
      <span>${esc(r.kategorie)}</span><span>⏱ ${r.zeit} Minuten</span><span>🔌 Gerät: ${esc(geraetName(rezeptGeraet(r)))}</span>
      <span>👥 <button type="button" class="mini-knopf" id="d-weniger" aria-label="Weniger Portionen">−</button> ${detailPortionen} Portionen <button type="button" class="mini-knopf" id="d-mehr" aria-label="Mehr Portionen">+</button></span>
    </div>
    <div class="preset-zeile"><span class="preset-label">Portionen:</span>${presets}</div>
    <p class="flag-zeile">${flagText}</p>
    ${saisonZutaten.length ? '<p class="flag-zeile">🌿 Hat gerade Saison: ' + esc(saisonZutaten.join(', ')) + '</p>' : ''}
    ${metaBlock}
    ${kostenZeile}
    ${nwZeile}
    ${lagerZeile}
    <h3>Zutaten</h3><ul>${zutaten}</ul>
    ${schritte.length ? '<h3>Zubereitung</h3><ol class="zubereitung">' + schritte.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : '<h3>Zubereitung</h3><p class="kosten-hinweis">Für dieses Rezept ist noch keine Zubereitung hinterlegt – über „Bearbeiten“ kannst du sie ergänzen.</p>'}`;
  document.getElementById('d-mehr').addEventListener('click', () => { detailPortionen = Math.min(24, detailPortionen + 1); zeigeDetail(); });
  document.getElementById('d-weniger').addEventListener('click', () => { detailPortionen = Math.max(1, detailPortionen - 1); zeigeDetail(); });
  document.querySelectorAll('#detail-inhalt [data-preset]').forEach(b => b.addEventListener('click', () => { detailPortionen = Number(b.dataset.preset); zeigeDetail(); }));
  const favKnopf = document.getElementById('d-fav');
  if (favKnopf) favKnopf.addEventListener('click', () => { rezeptMetaSetzen(detailId, { fav: !rezeptMeta(detailId).fav }); zeigeDetail(); zeigeRezepte(); });
  document.querySelectorAll('#detail-inhalt [data-stern]').forEach(b => b.addEventListener('click', () => { rezeptMetaSetzen(detailId, { sterne: Number(b.dataset.stern) }); zeigeDetail(); zeigeRezepte(); }));
  const sterneWeg = document.getElementById('d-sterne-weg');
  if (sterneWeg) sterneWeg.addEventListener('click', () => { rezeptMetaSetzen(detailId, { sterne: 0 }); zeigeDetail(); zeigeRezepte(); });
  const notizFeld = document.getElementById('d-notiz');
  if (notizFeld) notizFeld.addEventListener('change', () => { rezeptMetaSetzen(detailId, { notiz: notizFeld.value.trim() }); });
  const archivKnopf = document.getElementById('detail-archivieren');
  if (archivKnopf) archivKnopf.textContent = r.archiviert ? '↩ Wiederherstellen' : '📦 Archivieren';
  const planKnopf = document.getElementById('d-plan-aendern');
  if (planKnopf) planKnopf.addEventListener('click', () => {
    const k = detailPlanKontext; detailPlanKontext = null;
    detailRahmen.hidden = true;
    if (k) oeffnePicker(datumVonText(k.datum), k.slotId);
  });
}
document.getElementById('detail-gekocht').addEventListener('click', () => {
  if (!detailId) return;
  rezeptMetaSetzen(detailId, { zuletztGekocht: heuteIso() });
  zeigeDetail();
});
document.getElementById('detail-bearbeiten').addEventListener('click', () => { detailRahmen.hidden = true; oeffneFormular(detailId); });
/* Zutaten direkt auf die Einkaufsliste (Punkt 27) – ohne Wochenplan,
   als manuelle Einträge der angezeigten Woche, Portionen wie gewählt. */
document.getElementById('detail-auf-liste').addEventListener('click', e => {
  const r = rezept(detailId); if (!r) return;
  const woche = aktiveWoche();
  const eintraege = rezeptAlsManuelleEintraege(r, detailPortionen);
  eintraege.forEach(en => woche.manuell.push({ id: neueId(), name: en.name, menge: en.menge, gang: en.gang, erledigt: false }));
  speichern(); zeigeBadge();
  const knopf = e.currentTarget, altText = knopf.textContent;
  knopf.textContent = '✓ ' + eintraege.length + ' Zutaten auf die Liste gesetzt';
  setTimeout(() => { knopf.textContent = altText; }, 2500);
});
/* Archivieren statt nur löschen (Punkt 28): Das Rezept verschwindet aus
   Planer, Picker und Listen, bleibt aber im Archiv wiederherstellbar. */
document.getElementById('detail-archivieren').addEventListener('click', () => {
  const r = rezept(detailId); if (!r) return;
  if (r.archiviert){ delete r.archiviert; }
  else {
    r.archiviert = true;
    Object.values(daten.wochen).forEach(w => {
      Object.keys(w.plan).forEach(k => { if (w.plan[k].rezeptId === detailId) delete w.plan[k]; });
    });
  }
  speichern(); detailRahmen.hidden = true; zeigeRezepte(); zeigeFilter(); zeigePlaner(); zeigeBadge();
});
document.getElementById('detail-loeschen').addEventListener('click', () => {
  const r = rezept(detailId); if (!r) return;
  if (!confirm('Rezept „' + r.name + '“ wirklich löschen? Es wird auch aus dem Wochenplan entfernt.')) return;
  daten.rezepte = daten.rezepte.filter(x => x.id !== detailId);
  /* Gelöschte mitgelieferte Rezepte merken, damit sie beim Seed-Abgleich nicht zurückkommen */
  if (BEISPIEL_REZEPTE.some(p => p.id === detailId) && !daten.entferntePresets.includes(detailId)){
    daten.entferntePresets.push(detailId);
  }
  Object.values(daten.wochen).forEach(w => {
    Object.keys(w.plan).forEach(k => { if (w.plan[k].rezeptId === detailId) delete w.plan[k]; });
  });
  speichern(); detailRahmen.hidden = true; zeigeRezepte(); zeigeFilter(); zeigePlaner(); zeigeBadge();
});

/* ---------- Rezept-Formular ---------- */
let formularId = null;
let formularFoto = null;
/* Rezept-Foto stark verkleinern (Punkt 31): längste Kante max. 480 px,
   JPEG-Qualität wird so weit gesenkt, bis die Daten-URL ≤ ca. 80.000
   Zeichen bleibt (≈ 60 KB Bilddaten). Eine harte Kappe je Rezept –
   der localStorage ist klein; bei vollem Speicher wird ehrlich
   gewarnt und ohne Foto gespeichert (siehe Formular-Absenden). */
function fotoVerarbeiten(datei, callback){
  const url = URL.createObjectURL(datei);
  const img = new Image();
  img.onload = () => {
    URL.revokeObjectURL(url);
    try {
      const max = 480;
      const skala = Math.min(1, max / Math.max(img.width, img.height));
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * skala));
      canvas.height = Math.max(1, Math.round(img.height * skala));
      canvas.getContext('2d').drawImage(img, 0, 0, canvas.width, canvas.height);
      let qualitaet = 0.82;
      let ergebnis = canvas.toDataURL('image/jpeg', qualitaet);
      while (ergebnis.length > 80000 && qualitaet > 0.4){ qualitaet -= 0.12; ergebnis = canvas.toDataURL('image/jpeg', qualitaet); }
      callback(ergebnis.length <= 80000 ? ergebnis : null);
    } catch (e) { callback(null); }
  };
  img.onerror = () => { URL.revokeObjectURL(url); callback(null); };
  img.src = url;
}
function aktualisiereFotoVorschau(){
  const img = document.getElementById('f-foto-vorschau');
  const weg = document.getElementById('f-foto-weg');
  if (img){ img.hidden = !formularFoto; if (formularFoto) img.src = formularFoto; }
  if (weg) weg.hidden = !formularFoto;
}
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
function oeffneFormular(id, vorbefuellt){
  formularId = id;
  const r = id ? rezept(id) : (vorbefuellt || null);
  document.getElementById('formular-titel').textContent = r ? 'Rezept bearbeiten' : 'Neues Rezept';
  document.getElementById('f-name').value = r ? r.name : '';
  document.getElementById('f-kategorie').value = r ? r.kategorie : 'Hauptgericht';
  const fGeraet = document.getElementById('f-geraet');
  if (fGeraet) fGeraet.value = r ? rezeptGeraet(r) : 'herd';
  document.getElementById('f-zeit').value = r ? r.zeit : 30;
  document.getElementById('f-portionen').value = r ? r.portionen : 2;
  document.getElementById('f-schritte').value = r ? (r.schritte || '') : '';
  const box = document.getElementById('f-zutaten');
  box.innerHTML = (r ? r.zutaten : [null, null, null]).map(zutatZeile).join('');
  bindeZutatLoeschen();
  formularFoto = r && r.foto ? r.foto : null;
  aktualisiereFotoVorschau();
  formularRahmen.hidden = false;
}
function bindeZutatLoeschen(){
  document.querySelectorAll('#f-zutaten .z-weg').forEach(b => {
    b.onclick = () => { b.closest('.zutat-zeile').remove(); };
  });
}
document.getElementById('f-foto').addEventListener('change', e => {
  const datei = e.target.files[0];
  e.target.value = '';
  if (!datei) return;
  fotoVerarbeiten(datei, ergebnis => {
    if (ergebnis){ formularFoto = ergebnis; aktualisiereFotoVorschau(); }
    else alert('Das Foto konnte nicht klein genug gerechnet werden – bitte ein anderes Bild versuchen.');
  });
});
document.getElementById('f-foto-weg').addEventListener('click', () => { formularFoto = null; aktualisiereFotoVorschau(); });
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
  const bisher = formularId ? rezept(formularId) : null;
  const fGeraetWert = document.getElementById('f-geraet');
  const datenObj = {
    name, kategorie,
    geraet: fGeraetWert && istGeraet(fGeraetWert.value) ? fGeraetWert.value : 'herd',
    zeit: Math.max(1, parseInt(document.getElementById('f-zeit').value, 10) || 30),
    portionen: Math.max(1, parseInt(document.getElementById('f-portionen').value, 10) || 2),
    zutaten,
    schritte: document.getElementById('f-schritte').value.trim(),
    foto: formularFoto || undefined,
    /* Beim Bearbeiten bleibt das vorhandene Icon erhalten */
    icon: bisher && bisher.icon ? bisher.icon : (KATEGORIE_ICONS[kategorie] || '🍽️')
  };
  if (formularId){
    Object.assign(rezept(formularId), datenObj);
  } else {
    daten.rezepte.push(Object.assign({ id: neueId() }, datenObj));
  }
  if (!speichern() && datenObj.foto){
    /* Gerätespeicher voll: ehrlich warnen und ohne Foto speichern */
    const zielR = formularId ? rezept(formularId) : daten.rezepte[daten.rezepte.length - 1];
    if (zielR) delete zielR.foto;
    speichern();
    alert('⚠️ Der Speicher des Geräts ist voll – das Rezept wurde OHNE Foto gespeichert. Der Platz im App-Speicher ist begrenzt; Fotos bitte sparsam nutzen.');
  }
  formularRahmen.hidden = true;
  zeigeFilter(); zeigeRezepte(); zeigePlaner(); zeigeBadge();
});

/* ---------- Änderungs-Vorschau (Runde 3, Punkt 32) ----------
   Vor Sammelbuchungen ins Lager erst zeigen, was sich ändert –
   gebucht wird nur nach ausdrücklicher Bestätigung. */
let vorschauCallback = null;
function zeigeVorschau(titel, zeilen, callback){
  const rahmen = document.getElementById('vorschau-rahmen');
  if (!rahmen){ if (callback) callback(); return; }
  document.getElementById('vorschau-titel').textContent = titel;
  document.getElementById('vorschau-liste').innerHTML = zeilen.length
    ? zeilen.map(z => '<div class="vorschau-zeile"><span>' + esc(z.titel) + '</span><strong>' + esc(z.detail) + '</strong></div>').join('')
    : '<p class="leer-text">Nichts zu übernehmen.</p>';
  vorschauCallback = zeilen.length ? callback : null;
  document.getElementById('vorschau-bestaetigen').hidden = !zeilen.length;
  rahmen.hidden = false;
}
document.getElementById('vorschau-bestaetigen').addEventListener('click', () => {
  const cb = vorschauCallback; vorschauCallback = null;
  document.getElementById('vorschau-rahmen').hidden = true;
  if (cb) cb();
});
document.getElementById('vorschau-abbrechen').addEventListener('click', () => {
  vorschauCallback = null;
  document.getElementById('vorschau-rahmen').hidden = true;
});
document.getElementById('vorschau-abbrechen2').addEventListener('click', () => {
  vorschauCallback = null;
  document.getElementById('vorschau-rahmen').hidden = true;
});

/* ---------- Einkaufsliste ---------- */
function bisKurz(t){ return datumVonText(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' }); }
function sammleEinkauf(){
  const sammlung = new Map();
  const planEintraege = [];
  angezeigteTage().forEach(tag => {
    aktiveSlots().forEach(slot => {
      const eintrag = planEintrag(tag.datum, slot.id);
      if (eintrag) planEintraege.push(eintrag);
    });
  });
  planEintraege.forEach(eintrag => {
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
  const woche = aktiveWoche();
  const artikel = sammleEinkauf();
  const tage = angezeigteTage();
  /* Gruppierung nach Supermarkt: Posten mit günstigerem Angebot landen bei
     ihrem Laden, der Rest (inkl. manueller Einträge) unter „Ohne Angebot“. */
  const gruppen = listeGruppieren(artikel, tage, woche.manuell);
  /* Angebots-Abgleich: Zusammenfassung über der Liste (mit Stand-Anzeige) */
  const infoBox = document.getElementById('angebote-info');
  if (infoBox){
    const aktive = angeboteAktiv(tage);
    if (!aktive.length){
      infoBox.innerHTML = '';
    } else {
      const trefferAnzahl = gruppen.ladenGruppen.reduce((s, g) => s + g.posten.length, 0);
      const wk = wochenKosten();
      const standText = ANGEBOTE.stand ? 'Angebote Stand: ' + datumVonText(ANGEBOTE.stand).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : '';
      let zeile = '🏷️ ' + trefferAnzahl + ' von ' + artikel.length + ' Artikeln sind in dieser Woche im Angebot.';
      if (wk.ersparnis > 0.005) zeile += ' Geschätzte Ersparnis: ca. ' + euro(wk.ersparnis) + ' gegenüber den Richtwerten.';
      infoBox.innerHTML = '<p class="angebote-summary">' + zeile + '<br><span class="angebote-stand">' + standText + ' · Alle Preise sind Richtwerte/Schätzungen – regionale Abweichungen möglich. Ein Angebot zählt für die Woche, wenn es an mindestens 3 Tagen der Woche gilt oder bis mindestens zur Wochenmitte läuft.</span></p>';
    }
  }
  /* Vorratskauf-Vorschläge (v17): Zutaten des Wochenplans im Angebot */
  zeigeVorratskauf();
  /* Preisvergleich (Punkt 15): ehrlich nur über Artikel mit Angeboten */
  const kvBox = document.getElementById('korb-vergleich');
  if (kvBox){
    const kv = korbVergleich(artikel, tage);
    kvBox.innerHTML = kv
      ? '<p class="angebote-summary">🧮 Preisvergleich über ' + kv.artikel + ' Artikel mit Angeboten: Im besten Laden-Mix kosten sie ca. ' + euro(kv.mix) +
        ', alles bei einem Laden (' + esc(kv.einzelLaden) + ') ca. ' + euro(kv.einzelSumme) +
        (kv.ersparnis > 0.005 ? ' – der Mix spart ca. ' + euro(kv.ersparnis) + '.' : '.') +
        (kv.ohneRichtwert ? '<br><span class="angebote-stand">' + kv.ohneRichtwert + ' Artikel ohne Richtwert wurden im Vergleich nicht mitgerechnet.</span>' : '') +
        '<br><span class="angebote-stand">Nur über Artikel mit Angeboten gerechnet; fehlt einem Laden ein Angebot für einen Artikel, ist dort der Richtwert angesetzt. Alle Werte sind Richtwerte/Schätzungen.</span></p>'
      : '';
  }
  /* Fortschritt zählt nur echte Kauf-Posten: Was vollständig im Lager
     liegt, muss nicht abgehakt werden. */
  const kaufAlle = [...gruppen.ladenGruppen.flatMap(g => g.posten), ...gruppen.ohneAngebot.posten];
  const gesamt = kaufAlle.length;
  const offen = kaufAlle.filter(p => p.artikel ? !woche.erledigt[autoKey(p.artikel)] : !p.manuell.erledigt).length;
  if (!artikel.length && !woche.manuell.length){
    inhalt.innerHTML = '<p class="leer-text">Deine Liste ist leer.<br>Plane Gerichte im Wochenplaner oder füge unten selbst etwas hinzu.</p>';
    zeigeBadge(); return;
  }
  let html = `<p class="liste-fortschritt">${gesamt - offen} von ${gesamt} Artikeln abgehakt</p>`;
  const abgehakteKauf = kaufAlle.filter(p => p.artikel && woche.erledigt[autoKey(p.artikel)]);
  if (abgehakteKauf.length){
    html += `<button type="button" class="knopf sekundaer lager-uebernehmen-knopf" id="lager-uebernehmen">🗄️ Abgehakte ins Lager übernehmen (${abgehakteKauf.length})</button>`;
  }
  /* Netto-Zeile unter einem Posten: Bedarf · Lagerbestand · Fehlmenge,
     Fehlmenge zusätzlich in ganze Packungen übersetzt. */
  const nettoHtml = n => {
    if (!n || !n.bedarfBasis) return '';
    const fam = n.bedarfBasis.familie;
    const fmt = m => { const z = anzeigeMenge(m, fam); return zahl(z.menge) + (z.einheit ? ' ' + z.einheit : ''); };
    let text = 'Bedarf ' + fmt(n.bedarfBasis.menge) + ' · im Lager ' + fmt(n.bestand) + ' · zu kaufen ' + fmt(n.kaufmenge);
    if (n.packungen > 0 && n.packung.m > 1) text += ' (= ' + n.packungen + '× ' + n.packung.b + ' à ' + fmt(n.packung.m) + ')';
    return `<span class="netto-zeile">🗄️ ${esc(text)}</span>`;
  };
  /* Eintrag-Zeilen: Auto-Posten (optional mit Angebots-Badge ihres Ladens)
     und manuelle Einträge – Häkchen-Logik wie bisher über data-auto/data-manuell. */
  const autoZeile = p => {
    const a = p.artikel, ang = p.angebot;
    const key = autoKey(a);
    const anzeige = a.menge == null ? null : anzeigeMenge(a.menge, a.einheit);
    const angHtml = ang ? `<span class="angebot-badge">🏷️ Im Angebot bei ${esc(ang.laden)}: ${esc(ang.produkt)} – ${euro(ang.preis)} (gültig bis ${bisKurz(ang.gueltigBis)})</span>` : '';
    const hinweis = !ang ? hinweisAngebot(a, tage) : null;
    const hinweisHtml = hinweis ? `<span class="angebot-badge hinweis">☕ Nur Hinweis: ${esc(hinweis.produkt)} bei ${esc(hinweis.laden)} – ${euro(hinweis.preis)}. Bohnen-/Pulverpreise werden nicht auf Brühmengen umgerechnet, darum ohne Preiswirkung in den Summen.</span>` : '';
    return `<label class="eintrag${woche.erledigt[key] ? ' fertig' : ''}">
      <input type="checkbox" data-auto="${esc(key)}"${woche.erledigt[key] ? ' checked' : ''}>
      <span class="e-text">${anzeige ? '<span class="e-menge">' + zahl(anzeige.menge) + (anzeige.einheit ? ' ' + esc(anzeige.einheit) : '') + '</span> ' : ''}${esc(a.name)}</span>${angHtml}${hinweisHtml}${nettoHtml(p.netto)}
    </label>`;
  };
  const manuellZeile = m => `<div class="eintrag${m.erledigt ? ' fertig' : ''}">
      <input type="checkbox" data-manuell="${m.id}"${m.erledigt ? ' checked' : ''}>
      <span class="e-text">${m.menge ? '<span class="e-menge">' + esc(m.menge) + '</span> ' : ''}${esc(m.name)}</span>
      <button type="button" class="e-loeschen" data-loeschen="${m.id}" aria-label="Eintrag löschen">✕</button>
    </div>`;
  /* 1) Laden-Gruppen (alphabetisch nach Laden), Posten in Gang-Reihenfolge */
  gruppen.ladenGruppen.forEach(g => {
    html += `<div class="laden-gruppe"><h3>🛒 Bei ${esc(g.laden)} kaufen</h3><p class="gruppen-summe">Zwischensumme: ca. ${euro(g.summe)} (Angebotspreise)</p>`;
    g.posten.forEach(p => { html += autoZeile(p); });
    html += '</div>';
  });
  /* 2) Zuletzt: alles ohne Angebot, weiterhin nach den 11 Gängen gruppiert */
  if (gruppen.ohneAngebot.posten.length){
    html += `<div class="laden-gruppe ohne-gruppe"><h3>🧺 Ohne Angebot</h3><p class="gruppen-summe">Zwischensumme: ca. ${euro(gruppen.ohneAngebot.summe)} (Richtwerte)</p>`;
    aktiveGaenge().forEach(gang => {
      const gp = gruppen.ohneAngebot.posten.filter(p => (p.artikel ? p.artikel.gang : p.manuell.gang) === gang);
      if (!gp.length) return;
      html += `<div class="gang-gruppe"><h4>${gangIcon(gang)} ${gang}</h4>`;
      gp.forEach(p => { html += p.artikel ? autoZeile(p) : manuellZeile(p.manuell); });
      html += '</div>';
    });
    html += '</div>';
  }
  /* 3) Ganz unten: Was vollständig im Lager vorhanden ist – ohne Häkchen,
     ohne Kaufsumme, nur zur Information. */
  if (gruppen.imLager.posten.length){
    html += `<div class="laden-gruppe lager-gruppe"><h3>🗄️ Im Lager vorhanden</h3><p class="gruppen-summe">Diese Artikel musst du nicht kaufen – der Bestand reicht für diese Woche.</p>`;
    gruppen.imLager.posten.forEach(p => {
      const a = p.artikel;
      const anzeige = a.menge == null ? null : anzeigeMenge(a.menge, a.einheit);
      const fam = p.netto.bedarfBasis.familie;
      const best = anzeigeMenge(p.netto.bestand, fam);
      html += `<div class="eintrag im-lager">
        <span class="e-text">${anzeige ? '<span class="e-menge">' + zahl(anzeige.menge) + (anzeige.einheit ? ' ' + esc(anzeige.einheit) : '') + '</span> ' : ''}${esc(a.name)}</span>
        <span class="lager-badge">✓ Im Lager vorhanden (Bestand: ${zahl(best.menge)}${best.einheit ? ' ' + esc(best.einheit) : ''})</span>
      </div>`;
    });
    html += '</div>';
  }
  inhalt.innerHTML = html;
  const uebKnopf = document.getElementById('lager-uebernehmen');
  if (uebKnopf) uebKnopf.addEventListener('click', () => {
    /* Änderungs-Vorschau (Punkt 32): erst zeigen, was um wie viel ins
       Lager wandert – gebucht wird nur nach Bestätigung. */
    const w = aktiveWoche();
    const grp = listeGruppieren(sammleEinkauf(), angezeigteTage(), w.manuell);
    const alle = [...grp.ladenGruppen.flatMap(g => g.posten), ...grp.ohneAngebot.posten];
    const fertig = alle.filter(p => p.artikel && w.erledigt[autoKey(p.artikel)]);
    const zeilen = fertig.filter(p => p.netto && p.netto.kaufmenge > 0).map(p => {
      const fam = p.netto.bedarfBasis ? p.netto.bedarfBasis.familie : '';
      const anz = anzeigeMenge(p.netto.kaufmenge, fam);
      return { titel: p.artikel.name, detail: '+' + zahl(anz.menge) + (anz.einheit ? ' ' + anz.einheit : '') + ' (' + p.netto.packungen + '× ' + p.netto.packung.b + ')' };
    });
    zeigeVorschau('Abgehakte ins Lager übernehmen', zeilen, () => {
      const n = lagerUebernehmen(fertig);
      fertig.forEach(p => { delete w.erledigt[autoKey(p.artikel)]; });
      speichern(); zeigeListe(); zeigeBadge();
      const status = document.getElementById('lager-liste-status');
      if (status) status.textContent = '✓ ' + n + (n === 1 ? ' Artikel wurde' : ' Artikel wurden') + ' ins Lager übernommen.';
    });
  });
  inhalt.querySelectorAll('input[data-auto]').forEach(cb => cb.addEventListener('change', () => {
    const w = aktiveWoche();
    if (cb.checked) w.erledigt[cb.dataset.auto] = true; else delete w.erledigt[cb.dataset.auto];
    speichern(); zeigeListe(); zeigeBadge();
  }));
  inhalt.querySelectorAll('input[data-manuell]').forEach(cb => cb.addEventListener('change', () => {
    const m = aktiveWoche().manuell.find(x => x.id === cb.dataset.manuell);
    if (m){ m.erledigt = cb.checked; speichern(); zeigeListe(); zeigeBadge(); }
  }));
  inhalt.querySelectorAll('[data-loeschen]').forEach(b => b.addEventListener('click', () => {
    const w = aktiveWoche();
    w.manuell = w.manuell.filter(x => x.id !== b.dataset.loeschen);
    speichern(); zeigeListe(); zeigeBadge();
  }));
}
function autoKey(a){ return 'auto:' + a.name.toLowerCase() + '|' + a.einheit; }
function gangIcon(gang){
  return { 'Obst & Gemüse':'🥦', 'Fleisch & Fisch':'🍗', 'Milch & Käse':'🧀', 'Brot & Backwaren':'🍞', 'Tiefkühl':'🧊', 'Gewürze & Saucen':'🧂', 'Getränke':'🥤', 'Snacks & Süßes':'🍫', 'Haushalt':'🧽', 'Trockenwaren':'🥫', 'Sonstiges':'🧺' }[gang] || '•';
}
document.getElementById('manuell-form').addEventListener('submit', e => {
  e.preventDefault();
  const nameFeld = document.getElementById('manuell-name');
  const name = nameFeld.value.trim(); if (!name) return;
  aktiveWoche().manuell.push({ id: neueId(), name, menge: document.getElementById('manuell-menge').value.trim(), gang: gangFuer(name), erledigt: false });
  nameFeld.value = ''; document.getElementById('manuell-menge').value = '';
  speichern(); zeigeListe(); zeigeBadge();
});
document.getElementById('abgehakte-loeschen').addEventListener('click', () => {
  const w = aktiveWoche();
  w.erledigt = {};
  w.manuell = w.manuell.filter(m => !m.erledigt);
  speichern(); zeigeListe(); zeigeBadge();
});
function zeigeBadge(){
  const woche = aktiveWoche();
  const artikel = sammleEinkauf();
  const offen = artikel.filter(a => !nettoPosten(a).vorhanden && !woche.erledigt[autoKey(a)]).length + woche.manuell.filter(m => !m.erledigt).length;
  const badge = document.getElementById('listen-badge');
  badge.hidden = offen === 0; badge.textContent = offen;
}

/* ---------- Lager-Ansicht ---------- */
let lagerSuche = '';
function lagerAnzeigeName(n){ return n.charAt(0).toUpperCase() + n.slice(1); }
function lagerSchritt(name){
  const fam = basisFamilie(name);
  return (fam === 'g' || fam === 'ml') ? 100 : 1;
}
function lagerZeileHtml(n){
  const fam = basisFamilie(n);
  const pack = packungFuer(n);
  const bestand = lagerBestand(n);
  const fmt = z => zahl(z.menge) + (z.einheit ? ' ' + esc(z.einheit) : '');
  /* Erweiterungspaket: MHD (Punkt 1), Mindestbestand (Punkt 12),
     Lagerort + Tipp (Punkt 11), Wegwerfen (Punkt 18) */
  const st = bestand > 0 ? ablaufStatus(n) : null;
  const mhd = mhdFuer(n);
  const mind = mindestFuer(n);
  const warnKlasse = st && st.status !== 'ok' ? (st.status === 'abgelaufen' ? ' mhd-abgelaufen' : ' mhd-bald') : '';
  const warnHtml = st && st.status === 'abgelaufen'
    ? `<span class="mhd-warn abgelaufen">⛔ MHD abgelaufen (seit ${-st.tage} ${st.tage === -1 ? 'Tag' : 'Tagen'}, ${esc(mhd)}) – bitte prüfen</span>`
    : (st && st.status === 'bald'
      ? `<span class="mhd-warn bald">⏳ Läuft ${st.tage === 0 ? 'heute' : 'in ' + st.tage + (st.tage === 1 ? ' Tag' : ' Tagen')} ab (MHD ${esc(mhd)}) – zuerst verbrauchen</span>` : '');
  const neigeHtml = gehtZurNeige(n)
    ? `<span class="neige-hinweis">📉 Geht zur Neige: Bestand unter Mindestbestand (${fmt(anzeigeMenge(mind, fam))}) – per „Grundvorrat ergänzen“ auf die Einkaufsliste setzbar.</span>` : '';
  const ortOptionen = LAGERORTE.map(o => `<option value="${o.id}"${o.id === lagerortFuer(n) ? ' selected' : ''}>${o.icon} ${o.name}</option>`).join('');
  const tipp = lagerTipp(n);
  return `<div class="lager-zeile${bestand > 0 ? '' : ' leer'}${warnKlasse}">
    <div class="lager-info">
      <span class="lager-name">${esc(lagerAnzeigeName(n))}</span>
      <span class="lager-pack">1 ${esc(pack.b)} = ${fmt(anzeigeMenge(pack.m, fam))}${pack.lose ? ' · lose Ware (Referenzmenge)' : ''}</span>
      <span class="lager-bestand">Bestand: <strong>${bestand > 0 ? fmt(anzeigeMenge(bestand, fam)) : '0 ' + esc(fam)}</strong></span>
      ${warnHtml}${neigeHtml}
      ${bestand > 0 && tipp ? `<span class="lager-tipp">💡 ${esc(tipp)}</span>` : ''}
    </div>
    <div class="lager-steuerung">
      <button type="button" data-lager-minus="${esc(n)}" aria-label="Bestand verringern">−</button>
      <input type="number" data-lager-input="${esc(n)}" value="${bestand}" min="0" step="${lagerSchritt(n)}" aria-label="Bestand von ${esc(lagerAnzeigeName(n))} in ${esc(fam)}">
      <span class="lager-einheit">${esc(fam)}</span>
      <button type="button" data-lager-plus="${esc(n)}" aria-label="Bestand erhöhen">+</button>
      <button type="button" class="knopf sekundaer klein" data-lager-pack="${esc(n)}">+1 ${esc(pack.b)}</button>
    </div>
    <div class="lager-meta-zeile">
      <label>MHD <input type="date" data-lager-mhd="${esc(n)}" value="${esc(mhd)}" aria-label="Mindesthaltbarkeitsdatum von ${esc(lagerAnzeigeName(n))}"></label>
      <label>Mindest <input type="number" data-lager-mindest="${esc(n)}" value="${mind || ''}" min="0" step="${lagerSchritt(n)}" placeholder="–" aria-label="Mindestbestand von ${esc(lagerAnzeigeName(n))} in ${esc(fam)}"> ${esc(fam)}</label>
      <label>Ort <select data-lager-ort="${esc(n)}" aria-label="Lagerort von ${esc(lagerAnzeigeName(n))}">${ortOptionen}</select></label>
      <button type="button" class="knopf gefahr dezent klein" data-lager-wegwerf="${esc(n)}">🗑 Weggeworfen</button>
    </div>
  </div>`;
}
/* Ablauf-Warnungen oben im Lager (Punkt 1) */
function zeigeAblaufBox(){
  const box = document.getElementById('lager-ablauf');
  if (!box) return;
  const liste = baldAblaufendListe();
  if (!liste.length){ box.innerHTML = ''; return; }
  const zeile = x => {
    const anz = anzeigeMenge(x.bestand, basisFamilie(x.name));
    return `<div class="ablauf-zeile ${x.st.status}"><span>${x.st.status === 'abgelaufen' ? '⛔' : '⏳'} <strong>${esc(lagerAnzeigeName(x.name))}</strong></span><span>${x.st.status === 'abgelaufen' ? 'abgelaufen am ' : 'läuft ab am '}${datumVonText(x.mhd).toLocaleDateString('de-DE')} · Bestand: ${zahl(anz.menge)}${anz.einheit ? ' ' + esc(anz.einheit) : ''}</span></div>`;
  };
  const abgelaufen = liste.filter(x => x.st.status === 'abgelaufen');
  const bald = liste.filter(x => x.st.status === 'bald');
  box.innerHTML = '<div class="ablauf-box">' +
    (abgelaufen.length ? '<h4>⛔ Abgelaufen – bitte prüfen, ob noch genießbar</h4>' + abgelaufen.map(zeile).join('') : '') +
    (bald.length ? '<h4>⏳ Läuft bald ab (≤ 3 Tage) – zuerst verbrauchen</h4>' + bald.map(zeile).join('') : '') +
    '<p class="ablauf-hinweis">Der Auto-Planer bevorzugt Gerichte mit diesen Zutaten automatisch, damit nichts verdirbt.</p></div>';
}
/* Wegwerf-Tagebuch unter dem Lager (Punkt 18) */
function zeigeWegwerfBox(){
  const box = document.getElementById('wegwerf-box');
  if (!box) return;
  const liste = lagerMeta.weggeworfen;
  if (!liste.length){ box.innerHTML = ''; return; }
  const stat = wegwerfStatistik();
  const zeilen = liste.slice(-8).reverse().map(e => {
    const anz = anzeigeMenge(e.menge, basisFamilie(e.name));
    return `<div class="wegwerf-zeile"><span>🗑️ ${esc(lagerAnzeigeName(e.name))} – ${zahl(anz.menge)}${anz.einheit ? ' ' + esc(anz.einheit) : ''}</span><span>${datumVonText(e.datum).toLocaleDateString('de-DE')}${e.grund ? ' · ' + esc(e.grund) : ''}</span></div>`;
  }).join('');
  box.innerHTML = `<div class="wegwerf-box"><h4>🗑️ Wegwerf-Tagebuch</h4><p class="auto-info">${stat.eintraege} ${stat.eintraege === 1 ? 'Eintrag' : 'Einträge'} · geschätzter Wert des Weggeworfenen: ca. ${euro(stat.wert)} (Richtwerte)</p>${zeilen}</div>`;
}
let lagerAnsicht = 'gang';
function zeigeLager(){
  const box = document.getElementById('lager-inhalt');
  if (!box) return;
  zeigeAblaufBox();
  zeigeWegwerfBox();
  const suche = lagerSuche.trim().toLowerCase();
  const namen = Object.keys(PREISE);
  const vorraetig = namen.filter(n => lagerBestand(n) > 0).length;
  const kopf = document.getElementById('lager-zusammenfassung');
  if (kopf) kopf.textContent = vorraetig + ' von ' + namen.length + ' Zutaten sind vorrätig.';
  /* Gruppierung (wochenessen-v19, Chanties wichtigster Punkt):
     Die Standard-Ansicht gliedert das Lager fest nach den
     Zutaten-Gruppen – immer dieselbe Reihenfolge (GAENGE) und
     innerhalb jeder Gruppe streng alphabetisch, ohne Sonder-
     Sortierung. Jede Gruppen-Überschrift zeigt einheitlich
     „x von y vorrätig“. Alternativ bleibt die Gruppierung nach
     Lagerorten wählbar (gleiche Zeilen, gleiche Sortierung). */
  let gruppen;
  if (lagerAnsicht === 'gang'){
    gruppen = GAENGE.map(gang => ({ titel: gangIcon(gang) + ' ' + gang, namen: namen.filter(n => gangFuer(n) === gang) }));
  } else if (lagerAnsicht === 'orte'){
    gruppen = LAGERORTE.map(o => ({ titel: o.icon + ' ' + o.name, namen: namen.filter(n => lagerortFuer(n) === o.id) }));
  } else {
    const ort = LAGERORTE.find(o => o.id === lagerAnsicht);
    gruppen = ort ? [{ titel: ort.icon + ' ' + ort.name, namen: namen.filter(n => lagerortFuer(n) === ort.id) }] : [];
  }
  let html = '';
  let treffer = 0;
  gruppen.forEach(g => {
    const gruppe = g.namen.filter(n => zutatSuchTreffer(n, suche));
    if (!gruppe.length) return;
    gruppe.sort((a, b) => a.localeCompare(b, 'de'));
    const vorraetigGruppe = gruppe.filter(n => lagerBestand(n) > 0).length;
    html += `<div class="gang-gruppe"><h4>${g.titel} <span class="gang-zahl">${vorraetigGruppe} von ${gruppe.length} vorrätig</span></h4>`;
    gruppe.forEach(n => { treffer++; html += lagerZeileHtml(n); });
    html += '</div>';
  });
  box.innerHTML = treffer ? html : '<p class="leer-text">Keine Zutat gefunden.</p>';
  box.querySelectorAll('[data-lager-minus]').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.lagerMinus;
    lagerSetzen(n, lagerBestand(n) - lagerSchritt(n));
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-plus]').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.lagerPlus;
    lagerSetzen(n, lagerBestand(n) + lagerSchritt(n));
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-pack]').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.lagerPack;
    lagerSetzen(n, lagerBestand(n) + packungFuer(n).m);
    /* Haltbarkeits-Vorschlag (Punkt 21): noch kein MHD gesetzt →
       typische Lagerdauer vorbelegen (im Feld jederzeit änderbar). */
    if (!mhdFuer(n)){ const v = mhdVorschlag(n); if (v) mhdSetzen(n, v); }
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-input]').forEach(inp => inp.addEventListener('change', () => {
    const n = inp.dataset.lagerInput;
    const wert = parseFloat(String(inp.value).replace(',', '.'));
    lagerSetzen(n, isNaN(wert) ? 0 : wert);
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-mhd]').forEach(inp => inp.addEventListener('change', () => {
    mhdSetzen(inp.dataset.lagerMhd, inp.value || null);
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-mindest]').forEach(inp => inp.addEventListener('change', () => {
    const wert = parseFloat(String(inp.value).replace(',', '.'));
    mindestSetzen(inp.dataset.lagerMindest, isNaN(wert) ? 0 : wert);
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-ort]').forEach(sel => sel.addEventListener('change', () => {
    lagerortSetzen(sel.dataset.lagerOrt, sel.value);
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-wegwerf]').forEach(b => b.addEventListener('click', () => {
    const n = b.dataset.lagerWegwerf;
    const bestand = lagerBestand(n);
    const status = document.getElementById('lager-status');
    if (!(bestand > 0)){ if (status) status.textContent = 'Kein Bestand vorhanden, der weggeworfen werden könnte.'; return; }
    const eingabe = prompt('Wie viel von „' + lagerAnzeigeName(n) + '“ wurde weggeworfen? Angabe in ' + basisFamilie(n) + ' (Bestand: ' + bestand + ')', String(bestand));
    if (eingabe === null) return;
    const menge = parseFloat(String(eingabe).replace(',', '.'));
    if (isNaN(menge) || menge <= 0){ alert('Bitte eine gültige Menge eingeben.'); return; }
    const grund = prompt('Grund (optional, z. B. abgelaufen oder verschimmelt):', '') || '';
    if (!wegwerfen(n, menge, grund)){ alert('Die Menge ist größer als der Bestand.'); return; }
    zeigeLager(); zeigeListe(); zeigeBadge();
    if (status) status.textContent = '🗑️ ' + lagerAnzeigeName(n) + ' wurde als weggeworfen vermerkt und vom Bestand abgezogen.';
  }));
}
document.getElementById('lager-ansicht').addEventListener('change', e => { lagerAnsicht = e.target.value; zeigeLager(); });
document.getElementById('lager-suche').addEventListener('input', e => { lagerSuche = e.target.value; zeigeLager(); });
/* MHD-Erinnerungen als Kalender-Datei (Punkt 22): Umweg statt Push –
   die Datei erzeugt Termine am Tag vor dem jeweiligen MHD. */
document.getElementById('lager-ics').addEventListener('click', () => {
  const status = document.getElementById('lager-status');
  const liste = mhdExportListe();
  if (!liste.length){
    if (status) status.textContent = 'Keine Posten mit MHD und Bestand vorhanden – erst im Lager ein MHD setzen.';
    return;
  }
  const blob = new Blob([icsErstellen(liste)], { type: 'text/calendar' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mise-mhd-erinnerungen.ics';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
  if (status) status.textContent = '✓ Kalender-Datei mit ' + liste.length + ' MHD-Erinnerung' + (liste.length === 1 ? '' : 'en') + ' erstellt (jeweils am Tag vor dem Ablauf, 9 Uhr). Importiere sie in deine Kalender-App – echte Push-Meldungen kann diese App ohne Server nicht senden; die Datei ist der ehrliche Umweg.';
});
document.getElementById('lager-verbrauch').addEventListener('click', () => {
  /* Aktion (b): Bedarf der aktuell angezeigten Woche vom Bestand abziehen */
  const n = wochenverbrauchAbziehen(sammleEinkauf());
  zeigeLager(); zeigeListe(); zeigeBadge();
  const status = document.getElementById('lager-status');
  if (status) status.textContent = n
    ? '✓ Wochenverbrauch der angezeigten Woche abgezogen (' + n + ' Zutaten angepasst).'
    : 'Kein Bestand vorhanden, von dem etwas abgezogen werden könnte.';
});

/* ---------- Kochmodus ---------- */
const kochRahmen = document.getElementById('koch-rahmen');
let wachSperre = null;
document.getElementById('detail-kochen').addEventListener('click', () => {
  const r = rezept(detailId); if (!r) return;
  const faktor = detailPortionen / r.portionen;
  const zutaten = r.zutaten.map(zz => {
    if (zz.menge == null) return `<li>${esc(zz.name)}</li>`;
    const norm = normEinheit(zz.menge * faktor, zz.einheit || '');
    const anz = anzeigeMenge(norm.menge, norm.einheit);
    return `<li><strong>${zahl(anz.menge)}${anz.einheit ? ' ' + esc(anz.einheit) : ''}</strong> ${esc(zz.name)}</li>`;
  }).join('');
  const schritte = (r.schritte || '').split('\n').map(s => s.trim()).filter(Boolean);
  aktiveKochSchritte = schritte;
  document.getElementById('koch-titel').textContent = (r.icon || '🍽️') + ' ' + r.name;
  document.getElementById('koch-meta').textContent = detailPortionen + (detailPortionen === 1 ? ' Portion' : ' Portionen') + ' · ' + r.zeit + ' Minuten';
  /* Zeitangaben in den Schritten werden antippbare Timer (Punkt 8),
     dazu ein Vorlese-Knopf je Schritt. */
  const schritteHtml = schritte.map((s, i) => {
    const chips = findeZeiten(s).map(z =>
      `<button type="button" class="timer-chip" data-timer="${z.sekunden}">⏱ ${esc(z.text)}</button>`).join('');
    return `<li><span>${esc(s)}</span>${chips ? ' ' + chips : ''} <button type="button" class="koch-vorlesen-knopf" data-vorlesen="${i}" aria-label="Schritt vorlesen">🔊</button></li>`;
  }).join('');
  document.getElementById('koch-inhalt').innerHTML =
    '<h3>Zutaten</h3><ul>' + zutaten + '</ul>' +
    (schritte.length ? '<h3>Zubereitung</h3><ol>' + schritteHtml + '</ol><p class="koch-hinweis">⏱ Tippe auf eine Zeitangabe, um einen Timer zu starten. 🔊 liest den Schritt vor.</p>' : '');
  document.querySelectorAll('#koch-inhalt [data-timer]').forEach(chip =>
    chip.addEventListener('click', () => timerKlick(chip)));
  document.querySelectorAll('#koch-inhalt [data-vorlesen]').forEach(b =>
    b.addEventListener('click', () => sprich(aktiveKochSchritte[Number(b.dataset.vorlesen)] || '')));
  kochRahmen.hidden = false;
  kochRahmen.scrollTop = 0;
  wachSperreAnfordern();
});
/* Bildschirm wach halten, solange gekocht wird (falls das Gerät es
   erlaubt). Nach einem Sichtbarkeitswechsel gibt Android die Sperre
   frei – dann wird sie erneut angefordert (Runde 3, Fehler 16). */
function wachSperreAnfordern(){
  if (navigator.wakeLock && navigator.wakeLock.request){
    navigator.wakeLock.request('screen').then(w => {
      wachSperre = w;
      w.addEventListener('release', () => { if (wachSperre === w) wachSperre = null; });
    }).catch(() => {});
  }
}
document.addEventListener('visibilitychange', () => {
  if (document.visibilityState === 'visible' && !kochRahmen.hidden) wachSperreAnfordern();
});
function schliesseKochmodus(){
  kochRahmen.hidden = true;
  timerZustaende.forEach(iv => clearInterval(iv));
  timerZustaende.clear();
  try { if ('speechSynthesis' in window) speechSynthesis.cancel(); } catch (e) {}
  if (wachSperre){ wachSperre.release().catch(() => {}); wachSperre = null; }
}
document.getElementById('koch-schliessen').addEventListener('click', schliesseKochmodus);
/* ---------- Koch-Timer & Vorlesen (Punkt 8) ---------- */
let aktiveKochSchritte = [];
const timerZustaende = new Map();
function timerSignal(){
  try { if (navigator.vibrate) navigator.vibrate([200, 100, 200, 100, 200]); } catch (e) {}
  try {
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    const ctxA = new AC();
    [0, 0.3, 0.6].forEach(versatz => {
      const o = ctxA.createOscillator(), g = ctxA.createGain();
      o.connect(g); g.connect(ctxA.destination);
      o.type = 'sine'; o.frequency.value = 880; g.gain.value = 0.12;
      o.start(ctxA.currentTime + versatz); o.stop(ctxA.currentTime + versatz + 0.2);
    });
  } catch (e) {}
}
function timerKlick(chip){
  if (timerZustaende.has(chip)){
    clearInterval(timerZustaende.get(chip));
    timerZustaende.delete(chip);
    chip.classList.remove('laeuft');
    chip.textContent = chip.dataset.original;
    return;
  }
  let rest = Number(chip.dataset.timer) || 0;
  if (!chip.dataset.original) chip.dataset.original = chip.textContent;
  chip.classList.add('laeuft');
  const anzeigen = () => { chip.textContent = '⏱ ' + Math.floor(rest / 60) + ':' + String(rest % 60).padStart(2, '0') + ' – tippen zum Stoppen'; };
  anzeigen();
  const iv = setInterval(() => {
    rest--;
    if (rest <= 0){
      clearInterval(iv);
      timerZustaende.delete(chip);
      chip.classList.remove('laeuft');
      chip.classList.add('fertig');
      chip.textContent = '⏰ Zeit um!';
      timerSignal();
      setTimeout(() => { chip.textContent = chip.dataset.original; chip.classList.remove('fertig'); }, 5000);
      return;
    }
    anzeigen();
  }, 1000);
  timerZustaende.set(chip, iv);
}
function sprich(text){
  try {
    if (!('speechSynthesis' in window) || !text) return;
    speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = 'de-DE';
    speechSynthesis.speak(u);
  } catch (e) {}
}
document.getElementById('koch-vorlesen').addEventListener('click', () => {
  const r = rezept(detailId); if (!r) return;
  sprich(r.name + '. Zutaten: ' + r.zutaten.map(zz => zz.name).join(', ') + '. Zubereitung: ' + aktiveKochSchritte.join('. '));
});
document.getElementById('koch-gekocht').addEventListener('click', e => {
  if (!detailId) return;
  rezeptMetaSetzen(detailId, { zuletztGekocht: heuteIso() });
  e.target.textContent = '✓ Als gekocht vermerkt';
});

/* ---------- Rezept-Import (Text einfügen) ---------- */
const importRahmen = document.getElementById('import-rahmen');
document.getElementById('import-oeffnen').addEventListener('click', () => {
  document.getElementById('import-text').value = '';
  importRahmen.hidden = false;
});
const IMPORT_EINHEITEN = { 'g':'g', 'kg':'kg', 'ml':'ml', 'l':'l', 'el':'EL', 'tl':'TL', 'stück':'Stück', 'stk':'Stück',
  'prise':'Prise', 'prisen':'Prise', 'dose':'Dose', 'dosen':'Dose', 'packung':'Packung', 'packungen':'Packung',
  'scheibe':'Scheiben', 'scheiben':'Scheiben', 'bund':'Bund', 'zehe':'Zehen', 'zehen':'Zehen' };
function importMenge(s){
  if (!s) return null;
  if (s.includes('/')){ const teile = s.split('/'); const wert = parseFloat(teile[0].replace(',', '.')) / parseFloat(teile[1].replace(',', '.')); return isNaN(wert) ? null : wert; }
  const wert = parseFloat(s.replace(',', '.'));
  return isNaN(wert) ? null : wert;
}
/* Einfache Heuristik: erste Zeile = Name, Zeilen mit Mengenangabe = Zutaten,
   Abschnitt-Überschriften schalten um, der Rest ist Zubereitung. */
function importAuswerten(){
  const zeilen = document.getElementById('import-text').value.split('\n').map(s => s.trim()).filter(Boolean);
  if (!zeilen.length){ alert('Bitte zuerst einen Rezepttext einfügen.'); return; }
  let name = '', nameGesetzt = false, modus = 'zutaten';
  const zutaten = [], schritte = [];
  const einheitenMuster = 'g|kg|ml|l|EL|TL|Stück|Stk\\.?|Prisen?|Dosen?|Packungen?|Scheiben?|Bund|Zehen?';
  zeilen.forEach(roh => {
    const z = roh.replace(/^[-•*]\s*/, '');
    const kopf = z.toLowerCase().replace(/[:.\s]+$/, '');
    if (kopf === 'zutaten' || kopf === 'ingredients'){ modus = 'zutaten'; return; }
    if (['zubereitung', 'anleitung', 'schritte', 'zubereitungsschritte'].includes(kopf)){ modus = 'schritte'; return; }
    if (!nameGesetzt){ name = z.replace(/^rezept[:\s]+/i, ''); nameGesetzt = true; return; }
    if (modus === 'zutaten'){
      const m = z.match(new RegExp('^(\\d+(?:[.,]\\d+)?(?:\\/\\d+)?)?\\s*(' + einheitenMuster + ')?\\s+(.+)$', 'i'));
      if (m && (m[1] || m[2])){
        const einheitRoh = m[2] ? m[2].toLowerCase().replace('.', '') : '';
        zutaten.push({ menge: importMenge(m[1]), einheit: IMPORT_EINHEITEN[einheitRoh] || '', name: m[3].trim() });
        return;
      }
      if (z.length <= 40 && !/[.!?]$/.test(z)){ zutaten.push({ menge: null, einheit: '', name: z }); return; }
      modus = 'schritte';
    }
    schritte.push(z);
  });
  if (!name){ alert('Kein Rezeptname gefunden – die erste Zeile muss der Name sein.'); return; }
  importRahmen.hidden = true;
  oeffneFormular(null, {
    name, kategorie: 'Hauptgericht', zeit: 30, portionen: 2,
    zutaten: zutaten.length ? zutaten : [null, null, null],
    schritte: schritte.join('\n')
  });
}
document.getElementById('import-auswerten').addEventListener('click', importAuswerten);
/* Rezept-Import per Link (Punkt 6): schema.org/Recipe (JSON-LD) lesen.
   Ehrliche Grenze: Die meisten Rezeptseiten verbieten den Abruf aus
   fremden Apps heraus (CORS) – dann klare Meldung und nahtloser
   Wechsel zum Text-Einfügen. Bewusst KEINE Proxy-Dienste. */
document.getElementById('import-link-laden').addEventListener('click', async () => {
  const urlFeld = document.getElementById('import-url');
  const info = document.getElementById('import-link-info');
  const url = urlFeld.value.trim();
  if (!/^https?:\/\//i.test(url)){ info.textContent = 'Bitte einen gültigen Link einfügen (beginnt mit https://).'; return; }
  info.textContent = '⏳ Seite wird geladen …';
  let html = null;
  try {
    const antwort = await fetch(url);
    if (!antwort.ok) throw new Error('HTTP ' + antwort.status);
    html = await antwort.text();
  } catch (e) {
    info.textContent = '⚠️ Die Seite konnte nicht geladen werden. Die meisten Rezeptseiten blockieren den direkten Abruf aus anderen Apps (CORS-Schutz) – das ist kein Fehler bei dir. Kopiere das Rezept stattdessen als Text und füge es unten ein.';
    document.getElementById('import-text').focus();
    return;
  }
  const gefunden = extrahiereJsonLdRezept(html);
  if (!gefunden || !gefunden.name){
    info.textContent = '⚠️ Die Seite wurde geladen, enthält aber keine maschinenlesbaren Rezeptdaten (schema.org/Recipe). Bitte füge das Rezept stattdessen als Text unten ein.';
    document.getElementById('import-text').focus();
    return;
  }
  importRahmen.hidden = true;
  oeffneFormular(null, {
    name: gefunden.name, kategorie: 'Hauptgericht',
    zeit: gefunden.zeit || 30, portionen: gefunden.portionen || 2,
    zutaten: gefunden.zutaten.length ? gefunden.zutaten : [null, null, null],
    schritte: gefunden.schritte || ''
  });
});

/* ---------- Einstellungen ---------- */
function zeigeEinstellungen(){
  const start = wochenstart();
  document.getElementById('ws-montag').classList.toggle('aktiv', start === 'montag');
  document.getElementById('ws-sonntag').classList.toggle('aktiv', start === 'sonntag');
  /* wochenessen-v19: Ernährung und Geräte sind Mehrfachauswahlen –
     jeder Knopf schaltet sein Kriterium/sein Gerät an oder aus. */
  const ern = aktiveErnaehrungen();
  document.getElementById('ern-alle').classList.toggle('aktiv', ern.length === 0);
  ERNAEHRUNG_MODI.forEach(m => {
    const b = document.getElementById('ern-' + m);
    if (b) b.classList.toggle('aktiv', ern.includes(m));
  });
  const ger = aktiveGeraete();
  GERAETE.forEach(g => {
    const b = document.getElementById('ger-' + g.id);
    if (b) b.classList.toggle('aktiv', ger.includes(g.id));
  });
  zeigeEinstellungenErweitert();
}
/* Design anwenden (Punkt 25): hell/dunkel/system über data-theme am
   HTML-Element; die Farbvariablen stehen in style.css. */
function wendeDesignAn(){
  document.documentElement.dataset.theme = designModus();
}
/* Slots bearbeitbar machen: Beim ersten Öffnen der Einstellungen wird
   die aktive Slot-Liste als eigene, änderbare Liste gespeichert. */
function slotsBearbeitbar(){
  if (!Array.isArray(daten.einstellungen.slots) || !daten.einstellungen.slots.length){
    daten.einstellungen.slots = aktiveSlots().map(s => ({ id: s.id, name: s.name, uhrzeit: s.uhrzeit || '' }));
  }
  return daten.einstellungen.slots;
}
function zeigeEinstellungenErweitert(){
  const design = designModus();
  document.getElementById('design-hell').classList.toggle('aktiv', design === 'hell');
  document.getElementById('design-dunkel').classList.toggle('aktiv', design === 'dunkel');
  document.getElementById('design-system').classList.toggle('aktiv', design === 'system');
  const slots = slotsBearbeitbar();
  const sBox = document.getElementById('slots-liste');
  if (sBox){
    sBox.innerHTML = slots.map((s, i) =>
      '<div class="slot-zeile">' +
      '<input type="text" data-slot-name="' + i + '" value="' + esc(s.name) + '" maxlength="24" aria-label="Name des Mahlzeiten-Slots">' +
      '<input type="time" data-slot-zeit="' + i + '" value="' + esc(s.uhrzeit || '') + '" aria-label="Uhrzeit des Slots">' +
      '<button type="button" class="knopf gefahr dezent klein" data-slot-weg="' + i + '"' + (slots.length <= 1 ? ' disabled' : '') + '>Entfernen</button>' +
      '</div>').join('');
    sBox.querySelectorAll('[data-slot-name]').forEach(inp => inp.addEventListener('change', () => {
      const s = slotsBearbeitbar()[Number(inp.dataset.slotName)];
      if (s && inp.value.trim()){ s.name = inp.value.trim(); speichern(); zeigePlaner(); }
    }));
    sBox.querySelectorAll('[data-slot-zeit]').forEach(inp => inp.addEventListener('change', () => {
      const s = slotsBearbeitbar()[Number(inp.dataset.slotZeit)];
      if (s){ s.uhrzeit = inp.value || ''; speichern(); zeigePlaner(); }
    }));
    sBox.querySelectorAll('[data-slot-weg]').forEach(b => b.addEventListener('click', () => {
      const liste = slotsBearbeitbar();
      if (liste.length <= 1) return;
      liste.splice(Number(b.dataset.slotWeg), 1);
      speichern(); zeigeEinstellungen(); zeigePlaner(); zeigeListe(); zeigeBadge();
    }));
  }
  const gBox = document.getElementById('gang-liste');
  if (gBox){
    const reihenfolge = aktiveGaenge();
    gBox.innerHTML = reihenfolge.map((g, i) =>
      '<div class="slot-zeile">' +
      '<span class="gang-name">' + gangIcon(g) + ' ' + esc(g) + '</span>' +
      '<span class="gang-knoepfe">' +
      '<button type="button" class="knopf sekundaer klein" data-gang-hoch="' + i + '"' + (i === 0 ? ' disabled' : '') + ' aria-label="Gang nach oben">↑</button> ' +
      '<button type="button" class="knopf sekundaer klein" data-gang-runter="' + i + '"' + (i === reihenfolge.length - 1 ? ' disabled' : '') + ' aria-label="Gang nach unten">↓</button>' +
      '</span></div>').join('');
    const tausche = (i, j) => {
      const liste = aktiveGaenge();
      const tmp = liste[i]; liste[i] = liste[j]; liste[j] = tmp;
      daten.einstellungen.gangReihenfolge = liste;
      speichern(); zeigeEinstellungen(); zeigeListe();
    };
    gBox.querySelectorAll('[data-gang-hoch]').forEach(b => b.addEventListener('click', () => tausche(Number(b.dataset.gangHoch), Number(b.dataset.gangHoch) - 1)));
    gBox.querySelectorAll('[data-gang-runter]').forEach(b => b.addEventListener('click', () => tausche(Number(b.dataset.gangRunter), Number(b.dataset.gangRunter) + 1)));
  }
}
document.getElementById('design-hell').addEventListener('click', () => { daten.einstellungen.design = 'hell'; speichern(); wendeDesignAn(); zeigeEinstellungen(); });
document.getElementById('design-dunkel').addEventListener('click', () => { daten.einstellungen.design = 'dunkel'; speichern(); wendeDesignAn(); zeigeEinstellungen(); });
document.getElementById('design-system').addEventListener('click', () => { daten.einstellungen.design = 'system'; speichern(); wendeDesignAn(); zeigeEinstellungen(); });
document.getElementById('slot-hinzufuegen').addEventListener('click', () => {
  const nameFeld = document.getElementById('slot-neu-name');
  const zeitFeld = document.getElementById('slot-neu-zeit');
  const name = nameFeld.value.trim();
  if (!name){ nameFeld.focus(); return; }
  slotsBearbeitbar().push({ id: 'slot-' + Date.now().toString(36), name, uhrzeit: zeitFeld.value || '' });
  nameFeld.value = ''; zeitFeld.value = '';
  speichern(); zeigeEinstellungen(); zeigePlaner();
});
/* wochenessen-v19: Ernährungs-Kriterien einzeln an-/abschalten
   (Mehrfachauswahl). „Keine Vorgabe“ leert die Auswahl. */
function wechsleErnaehrung(modus){
  const liste = aktiveErnaehrungen();
  const i = liste.indexOf(modus);
  if (i >= 0) liste.splice(i, 1); else liste.push(modus);
  daten.einstellungen.ernaehrungen = ERNAEHRUNG_MODI.filter(m => liste.includes(m));
  speichern(); zeigeEinstellungen();
}
document.getElementById('ern-alle').addEventListener('click', () => {
  daten.einstellungen.ernaehrungen = [];
  speichern(); zeigeEinstellungen();
});
ERNAEHRUNG_MODI.forEach(m => {
  const b = document.getElementById('ern-' + m);
  if (b) b.addEventListener('click', () => wechsleErnaehrung(m));
});
/* wochenessen-v19: Geräte einzeln an-/abschalten (Mehrfachauswahl). */
function wechsleGeraet(id){
  const liste = aktiveGeraete();
  const i = liste.indexOf(id);
  if (i >= 0) liste.splice(i, 1); else liste.push(id);
  daten.einstellungen.geraete = GERAETE.map(g => g.id).filter(x => liste.includes(x));
  speichern(); zeigeEinstellungen();
}
GERAETE.forEach(g => {
  const b = document.getElementById('ger-' + g.id);
  if (b) b.addEventListener('click', () => wechsleGeraet(g.id));
});
/* Gemeinsamer Daten-Import für Backup-Datei und Export-Code:
   übernimmt Rezepte/Pläne plus Lager und Lager-Meta (Punkte 1–18). */
function datenImportieren(geparst){
  daten = normalisieren(geparst);
  /* Mitgeschleppte Lager-Felder gehören nicht in die Rezept-Daten */
  delete daten.lager; delete daten.lagerMeta;
  if (backupEnthaeltLager(geparst)){
    try { localStorage.setItem(LAGER_KEY, JSON.stringify(geparst.lager)); } catch (e) {}
    lager = lagerLaden();
    if (geparst.lagerMeta && typeof geparst.lagerMeta === 'object'){
      lagerMeta = {
        mhd: geparst.lagerMeta.mhd || {}, mindest: geparst.lagerMeta.mindest || {},
        ort: geparst.lagerMeta.ort || {},
        weggeworfen: Array.isArray(geparst.lagerMeta.weggeworfen) ? geparst.lagerMeta.weggeworfen : []
      };
    } else {
      lagerMeta = { mhd: {}, mindest: {}, ort: {}, weggeworfen: [] };
    }
    lagerMetaSpeichern();
  } else {
    /* Altes Backup/Code OHNE Lager (Runde 3, Fehler 12): Der Bestand
       wird ausdrücklich GELEERT statt still behalten – und der Dialog
       sagt das vorher auch genau so. */
    try { localStorage.removeItem(LAGER_KEY); localStorage.removeItem(LAGER_META_KEY); } catch (e) {}
    lager = {};
    lagerMeta = { mhd: {}, mindest: {}, ort: {}, weggeworfen: [] };
  }
  /* Importierte Alt-Datenstände können noch die alten Nudel-Einzel-
     zutaten enthalten → Zusammenführung ggf. erneut laufen lassen. */
  lagerMigrationV19();
  wochenVersatz = 0;
  speichern();
  zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge(); zeigeEinstellungen(); zeigeLager();
}
/* Daten teilen per Export-Code (Punkt 14) */
document.getElementById('code-erstellen').addEventListener('click', () => {
  const ausgabe = document.getElementById('code-ausgabe');
  ausgabe.value = exportCodeErstellen();
  ausgabe.hidden = false;
  document.getElementById('code-kopieren').hidden = false;
  document.getElementById('code-info').textContent = 'Code erstellt. Kopiere ihn und füge ihn in der anderen Installation unter „Code importieren“ ein. Achtung: Der Code enthält deinen kompletten Datenstand.';
});
document.getElementById('code-kopieren').addEventListener('click', async () => {
  const ausgabe = document.getElementById('code-ausgabe');
  const info = document.getElementById('code-info');
  try { await navigator.clipboard.writeText(ausgabe.value); info.textContent = '✓ Code in die Zwischenablage kopiert.'; }
  catch (e) { ausgabe.hidden = false; ausgabe.select(); info.textContent = 'Bitte den Code im Feld von Hand markieren und kopieren.'; }
});
document.getElementById('code-import').addEventListener('click', () => {
  const info = document.getElementById('code-info');
  const obj = exportCodeLesen(document.getElementById('code-eingabe').value);
  if (!obj){ info.textContent = '⚠️ Der Code konnte nicht gelesen werden – bitte vollständig und unverändert einfügen.'; return; }
  const lagerTextCode = backupEnthaeltLager(obj)
    ? 'Der Code enthält auch ein Lager – es ersetzt deinen aktuellen Bestand.'
    : 'ACHTUNG: Dieser Code enthält KEIN Lager – dein aktueller Lagerbestand wird beim Import gelöscht und leer gesetzt.';
  if (!confirm('Daten per Code importieren? Dein aktueller Stand (Rezepte, Pläne, Listen) wird durch den Code ersetzt. ' + lagerTextCode)) return;
  datenImportieren(obj);
  info.textContent = '✓ Daten aus dem Code wurden übernommen.';
});
function setzeWochenstart(wert){
  daten.einstellungen.wochenstart = wert;
  speichern(); zeigeEinstellungen(); zeigePlaner(); zeigeListe(); zeigeBadge();
}
document.getElementById('ws-montag').addEventListener('click', () => setzeWochenstart('montag'));
document.getElementById('ws-sonntag').addEventListener('click', () => setzeWochenstart('sonntag'));
document.getElementById('backup-export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ ...daten, lager, lagerMeta }, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'mise-backup-' + new Date().toISOString().slice(0, 10) + '.json';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 3000);
});
document.getElementById('backup-import-knopf').addEventListener('click', () => document.getElementById('backup-datei').click());
document.getElementById('backup-datei').addEventListener('change', e => {
  const datei = e.target.files[0];
  e.target.value = '';
  if (!datei) return;
  const leser = new FileReader();
  leser.onload = () => {
    let geparst;
    try { geparst = JSON.parse(leser.result); } catch (fehler){ alert('Die Datei konnte nicht gelesen werden (kein gültiges JSON).'); return; }
    const gueltig = geparst && Array.isArray(geparst.rezepte) && geparst.rezepte.length > 0 &&
      geparst.rezepte.every(r => r && typeof r.id === 'string' && typeof r.name === 'string' && Array.isArray(r.zutaten));
    if (!gueltig){ alert('Das ist kein gültiges WochenEssen-Backup (Rezeptliste fehlt oder ist beschädigt).'); return; }
    const lagerTextDatei = backupEnthaeltLager(geparst)
      ? 'Das Backup enthält auch ein Lager – es ersetzt deinen aktuellen Bestand.'
      : 'ACHTUNG: Dieses Backup enthält KEIN Lager (älteres Format) – dein aktueller Lagerbestand wird beim Import gelöscht und leer gesetzt.';
    if (!confirm('Backup importieren? Deine aktuellen Daten (Rezepte, Pläne, Listen) werden durch das Backup ersetzt. ' + lagerTextDatei)) return;
    datenImportieren(geparst);
    alert('Backup wurde importiert.');
  };
  leser.readAsText(datei);
});
document.getElementById('daten-loeschen').addEventListener('click', () => {
  if (!confirm('Wirklich ALLE Daten löschen? Alle eigenen Rezepte, Pläne und Listen gehen verloren.')) return;
  if (!confirm('Bist du ganz sicher? Das lässt sich nicht rückgängig machen (außer über ein vorher exportiertes Backup).')) return;
  localStorage.removeItem(SPEICHER_KEY);
  localStorage.removeItem(LAGER_KEY);
  localStorage.removeItem(LAGER_META_KEY);
  lager = {};
  lagerMeta = { mhd: {}, mindest: {}, ort: {}, weggeworfen: [] };
  daten = laden();
  wochenVersatz = 0;
  speichern();
  zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge();
  wechsleView('planer');
  alert('Alle Daten wurden gelöscht. Die App startet mit den mitgelieferten Rezepten neu.');
});

/* ---------- Sheets schließen ---------- */
function schliesseAlle(){
  detailPlanKontext = null;
  pickerRahmen.hidden = true; detailRahmen.hidden = true; formularRahmen.hidden = true; importRahmen.hidden = true;
  const vr = document.getElementById('vorschau-rahmen'); if (vr) vr.hidden = true; vorschauCallback = null;
  const br = document.getElementById('barcode-rahmen'); if (br) br.hidden = true;
  const bn = document.getElementById('bon-rahmen'); if (bn) bn.hidden = true;
  if (typeof stoppeBarcodeKamera === 'function') stoppeBarcodeKamera();
}
document.querySelectorAll('[data-schliessen]').forEach(b => b.addEventListener('click', schliesseAlle));
[pickerRahmen, detailRahmen, formularRahmen, importRahmen].forEach(r => {
  r.addEventListener('click', e => { if (e.target === r) schliesseAlle(); });
});


/* ---------- Wochen-Vorlagen (Punkt 13) ---------- */
function zeigeVorlagen(){
  const box = document.getElementById('vorlagen-liste');
  if (!box) return;
  const vorlagen = daten.vorlagen || [];
  box.innerHTML = vorlagen.length ? vorlagen.map((v, i) => `
    <div class="vorlage-zeile">
      <span class="vorlage-name">📋 ${esc(v.name)} <span class="vorlage-meta">(${v.eintraege.length} Einträge)</span></span>
      <span class="vorlage-knoepfe">
        <button type="button" class="knopf sekundaer klein" data-vorlage-anwenden="${i}">Auf angezeigte Woche anwenden</button>
        <button type="button" class="knopf gefahr dezent klein" data-vorlage-loeschen="${i}">Löschen</button>
      </span>
    </div>`).join('') : '<p class="auto-info">Noch keine Vorlage gespeichert.</p>';
  box.querySelectorAll('[data-vorlage-anwenden]').forEach(b => b.addEventListener('click', () => {
    const v = daten.vorlagen[Number(b.dataset.vorlageAnwenden)];
    if (!v) return;
    if (!confirm('Vorlage „' + v.name + '“ auf die angezeigte Woche anwenden? Der bisherige Plan dieser Woche wird ersetzt.')) return;
    vorlageAnwenden(v.eintraege, angezeigteTage());
    speichern(); zeigePlaner(); zeigeListe(); zeigeBadge();
    document.getElementById('vorlagen-info').textContent = '✓ Vorlage „' + v.name + '“ wurde auf die angezeigte Woche angewendet.';
  }));
  box.querySelectorAll('[data-vorlage-loeschen]').forEach(b => b.addEventListener('click', () => {
    const v = daten.vorlagen[Number(b.dataset.vorlageLoeschen)];
    if (!v || !confirm('Vorlage „' + v.name + '“ wirklich löschen?')) return;
    daten.vorlagen.splice(Number(b.dataset.vorlageLoeschen), 1);
    speichern(); zeigeVorlagen();
  }));
}
document.getElementById('vorlage-speichern').addEventListener('click', () => {
  const info = document.getElementById('vorlagen-info');
  const eintraege = vorlageAusWoche(angezeigteTage());
  if (!eintraege.length){ info.textContent = 'Die angezeigte Woche ist leer – es gibt nichts als Vorlage zu speichern.'; return; }
  const nameFeld = document.getElementById('vorlage-name');
  const name = nameFeld.value.trim() || ('Vorlage ' + ((daten.vorlagen || []).length + 1));
  daten.vorlagen = daten.vorlagen || [];
  daten.vorlagen.push({ name, eintraege });
  speichern(); nameFeld.value = ''; zeigeVorlagen();
  info.textContent = '✓ Vorlage „' + name + '“ mit ' + eintraege.length + ' Einträgen gespeichert.';
});

/* ---------- Teilen (Punkt 14): Schnappschuss statt Live-Abgleich ---------- */
async function teileText(text, titel){
  if (navigator.share){
    try { await navigator.share({ title: titel, text }); return 'geteilt'; }
    catch (e) { if (e && e.name === 'AbortError') return 'abgebrochen'; }
  }
  try { await navigator.clipboard.writeText(text); return 'kopiert'; }
  catch (e) { return 'fehlgeschlagen'; }
}
document.getElementById('plan-teilen').addEventListener('click', async () => {
  const info = document.getElementById('vorlagen-info');
  const erg = await teileText(teilenTextPlan(angezeigteTage()), 'Mein Wochenplan (WochenEssen)');
  if (erg === 'kopiert') info.textContent = '✓ Wochenplan in die Zwischenablage kopiert – du kannst ihn jetzt überall einfügen und weitergeben.';
  else if (erg === 'fehlgeschlagen') info.textContent = 'Teilen wird auf diesem Gerät/Browser leider nicht unterstützt.';
  else info.textContent = '';
});
document.getElementById('liste-teilen').addEventListener('click', async () => {
  const status = document.getElementById('grundvorrat-status');
  const woche = aktiveWoche();
  const erledigtSet = new Set(Object.keys(woche.erledigt));
  const text = teilenTextListe(sammleEinkauf(), angezeigteTage(), woche.manuell, erledigtSet);
  const erg = await teileText(text, 'Meine Einkaufsliste (WochenEssen)');
  if (status) status.textContent = erg === 'kopiert' ? '✓ Einkaufsliste in die Zwischenablage kopiert.'
    : (erg === 'fehlgeschlagen' ? 'Teilen wird auf diesem Gerät/Browser leider nicht unterstützt.' : '');
});

/* ---------- Grundvorrat ergänzen (Punkt 12) ---------- */
document.getElementById('grundvorrat-knopf').addEventListener('click', () => {
  const status = document.getElementById('grundvorrat-status');
  const liste = grundvorratListe();
  if (!liste.length){
    status.textContent = 'Alle Mindestbestände sind erreicht – nichts zu ergänzen. (Mindestbestände pflegst du im Lager je Zutat.)';
    return;
  }
  const woche = aktiveWoche();
  let n = 0;
  liste.forEach(p => {
    const eintragName = 'Grundvorrat: ' + lagerAnzeigeName(p.name);
    if (woche.manuell.some(m => m.name === eintragName)) return;
    woche.manuell.push({
      id: neueId(), name: eintragName,
      menge: p.kauf ? (zahl(p.kauf.menge) + (p.kauf.einheit ? ' ' + p.kauf.einheit : '')) : '',
      gang: gangFuer(p.name), erledigt: false
    });
    n++;
  });
  speichern(); zeigeListe(); zeigeBadge();
  status.textContent = n
    ? '✓ ' + n + ' Grundvorrat-Position' + (n === 1 ? '' : 'en') + ' auf die Liste gesetzt (Mindestbestand auffüllen).'
    : 'Die Grundvorrat-Positionen stehen schon auf der Liste.';
});

/* ---------- Spracheingabe (Punkt 9) ---------- */
function sprachKnopf(id, callback){
  const knopf = document.getElementById(id);
  if (!knopf) return;
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  if (!SR){ knopf.hidden = true; return; }
  knopf.addEventListener('click', () => {
    const rec = new SR();
    rec.lang = 'de-DE';
    rec.interimResults = false;
    knopf.classList.add('hoert-zu');
    rec.onresult = e => { knopf.classList.remove('hoert-zu'); callback(e.results[0][0].transcript); };
    rec.onerror = () => knopf.classList.remove('hoert-zu');
    rec.onend = () => knopf.classList.remove('hoert-zu');
    try { rec.start(); } catch (e) { knopf.classList.remove('hoert-zu'); }
  });
}
sprachKnopf('manuell-mic', text => {
  const p = parseSprachEingabe(text);
  if (!p) return;
  if (p.menge) document.getElementById('manuell-menge').value = p.menge;
  document.getElementById('manuell-name').value = p.name;
  document.getElementById('manuell-name').focus();
});
sprachKnopf('lager-mic', text => {
  const status = document.getElementById('lager-status');
  const p = parseSprachEingabe(text);
  if (!p){ if (status) status.textContent = '🎤 Nichts Verwertbares verstanden – bitte noch einmal versuchen.'; return; }
  const vorschlag = zutatVorschlaege(p.name, 1)[0];
  if (!vorschlag){ if (status) status.textContent = '🎤 „' + text + '“ – keine passende Zutat aus der Sammlung gefunden.'; return; }
  /* Sicher umrechnen (Fehler 15): fremde Einheiten-Familien werden
     über Stückgewicht/Packungsgröße übersetzt; geht das nicht, wird
     NICHT gebucht, sondern eine Rückfrage angezeigt. */
  const menge = sprachMengeFuerLager(vorschlag, p);
  if (!menge){ if (status) status.textContent = '🎤 Die Menge konnte nicht sicher in die Einheit von ' + lagerAnzeigeName(vorschlag) + ' umgerechnet werden – nichts gebucht. Bitte mit passender Einheit sprechen, z. B. „zwei Liter Milch“ oder „500 Gramm Mehl“.'; return; }
  lagerSetzen(vorschlag, lagerBestand(vorschlag) + menge.menge);
  zeigeLager(); zeigeListe(); zeigeBadge();
  const anz = anzeigeMenge(menge.menge, menge.familie);
  if (status) status.textContent = '🎤 Verstanden: ' + zahl(anz.menge) + (anz.einheit ? ' ' + anz.einheit : '') + ' ' + lagerAnzeigeName(vorschlag) + ' zum Bestand addiert.';
});

/* ---------- Barcode-Scanner (Punkt 2) ---------- */
const barcodeRahmen = document.getElementById('barcode-rahmen');
let barcodeStream = null, barcodeLaeuft = false;
function fuelleBarcodeZutaten(vorschlaege){
  const sel = document.getElementById('barcode-zutat');
  const alle = Object.keys(PREISE).slice().sort((a, b) => a.localeCompare(b, 'de'));
  const vorn = (vorschlaege || []).filter(v => alle.includes(v));
  const rest = alle.filter(n => !vorn.includes(n));
  sel.innerHTML =
    (vorn.length ? '<optgroup label="Vorschläge der App">' + vorn.map(n => `<option value="${esc(n)}">${esc(lagerAnzeigeName(n))}</option>`).join('') + '</optgroup>' : '') +
    '<optgroup label="Alle Zutaten">' + rest.map(n => `<option value="${esc(n)}">${esc(lagerAnzeigeName(n))}</option>`).join('') + '</optgroup>';
  if (vorn.length) sel.value = vorn[0];
}
function stoppeBarcodeKamera(){
  barcodeLaeuft = false;
  if (barcodeStream){ barcodeStream.getTracks().forEach(t => t.stop()); barcodeStream = null; }
  const video = document.getElementById('barcode-video');
  if (video) video.srcObject = null;
}
async function starteBarcodeKamera(){
  const status = document.getElementById('barcode-status');
  const video = document.getElementById('barcode-video');
  if (!('BarcodeDetector' in window) || !navigator.mediaDevices || !navigator.mediaDevices.getUserMedia){
    status.textContent = 'Der Kamera-Scan wird auf diesem Gerät/Browser nicht unterstützt – die EAN kannst du unten eintippen, das geht immer.';
    video.hidden = true;
    return;
  }
  try {
    barcodeStream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
    video.srcObject = barcodeStream;
    video.hidden = false;
    await video.play();
    const detector = new BarcodeDetector({ formats: ['ean_13', 'ean_8', 'upc_a', 'upc_e'] });
    barcodeLaeuft = true;
    status.textContent = 'Kamera läuft – Barcode vor die Kamera halten …';
    const scannen = async () => {
      if (!barcodeLaeuft) return;
      try {
        const codes = await detector.detect(video);
        if (codes && codes.length){
          document.getElementById('barcode-ean').value = codes[0].rawValue;
          status.textContent = '✓ Barcode erkannt: ' + codes[0].rawValue;
          stoppeBarcodeKamera();
          sucheBarcodeProdukt();
          return;
        }
      } catch (e) { /* nächster Versuch */ }
      if (barcodeLaeuft) setTimeout(scannen, 350);
    };
    scannen();
  } catch (e) {
    status.textContent = 'Die Kamera konnte nicht gestartet werden (Zugriff abgelehnt?). Die EAN kannst du unten eintippen.';
    video.hidden = true;
  }
}
async function sucheBarcodeProdukt(){
  const ean = document.getElementById('barcode-ean').value.replace(/\D/g, '');
  const status = document.getElementById('barcode-produkt');
  if (ean.length < 8){ status.textContent = 'Bitte eine gültige EAN eingeben (mindestens 8 Ziffern).'; return; }
  status.textContent = '⏳ Produkt wird bei Open Food Facts gesucht …';
  try {
    const antwort = await fetch('https://world.openfoodfacts.org/api/v2/product/' + ean + '.json?fields=product_name,product_name_de,brands,quantity');
    const datenJson = await antwort.json();
    if (!datenJson || datenJson.status !== 1 || !datenJson.product) throw new Error('nicht gefunden');
    const p = datenJson.product;
    const name = p.product_name_de || p.product_name || 'Unbekanntes Produkt';
    status.textContent = 'Gefunden: ' + name + (p.brands ? ' (' + p.brands + ')' : '') + (p.quantity ? ' · ' + p.quantity : '') + ' – bitte unten die passende Zutat prüfen.';
    fuelleBarcodeZutaten(zutatVorschlaege(name + ' ' + (p.brands || ''), 5));
  } catch (e) {
    status.textContent = '⚠️ Zu dieser EAN wurde kein Produkt gefunden (oder es besteht keine Verbindung). Du kannst die Zutat unten trotzdem selbst auswählen und buchen.';
    fuelleBarcodeZutaten([]);
  }
}
document.getElementById('barcode-oeffnen').addEventListener('click', () => {
  fuelleBarcodeZutaten([]);
  document.getElementById('barcode-ean').value = '';
  document.getElementById('barcode-produkt').textContent = '';
  document.getElementById('barcode-status').textContent = '';
  document.getElementById('barcode-mhd').value = '';
  barcodeRahmen.hidden = false;
  aktualisiereBarcodeMhd();
  starteBarcodeKamera();
});
barcodeRahmen.addEventListener('click', e => { if (e.target === barcodeRahmen) schliesseAlle(); });
document.getElementById('barcode-suchen').addEventListener('click', sucheBarcodeProdukt);
/* Haltbarkeits-Vorschlag (Punkt 21): MHD-Feld mit der typischen
   Lagerdauer der gewählten Zutat vorbelegen (änderbar). */
function aktualisiereBarcodeMhd(){
  const name = document.getElementById('barcode-zutat').value;
  const feld = document.getElementById('barcode-mhd');
  const hinweis = document.getElementById('barcode-mhd-hinweis');
  if (!name || !feld) return;
  const vorschlag = mhdVorschlag(name);
  if (vorschlag && !feld.value) feld.value = vorschlag;
  if (hinweis) hinweis.textContent = vorschlag
    ? 'MHD-Vorschlag: ' + datumVonText(vorschlag).toLocaleDateString('de-DE') + ' (typische Haltbarkeit ca. ' + haltbarkeitTage(name) + ' Tage ab heute – bitte anpassen, wenn das echte MHD auf der Packung abweicht).'
    : '';
}
document.getElementById('barcode-zutat').addEventListener('change', aktualisiereBarcodeMhd);
document.getElementById('barcode-buchen').addEventListener('click', () => {
  const name = document.getElementById('barcode-zutat').value;
  if (!name) return;
  const anzahl = Math.max(1, parseInt(document.getElementById('barcode-anzahl').value, 10) || 1);
  const pack = packungFuer(name);
  lagerSetzen(name, lagerBestand(name) + anzahl * pack.m);
  const mhd = document.getElementById('barcode-mhd').value;
  if (mhd) mhdSetzen(name, mhd);
  schliesseAlle(); zeigeLager(); zeigeListe(); zeigeBadge();
  const status = document.getElementById('lager-status');
  if (status) status.textContent = '✓ ' + anzahl + '× ' + pack.b + ' ' + lagerAnzeigeName(name) + ' ins Lager gebucht' + (mhd ? ' (MHD ' + mhd + ')' : '') + '.';
});

/* ---------- Kassenbon-Scan (Punkt 16, experimentell) ---------- */
const bonRahmen = document.getElementById('bon-rahmen');
let tesseractSkript = null, bonPositionen = [];
function ladeTesseract(){
  if (window.Tesseract) return Promise.resolve();
  if (tesseractSkript) return tesseractSkript;
  tesseractSkript = new Promise((resolve, reject) => {
    const s = document.createElement('script');
    s.src = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
    s.onload = () => resolve();
    s.onerror = () => reject(new Error('Skript nicht ladbar'));
    document.head.appendChild(s);
  });
  return tesseractSkript;
}
document.getElementById('bon-oeffnen').addEventListener('click', () => {
  document.getElementById('bon-status').textContent = '';
  document.getElementById('bon-ergebnis').innerHTML = '';
  document.getElementById('bon-buchen').hidden = true;
  bonRahmen.hidden = false;
});
bonRahmen.addEventListener('click', e => { if (e.target === bonRahmen) schliesseAlle(); });
document.getElementById('bon-datei').addEventListener('change', async e => {
  const datei = e.target.files[0];
  e.target.value = '';
  if (!datei) return;
  const status = document.getElementById('bon-status');
  const ergebnisBox = document.getElementById('bon-ergebnis');
  ergebnisBox.innerHTML = '';
  document.getElementById('bon-buchen').hidden = true;
  try {
    status.textContent = '⏳ Erkennungsdaten werden geladen (nur beim ersten Mal, ca. 10 MB) …';
    await ladeTesseract();
    status.textContent = '⏳ Bon wird gelesen …';
    const erg = await Tesseract.recognize(datei, 'deu', {
      logger: m => { if (m.status === 'recognizing text') status.textContent = '⏳ Bon wird gelesen … ' + Math.round((m.progress || 0) * 100) + ' %'; }
    });
    bonPositionen = bonZeilenZuordnen(erg.data.text);
    if (!bonPositionen.length){
      status.textContent = '⚠️ Auf dem Foto konnte kein verwertbarer Text erkannt werden. Tipp: Bon flach, gerade und gut beleuchtet fotografieren.';
      return;
    }
    status.textContent = '✓ ' + bonPositionen.length + ' Zeilen erkannt. Bitte jede Zeile prüfen, die Zutat bei Bedarf korrigieren und dann buchen.';
    const alle = Object.keys(PREISE).slice().sort((a, b) => a.localeCompare(b, 'de'));
    ergebnisBox.innerHTML = bonPositionen.map((p, i) => {
      const vorschlaege = [...new Set([p.zutat].concat(p.vorschlaege))].filter(Boolean);
      const rest = alle.filter(n => !vorschlaege.includes(n));
      return `<div class="bon-zeile">
        <input type="checkbox" data-bon-check="${i}" ${p.zutat ? 'checked' : ''} aria-label="Zeile übernehmen">
        <span class="bon-text">${esc(p.text)}${p.preis != null ? ' <span class="bon-preis">' + euro(p.preis) + '</span>' : ''}</span>
        <select data-bon-zutat="${i}" aria-label="Zutat für diese Zeile">
          <option value="">– keine Zutat –</option>
          ${vorschlaege.map(n => `<option value="${esc(n)}"${n === p.zutat ? ' selected' : ''}>${esc(lagerAnzeigeName(n))} (Vorschlag)</option>`).join('')}
          ${rest.map(n => `<option value="${esc(n)}">${esc(lagerAnzeigeName(n))}</option>`).join('')}
        </select>
      </div>`;
    }).join('');
    document.getElementById('bon-buchen').hidden = false;
  } catch (fehler) {
    status.textContent = '⚠️ Die Texterkennung konnte nicht gestartet werden – für die Erkennungsdaten ist eine Verbindung nötig. Bitte später erneut versuchen.';
  }
});
document.getElementById('bon-buchen').addEventListener('click', () => {
  const auswahl = [];
  document.querySelectorAll('[data-bon-check]').forEach(cb => {
    if (!cb.checked) return;
    const sel = document.querySelector('[data-bon-zutat="' + cb.dataset.bonCheck + '"]');
    const name = sel ? sel.value : '';
    if (name) auswahl.push(name);
  });
  const status = document.getElementById('lager-status');
  if (!auswahl.length){
    schliesseAlle();
    if (status) status.textContent = 'Es war keine Position ausgewählt.';
    return;
  }
  /* Änderungs-Vorschau vor der Sammelbuchung (Punkt 32) */
  const zeilen = auswahl.map(name => {
    const pack = packungFuer(name);
    const anz = anzeigeMenge(pack.m, basisFamilie(name));
    return { titel: lagerAnzeigeName(name), detail: '+1 ' + pack.b + ' (' + zahl(anz.menge) + (anz.einheit ? ' ' + anz.einheit : '') + ')' };
  });
  zeigeVorschau('Vom Kassenbon ins Lager buchen', zeilen, () => {
    auswahl.forEach(name => {
      lagerSetzen(name, lagerBestand(name) + packungFuer(name).m);
      if (!mhdFuer(name)){ const v = mhdVorschlag(name); if (v) mhdSetzen(name, v); }
    });
    schliesseAlle(); zeigeLager(); zeigeListe(); zeigeBadge();
    if (status) status.textContent = '✓ ' + auswahl.length + ' Position' + (auswahl.length === 1 ? '' : 'en') + ' vom Kassenbon ins Lager gebucht (je 1 Packung; MHD-Vorschlag gesetzt, wo noch keins war).';
  });
});

/* ---------- Start ---------- */
wendeDesignAn();
zeigePlaner(); zeigeFilter(); zeigeSonderfilter(); zeigeRezepte(); zeigeListe(); zeigeBadge(); wechsleView('planer');
/* Aktuelle Angebote vom Server laden – bei Erfolg ersetzt die Datei die
   eingebaute Fallback-Kopie, bei Fehlern (offline) bleibt die Kopie aktiv. */
if (typeof fetch === 'function'){
  fetch('angebote.json', { cache: 'no-cache' })
    .then(r => { if (!r.ok) throw new Error('HTTP ' + r.status); return r.json(); })
    .then(d => {
      if (d && Array.isArray(d.angebote)){
        ANGEBOTE = d;
        zeigePlaner(); zeigeListe(); zeigeBadge();
      }
    })
    .catch(() => { /* Fallback-Kopie bleibt aktiv */ });
}
if ('serviceWorker' in navigator){
  window.addEventListener('load', () => navigator.serviceWorker.register('sw.js').catch(() => {}));
}
