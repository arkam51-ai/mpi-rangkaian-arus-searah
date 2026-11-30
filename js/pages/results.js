
    /**
     * =========================================================
     * 7) LOGIKA HALAMAN HASIL & REFLEKSI DIRI
     * =========================================================
     */
    function renderResults() {
      const firstCorrectCount = MPIState.quiz.answers.filter((a) => a.firstAttemptCorrect).length;
      const score = firstCorrectCount * 10;
      const materiCount = MPIState.materiVisited.filter(Boolean).length;
      const actCount = MPIState.activity.matchedIds.length;
      const missionCount = MPIState.lab.completedMissions.length;
      const prakStepDone = getTotalPraktikumStepsDone();

      document.getElementById("res-quiz-score").textContent = `${score} / 100`;
      document.getElementById("res-quiz-first").textContent = `${firstCorrectCount} / 10`;
      document.getElementById("res-mission-count").textContent = `${missionCount} / 4`;
      document.getElementById("res-prak-status").textContent = `${prakStepDone} / 21 Langkah`;
      document.getElementById("res-materi-count").textContent = `${materiCount} / 6`;
      document.getElementById("res-act-score").textContent = `${actCount} / 6`;

      const motBanner = document.getElementById("res-motivation-banner");
      const anyAttempted = MPIState.quiz.answers.some((a) => a.attempts > 0);

      if (!anyAttempted) {
        motBanner.className = "feedback-banner warn";
        motBanner.textContent = "Kamu belum mengerjakan kuis evaluasi. Silakan buka menu Kuis untuk menguji pemahamanmu!";
      } else if (score >= 80) {
        motBanner.className = "feedback-banner ok";
        motBanner.textContent = `Luar biasa! Kamu meraih skor ${score}/100 (${firstCorrectCount} dari 10 soal benar pada percobaan pertama). Penguasaanmu terhadap rangkaian listrik arus searah sangat baik!`;
      } else if (score >= 60) {
        motBanner.className = "feedback-banner warn";
        motBanner.textContent = `Kerja bagus! Kamu meraih skor ${score}/100. Tinjau kembali beberapa topik di bawah ini agar pemahamanmu semakin mantap menuju nilai sempurna!`;
      } else {
        motBanner.className = "feedback-banner err";
        motBanner.textContent = `Terus semangat! Kamu meraih skor ${score}/100. Jangan berkecil hati—gunakan daftar ringkasan materi di bawah untuk mengulang konsep yang masih perlu diperkuat.`;
      }

      const missedQuestions = QuizQuestions.filter((_, idx) => {
        const a = MPIState.quiz.answers[idx];
        return a.attempts > 0 && !a.firstAttemptCorrect;
      });

      const reviewListEl = document.getElementById("res-review-list");
      const reviewDescEl = document.getElementById("res-review-desc");

      if (!anyAttempted) {
        reviewDescEl.textContent = "Belum ada data percobaan kuis untuk dianalisis.";
        reviewListEl.innerHTML = "";
      } else if (missedQuestions.length === 0) {
        reviewDescEl.textContent = "Tidak ada materi yang perlu diulang—semua soal yang dikerjakan berhasil dijawab benar pada percobaan pertama!";
        reviewListEl.innerHTML = "";
      } else {
        reviewDescEl.textContent = "Berikut daftar topik dari soal yang belum tepat pada percobaan pertama. Klik tombol 'Ulangi Sub-Materi' untuk mempelajarinya kembali:";
        reviewListEl.innerHTML = missedQuestions.map((q) => {
          const slideObj = MateriSlides[q.materiSlide];
          return `
            <div class="review-item">
              <div>
                <strong style="color:var(--white);">Soal #${q.id} &bull; ${q.topik}</strong>
                <div style="font-size:0.83rem; color:var(--text-muted);">Rujukan: ${slideObj.title}</div>
              </div>
              <button type="button" class="btn btn-cyan" onclick="jumpToReviewSlide(${q.materiSlide})">
                Ulangi Sub-Materi &rarr;
              </button>
            </div>
          `;
        }).join("");
      }

      renderReflection();
    }

    function jumpToReviewSlide(slideIdx) {
      MPIState.materiIndex = slideIdx;
      navigateTo("materi");
    }

    function renderReflection() {
      const grid = document.getElementById("reflection-grid");
      const answeredCount = Object.values(MPIState.reflection).filter((v) => v !== null).length;
      document.getElementById("ref-status-badge").textContent = `Terisi: ${answeredCount} / 3`;

      grid.innerHTML = ReflectionQuestions.map((rq) => {
        const chosenIdx = MPIState.reflection[rq.id];
        return `
          <div class="reflection-card">
            <div style="font-size:0.92rem; font-weight:600; color:var(--white);">${rq.question}</div>
            <div class="emoji-row">
              ${rq.options.map((opt, idx) => `
                <button type="button" class="emoji-btn ${chosenIdx === idx ? "active" : ""}"
                        onclick="selectReflectionEmoji('${rq.id}', ${idx})">
                  <span style="font-size:1.35rem;">${opt.emoji}</span>
                  <span>${opt.label}</span>
                </button>
              `).join("")}
            </div>
          </div>
        `;
      }).join("");

      const refFb = document.getElementById("ref-feedback");
      if (answeredCount === 3) {
        refFb.className = "feedback-banner ok";
        refFb.textContent = "Terima kasih telah mengisi refleksi belajar! Masukan dirimu membantu memetakan langkah belajar berikutnya.";
      } else {
        refFb.className = "feedback-banner";
        refFb.textContent = `Silakan pilih emoji pada ${3 - answeredCount} pertanyaan refleksi yang tersisa.`;
      }
    }

    function selectReflectionEmoji(refId, optIdx) {
      MPIState.reflection[refId] = optIdx;
      renderReflection();
    }
