/* ==========================================================================
   LabApp - Scaler 16:9 IFP 75", State Global, Router, Paginasi & Modal Inline
   ========================================================================== */
(function (global) {
  "use strict";

  var STORAGE_KEY = "lab_maya_ikatan_kimia_v1";

  var STEPS = [
    { id: "cover", label: "Laman Muka" },
    { id: "panduan", label: "Panduan & Teori" },
    { id: "simulasi", label: "Simulasi" },
    { id: "lkpd", label: "LKPD & Evaluasi" },
    { id: "kreator", label: "Kreator" }
  ];

  var DEFAULT_REFLECTIONS = [
    {
      id: "ref1",
      question: "Bandingkan perubahan konfigurasi dan kestabilan atom Na (melepas e⁻) dan Cl (menerima e⁻) berdasarkan kaidah oktet.",
      answer: ""
    },
    {
      id: "ref2",
      question: "Mengapa molekul CO₂ bersifat nonpolar meskipun ikatan C=O memiliki selisih keelektronegatifan, sedangkan H₂O bersifat polar?",
      answer: ""
    },
    {
      id: "ref3",
      question: "Jelaskan mengapa logam Mg dapat ditempa tanpa pecah dan menghantarkan listrik saat padat, sedangkan padatan MgO/NaCl rapuh dan isolator.",
      answer: ""
    }
  ];

  var QUIZ_QUESTIONS = [
    {
      id: "q1",
      topic: "Kaidah Oktet/Duplet & Lewis",
      prompt: "Atom X memiliki 6 elektron valensi (konfigurasi 2, 6) dan atom Y memiliki 1 elektron valensi (konfigurasi 1). Saat mencapai kestabilan melalui struktur Lewis, pernyataan yang tepat adalah...",
      options: [
        "X melepas 2 elektron membentuk oktet, Y melepas 1 elektron membentuk duplet",
        "X cenderung menarik/berbagi 2 elektron (oktet) dan Y berbagi 1 elektron (duplet) membentuk Y₂X",
        "X sudah stabil duplet sehingga tidak dapat membentuk ikatan kimia",
        "Y harus menerima 7 elektron agar memenuhi kaidah oktet seperti gas mulia"
      ],
      correctIndex: 1,
      explanation: "Atom X (golongan VIA, 6 EV) membutuhkan 2 elektron untuk oktet (8), sedangkan Y (H, 1 EV) membutuhkan 1 elektron untuk duplet (2), sehingga 2 atom Y berikatan dengan 1 atom X."
    },
    {
      id: "q2",
      topic: "Ikatan Ion & Sifat Kristal",
      prompt: "Ketika kristal garam dapur (NaCl) dipukul keras dengan palu, padatan tersebut mudah retak dan pecah karena...",
      options: [
        "Ikatan ion lebih lemah daripada gaya tarik antarmolekul nonpolar",
        "Elektron bebas di dalam kristal langsung keluar saat terkena pukulan",
        "Pergeseran lapisan kisi membuat ion bermuatan sejenis (+/+ dan −/−) berhadapan sehingga tolak-menolak",
        "Ion Na⁺ berubah menjadi atom Na netral yang rapuh"
      ],
      correctIndex: 2,
      explanation: "Pada kisi ionik, ion positif dan negatif tersusun berselang-seling. Saat lapisan bergeser karena gaya tempa, ion bermuatan sama sejajar dan saling menolak kuat hingga kristal retak."
    },
    {
      id: "q3",
      topic: "Kepolaran Molekul (CO₂ vs H₂O)",
      prompt: "Kedua molekul CO₂ (ΔEN ikatan C=O = 1,0) dan H₂O (ΔEN ikatan O–H = 1,4) memiliki ikatan polar. Mengapa CO₂ bersifat nonpolar sedangkan H₂O polar?",
      options: [
        "CO₂ mengandung ikatan logam sedangkan H₂O mengandung ikatan ion",
        "CO₂ berbentuk linear simetris sehingga momen dipol saling meniadakan (μ = 0), sedangkan H₂O bengkok (μ ≠ 0)",
        "Atom oksigen tidak memiliki pasangan elektron bebas pada molekul H₂O",
        "CO₂ memiliki lebih sedikit atom sehingga selalu bersifat nonpolar"
      ],
      correctIndex: 1,
      explanation: "Kepolaran molekul ditentukan oleh ΔEN ikatan sekaligus simetri geometri. Vektor dipol C=O pada CO₂ linear saling menghapuskan (μ = 0), sedangkan bentuk bengkok H₂O (~104,5°) menghasilkan dipol bersih μ ≠ 0."
    },
    {
      id: "q4",
      topic: "Ikatan Kovalen Koordinasi",
      prompt: "Pada pembentukan ion amonium (NH₄⁺) dari NH₃ dan ion H⁺, pasangan elektron yang membentuk ikatan kovalen koordinasi (N → H) berasal dari...",
      options: [
        "Sumbangan masing-masing 1 elektron dari atom N dan ion H⁺",
        "Pasangan elektron bebas (PEB) pada atom N di molekul NH₃ menuju orbital kosong ion H⁺",
        "Pasangan elektron ikatan (PEI) yang diputus dari molekul H₂O",
        "Ion H⁺ yang menyumbangkan 2 elektron valensinya kepada atom N"
      ],
      correctIndex: 1,
      explanation: "Ion H⁺ tidak memiliki elektron (orbital kosong). Satu pasangan elektron bebas (PEB) milik atom N pada NH₃ digunakan bersama sepenuhnya untuk berikatan dengan H⁺."
    },
    {
      id: "q5",
      topic: "Ikatan Logam vs Ionik",
      prompt: "Logam magnesium (Mg) dapat ditempa menjadi lembaran dan menghantarkan arus listrik pada wujud padat, sedangkan kristal MgO rapuh dan tidak menghantarkan listrik saat padat. Penyebab utamanya adalah...",
      options: [
        "Pada logam Mg terdapat lautan elektron terdelokalisasi yang lentur menyesuaikan pergeseran kation dan bebas mengalir",
        "Atom Mg tidak bermuatan sedangkan ion pada MgO hanya bergerak di udara",
        "Padatan MgO tersusun dari ikatan kovalen nonpolar yang lemah",
        "Titik leleh logam Mg jauh lebih tinggi dibandingkan semua senyawa ionik"
      ],
      correctIndex: 0,
      explanation: "Lautan elektron bebas di antara kisi kation logam menjaga gaya ikat tetap utuh saat lapisan bergeser (lentur) sekaligus menjadi pembawa muatan listrik pada wujud padat."
    }
  ];

  var OBSERVATION_HEADERS = [
    "No",
    "Mode",
    "Zat / Spesi",
    "Jenis Ikatan / Status",
    "Parameter Utama",
    "Sifat & Temuan"
  ];

  var state = {
    currentStepIndex: 0,
    subPageIndex: { panduan: 0, lkpd: 0 },
    obsPageIndex: 0,
    studentName: "",
    groupName: "",
    simulation: {
      mode: "lewis",
      lewis: {
        atom: "O",
        deltaE: 0,
        sides: [2, 1, 2, 1],
        selectedSide: -1
      },
      ion: {
        compound: "NaCl",
        phase: "solid",
        distance: 25,
        hammer: 0,
        transferred: false,
        testedConductivity: false
      },
      kovalen: {
        category: "polar",
        molecule: "H2O",
        distance: 100,
        deltaEN: 1.4,
        viewMode: "lewis",
        coordLinked: false,
        donorSelected: false
      },
      logam: {
        metal: "Mg",
        voltage: 4,
        hammer: 0,
        temp: 25,
        flowing: true
      }
    },
    observationHeaders: OBSERVATION_HEADERS.slice(),
    observations: [],
    reflections: DEFAULT_REFLECTIONS.map(function (r) {
      return { id: r.id, question: r.question, answer: r.answer };
    }),
    quizQuestions: QUIZ_QUESTIONS,
    quizAnswers: {},
    audioMuted: false
  };

  var modalConfirmCallback = null;

  function escapeHtml(text) {
    var safe = text === null || text === undefined ? "" : String(text);
    return safe
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;")
      .replace(/'/g, "&#39;");
  }

  function safeSave(key, data) {
    try {
      global.localStorage.setItem(key, JSON.stringify(data));
    } catch (err) {}
  }

  function safeLoad(key, fallback) {
    try {
      var raw = global.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : fallback;
    } catch (err) {
      return fallback;
    }
  }

  function persistUserData() {
    safeSave(STORAGE_KEY, {
      studentName: state.studentName,
      groupName: state.groupName,
      observations: state.observations,
      reflections: state.reflections,
      quizAnswers: state.quizAnswers,
      audioMuted: state.audioMuted
    });
  }

  function hydrateUserData() {
    var saved = safeLoad(STORAGE_KEY, null);
    if (!saved || typeof saved !== "object") return;
    if (typeof saved.studentName === "string") state.studentName = saved.studentName;
    if (typeof saved.groupName === "string") state.groupName = saved.groupName;
    if (Object.prototype.toString.call(saved.observations) === "[object Array]") {
      state.observations = saved.observations.filter(function (row) {
        return Object.prototype.toString.call(row) === "[object Array]" && row.length === OBSERVATION_HEADERS.length;
      });
    }
    if (Object.prototype.toString.call(saved.reflections) === "[object Array]") {
      for (var i = 0; i < state.reflections.length; i++) {
        for (var j = 0; j < saved.reflections.length; j++) {
          if (saved.reflections[j] && saved.reflections[j].id === state.reflections[i].id) {
            state.reflections[i].answer = String(saved.reflections[j].answer || "");
          }
        }
      }
    }
    if (saved.quizAnswers && typeof saved.quizAnswers === "object") {
      state.quizAnswers = saved.quizAnswers;
    }
    if (typeof saved.audioMuted === "boolean") {
      state.audioMuted = saved.audioMuted;
    }
  }

  function fitStage16x9() {
    var stage = document.getElementById("lab-stage");
    if (!stage) return;

    var vw = document.documentElement.clientWidth || global.innerWidth;
    var vh = document.documentElement.clientHeight || global.innerHeight;
    var isNarrowPortrait = vw < 640 && vh > vw;

    if (isNarrowPortrait) {
      stage.classList.add("is-compact-portrait");
      stage.style.width = vw + "px";
      stage.style.height = vh + "px";
      var pFont = Math.max(11, Math.min(15, vw / 28));
      stage.style.fontSize = pFont.toFixed(2) + "px";
    } else {
      stage.classList.remove("is-compact-portrait");
      var targetRatio = 16 / 9;
      var stageW = vw;
      var stageH = stageW / targetRatio;

      if (stageH > vh) {
        stageH = vh;
        stageW = stageH * targetRatio;
      }

      stage.style.width = Math.floor(stageW) + "px";
      stage.style.height = Math.floor(stageH) + "px";
      /* ~16px di 1280x720 | ~24px di 1920x1080 (IFP 75") | ~48px di 3840x2160 */
      var baseFont = Math.max(10.5, Math.min(48, stageW / 80));
      stage.style.fontSize = baseFont.toFixed(2) + "px";
    }

    if (global.LabSim && typeof global.LabSim.resize === "function") {
      global.LabSim.resize();
    }
  }

  function resizeHiDpiCanvas(canvas, drawCallback) {
    if (!canvas || !canvas.parentNode) return null;
    var rect = canvas.parentNode.getBoundingClientRect();
    var cssW = Math.floor(rect.width);
    var cssH = Math.floor(rect.height);
    if (cssW <= 0 || cssH <= 0) return null;

    var dpr = Math.min(global.devicePixelRatio || 1, 2);
    var targetW = Math.round(cssW * dpr);
    var targetH = Math.round(cssH * dpr);

    if (canvas.width !== targetW || canvas.height !== targetH) {
      canvas.width = targetW;
      canvas.height = targetH;
    }

    var ctx = canvas.getContext("2d");
    if (ctx) {
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (typeof drawCallback === "function") {
        drawCallback(ctx, cssW, cssH);
      }
    }
    return { ctx: ctx, width: cssW, height: cssH, dpr: dpr };
  }

  function renderSubPage(screenEl, targetIndex) {
    if (!screenEl) return;
    var pages = screenEl.querySelectorAll("[data-subpage]");
    if (pages.length === 0) return;

    var clamped = Math.max(0, Math.min(targetIndex, pages.length - 1));
    var screenId = screenEl.getAttribute("data-screen");
    state.subPageIndex[screenId] = clamped;

    for (var i = 0; i < pages.length; i++) {
      pages[i].hidden = i !== clamped;
    }

    var indicator = screenEl.querySelector("[data-page-indicator]");
    if (indicator) {
      indicator.textContent = "Halaman " + (clamped + 1) + " dari " + pages.length;
    }

    var prevBtn = screenEl.querySelector("[data-page-prev]");
    var nextBtn = screenEl.querySelector("[data-page-next]");
    if (prevBtn) prevBtn.disabled = clamped === 0;
    if (nextBtn) nextBtn.disabled = clamped === pages.length - 1;

    if (screenId === "lkpd" && clamped === 5 && global.LabLkpd && typeof global.LabLkpd.renderSummary === "function") {
      global.LabLkpd.renderSummary();
    }
  }

  function goToStep(stepId) {
    var index = -1;
    for (var i = 0; i < STEPS.length; i++) {
      if (STEPS[i].id === stepId) {
        index = i;
        break;
      }
    }
    if (index === -1) return;

    state.currentStepIndex = index;
    var screens = document.querySelectorAll("[data-screen]");
    for (var j = 0; j < screens.length; j++) {
      var el = screens[j];
      var active = el.getAttribute("data-screen") === stepId;
      el.hidden = !active;
      if (active) {
        renderSubPage(el, state.subPageIndex[stepId] || 0);
      }
    }

    var navButtons = document.querySelectorAll(".step-pill[data-goto-step]");
    for (var k = 0; k < navButtons.length; k++) {
      var btn = navButtons[k];
      if (btn.getAttribute("data-goto-step") === stepId) {
        btn.classList.add("is-active");
        btn.setAttribute("aria-current", "step");
      } else {
        btn.classList.remove("is-active");
        btn.removeAttribute("aria-current");
      }
    }

    var progressText = document.getElementById("progress-label");
    if (progressText) {
      progressText.textContent = "Langkah " + (index + 1) + " dari " + STEPS.length + ": " + STEPS[index].label;
    }

    var footerPrev = document.getElementById("btn-footer-prev");
    var footerNext = document.getElementById("btn-footer-next");
    if (footerPrev) footerPrev.disabled = index === 0;
    if (footerNext) footerNext.disabled = index === STEPS.length - 1;

    if (stepId === "simulasi" && global.LabSim && typeof global.LabSim.resize === "function") {
      setTimeout(function () {
        global.LabSim.resize();
      }, 0);
    }

    if (stepId === "lkpd" && global.LabLkpd) {
      if (typeof global.LabLkpd.renderTable === "function") global.LabLkpd.renderTable();
      if (typeof global.LabLkpd.renderSummary === "function") global.LabLkpd.renderSummary();
    }
  }

  function recordObservation(rowObj) {
    if (!rowObj) return 0;
    var num = state.observations.length + 1;
    var row = [
      String(num),
      String(rowObj.mode || "-"),
      String(rowObj.substance || "-"),
      String(rowObj.bondType || "-"),
      String(rowObj.params || "-"),
      String(rowObj.findings || "-")
    ];
    state.observations.push(row);
    state.obsPageIndex = Math.floor((state.observations.length - 1) / 5);
    persistUserData();
    if (global.LabLkpd && typeof global.LabLkpd.renderTable === "function") {
      global.LabLkpd.renderTable();
    }
    return num;
  }

  function clearObservations() {
    state.observations = [];
    state.obsPageIndex = 0;
    persistUserData();
    if (global.LabLkpd && typeof global.LabLkpd.renderTable === "function") {
      global.LabLkpd.renderTable();
    }
  }

  function getSimSnapshot() {
    if (global.LabSim && typeof global.LabSim.getSnapshot === "function") {
      return global.LabSim.getSnapshot();
    }
    return null;
  }

  function showConfirm(message, onConfirm) {
    var modal = document.getElementById("inline-modal");
    var msgEl = document.getElementById("inline-modal-message");
    if (!modal || !msgEl) {
      if (typeof onConfirm === "function") onConfirm();
      return;
    }
    msgEl.textContent = message || "Konfirmasi tindakan ini?";
    modalConfirmCallback = typeof onConfirm === "function" ? onConfirm : null;
    modal.hidden = false;
    var cancelBtn = document.getElementById("inline-modal-cancel");
    if (cancelBtn && typeof cancelBtn.focus === "function") {
      cancelBtn.focus();
    }
  }

  function hideConfirm() {
    var modal = document.getElementById("inline-modal");
    if (modal) modal.hidden = true;
    modalConfirmCallback = null;
  }

  function setStatus(id, msg) {
    var el = document.getElementById(id);
    if (el) el.textContent = msg || "";
  }

  function auditNoOverflow() {
    var issues = [];
    var targets = document.querySelectorAll(".stage-body, .screen, .subpage, .sim-workspace, .sim-control-panel, .lkpd-panel");
    for (var i = 0; i < targets.length; i++) {
      var el = targets[i];
      if (el.hidden || el.offsetParent === null) continue;
      if (el.scrollHeight > el.clientHeight + 2 || el.scrollWidth > el.clientWidth + 2) {
        issues.push({
          id: el.id || el.getAttribute("data-screen") || el.getAttribute("data-subpage") || el.className,
          overflowY: el.scrollHeight - el.clientHeight,
          overflowX: el.scrollWidth - el.clientWidth
        });
      }
    }
    return issues;
  }

  function setupAudioToggle() {
    var btn = document.getElementById("btn-audio-toggle");
    if (!btn) return;
    if (global.LabAudio && typeof global.LabAudio.setMuted === "function") {
      global.LabAudio.setMuted(state.audioMuted);
    }

    function updateLabel() {
      var muted = state.audioMuted;
      btn.textContent = muted ? "Suara: Mati" : "Suara: Aktif";
      btn.setAttribute("aria-pressed", muted ? "true" : "false");
    }

    updateLabel();
    btn.addEventListener("click", function () {
      if (global.LabAudio && typeof global.LabAudio.toggleMute === "function") {
        state.audioMuted = global.LabAudio.toggleMute();
      } else {
        state.audioMuted = !state.audioMuted;
      }
      persistUserData();
      updateLabel();
    });
  }

  function setupFullscreenButton() {
    var btn = document.getElementById("btn-fullscreen");
    if (!btn) return;
    var stage = document.getElementById("lab-stage");
    var supported = Boolean(
      document.fullscreenEnabled ||
      document.webkitFullscreenEnabled ||
      (stage && (stage.requestFullscreen || stage.webkitRequestFullscreen))
    );

    if (!supported) {
      btn.hidden = true;
      return;
    }

    function updateFsLabel() {
      var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
      btn.textContent = active ? "Keluar Penuh" : "Layar Penuh";
    }

    btn.addEventListener("click", function () {
      if (global.LabAudio) global.LabAudio.play("click");
      try {
        var active = Boolean(document.fullscreenElement || document.webkitFullscreenElement);
        if (!active) {
          var el = document.documentElement;
          if (el.requestFullscreen) {
            var p = el.requestFullscreen();
            if (p && typeof p.catch === "function") {
              p.catch(function () { btn.hidden = true; });
            }
          } else if (el.webkitRequestFullscreen) {
            el.webkitRequestFullscreen();
          }
        } else {
          if (document.exitFullscreen) {
            var ep = document.exitFullscreen();
            if (ep && typeof ep.catch === "function") ep.catch(function () {});
          } else if (document.webkitExitFullscreen) {
            document.webkitExitFullscreen();
          }
        }
      } catch (err) {
        btn.hidden = true;
      }
    });

    document.addEventListener("fullscreenchange", function () {
      updateFsLabel();
      fitStage16x9();
    });
    document.addEventListener("webkitfullscreenchange", function () {
      updateFsLabel();
      fitStage16x9();
    });
  }

  function bindGlobalEvents() {
    var startBtn = document.getElementById("btn-start-lab");
    if (startBtn) {
      startBtn.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        goToStep("simulasi");
      });
    }

    var gotoButtons = document.querySelectorAll("[data-goto-step]");
    for (var i = 0; i < gotoButtons.length; i++) {
      gotoButtons[i].addEventListener("click", function (e) {
        var target = e.currentTarget.getAttribute("data-goto-step");
        if (global.LabAudio) global.LabAudio.play("click");
        goToStep(target);
      });
    }

    var prevBtn = document.getElementById("btn-footer-prev");
    var nextBtn = document.getElementById("btn-footer-next");
    if (prevBtn) {
      prevBtn.addEventListener("click", function () {
        if (state.currentStepIndex > 0) {
          if (global.LabAudio) global.LabAudio.play("click");
          goToStep(STEPS[state.currentStepIndex - 1].id);
        }
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener("click", function () {
        if (state.currentStepIndex < STEPS.length - 1) {
          if (global.LabAudio) global.LabAudio.play("click");
          goToStep(STEPS[state.currentStepIndex + 1].id);
        }
      });
    }

    var screens = document.querySelectorAll("[data-screen]");
    for (var s = 0; s < screens.length; s++) {
      (function (screenEl) {
        var sPrev = screenEl.querySelector("[data-page-prev]");
        var sNext = screenEl.querySelector("[data-page-next]");
        var screenId = screenEl.getAttribute("data-screen");
        if (sPrev) {
          sPrev.addEventListener("click", function () {
            if (global.LabAudio) global.LabAudio.play("click");
            renderSubPage(screenEl, (state.subPageIndex[screenId] || 0) - 1);
          });
        }
        if (sNext) {
          sNext.addEventListener("click", function () {
            if (global.LabAudio) global.LabAudio.play("click");
            renderSubPage(screenEl, (state.subPageIndex[screenId] || 0) + 1);
          });
        }
      })(screens[s]);
    }

    var cancelBtn = document.getElementById("inline-modal-cancel");
    var confirmBtn = document.getElementById("inline-modal-confirm");
    if (cancelBtn) {
      cancelBtn.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        hideConfirm();
      });
    }
    if (confirmBtn) {
      confirmBtn.addEventListener("click", function () {
        var cb = modalConfirmCallback;
        hideConfirm();
        if (typeof cb === "function") cb();
      });
    }

    var modal = document.getElementById("inline-modal");
    if (modal) {
      modal.addEventListener("click", function (e) {
        if (e.target === modal) hideConfirm();
      });
    }

    global.addEventListener("resize", fitStage16x9);
    global.addEventListener("orientationchange", function () {
      setTimeout(fitStage16x9, 120);
    });
  }

  function init() {
    hydrateUserData();
    bindGlobalEvents();
    setupAudioToggle();
    setupFullscreenButton();
    fitStage16x9();

    if (global.LabSim && typeof global.LabSim.init === "function") {
      global.LabSim.init();
    }
    if (global.LabLkpd && typeof global.LabLkpd.init === "function") {
      global.LabLkpd.init();
    }
    goToStep("cover");
  }

  global.LabApp = {
    STEPS: STEPS,
    state: state,
    fitStage16x9: fitStage16x9,
    resizeHiDpiCanvas: resizeHiDpiCanvas,
    goToStep: goToStep,
    renderSubPage: renderSubPage,
    recordObservation: recordObservation,
    clearObservations: clearObservations,
    getSimSnapshot: getSimSnapshot,
    showConfirm: showConfirm,
    setStatus: setStatus,
    auditNoOverflow: auditNoOverflow,
    escapeHtml: escapeHtml,
    safeSave: safeSave,
    safeLoad: safeLoad,
    persistUserData: persistUserData
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})(window);
