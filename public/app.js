/* Korsningslabbet – spellogik. */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var D = GEN.DRAG, U = GEN.UPPGIFTER;

  var S = {
    i: 0, stjarnor: 0, fas: 'anlag', slot: null, cell: null,
    kol: [null, null], rad: [null, null], fen: [null, null, null, null],
    fel: 0, hjalpCell: null, tyst: false, startad: false
  };

  function u() { return U[S.i]; }
  function d() { return D[u().drag]; }

  /* ---------- ljud ---------- */
  var audio = null;
  function speak(text) {
    if (S.tyst || !text) return;
    if (window.__rost && window.__rost(text)) return;
    if ('speechSynthesis' in window) {
      try {
        var t = new SpeechSynthesisUtterance(text);
        t.lang = 'sv-SE';
        t.rate = 0.95;
        speechSynthesis.cancel();
        speechSynthesis.speak(t);
      } catch (e) { /* tyst klassrum: texten står ändå kvar */ }
    }
  }
  function blipp(frekvens) {
    if (S.tyst) return;
    try {
      var AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      audio = audio || new AC();
      var o = audio.createOscillator(), g = audio.createGain();
      o.type = 'sine';
      o.frequency.value = frekvens || 520;
      g.gain.value = 0.05;
      o.connect(g); g.connect(audio.destination);
      o.start();
      g.gain.exponentialRampToValueAtTime(0.0001, audio.currentTime + 0.18);
      o.stop(audio.currentTime + 0.2);
    } catch (e) { /* ljud är trevligt, inte nödvändigt */ }
  }

  /* ---------- statusrad ---------- */
  function saga(text) { $('svar').textContent = text; }

  function nivaNummer() {
    var n = 0, summa = 0;
    for (var k = 0; k < GEN.NIVA_LANGD.length; k++) {
      summa += GEN.NIVA_LANGD[k];
      if (S.i < summa) { n = k + 1; break; }
    }
    return n || GEN.NIVA_LANGD.length;
  }

  /* ---------- rita ---------- */
  function ritaForaldrar() {
    var t = d(), m = u().mamma.join(''), p = u().pappa.join('');
    $('mamma-typ').textContent = GEN.par(t, u().mamma[0], u().mamma[1]);
    $('pappa-typ').textContent = GEN.par(t, u().pappa[0], u().pappa[1]);
    var mf = t.fenotypAv[GEN.par(t, u().mamma[0], u().mamma[1])];
    var pf = t.fenotypAv[GEN.par(t, u().pappa[0], u().pappa[1])];
    $('mamma-farg').textContent = mf;
    $('pappa-farg').textContent = pf;
    $('mamma-prick').style.background = t.farg[mf];
    $('pappa-prick').style.background = t.farg[pf];
  }

  function cellPar(rad, kol) {
    if (!S.kol[kol] || !S.rad[rad]) return null;
    return GEN.par(d(), S.rad[rad], S.kol[kol]);
  }

  function ritaRutnat() {
    var nat = $('rutnat');
    nat.innerHTML = '';
    var allaAnlag = S.kol[0] && S.kol[1] && S.rad[0] && S.rad[1];

    function slot(kind, idx, etikett) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'slot' + (S[kind][idx] ? ' fylld' : '') +
        (S.slot === kind + idx ? ' vald' : '');
      b.textContent = S[kind][idx] || '?';
      b.setAttribute('aria-label', etikett + (S[kind][idx] ? ' ' + S[kind][idx] : ' tom'));
      b.addEventListener('click', function () {
        if (S.fas !== 'anlag') return;
        S.slot = kind + idx;
        geLedtrad();
        ritaRutnat();
      });
      return b;
    }

    var horn = document.createElement('div');
    horn.className = 'fraga-cell';
    horn.setAttribute('aria-hidden', 'true');
    horn.textContent = 'barn';
    nat.appendChild(horn);
    nat.appendChild(slot('kol', 0, 'Mammas första anlag'));
    nat.appendChild(slot('kol', 1, 'Mammas andra anlag'));
    nat.appendChild(slot('rad', 0, 'Pappas första anlag'));

    for (var r = 0; r < 2; r++) {
      for (var c = 0; c < 2; c++) {
        var idx = r * 2 + c;
        var b = document.createElement('button');
        b.type = 'button';
        var par = cellPar(r, c);
        b.className = 'cell' + (S.fen[idx] ? ' klar' : '') + (par ? '' : ' vant') +
          (S.cell === idx ? ' vald' : '') + (S.hjalpCell === idx ? ' puls' : '');
        if (par) {
          var sp = document.createElement('span');
          sp.className = 'cell-par';
          sp.textContent = par;
          b.appendChild(sp);
          if (S.fen[idx]) {
            var f = document.createElement('span');
            f.className = 'cell-farg';
            var i = document.createElement('i');
            i.style.background = d().farg[S.fen[idx]];
            f.appendChild(i);
            f.appendChild(document.createTextNode(S.fen[idx]));
            b.appendChild(f);
          } else {
            var q = document.createElement('span');
            q.className = 'cell-farg';
            q.textContent = 'välj färg';
            b.appendChild(q);
          }
          b.setAttribute('aria-label', 'Barn ' + (idx + 1) + ' med anlagen ' + par +
            (S.fen[idx] ? ', ' + S.fen[idx] : ', färg ej vald'));
          b.addEventListener('click', function (i2) {
            return function () {
              if (S.fas !== 'farg' || S.fen[i2]) return;
              S.cell = i2;
              ritaBricka();
              ritaRutnat();
              saga('Vilken färg får barnet med anlagen ' + cellPar(Math.floor(i2 / 2), i2 % 2) + '?');
            };
          }(idx));
        } else {
          b.setAttribute('aria-label', 'Barn ' + (idx + 1) + ' – anlag saknas');
          b.addEventListener('click', function () {
            if (S.fas === 'anlag') saga('Sätt ett anlag från mamma och ett från pappa först.');
          });
        }
        nat.appendChild(b);
      }
      if (r === 0) nat.appendChild(slot('rad', 1, 'Pappas andra anlag'));
    }
    void allaAnlag;
  }

  function ritaBricka() {
    var b = $('bricka');
    b.innerHTML = '';
    if (S.fas === 'klar') {
      var n = document.createElement('button');
      n.type = 'button';
      n.className = 'val nasta';
      n.textContent = S.i === U.length - 1 ? 'Till slutet' : 'Nästa';
      n.addEventListener('click', nastaUppgift);
      b.appendChild(n);
      return;
    }
    if (S.fas === 'anlag') {
      d().anlag.forEach(function (a) {
        var k = document.createElement('button');
        k.type = 'button';
        k.className = 'val';
        k.textContent = a;
        k.setAttribute('aria-label', 'Anlaget ' + a);
        k.addEventListener('click', function () { valjAnlag(a); });
        b.appendChild(k);
      });
      return;
    }
    // fas === 'farg'
    d().fenotyper.forEach(function (f) {
      var k = document.createElement('button');
      k.type = 'button';
      k.className = 'val';
      var i = document.createElement('i');
      i.style.background = d().farg[f];
      k.appendChild(i);
      k.appendChild(document.createTextNode(f));
      k.disabled = S.cell === null && S.hjalpCell === null;
      if (S.hjalpCell !== null && GEN.rutor(u())[S.hjalpCell].fenotyp === f) k.classList.add('puls');
      k.setAttribute('aria-label', f);
      k.addEventListener('click', function () { valjFenotyp(f); });
      b.appendChild(k);
    });
  }

  function ritaHud() {
    $('niva').textContent = 'Nivå ' + nivaNummer();
    $('stjarnor').textContent = S.stjarnor;
  }

  function ritaAllt() { ritaForaldrar(); ritaRutnat(); ritaBricka(); ritaHud(); }

  /* ---------- handlingar ---------- */
  function valjAnlag(a) {
    if (S.fas !== 'anlag') return;
    if (!S.slot) { saga('Tryck på en tom ruta först, sedan på anlaget.'); return; }
    var kind = S.slot.slice(0, 3), idx = Number(S.slot.slice(3));
    S[kind][idx] = a;
    S.slot = null;
    blipp(660);
    ritaRutnat(); ritaBricka();
    if (S.kol[0] && S.kol[1] && S.rad[0] && S.rad[1]) kontrolleraAnlag();
    else saga('Sätt ett anlag från mamma högst upp och ett från pappa till vänster.');
  }

  function sammaSida(placerade, foralder) {
    var a = placerade.slice().sort().join(''), b = foralder.slice().sort().join('');
    return a === b;
  }

  function kontrolleraAnlag() {
    var mOk = sammaSida(S.kol, u().mamma), pOk = sammaSida(S.rad, u().pappa);
    if (mOk && pOk) {
      S.fas = 'farg';
      var t = 'Nu väljer du färg på varje barn.';
      saga(t + ' Ett anlag från mamma och ett från pappa.');
      speak('Rätt! ' + t);
      ritaAllt();
      return;
    }
    S.fel++;
    if (!mOk) S.kol = [null, null];
    if (!pOk) S.rad = [null, null];
    var t2 = 'Titta på förälderns anlag igen.';
    var t3 = 'Mamma har ' + GEN.genotypOrd(d(), u().mamma[0] + u().mamma[1]) +
      '. Pappa har ' + GEN.genotypOrd(d(), u().pappa[0] + u().pappa[1]) + '.';
    saga(t2 + ' ' + t3);
    speak(t2);
    blipp(300);
    ritaRutnat(); ritaBricka();
  }

  function valjFenotyp(f) {
    if (S.fas !== 'farg' || S.cell === null) return;
    var idx = S.cell, ratt = GEN.rutor(u())[idx].fenotyp;
    if (f === ratt) {
      S.fen[idx] = f;
      S.cell = null;
      S.hjalpCell = null;
      blipp(720);
      ritaRutnat(); ritaBricka();
      if (S.fen.every(function (x) { return x; })) avslutaUppgift();
      else saga('Rätt! Välj nästa barn.');
      return;
    }
    S.fel++;
    S.cell = null;
    var t = 'Inte riktigt. ' + d().regel;
    if (S.fel >= 2) {
      S.hjalpCell = idx;
      t += ' Den rätta färgen pulserar.';
    }
    saga(t);
    speak('Inte riktigt. ' + d().regel);
    blipp(300);
    var cell = $('rutnat').querySelectorAll('.cell')[idx];
    if (cell) { cell.classList.add('fel'); setTimeout(function () { cell.classList.remove('fel'); }, 400); }
    ritaRutnat(); ritaBricka();
    if (S.hjalpCell !== null) {
      var c2 = $('rutnat').querySelectorAll('.cell')[idx];
      if (c2) c2.classList.add('puls');
    }
  }

  function avslutaUppgift() {
    var summa = GEN.uppgiftensSvar(u()).text;
    var utanFel = S.fel === 0;
    if (utanFel) S.stjarnor++;
    S.fas = 'klar';
    var text = summa.charAt(0).toUpperCase() + summa.slice(1) + '. ' + d().regel;
    saga(text + (utanFel ? ' ★' : ''));
    speak(summa + '. ' + d().regel);
    blipp(utanFel ? 880 : 560);
    ritaAllt();
    var kvar = U.length - 1 - S.i;
    if (window.skolappar && window.skolappar.event) {
      try { window.skolappar.event('level', nivaNummer()); } catch (e) {}
      try { window.skolappar.event('round_done', utanFel ? 100 : 80); } catch (e) {}
    }
    void kvar;
  }

  function nastaUppgift() {
    S.i++;
    if (S.i >= U.length) return slutet();
    borjaUppgift();
  }

  function slutet() {
    $('spelet').hidden = true;
    $('slut').hidden = false;
    $('slut-antal').textContent = S.stjarnor + ' av ' + U.length + ' stjärnor';
    speak('Alla nivåer klara!');
  }

  function borjaUppgift() {
    S.fas = 'anlag'; S.slot = null; S.cell = null; S.hjalpCell = null;
    S.kol = [null, null]; S.rad = [null, null];
    S.fen = [null, null, null, null]; S.fel = 0;
    ritaAllt();
    var t = 'Mamma har ' + GEN.genotypOrd(d(), u().mamma[0] + u().mamma[1]) +
      '. Pappa har ' + GEN.genotypOrd(d(), u().pappa[0] + u().pappa[1]) +
      '. Sätt deras anlag runt rutan.';
    saga('Mamma ' + GEN.par(d(), u().mamma[0], u().mamma[1]) + ' · Pappa ' +
      GEN.par(d(), u().pappa[0], u().pappa[1]) + ' – sätt deras anlag i kanterna.');
    speak(t);
  }

  function geLedtrad() {
    if (S.fas === 'anlag') {
      var t = 'Tryck på en tom ruta och välj ett av förälderns anlag.';
      saga(t);
      speak(t);
    } else if (S.fas === 'farg') {
      var t2 = 'Tryck på ett barn och välj den färg anlagen ger.';
      saga(t2);
      speak(t2);
    } else {
      saga(d().regel);
    }
    if (window.skolappar && window.skolappar.event) {
      try { window.skolappar.event('hint'); } catch (e) {}
    }
  }

  function starta() {
    if (S.startad) return;
    S.startad = true;
    $('startskarm').hidden = true;
    $('spelet').hidden = false;
    borjaUppgift();
    if (window.skolappar && window.skolappar.event) {
      try { window.skolappar.event('round_start'); } catch (e) {}
    }
  }

  $('spela').addEventListener('click', starta);
  $('igen').addEventListener('click', function () {
    S.i = 0; S.stjarnor = 0; S.fel = 0;
    $('slut').hidden = true;
    $('spelet').hidden = false;
    borjaUppgift();
  });
  $('hjalp').addEventListener('click', geLedtrad);
  $('ljud').addEventListener('click', function () {
    S.tyst = !S.tyst;
    this.textContent = S.tyst ? '🔇' : '🔊';
    this.setAttribute('aria-label', S.tyst ? 'Sätt på ljud' : 'Stäng av ljud');
    this.setAttribute('aria-pressed', String(!S.tyst));
    if (S.tyst) {
      try { speechSynthesis.cancel(); } catch (e) {}
      if (window.skolappar && window.skolappar.event) {
        try { window.skolappar.event('sound_off'); } catch (e) {}
      }
    }
  });

  // exponera för test
  window.__kors = { S: S, borjaUppgift: borjaUppgift, valjAnlag: valjAnlag, valjFenotyp: valjFenotyp, starta: starta };

  ritaAllt();
})();