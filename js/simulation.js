/* ==========================================================================
   LabSim - Engine Simulasi Interaktif 4 Mode (Canvas HiDPI 2x)
   Mode: Lewis & Oktet/Duplet | Ikatan Ion | Ikatan Kovalen | Ikatan Logam
   Kompatibel: Chrome 64+ / Edge 79+ / Firefox 67+ / Opera 51+ / Safari 12+
   ========================================================================== */
(function (global) {
  "use strict";

  var canvas = null;
  var ctx = null;
  var viewW = 800;
  var viewH = 500;
  var rafId = null;
  var animTime = 0;
  var lastTs = 0;
  var toastTimer = null;

  /* ---------- DATA ILMIAH ---------- */
  var ATOMS = {
    H:  { symbol: "H",  z: 1,  en: 2.1, defaultSides: [0, 1, 0, 0], color: "#0284c7", note: "Cenderung berbagi 1 e⁻ (duplet) atau menerima 1 e⁻ (H⁻)." },
    C:  { symbol: "C",  z: 6,  en: 2.5, defaultSides: [1, 1, 1, 1], color: "#334155", note: "Memiliki 4 EV; umumnya berbagi 4 pasangan e⁻ membentuk ikatan kovalen." },
    N:  { symbol: "N",  z: 7,  en: 3.0, defaultSides: [2, 1, 1, 1], color: "#2563eb", note: "Butuh 3 e⁻ untuk oktet; memiliki 1 PEB yang bisa menjadi donor koordinasi." },
    O:  { symbol: "O",  z: 8,  en: 3.5, defaultSides: [2, 1, 2, 1], color: "#e11d48", note: "Butuh 2 e⁻ untuk oktet (O²⁻ atau 2 ikatan kovalen); punya 2 PEB." },
    F:  { symbol: "F",  z: 9,  en: 4.0, defaultSides: [2, 2, 2, 1], color: "#0d9488", note: "Paling elektronegatif; mudah menarik 1 e⁻ menjadi ion F⁻ (oktet)." },
    Cl: { symbol: "Cl", z: 17, en: 3.0, defaultSides: [2, 2, 2, 1], color: "#16a34a", note: "7 EV pada kulit ke-3; mudah menerima 1 e⁻ menjadi Cl⁻ (2, 8, 8)." },
    Na: { symbol: "Na", z: 11, en: 0.9, defaultSides: [0, 1, 0, 0], color: "#1d4ed8", note: "Logam alkali; mudah melepas 1 e⁻ menjadi Na⁺ (konfigurasi 2, 8)." },
    Mg: { symbol: "Mg", z: 12, en: 1.2, defaultSides: [1, 0, 1, 0], color: "#d97706", note: "Logam alkali tanah; melepas 2 e⁻ menjadi Mg²⁺ (konfigurasi 2, 8)." }
  };
  var ATOM_ORDER = ["H", "C", "N", "O", "F", "Cl", "Na", "Mg"];

  var ION_COMPOUNDS = {
    NaCl: {
      formula: "NaCl", label: "NaCl (1:1)",
      cation: "Na", cationCharge: "+1", cationText: "Na⁺", cationColor: "#2563eb", cationBaseR: 30, cationIonR: 21,
      anion: "Cl", anionCharge: "-1", anionText: "Cl⁻", anionColor: "#16a34a", anionBaseR: 25, anionIonR: 30,
      ratioAnion: 1, enCation: 0.9, enAnion: 3.0, deltaEN: 2.1, mp: 801, eTransfer: 1
    },
    MgO: {
      formula: "MgO", label: "MgO (1:1)",
      cation: "Mg", cationCharge: "+2", cationText: "Mg²⁺", cationColor: "#d97706", cationBaseR: 30, cationIonR: 19,
      anion: "O", anionCharge: "-2", anionText: "O²⁻", anionColor: "#e11d48", anionBaseR: 24, anionIonR: 29,
      ratioAnion: 1, enCation: 1.2, enAnion: 3.5, deltaEN: 2.3, mp: 2852, eTransfer: 2
    },
    MgCl2: {
      formula: "MgCl₂", label: "MgCl₂ (1:2)",
      cation: "Mg", cationCharge: "+2", cationText: "Mg²⁺", cationColor: "#d97706", cationBaseR: 30, cationIonR: 19,
      anion: "Cl", anionCharge: "-1", anionText: "Cl⁻", anionColor: "#16a34a", anionBaseR: 24, anionIonR: 28,
      ratioAnion: 2, enCation: 1.2, enAnion: 3.0, deltaEN: 1.8, mp: 714, eTransfer: 2
    }
  };

  var COVALENT_MOLS = {
    H2:   { id: "H2",   formula: "H₂",   cat: "nonpolar",   deltaEN: 0.0, eqDist: 74,  order: 1, pei: 1, peb: 0, shape: "Linear",            polar: false, coord: false },
    Cl2:  { id: "Cl2",  formula: "Cl₂",  cat: "nonpolar",   deltaEN: 0.0, eqDist: 199, order: 1, pei: 1, peb: 6, shape: "Linear",            polar: false, coord: false },
    O2:   { id: "O2",   formula: "O₂",   cat: "nonpolar",   deltaEN: 0.0, eqDist: 121, order: 2, pei: 2, peb: 4, shape: "Linear",            polar: false, coord: false },
    N2:   { id: "N2",   formula: "N₂",   cat: "nonpolar",   deltaEN: 0.0, eqDist: 110, order: 3, pei: 3, peb: 2, shape: "Linear",            polar: false, coord: false },
    CO2:  { id: "CO2",  formula: "CO₂",  cat: "nonpolar",   deltaEN: 1.0, eqDist: 116, order: 2, pei: 4, peb: 4, shape: "Linear (Simetris)", polar: false, coord: false, symCancel: true },
    HCl:  { id: "HCl",  formula: "HCl",  cat: "polar",      deltaEN: 0.9, eqDist: 127, order: 1, pei: 1, peb: 3, shape: "Linear",            polar: true,  coord: false },
    H2O:  { id: "H2O",  formula: "H₂O",  cat: "polar",      deltaEN: 1.4, eqDist: 96,  order: 1, pei: 2, peb: 2, shape: "Bengkok (~104,5°)", polar: true,  coord: false },
    NH3:  { id: "NH3",  formula: "NH₃",  cat: "polar",      deltaEN: 0.9, eqDist: 101, order: 1, pei: 3, peb: 1, shape: "Trigonal Piramida", polar: true,  coord: false },
    NH4:  { id: "NH4",  formula: "NH₄⁺", cat: "koordinasi", deltaEN: 0.9, eqDist: 101, order: 1, pei: 4, peb: 0, shape: "Tetrahedral",       polar: false, coord: true, donor: "N", baseMol: "NH₃" },
    H3O:  { id: "H3O",  formula: "H₃O⁺", cat: "koordinasi", deltaEN: 1.4, eqDist: 98,  order: 1, pei: 3, peb: 1, shape: "Trigonal Piramida", polar: true,  coord: true, donor: "O", baseMol: "H₂O" }
  };

  var METALS = {
    Na: { symbol: "Na", ionText: "Na⁺", ePerAtom: 1, mp: 98,  color: "#3b82f6", condFactor: 1.0, strength: "Lunak" },
    Mg: { symbol: "Mg", ionText: "Mg²⁺", ePerAtom: 2, mp: 650, color: "#d97706", condFactor: 1.45, strength: "Sedang–Kuat" },
    Al: { symbol: "Al", ionText: "Al³⁺", ePerAtom: 3, mp: 660, color: "#64748b", condFactor: 1.9, strength: "Kuat & Keras" }
  };

  /* ---------- STATUS ANIMASI & DRAG ---------- */
  var ionAnimProgress = 0;
  var ionAnimating = false;
  var lewisPulse = 0;
  var metalElectrons = [];
  var ionParticles = [];

  var dragState = {
    active: false,
    kind: null, // "lewis-dot" | "coord-hplus"
    fromSide: -1,
    x: 0,
    y: 0,
    startX: 0,
    startY: 0,
    moved: false
  };

  /* Cache hit-zones recalculated each draw */
  var lewisSlots = [];
  var coordZones = { donor: null, acceptor: null };

  function st() {
    return global.LabApp.state.simulation;
  }

  function showToast(msg) {
    var el = document.getElementById("sim-toast");
    if (!el) return;
    el.textContent = msg;
    el.hidden = false;
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      el.hidden = true;
    }, 2200);
  }

  function drawRoundRect(c, x, y, w, h, r) {
    var rad = Math.min(r, w / 2, h / 2);
    c.beginPath();
    c.moveTo(x + rad, y);
    c.lineTo(x + w - rad, y);
    c.quadraticCurveTo(x + w, y, x + w, y + rad);
    c.lineTo(x + w, y + h - rad);
    c.quadraticCurveTo(x + w, y + h, x + w - rad, y + h);
    c.lineTo(x + rad, y + h);
    c.quadraticCurveTo(x, y + h, x, y + h - rad);
    c.lineTo(x, y + rad);
    c.quadraticCurveTo(x, y, x + rad, y);
    c.closePath();
  }

  function drawArrow(c, x1, y1, x2, y2, color, width, headSize) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var angle = Math.atan2(dy, dx);
    var hs = headSize || 12;
    c.save();
    c.strokeStyle = color;
    c.fillStyle = color;
    c.lineWidth = width || 3;
    c.lineCap = "round";
    c.beginPath();
    c.moveTo(x1, y1);
    c.lineTo(x2, y2);
    c.stroke();
    c.beginPath();
    c.moveTo(x2, y2);
    c.lineTo(x2 - hs * Math.cos(angle - Math.PI / 6), y2 - hs * Math.sin(angle - Math.PI / 6));
    c.lineTo(x2 - hs * Math.cos(angle + Math.PI / 6), y2 - hs * Math.sin(angle + Math.PI / 6));
    c.closePath();
    c.fill();
    c.restore();
  }

  function drawSphere(c, x, y, r, baseHex, labelText, textColor, fontPx) {
    c.save();
    var grad = c.createRadialGradient(x - r * 0.32, y - r * 0.32, r * 0.12, x, y, r);
    grad.addColorStop(0, "#ffffff");
    grad.addColorStop(0.28, baseHex);
    grad.addColorStop(1, "#0f172a");
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = grad;
    c.fill();
    c.lineWidth = Math.max(1.5, r * 0.06);
    c.strokeStyle = "rgba(15, 23, 42, 0.35)";
    c.stroke();

    if (labelText) {
      c.fillStyle = textColor || "#ffffff";
      c.font = "700 " + Math.round(fontPx || Math.max(12, r * 0.72)) + "px Arial, sans-serif";
      c.textAlign = "center";
      c.textBaseline = "middle";
      c.fillText(labelText, x, y + 1);
    }
    c.restore();
  }

  /* ---------- PERHITUNGAN KONFIGURASI LEWIS ---------- */
  function getShellConfig(totalE) {
    var caps = [2, 8, 8, 2];
    var rem = Math.max(0, Math.min(20, totalE));
    var shells = [];
    for (var i = 0; i < caps.length && rem > 0; i++) {
      var take = Math.min(caps[i], rem);
      shells.push(take);
      rem -= take;
    }
    return shells;
  }

  function distributeByHund(ev) {
    var sides = [0, 0, 0, 0];
    var count = Math.max(0, Math.min(8, ev));
    for (var i = 0; i < count; i++) {
      sides[i % 4] += 1;
    }
    return sides;
  }

  function getLewisInfo() {
    var ls = st().lewis;
    var atom = ATOMS[ls.atom] || ATOMS.O;
    var minDelta = -Math.min(3, atom.z);
    var maxDelta = Math.min(4, 18 - atom.z);
    var dE = Math.max(minDelta, Math.min(maxDelta, ls.deltaE));
    var totalE = atom.z + dE;
    var shells = getShellConfig(totalE);
    var ev = shells.length > 0 ? shells[shells.length - 1] : 0;
    var charge = -dE;
    var chargeStr = "";
    if (charge === 1) chargeStr = "⁺";
    else if (charge === -1) chargeStr = "⁻";
    else if (charge > 1) chargeStr = charge + "⁺";
    else if (charge < -1) chargeStr = Math.abs(charge) + "⁻";

    var statusText = "Belum Stabil";
    var statusTone = "warn";
    if (totalE === 0) {
      statusText = "Proton Kosong (H⁺)";
      statusTone = "neutral";
    } else if (shells.length === 1 && ev === 2) {
      statusText = "Stabil Duplet (2 e⁻)";
      statusTone = "good";
    } else if (shells.length >= 2 && ev === 8) {
      statusText = "Stabil Oktet (8 e⁻)";
      statusTone = "good";
    }

    var paired = 0;
    var single = 0;
    for (var i = 0; i < 4; i++) {
      if (ls.sides[i] === 2) paired += 1;
      else if (ls.sides[i] === 1) single += 1;
    }

    return {
      atom: atom,
      deltaE: dE,
      minDelta: minDelta,
      maxDelta: maxDelta,
      totalE: totalE,
      shells: shells,
      ev: ev,
      charge: charge,
      ionLabel: atom.symbol + chargeStr,
      statusText: statusText,
      statusTone: statusTone,
      paired: paired,
      single: single
    };
  }

  function syncLewisSidesToEV(targetEV) {
    var ls = st().lewis;
    var sum = ls.sides[0] + ls.sides[1] + ls.sides[2] + ls.sides[3];
    if (sum === targetEV) return;
    ls.sides = distributeByHund(targetEV);
    ls.selectedSide = -1;
  }

  function formatComma(num, dec) {
    return num.toFixed(dec).replace(".", ",");
  }

  /* ---------- PEMBENTUKAN KONTROL DINAMIS KANAN ---------- */
  function makeSliderRow(id, label, min, max, step, value, fmtValue, onChange) {
    var wrap = document.createElement("div");
    wrap.className = "var-row";

    var top = document.createElement("div");
    top.className = "var-label-line";
    var lbl = document.createElement("span");
    lbl.textContent = label;
    var valBadge = document.createElement("span");
    valBadge.className = "var-value";
    valBadge.id = id + "-val";
    valBadge.textContent = fmtValue(value);
    top.appendChild(lbl);
    top.appendChild(valBadge);

    var ctrl = document.createElement("div");
    ctrl.className = "slider-stepper";

    var minusBtn = document.createElement("button");
    minusBtn.type = "button";
    minusBtn.setAttribute("aria-label", "Kurangi " + label);
    minusBtn.textContent = "−";

    var range = document.createElement("input");
    range.type = "range";
    range.id = id;
    range.min = String(min);
    range.max = String(max);
    range.step = String(step);
    range.value = String(value);
    range.setAttribute("aria-label", label);

    var plusBtn = document.createElement("button");
    plusBtn.type = "button";
    plusBtn.setAttribute("aria-label", "Tambah " + label);
    plusBtn.textContent = "+";

    function applyValue(nextVal) {
      var clamped = Math.max(min, Math.min(max, Number(nextVal)));
      /* Round to avoid float drift */
      var factor = Math.pow(10, 3);
      clamped = Math.round(clamped * factor) / factor;
      range.value = String(clamped);
      valBadge.textContent = fmtValue(clamped);
      minusBtn.disabled = clamped <= min;
      plusBtn.disabled = clamped >= max;
      onChange(clamped);
      updateUIStatus();
    }

    minusBtn.disabled = value <= min;
    plusBtn.disabled = value >= max;

    minusBtn.addEventListener("click", function () {
      if (global.LabAudio) global.LabAudio.play("click");
      applyValue(parseFloat(range.value) - step);
    });
    plusBtn.addEventListener("click", function () {
      if (global.LabAudio) global.LabAudio.play("click");
      applyValue(parseFloat(range.value) + step);
    });
    range.addEventListener("input", function () {
      applyValue(parseFloat(range.value));
    });

    ctrl.appendChild(minusBtn);
    ctrl.appendChild(range);
    ctrl.appendChild(plusBtn);
    wrap.appendChild(top);
    wrap.appendChild(ctrl);
    return wrap;
  }

  function renderControls() {
    var mode = st().mode;
    var scenEl = document.getElementById("sim-scenarios");
    var ctrlEl = document.getElementById("sim-controls");
    var hintEl = document.getElementById("sim-interaction-hint");
    var runBtn = document.getElementById("btn-sim-run");
    if (!scenEl || !ctrlEl) return;

    scenEl.innerHTML = "";
    ctrlEl.innerHTML = "";

    var tabs = document.querySelectorAll("[data-sim-mode]");
    for (var i = 0; i < tabs.length; i++) {
      var isAct = tabs[i].getAttribute("data-sim-mode") === mode;
      if (isAct) {
        tabs[i].classList.add("is-active");
        tabs[i].setAttribute("aria-selected", "true");
      } else {
        tabs[i].classList.remove("is-active");
        tabs[i].setAttribute("aria-selected", "false");
      }
    }

    if (mode === "lewis") {
      if (runBtn) runBtn.textContent = "Uji Stabil";
      if (hintEl) hintEl.textContent = "Seret titik e⁻ antar sisi, atau ketuk sisi asal → ketuk sisi tujuan";

      var gAtoms = document.createElement("div");
      gAtoms.className = "scenario-grid-4";
      for (var a = 0; a < ATOM_ORDER.length; a++) {
        (function (sym) {
          var b = document.createElement("button");
          b.type = "button";
          b.className = "scenario-btn" + (st().lewis.atom === sym ? " is-active" : "");
          b.textContent = sym;
          b.addEventListener("click", function () {
            if (global.LabAudio) global.LabAudio.play("click");
            st().lewis.atom = sym;
            st().lewis.deltaE = 0;
            st().lewis.sides = ATOMS[sym].defaultSides.slice();
            st().lewis.selectedSide = -1;
            renderControls();
            updateUIStatus();
          });
          gAtoms.appendChild(b);
        })(ATOM_ORDER[a]);
      }
      scenEl.appendChild(gAtoms);

      var info = getLewisInfo();
      ctrlEl.appendChild(makeSliderRow(
        "ctrl-lewis-de",
        "Ubah Elektron Valensi",
        info.minDelta,
        info.maxDelta,
        1,
        info.deltaE,
        function (v) { return (v > 0 ? "+" : "") + v + " e⁻"; },
        function (v) {
          st().lewis.deltaE = v;
          var nextInfo = getLewisInfo();
          syncLewisSidesToEV(nextInfo.ev);
        }
      ));

      var btnRowL = document.createElement("div");
      btnRowL.className = "scenario-grid-2";
      var btnHund = document.createElement("button");
      btnHund.type = "button";
      btnHund.className = "scenario-btn";
      btnHund.textContent = "Tata Ulang (Hund)";
      btnHund.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("pop");
        var inf = getLewisInfo();
        st().lewis.sides = distributeByHund(inf.ev);
        st().lewis.selectedSide = -1;
        updateUIStatus();
      });
      var btnNeutral = document.createElement("button");
      btnNeutral.type = "button";
      btnNeutral.className = "scenario-btn";
      btnNeutral.textContent = "Atom Netral (0)";
      btnNeutral.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        st().lewis.deltaE = 0;
        st().lewis.sides = ATOMS[st().lewis.atom].defaultSides.slice();
        st().lewis.selectedSide = -1;
        renderControls();
        updateUIStatus();
      });
      btnRowL.appendChild(btnHund);
      btnRowL.appendChild(btnNeutral);
      ctrlEl.appendChild(btnRowL);
    } else if (mode === "ion") {
      if (runBtn) runBtn.textContent = "Transfer e⁻";
      if (hintEl) hintEl.textContent = "Klik Transfer e⁻ untuk serah terima elektron, lalu naikkan Gaya Tempa";

      var gIon = document.createElement("div");
      gIon.className = "scenario-grid-3";
      ["NaCl", "MgO", "MgCl2"].forEach(function (key) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "scenario-btn" + (st().ion.compound === key ? " is-active" : "");
        b.textContent = ION_COMPOUNDS[key].formula;
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          st().ion.compound = key;
          st().ion.hammer = 0;
          st().ion.transferred = false;
          ionAnimProgress = 0;
          ionAnimating = false;
          renderControls();
          updateUIStatus();
        });
        gIon.appendChild(b);
      });
      scenEl.appendChild(gIon);

      var gPhase = document.createElement("div");
      gPhase.className = "scenario-grid-2";
      [
        { key: "solid", label: "Wujud: Padatan" },
        { key: "molten", label: "Lelehan / Larutan" }
      ].forEach(function (ph) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "phase-btn" + (st().ion.phase === ph.key ? " is-active" : "");
        b.textContent = ph.label;
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          st().ion.phase = ph.key;
          if (ph.key === "molten") st().ion.transferred = true;
          initIonParticles();
          renderControls();
          updateUIStatus();
        });
        gPhase.appendChild(b);
      });
      scenEl.appendChild(gPhase);

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-ion-dist",
        "Jarak Kisi / Pendekatan",
        0, 100, 25,
        st().ion.distance,
        function (v) { return v + "%"; },
        function (v) {
          st().ion.distance = v;
          if (v === 100 && !st().ion.transferred) {
            ionAnimating = true;
            ionAnimProgress = 0;
            if (global.LabAudio) global.LabAudio.play("transfer");
          }
        }
      ));

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-ion-hammer",
        "Gaya Tempa / Geser",
        0, 100, 25,
        st().ion.hammer,
        function (v) { return v + "%"; },
        function (v) {
          var prev = st().ion.hammer;
          st().ion.hammer = v;
          if (st().ion.phase === "solid" && v >= 75 && prev < 75) {
            if (global.LabAudio) global.LabAudio.play("crack");
            showToast("Kisi retak! Muatan sejenis tolak-menolak.");
          }
        }
      ));
    } else if (mode === "kovalen") {
      if (runBtn) runBtn.textContent = COVALENT_MOLS[st().kovalen.molecule].coord ? "Ikat Koordinasi" : "Uji Dipol";
      if (hintEl) {
        hintEl.textContent = COVALENT_MOLS[st().kovalen.molecule].coord
          ? "Seret ion H⁺ ke PEB donor, atau ketuk PEB → ketuk H⁺"
          : "Atur Jarak Inti & ΔEN untuk melihat awan elektron dan dipol";
      }

      var gCat = document.createElement("div");
      gCat.className = "scenario-grid-3";
      [
        { key: "nonpolar", label: "Nonpolar" },
        { key: "polar", label: "Polar" },
        { key: "koordinasi", label: "Koordinasi" }
      ].forEach(function (cat) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "cat-btn" + (st().kovalen.category === cat.key ? " is-active" : "");
        b.textContent = cat.label;
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          st().kovalen.category = cat.key;
          var firstMol = cat.key === "nonpolar" ? "CO2" : (cat.key === "polar" ? "H2O" : "NH4");
          selectCovalentMol(firstMol);
        });
        gCat.appendChild(b);
      });
      scenEl.appendChild(gCat);

      var molIds = Object.keys(COVALENT_MOLS).filter(function (id) {
        return COVALENT_MOLS[id].cat === st().kovalen.category;
      });
      var gMol = document.createElement("div");
      gMol.className = molIds.length === 5 ? "scenario-grid-5" : (molIds.length === 3 ? "scenario-grid-3" : "scenario-grid-2");
      molIds.forEach(function (id) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "scenario-btn" + (st().kovalen.molecule === id ? " is-active" : "");
        b.textContent = COVALENT_MOLS[id].formula;
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          selectCovalentMol(id);
        });
        gMol.appendChild(b);
      });
      scenEl.appendChild(gMol);

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-kov-dist",
        "Jarak Inti Atom",
        50, 300, 10,
        st().kovalen.distance,
        function (v) { return v + " pm"; },
        function (v) { st().kovalen.distance = v; }
      ));

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-kov-en",
        "Eksplorasi ΔEN",
        0.0, 2.5, 0.1,
        st().kovalen.deltaEN,
        function (v) { return formatComma(v, 1); },
        function (v) { st().kovalen.deltaEN = v; }
      ));

      var gView = document.createElement("div");
      gView.className = "scenario-grid-2";
      [
        { key: "lewis", label: "Tampilan: Lewis" },
        { key: "cloud", label: "Awan Elektron" }
      ].forEach(function (vw) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "phase-btn" + (st().kovalen.viewMode === vw.key ? " is-active" : "");
        b.textContent = vw.label;
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          st().kovalen.viewMode = vw.key;
          renderControls();
          updateUIStatus();
        });
        gView.appendChild(b);
      });
      ctrlEl.appendChild(gView);
    } else if (mode === "logam") {
      if (runBtn) runBtn.textContent = "Uji Arus";
      if (hintEl) hintEl.textContent = "Ubah Tegangan, Gaya Tempa & Suhu Kisi untuk menguji lautan elektron";

      var gMet = document.createElement("div");
      gMet.className = "scenario-grid-3";
      ["Na", "Mg", "Al"].forEach(function (sym) {
        var b = document.createElement("button");
        b.type = "button";
        b.className = "scenario-btn" + (st().logam.metal === sym ? " is-active" : "");
        b.textContent = sym + " (" + METALS[sym].ePerAtom + "e⁻)";
        b.addEventListener("click", function () {
          if (global.LabAudio) global.LabAudio.play("click");
          st().logam.metal = sym;
          initMetalElectrons();
          renderControls();
          updateUIStatus();
        });
        gMet.appendChild(b);
      });
      scenEl.appendChild(gMet);

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-met-v",
        "Tegangan Listrik",
        0, 12, 1,
        st().logam.voltage,
        function (v) { return v + " V"; },
        function (v) { st().logam.voltage = v; }
      ));

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-met-h",
        "Gaya Tempa",
        0, 100, 25,
        st().logam.hammer,
        function (v) { return v + "%"; },
        function (v) { st().logam.hammer = v; }
      ));

      ctrlEl.appendChild(makeSliderRow(
        "ctrl-met-t",
        "Suhu Kisi",
        25, 700, 25,
        st().logam.temp,
        function (v) { return v + " °C"; },
        function (v) { st().logam.temp = v; }
      ));
    }
  }

  function selectCovalentMol(molId) {
    var m = COVALENT_MOLS[molId];
    if (!m) return;
    st().kovalen.molecule = molId;
    st().kovalen.category = m.cat;
    st().kovalen.deltaEN = m.deltaEN;
    st().kovalen.distance = Math.round(m.eqDist / 10) * 10;
    st().kovalen.coordLinked = false;
    st().kovalen.donorSelected = false;
    renderControls();
    updateUIStatus();
  }

  /* ---------- UPDATE READOUT & FEEDBACK ---------- */
  function setReadoutChips(chips) {
    var box = document.getElementById("sim-readout");
    if (!box) return;
    var html = "";
    for (var i = 0; i < chips.length; i++) {
      var cls = "readout-chip" + (chips[i].tone ? " is-" + chips[i].tone : "");
      html += '<span class="' + cls + '">' + global.LabApp.escapeHtml(chips[i].text) + "</span>";
    }
    box.innerHTML = html;
  }

  function setFeedback(htmlMsg, tone) {
    var el = document.getElementById("sim-feedback");
    if (!el) return;
    el.className = "feedback-box" + (tone ? " is-" + tone : "");
    el.innerHTML = htmlMsg;
  }

  function updateUIStatus() {
    var mode = st().mode;
    if (mode === "lewis") {
      var inf = getLewisInfo();
      setReadoutChips([
        { text: "Spesi: " + inf.ionLabel },
        { text: "Konfig: " + (inf.shells.length ? inf.shells.join(", ") : "0") },
        { text: "EV: " + inf.ev },
        { text: inf.statusText, tone: inf.statusTone === "neutral" ? "" : inf.statusTone }
      ]);
      var extra = inf.paired + " pasangan (PEB), " + inf.single + " e⁻ tunggal.";
      var fb = "<strong>" + global.LabApp.escapeHtml(inf.atom.symbol) + " → " + global.LabApp.escapeHtml(inf.ionLabel) + ":</strong> " +
        global.LabApp.escapeHtml(inf.statusText) + ". " + global.LabApp.escapeHtml(extra) + " " +
        global.LabApp.escapeHtml(inf.atom.note);
      setFeedback(fb, inf.statusTone === "good" ? "good" : "warn");
    } else if (mode === "ion") {
      var ion = st().ion;
      var comp = ION_COMPOUNDS[ion.compound];
      var cracked = ion.phase === "solid" && ion.hammer >= 75;
      var conducts = ion.phase === "molten";
      setReadoutChips([
        { text: comp.formula + " • ΔEN = " + formatComma(comp.deltaEN, 1) },
        { text: ion.phase === "solid" ? "Padatan (Isolator)" : "Lelehan/Larutan (Konduktor)", tone: conducts ? "good" : "warn" },
        { text: cracked ? "Kristal Retak!" : (ion.transferred ? "Ion Terbentuk" : "Belum Transfer"), tone: cracked ? "alert" : (ion.transferred ? "good" : "") }
      ]);
      var msg = "";
      var tone = "";
      if (ion.phase === "molten") {
        msg = "<strong>Konduktor!</strong> Ion " + comp.cationText + " dan " + comp.anionText + " bebas bergerak menuju elektroda sehingga lampu <strong>menyala terang</strong>.";
        tone = "good";
      } else if (cracked) {
        msg = "<strong>Rapuh & Pecah!</strong> Gaya tempa " + ion.hammer + "% menggeser lapisan hingga muatan sejenis berhadapan dan tolak-menolak kuat.";
        tone = "alert";
      } else if (ion.hammer >= 50) {
        msg = "<strong>Tegangan Tolak Tinggi!</strong> Lapisan kisi hampir sejajar muatan sejenis. Naikkan lagi untuk melihat retakan.";
        tone = "warn";
      } else if (ion.transferred) {
        msg = "<strong>Ikatan Ionik Utuh:</strong> Serah terima " + comp.eTransfer + " e⁻ menghasilkan gaya elektrostatik kuat (TL ~" + comp.mp + " °C). Pada padat, ion terkunci (lampu padam).";
        tone = "good";
      } else {
        msg = "<strong>Siap Transfer:</strong> Klik <strong>Transfer e⁻</strong> atau dekatkan Jarak Kisi hingga 100% untuk mengamati pembentukan ion " + comp.cationText + " dan " + comp.anionText + ".";
        tone = "";
      }
      setFeedback(msg, tone);
    } else if (mode === "kovalen") {
      var kv = st().kovalen;
      var m = COVALENT_MOLS[kv.molecule];
      var enClass = "Nonpolar";
      var polarNet = false;
      if (m.symCancel) {
        enClass = "Nonpolar (Simetris, μ=0)";
      } else if (kv.deltaEN >= 1.8) {
        enClass = "Karakter Ionik Dominan";
        polarNet = true;
      } else if (kv.deltaEN >= 0.5) {
        enClass = "Kovalen Polar (μ ≠ 0)";
        polarNet = true;
      } else if (kv.deltaEN >= 0.1) {
        enClass = "Polar Sangat Lemah";
      }

      var distDiff = kv.distance - m.eqDist;
      var distNote = Math.abs(distDiff) <= 20 ? "Setimbang" : (distDiff < -20 ? "Tolakan inti kuat" : "Ikatan renggang");
      var chips = [
        { text: m.formula + " • " + m.shape },
        { text: "ΔEN = " + formatComma(kv.deltaEN, 1) + " • d = " + kv.distance + " pm" },
        { text: m.coord ? (kv.coordLinked ? "Koordinasi Terbentuk" : "Donor → H⁺ Siap") : enClass, tone: m.coord ? (kv.coordLinked ? "good" : "warn") : (polarNet ? "warn" : "good") }
      ];
      setReadoutChips(chips);

      var kMsg = "";
      var kTone = "";
      if (m.coord) {
        if (kv.coordLinked) {
          kMsg = "<strong>Berhasil!</strong> PEB atom <strong>" + m.donor + "</strong> pada " + m.baseMol + " disumbangkan seluruhnya ke orbital kosong H⁺ membentuk panah koordinasi (" + m.donor + " → H⁺) → <strong>" + m.formula + "</strong>.";
          kTone = "good";
        } else {
          kMsg = "<strong>Siap Koordinasi:</strong> Seret ion <strong>H⁺</strong> ke titik PEB kuning milik atom <strong>" + m.donor + "</strong> (atau ketuk PEB lalu ketuk H⁺, atau klik <strong>Ikat Koordinasi</strong>).";
          kTone = "warn";
        }
      } else if (m.symCancel) {
        kMsg = "<strong>CO₂ Bersifat Nonpolar (μ = 0):</strong> Meski ΔEN ikatan = " + formatComma(kv.deltaEN, 1) + " (polar), bentuk linear 180° membuat vektor dipol saling meniadakan! Status jarak: " + distNote + ".";
        kTone = "good";
      } else {
        kMsg = "<strong>" + enClass + ":</strong> " + m.pei + " PEI, " + m.peb + " PEB. Jarak " + kv.distance + " pm (setimbang ~" + m.eqDist + " pm: <em>" + distNote + "</em>).";
        kTone = Math.abs(distDiff) <= 20 ? "good" : "warn";
      }
      setFeedback(kMsg, kTone);
    } else if (mode === "logam") {
      var lg = st().logam;
      var mt = METALS[lg.metal];
      var isMolten = lg.temp >= mt.mp;
      var relCurrent = Math.round(lg.voltage * mt.condFactor * (isMolten ? 0.85 : 1) * 10) / 10;
      setReadoutChips([
        { text: mt.symbol + " (" + mt.ePerAtom + " e⁻/atom)" },
        { text: "Arus rel: " + formatComma(relCurrent, 1) + " A", tone: lg.voltage > 0 ? "good" : "" },
        { text: isMolten ? "Meleleh (TL " + mt.mp + " °C)" : "Padat Lentur", tone: isMolten ? "alert" : "good" }
      ]);
      var lMsg = "";
      var lTone = "good";
      if (isMolten) {
        lMsg = "<strong>Fase Cair!</strong> Suhu " + lg.temp + " °C melampaui titik leleh " + mt.symbol + " (" + mt.mp + " °C). Kisi kation runtuh sehingga atom bergerak acak.";
        lTone = "alert";
      } else if (lg.hammer >= 50) {
        lMsg = "<strong>Lentur (Dapat Ditempa):</strong> Lapisan kation bergeser " + lg.hammer + "% <strong>tanpa pecah</strong> karena lautan " + mt.ePerAtom + " e⁻ bebas segera menyesuaikan diri.";
        lTone = "good";
      } else if (lg.voltage === 0) {
        lMsg = "<strong>Tanpa Arus (0 V):</strong> Elektron bebas bergerak acak di antara kation " + mt.ionText + ". Naikkan tegangan untuk mengamati aliran searah.";
        lTone = "";
      } else {
        lMsg = "<strong>Konduktor Aktif (" + lg.voltage + " V):</strong> Elektron bebas mengalir terarah. Kekuatan logam " + mt.symbol + ": <strong>" + mt.strength + "</strong> (TL " + mt.mp + " °C).";
        lTone = "good";
      }
      setFeedback(lMsg, lTone);
    }
  }

  /* ---------- INIT PARTIKEL ---------- */
  function initMetalElectrons() {
    metalElectrons = [];
    var mt = METALS[st().logam.metal];
    var count = 18 * mt.ePerAtom;
    for (var i = 0; i < count; i++) {
      metalElectrons.push({
        u: Math.random(),
        v: Math.random(),
        vx: (Math.random() - 0.5) * 0.14,
        vy: (Math.random() - 0.5) * 0.18,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  function initIonParticles() {
    ionParticles = [];
    for (var i = 0; i < 10; i++) {
      ionParticles.push({
        isCation: i % 2 === 0,
        u: 0.18 + Math.random() * 0.64,
        v: 0.2 + Math.random() * 0.6,
        phase: Math.random() * Math.PI * 2
      });
    }
  }

  /* ---------- RENDER MODE 1: LEWIS ---------- */
  function drawLewisMode(c, w, h) {
    var inf = getLewisInfo();
    var ls = st().lewis;
    var cx = w * 0.45;
    var cy = h * 0.54;
    var baseSize = Math.min(w, h);
    var boxR = baseSize * 0.16;

    /* Subtle grid background */
    c.fillStyle = "#f8fafc";
    c.fillRect(0, 0, w, h);
    c.strokeStyle = "#e2e8f0";
    c.lineWidth = 1;
    var grid = Math.max(28, baseSize * 0.08);
    for (var gx = 0; gx < w; gx += grid) {
      c.beginPath(); c.moveTo(gx, 0); c.lineTo(gx, h); c.stroke();
    }
    for (var gy = 0; gy < h; gy += grid) {
      c.beginPath(); c.moveTo(0, gy); c.lineTo(w, gy); c.stroke();
    }

    /* Pulsing ring when stable or tested */
    if (inf.statusTone === "good" || lewisPulse > 0) {
      var pr = boxR * 1.95 + Math.sin(animTime * 4) * 5;
      c.save();
      c.beginPath();
      c.arc(cx, cy, pr, 0, Math.PI * 2);
      c.fillStyle = inf.statusTone === "good" ? "rgba(34, 197, 94, 0.12)" : "rgba(56, 189, 248, 0.14)";
      c.fill();
      c.strokeStyle = inf.statusTone === "good" ? "rgba(21, 128, 61, 0.45)" : "rgba(2, 132, 199, 0.4)";
      c.lineWidth = 3;
      c.setLineDash([8, 6]);
      c.stroke();
      c.restore();
    }

    /* Concentric Bohr shells subtly behind symbol */
    for (var s = 0; s < inf.shells.length; s++) {
      var sr = boxR * (1.28 + s * 0.25);
      c.save();
      c.beginPath();
      c.arc(cx, cy, sr, 0, Math.PI * 2);
      c.strokeStyle = s === inf.shells.length - 1 ? "rgba(3, 105, 161, 0.3)" : "rgba(148, 163, 184, 0.32)";
      c.lineWidth = s === inf.shells.length - 1 ? 2.5 : 1.5;
      c.stroke();
      c.restore();
    }

    /* Central symbol badge */
    c.save();
    drawRoundRect(c, cx - boxR * 0.72, cy - boxR * 0.72, boxR * 1.44, boxR * 1.44, 18);
    c.fillStyle = "#ffffff";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = inf.atom.color;
    c.stroke();

    c.fillStyle = inf.atom.color;
    c.font = "800 " + Math.round(boxR * 0.92) + "px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText(inf.atom.symbol, cx, cy + 2);

    /* Charge superscript if ion */
    if (inf.charge !== 0) {
      var chText = inf.charge > 0 ? (inf.charge === 1 ? "+" : inf.charge + "+") : (inf.charge === -1 ? "−" : Math.abs(inf.charge) + "−");
      c.fillStyle = inf.charge > 0 ? "#1d4ed8" : "#dc2626";
      c.font = "800 " + Math.round(boxR * 0.44) + "px Arial, sans-serif";
      c.fillText(chText, cx + boxR * 0.85, cy - boxR * 0.76);
    }
    c.restore();

    /* 4 interactive side slots: 0=top, 1=right, 2=bottom, 3=left */
    var dist = boxR * 1.12;
    var slotMeta = [
      { x: cx, y: cy - dist, horiz: true,  label: "Atas" },
      { x: cx + dist, y: cy, horiz: false, label: "Kanan" },
      { x: cx, y: cy + dist, horiz: true,  label: "Bawah" },
      { x: cx - dist, y: cy, horiz: false, label: "Kiri" }
    ];
    lewisSlots = [];

    for (var i = 0; i < 4; i++) {
      var m = slotMeta[i];
      var hitR = boxR * 0.46;
      lewisSlots.push({ idx: i, x: m.x, y: m.y, r: hitR });
      var isSel = ls.selectedSide === i;

      c.save();
      c.beginPath();
      c.arc(m.x, m.y, hitR * 0.78, 0, Math.PI * 2);
      c.fillStyle = isSel ? "rgba(245, 158, 11, 0.25)" : "rgba(226, 232, 240, 0.42)";
      c.fill();
      c.lineWidth = isSel ? 3 : 1.5;
      c.strokeStyle = isSel ? "#d97706" : "rgba(100, 116, 139, 0.35)";
      c.setLineDash([4, 4]);
      c.stroke();
      c.restore();

      var cnt = ls.sides[i];
      if (cnt === 1) {
        drawDot(c, m.x, m.y, Math.max(8, boxR * 0.145), "#0284c7", isSel);
      } else if (cnt === 2) {
        var off = Math.max(11, boxR * 0.19);
        if (m.horiz) {
          drawDot(c, m.x - off, m.y, Math.max(8, boxR * 0.14), "#0f766e", isSel);
          drawDot(c, m.x + off, m.y, Math.max(8, boxR * 0.14), "#0f766e", isSel);
        } else {
          drawDot(c, m.x, m.y - off, Math.max(8, boxR * 0.14), "#0f766e", isSel);
          drawDot(c, m.x, m.y + off, Math.max(8, boxR * 0.14), "#0f766e", isSel);
        }
      }
    }

    /* Ghost dragged electron dot */
    if (dragState.active && dragState.kind === "lewis-dot") {
      drawDot(c, dragState.x, dragState.y, Math.max(9, boxR * 0.16), "#f59e0b", true);
    }

    /* Mini Bohr shell legend panel on right side of canvas */
    var cardW = Math.min(w * 0.28, 220);
    var cardH = Math.min(h * 0.46, 195);
    var cardX = w - cardW - 18;
    var cardY = (h - cardH) * 0.54;
    c.save();
    drawRoundRect(c, cardX, cardY, cardW, cardH, 12);
    c.fillStyle = "rgba(255, 255, 255, 0.94)";
    c.fill();
    c.lineWidth = 2;
    c.strokeStyle = "#cbd5e1";
    c.stroke();

    var fs = Math.max(12, Math.min(16, cardW * 0.08));
    c.fillStyle = "#0f172a";
    c.font = "800 " + Math.round(fs * 1.05) + "px Arial, sans-serif";
    c.textAlign = "left";
    c.fillText("Kulit Elektron", cardX + 14, cardY + 26);

    c.font = "700 " + Math.round(fs * 0.92) + "px Arial, sans-serif";
    c.fillStyle = "#475569";
    var shellNames = ["K", "L", "M", "N"];
    if (inf.shells.length === 0) {
      c.fillText("Tidak ada e⁻ (H⁺)", cardX + 14, cardY + 56);
    } else {
      for (var k = 0; k < inf.shells.length; k++) {
        var yy = cardY + 54 + k * (fs * 1.65);
        var isOuter = k === inf.shells.length - 1;
        c.fillStyle = isOuter ? "#0369a1" : "#475569";
        c.fillText("Kulit " + shellNames[k] + ": " + inf.shells[k] + " e⁻" + (isOuter ? " (valensi)" : ""), cardX + 14, yy);
      }
    }

    var badgeY = cardY + cardH - 46;
    drawRoundRect(c, cardX + 12, badgeY, cardW - 24, 34, 8);
    c.fillStyle = inf.statusTone === "good" ? "#dcfce7" : "#fef3c7";
    c.fill();
    c.fillStyle = inf.statusTone === "good" ? "#166534" : "#92400e";
    c.textAlign = "center";
    c.font = "800 " + Math.round(fs * 0.88) + "px Arial, sans-serif";
    c.fillText(inf.statusText, cardX + cardW / 2, badgeY + 18);
    c.restore();

    if (lewisPulse > 0) {
      lewisPulse = Math.max(0, lewisPulse - 0.02);
    }
  }

  function drawDot(c, x, y, r, color, glow) {
    c.save();
    if (glow) {
      c.beginPath();
      c.arc(x, y, r * 1.5, 0, Math.PI * 2);
      c.fillStyle = "rgba(245, 158, 11, 0.35)";
      c.fill();
    }
    var g = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.1, x, y, r);
    g.addColorStop(0, "#ffffff");
    g.addColorStop(0.35, color);
    g.addColorStop(1, "#0f172a");
    c.beginPath();
    c.arc(x, y, r, 0, Math.PI * 2);
    c.fillStyle = g;
    c.fill();
    c.restore();
  }

  /* ---------- RENDER MODE 2: IKATAN ION ---------- */
  function drawIonMode(c, w, h) {
    var ion = st().ion;
    var comp = ION_COMPOUNDS[ion.compound];

    c.fillStyle = "#f8fafc";
    c.fillRect(0, 0, w, h);

    /* Divide left area (reaction/lattice ~72%) & right area (conductivity lamp ~28%) */
    var mainW = w * 0.72;
    var lampX = mainW + (w - mainW) * 0.5;

    /* Draw subtle divider */
    c.save();
    c.strokeStyle = "#cbd5e1";
    c.lineWidth = 2;
    c.setLineDash([6, 6]);
    c.beginPath(); c.moveTo(mainW, 56); c.lineTo(mainW, h - 42); c.stroke();
    c.restore();

    if (ion.phase === "solid") {
      /* Upper strip: Transfer Pair Preview */
      var pairY = h * 0.28;
      var distFrac = ion.distance / 100;
      var sep = (1 - distFrac) * (mainW * 0.26) + (mainW * 0.16);
      var lx = mainW * 0.5 - sep * 0.5;
      var rx = mainW * 0.5 + sep * 0.5;
      var tProg = ion.transferred ? 1 : (ionAnimating ? ionAnimProgress : 0);

      var catR = comp.cationBaseR + (comp.cationIonR - comp.cationBaseR) * tProg;
      var anR = comp.anionBaseR + (comp.anionIonR - comp.anionBaseR) * tProg;
      var scaleF = Math.min(w, h) / 480;
      catR *= scaleF;
      anR *= scaleF;

      if (comp.ratioAnion === 1) {
        drawSphere(c, lx, pairY, catR, comp.cationColor, tProg >= 0.85 ? comp.cationText : comp.cation, "#fff");
        drawSphere(c, rx, pairY, anR, comp.anionColor, tProg >= 0.85 ? comp.anionText : comp.anion, "#fff");
        if (tProg > 0 && tProg < 1) {
          for (var e = 0; e < comp.eTransfer; e++) {
            var p = Math.min(1, Math.max(0, tProg * 1.15 - e * 0.15));
            var ex = lx + (rx - lx) * p;
            var ey = pairY - Math.sin(p * Math.PI) * 48 * scaleF - e * 8;
            drawDot(c, ex, ey, 7 * scaleF, "#f59e0b", true);
          }
        } else if (tProg === 0) {
          drawArrow(c, lx + catR + 10, pairY - 12, rx - anR - 10, pairY - 12, "#d97706", 3, 10);
          c.fillStyle = "#b45309";
          c.font = "700 " + Math.round(13 * scaleF) + "px Arial, sans-serif";
          c.textAlign = "center";
          c.fillText("transfer " + comp.eTransfer + " e⁻", mainW * 0.5, pairY - 26 * scaleF);
        } else {
          c.fillStyle = "#166534";
          c.font = "800 " + Math.round(14 * scaleF) + "px Arial, sans-serif";
          c.textAlign = "center";
          c.fillText("Gaya Elektrostatik Kuat", mainW * 0.5, pairY + Math.max(catR, anR) + 18 * scaleF);
        }
      } else {
        /* MgCl2: Cl - Mg - Cl */
        var clL = mainW * 0.5 - sep * 0.92;
        var clR = mainW * 0.5 + sep * 0.92;
        drawSphere(c, clL, pairY, anR * 0.9, comp.anionColor, tProg >= 0.85 ? "Cl⁻" : "Cl", "#fff");
        drawSphere(c, mainW * 0.5, pairY, catR * 0.95, comp.cationColor, tProg >= 0.85 ? "Mg²⁺" : "Mg", "#fff");
        drawSphere(c, clR, pairY, anR * 0.9, comp.anionColor, tProg >= 0.85 ? "Cl⁻" : "Cl", "#fff");
        if (tProg > 0 && tProg < 1) {
          drawDot(c, mainW * 0.5 + (clL - mainW * 0.5) * tProg, pairY - Math.sin(tProg * Math.PI) * 42 * scaleF, 6.5 * scaleF, "#f59e0b", true);
          drawDot(c, mainW * 0.5 + (clR - mainW * 0.5) * tProg, pairY - Math.sin(tProg * Math.PI) * 42 * scaleF, 6.5 * scaleF, "#f59e0b", true);
        } else if (tProg === 0) {
          drawArrow(c, mainW * 0.5 - catR - 6, pairY - 12, clL + anR + 6, pairY - 12, "#d97706", 2.5, 9);
          drawArrow(c, mainW * 0.5 + catR + 6, pairY - 12, clR - anR - 6, pairY - 12, "#d97706", 2.5, 9);
        }
      }

      /* Lower area: Crystal Lattice + Hammer Test */
      var latY = h * 0.68;
      var cell = Math.min(w, h) * 0.115;
      var cols = 4;
      var rows = 2;
      var shiftX = (ion.hammer / 100) * cell * 1.15;
      var cracked = ion.hammer >= 75;
      var crackGap = cracked ? cell * 0.38 : 0;

      /* Lattice title */
      c.fillStyle = "#334155";
      c.font = "800 " + Math.round(13 * scaleF) + "px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText(cracked ? "KISI RETAK (Muatan sejenis sejajar → Tolak-menolak!)" : "Uji Tempa Kisi Kristal (" + comp.formula + ")", mainW * 0.5, latY - cell * 1.15);

      for (var r = 0; r < rows; r++) {
        for (var col = 0; col < cols; col++) {
          var isPos = (r + col) % 2 === 0;
          var xOff = (col - (cols - 1) / 2) * cell * 1.12;
          var yOff = (r - 0.5) * cell * 1.08;
          if (r === 0) xOff += shiftX;
          if (cracked) {
            yOff += r === 0 ? -crackGap * 0.45 : crackGap * 0.45;
            if (r === 0 && col >= 2) xOff += 12 * scaleF;
          }
          var sx = mainW * 0.5 + xOff + Math.sin(animTime * 6 + col + r) * (ion.hammer >= 50 ? 2 : 0.6);
          var sy = latY + yOff;
          var rad = (isPos ? 20 : 25) * scaleF;
          drawSphere(c, sx, sy, rad, isPos ? comp.cationColor : comp.anionColor, isPos ? comp.cationText : comp.anionText, "#fff", Math.round(11 * scaleF));
        }
      }

      /* Hammer icon indicator on left when hammer > 0 */
      if (ion.hammer > 0) {
        var hx = mainW * 0.5 - cell * 2.5 + shiftX * 0.6;
        var hy = latY - cell * 0.52;
        drawArrow(c, hx - 28 * scaleF, hy, hx + 8 * scaleF, hy, "#b91c1c", 4, 11);
      }

      /* Repulsion line when >= 50% */
      if (ion.hammer >= 50) {
        c.save();
        c.strokeStyle = "#dc2626";
        c.lineWidth = 3;
        c.setLineDash([7, 5]);
        c.beginPath();
        c.moveTo(mainW * 0.14, latY);
        c.lineTo(mainW * 0.86, latY);
        c.stroke();
        c.restore();
      }
    } else {
      /* Molten / Aqueous phase: Beaker with freely moving ions */
      var bx = mainW * 0.14;
      var by = h * 0.24;
      var bw = mainW * 0.72;
      var bh = h * 0.62;
      drawRoundRect(c, bx, by, bw, bh, 18);
      c.fillStyle = "rgba(186, 230, 253, 0.55)";
      c.fill();
      c.strokeStyle = "#0284c7";
      c.lineWidth = 3;
      c.stroke();

      /* Electrodes */
      c.fillStyle = "#334155";
      c.fillRect(bx + 18, by + 16, 16, bh - 34);
      c.fillRect(bx + bw - 34, by + 16, 16, bh - 34);
      c.fillStyle = "#ffffff";
      c.font = "800 14px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText("−", bx + 26, by + 32);
      c.fillText("+", bx + bw - 26, by + 32);

      for (var p = 0; p < ionParticles.length; p++) {
        var ip = ionParticles[p];
        var dir = ip.isCation ? -1 : 1;
        ip.u += dir * 0.0022;
        if (ip.u < 0.15) ip.u = 0.82;
        if (ip.u > 0.85) ip.u = 0.18;
        var px = bx + bw * ip.u;
        var py = by + bh * ip.v + Math.sin(animTime * 2.5 + ip.phase) * 8;
        drawSphere(c, px, py, ip.isCation ? 18 : 22, ip.isCation ? comp.cationColor : comp.anionColor, ip.isCation ? comp.cationText : comp.anionText, "#fff", 11);
      }
      c.fillStyle = "#0369a1";
      c.font = "800 14px Arial, sans-serif";
      c.textAlign = "center";
      c.fillText("Ion bebas bergerak menuju elektroda berlawanan muatan", mainW * 0.5, by + bh + 22);
    }

    /* Conductivity Bulb Panel on Right */
    drawConductivityTester(c, lampX, h * 0.52, Math.min(w - mainW, h * 0.5), ion.phase === "molten", ion.phase === "molten" ? "MENYALA" : "PADAM");
  }

  function drawConductivityTester(c, cx, cy, size, lit, statusLabel) {
    var r = Math.max(24, size * 0.24);
    c.save();
    c.fillStyle = "#334155";
    c.font = "800 " + Math.max(12, Math.round(r * 0.36)) + "px Arial, sans-serif";
    c.textAlign = "center";
    c.fillText("Uji Daya Hantar", cx, cy - r * 1.9);

    if (lit) {
      var glow = c.createRadialGradient(cx, cy - r * 0.3, r * 0.2, cx, cy - r * 0.3, r * 2.1);
      glow.addColorStop(0, "rgba(253, 224, 71, 0.92)");
      glow.addColorStop(0.5, "rgba(250, 204, 21, 0.32)");
      glow.addColorStop(1, "rgba(250, 204, 21, 0)");
      c.fillStyle = glow;
      c.beginPath();
      c.arc(cx, cy - r * 0.3, r * 2.1, 0, Math.PI * 2);
      c.fill();
    }

    /* Bulb glass */
    c.beginPath();
    c.arc(cx, cy - r * 0.3, r, 0, Math.PI * 2);
    c.fillStyle = lit ? "#fef08a" : "#e2e8f0";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = lit ? "#ca8a04" : "#64748b";
    c.stroke();

    /* Base */
    drawRoundRect(c, cx - r * 0.45, cy + r * 0.62, r * 0.9, r * 0.55, 6);
    c.fillStyle = "#475569";
    c.fill();

    /* Status Pill */
    drawRoundRect(c, cx - r * 1.45, cy + r * 1.48, r * 2.9, r * 0.72, 8);
    c.fillStyle = lit ? "#dcfce7" : "#fee2e2";
    c.fill();
    c.fillStyle = lit ? "#166534" : "#991b1b";
    c.font = "800 " + Math.max(12, Math.round(r * 0.38)) + "px Arial, sans-serif";
    c.fillText(statusLabel, cx, cy + r * 1.88);
    c.restore();
  }

  /* ---------- RENDER MODE 3: KOVALEN ---------- */
  function drawBondLines(c, x1, y1, x2, y2, order, color) {
    var dx = x2 - x1;
    var dy = y2 - y1;
    var len = Math.sqrt(dx * dx + dy * dy) || 1;
    var nx = -dy / len;
    var ny = dx / len;
    c.save();
    c.strokeStyle = color || "#334155";
    c.lineWidth = 5;
    c.lineCap = "round";
    if (order === 1) {
      c.beginPath(); c.moveTo(x1, y1); c.lineTo(x2, y2); c.stroke();
    } else if (order === 2) {
      for (var o = -1; o <= 1; o += 2) {
        c.beginPath(); c.moveTo(x1 + nx * o * 6, y1 + ny * o * 6); c.lineTo(x2 + nx * o * 6, y2 + ny * o * 6); c.stroke();
      }
    } else {
      for (var o3 = -1; o3 <= 1; o3++) {
        c.beginPath(); c.moveTo(x1 + nx * o3 * 8, y1 + ny * o3 * 8); c.lineTo(x2 + nx * o3 * 8, y2 + ny * o3 * 8); c.stroke();
      }
    }
    c.restore();
  }

  function drawElectronPair(c, x, y, angle, color) {
    var ox = Math.cos(angle) * 8;
    var oy = Math.sin(angle) * 8;
    drawDot(c, x - ox, y - oy, 5.5, color || "#eab308", false);
    drawDot(c, x + ox, y + oy, 5.5, color || "#eab308", false);
  }

  function drawCovalentMode(c, w, h) {
    var kv = st().kovalen;
    var m = COVALENT_MOLS[kv.molecule];
    var cx = w * 0.5;
    var cy = h * 0.52;
    var scale = Math.min(w, h) / 480;
    var dPx = Math.max(66, Math.min(260, kv.distance * 0.88)) * scale;

    c.fillStyle = "#f8fafc";
    c.fillRect(0, 0, w, h);

    var showCloud = kv.viewMode === "cloud";
    coordZones = { donor: null, acceptor: null };

    if (m.coord) {
      /* NH4+ or H3O+ interactive coordination builder */
      var centerX = w * 0.42;
      var centerY = h * 0.54;
      var donorR = 36 * scale;
      var hR = 22 * scale;
      var bLen = 88 * scale;

      /* Draw existing base molecule bonds */
      var baseAngles = m.id === "NH4" ? [Math.PI * 0.72, Math.PI * 1.15, Math.PI * 1.5] : [Math.PI * 0.78, Math.PI * 1.28];
      for (var i = 0; i < baseAngles.length; i++) {
        var hx = centerX + Math.cos(baseAngles[i]) * bLen;
        var hy = centerY + Math.sin(baseAngles[i]) * bLen;
        drawBondLines(c, centerX, centerY, hx, hy, 1, "#334155");
        drawSphere(c, hx, hy, hR, "#cbd5e1", "H", "#0f172a", Math.round(15 * scale));
      }

      /* Extra lone pair on O in H3O+ */
      if (m.id === "H3O") {
        drawElectronPair(c, centerX, centerY - donorR - 14 * scale, 0, "#0284c7");
      }

      /* Donor PEB zone on right of N / O */
      var pebX = centerX + donorR + 18 * scale;
      var pebY = centerY;
      coordZones.donor = { x: pebX, y: pebY, r: 34 * scale };

      c.save();
      c.beginPath();
      c.arc(pebX, pebY, 26 * scale, 0, Math.PI * 2);
      c.fillStyle = kv.donorSelected ? "rgba(245, 158, 11, 0.35)" : "rgba(250, 204, 21, 0.25)";
      c.fill();
      c.strokeStyle = kv.donorSelected ? "#b45309" : "#eab308";
      c.lineWidth = 3;
      c.setLineDash([5, 4]);
      c.stroke();
      c.restore();

      drawElectronPair(c, pebX, pebY, Math.PI * 0.5, "#ca8a04");

      /* Draw central donor atom */
      drawSphere(c, centerX, centerY, donorR, m.id === "NH4" ? "#2563eb" : "#e11d48", m.donor, "#fff", Math.round(24 * scale));

      /* Acceptor H+ */
      var accX = kv.coordLinked ? (centerX + bLen * 1.18) : (dragState.active && dragState.kind === "coord-hplus" ? dragState.x : w * 0.74);
      var accY = kv.coordLinked ? centerY : (dragState.active && dragState.kind === "coord-hplus" ? dragState.y : centerY);
      coordZones.acceptor = { x: accX, y: accY, r: 38 * scale };

      if (kv.coordLinked) {
        drawArrow(c, centerX + donorR + 4, centerY, accX - hR - 6, accY, "#15803d", 6 * scale, 16 * scale);
        c.fillStyle = "#15803d";
        c.font = "800 " + Math.round(14 * scale) + "px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("Ikatan Koordinasi (" + m.donor + " → H)", (centerX + accX) * 0.5, centerY - 26 * scale);

        /* Bracket [ ... ]+ */
        c.save();
        c.strokeStyle = "#0f172a";
        c.lineWidth = 3;
        var brL = centerX - bLen - 34 * scale;
        var brR = accX + hR + 24 * scale;
        var brT = centerY - bLen - 16 * scale;
        var brB = centerY + bLen * 0.92;
        c.beginPath(); c.moveTo(brL + 16, brT); c.lineTo(brL, brT); c.lineTo(brL, brB); c.lineTo(brL + 16, brB); c.stroke();
        c.beginPath(); c.moveTo(brR - 16, brT); c.lineTo(brR, brT); c.lineTo(brR, brB); c.lineTo(brR - 16, brB); c.stroke();
        c.fillStyle = "#b91c1c";
        c.font = "800 " + Math.round(28 * scale) + "px Arial, sans-serif";
        c.fillText("+", brR + 18 * scale, brT + 14 * scale);
        c.restore();
      } else {
        drawArrow(c, pebX + 30 * scale, pebY, accX - 38 * scale, accY, "#94a3b8", 2.5, 10);
        c.save();
        c.beginPath();
        c.arc(accX, accY, hR * 1.45, 0, Math.PI * 2);
        c.strokeStyle = "#d97706";
        c.lineWidth = 2.5;
        c.setLineDash([6, 4]);
        c.stroke();
        c.restore();
      }

      drawSphere(c, accX, accY, hR * 1.05, "#f59e0b", "H⁺", "#ffffff", Math.round(16 * scale));
      c.fillStyle = "#475569";
      c.font = "700 " + Math.round(13 * scale) + "px Arial, sans-serif";
      c.textAlign = "center";
      if (!kv.coordLinked) {
        c.fillText("Orbital kosong", accX, accY + hR * 2.05);
        c.fillText("PEB donor", pebX, pebY + 38 * scale);
      }
      return;
    }

    /* Cloud gradient helper based on deltaEN */
    var shift = Math.min(1, kv.deltaEN / 2.2);
    if (m.id === "CO2") {
      var ox1 = cx - dPx * 0.9;
      var ox2 = cx + dPx * 0.9;
      if (showCloud) {
        var cg = c.createRadialGradient(cx, cy, 10, cx, cy, dPx * 1.38);
        cg.addColorStop(0, "rgba(148, 163, 184, 0.25)");
        cg.addColorStop(0.7, "rgba(56, 189, 248, 0.22)");
        cg.addColorStop(1, "rgba(244, 63, 94, 0.08)");
        c.fillStyle = cg;
        c.beginPath(); c.ellipse(cx, cy, dPx * 1.45, 68 * scale, 0, 0, Math.PI * 2); c.fill();
      }
      drawBondLines(c, ox1, cy, cx, cy, 2, "#334155");
      drawBondLines(c, cx, cy, ox2, cy, 2, "#334155");
      drawSphere(c, ox1, cy, 30 * scale, "#e11d48", "O", "#fff", 20 * scale);
      drawSphere(c, cx, cy, 32 * scale, "#334155", "C", "#fff", 22 * scale);
      drawSphere(c, ox2, cy, 30 * scale, "#e11d48", "O", "#fff", 20 * scale);
      drawElectronPair(c, ox1 - 36 * scale, cy - 16 * scale, Math.PI * 0.5, "#0284c7");
      drawElectronPair(c, ox1 - 36 * scale, cy + 16 * scale, Math.PI * 0.5, "#0284c7");
      drawElectronPair(c, ox2 + 36 * scale, cy - 16 * scale, Math.PI * 0.5, "#0284c7");
      drawElectronPair(c, ox2 + 36 * scale, cy + 16 * scale, Math.PI * 0.5, "#0284c7");
      if (kv.deltaEN > 0.1) {
        drawArrow(c, cx - 22 * scale, cy - 58 * scale, ox1 + 10 * scale, cy - 58 * scale, "#dc2626", 3, 10);
        drawArrow(c, cx + 22 * scale, cy - 58 * scale, ox2 - 10 * scale, cy - 58 * scale, "#dc2626", 3, 10);
        c.fillStyle = "#0369a1";
        c.font = "800 " + Math.round(14 * scale) + "px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("Vektor dipol saling meniadakan → μ = 0 (Nonpolar)", cx, cy - 76 * scale);
      }
    } else if (m.id === "H2O") {
      var angle = (104.5 * Math.PI) / 180;
      var oY = cy - 16 * scale;
      var h1x = cx - Math.sin(angle / 2) * dPx * 1.15;
      var h1y = oY + Math.cos(angle / 2) * dPx * 1.15;
      var h2x = cx + Math.sin(angle / 2) * dPx * 1.15;
      var h2y = oY + Math.cos(angle / 2) * dPx * 1.15;
      if (showCloud) {
        var cgW = c.createRadialGradient(cx, oY - 6 * scale, 10, cx, cy + 10 * scale, dPx * 1.35);
        cgW.addColorStop(0, "rgba(225, 29, 72, " + (0.28 + shift * 0.25) + ")");
        cgW.addColorStop(0.65, "rgba(56, 189, 248, 0.22)");
        cgW.addColorStop(1, "rgba(56, 189, 248, 0.03)");
        c.fillStyle = cgW;
        c.beginPath(); c.ellipse(cx, cy + 10 * scale, dPx * 1.28, dPx * 0.92, 0, 0, Math.PI * 2); c.fill();
      }
      drawBondLines(c, cx, oY, h1x, h1y, 1, "#334155");
      drawBondLines(c, cx, oY, h2x, h2y, 1, "#334155");
      drawSphere(c, cx, oY, 34 * scale, "#e11d48", "O", "#fff", 22 * scale);
      drawSphere(c, h1x, h1y, 22 * scale, "#cbd5e1", "H", "#0f172a", 15 * scale);
      drawSphere(c, h2x, h2y, 22 * scale, "#cbd5e1", "H", "#0f172a", 15 * scale);
      drawElectronPair(c, cx - 18 * scale, oY - 46 * scale, 0.2, "#eab308");
      drawElectronPair(c, cx + 18 * scale, oY - 46 * scale, -0.2, "#eab308");
      if (kv.deltaEN >= 0.4) {
        c.fillStyle = "#be123c";
        c.font = "800 " + Math.round(18 * scale) + "px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("δ⁻", cx + 52 * scale, oY - 12 * scale);
        c.fillStyle = "#0369a1";
        c.fillText("δ⁺", h1x - 30 * scale, h1y + 18 * scale);
        c.fillText("δ⁺", h2x + 30 * scale, h2y + 18 * scale);
        drawArrow(c, cx, h1y + 28 * scale, cx, oY + 46 * scale, "#be123c", 3, 10);
      }
    } else if (m.id === "NH3") {
      var nY = cy - 18 * scale;
      var pts = [
        { x: cx - dPx * 0.95, y: nY + dPx * 0.62 },
        { x: cx,              y: nY + dPx * 0.85 },
        { x: cx + dPx * 0.95, y: nY + dPx * 0.62 }
      ];
      if (showCloud) {
        var cgN = c.createRadialGradient(cx, nY, 10, cx, cy + 16 * scale, dPx * 1.4);
        cgN.addColorStop(0, "rgba(37, 99, 235, " + (0.28 + shift * 0.22) + ")");
        cgN.addColorStop(1, "rgba(56, 189, 248, 0.04)");
        c.fillStyle = cgN;
        c.beginPath(); c.ellipse(cx, cy + 12 * scale, dPx * 1.35, dPx * 0.95, 0, 0, Math.PI * 2); c.fill();
      }
      pts.forEach(function (pt) {
        drawBondLines(c, cx, nY, pt.x, pt.y, 1, "#334155");
        drawSphere(c, pt.x, pt.y, 21 * scale, "#cbd5e1", "H", "#0f172a", 14 * scale);
      });
      drawSphere(c, cx, nY, 34 * scale, "#2563eb", "N", "#fff", 22 * scale);
      drawElectronPair(c, cx, nY - 46 * scale, 0, "#eab308");
      if (kv.deltaEN >= 0.4) {
        c.fillStyle = "#be123c";
        c.font = "800 " + Math.round(18 * scale) + "px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("δ⁻", cx + 52 * scale, nY - 12 * scale);
        c.fillStyle = "#0369a1";
        c.fillText("δ⁺", cx, pts[1].y + 38 * scale);
      }
    } else {
      /* Diatomic: H2, Cl2, O2, N2, HCl */
      var x1 = cx - dPx * 0.65;
      var x2 = cx + dPx * 0.65;
      var leftSym = m.id === "HCl" ? "H" : (m.id === "H2" ? "H" : (m.id === "Cl2" ? "Cl" : (m.id === "O2" ? "O" : "N")));
      var rightSym = m.id === "HCl" ? "Cl" : leftSym;
      var leftCol = leftSym === "H" ? "#94a3b8" : (leftSym === "Cl" ? "#16a34a" : (leftSym === "O" ? "#e11d48" : "#2563eb"));
      var rightCol = rightSym === "H" ? "#94a3b8" : (rightSym === "Cl" ? "#16a34a" : (rightSym === "O" ? "#e11d48" : "#2563eb"));
      var leftR = (leftSym === "H" ? 24 : 33) * scale;
      var rightR = (rightSym === "H" ? 24 : 33) * scale;

      if (showCloud) {
        var cloudCx = cx + shift * (dPx * 0.28);
        var cgD = c.createRadialGradient(cloudCx, cy, 8, cx, cy, dPx * 1.15);
        cgD.addColorStop(0, shift > 0.2 ? "rgba(225, 29, 72, " + (0.2 + shift * 0.35) + ")" : "rgba(56, 189, 248, 0.38)");
        cgD.addColorStop(0.65, "rgba(56, 189, 248, 0.16)");
        cgD.addColorStop(1, "rgba(56, 189, 248, 0.02)");
        c.fillStyle = cgD;
        c.beginPath(); c.ellipse(cx + shift * 14, cy, dPx * 1.18 + rightR * 0.6, 66 * scale + shift * 14, 0, 0, Math.PI * 2); c.fill();
      }
      drawBondLines(c, x1, cy, x2, cy, m.order, "#334155");
      drawSphere(c, x1, cy, leftR, leftCol, leftSym, leftSym === "H" ? "#0f172a" : "#fff", 20 * scale);
      drawSphere(c, x2, cy, rightR, rightCol, rightSym, rightSym === "H" ? "#0f172a" : "#fff", 20 * scale);
      if (kv.deltaEN >= 0.4) {
        drawArrow(c, x1, cy - 58 * scale, x2, cy - 58 * scale, "#be123c", 3, 11);
        c.fillStyle = "#0369a1";
        c.font = "800 " + Math.round(18 * scale) + "px Arial, sans-serif";
        c.textAlign = "center";
        c.fillText("δ⁺", x1, cy + leftR + 26 * scale);
        c.fillStyle = "#be123c";
        c.fillText("δ⁻", x2, cy + rightR + 26 * scale);
      }
    }

    /* Equilibrium distance ruler at bottom of canvas */
    var ry = h - 56;
    var barX = w * 0.18;
    var barW = w * 0.64;
    c.save();
    c.fillStyle = "#e2e8f0";
    drawRoundRect(c, barX, ry, barW, 12, 6);
    c.fill();
    var eqFrac = (m.eqDist - 50) / 250;
    var curFrac = (kv.distance - 50) / 250;
    c.fillStyle = "#15803d";
    c.fillRect(barX + eqFrac * barW - 3, ry - 5, 6, 22);
    c.fillStyle = "#0369a1";
    c.beginPath(); c.arc(barX + curFrac * barW, ry + 6, 9, 0, Math.PI * 2); c.fill();
    c.fillStyle = "#334155";
    c.font = "700 12px Arial, sans-serif";
    c.textAlign = "center";
    c.fillText("Jarak Setimbang ≈ " + m.eqDist + " pm | Saat ini: " + kv.distance + " pm", w * 0.5, ry - 12);
    c.restore();
  }

  /* ---------- RENDER MODE 4: IKATAN LOGAM ---------- */
  function drawMetalMode(c, w, h) {
    var lg = st().logam;
    var mt = METALS[lg.metal];
    var isMolten = lg.temp >= mt.mp;

    c.fillStyle = "#f8fafc";
    c.fillRect(0, 0, w, h);

    var mainW = w * 0.74;
    var bx = mainW * 0.1;
    var by = h * 0.22;
    var bw = mainW * 0.8;
    var bh = h * 0.58;

    /* Metal block sea of electrons backdrop */
    drawRoundRect(c, bx, by, bw, bh, 18);
    c.fillStyle = isMolten ? "rgba(251, 146, 60, 0.22)" : "rgba(186, 230, 253, 0.52)";
    c.fill();
    c.lineWidth = 3;
    c.strokeStyle = isMolten ? "#ea580c" : "#0284c7";
    c.stroke();

    /* Battery terminals (− on left, + on right) */
    drawRoundRect(c, bx - 22, by + bh * 0.35, 22, bh * 0.3, 6);
    c.fillStyle = lg.voltage > 0 ? "#0369a1" : "#64748b";
    c.fill();
    drawRoundRect(c, bx + bw, by + bh * 0.35, 22, bh * 0.3, 6);
    c.fillStyle = lg.voltage > 0 ? "#dc2626" : "#64748b";
    c.fill();
    c.fillStyle = "#ffffff";
    c.font = "800 18px Arial, sans-serif";
    c.textAlign = "center";
    c.textBaseline = "middle";
    c.fillText("−", bx - 11, by + bh * 0.5);
    c.fillText("+", bx + bw + 11, by + bh * 0.5);

    /* Free electron sea animation */
    var driftSpeed = (lg.voltage / 12) * 0.0085 * mt.condFactor;
    for (var i = 0; i < metalElectrons.length; i++) {
      var el = metalElectrons[i];
      el.u += driftSpeed + el.vx * 0.012;
      el.v += Math.sin(animTime * 3 + el.phase) * 0.0018 + (isMolten ? el.vy * 0.012 : 0);
      if (el.u > 1) el.u -= 1;
      if (el.u < 0) el.u += 1;
      if (el.v > 0.96) el.v = 0.05;
      if (el.v < 0.04) el.v = 0.95;
      var ex = bx + 14 + el.u * (bw - 28);
      var ey = by + 14 + el.v * (bh - 28);
      drawDot(c, ex, ey, Math.max(4.5, Math.min(7, w * 0.007)), "#0284c7", lg.voltage >= 8);
    }

    /* Cation Lattice */
    var rows = 3;
    var cols = 5;
    var jitter = (lg.temp / 700) * (isMolten ? 18 : 6.5);
    var shearMax = Math.min(w, h) * 0.14;
    var rIon = Math.max(16, Math.min(28, bw * 0.052));
    for (var r = 0; r < rows; r++) {
      for (var col = 0; col < cols; col++) {
        var fracR = rows > 1 ? (rows - 1 - r) / (rows - 1) : 0;
        var shear = isMolten ? Math.sin(animTime * 1.4 + col + r * 2) * 16 : fracR * (lg.hammer / 100) * shearMax;
        var px = bx + bw * (0.15 + col * 0.175) + shear + Math.sin(animTime * 14 + r * 3 + col) * jitter;
        var py = by + bh * (0.24 + r * 0.26) + Math.cos(animTime * 12 + col * 2 + r) * jitter;
        px = Math.max(bx + rIon + 6, Math.min(bx + bw - rIon - 6, px));
        drawSphere(c, px, py, rIon, mt.color, mt.ionText, "#ffffff", Math.max(11, Math.round(rIon * 0.56)));
      }
    }

    /* Hammer force arrow */
    if (lg.hammer > 0 && !isMolten) {
      drawArrow(c, bx - 6, by + bh * 0.24, bx + 48, by + bh * 0.24, "#0f766e", 5, 13);
    }

    c.fillStyle = "#334155";
    c.font = "700 13px Arial, sans-serif";
    c.textAlign = "center";
    c.fillText(
      isMolten ? "Kisi meleleh (T ≥ " + mt.mp + " °C) — Kation bergerak acak" : "Lautan elektron mengikat kation " + mt.ionText + " dengan lentur (tidak pecah saat ditempa)",
      mainW * 0.5,
      by + bh + 22
    );

    /* Right side lamp */
    drawConductivityTester(c, mainW + (w - mainW) * 0.5, h * 0.52, Math.min(w - mainW, h * 0.5), lg.voltage > 0, lg.voltage > 0 ? (lg.voltage + " V") : "PADAM");
  }

  /* ---------- MAIN DRAW LOOP ---------- */
  function renderFrame() {
    if (!canvas || !ctx) return;
    var mode = st().mode;
    if (mode === "lewis") drawLewisMode(ctx, viewW, viewH);
    else if (mode === "ion") drawIonMode(ctx, viewW, viewH);
    else if (mode === "kovalen") drawCovalentMode(ctx, viewW, viewH);
    else if (mode === "logam") drawMetalMode(ctx, viewW, viewH);
  }

  function tick(ts) {
    if (!lastTs) lastTs = ts;
    var dt = Math.min(0.05, (ts - lastTs) / 1000);
    lastTs = ts;
    animTime += dt;

    if (ionAnimating) {
      ionAnimProgress += dt * 1.1;
      if (ionAnimProgress >= 1) {
        ionAnimProgress = 1;
        ionAnimating = false;
        st().ion.transferred = true;
        updateUIStatus();
      }
    }

    var simScreen = document.querySelector('[data-screen="simulasi"]');
    if (simScreen && !simScreen.hidden) {
      renderFrame();
    }
    rafId = global.requestAnimationFrame(tick);
  }

  function resize() {
    if (!canvas) return;
    var info = global.LabApp.resizeHiDpiCanvas(canvas, function (c, w, h) {
      ctx = c;
      viewW = w;
      viewH = h;
      renderFrame();
    });
    if (info) {
      ctx = info.ctx;
      viewW = info.width;
      viewH = info.height;
    }
  }

  /* ---------- INTERAKSI DRAG & TAP UNIVERSAL DI CANVAS ---------- */
  function getCanvasCoords(clientX, clientY) {
    var rect = canvas.getBoundingClientRect();
    return {
      x: clientX - rect.left,
      y: clientY - rect.top
    };
  }

  function findHitSlot(x, y) {
    for (var i = 0; i < lewisSlots.length; i++) {
      var s = lewisSlots[i];
      var dx = x - s.x;
      var dy = y - s.y;
      if (dx * dx + dy * dy <= s.r * s.r) return s.idx;
    }
    return -1;
  }

  function inCircle(x, y, z) {
    if (!z) return false;
    var dx = x - z.x;
    var dy = y - z.y;
    return dx * dx + dy * dy <= z.r * z.r;
  }

  function onPointerDown(clientX, clientY) {
    var p = getCanvasCoords(clientX, clientY);
    var mode = st().mode;

    if (mode === "lewis") {
      var idx = findHitSlot(p.x, p.y);
      if (idx === -1) return;
      dragState.startX = p.x;
      dragState.startY = p.y;
      dragState.x = p.x;
      dragState.y = p.y;
      dragState.moved = false;
      if (st().lewis.sides[idx] > 0) {
        dragState.active = true;
        dragState.kind = "lewis-dot";
        dragState.fromSide = idx;
      } else {
        dragState.active = false;
        dragState.fromSide = idx;
        dragState.kind = "lewis-tap";
      }
    } else if (mode === "kovalen" && COVALENT_MOLS[st().kovalen.molecule].coord && !st().kovalen.coordLinked) {
      if (inCircle(p.x, p.y, coordZones.acceptor)) {
        dragState.active = true;
        dragState.kind = "coord-hplus";
        dragState.x = p.x;
        dragState.y = p.y;
        dragState.startX = p.x;
        dragState.startY = p.y;
        dragState.moved = false;
      } else if (inCircle(p.x, p.y, coordZones.donor)) {
        st().kovalen.donorSelected = true;
        if (global.LabAudio) global.LabAudio.play("pop");
        showToast("PEB dipilih! Ketuk ion H⁺ untuk membentuk koordinasi.");
      }
    }
  }

  function onPointerMove(clientX, clientY) {
    if (!dragState.active) return;
    var p = getCanvasCoords(clientX, clientY);
    dragState.x = p.x;
    dragState.y = p.y;
    if (Math.abs(p.x - dragState.startX) + Math.abs(p.y - dragState.startY) > 10) {
      dragState.moved = true;
    }
  }

  function onPointerUp(clientX, clientY) {
    var p = getCanvasCoords(clientX, clientY);
    var mode = st().mode;

    if (mode === "lewis") {
      var targetIdx = findHitSlot(p.x, p.y);
      var ls = st().lewis;
      if (dragState.active && dragState.kind === "lewis-dot") {
        if (dragState.moved && targetIdx !== -1 && targetIdx !== dragState.fromSide && ls.sides[targetIdx] < 2) {
          ls.sides[dragState.fromSide] -= 1;
          ls.sides[targetIdx] += 1;
          ls.selectedSide = -1;
          if (global.LabAudio) global.LabAudio.play("pop");
          updateUIStatus();
        } else if (!dragState.moved && targetIdx !== -1) {
          /* Tap-select / Tap-move fallback */
          if (ls.selectedSide === -1) {
            ls.selectedSide = targetIdx;
            if (global.LabAudio) global.LabAudio.play("click");
          } else if (ls.selectedSide === targetIdx) {
            ls.selectedSide = -1;
          } else if (ls.sides[targetIdx] < 2 && ls.sides[ls.selectedSide] > 0) {
            ls.sides[ls.selectedSide] -= 1;
            ls.sides[targetIdx] += 1;
            ls.selectedSide = -1;
            if (global.LabAudio) global.LabAudio.play("pop");
            updateUIStatus();
          } else {
            ls.selectedSide = targetIdx;
          }
        }
      } else if (dragState.kind === "lewis-tap" && targetIdx !== -1) {
        if (ls.selectedSide !== -1 && ls.sides[targetIdx] < 2 && ls.sides[ls.selectedSide] > 0) {
          ls.sides[ls.selectedSide] -= 1;
          ls.sides[targetIdx] += 1;
          ls.selectedSide = -1;
          if (global.LabAudio) global.LabAudio.play("pop");
          updateUIStatus();
        }
      }
    } else if (mode === "kovalen" && COVALENT_MOLS[st().kovalen.molecule].coord && !st().kovalen.coordLinked) {
      if (dragState.active && dragState.kind === "coord-hplus") {
        if (dragState.moved && inCircle(p.x, p.y, coordZones.donor)) {
          completeCoordination();
        } else if (!dragState.moved && st().kovalen.donorSelected && inCircle(p.x, p.y, coordZones.acceptor)) {
          completeCoordination();
        }
      }
    }

    dragState.active = false;
    dragState.kind = null;
    dragState.fromSide = -1;
    dragState.moved = false;
  }

  function completeCoordination() {
    st().kovalen.coordLinked = true;
    st().kovalen.donorSelected = false;
    if (global.LabAudio) global.LabAudio.play("transfer");
    showToast("Ikatan kovalen koordinasi terbentuk!");
    updateUIStatus();
  }

  function attachCanvasInput() {
    if (!canvas) return;
    canvas.style.touchAction = "none";
    if (global.PointerEvent) {
      canvas.addEventListener("pointerdown", function (e) {
        if (canvas.setPointerCapture) {
          try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
        }
        onPointerDown(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointermove", function (e) {
        onPointerMove(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointerup", function (e) {
        onPointerUp(e.clientX, e.clientY);
      });
      canvas.addEventListener("pointercancel", function () {
        dragState.active = false;
        dragState.kind = null;
      });
    } else {
      canvas.addEventListener("touchstart", function (e) {
        if (!e.touches || !e.touches[0]) return;
        onPointerDown(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      canvas.addEventListener("touchmove", function (e) {
        if (!dragState.active || !e.touches || !e.touches[0]) return;
        if (e.cancelable) e.preventDefault();
        onPointerMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: false });
      canvas.addEventListener("touchend", function (e) {
        var t = (e.changedTouches && e.changedTouches[0]) || { clientX: dragState.x, clientY: dragState.y };
        onPointerUp(t.clientX, t.clientY);
      });
      canvas.addEventListener("mousedown", function (e) {
        onPointerDown(e.clientX, e.clientY);
      });
      canvas.addEventListener("mousemove", function (e) {
        onPointerMove(e.clientX, e.clientY);
      });
      canvas.addEventListener("mouseup", function (e) {
        onPointerUp(e.clientX, e.clientY);
      });
    }
  }

  /* ---------- AKSI UTAMA (RUN / RECORD / RESET) ---------- */
  function runAction() {
    var mode = st().mode;
    if (mode === "lewis") {
      lewisPulse = 1;
      var inf = getLewisInfo();
      if (inf.statusTone === "good") {
        if (global.LabAudio) global.LabAudio.play("correct");
        showToast("Mantap! Konfigurasi sudah " + inf.statusText + ".");
      } else {
        /* Suggest stable electron shift */
        var target = inf.atom.symbol === "H" ? 1 : (inf.atom.symbol === "Na" ? -1 : (inf.atom.symbol === "Mg" ? -2 : (inf.atom.symbol === "C" ? 4 : (8 - inf.atom.z % 8 === 8 ? 0 : (inf.atom.z === 6 ? 4 : (inf.atom.z === 7 ? 3 : (inf.atom.z === 8 ? 2 : 1)))))));
        st().lewis.deltaE = target;
        syncLewisSidesToEV(getLewisInfo().ev);
        renderControls();
        updateUIStatus();
        if (global.LabAudio) global.LabAudio.play("transfer");
        showToast("Menuju kestabilan: " + getLewisInfo().ionLabel);
      }
    } else if (mode === "ion") {
      st().ion.distance = 100;
      st().ion.transferred = false;
      ionAnimProgress = 0;
      ionAnimating = true;
      renderControls();
      updateUIStatus();
      if (global.LabAudio) global.LabAudio.play("transfer");
      showToast("Animasi serah terima elektron dimulai!");
    } else if (mode === "kovalen") {
      var m = COVALENT_MOLS[st().kovalen.molecule];
      if (m.coord) {
        completeCoordination();
      } else {
        st().kovalen.viewMode = st().kovalen.viewMode === "lewis" ? "cloud" : "lewis";
        renderControls();
        updateUIStatus();
        if (global.LabAudio) global.LabAudio.play("pop");
        showToast(st().kovalen.viewMode === "cloud" ? "Menampilkan awan elektron & dipol" : "Menampilkan struktur Lewis");
      }
    } else if (mode === "logam") {
      if (st().logam.voltage === 0) st().logam.voltage = 8;
      else st().logam.voltage = Math.min(12, st().logam.voltage + 2);
      renderControls();
      updateUIStatus();
      if (global.LabAudio) global.LabAudio.play("transfer");
      showToast("Uji arus aktif: " + st().logam.voltage + " V");
    }
  }

  function getSnapshot() {
    var mode = st().mode;
    if (mode === "lewis") {
      var inf = getLewisInfo();
      return {
        mode: "Lewis",
        substance: inf.ionLabel,
        bondType: inf.statusText,
        params: "Konfig " + (inf.shells.length ? inf.shells.join(",") : "0") + "; EV=" + inf.ev,
        findings: inf.paired + " PEB, " + inf.single + " e⁻ tunggal (" + (inf.deltaE >= 0 ? "+" : "") + inf.deltaE + " e⁻)"
      };
    } else if (mode === "ion") {
      var ion = st().ion;
      var comp = ION_COMPOUNDS[ion.compound];
      var cracked = ion.phase === "solid" && ion.hammer >= 75;
      return {
        mode: "Ion",
        substance: comp.formula + (ion.phase === "solid" ? " (s)" : " (l/aq)"),
        bondType: "Ikatan Ion",
        params: "ΔEN=" + formatComma(comp.deltaEN, 1) + "; Tempa=" + ion.hammer + "%",
        findings: ion.phase === "molten"
          ? "Lampu menyala (ion bebas bergerak)"
          : (cracked ? "Kristal retak/rapuh; padat isolator" : "Padat isolator; TL ~" + comp.mp + " °C")
      };
    } else if (mode === "kovalen") {
      var kv = st().kovalen;
      var m = COVALENT_MOLS[kv.molecule];
      var jLabel = m.coord
        ? "Kovalen Koordinasi"
        : (m.symCancel ? "Kovalen Nonpolar (Simetris)" : (kv.deltaEN >= 0.5 ? "Kovalen Polar" : "Kovalen Nonpolar"));
      return {
        mode: "Kovalen",
        substance: m.formula,
        bondType: jLabel,
        params: "ΔEN=" + formatComma(kv.deltaEN, 1) + "; d=" + kv.distance + " pm",
        findings: m.coord
          ? (kv.coordLinked ? "Donor " + m.donor + " → H⁺ terbentuk (" + m.shape + ")" : "Belum dihubungkan ke H⁺")
          : m.pei + " PEI + " + m.peb + " PEB; " + m.shape + (m.symCancel ? "; μ=0" : (kv.deltaEN >= 0.5 ? "; μ≠0" : "; μ≈0"))
      };
    } else {
      var lg = st().logam;
      var mt = METALS[lg.metal];
      var isMolten = lg.temp >= mt.mp;
      return {
        mode: "Logam",
        substance: mt.symbol,
        bondType: "Ikatan Logam",
        params: lg.voltage + " V; Tempa=" + lg.hammer + "%; T=" + lg.temp + " °C",
        findings: isMolten
          ? "Meleleh (TL " + mt.mp + " °C); kisi runtuh"
          : mt.ePerAtom + " e⁻/atom; konduktor; lentur tidak pecah"
      };
    }
  }

  function resetCurrentMode() {
    var mode = st().mode;
    if (mode === "lewis") {
      st().lewis = { atom: "O", deltaE: 0, sides: ATOMS.O.defaultSides.slice(), selectedSide: -1 };
    } else if (mode === "ion") {
      st().ion = { compound: "NaCl", phase: "solid", distance: 25, hammer: 0, transferred: false, testedConductivity: false };
      ionAnimProgress = 0;
      ionAnimating = false;
      initIonParticles();
    } else if (mode === "kovalen") {
      st().kovalen = { category: "polar", molecule: "H2O", distance: 100, deltaEN: 1.4, viewMode: "lewis", coordLinked: false, donorSelected: false };
    } else if (mode === "logam") {
      st().logam = { metal: "Mg", voltage: 4, hammer: 0, temp: 25, flowing: true };
      initMetalElectrons();
    }
    renderControls();
    updateUIStatus();
    showToast("Parameter mode " + mode + " dikembalikan ke awal.");
  }

  function setMode(mode) {
    if (["lewis", "ion", "kovalen", "logam"].indexOf(mode) === -1) return;
    st().mode = mode;
    renderControls();
    updateUIStatus();
    resize();
  }

  function init() {
    canvas = document.getElementById("sim-canvas");
    if (!canvas) return;
    ctx = canvas.getContext("2d");

    initMetalElectrons();
    initIonParticles();
    attachCanvasInput();

    var modeBtns = document.querySelectorAll("[data-sim-mode]");
    for (var i = 0; i < modeBtns.length; i++) {
      modeBtns[i].addEventListener("click", function (e) {
        var target = e.currentTarget.getAttribute("data-sim-mode");
        if (global.LabAudio) global.LabAudio.play("click");
        setMode(target);
      });
    }

    var runBtn = document.getElementById("btn-sim-run");
    var recBtn = document.getElementById("btn-sim-record");
    var rstBtn = document.getElementById("btn-sim-reset");

    if (runBtn) {
      runBtn.addEventListener("click", runAction);
    }
    if (recBtn) {
      recBtn.addEventListener("click", function () {
        var snap = getSnapshot();
        var num = global.LabApp.recordObservation(snap);
        if (global.LabAudio) global.LabAudio.play("record");
        showToast("Tercatat di baris #" + num + " LKPD!");
      });
    }
    if (rstBtn) {
      rstBtn.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        global.LabApp.showConfirm(
          "Reset parameter pada mode simulasi yang sedang aktif?",
          function () { resetCurrentMode(); }
        );
      });
    }

    renderControls();
    updateUIStatus();
    resize();
    if (!rafId) {
      rafId = global.requestAnimationFrame(tick);
    }
  }

  global.LabSim = {
    init: init,
    setMode: setMode,
    reset: resetCurrentMode,
    resetAll: resetCurrentMode,
    resize: resize,
    getSnapshot: getSnapshot
  };
})(window);
