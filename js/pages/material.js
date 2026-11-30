
    /**
     * =========================================================
     * 3) LOGIKA HALAMAN MATERI & PANEL PENDUKUNG
     * =========================================================
     */
    function renderMateri() {
      const idx = MPIState.materiIndex;
      const slide = MateriSlides[idx];
      MPIState.materiVisited[idx] = true;

      document.getElementById("materi-step-badge").textContent = `Sub-Materi ${idx + 1} dari ${MateriSlides.length}`;
      document.getElementById("materi-title").textContent = slide.title;
      document.getElementById("materi-body").innerHTML = slide.body;
      document.getElementById("materi-formula").textContent = slide.formula;
      document.getElementById("materi-trivia").textContent = slide.trivia;
      document.getElementById("materi-svg-container").innerHTML = slide.svg;
      document.getElementById("materi-svg-caption").textContent = slide.caption;

      const kwContainer = document.getElementById("materi-keywords");
      kwContainer.innerHTML = slide.keywords.map((k) => `<span class="kw-tag">${k}</span>`).join("");

      const pillsContainer = document.getElementById("materi-pills");
      pillsContainer.innerHTML = MateriSlides.map((_, i) => {
        const isActive = i === idx ? "active" : "";
        const isVisited = MPIState.materiVisited[i] ? "visited" : "";
        return `<button type="button" class="sub-pill ${isActive} ${isVisited}" onclick="goToMateriSlide(${i})" aria-label="Sub-materi ${i + 1}">${i + 1}</button>`;
      }).join("");

      const visitedCount = MPIState.materiVisited.filter(Boolean).length;
      document.getElementById("materi-progress-label").textContent = `${visitedCount} dari ${MateriSlides.length} sub-slide telah dibaca`;

      const prevBtn = document.getElementById("btn-materi-prev");
      const nextBtn = document.getElementById("btn-materi-next");
      prevBtn.disabled = idx === 0;
      nextBtn.textContent = idx === MateriSlides.length - 1 ? "Lanjut ke Aktivitas \u2192" : "Berikutnya \u2192";

      setVoltaMessage(`Kamu sedang mempelajari "${slide.title}". Perhatikan kotak Kata Kunci, Tahukah Kamu?, dan Panel Pendukung di bawah!`, "normal");
      updateGlobalProgress();
    }

    function goToMateriSlide(index) {
      if (index >= 0 && index < MateriSlides.length) {
        MPIState.materiIndex = index;
        renderMateri();
      }
    }

    function switchSupportTab(tabKey) {
      MPIState.supportTab = tabKey;
      renderSupportPanel();
    }

    function renderSupportPanel() {
      const key = MPIState.supportTab || "rumus";
      document.querySelectorAll("[data-support]").forEach((btn) => {
        btn.classList.toggle("active-toggle", btn.getAttribute("data-support") === key);
      });
      const area = document.getElementById("support-content-area");
      if (area && SupportContentData[key]) {
        area.innerHTML = SupportContentData[key];
      }
    }
