/* ==========================================================================
   LabLkpd - Tabel Pengamatan Berpaginasi, Refleksi, Evaluasi 5 Soal & Ekspor .doc
   100% Offline | Sanitasi anti-XSS | Kompatibel Chrome 64+ / Safari 12+
   ========================================================================== */
(function (global) {
  "use strict";

  var ROWS_PER_PAGE = 5;
  var OPTION_LETTERS = ["A", "B", "C", "D"];

  function getState() {
    return global.LabApp.state;
  }

  function esc(val) {
    return global.LabApp.escapeHtml(val);
  }

  function formatMultiline(val) {
    var safe = val === null || val === undefined || val === "" ? "-" : String(val);
    return esc(safe).replace(/\r?\n/g, "<br>");
  }

  /* ---------- TABEL PENGAMATAN BERPAGINASI ---------- */
  function renderTable() {
    var st = getState();
    var headEl = document.getElementById("lkpd-table-head");
    var bodyEl = document.getElementById("lkpd-table-body");
    var countEl = document.getElementById("lkpd-obs-count");
    var infoEl = document.getElementById("lkpd-obs-info");
    var prevBtn = document.getElementById("lkpd-obs-prev");
    var nextBtn = document.getElementById("lkpd-obs-next");
    var clearBtn = document.getElementById("btn-lkpd-clear-obs");

    if (headEl) {
      var thHtml = "<tr>";
      for (var h = 0; h < st.observationHeaders.length; h++) {
        thHtml += "<th>" + esc(st.observationHeaders[h]) + "</th>";
      }
      thHtml += "</tr>";
      headEl.innerHTML = thHtml;
    }

    var rows = st.observations || [];
    var totalRows = rows.length;
    var totalPages = Math.max(1, Math.ceil(totalRows / ROWS_PER_PAGE));
    if (st.obsPageIndex >= totalPages) st.obsPageIndex = totalPages - 1;
    if (st.obsPageIndex < 0) st.obsPageIndex = 0;

    if (countEl) {
      countEl.textContent = totalRows + " data tercatat";
    }
    if (clearBtn) {
      clearBtn.disabled = totalRows === 0;
    }

    if (bodyEl) {
      if (totalRows === 0) {
        bodyEl.innerHTML = '<tr><td colspan="' + st.observationHeaders.length + '" class="obs-empty">'
          + 'Belum ada data pengamatan. Buka langkah <strong>3. Simulasi</strong> lalu klik tombol <strong>Catat ke LKPD</strong>.'
          + "</td></tr>";
      } else {
        var start = st.obsPageIndex * ROWS_PER_PAGE;
        var end = Math.min(totalRows, start + ROWS_PER_PAGE);
        var trHtml = "";
        for (var r = start; r < end; r++) {
          var row = rows[r];
          trHtml += "<tr>";
          for (var c = 0; c < st.observationHeaders.length; c++) {
            trHtml += "<td>" + esc(row[c] !== undefined ? row[c] : "-") + "</td>";
          }
          trHtml += "</tr>";
        }
        bodyEl.innerHTML = trHtml;
      }
    }

    if (infoEl) {
      if (totalRows === 0) {
        infoEl.textContent = "Baris 0 dari 0";
      } else {
        var fromNum = st.obsPageIndex * ROWS_PER_PAGE + 1;
        var toNum = Math.min(totalRows, fromNum + ROWS_PER_PAGE - 1);
        infoEl.textContent = "Baris " + fromNum + "–" + toNum + " dari " + totalRows;
      }
    }

    if (prevBtn) prevBtn.disabled = st.obsPageIndex <= 0;
    if (nextBtn) nextBtn.disabled = totalRows === 0 || st.obsPageIndex >= totalPages - 1;
  }

  /* ---------- PERTANYAAN ANALISIS & REFLEKSI ---------- */
  function renderReflections() {
    var st = getState();
    var container = document.getElementById("lkpd-reflections");
    if (!container) return;

    container.innerHTML = "";
    for (var i = 0; i < st.reflections.length; i++) {
      (function (idx) {
        var item = st.reflections[idx];
        var box = document.createElement("div");
        box.className = "reflection-item";

        var lbl = document.createElement("label");
        var inputId = "reflect-input-" + item.id;
        lbl.setAttribute("for", inputId);
        lbl.textContent = (idx + 1) + ". " + item.question;

        var ta = document.createElement("textarea");
        ta.id = inputId;
        ta.maxLength = 600;
        ta.placeholder = "Tuliskan analisis dan kesimpulan berdasarkan hasil simulasi...";
        ta.value = item.answer || "";
        ta.addEventListener("input", function () {
          st.reflections[idx].answer = ta.value;
          global.LabApp.persistUserData();
        });

        box.appendChild(lbl);
        box.appendChild(ta);
        container.appendChild(box);
      })(i);
    }
  }

  /* ---------- EVALUASI 5 SOAL BERPAGINASI ---------- */
  function computeQuizSummary() {
    var st = getState();
    var qs = st.quizQuestions || [];
    var answers = st.quizAnswers || {};
    var answered = 0;
    var correct = 0;

    for (var i = 0; i < qs.length; i++) {
      var q = qs[i];
      if (answers[q.id] !== undefined && answers[q.id] !== null) {
        answered += 1;
        if (answers[q.id] === q.correctIndex) {
          correct += 1;
        }
      }
    }

    var total = qs.length;
    var score = total > 0 ? Math.round((correct / total) * 100) : 0;
    return {
      total: total,
      answered: answered,
      correct: correct,
      score: score
    };
  }

  function renderQuizGroup(containerId, startIdx, endIdx) {
    var container = document.getElementById(containerId);
    if (!container) return;

    var st = getState();
    var qs = st.quizQuestions || [];
    var answers = st.quizAnswers || {};
    container.innerHTML = "";

    var limit = Math.min(qs.length, endIdx);
    for (var i = startIdx; i < limit; i++) {
      (function (qIdx) {
        var q = qs[qIdx];
        var chosen = answers[q.id];
        var isAnswered = chosen !== undefined && chosen !== null;

        var card = document.createElement("div");
        card.className = "quiz-card";

        var topic = document.createElement("div");
        topic.className = "quiz-topic";
        topic.textContent = "Soal " + (qIdx + 1) + " • " + q.topic;

        var prompt = document.createElement("p");
        prompt.className = "quiz-prompt";
        prompt.textContent = q.prompt;

        var optsWrap = document.createElement("div");
        optsWrap.className = "quiz-options";

        for (var o = 0; o < q.options.length; o++) {
          (function (optIdx) {
            var btn = document.createElement("button");
            btn.type = "button";
            btn.className = "quiz-opt";
            var letter = OPTION_LETTERS[optIdx] || String(optIdx + 1);
            btn.textContent = letter + ". " + q.options[optIdx];

            if (isAnswered) {
              btn.disabled = true;
              if (optIdx === q.correctIndex) {
                btn.classList.add("is-correct");
              } else if (optIdx === chosen && chosen !== q.correctIndex) {
                btn.classList.add("is-wrong");
              } else {
                btn.classList.add("is-chosen-dim");
              }
            } else {
              btn.addEventListener("click", function () {
                var before = computeQuizSummary();
                st.quizAnswers[q.id] = optIdx;
                global.LabApp.persistUserData();

                var isRight = optIdx === q.correctIndex;
                var after = computeQuizSummary();
                if (global.LabAudio) {
                  if (after.answered === after.total && before.answered < before.total) {
                    global.LabAudio.play("complete");
                  } else {
                    global.LabAudio.play(isRight ? "correct" : "wrong");
                  }
                }

                renderQuizGroup(containerId, startIdx, endIdx);
                renderSummary();
              });
            }

            optsWrap.appendChild(btn);
          })(o);
        }

        card.appendChild(topic);
        card.appendChild(prompt);
        card.appendChild(optsWrap);

        if (isAnswered) {
          var isRight = chosen === q.correctIndex;
          var exp = document.createElement("div");
          exp.className = "quiz-explain " + (isRight ? "is-correct" : "is-wrong");
          exp.innerHTML = "<strong>" + (isRight ? "Benar! " : "Belum tepat. ") + "</strong>" + esc(q.explanation);
          card.appendChild(exp);
        }

        container.appendChild(card);
      })(i);
    }
  }

  function renderQuiz() {
    renderQuizGroup("quiz-group-1", 0, 2);
    renderQuizGroup("quiz-group-2", 2, 4);
    renderQuizGroup("quiz-group-3", 4, 5);
    renderSummary();
  }

  function renderSummary() {
    var st = getState();
    var summary = computeQuizSummary();
    var scoreEl = document.getElementById("quiz-score-text");
    var detailEl = document.getElementById("quiz-detail-text");
    var breakdownEl = document.getElementById("quiz-breakdown");

    if (scoreEl) {
      scoreEl.textContent = "Skor: " + summary.score + " / 100";
    }

    if (detailEl) {
      if (summary.answered === 0) {
        detailEl.textContent = "Selesaikan 5 soal evaluasi pada halaman sebelumnya untuk melihat analisis lengkap.";
      } else if (summary.answered < summary.total) {
        detailEl.textContent = "Kamu baru menjawab " + summary.answered + " dari " + summary.total + " soal (" + summary.correct + " benar). Lengkapi sisa soal agar hasil maksimal.";
      } else if (summary.score >= 80) {
        detailEl.textContent = "Luar biasa! Kamu menjawab " + summary.correct + " benar dari " + summary.total + " soal. Konsep ikatan kimia sudah dikuasai dengan sangat baik.";
      } else {
        detailEl.textContent = "Kamu menjawab " + summary.correct + " benar dari " + summary.total + " soal. Coba ulangi simulasi pada topik yang masih keliru lalu kerjakan lagi.";
      }
    }

    if (breakdownEl) {
      var html = "";
      var qs = st.quizQuestions || [];
      var answers = st.quizAnswers || {};
      for (var i = 0; i < qs.length; i++) {
        var q = qs[i];
        var ch = answers[q.id];
        var badgeCls = "wait";
        var badgeText = "Belum";
        if (ch !== undefined && ch !== null) {
          if (ch === q.correctIndex) {
            badgeCls = "ok";
            badgeText = "Benar";
          } else {
            badgeCls = "no";
            badgeText = "Salah";
          }
        }
        html += '<div class="breakdown-row">'
          + "<strong>Soal " + (i + 1) + "</strong>"
          + "<span>" + esc(q.topic) + "</span>"
          + '<span class="badge-status ' + badgeCls + '">' + badgeText + "</span>"
          + "</div>";
      }
      breakdownEl.innerHTML = html;
    }
  }

  function resetQuiz() {
    var st = getState();
    st.quizAnswers = {};
    global.LabApp.persistUserData();
    renderQuiz();
  }

  /* ---------- EKSPOR LKPD FORMAT MICROSOFT WORD (.doc) OFFLINE ---------- */
  function downloadLkpdAsDoc(statusElId) {
    var st = getState();
    var targetStatusId = statusElId || "lkpd-export-status";
    var studentName = (st.studentName || "").trim() || "-";
    var groupName = (st.groupName || "").trim() || "-";
    var tableHeaders = st.observationHeaders || [];
    var tableRows = st.observations || [];
    var reflections = st.reflections || [];
    var quizSummary = computeQuizSummary();
    var safeName = "LKPD-Ikatan-Kimia.doc";

    var headerCells = "";
    for (var h = 0; h < tableHeaders.length; h++) {
      headerCells += "<th>" + esc(tableHeaders[h]) + "</th>";
    }

    var bodyRows = "";
    if (tableRows.length > 0) {
      for (var r = 0; r < tableRows.length; r++) {
        bodyRows += "<tr>";
        for (var c = 0; c < tableHeaders.length; c++) {
          bodyRows += "<td>" + esc(tableRows[r][c] !== undefined ? tableRows[r][c] : "-") + "</td>";
        }
        bodyRows += "</tr>";
      }
    } else {
      bodyRows = '<tr><td colspan="' + Math.max(1, tableHeaders.length) + '" style="text-align:center;color:#64748b;">Belum ada data pengamatan yang dicatat.</td></tr>';
    }

    var reflectionHtml = "";
    for (var i = 0; i < reflections.length; i++) {
      reflectionHtml += '<div class="qa-box">'
        + '<p class="question"><strong>' + (i + 1) + ". " + esc(reflections[i].question) + "</strong></p>"
        + '<p class="answer">' + formatMultiline(reflections[i].answer) + "</p>"
        + "</div>";
    }

    var detailQuizRows = "";
    var qs = st.quizQuestions || [];
    var ans = st.quizAnswers || {};
    for (var qIdx = 0; qIdx < qs.length; qIdx++) {
      var q = qs[qIdx];
      var chosen = ans[q.id];
      var statusText = "Belum dijawab";
      if (chosen !== undefined && chosen !== null) {
        statusText = chosen === q.correctIndex ? "Benar" : "Salah";
      }
      detailQuizRows += "<tr>"
        + "<td>" + (qIdx + 1) + "</td>"
        + "<td>" + esc(q.topic) + "</td>"
        + "<td>" + (chosen !== undefined && chosen !== null ? esc(OPTION_LETTERS[chosen] || String(chosen + 1)) : "-") + "</td>"
        + "<td>" + esc(OPTION_LETTERS[q.correctIndex] || String(q.correctIndex + 1)) + "</td>"
        + "<td>" + esc(statusText) + "</td>"
        + "</tr>";
    }

    var dateText = "";
    try {
      dateText = new Date().toLocaleDateString("id-ID", { day: "numeric", month: "long", year: "numeric" });
    } catch (err) {
      dateText = new Date().toISOString().slice(0, 10);
    }

    var docHtml = '<!DOCTYPE html>'
      + '<html xmlns:o="urn:schemas-microsoft-com:office:office"'
      + ' xmlns:w="urn:schemas-microsoft-com:office:word"'
      + ' xmlns="http://www.w3.org/TR/REC-html40">'
      + '<head><meta charset="utf-8"><title>LKPD Ikatan Kimia: Ion, Kovalen, dan Logam</title>'
      + "<!--[if gte mso 9]><xml><w:WordDocument><w:View>Print</w:View><w:Zoom>100</w:Zoom><w:DoNotOptimizeForBrowser/></w:WordDocument></xml><![endif]-->"
      + "<style>"
      + "@page WordSection1 { size: 21cm 29.7cm; margin: 1.8cm; }"
      + "div.WordSection1 { page: WordSection1; }"
      + "body { font-family: Calibri, Arial, sans-serif; font-size: 10.5pt; color: #0f172a; line-height: 1.4; }"
      + "h1 { font-size: 15pt; color: #0369a1; margin: 0 0 6pt 0; border-bottom: 2px solid #0369a1; padding-bottom: 4pt; }"
      + "h2 { font-size: 12pt; color: #0f172a; margin: 13pt 0 5pt 0; }"
      + ".meta-table, .data-table { width: 100%; border-collapse: collapse; margin-bottom: 10pt; }"
      + ".meta-table td { padding: 2.5pt 5pt; border: none; vertical-align: top; }"
      + ".data-table th, .data-table td { border: 1px solid #334155; padding: 4.5pt 5.5pt; font-size: 9.8pt; text-align: left; vertical-align: top; }"
      + ".data-table th { background-color: #e0f2fe; font-weight: bold; color: #075985; }"
      + ".qa-box { border: 1px solid #cbd5e1; padding: 6pt 8pt; margin-bottom: 7pt; background-color: #f8fafc; }"
      + ".question { margin: 0 0 3pt 0; } .answer { margin: 0; }"
      + ".footer-note { margin-top: 12pt; font-size: 9pt; color: #475569; border-top: 1px solid #cbd5e1; padding-top: 4pt; }"
      + "</style></head><body><div class=\"WordSection1\">"
      + "<h1>LKPD Laboratorium Maya — Ikatan Kimia: Ion, Kovalen, dan Logam</h1>"
      + '<table class="meta-table">'
      + '<tr><td style="width:130pt;"><strong>Nama Murid</strong></td><td>: ' + esc(studentName) + "</td></tr>"
      + "<tr><td><strong>Kelompok / Tim</strong></td><td>: " + esc(groupName) + "</td></tr>"
      + "<tr><td><strong>Tanggal</strong></td><td>: " + esc(dateText) + "</td></tr>"
      + "</table>"
      + "<h2>A. Tabel Data Pengamatan</h2>"
      + '<table class="data-table"><thead><tr>' + headerCells + "</tr></thead><tbody>" + bodyRows + "</tbody></table>"
      + "<h2>B. Pertanyaan Analisis &amp; Refleksi</h2>"
      + (reflectionHtml || "<p>-</p>")
      + "<h2>C. Ringkasan Evaluasi Penerapan</h2>"
      + "<p>Skor diperoleh: <strong>" + esc(quizSummary.score) + " / 100</strong> ("
      + esc(quizSummary.correct) + " benar dari " + esc(quizSummary.total) + " soal; "
      + esc(quizSummary.answered) + " soal telah dijawab).</p>"
      + '<table class="data-table"><thead><tr><th>No</th><th>Topik</th><th>Jawaban</th><th>Kunci</th><th>Status</th></tr></thead><tbody>'
      + detailQuizRows + "</tbody></table>"
      + '<p class="footer-note">Disusun melalui Lab Maya Ruang Murid — Ikatan Kimia: Ion, Kovalen, dan Logam (Kreator: Wahyudi — UPT SMAN 1 Balongpanggang, Gresik, Jawa Timur).</p>'
      + "</div></body></html>";

    try {
      var blob = new Blob(["\uFEFF", docHtml], { type: "application/msword;charset=utf-8" });
      var url = URL.createObjectURL(blob);
      var link = document.createElement("a");
      link.href = url;
      link.download = safeName;
      document.body.appendChild(link);
      link.click();
      if (link.parentNode) link.parentNode.removeChild(link);
      setTimeout(function () {
        URL.revokeObjectURL(url);
      }, 1000);
      if (global.LabAudio) global.LabAudio.play("record");
      global.LabApp.setStatus(targetStatusId, "Berhasil mengunduh " + safeName + ".");
    } catch (err) {
      global.LabApp.setStatus(targetStatusId, "Unduhan otomatis diblokir oleh peramban/iframe. Pastikan izin unduhan aktif.");
    }
  }

  /* ---------- INISIALISASI ---------- */
  function bindControls() {
    var st = getState();
    var nameInput = document.getElementById("lkpd-student-name");
    var groupInput = document.getElementById("lkpd-group-name");

    if (nameInput) {
      nameInput.value = st.studentName || "";
      nameInput.addEventListener("input", function () {
        st.studentName = nameInput.value;
        global.LabApp.persistUserData();
      });
    }
    if (groupInput) {
      groupInput.value = st.groupName || "";
      groupInput.addEventListener("input", function () {
        st.groupName = groupInput.value;
        global.LabApp.persistUserData();
      });
    }

    var obsPrev = document.getElementById("lkpd-obs-prev");
    var obsNext = document.getElementById("lkpd-obs-next");
    if (obsPrev) {
      obsPrev.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        st.obsPageIndex = Math.max(0, st.obsPageIndex - 1);
        renderTable();
      });
    }
    if (obsNext) {
      obsNext.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        st.obsPageIndex += 1;
        renderTable();
      });
    }

    var clearBtn = document.getElementById("btn-lkpd-clear-obs");
    if (clearBtn) {
      clearBtn.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        global.LabApp.showConfirm(
          "Hapus seluruh data pengamatan yang sudah tercatat di tabel LKPD?",
          function () {
            global.LabApp.clearObservations();
          }
        );
      });
    }

    var exportBtn1 = document.getElementById("btn-export-doc");
    if (exportBtn1) {
      exportBtn1.addEventListener("click", function () {
        downloadLkpdAsDoc("lkpd-export-status");
      });
    }

    var exportBtn2 = document.getElementById("btn-export-doc-final");
    if (exportBtn2) {
      exportBtn2.addEventListener("click", function () {
        downloadLkpdAsDoc("lkpd-export-status-final");
      });
    }

    var quizResetBtn = document.getElementById("btn-quiz-reset");
    if (quizResetBtn) {
      quizResetBtn.addEventListener("click", function () {
        if (global.LabAudio) global.LabAudio.play("click");
        global.LabApp.showConfirm(
          "Ulangi seluruh soal evaluasi dari awal? Jawaban evaluasi sebelumnya akan dikosongkan.",
          function () {
            resetQuiz();
          }
        );
      });
    }
  }

  function init() {
    bindControls();
    renderTable();
    renderReflections();
    renderQuiz();
  }

  global.LabLkpd = {
    init: init,
    renderTable: renderTable,
    renderReflections: renderReflections,
    renderQuiz: renderQuiz,
    renderSummary: renderSummary,
    resetQuiz: resetQuiz,
    exportDoc: downloadLkpdAsDoc
  };
})(window);
