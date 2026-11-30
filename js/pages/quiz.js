
    function createInitialQuizAnswers() {
      return QuizQuestions.map(() => ({
        attempts: 0,
        firstAttemptCorrect: false,
        solved: false,
        lastUserInput: null
      }));
    }


    /**
     * =========================================================
     * 6) LOGIKA HALAMAN KUIS INTERAKTIF (10 SOAL)
     * =========================================================
     */
    function renderQuiz() {
      const idx = MPIState.quiz.currentIdx;
      const q = QuizQuestions[idx];
      const ansState = MPIState.quiz.answers[idx];

      const firstCorrectCount = MPIState.quiz.answers.filter((a) => a.firstAttemptCorrect).length;
      const solvedCount = MPIState.quiz.answers.filter((a) => a.solved).length;
      const quizPct = Math.round((solvedCount / QuizQuestions.length) * 100);

      document.getElementById("quiz-topic-badge").textContent = `Topik: ${q.topik}`;
      document.getElementById("quiz-counter-badge").textContent = `Soal ${idx + 1} dari ${QuizQuestions.length}`;
      document.getElementById("quiz-first-score-badge").textContent = `Benar Percobaan Pertama: ${firstCorrectCount}`;
      document.getElementById("quiz-pct-text").textContent = `${quizPct}%`;
      document.getElementById("quiz-pct-bar").style.width = `${quizPct}%`;
      document.getElementById("quiz-type-badge").textContent = q.tipe === "pg" ? "Pilihan Ganda" : `Isian Angka (${q.satuan})`;
      document.getElementById("quiz-attempt-info").textContent = ansState.solved
        ? `Selesai (${ansState.attempts} percobaan)`
        : `Percobaan ke-${ansState.attempts + 1}`;

      document.getElementById("quiz-question-text").textContent = `${idx + 1}. ${q.pertanyaan}`;
      document.getElementById("quiz-visual-container").innerHTML = q.visualSvg || "";

      const ansArea = document.getElementById("quiz-answer-area");
      const letters = ["A", "B", "C", "D"];

      if (q.tipe === "pg") {
        ansArea.innerHTML = `
          <div class="quiz-options-grid">
            ${q.pilihan.map((optText, optIdx) => {
              let cls = "";
              if (ansState.solved && optIdx === q.kunci) {
                cls = "opt-correct";
              } else if (!ansState.solved && ansState.lastUserInput === optIdx) {
                cls = "opt-wrong";
              }
              return `
                <button type="button" class="quiz-opt-btn ${cls}" ${ansState.solved ? "disabled" : ""} onclick="submitPgAnswer(${optIdx})">
                  <span class="opt-letter">${letters[optIdx]}</span>
                  <span>${optText}</span>
                </button>
              `;
            }).join("")}
          </div>
        `;
      } else {
        const valStr = ansState.lastUserInput !== null ? ansState.lastUserInput : "";
        ansArea.innerHTML = `
          <div class="numeric-answer-row">
            <input type="text" inputmode="decimal" class="numeric-input" id="quiz-num-input"
                   placeholder="Ketik angka (contoh: 2,5)"
                   value="${valStr}"
                   ${ansState.solved ? "disabled" : ""}
                   onkeydown="if(event.key==='Enter'){submitNumericAnswer();}" />
            <span style="font-weight:700; color:var(--cyan); font-size:1.05rem;">${q.satuan}</span>
            <button type="button" class="btn btn-cyan" id="btn-submit-num" ${ansState.solved ? "disabled" : ""} onclick="submitNumericAnswer()">
              Periksa Jawaban
            </button>
          </div>
        `;
      }

      const fb = document.getElementById("quiz-feedback");
      if (ansState.solved) {
        fb.className = "feedback-banner ok";
        const tag = ansState.firstAttemptCorrect
          ? "Kamu Hebat! Benar pada percobaan pertama! (+10 poin) "
          : "Kamu Hebat! Jawaban sudah benar! ";
        fb.textContent = `${tag}${q.pembahasanBenar}`;
      } else if (ansState.attempts > 0) {
        fb.className = "feedback-banner err";
        fb.textContent = q.petunjukSalah;
      } else {
        fb.className = "feedback-banner";
        fb.textContent = "Pilih jawaban atau masukkan nilai numerik dengan teliti untuk memperoleh poin percobaan pertama!";
      }

      const nextBtn = document.getElementById("btn-quiz-next");
      nextBtn.disabled = !ansState.solved;
      nextBtn.textContent = idx === QuizQuestions.length - 1 ? "Lihat Hasil & Refleksi \u2192" : "Lanjut \u2192";
    }

    function submitPgAnswer(selectedOptIdx) {
      const idx = MPIState.quiz.currentIdx;
      const q = QuizQuestions[idx];
      const ansState = MPIState.quiz.answers[idx];
      if (ansState.solved) return;

      ansState.attempts += 1;
      ansState.lastUserInput = selectedOptIdx;

      if (selectedOptIdx === q.kunci) {
        ansState.solved = true;
        if (ansState.attempts === 1) {
          ansState.firstAttemptCorrect = true;
        }
        triggerConfetti();
        setVoltaMessage("Tepat sekali! Jawabanmu benar. Simak pembahasannya lalu tekan tombol Lanjut.", "happy");
      } else {
        setVoltaMessage("Belum tepat, jangan menyerah! Baca petunjuk pada kotak umpan balik dan coba jawab lagi.", "encourage");
      }

      renderQuiz();
      updateGlobalProgress();
    }

    function submitNumericAnswer() {
      const idx = MPIState.quiz.currentIdx;
      const q = QuizQuestions[idx];
      const ansState = MPIState.quiz.answers[idx];
      if (ansState.solved) return;

      const inputEl = document.getElementById("quiz-num-input");
      const raw = inputEl ? inputEl.value.trim() : "";
      const fb = document.getElementById("quiz-feedback");

      if (!raw) {
        fb.className = "feedback-banner warn";
        fb.textContent = "Masukkan nilai angka terlebih dahulu sebelum menekan Periksa Jawaban!";
        return;
      }

      const normalized = raw.replace(",", ".");
      const parsed = Number(normalized);

      if (!Number.isFinite(parsed)) {
        fb.className = "feedback-banner warn";
        fb.textContent = "Format angka tidak dikenali. Gunakan angka seperti 2,5 atau 2.5 tanpa huruf satuan.";
        return;
      }

      ansState.attempts += 1;
      ansState.lastUserInput = raw;

      const tol = q.toleransi || 0.05;
      if (Math.abs(parsed - q.kunci) <= tol) {
        ansState.solved = true;
        if (ansState.attempts === 1) {
          ansState.firstAttemptCorrect = true;
        }
        triggerConfetti();
        setVoltaMessage("Perhitungan numerikmu tepat sekali! Tekan Lanjut untuk ke soal berikutnya.", "happy");
      } else {
        setVoltaMessage("Hitunganmu masih sedikit meleset. Periksa rumus pada petunjuk dan coba hitung ulang ya!", "encourage");
      }

      renderQuiz();
      updateGlobalProgress();
    }

    function goNextQuizQuestion() {
      const idx = MPIState.quiz.currentIdx;
      if (!MPIState.quiz.answers[idx].solved) return;

      if (idx < QuizQuestions.length - 1) {
        MPIState.quiz.currentIdx += 1;
        renderQuiz();
      } else {
        MPIState.quiz.finished = true;
        navigateTo("hasil");
      }
    }
