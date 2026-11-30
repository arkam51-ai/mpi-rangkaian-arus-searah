    const SymbolPairs = [
      {
        id: "baterai",
        name: "Baterai / Sumber Tegangan DC",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <line x1="8" y1="22" x2="43" y2="22" stroke="#00f0ff" stroke-width="2.6" />
            <line x1="43" y1="8" x2="43" y2="36" stroke="#facc15" stroke-width="3.6" stroke-linecap="round" />
            <line x1="57" y1="14" x2="57" y2="30" stroke="#00f0ff" stroke-width="3.6" stroke-linecap="round" />
            <line x1="57" y1="22" x2="102" y2="22" stroke="#00f0ff" stroke-width="2.6" />
            <text x="33" y="13" fill="#fef08a" font-size="11" font-weight="bold">+</text>
          </svg>
        `
      },
      {
        id: "resistor",
        name: "Resistor / Hambatan Tetap",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <polyline points="8,22 25,22 31,11 41,33 51,11 61,33 71,11 81,33 87,22 102,22" fill="none" stroke="#facc15" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round" />
          </svg>
        `
      },
      {
        id: "saklar",
        name: "Saklar (Switch)",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <line x1="8" y1="26" x2="36" y2="26" stroke="#00f0ff" stroke-width="2.6" />
            <circle cx="36" cy="26" r="4.5" fill="#facc15" />
            <line x1="36" y1="26" x2="72" y2="11" stroke="#facc15" stroke-width="3" stroke-linecap="round" />
            <circle cx="74" cy="26" r="4.5" fill="#facc15" />
            <line x1="74" y1="26" x2="102" y2="26" stroke="#00f0ff" stroke-width="2.6" />
          </svg>
        `
      },
      {
        id: "amperemeter",
        name: "Amperemeter (Pengukur Arus)",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <line x1="8" y1="22" x2="37" y2="22" stroke="#00f0ff" stroke-width="2.6" />
            <circle cx="55" cy="22" r="17" fill="#09152b" stroke="#00f0ff" stroke-width="2.6" />
            <text x="55" y="27" text-anchor="middle" fill="#00f0ff" font-size="15" font-weight="900">A</text>
            <line x1="73" y1="22" x2="102" y2="22" stroke="#00f0ff" stroke-width="2.6" />
          </svg>
        `
      },
      {
        id: "voltmeter",
        name: "Voltmeter (Pengukur Tegangan)",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <line x1="8" y1="22" x2="37" y2="22" stroke="#00f0ff" stroke-width="2.6" />
            <circle cx="55" cy="22" r="17" fill="#09152b" stroke="#facc15" stroke-width="2.6" />
            <text x="55" y="27" text-anchor="middle" fill="#facc15" font-size="15" font-weight="900">V</text>
            <line x1="73" y1="22" x2="102" y2="22" stroke="#00f0ff" stroke-width="2.6" />
          </svg>
        `
      },
      {
        id: "lampu",
        name: "Lampu Pijar / Beban Lampu",
        svg: `
          <svg viewBox="0 0 110 44" width="102" height="40" aria-hidden="true">
            <line x1="8" y1="22" x2="37" y2="22" stroke="#00f0ff" stroke-width="2.6" />
            <circle cx="55" cy="22" r="17" fill="rgba(250,204,21,0.12)" stroke="#facc15" stroke-width="2.6" />
            <line x1="44" y1="11" x2="66" y2="33" stroke="#facc15" stroke-width="2.4" />
            <line x1="66" y1="11" x2="44" y2="33" stroke="#facc15" stroke-width="2.4" />
            <line x1="73" y1="22" x2="102" y2="22" stroke="#00f0ff" stroke-width="2.6" />
          </svg>
        `
      }
    ];
