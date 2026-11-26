/* Korsningslabbet – arv och dominans. Data + modell. Används av appen och av verify.cjs. */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.GEN = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  // Två skolboksexempel: Mendels ärtor (fullständig dominans) och lejontandens
  // ofullständiga dominans. Inga mänskliga egenskaper – de är inte enkla monogena drag.
  var DRAG = {
    artor: {
      id: 'artor',
      namn: 'Ärtor',
      anlag: ['G', 'g'],
      dominant: 'G',
      fenotyper: ['gul', 'grön'],
      plural: { gul: 'gula', 'grön': 'gröna' },
      farg: { gul: '#e8b93a', grön: '#5f9b52' },
      fenotypAv: { GG: 'gul', Gg: 'gul', gg: 'grön' },
      regel: 'Stort G är dominant, så Gg blir gul. Bara gg blir grön.',
      kalla: 'Mendels ärtexperiment (ärftlighetslära, 1866)'
    },
    blomma: {
      id: 'blomma',
      namn: 'Lejontand',
      anlag: ['R', 'V'],
      dominant: null,
      fenotyper: ['röd', 'rosa', 'vit'],
      plural: { 'röd': 'röda', rosa: 'rosa', vit: 'vita' },
      farg: { 'röd': '#c9463d', rosa: '#e291b6', vit: '#f4efe4' },
      fenotypAv: { RR: 'röd', RV: 'rosa', VV: 'vit' },
      regel: 'Rött och vitt blandas: RV blir rosa. Bara RR blir röd och bara VV blir vit.',
      kalla: 'Ofullständig dominans hos lejontand (Antirrhinum)'
    }
  };

  // ordning: alfabetiskt enligt drag.anlag så att Gg alltid skrivs Gg, inte gG
  function par(drag, a, b) {
    var i = drag.anlag.indexOf(a), j = drag.anlag.indexOf(b);
    return i <= j ? a + b : b + a;
  }
  function fenotyp(drag, a, b) { return drag.fenotypAv[par(drag, a, b)]; }

  var UPPGIFTER = [
    { drag: 'artor',  mamma: ['G', 'G'], pappa: ['g', 'g'] },
    { drag: 'artor',  mamma: ['G', 'g'], pappa: ['g', 'g'] },
    { drag: 'artor',  mamma: ['G', 'g'], pappa: ['G', 'g'] },
    { drag: 'artor',  mamma: ['G', 'G'], pappa: ['G', 'g'] },
    { drag: 'blomma', mamma: ['R', 'R'], pappa: ['V', 'V'] },
    { drag: 'blomma', mamma: ['R', 'V'], pappa: ['R', 'V'] }
  ];
  var NIVA_LANGD = [2, 2, 2];

  // rutorna: index 0..3 i ordningen mamma[0], mamma[1] som kolumner och pappa[0], pappa[1] som rader
  function rutor(u) {
    var d = DRAG[u.drag], out = [];
    for (var r = 0; r < 2; r++) for (var c = 0; c < 2; c++) {
      var a = u.pappa[r], b = u.mamma[c];
      out.push({ rad: r, kol: c, anlag: [a, b], par: par(d, a, b), fenotyp: fenotyp(d, a, b) });
    }
    return out;
  }

  function rakning(u) {
    var d = DRAG[u.drag], antal = {};
    d.fenotyper.forEach(function (f) { antal[f] = 0; });
    rutor(u).forEach(function (r) { antal[r.fenotyp]++; });
    return antal;
  }

  function uppgiftensSvar(u) {
    var a = rakning(u), d = DRAG[u.drag], delar = [];
    d.fenotyper.forEach(function (f) {
      if (a[f] > 0) delar.push(a[f] + ' ' + (a[f] === 1 ? f : (d.plural[f] || f)));
    });
    return { antal: a, text: lista(delar) };
  }

  function lista(delar) {
    if (delar.length === 1) return delar[0];
    if (delar.length === 2) return delar[0] + ' och ' + delar[1];
    return delar.slice(0, -1).join(', ') + ' och ' + delar[delar.length - 1];
  }

  function genotypOrd(drag, g) {
    var par = drag.anlag;
    var stor = g[0] === par[0], liten = g[1] === par[1];
    if (g[0] === g[1]) return 'bara ' + (g[0] === par[0] ? 'stort ' : 'litet ') + g[0];
    return 'stort ' + par[0] + ' och litet ' + par[1];
  }

  // Alla meningar appen kan säga, ur datat – används av ljudgeneratorn.
  function meningar() {
    var ut = [
      'Korsningslabbet. Sätt föräldrarnas anlag i kanterna och ge varje barn rätt färg.',
      'Sätt ett anlag från mamma högst upp och ett från pappa till vänster.',
      'Nu väljer du färg på varje barn.',
      'Ett anlag från mamma och ett från pappa. Så blir barnet.',
      'Titta på förälderns anlag igen.',
      'Inte riktigt. Titta på vilket anlag som är dominant.',
      'Rätt!'
    ];
    UPPGIFTER.forEach(function (u) {
      var d = DRAG[u.drag];
      ut.push('Mamma har ' + genotypOrd(d, u.mamma[0] + u.mamma[1]) + '. Pappa har ' +
        genotypOrd(d, u.pappa[0] + u.pappa[1]) + '. Sätt deras anlag runt rutan.');
      ut.push(uppgiftensSvar(u).text + '.');
      ut.push(d.regel);
    });
    ut.push('Alla nivåer klara!');
    // unika: samma regel två gånger ska bara ha en fil
    return ut.filter(function (x, i) { return ut.indexOf(x) === i; });
  }

  return {
    DRAG: DRAG, UPPGIFTER: UPPGIFTER, NIVA_LANGD: NIVA_LANGD,
    par: par, fenotyp: fenotyp, rutor: rutor, rakning: rakning,
    uppgiftensSvar: uppgiftensSvar, genotypOrd: genotypOrd, meningar: meningar, lista: lista
  };
});