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
const SEED_VERSION = 3;
const ALT_PRESET_IDS = ['b1','b2','b3','b4','b5','b6','b7','b8','b9','b10','b11'];

/* Zutaten bestimmten Gängen zuordnen (eigene Zuordnung) */
const ZUTAT_AUSNAHMEN = {
  'passierte tomaten':'Trockenwaren','gehackte tomaten':'Trockenwaren','tomatenmark':'Trockenwaren',
  'kokosmilch':'Trockenwaren','kichererbsen':'Trockenwaren','kidneybohnen':'Trockenwaren',
  'weiße bohnen':'Trockenwaren','mais':'Trockenwaren','oliven':'Trockenwaren','apfelmus':'Trockenwaren',
  'milchreis':'Trockenwaren','gemüsebrühe':'Trockenwaren','erdnussbutter':'Snacks & Süßes',
  'honig':'Snacks & Süßes','eisbergsalat':'Obst & Gemüse','frischkäse':'Milch & Käse',
  'paprikapulver':'Gewürze & Saucen','chiliflocken':'Gewürze & Saucen','chilipulver':'Gewürze & Saucen',
  'kürbiskerne':'Trockenwaren','kürbiskern':'Trockenwaren','tortilla-chips':'Snacks & Süßes'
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
  ['Trockenwaren', ['mehl','zucker','reis','nudel','spaghetti','penne','haferflocke','linse','couscous','bulgur','quinoa','backpulver','stärke','paniermehl','müsli','cornflakes','kakao','hefe','vanille','lasagne','tagliatelle','fusilli','rigatoni','farfalle','cannelloni','makkaroni','spätzle','mandel','walnuss','haselnuss','nüsse','pinienkern','sonnenblumenkern','kürbiskern','sesam','erdnuss','rosine','dattel','kokos','leinsamen','chiasamen','nori','gelatine','grieß','sauerkraut','polenta','hirse']]
];
function gangFuer(name){
  const n = (name || '').toLowerCase().trim();
  if (n === 'ei' || n.startsWith('ei ')) return 'Milch & Käse';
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
    schritte:'Paprika und Gurke in feine Streifen, Salat in Stücke schneiden.\nWraps dünn mit Frischkäse bestreichen.\nGemüse darauf verteilen, Seiten einschlagen und fest aufrollen.' },
  { id:'b12', name:'Overnight Oats mit Beeren', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🫐',
    zutaten:[ z(80,'g','Haferflocken'), z(200,'ml','Milch'), z(150,'g','Naturjoghurt'), z(1,'EL','Honig'), z(100,'g','Beeren'), z(20,'g','Walnüsse'), z(1,'EL','Chiasamen') ],
    schritte:'Haferflocken, Milch, Joghurt, Honig und Chiasamen in einer Schüssel verrühren.\nAbgedeckt über Nacht in den Kühlschrank stellen.\nAm Morgen mit Beeren und gehackten Walnüssen servieren.' },
  { id:'b13', name:'Joghurt-Bowl mit Knuspermüsli', kategorie:'Frühstück', zeit:5, portionen:2, icon:'🥣',
    zutaten:[ z(300,'g','Griechischer Joghurt'), z(60,'g','Knuspermüsli'), z(1,'Stück','Banane'), z(80,'g','Blaubeeren'), z(1,'EL','Honig') ],
    schritte:'Joghurt auf zwei Schüsseln verteilen.\nBanane in Scheiben schneiden und mit den Blaubeeren darauf anrichten.\nKnuspermüsli darüberstreuen und mit Honig beträufeln.' },
  { id:'b14', name:'Avocado-Brot mit Ei', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🥑',
    zutaten:[ z(4,'Scheiben','Vollkornbrot'), z(1,'Stück','Avocado'), z(2,'Stück','Eier'), z(0.5,'Stück','Zitrone'), z(1,'Prise','Salz'), z(1,'Prise','Chiliflocken') ],
    schritte:'Die Eier in kochendem Wasser etwa 7 Minuten wachsweich garen, abschrecken und pellen.\nAvocado mit einer Gabel zerdrücken, mit Zitronensaft und Salz würzen.\nBrot toasten, mit Avocado bestreichen und je ein halbiertes Ei darauflegen. Mit Chiliflocken bestreuen.' },
  { id:'b15', name:'Bircher Müsli', kategorie:'Frühstück', zeit:15, portionen:4, icon:'🍎',
    zutaten:[ z(150,'g','Haferflocken'), z(250,'ml','Milch'), z(200,'g','Naturjoghurt'), z(2,'Stück','Äpfel'), z(30,'g','Haselnüsse'), z(2,'EL','Honig'), z(0.5,'Stück','Zitrone') ],
    schritte:'Haferflocken mit Milch und Joghurt verrühren und mindestens 30 Minuten, besser über Nacht, quellen lassen.\nÄpfel grob reiben und mit Zitronensaft beträufeln.\nApfel, gehackte Haselnüsse und Honig unter das Müsli rühren.' },
  { id:'b16', name:'Käse-Schinken-Omelett', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍳',
    zutaten:[ z(4,'Stück','Eier'), z(50,'ml','Milch'), z(60,'g','Kochschinken'), z(40,'g','Geriebener Käse'), z(10,'g','Butter'), z(1,'EL','Schnittlauch') ],
    schritte:'Eier mit Milch und einer Prise Salz verquirlen.\nButter in einer Pfanne schmelzen, Eier hineingeben und bei mittlerer Hitze stocken lassen.\nSchinkenwürfel und Käse auf eine Hälfte geben, Omelett zusammenklappen und kurz weiterbraten. Mit Schnittlauch bestreuen.' },
  { id:'b17', name:'Beeren-Smoothie', kategorie:'Frühstück', zeit:5, portionen:2, icon:'🥤',
    zutaten:[ z(200,'g','Beeren'), z(1,'Stück','Banane'), z(250,'ml','Milch'), z(30,'g','Haferflocken'), z(1,'EL','Honig') ],
    schritte:'Alle Zutaten in einen Mixer geben.\nEtwa 1 Minute fein pürieren, bis der Smoothie cremig ist.\nIn Gläser füllen und sofort trinken.' },
  { id:'b18', name:'Quark mit Honig, Walnüssen & Birne', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🍐',
    zutaten:[ z(250,'g','Magerquark'), z(2,'EL','Honig'), z(30,'g','Walnüsse'), z(1,'Stück','Birne'), z(1,'TL','Zimt'), z(2,'EL','Milch') ],
    schritte:'Quark mit Milch und Zimt glatt rühren.\nBirne waschen und in Spalten oder Würfel schneiden.\nQuark in Schüsseln geben, Birne und grob gehackte Walnüsse darauf verteilen und mit Honig beträufeln.' },
  { id:'b19', name:'Bauernfrühstück', kategorie:'Frühstück', zeit:25, portionen:2, icon:'🥔',
    zutaten:[ z(400,'g','Kartoffeln'), z(3,'Stück','Eier'), z(60,'g','Speck'), z(1,'Stück','Zwiebel'), z(10,'g','Butter'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Scheiben schneiden und in Salzwasser etwa 8 Minuten vorkochen.\nSpeck und Zwiebel würfeln und in einer großen Pfanne knusprig braten, Kartoffeln dazugeben und goldbraun rösten.\nEier verquirlen, darüber gießen und stocken lassen. Mit Schnittlauch bestreuen.' },
  { id:'b20', name:'Spaghetti Bolognese', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🍝',
    zutaten:[ z(400,'g','Spaghetti'), z(400,'g','Rinderhack'), z(1,'Stück','Zwiebel'), z(2,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(2,'Zehen','Knoblauch'), z(400,'g','Passierte Tomaten'), z(1,'EL','Tomatenmark'), z(100,'ml','Rotwein'), z(2,'EL','Olivenöl'), z(40,'g','Parmesan') ],
    schritte:'Zwiebel, Karotten, Sellerie und Knoblauch fein würfeln und in Olivenöl andünsten.\nHackfleisch dazugeben und krümelig anbraten, Tomatenmark unterrühren und mit Rotwein ablöschen.\nPassierte Tomaten dazugeben, salzen und etwa 25 Minuten leise köcheln lassen.\nSpaghetti bissfest garen und mit der Soße und Parmesan servieren.' },
  { id:'b21', name:'Lasagne Bolognese', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🍝',
    zutaten:[ z(250,'g','Lasagneplatten'), z(500,'g','Rinderhack'), z(500,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(500,'ml','Milch'), z(40,'g','Butter'), z(40,'g','Mehl'), z(100,'g','Geriebener Käse'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch andünsten, Hack anbraten, passierte Tomaten dazugeben und 15 Minuten köcheln lassen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine cremige Béchamel entsteht. Mit Salz und Muskat würzen.\nHacksoße, Lasagneplatten und Béchamel abwechselnd in eine Auflaufform schichten, mit Käse abschließen.\nBei 200 °C etwa 35 Minuten backen und kurz ruhen lassen.' },
  { id:'b22', name:'Penne Arrabbiata', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌶️',
    zutaten:[ z(250,'g','Penne'), z(400,'g','Passierte Tomaten'), z(3,'Zehen','Knoblauch'), z(1,'Stück','Chili'), z(2,'EL','Olivenöl'), z(0.5,'Bund','Petersilie'), z(1,'Prise','Salz') ],
    schritte:'Knoblauch in Scheiben und Chili in feine Ringe schneiden, in Olivenöl kurz andünsten.\nPassierte Tomaten dazugeben, salzen und 12 Minuten köcheln lassen.\nPenne bissfest garen, in die Soße geben und kurz durchschwenken. Mit Petersilie servieren.' },
  { id:'b23', name:'Pasta mit Lachs & Spinat', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🐟',
    zutaten:[ z(250,'g','Tagliatelle'), z(250,'g','Lachsfilet'), z(200,'g','Blattspinat'), z(150,'ml','Sahne'), z(0.5,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(1,'EL','Olivenöl') ],
    schritte:'Tagliatelle in Salzwasser garen, etwas Nudelwasser aufheben.\nLachs in Würfel schneiden und in Olivenöl rundum kurz anbraten, Knoblauch dazugeben.\nSahne angießen, Spinat dazugeben und zusammenfallen lassen. Mit Zitronensaft und Salz abschmecken.\nNudeln unterheben und sofort servieren.' },
  { id:'b24', name:'Hähnchen-Curry mit Reis', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍛',
    zutaten:[ z(300,'g','Hähnchenbrust'), z(160,'g','Basmatireis'), z(400,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(1,'Stück','Zwiebel'), z(1,'Stück','Paprika'), z(10,'g','Ingwer'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis nach Packungsangabe garen.\nHähnchen in Stücke schneiden und in Öl anbraten, Zwiebel, Paprika und geriebenen Ingwer dazugeben.\nCurrypulver kurz mitrösten, Kokosmilch angießen und 12 Minuten köcheln lassen. Mit Salz abschmecken und auf dem Reis servieren.' },
  { id:'b25', name:'Gemüse-Curry mit Kokosmilch', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍛',
    zutaten:[ z(300,'g','Süßkartoffeln'), z(240,'g','Kichererbsen'), z(400,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(100,'g','Blattspinat'), z(1,'Stück','Zwiebel'), z(160,'g','Reis'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Süßkartoffeln schälen und würfeln, Zwiebel hacken.\nZwiebel in Öl andünsten, Currypulver einrühren, Kokosmilch und Süßkartoffeln dazugeben und 12 Minuten köcheln lassen.\nKichererbsen und Spinat unterrühren, weitere 3 Minuten garen und mit dem Reis servieren.' },
  { id:'b26', name:'Chili con Carne', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🌶️',
    zutaten:[ z(500,'g','Rinderhack'), z(240,'g','Kidneybohnen'), z(150,'g','Mais'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Paprika'), z(1,'Stück','Chili'), z(1,'TL','Kreuzkümmel'), z(1,'EL','Pflanzenöl') ],
    schritte:'Zwiebel, Paprika, Chili und Knoblauch klein schneiden und in Öl andünsten.\nHackfleisch dazugeben und kräftig anbraten.\nPassierte Tomaten, abgetropfte Bohnen und Mais dazugeben, mit Kreuzkümmel und Salz würzen und 20 Minuten köcheln lassen.' },
  { id:'b27', name:'Gefüllte Paprika mit Hackfleisch', kategorie:'Hauptgericht', zeit:50, portionen:2, icon:'🫑',
    zutaten:[ z(4,'Stück','Paprika'), z(300,'g','Rinderhack'), z(100,'g','Reis'), z(300,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(50,'g','Geriebener Käse'), z(1,'Prise','Salz') ],
    schritte:'Reis halb gar kochen. Paprika einen Deckel abschneiden und entkernen.\nHack mit Reis, gehackter Zwiebel und Salz mischen und in die Paprika füllen.\nPaprika in eine Form setzen, passierte Tomaten angießen, mit Käse bestreuen und bei 190 °C etwa 30 Minuten backen.' },
  { id:'b28', name:'Königsberger Klopse', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🍽️',
    zutaten:[ z(500,'g','Gemischtes Hackfleisch'), z(1,'Stück','Ei'), z(3,'EL','Paniermehl'), z(2,'EL','Kapern'), z(150,'ml','Sahne'), z(1,'Stück','Zitrone'), z(600,'g','Kartoffeln'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(700,'ml','Gemüsebrühe') ],
    schritte:'Hackfleisch mit Ei, Paniermehl und Salz verkneten und kleine Klopse formen.\nKlopse in der heißen Brühe etwa 15 Minuten ziehen lassen, herausnehmen und die Brühe aufheben.\nButter schmelzen, Mehl einrühren, mit Brühe und Sahne eine Soße kochen. Kapern und Zitronensaft dazugeben.\nKlopse in der Soße erwärmen und mit Salzkartoffeln servieren.' },
  { id:'b29', name:'Rindergulasch mit Spätzle', kategorie:'Hauptgericht', zeit:90, portionen:4, icon:'🥘',
    zutaten:[ z(600,'g','Rindfleisch'), z(3,'Stück','Zwiebeln'), z(2,'EL','Paprikapulver'), z(1,'EL','Tomatenmark'), z(150,'ml','Rotwein'), z(500,'ml','Gemüsebrühe'), z(400,'g','Spätzle'), z(2,'EL','Pflanzenöl') ],
    schritte:'Rindfleisch in Würfel schneiden und in Öl portionsweise scharf anbraten.\nZwiebeln würfeln, dazugeben und glasig dünsten. Paprikapulver und Tomatenmark einrühren, mit Rotwein ablöschen.\nBrühe angießen und zugedeckt etwa 75 Minuten schmoren, bis das Fleisch weich ist. Mit Salz abschmecken.\nSpätzle nach Packungsangabe garen und dazu servieren.' },
  { id:'b30', name:'Schnitzel mit Bratkartoffeln', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🍽️',
    zutaten:[ z(2,'Stück','Schweineschnitzel'), z(500,'g','Kartoffeln'), z(50,'g','Mehl'), z(2,'Stück','Eier'), z(80,'g','Paniermehl'), z(1,'Stück','Zitrone'), z(3,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Scheiben schneiden, vorkochen und in wenig Öl knusprig braten, salzen.\nSchnitzel flach klopfen, salzen und nacheinander in Mehl, verquirltem Ei und Paniermehl wenden.\nIn heißem Öl von jeder Seite etwa 3 Minuten goldbraun braten. Mit Zitrone und Bratkartoffeln servieren.' },
  { id:'b31', name:'Frikadellen mit Kartoffelpüree', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    zutaten:[ z(400,'g','Gemischtes Hackfleisch'), z(600,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(1,'Stück','Ei'), z(2,'EL','Paniermehl'), z(80,'ml','Milch'), z(20,'g','Butter'), z(1,'Prise','Muskat'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen, in Salzwasser weich kochen und mit Milch, Butter und Muskat zu Püree stampfen.\nHackfleisch mit gehackter Zwiebel, Ei, Paniermehl und Salz verkneten und Frikadellen formen.\nIn Öl von jeder Seite etwa 5 Minuten braten und mit dem Püree servieren.' },
  { id:'b32', name:'Bratwurst mit Sauerkraut', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🌭',
    zutaten:[ z(4,'Stück','Bratwurst'), z(400,'g','Sauerkraut'), z(400,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(2,'EL','Senf'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen.\nSauerkraut mit der gehackten Zwiebel in einem Topf etwa 15 Minuten erwärmen.\nBratwürste in wenig Öl rundum braun braten und mit Kartoffeln, Sauerkraut und Senf servieren.' },
  { id:'b33', name:'Fischstäbchen mit Kartoffeln & Erbsen', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🐟',
    zutaten:[ z(300,'g','Seelachsfilet'), z(50,'g','Mehl'), z(1,'Stück','Ei'), z(80,'g','Paniermehl'), z(500,'g','Kartoffeln'), z(150,'g','Erbsen'), z(1,'Stück','Zitrone'), z(3,'EL','Mayonnaise'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen, Erbsen in den letzten 5 Minuten mitgaren.\nFisch in Stäbchen schneiden, salzen und in Mehl, Ei und Paniermehl panieren.\nIn Öl goldbraun braten und mit Kartoffeln, Erbsen, Zitrone und Mayonnaise servieren.' },
  { id:'b34', name:'Thunfisch-Pasta mit Tomaten', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    zutaten:[ z(250,'g','Penne'), z(1,'Dose','Thunfisch'), z(300,'g','Passierte Tomaten'), z(50,'g','Oliven'), z(1,'EL','Kapern'), z(1,'Stück','Zwiebel'), z(1,'EL','Olivenöl') ],
    schritte:'Penne in Salzwasser bissfest garen.\nZwiebel würfeln und in Olivenöl andünsten, passierte Tomaten dazugeben und 8 Minuten köcheln lassen.\nThunfisch, Oliven und Kapern unterrühren, kurz erwärmen und mit den Nudeln mischen.' },
  { id:'b35', name:'Pizza Margherita', kategorie:'Hauptgericht', zeit:75, portionen:2, icon:'🍕',
    zutaten:[ z(300,'g','Mehl'), z(1,'Packung','Trockenhefe'), z(200,'g','Passierte Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(2,'EL','Olivenöl'), z(1,'TL','Salz') ],
    schritte:'Mehl, Hefe, Salz, 180 ml lauwarmes Wasser und Olivenöl zu einem Teig kneten und 45 Minuten gehen lassen.\nTeig dünn ausrollen, mit passierten Tomaten bestreichen und mit Mozzarellascheiben belegen.\nBei 250 °C etwa 10 Minuten knusprig backen und mit Basilikum servieren.' },
  { id:'b36', name:'Flammkuchen mit Zwiebeln & Speck', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍕',
    zutaten:[ z(250,'g','Mehl'), z(200,'g','Schmand'), z(2,'Stück','Zwiebeln'), z(100,'g','Speck'), z(2,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Mehl mit 125 ml Wasser, Öl und Salz zu einem Teig kneten und sehr dünn ausrollen.\nSchmand auf dem Teig verstreichen.\nZwiebeln in feine Ringe und Speck in Streifen schneiden, darauf verteilen.\nBei 250 °C etwa 10 Minuten backen, bis der Rand knusprig ist.' },
  { id:'b37', name:'Hähnchen-Quesadillas', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌮',
    zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(250,'g','Hähnchenbrust'), z(100,'g','Geriebener Käse'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(100,'g','Mais'), z(1,'EL','Pflanzenöl') ],
    schritte:'Hähnchen in kleine Stücke schneiden und in Öl durchbraten, Paprika und Zwiebel kurz mitbraten.\nDie Mischung mit Mais auf den Wraps verteilen, Käse darüberstreuen und Wraps zusammenklappen.\nIn einer trockenen Pfanne von beiden Seiten knusprig rösten, bis der Käse schmilzt.' },
  { id:'b38', name:'Hackfleisch-Wraps', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌯',
    zutaten:[ z(4,'Stück','Tortilla-Wraps'), z(300,'g','Rinderhack'), z(100,'g','Eisbergsalat'), z(2,'Stück','Tomaten'), z(80,'g','Geriebener Käse'), z(100,'g','Schmand'), z(1,'TL','Paprikapulver') ],
    schritte:'Hackfleisch in einer Pfanne krümelig anbraten und mit Paprikapulver und Salz würzen.\nWraps kurz erwärmen und mit Schmand bestreichen.\nHack, Salatstreifen, Tomatenwürfel und Käse darauf verteilen, einrollen und servieren.' },
  { id:'b39', name:'Gebratene Nudeln mit Gemüse', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍜',
    zutaten:[ z(200,'g','Mie-Nudeln'), z(1,'Stück','Paprika'), z(2,'Stück','Karotten'), z(3,'Stück','Frühlingszwiebeln'), z(4,'EL','Sojasoße'), z(2,'Stück','Eier'), z(2,'EL','Pflanzenöl'), z(10,'g','Ingwer') ],
    schritte:'Nudeln nach Packungsangabe garen und abtropfen lassen.\nPaprika und Karotten in feine Streifen schneiden und in heißem Öl kräftig anbraten, geriebenen Ingwer dazugeben.\nNudeln und Sojasoße unterrühren, verquirlte Eier dazugeben und unter Rühren stocken lassen. Mit Frühlingszwiebelringen servieren.' },
  { id:'b40', name:'Gebratener Reis mit Ei & Gemüse', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍚',
    zutaten:[ z(200,'g','Reis'), z(2,'Stück','Eier'), z(100,'g','Erbsen'), z(1,'Stück','Karotte'), z(2,'Stück','Frühlingszwiebeln'), z(3,'EL','Sojasoße'), z(2,'EL','Pflanzenöl') ],
    schritte:'Reis garen und am besten etwas auskühlen lassen.\nKarotte fein würfeln und in Öl anbraten, Erbsen und Reis dazugeben und kräftig weiterbraten.\nEier verquirlen, darüber gießen und unter Rühren stocken lassen. Mit Sojasoße und Frühlingszwiebeln abschmecken.' },
  { id:'b41', name:'Reisnudelpfanne mit Erdnusssoße', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥜',
    zutaten:[ z(200,'g','Reisnudeln'), z(200,'g','Hähnchenbrust'), z(2,'EL','Erdnussbutter'), z(2,'EL','Sojasoße'), z(1,'Stück','Limette'), z(1,'Stück','Paprika'), z(1,'Stück','Karotte'), z(30,'g','Erdnüsse'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reisnudeln mit heißem Wasser übergießen und nach Packungsangabe ziehen lassen.\nErdnussbutter mit Sojasoße, Limettensaft und etwas warmem Wasser zu einer Soße verrühren.\nHähnchen, Paprika und Karotte in Streifen in Öl anbraten, Nudeln und Soße unterheben. Mit gehackten Erdnüssen servieren.' },
  { id:'b42', name:'Ramen mit Hähnchen & Ei', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍜',
    zutaten:[ z(180,'g','Ramen-Nudeln'), z(200,'g','Hähnchenbrust'), z(2,'Stück','Eier'), z(2,'Stück','Frühlingszwiebeln'), z(10,'g','Ingwer'), z(3,'EL','Sojasoße'), z(800,'ml','Gemüsebrühe'), z(80,'g','Mais'), z(60,'g','Blattspinat') ],
    schritte:'Eier etwa 7 Minuten wachsweich kochen, pellen und halbieren.\nHähnchen in der Brühe mit Ingwer und Sojasoße etwa 10 Minuten gar ziehen lassen, herausnehmen und in Scheiben schneiden.\nNudeln, Mais und Spinat in der Brühe garen. Alles in Schüsseln anrichten und mit Ei und Frühlingszwiebeln toppen.' },
  { id:'b43', name:'Quinoa-Bowl mit Hummus', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥗',
    zutaten:[ z(160,'g','Quinoa'), z(200,'g','Kichererbsen'), z(1,'Stück','Avocado'), z(2,'Stück','Tomaten'), z(0.5,'Stück','Gurke'), z(100,'g','Hummus'), z(1,'Stück','Zitrone'), z(1,'EL','Olivenöl') ],
    schritte:'Quinoa nach Packungsangabe in Salzwasser garen.\nKichererbsen abspülen und in Olivenöl mit etwas Salz kurz anrösten.\nTomaten und Gurke würfeln. Alles in Schüsseln anrichten, Avocado darauf geben und mit Hummus und Zitronensaft servieren.' },
  { id:'b44', name:'Falafel-Wraps mit Joghurtsoße', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🧆',
    zutaten:[ z(240,'g','Kichererbsen'), z(4,'Stück','Tortilla-Wraps'), z(150,'g','Naturjoghurt'), z(2,'Stück','Tomaten'), z(80,'g','Eisbergsalat'), z(1,'Stück','Zwiebel'), z(1,'TL','Kreuzkümmel'), z(2,'EL','Mehl'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kichererbsen mit Zwiebel, Mehl, Kreuzkümmel und Salz grob pürieren und kleine Bällchen formen.\nFalafel in Öl rundum goldbraun braten.\nWraps mit Joghurt bestreichen, mit Salat, Tomaten und Falafel füllen und einrollen.' },
  { id:'b45', name:'Kichererbsen-Curry mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍛',
    zutaten:[ z(480,'g','Kichererbsen'), z(400,'g','Passierte Tomaten'), z(200,'ml','Kokosmilch'), z(2,'EL','Currypulver'), z(1,'Stück','Zwiebel'), z(160,'g','Reis'), z(80,'g','Blattspinat'), z(1,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Zwiebel hacken und in Öl andünsten, Currypulver kurz mitrösten.\nPassierte Tomaten und Kokosmilch dazugeben, Kichererbsen unterrühren und 12 Minuten köcheln lassen.\nSpinat unterheben, mit Salz abschmecken und auf dem Reis servieren.' },
  { id:'b46', name:'Rotes Linsen-Dal mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍲',
    zutaten:[ z(200,'g','Rote Linsen'), z(300,'ml','Kokosmilch'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(10,'g','Ingwer'), z(1,'EL','Currypulver'), z(160,'g','Reis'), z(1,'Stück','Limette') ],
    schritte:'Reis garen. Zwiebel, Knoblauch und Ingwer fein hacken und in etwas Öl andünsten.\nLinsen, Currypulver, Kokosmilch und 300 ml Wasser dazugeben und etwa 15 Minuten köcheln lassen, bis die Linsen weich sind.\nMit Salz und Limettensaft abschmecken und auf dem Reis servieren.' },
  { id:'b47', name:'Kartoffelgratin', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🥔',
    zutaten:[ z(800,'g','Kartoffeln'), z(250,'ml','Sahne'), z(150,'ml','Milch'), z(80,'g','Geriebener Käse'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Muskat'), z(10,'g','Butter') ],
    schritte:'Kartoffeln schälen und in dünne Scheiben schneiden.\nScheiben in eine gefettete Auflaufform schichten, jede Lage leicht salzen.\nSahne und Milch mit Knoblauch und Muskat verrühren, darübergießen und mit Käse bestreuen.\nBei 190 °C etwa 45 Minuten backen, bis die Kartoffeln weich sind.' },
  { id:'b48', name:'Ofengemüse mit Feta', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🥘',
    zutaten:[ z(400,'g','Kartoffeln'), z(1,'Stück','Zucchini'), z(2,'Stück','Paprika'), z(1,'Stück','Rote Zwiebel'), z(150,'g','Feta'), z(3,'EL','Olivenöl'), z(1,'TL','Oregano'), z(1,'Prise','Salz') ],
    schritte:'Backofen auf 200 °C vorheizen. Gemüse und Kartoffeln in Stücke schneiden.\nMit Olivenöl, Oregano und Salz mischen und auf einem Blech etwa 25 Minuten backen.\nFeta darüber bröckeln und weitere 8 Minuten backen, bis er leicht bräunt.' },
  { id:'b49', name:'Gnocchi-Pfanne mit Tomaten & Mozzarella', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    zutaten:[ z(500,'g','Gnocchi'), z(3,'Stück','Tomaten'), z(125,'g','Mozzarella'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl'), z(1,'Zehen','Knoblauch') ],
    schritte:'Gnocchi in einer Pfanne mit Olivenöl goldbraun anbraten.\nTomaten würfeln und mit dem Knoblauch dazugeben, kurz schmoren lassen.\nMozzarella in Stücken darauf verteilen, Deckel auflegen und schmelzen lassen. Mit Basilikum servieren.' },
  { id:'b50', name:'Spinat-Lasagne', kategorie:'Hauptgericht', zeit:55, portionen:4, icon:'🍝',
    zutaten:[ z(200,'g','Lasagneplatten'), z(500,'g','Blattspinat'), z(250,'g','Ricotta'), z(400,'g','Passierte Tomaten'), z(80,'g','Geriebener Käse'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch') ],
    schritte:'Zwiebel und Knoblauch andünsten, Spinat dazugeben und zusammenfallen lassen. Ricotta unterrühren und salzen.\nSpinatmasse, Lasagneplatten und passierte Tomaten abwechselnd in eine Auflaufform schichten.\nMit Käse bestreuen und bei 200 °C etwa 30 Minuten backen.' },
  { id:'b51', name:'Mac and Cheese', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🧀',
    zutaten:[ z(250,'g','Makkaroni'), z(300,'ml','Milch'), z(150,'g','Cheddar'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(1,'Prise','Muskat') ],
    schritte:'Makkaroni in Salzwasser bissfest garen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine cremige Soße entsteht.\nGeraspelten Cheddar unterrühren und schmelzen lassen, mit Salz und Muskat würzen. Nudeln unterheben und sofort servieren.' },
  { id:'b52', name:'Champignon-Risotto', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🍄',
    zutaten:[ z(200,'g','Risottoreis'), z(250,'g','Champignons'), z(1,'Stück','Zwiebel'), z(700,'ml','Gemüsebrühe'), z(40,'g','Parmesan'), z(20,'g','Butter'), z(100,'ml','Weißwein'), z(1,'EL','Olivenöl') ],
    schritte:'Champignons in Scheiben schneiden und in Olivenöl anbraten, herausnehmen.\nZwiebel würfeln, andünsten, Reis dazugeben und glasig rösten. Mit Weißwein ablöschen.\nBrühe nach und nach dazugeben und unter Rühren etwa 20 Minuten garen. Champignons, Butter und Parmesan unterrühren.' },
  { id:'b53', name:'Spanische Reispfanne mit Hähnchen', kategorie:'Hauptgericht', zeit:45, portionen:4, icon:'🥘',
    zutaten:[ z(300,'g','Reis'), z(300,'g','Hähnchenbrust'), z(2,'Stück','Paprika'), z(150,'g','Erbsen'), z(2,'Stück','Tomaten'), z(700,'ml','Gemüsebrühe'), z(2,'TL','Paprikapulver'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Zitrone'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in Stücke schneiden und in Olivenöl anbraten, herausnehmen.\nPaprika und Knoblauch andünsten, Reis und Paprikapulver einrühren, Brühe und gewürfelte Tomaten dazugeben.\nHähnchen wieder dazugeben und alles etwa 20 Minuten zugedeckt garen. Erbsen in den letzten 5 Minuten unterrühren und mit Zitrone servieren.' },
  { id:'b54', name:'Geschnetzeltes mit Spätzle', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    zutaten:[ z(300,'g','Schweinefilet'), z(300,'g','Spätzle'), z(200,'g','Champignons'), z(200,'ml','Sahne'), z(1,'Stück','Zwiebel'), z(1,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Schweinefilet in Streifen schneiden und in heißem Öl scharf anbraten, herausnehmen.\nChampignons und Zwiebel in der Pfanne anbraten, Sahne angießen und kurz einköcheln lassen.\nFleisch wieder dazugeben, salzen und mit frisch gekochten Spätzle servieren.' },
  { id:'b55', name:'Linsen mit Spätzle', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🍽️',
    zutaten:[ z(250,'g','Braune Linsen'), z(400,'g','Spätzle'), z(2,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(1,'Stück','Zwiebel'), z(80,'g','Speck'), z(2,'EL','Essig'), z(1,'EL','Pflanzenöl') ],
    schritte:'Linsen in Wasser ohne Salz etwa 25 Minuten weich garen.\nSpeck, Zwiebel, Karotten und Sellerie würfeln und in Öl andünsten.\nLinsen mit etwas Kochwasser dazugeben, mit Essig und Salz abschmecken. Spätzle garen und dazu servieren.' },
  { id:'b56', name:'Maultaschen mit Zwiebelbutter', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🥟',
    zutaten:[ z(400,'g','Maultaschen'), z(2,'Stück','Zwiebeln'), z(30,'g','Butter'), z(200,'ml','Gemüsebrühe') ],
    schritte:'Maultaschen in der heißen Brühe nach Packungsangabe gar ziehen lassen.\nZwiebeln in Ringe schneiden und in Butter langsam goldbraun rösten.\nMaultaschen abtropfen lassen, auf Teller geben und die Zwiebelbutter darüber verteilen.' },
  { id:'b57', name:'Shakshuka', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍳',
    zutaten:[ z(400,'g','Gehackte Tomaten'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(4,'Stück','Eier'), z(1,'TL','Kreuzkümmel'), z(80,'g','Feta'), z(0.5,'Bund','Petersilie'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Paprika in Streifen in Olivenöl andünsten.\nGehackte Tomaten und Kreuzkümmel dazugeben, salzen und 10 Minuten köcheln lassen.\nMulden in die Soße drücken, je ein Ei hineingleiten lassen und zugedeckt etwa 7 Minuten stocken lassen. Mit Feta und Petersilie servieren.' },
  { id:'b58', name:'Kartoffelsuppe mit Würstchen', kategorie:'Suppe', zeit:35, portionen:4, icon:'🍲',
    zutaten:[ z(700,'g','Kartoffeln'), z(4,'Stück','Wiener Würstchen'), z(2,'Stück','Karotten'), z(1,'Stück','Lauch'), z(1000,'ml','Gemüsebrühe'), z(1,'Bund','Petersilie') ],
    schritte:'Kartoffeln und Karotten würfeln, Lauch in Ringe schneiden.\nGemüse in der Brühe etwa 20 Minuten weich kochen, einen Teil grob zerstampfen, damit die Suppe sämig wird.\nWürstchen in Scheiben dazugeben, kurz erwärmen und mit Petersilie servieren.' },
  { id:'b59', name:'Tomatensuppe mit Reis', kategorie:'Suppe', zeit:25, portionen:2, icon:'🍅',
    zutaten:[ z(800,'g','Gehackte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(100,'ml','Sahne'), z(60,'g','Reis'), z(1,'Bund','Basilikum'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch in Olivenöl andünsten.\nTomaten und 200 ml Wasser dazugeben, Reis einrühren und etwa 15 Minuten köcheln lassen, bis der Reis gar ist.\nSuppe fein pürieren, Sahne unterrühren und mit Basilikum servieren.' },
  { id:'b60', name:'Kürbiscremesuppe', kategorie:'Suppe', zeit:35, portionen:4, icon:'🎃',
    zutaten:[ z(800,'g','Kürbis'), z(1,'Stück','Zwiebel'), z(15,'g','Ingwer'), z(200,'ml','Kokosmilch'), z(600,'ml','Gemüsebrühe'), z(2,'EL','Kürbiskerne'), z(1,'EL','Pflanzenöl') ],
    schritte:'Kürbis entkernen und in Stücke schneiden, Zwiebel und Ingwer hacken.\nAlles in Öl andünsten, Brühe angießen und etwa 20 Minuten weich kochen.\nFein pürieren, Kokosmilch unterrühren und mit gerösteten Kürbiskernen servieren.' },
  { id:'b61', name:'Hühnersuppe mit Nudeln', kategorie:'Suppe', zeit:50, portionen:4, icon:'🍲',
    zutaten:[ z(300,'g','Hähnchenbrust'), z(100,'g','Suppennudeln'), z(3,'Stück','Karotten'), z(1,'Stück','Sellerie'), z(1,'Stück','Lauch'), z(1200,'ml','Gemüsebrühe'), z(1,'Bund','Petersilie') ],
    schritte:'Hähnchen in der Brühe etwa 20 Minuten garen, herausnehmen und in Stücke zupfen.\nKarotten, Sellerie und Lauch klein schneiden und in der Brühe etwa 12 Minuten garen.\nSuppennudeln und Hähnchen dazugeben, noch 5 Minuten ziehen lassen und mit Petersilie servieren.' },
  { id:'b62', name:'Erbseneintopf mit Speck', kategorie:'Suppe', zeit:45, portionen:4, icon:'🍲',
    zutaten:[ z(300,'g','Erbsen'), z(300,'g','Kartoffeln'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(900,'ml','Gemüsebrühe'), z(1,'Prise','Salz') ],
    schritte:'Speck und Zwiebel würfeln und in einem Topf anbraten.\nKartoffelwürfel, Erbsen und Brühe dazugeben und etwa 30 Minuten köcheln lassen.\nEinen Teil der Suppe zerstampfen, mit Salz abschmecken und servieren.' },
  { id:'b63', name:'Zwiebelsuppe mit Käsebrot', kategorie:'Suppe', zeit:40, portionen:2, icon:'🧅',
    zutaten:[ z(500,'g','Zwiebeln'), z(700,'ml','Gemüsebrühe'), z(100,'ml','Weißwein'), z(2,'Scheiben','Weißbrot'), z(60,'g','Geriebener Käse'), z(20,'g','Butter') ],
    schritte:'Zwiebeln in Ringe schneiden und in Butter langsam etwa 15 Minuten dunkel rösten.\nMit Weißwein ablöschen, Brühe angießen und 10 Minuten köcheln lassen.\nSuppe in ofenfeste Schüsseln füllen, Brot darauflegen, mit Käse bestreuen und kurz überbacken.' },
  { id:'b64', name:'Brokkolicremesuppe', kategorie:'Suppe', zeit:25, portionen:2, icon:'🥦',
    zutaten:[ z(400,'g','Brokkoli'), z(150,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(100,'ml','Sahne'), z(500,'ml','Gemüsebrühe'), z(1,'Prise','Muskat') ],
    schritte:'Zwiebel würfeln und andünsten, Kartoffelwürfel und Brühe dazugeben und 10 Minuten kochen.\nBrokkoliröschen dazugeben und weitere 6 Minuten garen.\nAlles pürieren, Sahne unterrühren und mit Muskat und Salz abschmecken.' },
  { id:'b65', name:'Caesar Salad mit Hähnchen', kategorie:'Salat', zeit:25, portionen:2, icon:'🥗',
    zutaten:[ z(250,'g','Hähnchenbrust'), z(1,'Stück','Römersalat'), z(30,'g','Parmesan'), z(2,'Scheiben','Weißbrot'), z(100,'g','Naturjoghurt'), z(0.5,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in Streifen schneiden, in Olivenöl durchbraten und würzen.\nBrot würfeln und in der Pfanne knusprig rösten.\nJoghurt mit Zitronensaft, geriebenem Knoblauch und Salz zu einem Dressing verrühren.\nSalatblätter mit Dressing mischen, Hähnchen, Brotwürfel und Parmesanspäne darauf anrichten.' },
  { id:'b66', name:'Nudelsalat mit Pesto', kategorie:'Salat', zeit:20, portionen:4, icon:'🥗',
    zutaten:[ z(300,'g','Fusilli'), z(100,'g','Pesto'), z(200,'g','Kirschtomaten'), z(125,'g','Mozzarella'), z(60,'g','Rucola'), z(1,'EL','Olivenöl') ],
    schritte:'Fusilli in Salzwasser garen, abgießen und etwas abkühlen lassen.\nNudeln mit Pesto und Olivenöl mischen.\nHalbierte Kirschtomaten, Mozzarellastücke und Rucola unterheben und kurz ziehen lassen.' },
  { id:'b67', name:'Schwäbischer Kartoffelsalat', kategorie:'Salat', zeit:35, portionen:4, icon:'🥗',
    zutaten:[ z(800,'g','Kartoffeln'), z(150,'ml','Gemüsebrühe'), z(1,'Stück','Zwiebel'), z(3,'EL','Essig'), z(1,'EL','Senf'), z(4,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln in der Schale garen, noch warm pellen und in Scheiben schneiden.\nBrühe mit gehackter Zwiebel, Essig, Senf, Öl und Salz verrühren und warm über die Kartoffeln gießen.\nMindestens 30 Minuten ziehen lassen und lauwarm servieren.' },
  { id:'b68', name:'Couscous-Salat mit Feta', kategorie:'Salat', zeit:20, portionen:2, icon:'🥗',
    zutaten:[ z(180,'g','Couscous'), z(120,'g','Feta'), z(1,'Stück','Gurke'), z(2,'Stück','Tomaten'), z(1,'Stück','Paprika'), z(1,'Bund','Petersilie'), z(1,'Stück','Zitrone'), z(3,'EL','Olivenöl') ],
    schritte:'Couscous mit heißem Wasser übergießen und 5 Minuten quellen lassen, dann mit einer Gabel auflockern.\nGurke, Tomaten und Paprika klein würfeln, Petersilie hacken.\nAlles mit Couscous, Zitronensaft und Olivenöl mischen und den Feta darüber bröckeln.' },
  { id:'b69', name:'Thunfischsalat mit Bohnen', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    zutaten:[ z(1,'Dose','Thunfisch'), z(240,'g','Weiße Bohnen'), z(1,'Stück','Rote Zwiebel'), z(2,'Stück','Tomaten'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Zitrone'), z(2,'EL','Olivenöl') ],
    schritte:'Bohnen abspülen und abtropfen lassen, Thunfisch abtropfen und zerpflücken.\nRote Zwiebel in feine Ringe und Tomaten in Stücke schneiden.\nAlles in einer Schüssel mit Zitronensaft, Olivenöl, Salz und Petersilie mischen.' },
  { id:'b70', name:'Rote-Bete-Salat mit Feta & Walnüssen', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    zutaten:[ z(300,'g','Rote Bete'), z(100,'g','Feta'), z(30,'g','Walnüsse'), z(50,'g','Rucola'), z(1,'EL','Honig'), z(1,'EL','Balsamico-Essig'), z(2,'EL','Olivenöl') ],
    schritte:'Rote Bete in Scheiben oder Würfel schneiden und auf dem Rucola anrichten.\nFeta darüber bröckeln und Walnüsse darüberstreuen.\nHonig, Balsamico-Essig, Olivenöl und Salz zu einem Dressing verrühren und darüberträufeln.' },
  { id:'b71', name:'Bruschetta mit Tomaten', kategorie:'Snack', zeit:15, portionen:2, icon:'🍅',
    zutaten:[ z(1,'Stück','Ciabatta'), z(3,'Stück','Tomaten'), z(1,'Zehen','Knoblauch'), z(1,'Bund','Basilikum'), z(2,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Tomaten klein würfeln, mit gehacktem Basilikum, Olivenöl und Salz mischen und kurz ziehen lassen.\nCiabattascheiben rösten und mit der Knoblauchzehe einreiben.\nTomatenmischung auf den Broten verteilen und sofort servieren.' },
  { id:'b72', name:'Hummus mit Gemüsesticks', kategorie:'Snack', zeit:15, portionen:2, icon:'🥕',
    zutaten:[ z(240,'g','Kichererbsen'), z(2,'EL','Tahini'), z(1,'Stück','Zitrone'), z(1,'Zehen','Knoblauch'), z(2,'Stück','Karotten'), z(1,'Stück','Gurke'), z(1,'Stück','Paprika'), z(1,'EL','Olivenöl') ],
    schritte:'Kichererbsen mit Tahini, Zitronensaft, Knoblauch, Salz und etwas kaltem Wasser cremig pürieren.\nKarotten, Gurke und Paprika in Stifte schneiden.\nHummus in eine Schale geben, mit Olivenöl beträufeln und mit den Gemüsesticks servieren.' },
  { id:'b73', name:'Herzhafte Käse-Muffins', kategorie:'Snack', zeit:35, portionen:4, icon:'🧁',
    zutaten:[ z(250,'g','Mehl'), z(2,'TL','Backpulver'), z(2,'Stück','Eier'), z(150,'ml','Milch'), z(100,'g','Geriebener Käse'), z(1,'Stück','Lauch'), z(60,'ml','Pflanzenöl') ],
    schritte:'Lauch in feine Ringe schneiden und kurz andünsten.\nMehl, Backpulver, Eier, Milch und Öl zu einem Teig verrühren, Käse und Lauch unterheben.\nTeig in Muffinförmchen füllen und bei 180 °C etwa 20 Minuten backen.' },
  { id:'b74', name:'Energiebällchen mit Datteln', kategorie:'Snack', zeit:15, portionen:4, icon:'🍬',
    zutaten:[ z(150,'g','Datteln'), z(100,'g','Haferflocken'), z(2,'EL','Erdnussbutter'), z(1,'EL','Kakao'), z(30,'g','Kokosraspel') ],
    schritte:'Datteln entsteinen und mit Haferflocken, Erdnussbutter und Kakao im Mixer zu einer klebrigen Masse verarbeiten.\nAus der Masse kleine Bällchen formen.\nBällchen in Kokosraspeln wälzen und kalt stellen.' },
  { id:'b75', name:'Kartoffelecken mit Kräuterdip', kategorie:'Snack', zeit:40, portionen:2, icon:'🍟',
    zutaten:[ z(600,'g','Kartoffeln'), z(1,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl'), z(150,'g','Schmand'), z(1,'EL','Schnittlauch'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln in Spalten schneiden, mit Öl, Paprikapulver und Salz mischen.\nAuf einem Blech bei 200 °C etwa 30 Minuten knusprig backen.\nSchmand mit Schnittlauch, geriebenem Knoblauch und Salz verrühren und als Dip dazu servieren.' },
  { id:'b76', name:'Schokoladen-Brownies', kategorie:'Dessert', zeit:40, portionen:4, icon:'🍫',
    zutaten:[ z(200,'g','Zartbitterschokolade'), z(120,'g','Butter'), z(150,'g','Zucker'), z(3,'Stück','Eier'), z(90,'g','Mehl'), z(2,'EL','Kakao'), z(50,'g','Walnüsse') ],
    schritte:'Schokolade mit Butter über einem Wasserbad schmelzen und etwas abkühlen lassen.\nEier und Zucker schaumig schlagen, Schokoladenmasse unterrühren, dann Mehl, Kakao und gehackte Walnüsse unterheben.\nIn eine gefettete Form geben und bei 180 °C etwa 22 Minuten backen – innen dürfen die Brownies noch saftig sein.' },
  { id:'b77', name:'Einfacher Apfelkuchen', kategorie:'Dessert', zeit:60, portionen:4, icon:'🥧',
    zutaten:[ z(4,'Stück','Äpfel'), z(250,'g','Mehl'), z(150,'g','Zucker'), z(125,'g','Butter'), z(2,'Stück','Eier'), z(2,'TL','Backpulver'), z(1,'TL','Zimt'), z(50,'ml','Milch') ],
    schritte:'Butter, Zucker und Eier schaumig rühren. Mehl mit Backpulver mischen und mit der Milch unterrühren.\nÄpfel schälen, in Spalten schneiden und auf dem Teig in einer gefetteten Springform verteilen, mit Zimt bestreuen.\nBei 180 °C etwa 40 Minuten goldbraun backen.' },
  { id:'b78', name:'Tiramisu (einfach)', kategorie:'Dessert', zeit:30, portionen:4, icon:'🍰',
    zutaten:[ z(250,'g','Mascarpone'), z(200,'ml','Sahne'), z(200,'g','Löffelbiskuits'), z(200,'ml','Kaffee'), z(60,'g','Zucker'), z(1,'EL','Kakao') ],
    schritte:'Sahne steif schlagen. Mascarpone mit Zucker glatt rühren und die Sahne unterheben.\nLöffelbiskuits kurz in kalten Kaffee tauchen und eine Form damit auslegen.\nDie Hälfte der Creme darauf verteilen, eine zweite Schicht Biskuits und Creme folgen lassen. Mit Kakao bestäuben und mindestens 2 Stunden kalt stellen.' },
  { id:'b79', name:'Panna Cotta mit Beeren', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍮',
    zutaten:[ z(400,'ml','Sahne'), z(50,'g','Zucker'), z(1,'Packung','Gelatine'), z(1,'Packung','Vanillezucker'), z(200,'g','Beeren') ],
    schritte:'Sahne mit Zucker und Vanillezucker aufkochen und vom Herd nehmen.\nGelatine nach Packungsangabe einweichen, ausdrücken und in der heißen Sahne auflösen.\nIn Gläser füllen und mindestens 3 Stunden kalt stellen. Mit Beeren servieren.' },
  { id:'b80', name:'Milchreis mit Kirschen', kategorie:'Dessert', zeit:35, portionen:2, icon:'🍒',
    zutaten:[ z(125,'g','Milchreis'), z(600,'ml','Milch'), z(2,'EL','Zucker'), z(200,'g','Kirschen'), z(1,'TL','Zimt') ],
    schritte:'Milch aufkochen, Milchreis und Zucker einrühren.\nBei kleiner Hitze etwa 25 Minuten quellen lassen und immer wieder umrühren.\nMit warmen Kirschen und Zimt servieren.' },
  { id:'b81', name:'Zitronen-Muffins', kategorie:'Dessert', zeit:35, portionen:4, icon:'🧁',
    zutaten:[ z(250,'g','Mehl'), z(120,'g','Zucker'), z(100,'g','Butter'), z(2,'Stück','Eier'), z(2,'Stück','Zitronen'), z(2,'TL','Backpulver'), z(80,'ml','Milch'), z(50,'g','Puderzucker') ],
    schritte:'Butter, Zucker und Eier cremig rühren. Zitronenschale abreiben und Saft auspressen, beides mit der Milch unterrühren.\nMehl und Backpulver unterheben, Teig in Muffinförmchen füllen und bei 180 °C etwa 20 Minuten backen.\nPuderzucker mit etwas Zitronensaft zu einem Guss verrühren und über die Muffins geben.' },
  { id:'b82', name:'Grießbrei mit Kirschen', kategorie:'Dessert', zeit:15, portionen:2, icon:'🍒',
    zutaten:[ z(60,'g','Grieß'), z(500,'ml','Milch'), z(2,'EL','Zucker'), z(200,'g','Kirschen'), z(1,'TL','Zimt') ],
    schritte:'Milch aufkochen, Grieß unter Rühren einrieseln lassen.\nEtwa 5 Minuten bei kleiner Hitze quellen lassen und den Zucker unterrühren.\nMit warmen Kirschen und Zimt servieren.' },
  { id:'b83', name:'Arme Ritter mit Beeren', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍞',
    zutaten:[ z(4,'Scheiben','Weißbrot'), z(2,'Stück','Eier'), z(100,'ml','Milch'), z(1,'EL','Zucker'), z(1,'TL','Zimt'), z(20,'g','Butter'), z(100,'g','Beeren') ],
    schritte:'Eier mit Milch, Zucker und Zimt in einem tiefen Teller verquirlen.\nBrotscheiben nacheinander in der Eiermilch wenden, bis sie sich vollgesogen haben.\nIn heißer Butter von beiden Seiten goldbraun braten und mit den Beeren servieren.' },
  { id:'b84', name:'Knusper-Granola aus der Pfanne', kategorie:'Frühstück', zeit:25, portionen:4, icon:'🥣',
    zutaten:[ z(300,'g','Haferflocken'), z(50,'g','Walnüsse'), z(50,'g','Mandeln'), z(4,'EL','Honig'), z(3,'EL','Pflanzenöl'), z(1,'TL','Zimt'), z(50,'g','Rosinen') ],
    schritte:'Walnüsse und Mandeln grob hacken und mit den Haferflocken mischen.\nHonig und Öl in einer großen Pfanne erwärmen, die Mischung dazugeben und bei mittlerer Hitze unter Rühren etwa 10 Minuten rösten, bis alles goldbraun ist.\nZimt und Rosinen unterrühren, vollständig abkühlen lassen und in einem Glas aufbewahren.' },
  { id:'b85', name:'Chia-Pudding mit Mango', kategorie:'Frühstück', zeit:10, portionen:2, icon:'🥭',
    zutaten:[ z(6,'EL','Chiasamen'), z(300,'ml','Kokosmilch'), z(1,'Stück','Mango'), z(1,'EL','Honig'), z(0.5,'Stück','Limette') ],
    schritte:'Chiasamen mit Kokosmilch, Honig und Limettensaft verrühren und mindestens 30 Minuten, besser über Nacht, quellen lassen.\nMango schälen und in Würfel schneiden.\nPudding in Gläser füllen und mit den Mangowürfeln servieren.' },
  { id:'b86', name:'Frühstücks-Burrito mit Ei & Käse', kategorie:'Frühstück', zeit:20, portionen:2, icon:'🌯',
    zutaten:[ z(2,'Stück','Tortilla-Wraps'), z(4,'Stück','Eier'), z(60,'g','Geriebener Käse'), z(1,'Stück','Paprika'), z(1,'Stück','Avocado'), z(10,'g','Butter'), z(1,'Prise','Salz') ],
    schritte:'Paprika in kleine Würfel schneiden und in der Butter kurz anbraten.\nEier verquirlen, dazugeben und zu einem saftigen Rührei stocken lassen, Käse darüberstreuen.\nWraps erwärmen, mit Rührei und Avocadospalten füllen, einrollen und sofort servieren.' },
  { id:'b87', name:'Baked Oats mit Blaubeeren', kategorie:'Frühstück', zeit:30, portionen:2, icon:'🫐',
    zutaten:[ z(120,'g','Haferflocken'), z(200,'ml','Milch'), z(1,'Stück','Banane'), z(1,'Stück','Ei'), z(100,'g','Blaubeeren'), z(1,'TL','Backpulver'), z(1,'EL','Honig') ],
    schritte:'Banane mit einer Gabel zerdrücken und mit Haferflocken, Milch, Ei, Backpulver und Honig verrühren.\nDie Masse in eine kleine Auflaufform geben und die Blaubeeren darauf verteilen.\nBei 180 °C etwa 22 Minuten backen, bis die Oberfläche fest und leicht gebräunt ist.' },
  { id:'b88', name:'Kräuter-Rührei mit Räucherlachs', kategorie:'Frühstück', zeit:15, portionen:2, icon:'🍳',
    zutaten:[ z(4,'Stück','Eier'), z(100,'g','Räucherlachs'), z(50,'ml','Sahne'), z(1,'Bund','Dill'), z(4,'Scheiben','Vollkornbrot'), z(10,'g','Butter') ],
    schritte:'Eier mit Sahne und einer Prise Salz verquirlen.\nIn der geschmolzenen Butter bei kleiner Hitze langsam zu einem cremigen Rührei stocken lassen.\nAuf geröstetem Brot anrichten, Lachsstreifen darauflegen und mit Dill bestreuen.' },
  { id:'b89', name:'Rinderrouladen mit Rotkohl', kategorie:'Hauptgericht', zeit:120, portionen:4, icon:'🥩',
    zutaten:[ z(4,'Stück','Rinderrouladen'), z(80,'g','Speck'), z(100,'g','Gewürzgurken'), z(2,'EL','Senf'), z(300,'g','Zwiebeln'), z(600,'g','Rotkohl'), z(800,'g','Kartoffeln'), z(400,'ml','Gemüsebrühe'), z(2,'EL','Pflanzenöl') ],
    schritte:'Rouladen flach ausbreiten, mit Senf bestreichen und mit Speckstreifen und Gurkenstiften belegen. Fest aufrollen und mit Küchengarn oder Rouladennadeln fixieren.\nRouladen in heißem Öl rundum kräftig anbraten, Zwiebelwürfel dazugeben und mit Brühe ablöschen. Zugedeckt etwa 90 Minuten schmoren lassen.\nRotkohl erwärmen, Kartoffeln als Salzkartoffeln garen und alles mit der Schmorsoße servieren.' },
  { id:'b90', name:'Käsespätzle mit Röstzwiebeln', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🧀',
    zutaten:[ z(400,'g','Spätzle'), z(150,'g','Bergkäse'), z(300,'g','Zwiebeln'), z(30,'g','Butter'), z(1,'Prise','Salz') ],
    schritte:'Zwiebeln in Ringe schneiden und in der Butter langsam goldbraun und knusprig rösten.\nSpätzle nach Packungsangabe in Salzwasser garen und abtropfen lassen.\nSpätzle mit dem geriebenen Bergkäse in einer Pfanne schwenken, bis der Käse schmilzt. Mit den Röstzwiebeln servieren.' },
  { id:'b91', name:'Hühnerfrikassee mit Reis', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🍽️',
    zutaten:[ z(500,'g','Hähnchenbrust'), z(200,'g','Champignons'), z(150,'g','Erbsen'), z(200,'ml','Sahne'), z(240,'g','Reis'), z(1,'Stück','Zitrone'), z(30,'g','Butter'), z(2,'EL','Mehl'), z(300,'ml','Gemüsebrühe') ],
    schritte:'Hähnchen in der Brühe etwa 15 Minuten gar ziehen lassen, herausnehmen und in Stücke schneiden. Die Brühe aufheben, den Reis garen.\nButter schmelzen, Mehl einrühren und mit Brühe und Sahne eine helle Soße kochen.\nChampignonscheiben, Erbsen und Hähnchen in der Soße etwa 5 Minuten erwärmen. Mit Zitronensaft und Salz abschmecken und auf dem Reis servieren.' },
  { id:'b92', name:'Senfeier mit Salzkartoffeln', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🥚',
    zutaten:[ z(4,'Stück','Eier'), z(600,'g','Kartoffeln'), z(3,'EL','Senf'), z(250,'ml','Milch'), z(20,'g','Butter'), z(1,'EL','Mehl'), z(0.5,'Bund','Petersilie') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen. Eier etwa 9 Minuten hart kochen, abschrecken und pellen.\nButter schmelzen, Mehl einrühren und nach und nach die Milch dazugeben, bis eine glatte Soße entsteht. Senf unterrühren und mit Salz abschmecken.\nEier halbieren, in der Senfsoße erwärmen und mit Kartoffeln und Petersilie servieren.' },
  { id:'b93', name:'Jägerschnitzel mit Pommes frites', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    zutaten:[ z(2,'Stück','Schweineschnitzel'), z(250,'g','Champignons'), z(150,'ml','Sahne'), z(400,'g','Pommes frites'), z(1,'Stück','Zwiebel'), z(30,'g','Mehl'), z(1,'Stück','Ei'), z(60,'g','Paniermehl'), z(3,'EL','Pflanzenöl') ],
    schritte:'Pommes frites im Ofen nach Packungsangabe knusprig backen.\nSchnitzel salzen, in Mehl, verquirltem Ei und Paniermehl wenden und in heißem Öl von jeder Seite etwa 3 Minuten braten.\nChampignons und Zwiebel in der Pfanne anbraten, Sahne angießen und kurz einköcheln lassen. Soße über die Schnitzel geben und mit den Pommes servieren.' },
  { id:'b94', name:'Currywurst mit Pommes frites', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🌭',
    zutaten:[ z(4,'Stück','Bratwurst'), z(150,'ml','Ketchup'), z(2,'TL','Currypulver'), z(400,'g','Pommes frites'), z(3,'EL','Mayonnaise') ],
    schritte:'Pommes frites im Ofen nach Packungsangabe knusprig backen.\nBratwürste in einer Pfanne rundum braun braten und in Stücke schneiden.\nKetchup mit der Hälfte des Currypulvers in einem kleinen Topf erwärmen. Würste mit der Soße überziehen, mit dem restlichen Currypulver bestäuben und mit Pommes und Mayonnaise servieren.' },
  { id:'b95', name:'Kassler mit Sauerkraut', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    zutaten:[ z(400,'g','Kassler'), z(400,'g','Sauerkraut'), z(500,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(100,'ml','Gemüsebrühe') ],
    schritte:'Kartoffeln schälen und in Salzwasser garen.\nSauerkraut mit der gehackten Zwiebel und der Brühe in einem Topf etwa 20 Minuten schmoren.\nKasslerscheiben auf das Kraut legen und zugedeckt weitere 10 Minuten mit erwärmen. Mit den Kartoffeln servieren.' },
  { id:'b96', name:'Schweinebraten mit Rotkohl', kategorie:'Hauptgericht', zeit:120, portionen:4, icon:'🍖',
    zutaten:[ z(800,'g','Schweinebraten'), z(700,'g','Rotkohl'), z(800,'g','Kartoffeln'), z(200,'g','Zwiebeln'), z(1,'Stück','Apfel'), z(300,'ml','Gemüsebrühe'), z(1,'TL','Kümmel'), z(2,'EL','Pflanzenöl') ],
    schritte:'Fleisch salzen, mit Kümmel einreiben und in einem Bräter in heißem Öl rundum anbraten. Zwiebelwürfel dazugeben und mit Brühe ablöschen.\nZugedeckt bei 180 °C etwa 90 Minuten schmoren, dabei gelegentlich mit Bratensaft übergießen.\nRotkohl mit dem geriebenen Apfel erwärmen. Braten in Scheiben schneiden und mit Rotkohl und Salzkartoffeln servieren.' },
  { id:'b97', name:'Hackbraten mit Salzkartoffeln', kategorie:'Hauptgericht', zeit:60, portionen:4, icon:'🍽️',
    zutaten:[ z(600,'g','Gemischtes Hackfleisch'), z(1,'Stück','Ei'), z(50,'g','Paniermehl'), z(1,'Stück','Zwiebel'), z(800,'g','Kartoffeln'), z(300,'g','Karotten'), z(1,'EL','Senf'), z(200,'ml','Gemüsebrühe') ],
    schritte:'Hackfleisch mit Ei, Paniermehl, gehackter Zwiebel, Senf und Salz verkneten und zu einem Laib formen.\nIn eine Auflaufform setzen, Karottenstücke darum verteilen, Brühe angießen und bei 190 °C etwa 45 Minuten garen.\nKartoffeln als Salzkartoffeln kochen. Braten kurz ruhen lassen, in Scheiben schneiden und mit dem Bratensaft servieren.' },
  { id:'b98', name:'Bauerntopf mit Hackfleisch', kategorie:'Hauptgericht', zeit:40, portionen:4, icon:'🥘',
    zutaten:[ z(500,'g','Rinderhack'), z(700,'g','Kartoffeln'), z(2,'Stück','Paprika'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(2,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl') ],
    schritte:'Kartoffeln schälen und würfeln, Paprika in Stücke und Zwiebel und Knoblauch klein schneiden.\nHackfleisch in Öl krümelig anbraten, Zwiebel, Paprika und Knoblauch kurz mitbraten.\nKartoffeln und passierte Tomaten dazugeben, mit Paprikapulver und Salz würzen und zugedeckt etwa 25 Minuten garen, bis die Kartoffeln weich sind.' },
  { id:'b99', name:'Soljanka', kategorie:'Hauptgericht', zeit:35, portionen:4, icon:'🍲',
    zutaten:[ z(300,'g','Fleischwurst'), z(150,'g','Gewürzgurken'), z(400,'g','Passierte Tomaten'), z(1,'Stück','Zwiebel'), z(2,'EL','Kapern'), z(150,'g','Schmand'), z(1,'Stück','Zitrone'), z(500,'ml','Gemüsebrühe'), z(1,'TL','Paprikapulver') ],
    schritte:'Fleischwurst und Gewürzgurken in Streifen, Zwiebel in Würfel schneiden.\nWurst und Zwiebel in einem Topf kurz anbraten, passierte Tomaten und Brühe angießen.\nGurken und Kapern dazugeben, mit Paprikapulver und Salz würzen und etwa 15 Minuten köcheln lassen. Mit einem Klecks Schmand und Zitrone servieren.' },
  { id:'b100', name:'Backfisch im Bierteig', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🐟',
    zutaten:[ z(300,'g','Kabeljau'), z(120,'g','Mehl'), z(150,'ml','Bier'), z(1,'Stück','Ei'), z(500,'g','Kartoffeln'), z(4,'EL','Mayonnaise'), z(1,'Stück','Zitrone'), z(3,'EL','Pflanzenöl') ],
    schritte:'Mehl, Bier und Ei zu einem glatten Teig verrühren und salzen. Kartoffeln schälen und in Salzwasser garen.\nFischstücke salzen, durch den Teig ziehen und in heißem Öl von beiden Seiten goldbraun ausbacken.\nAuf Küchenpapier abtropfen lassen und mit Kartoffeln, Mayonnaise und Zitrone servieren.' },
  { id:'b101', name:'Kabeljau in Senfsoße mit Reis', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🐟',
    zutaten:[ z(300,'g','Kabeljau'), z(2,'EL','Senf'), z(150,'ml','Sahne'), z(160,'g','Reis'), z(0.5,'Bund','Dill'), z(20,'g','Butter'), z(1,'EL','Mehl') ],
    schritte:'Reis nach Packungsangabe garen.\nButter schmelzen, Mehl einrühren und mit der Sahne und 100 ml Wasser eine glatte Soße kochen. Senf unterrühren und salzen.\nFisch in Stücke schneiden, in die Soße legen und zugedeckt etwa 6 Minuten gar ziehen lassen. Mit Dill bestreuen und auf dem Reis servieren.' },
  { id:'b102', name:'Spaghetti mit Garnelen & Knoblauch', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍤',
    zutaten:[ z(250,'g','Spaghetti'), z(250,'g','Garnelen'), z(3,'Zehen','Knoblauch'), z(1,'Stück','Chili'), z(3,'EL','Olivenöl'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Zitrone') ],
    schritte:'Spaghetti in Salzwasser bissfest garen, etwas Nudelwasser aufheben.\nKnoblauchscheiben und Chiliringe in Olivenöl kurz andünsten, Garnelen dazugeben und von jeder Seite etwa 2 Minuten braten.\nNudeln mit etwas Nudelwasser in die Pfanne geben, durchschwenken und mit Zitronensaft, Salz und Petersilie servieren.' },
  { id:'b103', name:'Hähnchen süß-sauer mit Reis', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍍',
    zutaten:[ z(300,'g','Hähnchenbrust'), z(2,'Stück','Paprika'), z(200,'g','Ananas'), z(3,'EL','Essig'), z(2,'EL','Zucker'), z(2,'EL','Sojasoße'), z(1,'EL','Speisestärke'), z(160,'g','Reis'), z(2,'EL','Pflanzenöl') ],
    schritte:'Reis garen. Hähnchen in Stücke schneiden und in heißem Öl rundum anbraten, Paprikastücke kurz mitbraten.\nEssig, Zucker, Sojasoße und 150 ml Wasser verrühren und in die Pfanne gießen.\nSpeisestärke mit wenig Wasser anrühren, unterrühren und kurz aufkochen, bis die Soße glänzt. Ananasstücke unterheben und auf dem Reis servieren.' },
  { id:'b104', name:'Hähnchen-Gyros mit Joghurtdip & Fladenbrot', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥙',
    zutaten:[ z(350,'g','Hähnchenbrust'), z(1,'Stück','Fladenbrot'), z(200,'g','Naturjoghurt'), z(0.5,'Stück','Gurke'), z(1,'Zehen','Knoblauch'), z(100,'g','Eisbergsalat'), z(2,'Stück','Tomaten'), z(1,'TL','Oregano'), z(2,'EL','Olivenöl') ],
    schritte:'Hähnchen in feine Streifen schneiden und mit Oregano, Salz und Olivenöl marinieren, dann in einer heißen Pfanne knusprig braten.\nGurke grob raspeln, leicht salzen und mit Joghurt und geriebenem Knoblauch zu einem Dip verrühren.\nFladenbrot erwärmen, mit Salat, Tomaten und Gyros füllen und den Dip dazu reichen.' },
  { id:'b105', name:'Bifteki mit Reis & Tomatensalat', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍽️',
    zutaten:[ z(350,'g','Rinderhack'), z(80,'g','Feta'), z(160,'g','Reis'), z(3,'Stück','Tomaten'), z(1,'Stück','Rote Zwiebel'), z(1,'TL','Kreuzkümmel'), z(2,'EL','Olivenöl'), z(0.5,'Bund','Petersilie') ],
    schritte:'Reis garen. Hackfleisch mit Kreuzkümmel, Salz und der Hälfte der gehackten Zwiebel verkneten.\nAus der Masse flache Frikadellen formen, je ein Stück Feta in die Mitte drücken und gut verschließen.\nBifteki in Olivenöl von jeder Seite etwa 5 Minuten braten. Mit Reis und einem Salat aus Tomaten, Zwiebelringen, Petersilie und Olivenöl servieren.' },
  { id:'b106', name:'Moussaka', kategorie:'Hauptgericht', zeit:70, portionen:4, icon:'🍆',
    zutaten:[ z(500,'g','Rinderhack'), z(2,'Stück','Aubergine'), z(400,'g','Kartoffeln'), z(400,'g','Passierte Tomaten'), z(400,'ml','Milch'), z(40,'g','Butter'), z(40,'g','Mehl'), z(80,'g','Geriebener Käse'), z(1,'TL','Zimt'), z(2,'EL','Olivenöl') ],
    schritte:'Auberginen in Scheiben schneiden, salzen und in Olivenöl von beiden Seiten anbraten. Kartoffelscheiben in Salzwasser etwa 8 Minuten vorkochen.\nHackfleisch krümelig anbraten, passierte Tomaten und Zimt dazugeben und 10 Minuten köcheln lassen.\nButter schmelzen, Mehl einrühren und mit der Milch eine Béchamel kochen. Hack, Kartoffeln und Auberginen in eine Form schichten, Béchamel und Käse darübergeben und bei 190 °C etwa 35 Minuten backen.' },
  { id:'b107', name:'Ratatouille mit Couscous', kategorie:'Hauptgericht', zeit:35, portionen:2, icon:'🍆',
    zutaten:[ z(1,'Stück','Zucchini'), z(1,'Stück','Aubergine'), z(2,'Stück','Paprika'), z(3,'Stück','Tomaten'), z(1,'Stück','Zwiebel'), z(2,'Zehen','Knoblauch'), z(160,'g','Couscous'), z(3,'EL','Olivenöl'), z(1,'TL','Oregano') ],
    schritte:'Gemüse in mundgerechte Stücke schneiden. Zwiebel und Knoblauch in Olivenöl andünsten.\nAubergine und Paprika dazugeben und 5 Minuten braten, dann Zucchini und Tomaten unterrühren. Mit Oregano und Salz würzen und zugedeckt etwa 15 Minuten schmoren.\nCouscous mit heißem Wasser quellen lassen, auflockern und das Ratatouille darauf anrichten.' },
  { id:'b108', name:'Gemüse-Quiche', kategorie:'Hauptgericht', zeit:50, portionen:4, icon:'🥧',
    zutaten:[ z(1,'Packung','Blätterteig'), z(3,'Stück','Eier'), z(200,'ml','Sahne'), z(1,'Stück','Zucchini'), z(1,'Stück','Paprika'), z(100,'g','Geriebener Käse'), z(1,'Prise','Muskat') ],
    schritte:'Blätterteig in eine gefettete Quiche- oder Springform legen und einen Rand hochziehen.\nZucchini und Paprika klein würfeln und auf dem Teig verteilen.\nEier mit Sahne, Salz und Muskat verquirlen, darübergießen und mit Käse bestreuen. Bei 190 °C etwa 30 Minuten goldbraun backen.' },
  { id:'b109', name:'Spinat-Feta-Strudel', kategorie:'Hauptgericht', zeit:40, portionen:2, icon:'🥬',
    zutaten:[ z(1,'Packung','Blätterteig'), z(400,'g','Blattspinat'), z(150,'g','Feta'), z(1,'Stück','Ei'), z(2,'Zehen','Knoblauch'), z(1,'Stück','Zwiebel'), z(1,'EL','Olivenöl') ],
    schritte:'Zwiebel und Knoblauch in Olivenöl andünsten, Spinat dazugeben und zusammenfallen lassen. Gut ausdrücken und mit zerbröckeltem Feta mischen.\nDie Füllung auf dem Blätterteig verteilen, Seiten einschlagen und aufrollen.\nMit verquirltem Ei bestreichen und bei 200 °C etwa 22 Minuten knusprig backen.' },
  { id:'b110', name:'Tortellini in Schinken-Sahne-Soße', kategorie:'Hauptgericht', zeit:15, portionen:2, icon:'🍝',
    zutaten:[ z(400,'g','Tortellini'), z(100,'g','Kochschinken'), z(200,'ml','Sahne'), z(100,'g','Erbsen'), z(30,'g','Parmesan') ],
    schritte:'Tortellini in Salzwasser nach Packungsangabe garen.\nSchinkenstreifen in einer Pfanne kurz anbraten, Sahne und Erbsen dazugeben und 3 Minuten köcheln lassen.\nTortellini abgießen, in der Soße schwenken und mit Parmesan servieren.' },
  { id:'b111', name:'Spaghetti Carbonara', kategorie:'Hauptgericht', zeit:20, portionen:2, icon:'🍝',
    zutaten:[ z(250,'g','Spaghetti'), z(120,'g','Speck'), z(2,'Stück','Eier'), z(50,'g','Parmesan'), z(1,'Zehen','Knoblauch'), z(1,'Prise','Pfeffer') ],
    schritte:'Spaghetti in Salzwasser bissfest garen, eine Tasse Nudelwasser aufheben.\nSpeckwürfel in einer Pfanne knusprig auslassen, Knoblauch kurz mitrösten und die Pfanne vom Herd nehmen.\nEier mit geriebenem Parmesan verquirlen. Nudeln in die Pfanne geben, Eiermischung mit etwas Nudelwasser unterrühren, bis eine cremige Soße entsteht. Mit Pfeffer servieren.' },
  { id:'b112', name:'Pasta mit Spargel & Schinken', kategorie:'Hauptgericht', zeit:25, portionen:2, icon:'🍝',
    zutaten:[ z(250,'g','Tagliatelle'), z(400,'g','Spargel'), z(100,'g','Kochschinken'), z(150,'ml','Sahne'), z(30,'g','Parmesan'), z(20,'g','Butter') ],
    schritte:'Spargel schälen, holzige Enden abschneiden und die Stangen in Stücke schneiden.\nTagliatelle garen und die Spargelstücke in den letzten 5 Minuten mit ins Nudelwasser geben.\nSchinkenstreifen in Butter anbraten, Sahne angießen und kurz köcheln lassen. Nudeln und Spargel unterheben und mit Parmesan servieren.' },
  { id:'b113', name:'Ofenkartoffeln mit Kräuterquark', kategorie:'Hauptgericht', zeit:45, portionen:2, icon:'🥔',
    zutaten:[ z(600,'g','Kartoffeln'), z(250,'g','Magerquark'), z(2,'EL','Schnittlauch'), z(0.5,'Bund','Petersilie'), z(0.5,'Stück','Gurke'), z(1,'EL','Olivenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln gründlich waschen, mit Olivenöl und Salz einreiben und bei 200 °C etwa 40 Minuten backen, bis sie weich sind.\nQuark mit gehackten Kräutern und fein gewürfelter Gurke verrühren und salzen.\nKartoffeln aufschneiden, leicht auseinanderdrücken und mit dem Kräuterquark füllen.' },
  { id:'b114', name:'Kartoffelpuffer mit Apfelmus', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🥔',
    zutaten:[ z(600,'g','Kartoffeln'), z(1,'Stück','Zwiebel'), z(2,'Stück','Eier'), z(2,'EL','Mehl'), z(200,'g','Apfelmus'), z(3,'EL','Pflanzenöl'), z(1,'Prise','Salz') ],
    schritte:'Kartoffeln schälen und grob reiben, Zwiebel fein reiben und beides gut ausdrücken.\nMit Eiern, Mehl und Salz zu einer Masse verrühren.\nPortionsweise in heißem Öl flache Puffer von beiden Seiten knusprig braten und mit Apfelmus servieren.' },
  { id:'b115', name:'Semmelknödel mit Pilzrahm', kategorie:'Hauptgericht', zeit:30, portionen:2, icon:'🍄',
    zutaten:[ z(400,'g','Semmelknödel'), z(300,'g','Champignons'), z(200,'ml','Sahne'), z(1,'Stück','Zwiebel'), z(0.5,'Bund','Petersilie'), z(20,'g','Butter') ],
    schritte:'Semmelknödel in leicht siedendem Salzwasser nach Packungsangabe gar ziehen lassen.\nChampignons in Scheiben schneiden und mit der Zwiebel in Butter kräftig anbraten.\nSahne angießen, kurz einköcheln lassen und mit Salz abschmecken. Knödel mit der Pilzsoße und Petersilie servieren.' },
  { id:'b116', name:'Ofen-Hähnchenkeulen mit Kartoffeln', kategorie:'Hauptgericht', zeit:50, portionen:2, icon:'🍗',
    zutaten:[ z(600,'g','Hähnchenkeulen'), z(500,'g','Kartoffeln'), z(1,'Stück','Paprika'), z(1,'Stück','Zwiebel'), z(2,'TL','Paprikapulver'), z(2,'EL','Olivenöl'), z(2,'Zehen','Knoblauch') ],
    schritte:'Hähnchenkeulen mit Olivenöl, Paprikapulver, Salz und gepresstem Knoblauch einreiben.\nKartoffeln in Spalten und Paprika und Zwiebel in Stücke schneiden, alles auf einem Blech verteilen und die Keulen darauflegen.\nBei 200 °C etwa 40 Minuten backen, bis das Hähnchen knusprig und die Kartoffeln gar sind.' },
  { id:'b117', name:'Wirsing-Eintopf mit Hackfleisch', kategorie:'Suppe', zeit:40, portionen:4, icon:'🍲',
    zutaten:[ z(500,'g','Wirsing'), z(500,'g','Kartoffeln'), z(300,'g','Rinderhack'), z(800,'ml','Gemüsebrühe'), z(1,'TL','Kümmel'), z(1,'Stück','Zwiebel'), z(1,'EL','Pflanzenöl') ],
    schritte:'Wirsing in Streifen und Kartoffeln in Würfel schneiden, Zwiebel hacken.\nHackfleisch in Öl krümelig anbraten, Zwiebel kurz mitbraten.\nWirsing, Kartoffeln und Brühe dazugeben, mit Kümmel und Salz würzen und zugedeckt etwa 25 Minuten garen.' },
  { id:'b118', name:'Käse-Lauch-Suppe mit Hackfleisch', kategorie:'Suppe', zeit:30, portionen:4, icon:'🍲',
    zutaten:[ z(2,'Stück','Lauch'), z(300,'g','Rinderhack'), z(200,'g','Schmelzkäse'), z(100,'ml','Sahne'), z(700,'ml','Gemüsebrühe'), z(1,'Prise','Muskat') ],
    schritte:'Lauch putzen und in feine Ringe schneiden.\nHackfleisch in einem Topf krümelig anbraten, Lauch dazugeben und kurz mitdünsten.\nBrühe angießen und 10 Minuten köcheln lassen. Schmelzkäse und Sahne einrühren, bis der Käse geschmolzen ist, und mit Muskat und Salz abschmecken.' },
  { id:'b119', name:'Möhren-Ingwer-Suppe', kategorie:'Suppe', zeit:30, portionen:2, icon:'🥕',
    zutaten:[ z(600,'g','Karotten'), z(20,'g','Ingwer'), z(200,'ml','Kokosmilch'), z(1,'Stück','Zwiebel'), z(1,'Stück','Orange'), z(500,'ml','Gemüsebrühe'), z(1,'EL','Pflanzenöl') ],
    schritte:'Karotten in Scheiben, Zwiebel und Ingwer klein schneiden und in Öl andünsten.\nBrühe angießen und etwa 15 Minuten weich kochen.\nAlles fein pürieren, Kokosmilch und den Saft der Orange unterrühren und mit Salz abschmecken.' },
  { id:'b120', name:'Grüne-Bohnen-Eintopf', kategorie:'Suppe', zeit:35, portionen:4, icon:'🍲',
    zutaten:[ z(500,'g','Grüne Bohnen'), z(500,'g','Kartoffeln'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(700,'ml','Gemüsebrühe') ],
    schritte:'Bohnen putzen und in Stücke schneiden, Kartoffeln würfeln.\nSpeck und Zwiebel in einem Topf anbraten.\nBohnen, Kartoffeln und Brühe dazugeben, salzen und zugedeckt etwa 25 Minuten garen.' },
  { id:'b121', name:'Linseneintopf mit Würstchen', kategorie:'Suppe', zeit:40, portionen:4, icon:'🍲',
    zutaten:[ z(250,'g','Braune Linsen'), z(400,'g','Kartoffeln'), z(2,'Stück','Karotten'), z(0.5,'Stück','Sellerie'), z(4,'Stück','Wiener Würstchen'), z(2,'EL','Essig'), z(900,'ml','Gemüsebrühe') ],
    schritte:'Linsen in der Brühe etwa 20 Minuten vorgaren.\nKartoffel-, Karotten- und Selleriewürfel dazugeben und weitere 15 Minuten garen.\nWürstchen in Scheiben in der Suppe erwärmen und den Eintopf mit Essig und Salz abschmecken.' },
  { id:'b122', name:'Blumenkohlsuppe', kategorie:'Suppe', zeit:25, portionen:2, icon:'🍲',
    zutaten:[ z(500,'g','Blumenkohl'), z(150,'g','Kartoffeln'), z(100,'ml','Sahne'), z(500,'ml','Gemüsebrühe'), z(1,'Prise','Muskat'), z(15,'g','Butter') ],
    schritte:'Blumenkohl in Röschen teilen, Kartoffeln würfeln.\nBeides in der Brühe etwa 15 Minuten weich kochen.\nSuppe fein pürieren, Sahne und Butter unterrühren und mit Muskat und Salz abschmecken.' },
  { id:'b123', name:'Spargelcremesuppe', kategorie:'Suppe', zeit:30, portionen:2, icon:'🍲',
    zutaten:[ z(500,'g','Spargel'), z(25,'g','Butter'), z(2,'EL','Mehl'), z(100,'ml','Sahne'), z(600,'ml','Gemüsebrühe'), z(0.5,'Stück','Zitrone'), z(1,'TL','Zucker') ],
    schritte:'Spargel schälen, die Spitzen abschneiden und den Rest in Stücke schneiden.\nSpargelstücke in der Brühe mit Zucker und einer Prise Salz etwa 12 Minuten garen, Spitzen in den letzten 4 Minuten mitgaren und herausnehmen.\nSuppe pürieren. Butter schmelzen, Mehl einrühren, mit der Suppe und der Sahne aufkochen. Mit Zitronensaft abschmecken und die Spitzen wieder einlegen.' },
  { id:'b124', name:'Pizzasuppe', kategorie:'Suppe', zeit:30, portionen:4, icon:'🍕',
    zutaten:[ z(400,'g','Rinderhack'), z(2,'Stück','Paprika'), z(200,'g','Champignons'), z(400,'g','Passierte Tomaten'), z(150,'ml','Sahne'), z(80,'g','Geriebener Käse'), z(1,'TL','Oregano'), z(400,'ml','Gemüsebrühe'), z(1,'EL','Pflanzenöl') ],
    schritte:'Hackfleisch in Öl krümelig anbraten. Paprikawürfel und Champignonscheiben dazugeben und kurz mitbraten.\nPassierte Tomaten und Brühe angießen und etwa 10 Minuten köcheln lassen.\nSahne unterrühren, mit Oregano und Salz würzen und mit dem Käse bestreut servieren.' },
  { id:'b125', name:'Feldsalat mit Ei & Speck', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    zutaten:[ z(100,'g','Feldsalat'), z(2,'Stück','Eier'), z(60,'g','Speck'), z(1,'Stück','Zwiebel'), z(2,'EL','Essig'), z(2,'EL','Pflanzenöl'), z(1,'TL','Senf') ],
    schritte:'Eier etwa 9 Minuten hart kochen, abschrecken, pellen und vierteln. Feldsalat gründlich waschen und trocken schleudern.\nSpeckwürfel in einer Pfanne knusprig auslassen.\nEssig, Öl, Senf und gehackte Zwiebel zu einem Dressing verrühren. Salat damit mischen und mit Ei und warmem Speck anrichten.' },
  { id:'b126', name:'Möhrensalat mit Apfel', kategorie:'Salat', zeit:10, portionen:2, icon:'🥕',
    zutaten:[ z(400,'g','Karotten'), z(1,'Stück','Apfel'), z(0.5,'Stück','Zitrone'), z(1,'EL','Honig'), z(30,'g','Walnüsse') ],
    schritte:'Karotten schälen und grob raspeln, Apfel ebenfalls raspeln oder in feine Stifte schneiden.\nAlles mit Zitronensaft und Honig mischen.\nWalnüsse grob hacken, darüberstreuen und den Salat kurz ziehen lassen.' },
  { id:'b127', name:'Gurkensalat mit Dill', kategorie:'Salat', zeit:10, portionen:2, icon:'🥒',
    zutaten:[ z(1,'Stück','Gurke'), z(150,'g','Schmand'), z(1,'Bund','Dill'), z(1,'EL','Essig'), z(1,'TL','Zucker'), z(1,'Prise','Salz') ],
    schritte:'Gurke in dünne Scheiben hobeln, leicht salzen und 10 Minuten ziehen lassen, dann das Wasser abgießen.\nSchmand mit Essig, Zucker und gehacktem Dill verrühren.\nGurkenscheiben unter das Dressing heben und kalt servieren.' },
  { id:'b128', name:'Eiersalat', kategorie:'Salat', zeit:15, portionen:2, icon:'🥗',
    zutaten:[ z(4,'Stück','Eier'), z(4,'EL','Mayonnaise'), z(1,'TL','Senf'), z(80,'g','Gewürzgurken'), z(1,'EL','Schnittlauch') ],
    schritte:'Eier etwa 9 Minuten hart kochen, abschrecken und pellen.\nEier und Gewürzgurken in kleine Würfel schneiden.\nMit Mayonnaise, Senf und Schnittlauch mischen und mit Salz und Pfeffer abschmecken. Kurz durchziehen lassen.' },
  { id:'b129', name:'Matjes nach Hausfrauenart', kategorie:'Salat', zeit:20, portionen:2, icon:'🐟',
    zutaten:[ z(250,'g','Matjes'), z(1,'Stück','Apfel'), z(1,'Stück','Rote Zwiebel'), z(150,'g','Schmand'), z(80,'g','Gewürzgurken'), z(0.5,'Bund','Dill') ],
    schritte:'Matjes in mundgerechte Stücke schneiden.\nApfel, Zwiebel und Gurken klein würfeln und mit dem Schmand verrühren.\nMatjesstücke unterheben, mit Dill bestreuen und gut gekühlt servieren. Dazu passen Pellkartoffeln.' },
  { id:'b130', name:'Bayerischer Krautsalat mit Speck', kategorie:'Salat', zeit:25, portionen:4, icon:'🥗',
    zutaten:[ z(600,'g','Weißkohl'), z(80,'g','Speck'), z(1,'Stück','Zwiebel'), z(4,'EL','Essig'), z(1,'TL','Kümmel'), z(2,'EL','Pflanzenöl'), z(1,'TL','Zucker') ],
    schritte:'Weißkohl fein hobeln, salzen und kräftig durchkneten, bis er weich wird.\nSpeck und Zwiebel würfeln und in einer Pfanne auslassen.\nEssig, Öl, Zucker und Kümmel verrühren, alles über den Kohl geben und mindestens 30 Minuten ziehen lassen.' },
  { id:'b131', name:'Strammer Max', kategorie:'Snack', zeit:10, portionen:2, icon:'🍳',
    zutaten:[ z(4,'Scheiben','Vollkornbrot'), z(100,'g','Kochschinken'), z(2,'Stück','Eier'), z(60,'g','Gewürzgurken'), z(15,'g','Butter') ],
    schritte:'Brote mit Butter bestreichen und mit dem Kochschinken belegen.\nAus den Eiern in einer Pfanne zwei Spiegeleier braten.\nJe ein Spiegelei auf die Brote setzen und mit Gurkenscheiben servieren.' },
  { id:'b132', name:'Pizzabrötchen', kategorie:'Snack', zeit:20, portionen:2, icon:'🍕',
    zutaten:[ z(2,'Stück','Brötchen'), z(150,'g','Passierte Tomaten'), z(60,'g','Salami'), z(80,'g','Geriebener Käse'), z(1,'TL','Oregano') ],
    schritte:'Brötchen halbieren und die Hälften mit den passierten Tomaten bestreichen.\nMit Oregano bestreuen, Salamischeiben darauflegen und mit Käse bedecken.\nBei 200 °C etwa 10 Minuten backen, bis der Käse goldbraun ist.' },
  { id:'b133', name:'Gebackener Feta mit Kirschtomaten', kategorie:'Snack', zeit:25, portionen:2, icon:'🍅',
    zutaten:[ z(200,'g','Feta'), z(250,'g','Kirschtomaten'), z(2,'Zehen','Knoblauch'), z(2,'EL','Olivenöl'), z(1,'TL','Oregano') ],
    schritte:'Feta in eine kleine Auflaufform legen und die halbierten Kirschtomaten darum verteilen.\nKnoblauch in Scheiben darübergeben, mit Olivenöl beträufeln und mit Oregano bestreuen.\nBei 200 °C etwa 18 Minuten backen, bis der Feta weich ist. Mit Brot servieren.' },
  { id:'b134', name:'Süßkartoffel-Pommes mit Dip', kategorie:'Snack', zeit:35, portionen:2, icon:'🍟',
    zutaten:[ z(500,'g','Süßkartoffeln'), z(1,'TL','Paprikapulver'), z(2,'EL','Pflanzenöl'), z(120,'g','Schmand'), z(1,'EL','Schnittlauch'), z(1,'Prise','Salz') ],
    schritte:'Süßkartoffeln schälen, in Stifte schneiden und mit Öl, Paprikapulver und Salz mischen.\nAuf einem Blech verteilen und bei 200 °C etwa 25 Minuten backen, einmal wenden.\nSchmand mit Schnittlauch und Salz verrühren und als Dip dazu servieren.' },
  { id:'b135', name:'Zwiebelkuchen', kategorie:'Snack', zeit:60, portionen:4, icon:'🧅',
    zutaten:[ z(300,'g','Mehl'), z(1,'Packung','Trockenhefe'), z(700,'g','Zwiebeln'), z(100,'g','Speck'), z(200,'g','Schmand'), z(2,'Stück','Eier'), z(1,'TL','Kümmel'), z(20,'g','Butter') ],
    schritte:'Mehl, Hefe, Salz und etwa 180 ml lauwarmes Wasser zu einem Teig kneten und 30 Minuten gehen lassen.\nZwiebelringe mit Speckwürfeln in der Butter glasig dünsten und etwas abkühlen lassen.\nTeig auf einem Blech ausrollen, Zwiebelmasse darauf verteilen und mit der Mischung aus Schmand, Eiern und Kümmel übergießen. Bei 200 °C etwa 30 Minuten backen.' },
  { id:'b136', name:'Guacamole mit Tortilla-Chips', kategorie:'Snack', zeit:15, portionen:2, icon:'🥑',
    zutaten:[ z(2,'Stück','Avocado'), z(100,'g','Tortilla-Chips'), z(1,'Stück','Limette'), z(1,'Stück','Tomaten'), z(0.5,'Stück','Rote Zwiebel'), z(0.5,'Bund','Koriander'), z(1,'Prise','Salz') ],
    schritte:'Avocados halbieren, entkernen und das Fruchtfleisch mit einer Gabel grob zerdrücken.\nTomate und Zwiebel fein würfeln und mit Limettensaft, gehacktem Koriander und Salz unterrühren.\nKurz durchziehen lassen und mit den Tortilla-Chips servieren.' },
  { id:'b137', name:'Käsekuchen', kategorie:'Dessert', zeit:70, portionen:4, icon:'🍰',
    zutaten:[ z(500,'g','Magerquark'), z(200,'g','Mehl'), z(100,'g','Butter'), z(150,'g','Zucker'), z(3,'Stück','Eier'), z(1,'Packung','Vanillezucker'), z(1,'Stück','Zitrone'), z(1,'TL','Backpulver') ],
    schritte:'Mehl, die Hälfte des Zuckers, Backpulver und Butter zu einem Teig verkneten und eine gefettete Springform damit auskleiden.\nQuark mit dem restlichen Zucker, Eiern, Vanillezucker und Zitronenabrieb glatt rühren.\nDie Quarkmasse auf den Boden geben und bei 175 °C etwa 50 Minuten backen. Im ausgeschalteten Ofen auskühlen lassen.' },
  { id:'b138', name:'Rote Grütze mit Vanillesoße', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍓',
    zutaten:[ z(400,'g','Beeren'), z(200,'g','Kirschen'), z(2,'EL','Speisestärke'), z(80,'g','Zucker'), z(400,'ml','Milch'), z(1,'Packung','Vanillezucker') ],
    schritte:'Beeren und Kirschen mit der Hälfte des Zuckers und 100 ml Wasser kurz aufkochen.\nSpeisestärke mit wenig kaltem Wasser anrühren, unterrühren und einmal aufkochen, bis die Grütze bindet. Abkühlen lassen.\nMilch mit dem restlichen Zucker und Vanillezucker erwärmen und als Soße zur Grütze servieren.' },
  { id:'b139', name:'Bratapfel mit Vanillesoße', kategorie:'Dessert', zeit:40, portionen:2, icon:'🍎',
    zutaten:[ z(2,'Stück','Äpfel'), z(30,'g','Walnüsse'), z(30,'g','Rosinen'), z(2,'EL','Honig'), z(1,'TL','Zimt'), z(10,'g','Butter'), z(250,'ml','Milch'), z(1,'Packung','Vanillezucker'), z(1,'EL','Speisestärke') ],
    schritte:'Äpfel waschen und das Kerngehäuse ausstechen. Walnüsse hacken und mit Rosinen, Honig und Zimt mischen.\nDie Mischung in die Äpfel füllen, je eine Butterflocke daraufsetzen und bei 180 °C etwa 25 Minuten backen.\nMilch mit Vanillezucker aufkochen, mit der angerührten Speisestärke binden und warm zu den Bratäpfeln servieren.' },
  { id:'b140', name:'Schokoladenmousse', kategorie:'Dessert', zeit:20, portionen:4, icon:'🍫',
    zutaten:[ z(200,'g','Zartbitterschokolade'), z(300,'ml','Sahne'), z(2,'Stück','Eier'), z(1,'EL','Zucker') ],
    schritte:'Schokolade grob hacken und über einem Wasserbad schmelzen, dann etwas abkühlen lassen.\nEier mit dem Zucker über dem Wasserbad warm und schaumig aufschlagen und unter die Schokolade rühren.\nSahne steif schlagen und vorsichtig unterheben. Die Mousse auf Gläser verteilen und mindestens 2 Stunden kalt stellen.' },
  { id:'b141', name:'Marmorkuchen', kategorie:'Dessert', zeit:60, portionen:4, icon:'🍰',
    zutaten:[ z(250,'g','Mehl'), z(200,'g','Butter'), z(180,'g','Zucker'), z(4,'Stück','Eier'), z(80,'ml','Milch'), z(2,'EL','Kakao'), z(2,'TL','Backpulver'), z(1,'Packung','Vanillezucker') ],
    schritte:'Butter, Zucker und Vanillezucker cremig rühren, die Eier einzeln unterrühren. Mehl mit Backpulver mischen und mit der Milch unterrühren.\nZwei Drittel des Teigs in eine gefettete Kastenform geben. Den Rest mit Kakao und einem Schuss Milch verrühren und darauf verteilen.\nMit einer Gabel spiralförmig durch den Teig ziehen und bei 175 °C etwa 50 Minuten backen.' },
  { id:'b142', name:'Apfelstrudel mit Vanilleeis', kategorie:'Dessert', zeit:45, portionen:4, icon:'🍏',
    zutaten:[ z(1,'Packung','Blätterteig'), z(4,'Stück','Äpfel'), z(50,'g','Rosinen'), z(1,'TL','Zimt'), z(50,'g','Zucker'), z(30,'g','Paniermehl'), z(30,'g','Butter'), z(200,'g','Vanilleeis') ],
    schritte:'Äpfel schälen, in dünne Scheiben schneiden und mit Rosinen, Zimt, Zucker und Paniermehl mischen.\nDie Füllung auf dem Blätterteig verteilen, die Ränder einschlagen und den Strudel aufrollen.\nMit geschmolzener Butter bestreichen und bei 190 °C etwa 25 Minuten goldbraun backen. Warm mit Vanilleeis servieren.' }
];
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
  'eier':{p:0.32,f:'Stück'}, 'eisbergsalat':{p:0.005,f:'g'}, 'erbsen':{p:0.0028,f:'g'},
  'erdnussbutter':{p:0.008,f:'ml'}, 'erdnüsse':{p:0.009,f:'g'}, 'essig':{p:0.002,f:'ml'},
  'feta':{p:0.013,f:'g'}, 'frischkäse':{p:0.006,f:'g'}, 'frühlingszwiebeln':{p:0.15,f:'Stück'},
  'fusilli':{p:0.0022,f:'g'}, 'gehackte tomaten':{p:0.0022,f:'g'}, 'gelatine':{p:0.89,f:'Packung'},
  'gemischtes hackfleisch':{p:0.009,f:'g'}, 'gemüsebrühe':{p:0.0015,f:'ml'},
  'geriebener käse':{p:0.011,f:'g'}, 'gnocchi':{p:0.005,f:'g'}, 'griechischer joghurt':{p:0.0045,f:'g'},
  'grieß':{p:0.0018,f:'g'}, 'gurke':{p:0.79,f:'Stück'}, 'haferflocken':{p:0.0016,f:'g'},
  'hähnchenbrust':{p:0.011,f:'g'}, 'haselnüsse':{p:0.016,f:'g'}, 'honig':{p:0.011,f:'ml'},
  'hummus':{p:0.008,f:'g'}, 'ingwer':{p:0.012,f:'g'}, 'kaffee':{p:0.001,f:'ml'},
  'kakao':{p:0.012,f:'g'}, 'kapern':{p:0.015,f:'g'}, 'karotte':{p:0.15,f:'Stück'},
  'karotten':{p:0.15,f:'Stück'}, 'kartoffeln':{p:0.0013,f:'g'}, 'kichererbsen':{p:0.003,f:'g'},
  'kidneybohnen':{p:0.003,f:'g'}, 'kirschen':{p:0.009,f:'g'}, 'kirschtomaten':{p:0.008,f:'g'},
  'knoblauch':{p:0.12,f:'Zehen'}, 'knuspermüsli':{p:0.006,f:'g'}, 'kochschinken':{p:0.014,f:'g'},
  'kokosmilch':{p:0.0035,f:'ml'}, 'kokosraspel':{p:0.008,f:'g'}, 'kreuzkümmel':{p:0.02,f:'g'},
  'kürbis':{p:0.0025,f:'g'}, 'kürbiskerne':{p:0.014,f:'g'}, 'lachsfilet':{p:0.025,f:'g'},
  'lasagneplatten':{p:0.0035,f:'g'}, 'lauch':{p:0.79,f:'Stück'}, 'limette':{p:0.40,f:'Stück'},
  'löffelbiskuits':{p:0.008,f:'g'}, 'magerquark':{p:0.0028,f:'g'}, 'mais':{p:0.003,f:'g'},
  'makkaroni':{p:0.0022,f:'g'}, 'mascarpone':{p:0.011,f:'g'}, 'maultaschen':{p:0.007,f:'g'},
  'mayonnaise':{p:0.005,f:'ml'}, 'mehl':{p:0.0012,f:'g'}, 'mie-nudeln':{p:0.004,f:'g'},
  'milch':{p:0.0013,f:'ml'}, 'milchreis':{p:0.0022,f:'g'}, 'mozzarella':{p:0.011,f:'g'},
  'muskat':{p:0.04,f:'g'}, 'naturjoghurt':{p:0.003,f:'g'}, 'oliven':{p:0.012,f:'g'},
  'olivenöl':{p:0.011,f:'ml'}, 'oregano':{p:0.02,f:'g'}, 'paniermehl':{p:0.003,f:'g'},
  'paprika':{p:0.89,f:'Stück'}, 'paprikapulver':{p:0.012,f:'g'}, 'parmesan':{p:0.024,f:'g'},
  'passierte tomaten':{p:0.002,f:'g'}, 'penne':{p:0.0022,f:'g'}, 'pesto':{p:0.014,f:'g'},
  'petersilie':{p:0.79,f:'Bund'}, 'pflanzenöl':{p:0.002,f:'ml'}, 'puderzucker':{p:0.002,f:'g'},
  'quinoa':{p:0.005,f:'g'}, 'ramen-nudeln':{p:0.005,f:'g'}, 'reis':{p:0.002,f:'g'},
  'reisnudeln':{p:0.004,f:'g'}, 'ricotta':{p:0.009,f:'g'}, 'rinderhack':{p:0.013,f:'g'},
  'rindfleisch':{p:0.017,f:'g'}, 'risottoreis':{p:0.003,f:'g'}, 'römersalat':{p:1.19,f:'Stück'},
  'rote bete':{p:0.004,f:'g'}, 'rote linsen':{p:0.0028,f:'g'}, 'rote zwiebel':{p:0.30,f:'Stück'},
  'rotwein':{p:0.005,f:'ml'}, 'rucola':{p:0.014,f:'g'}, 'sahne':{p:0.003,f:'ml'},
  'salz':{p:0.001,f:'g'}, 'sauerkraut':{p:0.0025,f:'g'}, 'schmand':{p:0.005,f:'g'},
  'schnittlauch':{p:0.03,f:'g'}, 'schweinefilet':{p:0.013,f:'g'}, 'schweineschnitzel':{p:1.10,f:'Stück'},
  'seelachsfilet':{p:0.016,f:'g'}, 'sellerie':{p:1.49,f:'Stück'}, 'senf':{p:0.004,f:'ml'},
  'sojasoße':{p:0.006,f:'ml'}, 'spaghetti':{p:0.0022,f:'g'}, 'spätzle':{p:0.005,f:'g'},
  'speck':{p:0.015,f:'g'}, 'suppennudeln':{p:0.003,f:'g'}, 'süßkartoffeln':{p:0.003,f:'g'},
  'tagliatelle':{p:0.003,f:'g'}, 'tahini':{p:0.012,f:'ml'}, 'thunfisch':{p:1.79,f:'Dose'},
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
  'pfeffer':{p:0.03,f:'g'}, 'pommes frites':{p:0.003,f:'g'}, 'räucherlachs':{p:0.03,f:'g'},
  'rinderrouladen':{p:1.80,f:'Stück'}, 'rosinen':{p:0.009,f:'g'}, 'rotkohl':{p:0.0022,f:'g'},
  'salami':{p:0.014,f:'g'}, 'schmelzkäse':{p:0.009,f:'g'}, 'schweinebraten':{p:0.012,f:'g'},
  'semmelknödel':{p:0.007,f:'g'}, 'spargel':{p:0.012,f:'g'}, 'speisestärke':{p:0.004,f:'g'},
  'tortellini':{p:0.008,f:'g'}, 'tortilla-chips':{p:0.008,f:'g'}, 'vanilleeis':{p:0.005,f:'g'},
  'weißkohl':{p:0.0018,f:'g'}, 'wirsing':{p:0.0028,f:'g'}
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
  'orange':150, 'mango':200, 'fladenbrot':200
};
/* Löffel-Maße in Gramm für trockene Zutaten (EL/TL) */
const EL_GEWICHT = { 'mehl':10, 'zucker':15, 'paniermehl':8, 'kakao':6, 'currypulver':7, 'paprikapulver':8, 'chiasamen':10, 'kürbiskerne':10, 'kapern':12, 'schnittlauch':3, 'haferflocken':8 };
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
const ANGEBOTE_FALLBACK = { stand:'2026-12-19', angebote:[
  { laden:"Aldi Nord", produkt:"Frisches gemischtes Hackfleisch", preis:4.99, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Aldi Nord", produkt:"Barilla Pasta (1-kg-Packung)", preis:1.39, menge:1000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:3.99, stichwoerter:["spaghetti","penne","fusilli","makkaroni","tagliatelle","nudel"], nicht:["mie","ramen","reisnudel","suppennudel"] },
  { laden:"Aldi Nord", produkt:"Weihenstephan Frische Milch (1 l)", preis:0.95, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.49, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Aldi Nord", produkt:"Meggle Feine Butter (250 g)", preis:1.39, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:3.59, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Aldi Nord", produkt:"Milsani Reibekäse XXL (500 g)", preis:2.99, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["geriebener käse","reibekäse"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Raclette-Kartoffeln (1,5 kg)", preis:1.39, menge:1500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Aldi Nord", produkt:"Speisemöhren (2 kg)", preis:1.11, menge:2000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Cucina Nobile Lasagneblätter (500 g)", preis:0.99, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.19, stichwoerter:["lasagne"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Lachsfiletportionen (300 g)", preis:4.79, menge:300, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["lachs"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Black-Angus-Rindergulasch (600 g)", preis:9.99, menge:600, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["rindfleisch","gulasch"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Zitronen (500-g-Netz)", preis:0.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.49, stichwoerter:["zitrone"], nicht:[] },
  { laden:"Aldi Nord", produkt:"Arla Buko Frischkäse (200 g)", preis:0.88, menge:200, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.99, stichwoerter:["frischkäse"], nicht:[] },
  { laden:"Lidl", produkt:"Deluxe Wildlachsfilet (700 g)", preis:7.99, menge:700, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["lachs"], nicht:[] },
  { laden:"Lidl", produkt:"Bärenmarke Haltbare Milch (1 l)", preis:0.79, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Lidl", produkt:"Frisches gemischtes Hackfleisch (1,5 kg)", preis:7.49, menge:1500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Lidl", produkt:"Frische Hähnchenbrustfilets (600 g)", preis:4.99, menge:600, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hähnchen"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Sachsenmilch Unsere Butter (250 g)", preis:0.88, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Netto Marken-Discount", produkt:"GUT PONHOLZ Hackfleisch gemischt (800 g)", preis:5.29, menge:800, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:6.49, stichwoerter:["hackfleisch","hack"], nicht:["gehackte"] },
  { laden:"Netto Marken-Discount", produkt:"GUT PONHOLZ Rinder-Hackfleisch (500 g)", preis:4.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:5.79, stichwoerter:["rinderhack"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Möhren (2 kg)", preis:1.19, menge:2000, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Eisbergsalat (Stück)", preis:0.88, menge:1, einheit:"Stück", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:1.19, stichwoerter:["eisbergsalat"], nicht:[] },
  { laden:"Netto Marken-Discount", produkt:"Minipflaumentomaten (500 g)", preis:1.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:2.49, stichwoerter:["tomaten"], nicht:["passierte","gehackte"] },
  { laden:"Kaufland", produkt:"Barilla Classic Pasta (500 g)", preis:0.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["spaghetti","penne","fusilli","makkaroni","tagliatelle","nudel"], nicht:["mie","ramen","reisnudel","suppennudel"] },
  { laden:"Kaufland", produkt:"Meggle Butter oder Streichzart (250 g)", preis:0.99, menge:250, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["butter"], nicht:["erdnuss"] },
  { laden:"Kaufland", produkt:"Landliebe Haltbare Landmilch (1 l)", preis:0.99, menge:1000, einheit:"ml", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Kaufland", produkt:"K-PURLAND Rinderhackfleisch (500 g)", preis:4.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["rinderhack"], nicht:[] },
  { laden:"Kaufland", produkt:"K-PURLAND Rindergulasch (500 g)", preis:6.49, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:7.69, stichwoerter:["rindfleisch","gulasch"], nicht:[] },
  { laden:"Kaufland", produkt:"Deutsche Speisekartoffeln XXL (7,5 kg)", preis:5.99, menge:7500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Kaufland", produkt:"K-CLASSIC Wiener Würstchen (400 g)", preis:2.49, menge:400, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["wiener"], nicht:[] },
  { laden:"Edeka", produkt:"Philadelphia Frischkäse (195 g)", preis:0.99, menge:195, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["frischkäse"], nicht:[] },
  { laden:"Edeka", produkt:"Barilla Klassische Teigwaren (500 g)", preis:0.79, menge:500, einheit:"g", gueltigVon:"2026-12-14", gueltigBis:"2026-12-19", normalpreis:null, stichwoerter:["spaghetti","penne","fusilli","makkaroni","tagliatelle","nudel"], nicht:["mie","ramen","reisnudel","suppennudel"] },
  { laden:"Penny", produkt:"Avocado (Stück)", preis:0.79, menge:1, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["avocado"], nicht:[] },
  { laden:"Penny", produkt:"Deutsche Möhren (2-kg-Beutel)", preis:1.11, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Penny", produkt:"Romana Salatherzen (2-Stück-Packung)", preis:0.79, menge:2, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["römersalat","romana"], nicht:[] },
  { laden:"Penny", produkt:"Rotschalige Kartoffeln (1-kg-Beutel)", preis:1.29, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kartoffel"], nicht:["süß"] },
  { laden:"Penny", produkt:"Rosé-Orangen (1-kg-Netz)", preis:2.22, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:2.99, stichwoerter:["orange"], nicht:[] },
  { laden:"Penny", produkt:"Deutsche rote Äpfel (2-kg-Netz)", preis:2.22, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["apfel","äpfel"], nicht:["mus"] },
  { laden:"Penny", produkt:"MÜHLENHOF Kasseler-Minutensteaks (400 g)", preis:3.29, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.99, stichwoerter:["kassler"], nicht:[] },
  { laden:"Penny", produkt:"MÜHLENHOF Hähnchen-Innenbrustfilets (800 g)", preis:6.99, menge:800, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:8.99, stichwoerter:["hähnchen"], nicht:[] },
  { laden:"Penny", produkt:"MÜHLENHOF Hähnchen-Schenkel (2-kg-Packung)", preis:6.99, menge:2000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["hähnchenschenkel","hähnchenkeulen"], nicht:[] },
  { laden:"Penny", produkt:"WOLF Thüringer Bratwurst (700 g)", preis:3.99, menge:700, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["bratwurst"], nicht:[] },
  { laden:"Penny", produkt:"TILLMAN'S Schweinefilet (500 g)", preis:3.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["schweinefilet"], nicht:[] },
  { laden:"Penny", produkt:"Frische Hähnchen-Minutenschnitzel (400 g)", preis:3.99, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:4.99, stichwoerter:["hähnchen"], nicht:[] },
  { laden:"Penny", produkt:"SALAKIS Schafskäse (180 g)", preis:1.99, menge:180, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.99, stichwoerter:["feta","schafskäse"], nicht:[] },
  { laden:"Penny", produkt:"MILKANA Schmelzkäse (190 g)", preis:1.99, menge:190, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:2.69, stichwoerter:["schmelzkäse"], nicht:[] },
  { laden:"Penny", produkt:"BÄRENMARKE Frischmilch (1 l)", preis:0.99, menge:1000, einheit:"ml", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:1.59, stichwoerter:["milch"], nicht:["kokos","milchreis"] },
  { laden:"Penny", produkt:"BÄRENMARKE Frische Schlagsahne (500 g)", preis:1.99, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:3.29, stichwoerter:["sahne"], nicht:[] },
  { laden:"Penny", produkt:"BERIDA XXL Räucherlachs (220 g)", preis:4.29, menge:220, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["räucherlachs"], nicht:[] },
  { laden:"Penny", produkt:"Dallmayr Classic Kaffee (500 g)", preis:4.88, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Penny", produkt:"Langnese Cremissimo Bourbon Vanille (1300 ml)", preis:1.49, menge:1300, einheit:"ml", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["vanilleeis"], nicht:[] },
  { laden:"Norma", produkt:"Fjordkrone Norwegische Lachsfilets (2×125 g)", preis:4.99, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["lachsfilet"], nicht:[] },
  { laden:"Norma", produkt:"Leckerrom Gratinkäse (250 g)", preis:1.79, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["geriebener käse","reibekäse","gratinkäse"], nicht:[] },
  { laden:"Norma", produkt:"Erntekrone Champignons, Dose (280 g)", preis:0.99, menge:280, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:null, stichwoerter:["champignon"], nicht:[] },
  { laden:"Norma", produkt:"Muses Griechischer Honig (450 g)", preis:4.49, menge:450, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:5.49, stichwoerter:["honig"], nicht:[] },
  { laden:"Norma", produkt:"Gut Bartenhof Koch-Hinterschinken (300 g)", preis:1.79, menge:300, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:1.99, stichwoerter:["kochschinken"], nicht:[] },
  { laden:"Norma", produkt:"Stockmeyer Genießer-Salami XXL (165 g)", preis:2.59, menge:165, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:2.99, stichwoerter:["salami"], nicht:[] },
  { laden:"Norma", produkt:"Sprehe Chicken Haxen (750 g)", preis:4.99, menge:750, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-27", normalpreis:5.99, stichwoerter:["hähnchenkeulen","hähnchenschenkel"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Bio Möhren (1-kg-Beutel)", preis:1.49, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["karotte","möhre"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Rote Paprika (500-g-Packung)", preis:2.22, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["paprika"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Minigurken (750-g-Netz)", preis:2.22, menge:750, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["gurke"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Mini-Romana-Salat (2 Stück)", preis:0.99, menge:2, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["römersalat","romana"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Blumenkohl (Stück)", preis:2.29, menge:1, einheit:"Stück", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["blumenkohl"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Brokkoli (500 g)", preis:1.29, menge:500, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["brokkoli"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Lavazza Qualità Rossa Kaffee gemahlen (250 g)", preis:4.99, menge:250, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Lavazza Qualità Rossa Kaffeebohnen (1 kg)", preis:14.99, menge:1000, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:null, stichwoerter:["kaffee"], nicht:[] },
  { laden:"Netto (Scottie)", produkt:"Meine Fleischerei Frische Hähncheninnenfilets (400 g)", preis:3.99, menge:400, einheit:"g", gueltigVon:"2026-12-21", gueltigBis:"2026-12-24", normalpreis:4.99, stichwoerter:["hähnchen"], nicht:[] },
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
function angebotPasst(name, angebot){
  const n = normText(name);
  if (!n || !angebot) return false;
  if ((angebot.nicht || []).some(w => n.includes(normText(w)))) return false;
  return (angebot.stichwoerter || []).some(w => n.includes(normText(w)));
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
  if (b.familie === angebot.einheit) return b.menge * (angebot.preis / angebot.menge);
  return null;
}
function datumVonText(t){ const teile = String(t).split('-').map(Number); return new Date(teile[0], (teile[1] || 1) - 1, teile[2] || 1); }
/* Angebote, deren Gültigkeit die angezeigte Woche berührt */
function angeboteAktiv(tage){
  const alle = (ANGEBOTE && Array.isArray(ANGEBOTE.angebote)) ? ANGEBOTE.angebote : [];
  if (!tage || !tage.length) return alle;
  const erster = tage[0].datum, letzter = tage[tage.length - 1].datum;
  return alle.filter(a => datumVonText(a.gueltigBis) >= erster && datumVonText(a.gueltigVon) <= letzter);
}
/* Bestes (günstigstes) passendes Angebot für einen Posten in der Woche.
   Gibt { angebot, kosten } oder null zurück. */
function bestesAngebot(posten, tage){
  let best = null;
  angeboteAktiv(tage).forEach(a => {
    if (!angebotPasst(posten.name, a)) return;
    const k = angebotKosten(posten, a);
    if (k != null && (best === null || k < best.kosten)) best = { angebot: a, kosten: k };
  });
  return best;
}
/* Angebot zu einem Posten nur für die Anzeige (auch ohne Preis-Umrechnung) */
function anzeigeAngebot(posten, tage){
  const treffer = angeboteAktiv(tage).filter(a => angebotPasst(posten.name, a));
  if (!treffer.length) return null;
  const mitKosten = bestesAngebot(posten, tage);
  return mitKosten ? mitKosten.angebot : treffer[0];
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
  'datteln': [200, 'Packung'], 'eisbergsalat': [300, 'Kopf', 1], 'erbsen': [1000, 'Beutel'],
  'erdnüsse': [200, 'Packung'], 'feta': [200, 'Packung'], 'frischkäse': [200, 'Becher'],
  'fusilli': [500, 'Packung'], 'gehackte tomaten': [400, 'Dose'], 'geriebener käse': [200, 'Beutel'],
  'gnocchi': [500, 'Packung'], 'griechischer joghurt': [500, 'Becher'], 'grieß': [500, 'Packung'],
  'haferflocken': [500, 'Packung'], 'hähnchenbrust': [600, 'Schale'], 'haselnüsse': [200, 'Packung'],
  'hummus': [200, 'Becher'], 'ingwer': [100, 'Stück', 1], 'kakao': [125, 'Packung'],
  'kapern': [100, 'Glas'], 'karotten': [20, 'Beutel'], 'kartoffeln': [2000, 'Netz'],
  'kichererbsen': [400, 'Dose'], 'kidneybohnen': [400, 'Dose'], 'kirschen': [500, 'Schale'],
  'kirschtomaten': [500, 'Schale'], 'knuspermüsli': [750, 'Packung'], 'kochschinken': [200, 'Packung'],
  'kokosraspel': [200, 'Beutel'], 'kreuzkümmel': [50, 'Packung'], 'kürbis': [1000, 'Stück', 1],
  'kürbiskerne': [200, 'Beutel'], 'lachsfilet': [250, 'Schale'], 'lasagneplatten': [500, 'Packung'],
  'löffelbiskuits': [200, 'Packung'], 'magerquark': [500, 'Becher'], 'mais': [300, 'Dose'],
  'makkaroni': [500, 'Packung'], 'mascarpone': [250, 'Becher'], 'maultaschen': [300, 'Packung'],
  'mehl': [1000, 'Packung'], 'mie-nudeln': [250, 'Packung'], 'milchreis': [500, 'Packung'],
  'mozzarella': [125, 'Beutel'], 'muskat': [50, 'Packung'], 'naturjoghurt': [500, 'Becher'],
  'oliven': [200, 'Glas'], 'oregano': [25, 'Packung'], 'paniermehl': [400, 'Beutel'],
  'paprikapulver': [50, 'Packung'], 'parmesan': [200, 'Stück'], 'passierte tomaten': [500, 'Packung'],
  'penne': [500, 'Packung'], 'pesto': [190, 'Glas'], 'puderzucker': [250, 'Packung'],
  'quinoa': [500, 'Packung'], 'ramen-nudeln': [100, 'Packung'], 'reis': [1000, 'Packung'],
  'reisnudeln': [250, 'Packung'], 'ricotta': [250, 'Becher'], 'rinderhack': [500, 'Packung'],
  'rindfleisch': [500, 'Packung'], 'risottoreis': [500, 'Packung'], 'rote bete': [500, 'Packung'],
  'rote linsen': [500, 'Packung'], 'rucola': [125, 'Schale'], 'salz': [500, 'Packung'],
  'sauerkraut': [500, 'Beutel'], 'schmand': [200, 'Becher'], 'schnittlauch': [25, 'Bund'],
  'schweinefilet': [500, 'Packung'], 'seelachsfilet': [400, 'Packung'], 'spaghetti': [500, 'Packung'],
  'spätzle': [500, 'Packung'], 'speck': [200, 'Packung'], 'suppennudeln': [250, 'Packung'],
  'süßkartoffeln': [500, 'Stück', 1], 'tagliatelle': [500, 'Packung'], 'tortellini': [400, 'Packung'],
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
  'milch': [1000, 'Packung'], 'olivenöl': [500, 'Flasche'], 'pflanzenöl': [1000, 'Flasche'],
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
  'thunfisch': [1, 'Dose'], 'knoblauch': [12, 'Knolle']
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

/* Budget-Übersicht für die aktuell angezeigte Woche: eingestelltes Budget
   gegen den echten Wochenplan (Portionen wie geplant). Gesamtpreis ist der
   effektive Preis MIT Angeboten, Ersparnis = Richtwert-Gesamtpreis ohne
   Angebote minus Gesamtpreis mit Angeboten (0 €, wenn kein Angebot greift),
   Rest = Budget − Gesamtpreis (negativ = Budget überschritten).
   Alle Werte sind Richtwerte/Schätzungen. */
function budgetUebersicht(){
  const budget = (typeof daten !== 'undefined' && daten && daten.einstellungen && typeof daten.einstellungen.budget === 'number' && daten.einstellungen.budget > 0)
    ? daten.einstellungen.budget : 100;
  const wk = wochenKosten();
  const gesamt = wk.effektiv;
  const rest = budget - gesamt;
  return { budget, gesamt, richtwertGesamt: wk.richtwert, ersparnis: wk.ersparnis, rest,
    ueberschritten: rest < -0.005, treffer: wk.treffer, unbekannt: wk.unbekannt, artikel: wk.artikel };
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
  const gangIdx = g => { const i = GAENGE.indexOf(g); return i < 0 ? GAENGE.length : i; };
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

/* ---------- Auto-Planer (Teil 2) ---------- */
/* Erstellt einen Wochenplan aus den vorhandenen Rezepten: Frühstück,
   Mittag- und Abendessen für jeden Tag, Portionen = Personenanzahl.
   Auswahl-Prioritäten (seit mise-v9):
   1. ANGEBOTS-GERICHTE ZUERST: Jedes Rezept wird nach seinen
      Angebots-Treffern bewertet (Anzahl der Zutaten mit gültigem,
      günstigerem Angebot in der angezeigten Woche, gewichtet mit der
      Ersparnis pro Portion: angebotWert = Treffer + Ersparnis).
      Plätze werden vorrangig mit den Gerichten mit den besten
      Angebots-Werten gefüllt.
   2. AUFFÜLLEN NACH ABWECHSLUNG: Die restlichen Plätze werden NICHT
      nach dem günstigsten Preis gefüllt, sondern nach maximaler
      Abwechslung – es gewinnt jeweils das Gericht, das in dieser
      Woche bisher am seltensten vorkam (möglichst viele verschiedene
      Rezepte). Der Preis spielt bei der Auswahl keine Rolle mehr.
   3. BUDGET BLEIBT OBERGRENZE: Sprengt die so gewählte Woche das
      Budget, werden schrittweise die teuersten Einträge durch
      günstigere ersetzt (Angebots-Gerichte werden dabei möglichst
      geschont), bis das Budget eingehalten ist – nie still über
      Budget, wenn die günstigste Woche ins Budget passt.
   Regeln wie bisher: Ein deterministischer Zufalls-Faktor pro Rezept
   wird aus dem Startdatum der angezeigten Woche geseedet – gleiche
   Woche ergibt bei erneutem Klicken denselben Plan, die Folgewoche
   einen sichtbar anderen (Rotation über die Zufalls-Gleichstände).
   Abendessen sind nur Hauptgerichte, Mittag ist Hauptgericht, Suppe
   oder Salat (Muster 2× Hauptgericht, 3× Suppe, 2× Salat, je Woche
   neu gemischt – Suppe/Salat also leicht bevorzugt). Kein Gericht
   kommt öfter als 2× pro Woche vor (Frühstück ebenfalls max. 2×;
   nur bei sehr kleiner Rezept-Auswahl wird der Deckel gelockert),
   Mittag und Abend am selben Tag sind nie identisch. Alle Bewertungen
   rechnen pro Portion und hängen nicht von der Personenzahl ab.
   Ehrlichkeit: Reicht das Budget selbst für die günstigste sinnvolle
   Woche nicht, wird exakt diese günstigste Variante geplant und das
   Ergebnis mit ueberBudget=true und mindestKosten markiert. */
function autoPlanGenerieren(tage, budget, personen){
  /* Deterministischer Zufall aus dem Wochenstart (kein Math.random) */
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
  const frueh = [], mittagAlle = [], abend = [];
  daten.rezepte.forEach(r => {
    const kosten = rezeptKosten(r, personen);
    if (kosten == null) return;
    const eintrag = { r, kosten, kostenPP: kosten / personen, zufall: zufall(r.id), quote: 0, treffer: 0, ersparnisPP: 0, angebotWert: 0 };
    if (r.kategorie === 'Frühstück') frueh.push(eintrag);
    else if (['Hauptgericht','Suppe','Salat'].includes(r.kategorie)){
      mittagAlle.push(eintrag);
      if (r.kategorie === 'Hauptgericht') abend.push(eintrag);
    }
  });
  if (!frueh.length || !mittagAlle.length) return { eintraege: [], kosten: 0, ueberBudget: false, mindestKosten: 0, unvollstaendig: true };

  /* Günstigste sinnvolle Woche (bisheriges Verfahren, unverändert):
     Grundlage für mindestKosten und Rückfall bei zu knappem Budget. */
  function guenstigsteVariante(){
    const fruehSort = frueh.slice().sort((a, b) => a.kosten - b.kosten);
    const hauptSort = mittagAlle.slice().sort((a, b) => a.kosten - b.kosten);
    const nutzungFrueh = new Map(), nutzungHaupt = new Map();
    function waehle(liste, nutzung, deckel, verbotenId){
      let bester = null, besterScore = Infinity;
      liste.forEach(k => {
        const n = nutzung.get(k.r.id) || 0;
        if (n >= deckel || k.r.id === verbotenId) return;
        const score = k.kosten * (1 + 0.6 * n);
        if (score < besterScore){ besterScore = score; bester = k; }
      });
      if (!bester) bester = liste.find(k => k.r.id !== verbotenId) || liste[0];
      nutzung.set(bester.r.id, (nutzung.get(bester.r.id) || 0) + 1);
      return bester;
    }
    const eintraege = [];
    let kosten = 0;
    tage.forEach(tag => {
      const f = waehle(fruehSort, nutzungFrueh, 3, null);
      eintraege.push({ datum: tag.datum, slotId: 'fruehstueck', rezeptId: f.r.id, portionen: personen });
      kosten += f.kosten;
      const m = waehle(hauptSort, nutzungHaupt, 2, null);
      eintraege.push({ datum: tag.datum, slotId: 'mittag', rezeptId: m.r.id, portionen: personen });
      kosten += m.kosten;
      const a = waehle(hauptSort, nutzungHaupt, 2, m.r.id);
      eintraege.push({ datum: tag.datum, slotId: 'abend', rezeptId: a.r.id, portionen: personen });
      kosten += a.kosten;
    });
    return { eintraege, kosten };
  }
  const guenstigste = guenstigsteVariante();
  if (!abend.length || budget < guenstigste.kosten - 1e-9){
    return { eintraege: guenstigste.eintraege, kosten: guenstigste.kosten,
      ueberBudget: guenstigste.kosten > budget, mindestKosten: guenstigste.kosten, unvollstaendig: false };
  }
  /* Angebots-Bewertung je Rezept (pro Portion, personenunabhängig):
     Richtwert gegen bestes aktives Angebot je Zutat.
     treffer     = Anzahl der Zutaten mit gültigem, günstigerem Angebot
     ersparnisPP = absolute Ersparnis pro Portion in €
     angebotWert = treffer + ersparnisPP (Trefferzahl, gewichtet mit
                   der Ersparnis) – danach wird ausgewählt.
     quote       = relative Ersparnis (nur noch Anzeige-/Schutzgröße). */
  const aktiveAngebote = angeboteAktiv(tage);
  frueh.concat(mittagAlle).forEach(x => {
    let richtwert = 0, effektiv = 0, treffer = 0;
    x.r.zutaten.forEach(zz => {
      if (zz.menge == null) return;
      const posten = { menge: zz.menge / x.r.portionen, einheit: zz.einheit, name: zz.name };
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
    x.treffer = treffer;
    x.ersparnisPP = Math.max(0, richtwert - effektiv);
    x.angebotWert = treffer + x.ersparnisPP;
    x.quote = richtwert > 0 ? Math.max(0, (richtwert - effektiv) / richtwert) : 0;
  });

  /* Mittag-Muster der Woche: Suppe/Salat leicht bevorzugt, Reihenfolge
     deterministisch aus dem Wochenstart gemischt. */
  const mittagMuster = ['Hauptgericht','Hauptgericht','Suppe','Suppe','Suppe','Salat','Salat']
    .map((kategorie, i) => ({ kategorie, z: zufall('mittag-muster-' + i) }))
    .sort((a, b) => a.z - b.z)
    .map(x => x.kategorie);

  /* Auswahl pro Platz in zwei Prioritäten:
     1) Angebots-Gerichte zuerst: Unter den wählbaren Kandidaten mit
        mindestens einem Angebots-Treffer gewinnt der höchste
        angebotWert; Gleichstand entscheidet der Wochen-Zufall
        (Rotation von Woche zu Woche).
     2) Auffüllen nach Abwechslung: Sonst gewinnt der Kandidat mit der
        bisher geringsten Nutzung in dieser Woche (möglichst viele
        verschiedene Rezepte); Gleichstand wieder über den Zufall.
     Der Preis spielt bei der Auswahl KEINE Rolle – durchgesetzt wird
     er nur über die Budget-Obergrenze (Verbilligen weiter unten).
     Deckel wie bisher: kein Gericht öfter als 2× pro Woche; nur bei
     sehr kleiner Rezept-Auswahl wird der Deckel gelockert, das
     Tages-Verbot (Mittag ≠ Abend) bleibt immer bestehen. */
  function waehleVariante(liste, nutzung, verbotenId){
    let pool = liste.filter(x => (nutzung.get(x.r.id) || 0) < 2 && x.r.id !== verbotenId);
    if (!pool.length) pool = liste.filter(x => x.r.id !== verbotenId);
    if (!pool.length) pool = liste;
    const mitAngebot = pool.filter(x => x.treffer > 0);
    let bester;
    if (mitAngebot.length){
      bester = mitAngebot.slice().sort((a, b) =>
        (b.angebotWert - a.angebotWert) || (b.zufall - a.zufall))[0];
    } else {
      bester = pool.slice().sort((a, b) =>
        ((nutzung.get(a.r.id) || 0) - (nutzung.get(b.r.id) || 0)) || (b.zufall - a.zufall))[0];
    }
    nutzung.set(bester.r.id, (nutzung.get(bester.r.id) || 0) + 1);
    return bester;
  }
  const nutzungFrueh = new Map(), nutzungHaupt = new Map();
  const auswahl = [];
  tage.forEach((tag, i) => {
    const f = waehleVariante(frueh, nutzungFrueh, null);
    auswahl.push({ datum: tag.datum, slotId: 'fruehstueck', x: f });
    let mittagListe = mittagAlle.filter(x => x.r.kategorie === mittagMuster[i % mittagMuster.length]);
    if (!mittagListe.length) mittagListe = mittagAlle;
    const m = waehleVariante(mittagListe, nutzungHaupt, null);
    auswahl.push({ datum: tag.datum, slotId: 'mittag', x: m });
    const a = waehleVariante(abend, nutzungHaupt, m.r.id);
    auswahl.push({ datum: tag.datum, slotId: 'abend', x: a });
  });
  let kosten = auswahl.reduce((summe, p) => summe + p.x.kosten, 0);

  /* Schrittweise verbilligen, bis das Budget (die einzige
     Kosten-Obergrenze) passt: jeweils den Tausch mit der größten
     Ersparnis wählen; Angebots-Gerichte werden geschont,
     Wiederholungen leicht bestraft. Zuerst bleibt die
     Mittag-Kategorie erhalten, danach darf Mittag frei wechseln. */
  function verbillige(ziel, mittagFrei){
    for (let schritt = 0; schritt < 80 && kosten > ziel + 1e-9; schritt++){
      const nutzungF = new Map(), nutzungH = new Map();
      auswahl.forEach(p => {
        const map = p.slotId === 'fruehstueck' ? nutzungF : nutzungH;
        map.set(p.x.r.id, (map.get(p.x.r.id) || 0) + 1);
      });
      let besterTausch = null;
      auswahl.forEach(p => {
        let kandidaten;
        if (p.slotId === 'fruehstueck') kandidaten = frueh;
        else if (p.slotId === 'abend') kandidaten = abend;
        else kandidaten = mittagFrei ? mittagAlle : mittagAlle.filter(x => x.r.kategorie === p.x.r.kategorie);
        const anderes = p.slotId === 'fruehstueck' ? null : auswahl.find(q =>
          q !== p && q.slotId !== 'fruehstueck' && q.datum.getTime() === p.datum.getTime());
        kandidaten.forEach(y => {
          if (y.r.id === p.x.r.id) return;
          if (anderes && y.r.id === anderes.x.r.id) return;
          const n = (p.slotId === 'fruehstueck' ? nutzungF : nutzungH).get(y.r.id) || 0;
          if (n >= 2) return;
          const ersparnisPP = p.x.kostenPP - y.kostenPP;
          if (ersparnisPP <= 0) return;
          let wert = ersparnisPP / (1 + n * 0.5);
          if (p.x.treffer > 0) wert *= 0.45; /* Angebots-Gericht möglichst behalten */
          if (y.treffer > 0) wert *= 1.3;   /* Ersatz mit Angebots-Treffer bevorzugen */
          if (!besterTausch || wert > besterTausch.wert + 1e-12){
            besterTausch = { p, y, ersparnis: ersparnisPP * personen, wert };
          }
        });
      });
      if (!besterTausch) break;
      kosten -= besterTausch.ersparnis;
      besterTausch.p.x = besterTausch.y;
    }
  }
  verbillige(budget, false);
  if (kosten > budget + 1e-9) verbillige(budget, true);
  if (kosten > budget + 1e-9){
    /* Selbst die verbilligte Variante sprengt das Budget (nur bei sehr
       kleiner Rezept-Auswahl denkbar): ehrlich zur günstigsten Woche,
       die an dieser Stelle garantiert ins Budget passt. */
    return { eintraege: guenstigste.eintraege, kosten: guenstigste.kosten,
      ueberBudget: false, mindestKosten: guenstigste.kosten, unvollstaendig: false };
  }
  return {
    eintraege: auswahl.map(p => ({ datum: p.datum, slotId: p.slotId, rezeptId: p.x.r.id, portionen: personen })),
    kosten, ueberBudget: false, mindestKosten: guenstigste.kosten, unvollstaendig: false
  };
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
  if (!d.einstellungen || typeof d.einstellungen !== 'object') d.einstellungen = { wochenstart:'montag' };
  if (d.einstellungen.wochenstart !== 'sonntag') d.einstellungen.wochenstart = 'montag';
  /* Auto-Planer: Budget pro Woche (Standard 100 €) und Personen (Standard 2, 1–8) */
  if (typeof d.einstellungen.budget !== 'number' || !(d.einstellungen.budget > 0)) d.einstellungen.budget = 100;
  d.einstellungen.personen = Math.min(8, Math.max(1, Math.round(Number(d.einstellungen.personen) || 2)));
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
function aktiveWochenId(){ return isoKey(angezeigterMontag()); }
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
    const hatEintraege = tage.some(t => SLOTS.some(s => planEintrag(t.datum, s.id)));
    if (hatEintraege && confirm('Den Plan dieser Woche leeren? Auch die Häkchen der Einkaufsliste werden zurückgesetzt.')){
      tage.forEach(t => SLOTS.forEach(s => setzePlanEintrag(t.datum, s.id, null)));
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
    box.innerHTML = '<p class="budget-leer">Noch nichts geplant – sobald Gerichte in dieser Woche stehen, siehst du hier Gesamtpreis und Ersparnis.</p>';
    return;
  }
  const restZeile = b.ueberschritten
    ? '<div class="budget-zeile rest ueberschritten"><span>Rest vom Budget</span><strong>' + euro(b.rest) + ' – Budget überschritten!</strong></div>'
    : '<div class="budget-zeile rest"><span>Rest vom Budget</span><strong>' + euro(b.rest) + '</strong></div>';
  box.innerHTML =
    '<h4>💰 Budget-Übersicht dieser Woche</h4>' +
    '<div class="budget-zeile"><span>Budget</span><strong>' + euro(b.budget) + '</strong></div>' +
    '<div class="budget-zeile"><span>Gesamtpreis der Woche (mit Angeboten)</span><strong>ca. ' + euro(b.gesamt) + '</strong></div>' +
    '<div class="budget-zeile"><span>Ersparnis durch Angebote</span><strong>ca. ' + euro(b.ersparnis) + '</strong></div>' +
    restZeile +
    '<p class="budget-hinweis">Richtwerte/Schätzung – keine echten Ladenpreise.' +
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
    if (!wk.artikel){ wkEl.textContent = ''; }
    else {
      let text = 'Geschätzte Kosten dieser Woche: ca. ' + euro(wk.effektiv);
      if (wk.ersparnis > 0.005) text += ' (mit Angeboten · Richtwert ' + euro(wk.richtwert) + ' · Ersparnis ca. ' + euro(wk.ersparnis) + ')';
      text += ' – Richtwerte/Schätzung';
      if (wk.unbekannt) text += ' · ' + wk.unbekannt + ' Posten ohne Richtwert';
      wkEl.textContent = text;
    }
  }
  zeigeBudgetUebersicht();
  /* Auto-Planer-Felder mit den gespeicherten Werten synchronisieren */
  const bFeld = document.getElementById('ap-budget'), pFeld = document.getElementById('ap-personen');
  if (bFeld && document.activeElement !== bFeld) bFeld.value = daten.einstellungen.budget;
  if (pFeld && document.activeElement !== pFeld) pFeld.value = daten.einstellungen.personen;
  planRaster.innerHTML = tage.map(tag => {
    const slots = SLOTS.map(slot => {
      const eintrag = planEintrag(tag.datum, slot.id);
      const r = eintrag ? rezept(eintrag.rezeptId) : null;
      if (r){
        return `<button type="button" class="slot" data-datum="${datumText(tag.datum)}" data-slot="${slot.id}">
          <span class="slot-name">${slot.name}</span>
          <span class="slot-gericht">${esc(r.icon || '🍽️')} ${esc(r.name)}</span>
          <span class="slot-meta">${eintrag.portionen} Port. · ${r.zeit} Min.</span>
        </button>`;
      }
      return `<button type="button" class="slot" data-datum="${datumText(tag.datum)}" data-slot="${slot.id}">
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
    s.addEventListener('click', () => oeffnePicker(datumVonText(s.dataset.datum), s.dataset.slot));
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
  speichern();
  zeigeBudgetUebersicht();
}
apBudgetFeld.addEventListener('change', apWerteSpeichern);
apPersonenFeld.addEventListener('change', apWerteSpeichern);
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
  const wk = wochenKosten();
  if (erg.ueberBudget){
    info.textContent = '⚠️ Budget zu knapp: Selbst die günstigste sinnvolle Woche kostet ca. ' + euro(erg.mindestKosten) +
      ' (Richtwerte). Eingeplant wurde diese günstigste Variante – für ' + personen + (personen === 1 ? ' Person' : ' Personen') +
      ' wären also mindestens ca. ' + euro(erg.mindestKosten) + ' nötig statt der eingestellten ' + euro(budget) + '.';
  } else {
    info.textContent = '✅ Plan erstellt für ' + personen + (personen === 1 ? ' Person' : ' Personen') +
      '. Geschätzte Kosten: ca. ' + euro(wk.effektiv) + ' von ' + euro(budget) + ' Budget (Richtwerte/Schätzung' +
      (wk.ersparnis > 0.005 ? ', aktuelle Angebote eingerechnet' : '') +
      '). Abwechslung und Angebote der Woche sind berücksichtigt – nächste Woche rotiert der Plan.';
  }
});

/* ---------- Picker (Gericht wählen) ---------- */
let pickerDatum = new Date(), pickerSlot = 'mittag';
const pickerRahmen = document.getElementById('picker-rahmen');
function oeffnePicker(datum, slotId){
  pickerDatum = new Date(datum.getFullYear(), datum.getMonth(), datum.getDate());
  pickerSlot = slotId;
  const slot = SLOTS.find(s => s.id === slotId);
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
      setzePlanEintrag(pickerDatum, pickerSlot, { rezeptId: r.id, portionen: r.portionen });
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
    if (zz.menge == null) return `<li>${esc(zz.name)}</li>`;
    /* Wie in der Einkaufsliste: erst auf g/ml normalisieren, dann wieder
       hübsch anzeigen (1000 ml → 1 l, 1200 ml → 1,2 l, 1000 g → 1 kg) */
    const norm = normEinheit(zz.menge * faktor, zz.einheit || '');
    const anz = anzeigeMenge(norm.menge, norm.einheit);
    return `<li><strong>${zahl(anz.menge)}${anz.einheit ? ' ' + esc(anz.einheit) : ''}</strong> ${esc(zz.name)}</li>`;
  }).join('');
  const schritte = (r.schritte || '').split('\n').map(s => s.trim()).filter(Boolean);
  const presets = [1, 2, 4, 6, 8].map(n =>
    `<button type="button" class="chip preset${n === detailPortionen ? ' aktiv' : ''}" data-preset="${n}">${n}</button>`).join('');
  const kostenGesamt = rezeptKosten(r, detailPortionen);
  const kostenZeile = kostenGesamt != null
    ? `<p class="kosten-zeile">💶 ca. ${euro(kostenGesamt / detailPortionen)} pro Portion · ca. ${euro(kostenGesamt)} für ${detailPortionen} ${detailPortionen === 1 ? 'Portion' : 'Portionen'} <span class="kosten-hinweis">(Richtwerte/Schätzung – keine echten Ladenpreise)</span></p>`
    : `<p class="kosten-zeile">💶 Kosten nicht berechenbar – für mindestens eine Zutat fehlt ein Richtwert. <span class="kosten-hinweis">(Richtwerte/Schätzung)</span></p>`;
  document.getElementById('detail-inhalt').innerHTML = `
    <div class="detail-meta">
      <span>${esc(r.kategorie)}</span><span>⏱ ${r.zeit} Minuten</span>
      <span>👥 <button type="button" class="mini-knopf" id="d-weniger" aria-label="Weniger Portionen">−</button> ${detailPortionen} Portionen <button type="button" class="mini-knopf" id="d-mehr" aria-label="Mehr Portionen">+</button></span>
    </div>
    <div class="preset-zeile"><span class="preset-label">Portionen:</span>${presets}</div>
    ${kostenZeile}
    <h3>Zutaten</h3><ul>${zutaten}</ul>
    ${schritte.length ? '<h3>Zubereitung</h3><ol>' + schritte.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : ''}`;
  document.getElementById('d-mehr').addEventListener('click', () => { detailPortionen = Math.min(24, detailPortionen + 1); zeigeDetail(); });
  document.getElementById('d-weniger').addEventListener('click', () => { detailPortionen = Math.max(1, detailPortionen - 1); zeigeDetail(); });
  document.querySelectorAll('#detail-inhalt [data-preset]').forEach(b => b.addEventListener('click', () => { detailPortionen = Number(b.dataset.preset); zeigeDetail(); }));
}
document.getElementById('detail-bearbeiten').addEventListener('click', () => { detailRahmen.hidden = true; oeffneFormular(detailId); });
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
  const bisher = formularId ? rezept(formularId) : null;
  const datenObj = {
    name, kategorie,
    zeit: Math.max(1, parseInt(document.getElementById('f-zeit').value, 10) || 30),
    portionen: Math.max(1, parseInt(document.getElementById('f-portionen').value, 10) || 2),
    zutaten,
    schritte: document.getElementById('f-schritte').value.trim(),
    /* Beim Bearbeiten bleibt das vorhandene Icon erhalten */
    icon: bisher && bisher.icon ? bisher.icon : (KATEGORIE_ICONS[kategorie] || '🍽️')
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
function bisKurz(t){ return datumVonText(t).toLocaleDateString('de-DE', { weekday: 'short', day: 'numeric', month: 'numeric' }); }
function sammleEinkauf(){
  const sammlung = new Map();
  const planEintraege = [];
  angezeigteTage().forEach(tag => {
    SLOTS.forEach(slot => {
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
      infoBox.innerHTML = '<p class="angebote-summary">' + zeile + '<br><span class="angebote-stand">' + standText + ' · Alle Preise sind Richtwerte/Schätzungen – regionale Abweichungen möglich.</span></p>';
    }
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
    return `<label class="eintrag${woche.erledigt[key] ? ' fertig' : ''}">
      <input type="checkbox" data-auto="${esc(key)}"${woche.erledigt[key] ? ' checked' : ''}>
      <span class="e-text">${anzeige ? '<span class="e-menge">' + zahl(anzeige.menge) + (anzeige.einheit ? ' ' + esc(anzeige.einheit) : '') + '</span> ' : ''}${esc(a.name)}</span>${angHtml}${nettoHtml(p.netto)}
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
    GAENGE.forEach(gang => {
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
    /* Aktion (a): Kaufmengen aller abgehakten Artikel ins Lager addieren,
       Häkchen danach zurücksetzen. */
    const w = aktiveWoche();
    const grp = listeGruppieren(sammleEinkauf(), angezeigteTage(), w.manuell);
    const alle = [...grp.ladenGruppen.flatMap(g => g.posten), ...grp.ohneAngebot.posten];
    const fertig = alle.filter(p => p.artikel && w.erledigt[autoKey(p.artikel)]);
    const n = lagerUebernehmen(fertig);
    fertig.forEach(p => { delete w.erledigt[autoKey(p.artikel)]; });
    speichern(); zeigeListe(); zeigeBadge();
    const status = document.getElementById('lager-liste-status');
    if (status) status.textContent = '✓ ' + n + (n === 1 ? ' Artikel wurde' : ' Artikel wurden') + ' ins Lager übernommen.';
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
  return `<div class="lager-zeile${bestand > 0 ? '' : ' leer'}">
    <div class="lager-info">
      <span class="lager-name">${esc(lagerAnzeigeName(n))}</span>
      <span class="lager-pack">1 ${esc(pack.b)} = ${fmt(anzeigeMenge(pack.m, fam))}${pack.lose ? ' · lose Ware (Referenzmenge)' : ''}</span>
      <span class="lager-bestand">Bestand: <strong>${bestand > 0 ? fmt(anzeigeMenge(bestand, fam)) : '0 ' + esc(fam)}</strong></span>
    </div>
    <div class="lager-steuerung">
      <button type="button" data-lager-minus="${esc(n)}" aria-label="Bestand verringern">−</button>
      <input type="number" data-lager-input="${esc(n)}" value="${bestand}" min="0" step="${lagerSchritt(n)}" aria-label="Bestand von ${esc(lagerAnzeigeName(n))} in ${esc(fam)}">
      <span class="lager-einheit">${esc(fam)}</span>
      <button type="button" data-lager-plus="${esc(n)}" aria-label="Bestand erhöhen">+</button>
      <button type="button" class="knopf sekundaer klein" data-lager-pack="${esc(n)}">+1 ${esc(pack.b)}</button>
    </div>
  </div>`;
}
function zeigeLager(){
  const box = document.getElementById('lager-inhalt');
  if (!box) return;
  const suche = lagerSuche.trim().toLowerCase();
  const namen = Object.keys(PREISE);
  const vorraetig = namen.filter(n => lagerBestand(n) > 0).length;
  const kopf = document.getElementById('lager-zusammenfassung');
  if (kopf) kopf.textContent = vorraetig + ' von ' + namen.length + ' Zutaten sind vorrätig.';
  let html = '';
  let treffer = 0;
  GAENGE.forEach(gang => {
    const gruppe = namen.filter(n => gangFuer(n) === gang && (!suche || n.includes(suche)));
    if (!gruppe.length) return;
    /* Vorrätige zuerst, leere Bestände ausgegraut ans Gruppenende */
    gruppe.sort((a, b) => ((lagerBestand(b) > 0) - (lagerBestand(a) > 0)) || a.localeCompare(b, 'de'));
    html += `<div class="gang-gruppe"><h4>${gangIcon(gang)} ${gang}</h4>`;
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
    zeigeLager();
  }));
  box.querySelectorAll('[data-lager-input]').forEach(inp => inp.addEventListener('change', () => {
    const n = inp.dataset.lagerInput;
    const wert = parseFloat(String(inp.value).replace(',', '.'));
    lagerSetzen(n, isNaN(wert) ? 0 : wert);
    zeigeLager();
  }));
}
document.getElementById('lager-suche').addEventListener('input', e => { lagerSuche = e.target.value; zeigeLager(); });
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
  document.getElementById('koch-titel').textContent = (r.icon || '🍽️') + ' ' + r.name;
  document.getElementById('koch-meta').textContent = detailPortionen + (detailPortionen === 1 ? ' Portion' : ' Portionen') + ' · ' + r.zeit + ' Minuten';
  document.getElementById('koch-inhalt').innerHTML =
    '<h3>Zutaten</h3><ul>' + zutaten + '</ul>' +
    (schritte.length ? '<h3>Zubereitung</h3><ol>' + schritte.map(s => '<li>' + esc(s) + '</li>').join('') + '</ol>' : '');
  kochRahmen.hidden = false;
  kochRahmen.scrollTop = 0;
  /* Bildschirm wach halten, solange gekocht wird (falls das Gerät es erlaubt) */
  if (navigator.wakeLock && navigator.wakeLock.request){
    navigator.wakeLock.request('screen').then(w => { wachSperre = w; }).catch(() => {});
  }
});
function schliesseKochmodus(){
  kochRahmen.hidden = true;
  if (wachSperre){ wachSperre.release().catch(() => {}); wachSperre = null; }
}
document.getElementById('koch-schliessen').addEventListener('click', schliesseKochmodus);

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

/* ---------- Einstellungen ---------- */
function zeigeEinstellungen(){
  const start = wochenstart();
  document.getElementById('ws-montag').classList.toggle('aktiv', start === 'montag');
  document.getElementById('ws-sonntag').classList.toggle('aktiv', start === 'sonntag');
}
function setzeWochenstart(wert){
  daten.einstellungen.wochenstart = wert;
  speichern(); zeigeEinstellungen(); zeigePlaner(); zeigeListe(); zeigeBadge();
}
document.getElementById('ws-montag').addEventListener('click', () => setzeWochenstart('montag'));
document.getElementById('ws-sonntag').addEventListener('click', () => setzeWochenstart('sonntag'));
document.getElementById('backup-export').addEventListener('click', () => {
  const blob = new Blob([JSON.stringify({ ...daten, lager }, null, 2)], { type: 'application/json' });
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
    if (!gueltig){ alert('Das ist kein gültiges Mise-Backup (Rezeptliste fehlt oder ist beschädigt).'); return; }
    if (!confirm('Backup importieren? Deine aktuellen Daten (Rezepte, Pläne, Listen) werden durch das Backup ersetzt.')) return;
    daten = normalisieren(geparst);
    if (geparst.lager && typeof geparst.lager === 'object'){
      try { localStorage.setItem(LAGER_KEY, JSON.stringify(geparst.lager)); } catch (e) {}
      lager = lagerLaden();
    }
    wochenVersatz = 0;
    speichern();
    zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge(); zeigeEinstellungen();
    alert('Backup wurde importiert.');
  };
  leser.readAsText(datei);
});
document.getElementById('daten-loeschen').addEventListener('click', () => {
  if (!confirm('Wirklich ALLE Daten löschen? Alle eigenen Rezepte, Pläne und Listen gehen verloren.')) return;
  if (!confirm('Bist du ganz sicher? Das lässt sich nicht rückgängig machen (außer über ein vorher exportiertes Backup).')) return;
  localStorage.removeItem(SPEICHER_KEY);
  localStorage.removeItem(LAGER_KEY);
  lager = {};
  daten = laden();
  wochenVersatz = 0;
  speichern();
  zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge();
  wechsleView('planer');
  alert('Alle Daten wurden gelöscht. Die App startet mit den mitgelieferten Rezepten neu.');
});

/* ---------- Sheets schließen ---------- */
function schliesseAlle(){ pickerRahmen.hidden = true; detailRahmen.hidden = true; formularRahmen.hidden = true; importRahmen.hidden = true; }
document.querySelectorAll('[data-schliessen]').forEach(b => b.addEventListener('click', schliesseAlle));
[pickerRahmen, detailRahmen, formularRahmen, importRahmen].forEach(r => {
  r.addEventListener('click', e => { if (e.target === r) schliesseAlle(); });
});

/* ---------- Start ---------- */
zeigePlaner(); zeigeFilter(); zeigeRezepte(); zeigeListe(); zeigeBadge(); wechsleView('planer');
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
