# Korsningslabbet – koncept

**Mål (en sak):** eleven bygger ett korsningsschema (Punnett-ruta) för två föräldrar och avgör
själv vilken färg varje avkomma får. Arvsmassans egenskaper, dominant/anlag och förhållandet
mellan arv och miljö – i den konkreta form läraren förhör.

**Målgrupp:** biologi åk 8–9 (7–9). Läskunniga; korta texter är OK, men bilden bär uppgiften.

**Kärnmekanik (touch först):** fyra tryck sätter föräldrarnas anlag i rutnätets kanter (mamma överst,
pappa till vänster); rutnätet räknar själv ut de fyra barnens anlagspar. Sedan trycker eleven på
varje barn och väljer färg (gul/grön, röd/rosa/vit) – det är genotype→fenotyp som tränas, inte att
kopiera bokstäver. 8 tryck per uppgift, inga drag, inga små mål.

**Session:** 6 uppgifter, ca 4 minuter. Nivå 1: GG × gg och Gg × gg (ärtor, Mendels gula och gröna
frön). Nivå 2: Gg × Gg (3:1) och GG × Gg (alla gula). Nivå 3: ofullständig dominans hos lejontand –
RR × VV ger rosa, RV × RV ger 1 röd : 2 rosa : 1 vit.

**Belöning barnet kan berätta om:** ”Jag gjorde 3 gula och 1 grön ärtpåse – fast båda föräldrarna var
gula.” Stjärnor per uppgift, ingen tid, inga liv.

**Vad barnet lär:** varje förälder ger ett anlag av två; dominant anlag syns även när det bara finns
en kopia; två heterozygota föräldrar ger 3:1; vid ofullständig dominans syns båda anlagen i färgen.

**Lgr22 (ordagrant ur get_curriculum):**
- BI.7-9.1.1 – ”Livets uppkomst, utveckling och mångfald samt evolutionens mekanismer. Arvsmassans
  egenskaper och förhållandet mellan arv och miljö.”

**Varför iPad:** en enda skärm, rutnätet stor och mitt på, tryckytor ≥ 56 px, inget att scrolla,
ingen text som måste läsas för att komma vidare (frågan läses också upp).

## Testplan (mätbara krav)
1. Allt ryms: `scrollHeight-innerHeight == 0` och `scrollWidth-innerWidth == 0` i 1024×768,
   768×1024, 390×844, 1440×900, både startskärm och spel.
2. En hel runda spelas med `Input.dispatchTouchEvent` (touch, inte klick) på driftsatt URL.
3. Fel fenotyp på ett barn ger förklaring och puls på rätt färg vid andra felet; ingen stjärna
   dras av och uppgiften flyttar sig inte vid första felet.
4. `node models.js`-test: alla 6 uppgifter, alla 4 rutor, rätt fenotyp ur dominansregeln; summan
   stämmer med förväntad fördelning (3:1 osv.); ingen uppgift olöslig; ingen dubblett.
5. Ljud: mp3 finns för varje mening appen säger, och webbläsaren begär dem
   (`performance.getEntriesByType('resource')` filtrerad på `.mp3` > 0).
6. Kortbild 1200×900 från ett spelmoment, ingen pålagd text.
7. `check_app` 15/15.

## Validering före bygge (skriftlig go/no-go; ingen delegerad agent fanns i körningen)
(a) Spelar ett barn 5 minuter frivilligt? Ja – 8 tryck per uppgift, rutan fyller sig själv och
färgfrågan är ett svar, inte en textmängd. Risk: nivå 1 kan kännas för lätt; därför bara två
uppgifter per nivå och nivå 3 byter regel.
(b) Träffar det ett verkligt kunskapskrav? Ja – BI.7-9.1.1 arvsmassans egenskaper; korsningsschema
och 3:1 är det provbara innehållet i åk 8–9.
(c) Teknisk risk: låg – ingen fysik, ingen canvas-loop, bara tillstånd + DOM. Risk i stället för
fakta: att blanda in mänskliga egenskaper (ögonsfärg, örsnibb) som inte är enkla monogena drag.
Därför enbart Mendels ärtor och lejontandens ofullständiga dominans, med källa angiven i appen.
**GO.**