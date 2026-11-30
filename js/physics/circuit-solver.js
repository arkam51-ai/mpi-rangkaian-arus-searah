    "use strict";

    /**
     * Modul Terpisah: Mesin Hitung Rangkaian DC berbasis Modified Nodal Analysis (MNA)
     * Menangani sumber (GGL epsilon, hambatan dalam r), resistor, lampu, amperemeter,
     * voltmeter, saklar, sekering, serta kabel penghubung.
     * Aman terhadap rangkaian terbuka maupun hubung singkat (R = 0) tanpa pembagian nol.
     */
    const CircuitSolver = (function () {
      const FUSE_LIMIT = 1.5; // Batas arus sekering (Ampere)

      function solveLinearSystem(A, b) {
        const n = b.length;
        if (n === 0) return [];
        const M = A.map((row, i) => [...row, b[i]]);

        for (let col = 0; col < n; col++) {
          let maxRow = col;
          let maxVal = Math.abs(M[col][col]);
          for (let row = col + 1; row < n; row++) {
            const val = Math.abs(M[row][col]);
            if (val > maxVal) {
              maxVal = val;
              maxRow = row;
            }
          }

          if (maxVal < 1e-18) {
            continue;
          }

          if (maxRow !== col) {
            const tmp = M[col];
            M[col] = M[maxRow];
            M[maxRow] = tmp;
          }

          const pivot = M[col][col];
          for (let j = col; j <= n; j++) {
            M[col][j] /= pivot;
          }

          for (let row = 0; row < n; row++) {
            if (row !== col) {
              const factor = M[row][col];
              if (Math.abs(factor) > 0) {
                for (let j = col; j <= n; j++) {
                  M[row][j] -= factor * M[col][j];
                }
              }
            }
          }
        }

        const x = new Array(n).fill(0);
        for (let i = 0; i < n; i++) {
          x[i] = Number.isFinite(M[i][n]) ? M[i][n] : 0;
        }
        return x;
      }

      function runMnaPass(components, wires, switchOn, fuseBlown) {
        const nodeSet = new Set();
        components.forEach((c) => {
          nodeSet.add(c.n1);
          nodeSet.add(c.n2);
        });
        wires.forEach((w) => {
          nodeSet.add(w.n1);
          nodeSet.add(w.n2);
        });

        const nodeList = Array.from(nodeSet);
        if (nodeList.length === 0) {
          return { results: {}, wireResults: {}, mainCurrent: 0, fuseTriggered: false };
        }

        const primarySource = components.find((c) => c.type === "source");
        const refNode = primarySource ? primarySource.n2 : nodeList[0];

        const nonRefNodes = nodeList.filter((n) => n !== refNode);
        const nodeIndex = {};
        nonRefNodes.forEach((n, idx) => {
          nodeIndex[n] = idx;
        });

        const numNodes = nonRefNodes.length;
        const sources = components.filter((c) => c.type === "source");
        const numVS = sources.length;
        const size = numNodes + numVS;

        const A = Array.from({ length: size }, () => new Array(size).fill(0));
        const z = new Array(size).fill(0);

        for (let i = 0; i < numNodes; i++) {
          A[i][i] += 1e-12;
        }

        function stampConductance(nA, nB, G) {
          const iA = nodeIndex[nA];
          const iB = nodeIndex[nB];
          if (iA !== undefined) A[iA][iA] += G;
          if (iB !== undefined) A[iB][iB] += G;
          if (iA !== undefined && iB !== undefined) {
            A[iA][iB] -= G;
            A[iB][iA] -= G;
          }
        }

        wires.forEach((w) => {
          stampConductance(w.n1, w.n2, 1e5);
        });

        const compMeta = [];
        let vsCounter = 0;

        components.forEach((c) => {
          if (c.type === "source") {
            const vsIdx = numNodes + vsCounter;
            vsCounter += 1;
            const iPos = nodeIndex[c.n1];
            const iNeg = nodeIndex[c.n2];

            if (iPos !== undefined) {
              A[iPos][vsIdx] += 1;
              A[vsIdx][iPos] += 1;
            }
            if (iNeg !== undefined) {
              A[iNeg][vsIdx] -= 1;
              A[vsIdx][iNeg] -= 1;
            }
            const rInt = Math.max(Number(c.r) || 0, 1e-6);
            A[vsIdx][vsIdx] -= rInt;
            z[vsIdx] = Number(c.emf) || 0;

            compMeta.push({ comp: c, kind: "source", vsIdx, rEff: rInt });
          } else {
            let rEff = 100;
            if (c.type === "resistor" || c.type === "lamp") {
              rEff = Math.max(Number(c.R) || 10, 1e-6);
            } else if (c.type === "ammeter") {
              rEff = 1e-4;
            } else if (c.type === "voltmeter") {
              rEff = 1e8;
            } else if (c.type === "switch") {
              rEff = switchOn ? 1e-5 : 1e12;
            } else if (c.type === "fuse") {
              rEff = fuseBlown ? 1e12 : 1e-4;
            }
            stampConductance(c.n1, c.n2, 1 / rEff);
            compMeta.push({ comp: c, kind: "passive", rEff });
          }
        });

        const sol = solveLinearSystem(A, z);

        function getVoltage(nodeId) {
          if (nodeId === refNode) return 0;
          const idx = nodeIndex[nodeId];
          return idx !== undefined ? sol[idx] : 0;
        }

        const results = {};
        let fuseTriggered = false;
        let mainCurrent = 0;

        compMeta.forEach((m) => {
          const c = m.comp;
          const v1 = getVoltage(c.n1);
          const v2 = getVoltage(c.n2);
          let vDrop = v1 - v2;
          let current = 0;
          let power = 0;

          if (m.kind === "source") {
            current = -sol[m.vsIdx];
            if (Math.abs(current) < 1e-8) current = 0;
            vDrop = v1 - v2;
            power = Math.abs(vDrop * current);
            if (c.id === (primarySource && primarySource.id)) {
              mainCurrent = current;
            }
          } else {
            current = vDrop / m.rEff;
            if (Math.abs(current) < 1e-8) current = 0;
            if (Math.abs(vDrop) < 1e-8) vDrop = 0;
            power = Math.abs(vDrop * current);

            if (c.type === "fuse" && !fuseBlown && Math.abs(current) > FUSE_LIMIT) {
              fuseTriggered = true;
            }
          }

          results[c.id] = {
            id: c.id,
            type: c.type,
            label: c.label,
            R: m.kind === "source" ? (Number(c.r) || 0) : m.rEff,
            V: vDrop,
            I: current,
            P: power
          };
        });

        const wireResults = {};
        wires.forEach((w) => {
          const v1 = getVoltage(w.n1);
          const v2 = getVoltage(w.n2);
          let cur = (v1 - v2) * 1e5;
          if (Math.abs(cur) < 1e-8) cur = 0;
          wireResults[w.id] = cur;
        });

        return { results, wireResults, mainCurrent, fuseTriggered };
      }

      function solve(circuitState) {
        const { components, wires, switchOn, fuseBlown } = circuitState;
        let pass = runMnaPass(components, wires, switchOn, fuseBlown);
        let actualFuseBlown = fuseBlown;

        if (pass.fuseTriggered && !fuseBlown) {
          actualFuseBlown = true;
          pass = runMnaPass(components, wires, switchOn, true);
        }

        const diagnostics = {
          fuseBlown: actualFuseBlown,
          ammeterParallel: false,
          voltmeterSeries: false,
          openCircuit: false
        };

        const ammeters = components.filter((c) => c.type === "ammeter");
        ammeters.forEach((am) => {
          const res = pass.results[am.id];
          if (res && Math.abs(res.I) > FUSE_LIMIT) {
            diagnostics.ammeterParallel = true;
          }
        });

        if (actualFuseBlown && ammeters.length > 0) {
          const testIntact = runMnaPass(components, wires, switchOn, false);
          ammeters.forEach((am) => {
            if (testIntact.results[am.id] && Math.abs(testIntact.results[am.id].I) > FUSE_LIMIT) {
              diagnostics.ammeterParallel = true;
            }
          });
        }

        // Deteksi amperemeter paralel melalui kesamaan pasangan simpul listrik (net equivalence)
        if (ammeters.length > 0) {
          const parent = {};
          const findNet = (x) => {
            if (!parent[x]) parent[x] = x;
            if (parent[x] !== x) parent[x] = findNet(parent[x]);
            return parent[x];
          };
          const unionNet = (a, b) => {
            const ra = findNet(a);
            const rb = findNet(b);
            if (ra !== rb) parent[ra] = rb;
          };
          wires.forEach((w) => unionNet(w.n1, w.n2));
          components.forEach((c) => {
            if ((c.type === "switch" && switchOn) || (c.type === "fuse" && !actualFuseBlown)) {
              unionNet(c.n1, c.n2);
            }
          });

          ammeters.forEach((am) => {
            const a1 = findNet(am.n1);
            const a2 = findNet(am.n2);
            if (a1 === a2) return;
            const acrossOther = components.some((other) => {
              if (other.id === am.id || other.type === "ammeter" || other.type === "switch" || other.type === "fuse") {
                return false;
              }
              const o1 = findNet(other.n1);
              const o2 = findNet(other.n2);
              return (a1 === o1 && a2 === o2) || (a1 === o2 && a2 === o1);
            });
            if (acrossOther) {
              diagnostics.ammeterParallel = true;
            }
          });
        }

        const voltmeters = components.filter((c) => c.type === "voltmeter");
        const loads = components.filter((c) => c.type === "resistor" || c.type === "lamp");
        if (switchOn && !actualFuseBlown && voltmeters.length > 0 && loads.length > 0) {
          const mainI = Math.abs(pass.mainCurrent);
          const loadHasZeroCurrent = loads.every((ld) => pass.results[ld.id] && Math.abs(pass.results[ld.id].I) < 1e-4);
          const vmHasVoltage = voltmeters.some((vm) => pass.results[vm.id] && Math.abs(pass.results[vm.id].V) > 0.5);
          if (mainI < 1e-4 && loadHasZeroCurrent && vmHasVoltage) {
            diagnostics.voltmeterSeries = true;
          }
        }

        if (!switchOn || actualFuseBlown || Math.abs(pass.mainCurrent) < 1e-6) {
          diagnostics.openCircuit = true;
        }

        return {
          results: pass.results,
          wireResults: pass.wireResults,
          mainCurrent: pass.mainCurrent,
          fuseBlown: actualFuseBlown,
          diagnostics
        };
      }

      return { solve, FUSE_LIMIT };
    })();
