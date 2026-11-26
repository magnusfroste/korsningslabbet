#!/usr/bin/env node
/* Kontrollerar modellen, uppgifterna och rösttäckningen. Kör: node verify.cjs */
'use strict';
const fs = require('fs');
const path = require('path');
const GEN = require('./public/genetik.js');

let fel = 0;
const ok = (villkor, text) => { if (!villkor) { fel++; console.log('FEL:', text); } };

const d = (u) => GEN.DRAG[u.drag];

// 1. Modellen: fenotypen följer dominansregeln, inte en tabell som råkar stämma
GEN.UPPGIFTER.forEach((u, i) => {
  const t = d(u);
  const r = GEN.rutor(u);
  ok(r.length === 4, `uppgift ${i + 1} har ${r.length} rutor`);
  r.forEach((c) => {
    ok(c.par === GEN.par(t, c.anlag[0], c.anlag[1]), `uppgift ${i + 1}: paren inte kanoniska`);
    ok(c.fenotyp === t.fenotypAv[c.par], `uppgift ${i + 1}: fenotyp ur tabellen`);
    // regelkontroll utan tabell
    if (t.dominant) {
      const vant = t.fenotyper[0], forlorat = t.fenotyper[1];
      const forvantad = c.par.indexOf(t.dominant) >= 0 ? vant : forlorat;
      ok(c.fenotyp === forvantad, `uppgift ${i + 1}: dominansregeln ger ${forvantad}, fick ${c.fenotyp}`);
    } else {
      const forvantad = c.par[0] === c.par[1] ? (c.par[0] === t.anlag[0] ? t.fenotyper[0] : t.fenotyper[2]) : t.fenotyper[1];
      ok(c.fenotyp === forvantad, `uppgift ${i + 1}: ofullständig dominans ger ${forvantad}, fick ${c.fenotyp}`);
    }
  });
  // varje ruta måste bära exakt ett anlag från vardera föräldern
  r.forEach(c => {
    ok(c.anlag[0] === u.pappa[c.rad] && c.anlag[1] === u.mamma[c.kol],
      `uppgift ${i + 1}: ruta ${c.rad},${c.kol} bär fel anlag`);
  });
  ok(new Set(r.map(c => c.kol)).size === 2 && new Set(r.map(c => c.rad)).size === 2,
    `uppgift ${i + 1}: använder inte båda föräldrarnas anlag`);
  const antal = GEN.rakning(u);
  const summa = Object.values(antal).reduce((a, b) => a + b, 0);
  ok(summa === 4, `uppgift ${i + 1}: summerar till ${summa}`);
  const svar = GEN.uppgiftensSvar(u);
  ok(svar.text.length > 0 && !/\bnull\b|\bundefined\b/.test(svar.text), `uppgift ${i + 1}: tomt svar`);
  // svaret får inte nämna en färg som inte finns i rutan
  t.fenotyper.forEach(f => { if (!antal[f]) ok(!svar.text.includes(f), `uppgift ${i + 1}: nämner ${f} som inte finns`); });
});

// 2. Kända fördelningar
const antal3 = GEN.rakning(GEN.UPPGIFTER[2]);
ok(antal3.gul === 3 && antal3.grön === 1, `Gg x Gg ska ge 3:1, fick ${JSON.stringify(antal3)}`);
const antal6 = GEN.rakning(GEN.UPPGIFTER[5]);
ok(antal6['röd'] === 1 && antal6.rosa === 2 && antal6.vit === 1, `RV x RV ska ge 1:2:1, fick ${JSON.stringify(antal6)}`);
const antal1 = GEN.rakning(GEN.UPPGIFTER[0]);
ok(antal1.gul === 4, `GG x gg ska ge fyra gula, fick ${JSON.stringify(antal1)}`);
const antal2 = GEN.rakning(GEN.UPPGIFTER[1]);
ok(antal2.gul === 2 && antal2.grön === 2, `Gg x gg ska ge 2:2, fick ${JSON.stringify(antal2)}`);
const antal4 = GEN.rakning(GEN.UPPGIFTER[3]);
ok(antal4.gul === 4 && antal4.grön === 0, `GG x Gg ska ge fyra gula, fick ${JSON.stringify(antal4)}`);
ok(JSON.stringify(antal6).includes('rosa') && antal6.rosa === 2, 'ofullständig dominans ger tre fenotyper');
// svensk plural: "3 gula och 1 grön", inte "3 gul"
ok(GEN.uppgiftensSvar(GEN.UPPGIFTER[2]).text === '3 gula och 1 grön',
  'fel plural i sammanfattningen: ' + GEN.uppgiftensSvar(GEN.UPPGIFTER[2]).text);
ok(GEN.uppgiftensSvar(GEN.UPPGIFTER[1]).text === '2 gula och 2 gröna',
  'fel plural: ' + GEN.uppgiftensSvar(GEN.UPPGIFTER[1]).text);
ok(GEN.uppgiftensSvar(GEN.UPPGIFTER[5]).text === '1 röd, 2 rosa och 1 vit',
  'fel sammanfattning: ' + GEN.uppgiftensSvar(GEN.UPPGIFTER[5]).text);

// 3. Uppgifterna är olika och nivåerna räknas ihop
const nycklar = GEN.UPPGIFTER.map(u => u.drag + u.mamma.join('') + 'x' + u.pappa.join(''));
ok(new Set(nycklar).size === nycklar.length, 'två uppgifter är identiska');
ok(GEN.NIVA_LANGD.reduce((a, b) => a + b, 0) === GEN.UPPGIFTER.length, 'nivålängderna stämmer inte med antalet uppgifter');

// 4. Meningarna: unika, rimliga, och varje mening har en mp3-fil
const meningar = GEN.meningar();
ok(new Set(meningar).size === meningar.length, 'samma mening genereras två gånger');
const linesPath = path.join(__dirname, 'public/ljud/lines.js');
if (fs.existsSync(linesPath)) {
  const txt = fs.readFileSync(linesPath, 'utf8');
  const nyckel = [...txt.matchAll(/"((?:[^"\\]|\\.)*)":\s*"([a-f0-9]+)"/g)].map(m => m[1]);
  const saknas = meningar.filter(m => !nyckel.includes(m));
  ok(saknas.length === 0, 'meningar utan mp3: ' + saknas.join(' | '));
  meningar.forEach(m => {
    const hash = (txt.match(new RegExp('"' + m.replace(/[.*+?^${}()|[\]\\]/g, '\\$&') + '":\\s*"([a-f0-9]+)"')) || [])[1];
    if (hash) ok(fs.existsSync(path.join(__dirname, 'public/ljud', hash + '.mp3')), 'mp3 saknas för ' + m);
  });
  console.log(`röst: ${meningar.length} meningar, ${nyckel.length} nycklar i lines.js`);
} else {
  console.log('OBS: public/ljud/lines.js finns inte än (kör ljudgeneratorn)');
}

// 5. Talade genotyper begripliga
ok(GEN.genotypOrd(GEN.DRAG.artor, 'Gg') === 'stort G och litet g', 'genotypOrd Gg');
ok(GEN.genotypOrd(GEN.DRAG.artor, 'gg') === 'bara litet g', 'genotypOrd gg');
ok(GEN.genotypOrd(GEN.DRAG.blomma, 'RV') === 'stort R och litet V', 'genotypOrd RV');

console.log(fel === 0 ? 'OK – 0 fel' : `${fel} fel`);
process.exit(fel ? 1 : 0);