/* Offline German → English learner dictionary (sample, ~400 entries).
 * Format per line:  lemma | pos | English | CEFR | extra forms (comma) | short note
 * pos: n:m / n:f / n:n / n:pl (noun + gender), v, adj, adv, prep, conj, pron, art, part, num, intj, poss
 * A lemma may carry "@tag" to disambiguate (shown without the tag).
 * Regular endings are handled by the lookup (js/smart.js); list only irregular forms. */
window.LS = window.LS || {};
LS.DICT_RAW = LS.DICT_RAW || {};
LS.DICT_RAW.de = `
der|art|the (masculine)|A1|den,dem,des|Definite article. Changes with case: der (nom.), den (acc.), dem (dat.), des (gen.).
die|art|the (feminine / plural)|A1||Definite article for feminine nouns and for all plurals.
das|art|the (neuter); that|A1||Also a pronoun: „Das ist schön.“ = That is nice.
ein|art|a, an; one|A1|eine,einen,einem,einer,eines|Indefinite article; endings follow gender and case.
kein|art|no, not a|A1|keine,keinen,keinem,keiner|Negates nouns: kein Licht = no light.
dieser|pron|this|A1|diese,dieses,diesen,diesem|Demonstrative: dieses Jahr = this year.
jener|pron|that (literary)|B2|jene,jenes,jenen,jenem|Formal/literary “that”: an jenem Morgen = on that morning.
derselbe|pron|the same|B2|demselben,denselben,dieselbe,dasselbe|in demselben Haus = in the same house.
und|conj|and|A1||
oder|conj|or|A1||
aber|conj|but|A1||Coordinating — the word order does not change.
doch|part|but, yet; after all|B1||Contradicts an expectation: „Schließlich durfte sie doch fahren.“ = In the end she was allowed to go after all.
denn|conj|because, for|A2||Like „weil“, but the verb stays in 2nd position.
weil|conj|because|A2||Sends the verb to the end: …, weil sie Angst hatte.
dass|conj|that|A2||Subordinating: the verb goes to the end of the clause.
als|conj|when (past, single event); than; as|A2||„Als Lena ankam…“ = When Lena arrived…
wenn|conj|if; whenever|A2||
während|conj|while; during|B1||As a conjunction: while. As a preposition (+gen.): during.
obwohl|conj|although|B1||Verb goes to the end: obwohl er suchte.
obgleich|conj|although (formal)|C1||Literary synonym of „obwohl“.
obschon|conj|although (literary)|C2||Rare, elevated synonym of „obwohl“.
wenngleich|conj|even though (literary)|C2||
bevor|conj|before|B1||
ehe|conj|before (literary)|C1||Elevated synonym of „bevor“.
bis|conj|until; by|A2||
damit|conj|so that|B1||Expresses purpose: damit Besucher den Weg fanden.
sodass|conj|so that, with the result that|B2||Expresses a result.
indes|conj|while, whereas (literary)|C2||
derweil|adv|meanwhile (literary)|C2||
wie|conj|how; like, as|A1||
wo|adv|where|A1||
ich|pron|I|A1|mich,mir|
du|pron|you (informal)|A1|dich,dir|
er|pron|he; it|A1|ihn,ihm|
sie|pron|she; they; (Sie) you (formal)|A1|ihnen,Ihnen|
es|pron|it|A1||
wir|pron|we|A1|uns|
man|pron|one, you, people|A2||
sich|pron|oneself, himself, herself, themselves|A2||Reflexive pronoun.
niemand|pron|nobody|A2|niemanden,niemandem|
jeder|pron|every, each|A1|jede,jedes,jeden,jedem|
alle|pron|all, everyone|A1|allen,alles|
etwas|pron|something; a little|A1||
nichts|pron|nothing|A1||
mein|poss|my|A1|meine,meinen,meinem,meiner|
dein|poss|your (informal)|A1|deine,deinen,deinem|
ihr|poss|her; their; (Ihr) your formal|A1|ihre,ihren,ihrem,ihrer,ihres,Ihren,Ihre|Also the pronoun „ihr“ = you (plural).
sein@poss|poss|his; its|A1|seine,seinen,seinem,seiner,seines|
unser|poss|our|A1|unsere,unseren,unserem,unserer|
dessen|pron|whose (masc./neut.)|B2||Relative genitive: das Haus, dessen Dach… = the house whose roof…
deren|pron|whose (fem./plural)|B2||Relative genitive: Rosen, deren Blüten… = roses whose blossoms…
sein|v|to be|A1|bin,bist,ist,sind,seid,war,warst,waren,gewesen,wäre,sei|sein – war – ist gewesen. Irregular in every tense.
haben|v|to have|A1|habe,hast,hat,habt,hatte,hattest,hatten,gehabt,hätte,hätten|haben – hatte – hat gehabt. Also forms the perfect tense.
werden|v|to become; will (future); passive|A2|werde,wirst,wird,wurde,wurden,geworden|Also builds the passive: „wurde … verschluckt“ = was swallowed.
können|v|can, to be able to|A1|kann,kannst,konnte,konnten,gekonnt,könnte|
dürfen|v|may, to be allowed to|A2|darf,darfst,durfte,durften,dürfte|„Dürfte ich…?“ = Might I…? (very polite).
wollen|v|to want|A1|will,willst,wollte,wollten|
sollen|v|should, to be supposed to|A2|soll,sollst,sollte,sollten|„sollte stattfinden“ = was (supposed) to take place.
mögen|v|to like; may|A2|mag,magst,mochte,möchte,möchten|„möchte“ = would like.
müssen|v|must, to have to|A1|muss,musst,musste,mussten|
lassen|v|to let; to leave; to have something done|B1|lässt,ließ,ließen,gelassen|„sich erweichen lassen“ = to let oneself be persuaded.
wohnen|v|to live (somewhere)|A1||Regular verb: wohnte – hat gewohnt.
leben|v|to live|A1||
fahren|v|to go (by vehicle), to drive, to ride|A1|fährt,fährst,fuhr,fuhren,gefahren|fahren – fuhr – ist gefahren.
gehen|v|to go, to walk|A1|geht,ging,gingen,gegangen|gehen – ging – ist gegangen.
losgehen|v|to set off|A2|geht los,ging los,losgegangen|Separable: „Sie geht los.“
kommen|v|to come|A1|kommt,kam,kamen,gekommen|kommen – kam – ist gekommen.
mitkommen|v|to come along|A2|kommt mit,kam mit,mitgekommen|Separable verb.
ankommen|v|to arrive|A2|kam an,angekommen|Separable: „Als Lena ankam…“
sitzen|v|to sit|A1|sitzt,saß,saßen,gesessen|sitzen – saß – hat gesessen.
liegen|v|to lie (be lying)|A1|liegt,lag,lagen,gelegen|liegen – lag – hat gelegen.
stehen|v|to stand|A1|steht,stand,standen,gestanden|„Im Brief steht…“ = The letter says…
sagen|v|to say|A1||
sprechen|v|to speak|A1|spricht,sprach,gesprochen|
öffnen|v|to open|A1|öffnet,öffnete,geöffnet|
finden|v|to find|A1|findet,fand,fanden,gefunden|finden – fand – hat gefunden.
laufen|v|to run; to walk|A1|läuft,lief,liefen,gelaufen|laufen – lief – ist gelaufen.
rennen|v|to run, to race|A2|rannte,rannten,gerannt|
nehmen|v|to take|A1|nimmt,nahm,nahmen,genommen|nehmen – nahm – hat genommen.
geben|v|to give|A1|gibt,gab,gaben,gegeben|„es gibt“ = there is / there are.
bringen|v|to bring|A1|bring,bringt,brachte,gebracht|
sehen|v|to see|A1|sieht,sah,sahen,gesehen|sehen – sah – hat gesehen.
lachen|v|to laugh|A1||
weinen|v|to cry|A2||
malen|v|to paint|A1||
hören|v|to hear; to listen|A1||
klopfen|v|to knock|A2||
lächeln|v|to smile|A2|lächelte,gelächelt|
trinken|v|to drink|A1|trank,getrunken|
suchen|v|to look for, to search|A1||
backen|v|to bake|A2|backte,gebacken|
helfen|v|to help|A1|hilft,half,halfen,geholfen|+ dative: jemandem helfen.
wachsen|v|to grow|A2|wächst,wuchs,gewachsen|
begrüßen|v|to greet, to welcome|A2|begrüßte,begrüßt|
verbringen|v|to spend (time)|B1|verbrachte,verbracht|
umarmen|v|to hug|B1|umarmte,umarmt|
warten|v|to wait|A1|wartet,wartete,gewartet|„auf jemanden warten“ = to wait for someone.
schreiben|v|to write|A1|schrieb,geschrieben|
lesen|v|to read|A1|liest,las,gelesen|
stammen|v|to come from, to originate|B1|stammte|„Der Brief stammte von…“ = The letter was from…
folgen|v|to follow|B1|folgte,gefolgt|+ dative: Bruno folgte ihr.
entdecken|v|to discover|B1|entdeckte,entdeckt|
befinden|v|to be (located)|B1|befanden,befand|„sich befinden“ = to be located.
sterben|v|to die|A2|stirbt,starb,gestorben|sterben – starb – ist gestorben.
versterben|v|to pass away (formal)|C1|verstorben|
bemerken|v|to notice|B1|bemerkte,bemerkt|
stellen|v|to put, to place (upright)|A2|stellte,gestellt|
fallen|v|to fall|A2|fällt,fiel,gefallen|„jemandem fällt etwas auf“ = someone notices something.
auffallen|v|to catch someone's eye|B2|fiel auf|Separable: „Da fiel ihr ein Schimmer auf.“
packen|v|to pack; to grab|A2||
bitten|v|to ask, to request|A2|bat,gebeten|„bitten“ = request; not „fragen“ (ask a question).
nicken|v|to nod|B1||
aufstehen|v|to get up|A1|stand auf,aufgestanden|Separable verb.
aufgehen|v|to rise (sun)|B1|ging auf,aufgegangen|„die Sonne geht auf“ = the sun rises.
zittern|v|to tremble|B1|zitternd,zitternden|„mit zitternden Händen“ = with trembling hands.
erkennen|v|to recognise|B1|erkannte,erkannt|
wiedererkennen|v|to recognise (again)|B2|wiedererkannte|
verbergen|v|to hide|B2|verbirgt,verbarg,verborgen|„sich verbergen“ = to be hidden.
anvertrauen|v|to confide, to entrust|B2|anzuvertrauen|
markieren|v|to mark|B1|markierte,markiert|
stoßen|v|to push; (auf) to come across|B2|stieß,gestoßen|„auf etwas stoßen“ = to come across something.
erblicken|v|to catch sight of|C1|erblickte|
bestehen|v|to insist (auf); to consist; to pass|B2|bestanden|„darauf bestehen“ = to insist on it.
meinen|v|to think, to mean|A2||
reisen|v|to travel|A1||
verschlucken|v|to swallow|B2|verschluckt|„wie vom Erdboden verschluckt“ = vanished without a trace.
blühen|v|to bloom|B1|blühten|
dösen|v|to doze|B2|döste|
ausstrecken|v|to stretch out|B2|ausgestreckt|„sich ausstrecken“ = to stretch out.
flüstern|v|to whisper|B1|flüsterte|
raunen|v|to murmur (literary)|C1|raunte|
eilen|v|to hurry|B2|eilte|„entgegeneilen“ = hurry towards someone.
hüten|v|to guard, to keep|C1|gehütet|
aufbewahren|v|to keep, to store|B2|aufbewahrt|
versinken|v|to sink|C1|versank|
leuchten|v|to shine, to glow|B1|leuchteten|
glühen|v|to glow|C1|glühten|
schließen|v|to close|A2|schloss,geschlossen|
schimmern|v|to shimmer|B2|schimmerte|
gehen@nach|v|to follow (a sound)|B2||„einem Geräusch nachgehen“ = to follow a sound.
fürchten|v|to fear|B2|fürchtete|
ausrutschen|v|to slip|B2|auszurutschen|
stürzen|v|to fall; to rush|B2|stürzte|
führen|v|to lead|A2|führt,führte|
spannen|v|to stretch, to span|C1|spannte|„sich über den Bach spannen“ = to span the stream.
tasten|v|to feel one's way|B2|tastete|„sich vorwärts tasten“ = to feel one's way forward.
richten|v|to direct, to aim|B2|gerichtet|
wagen|v|to dare|B2|hergewagt|
zögern|v|to hesitate|B1|zögerte,zögernd,zögern|
einkaufen|v|to go shopping|A1||
füllen|v|to fill|A2|gefüllt|
greifen|v|to grab, to reach|B2|griff|
aufbrechen|v|to set off|B2|brach auf|
wandern|v|to hike, to wander|A2|wanderte|
fühlen|v|to feel|A2|fühlte|„sich wohl fühlen“ = to feel at ease.
skizzieren|v|to sketch|B2||
drängen|v|to push, to urge|C1|Drängen|
hängen|v|to hang|A2|hing,gehangen|
riechen|v|to smell|A2|roch,gerochen|„es riecht nach Äpfeln“ = it smells of apples.
duften|v|to smell nice|B1|duftete|
betrachten|v|to look at, to regard|B1|betrachtete|
erzählen|v|to tell (a story)|A2|erzählte|
rufen|v|to call|A2|rief,gerufen|„jemandem nachrufen“ = to call after someone.
reichen|v|to reach; to be enough|B1|reichte|„jemandem bis zur Schulter reichen“ = to come up to someone's shoulder.
entschuldigen|v|to excuse|A2||„Entschuldigen Sie!“ = Excuse me!
verzeihen|v|to forgive|B2|verzeihen,verzieh|„Verzeihen Sie“ = Forgive me (polite).
dauern|v|to last, to take (time)|A2|dauerte|
mustern|v|to scrutinise|C1|musterte|
brennen|v|to burn|A2|brannte,gebrannt|„Licht brennt“ = a light is on.
stattfinden|v|to take place|B1|fand statt|
durchsuchen|v|to search through|B2|durchsuchte|
herumsprechen|v|to get around (news)|C1|sprach herum|„Es spricht sich herum.“ = Word gets around.
verbreiten|v|to spread|B2|verbreitet|
beteiligen|v|to take part|B2|beteiligte|
absagen|v|to cancel|B1|abgesagt|
wehen|v|to blow|B2|geweht|
durcharbeiten|v|to work through|B2|durcharbeitete|
feiern|v|to celebrate|A2|gefeiert|
verschwinden|v|to disappear|B1|verschwand,verschwunden|
lieben|v|to love|A1||
gefallen|v|to please, to like|A2|gefällt|„Es gefällt mir.“ = I like it.
fliegen|v|to fly|A2|flog|
spielen|v|to play|A1||
alt|adj|old|A1|älter,ältesten,älteste|Comparative: älter; superlative: am ältesten.
klein|adj|small, little|A1|kleiner|
groß|adj|big, large; tall|A1|größer,größten,größte|
schön|adj|beautiful, nice|A1|„Schön, dass du da bist!“ = Nice that you're here!
müde|adj|tired|A1||
faul|adj|lazy|A2||
warm|adj|warm|A1|wärmer|
still|adj|quiet, still|A2||
grün|adj|green|A1||
rosa|adj|pink|A1||Does not take endings in everyday speech.
orange|adj|orange|A1||
gelb|adj|yellow|A1||
früh|adj|early|A1||
krank|adj|ill, sick|A1||
mutig|adj|brave|A2||
froh|adj|glad, happy|A2||
traurig|adj|sad|A1||
neu|adj|new|A1||
lieb|adj|dear, kind|A1|Liebe,Lieber|„Liebe Lena“ = Dear Lena (letter opening).
allein|adv|alone|A2||
lange|adv|for a long time|A1|lang|
fast|adv|almost|A2||
überall|adv|everywhere|A2||
heute|adv|today|A1||
jetzt|adv|now|A1||
immer|adv|always|A1||
auch|adv|also, too|A1||
sehr|adv|very|A1||
viel|adj|much, a lot|A1|viele,vielen|
langsam|adj|slow, slowly|A1||
sofort|adv|immediately|A2||
plötzlich|adv|suddenly|A2||
dann|adv|then|A1||
da|adv|there; then|A1||
hier|adv|here|A1||
gern|adv|gladly; (+ verb) to like doing|A1|gerne,liebsten|„Er malt gern.“ = He likes painting. „am liebsten“ = most of all.
zuerst|adv|first|A2||
bald|adv|soon|A2||
wieder|adv|again|A1||
noch|adv|still; yet|A1||
schon|adv|already|A1||
nicht|adv|not|A1||
nur|adv|only|A1||
zusammen|adv|together|A1||
natürlich|adv|of course|A2||
vorsichtig|adj|careful(ly)|B1||
höflich|adj|polite(ly)|B1||
leise|adj|quiet(ly), softly|A2||
zugleich|adv|at the same time|B2||
gleichzeitig|adv|at the same time|B1||
außerdem|adv|besides, also|A2||
darin|adv|in it, inside|B1||
daneben|adv|next to it|B1||
drinnen|adv|inside|B1||
dicht|adj|dense, thick; close|B1||
schmal|adj|narrow|B1||
eigen|adj|own|B1|eigenen|
kaum|adv|hardly, barely|B1||
weit|adj|far, wide|A2||„weit und breit“ = far and wide.
neugierig|adj|curious|B1||
winzig|adj|tiny|B1||
rund|adj|round|A2||
krumm|adj|crooked|B2||
ruhig|adj|calm, quiet|A2||
tief|adj|deep|A2||
vollkommen|adv|completely|B2||
vollständig|adj|complete(ly)|B1||
frisch|adj|fresh|A2||
heiß|adj|hot|A1||
ernst|adj|serious(ly)|B1||
zart|adj|delicate, tender|B2||
rostig|adj|rusty|B2||
verwittert|adj|weathered|C1||
vergilbt|adj|yellowed|C1|vergilbten|
geheimnisvoll|adj|mysterious(ly)|B2||
seltsam|adj|strange|B1|seltsamerweise|
merkwürdig|adj|strange, odd|B2|merkwürdigerweise|
gemütlich|adj|cosy|B1||
behaglich|adj|snug, comfortable|C1||
erleichtert|adj|relieved|B2||
berühmt|adj|famous|B1||
riesig|adj|huge|B1||
offen|adj|open|A2||
offenbar|adv|apparently|B2||
nächster|adj|next|A1|nächsten,nächste|
ganz|adj|whole; quite|A1||
halb|adj|half|A1||
zehn|num|ten|A1||
drei|num|three|A1||
zwei|num|two|A1||
vierzig|num|forty|A1||
fünfzig|num|fifty|A1||
in|prep|in, into|A1|im,ins|„im“ = in dem; „ins“ = in das.
an|prep|at, on|A1|am,ans|„am“ = an dem.
auf|prep|on, onto|A1|aufs|„aufs Land“ = auf das Land, to the countryside.
zu|prep|to|A1|zum,zur|„zum“ = zu dem; „zur“ = zu der.
von|prep|from, of|A1|vom|„vom“ = von dem.
mit|prep|with; by (transport)|A1||+ dative: mit dem Zug = by train.
bei|prep|at, with (someone's place)|A1|beim|„bei Oma“ = at Grandma's.
aus|prep|out of, from; made of|A1||„ein Dach aus Stroh“ = a roof made of straw.
nach|prep|to, after; towards|A1||
für|prep|for|A1||
vor|prep|in front of; ago; before|A1||„vor drei Jahren“ = three years ago.
unter|prep|under|A1||
über|prep|over, above; about|A1||„seit über fünfzig Jahren“ = for over fifty years.
hinter|prep|behind|A2||
neben|prep|next to|A2||
zwischen|prep|between|A2||
seit|prep|since, for|A2||„seit einer Woche“ = for a week (and still).
ohne|prep|without|A2||
gegen|prep|against; towards (time)|A2||„gegen Abend“ = towards evening.
durch|prep|through|A2||
um|prep|around; at (time)|A1||
bis|prep|until; up to|A1||
trotz|prep|despite|B2||+ genitive (often dative in speech).
jenseits|prep|on the other side of|C1||+ genitive: jenseits des Baches.
ja|part|yes|A1||
nein|part|no|A1||
danke|intj|thank you|A1||
hallo|intj|hello|A1||
bitte|part|please|A1||
Jahr|n:n|year|A1|Jahre,Jahren,Jahres|
Stadt|n:f|town, city|A1|Städte|
Zug|n:m|train|A1|Züge,Zuges|
Oma|n:f|grandma|A1|Omas|
Opa|n:m|grandpa|A1|Opas|
Großmutter|n:f|grandmother|A2|Großmütter|
Großvater|n:m|grandfather|A2|Großvaters|
Haus|n:n|house|A1|Häuser,Hause,Hauses,Häusern|
Häuschen|n:n|little house, cottage|B1||Diminutive of „Haus“. The ending -chen makes things small and always neuter.
Land|n:n|country; the countryside|A1|Länder,Lande|„auf dem Land“ = in the countryside.
Dach|n:n|roof|A2|Dächer,Dächern,Daches|
Stroh|n:n|straw|B1||
Strohdach|n:n|thatched roof|B1|Strohdaches|Compound: Stroh (straw) + Dach (roof).
Rose|n:f|rose|A1|Rosen|
Tür|n:f|door|A1|Türen|
Katze|n:f|cat|A1|Katzen|
Hund|n:m|dog|A1|Hunde,Hundes|
Gras|n:n|grass|A2|Gräser|
Brief|n:m|letter|A1|Briefe,Briefes|
Eltern|n:pl|parents|A1||Plural only.
Ferien|n:pl|holidays, vacation|A2||Plural only.
Sommerferien|n:pl|summer holidays|A2||
Sommer|n:m|summer|A1||
Fenster|n:n|window|A1|Fenstern|
Treppe|n:f|stairs, steps|A2||
Sonne|n:f|sun|A1||
Garten|n:m|garden|A1|Gärten,Gartens|
Gartentor|n:n|garden gate|B1||Compound: Garten + Tor (gate).
Stufe|n:f|step|B1|Stufen|
Schlüssel|n:m|key|A2||
Kiste|n:f|box, crate|A2|Kisten|
Holzkiste|n:f|wooden box|B1||Compound: Holz (wood) + Kiste (box).
Buch|n:n|book|A1|Bücher,Buches,Buchs|
Büchlein|n:n|little book|C1|Büchleins|Diminutive with -lein (literary).
Samen|n:m|seed(s)|B1||
Saatgut|n:n|seed stock|C2||
Bild|n:n|picture|A1|Bilder,Bildern|
Zeichnung|n:f|drawing|B1|Zeichnungen|
Karte|n:f|map; card|A1|Karten|
Umschlag|n:m|envelope|B1|Umschlags,Umschlages|
Hand|n:f|hand|A1|Hände,Händen|
Finger|n:m|finger|A2|Fingern|
Handschrift|n:f|handwriting|B2||
Geheimnis|n:n|secret|B1|Geheimnisse|
Zweig|n:m|branch, twig|B1|Zweige|
Boden|n:m|ground, floor|A2||
Erde|n:f|earth, soil, ground|A2||
Erdboden|n:m|ground|C1||„wie vom Erdboden verschluckt“ = as if swallowed by the earth (vanished).
Holz|n:n|wood|A2||
Gärtnerin|n:f|gardener (female)|B1||The suffix -in makes the female form: Gärtner → Gärtnerin.
Träne|n:f|tear|B1|Tränen|
Auge|n:n|eye|A1|Augen|
Lippe|n:f|lip|B1|Lippen|
Lächeln|n:n|smile|B1||A verb used as a noun (nominalised).
Stelle|n:f|place, spot|B1||
Kreuz|n:n|cross|B1||
Siegel|n:n|seal|C1||
Skizze|n:f|sketch|B2||
Hase|n:m|hare, rabbit|A1|Hasen|Weak noun: den/dem Hasen.
Wald|n:m|forest, woods|A1|Wälder,Waldes|
Morgen|n:m|morning|A1|Morgens|„morgen“ (small m) = tomorrow.
morgen|adv|tomorrow|A1||
Himmel|n:m|sky|A2||
Mama|n:f|mum|A1||
Mutter|n:f|mother|A1||
Korb|n:m|basket|A2|Körbe|
Weidenkorb|n:m|wicker basket|C1||
Brot|n:n|bread|A1||
Tee|n:m|tea|A1||
Kräutertee|n:m|herbal tea|B2|Kräutertees|
Herr|n:m|Mr; gentleman|A1|Herrn|Weak noun: Herrn in all cases except nominative.
Frau|n:f|Mrs; woman|A1|Frauen|
Igel|n:m|hedgehog|A2||
Familie|n:f|family|A1||
Rand|n:m|edge|B1||
Saum|n:m|hem; edge (literary)|C1||
Seite|n:f|side; page|A1|Seiten|
Bach|n:m|stream, brook|B1|Baches,Bäche|
Woche|n:f|week|A1|Wochen|
Tag|n:m|day|A1|Tage,Tagen|
Weg|n:m|way, path|A1|Wege|„sich auf den Weg machen“ = to set off.
Flasche|n:f|bottle|A1||
Hilfe|n:f|help|A1||
Bett|n:n|bed|A1||
Hügel|n:m|hill|B1||
Brücke|n:f|bridge|A2|Brücken|
Holzbrücke|n:f|wooden bridge|B1||
Nebel|n:m|fog, mist|A2||
Wasser|n:n|water|A1||
Pfote|n:f|paw|B1|Pfoten|
Ufer|n:n|bank, shore|B1||
Angst|n:f|fear|A2||„Angst haben“ = to be afraid.
Licht|n:n|light|A1|Lichter|
Lampe|n:f|lamp|A1||
Laterne|n:f|lantern|B1||
Besucher|n:m|visitor(s)|B1||
Schritt|n:m|step|A2|Schritte|„Schritt für Schritt“ = step by step.
Brett|n:n|board, plank|B2|Bretter,Brettern|
Planke|n:f|plank|C1|Planken|
Steg|n:m|footbridge, jetty|C1||
Strömung|n:f|current|B2||
Wetter|n:n|weather|A1||
Witterung|n:f|weather conditions (formal)|C1||
Blick|n:m|look, gaze|B1||
Mut|n:m|courage|B1||
Schimmer|n:m|glimmer|C1||
Maler|n:m|painter|A2||
Baum|n:m|tree|A1|Bäume,Bäumen|
Farbe|n:f|colour; paint|A1|Farben|
Sonntag|n:m|Sunday|A1||
Pinsel|n:m|brush|B1|Pinseln|
Natur|n:f|nature|A2||
Blatt|n:n|leaf; sheet|A2|Blätter,Blättern|
Laub|n:n|foliage|C1|Laubs|
Eiche|n:f|oak|B2|Eichen|
Rauschen|n:n|rushing sound|B2||
Geräusch|n:n|sound, noise|B1||
Wasserfall|n:m|waterfall|A2|Wasserfälle|
Stein|n:m|stone|A2|Steine,Steinen|„Ihm fiel ein Stein vom Herzen.“ = A weight was lifted off his mind.
Fels|n:m|rock|B2|Felsen|
Moos|n:n|moss|B2||
Ohr|n:n|ear|A1||
Weile|n:f|while|B1||„nach einer Weile“ = after a while.
Nachbar|n:m|neighbour|A2|Nachbarn|
Nachbarin|n:f|neighbour (female)|A2||
Schulter|n:f|shoulder|A2||
Störung|n:f|disturbance, interruption|B2||
Moment|n:m|moment|A2||
Augenblick|n:m|moment|B1||
Nachmittag|n:m|afternoon|A1||
Abschied|n:m|farewell|B1|Abschieds|„zum Abschied“ = when saying goodbye.
Apfel|n:m|apple|A1|Äpfel,Äpfeln|
Bratapfel|n:m|baked apple|B2|Bratäpfeln|
Zimt|n:m|cinnamon|B2||
Gesicht|n:n|face|A2||
Geschichte|n:f|story; history|A2|Geschichten|
Sage|n:f|legend|C1|Sagen|
Generation|n:f|generation|B2|Generationen|
Bäcker|n:m|baker|A1||
Dorf|n:n|village|A2|Dörfer,Dorfes|
Dorffest|n:n|village festival|B1||
Fest|n:n|festival, party|A2||
Rezept|n:n|recipe|A2|Rezepte|
Rezeptbuch|n:n|recipe book|A2||
Kind|n:n|child|A1|Kinder,Kindern|
Blumenkasten|n:m|window box|B1|Blumenkastens|
Blume|n:f|flower|A1|Blumen|
Blumengarten|n:m|flower garden|B1|Blumengärten|
Abend|n:m|evening|A1||
Mädchen|n:n|girl|A1||
Wind|n:m|wind|A2||
Kuchen|n:m|cake|A1||
Apfelkuchen|n:m|apple cake|A2||
Bäckerei|n:f|bakery|A2||
Backstube|n:f|bakehouse|B2||
Nachricht|n:f|news, message|A2||
Suche|n:f|search|B1||
Bürgermeister|n:m|mayor|B1||
Sitzung|n:f|meeting, session|B2||
Gasse|n:f|lane, alley|B2|Gassen|
Fachwerkhaus|n:n|half-timbered house|B2|Fachwerkhäusern,Fachwerkhäuser|
Winkel|n:m|corner, angle|B2||
Nacht|n:f|night|A1||
Stück|n:n|piece|A1||
Dorfbewohner|n:m|villager|B2||
Geranie|n:f|geranium|B2|Geranien|
Dämmerung|n:f|dusk, twilight|C1||
Kunde|n:f|tidings (literary)|C2||„Die Kunde machte die Runde.“ = The news did the rounds. (der Kunde = customer)
Amt|n:n|office, post|B2||
Miene|n:f|facial expression|C1||
Jahrhundert|n:n|century|B1|Jahrhunderts|
Länge|n:f|length|B1||„der Länge nach“ = at full length.
Tochter|n:f|daughter|A1||
Stimme|n:f|voice|A2||
Schwelle|n:f|threshold|C1||
Hingabe|n:f|devotion|C1||
Anblick|n:m|sight|C1||„beim Anblick“ = at the sight of.
Mal|n:n|time (occasion)|A1||
`;
LS.DICT_RAW.de += `
Maus|n:f|mouse|A1|Mäuse|
Winter|n:m|winter|A1||
schneien|v|to snow|A1|schneit,geschneit|Impersonal: „Es schneit.“ = It's snowing.
Schnee|n:m|snow|A1||
Kerze|n:f|candle|A2|Kerzen|
Junge|n:m|boy|A1|Jungen|Weak noun: den/dem Jungen.
heißen|v|to be called|A1|heißt,hieß|„Er heißt Jakob.“ = His name is Jakob.
namens|prep|named, called|B1||„ein Junge namens Jakob“ = a boy called Jakob.
bauen|v|to build|A1|gebaut|
Schneemann|n:m|snowman|A1|Schneemänner|Compound: Schnee (snow) + Mann (man).
Geschenk|n:n|present, gift|A1|Geschenke|
Päckchen|n:n|small parcel|B1||Diminutive of „Paket“.
Knopf|n:m|button|A2|Knöpfe,Knöpfen|
klettern|v|to climb|A2|kletterte,geklettert|
erklimmen|v|to climb up (literary)|C1|erklomm|
Fensterbrett|n:n|windowsill|B1||Compound: Fenster (window) + Brett (board).
Wand|n:f|wall|A2|Wände|
draußen|adv|outside|A2||
Zimmer|n:n|room|A1||
hell|adj|bright, light|A2||
dunkel|adj|dark|A2||
rot|adj|red|A1|rote,roten|
erinnern|v|to remind; (sich) to remember|B1|erinnerte|„sich an etwas erinnern“ = to remember something.
sammeln|v|to collect|A2|gesammelt|
fertig|adj|finished, ready|A2||
begeistert|adj|delighted, thrilled|B1||
Nest|n:n|nest|B1||
flackern|v|to flicker|B2|flackerte|
strahlen|v|to beam, to shine|B2|strahlte|„über das ganze Gesicht strahlen“ = to beam from ear to ear.
Mühe|n:f|effort|B1||„trotz aller Mühe“ = despite all the effort.
fehlen|v|to be missing|A2|fehlten|„Es fehlten ihm die Knöpfe.“ = He was missing buttons.
Waldrand|n:m|edge of the forest|B1||
Stube|n:f|parlour, room (old-fashioned)|C1||
Flocke|n:f|flake|B2|Flocken|
`;
