/* Catalyst — electron configurations, orbital diagrams and quantum numbers. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;

  const ORDER = ['1s', '2s', '2p', '3s', '3p', '4s', '3d', '4p', '5s', '4d', '5p', '6s', '4f', '5d', '6p', '7s', '5f', '6d', '7p'];
  const L_OF = { s: 0, p: 1, d: 2, f: 3 };
  const CAP = { s: 2, p: 6, d: 10, f: 14 };
  const NOBLE = [2, 10, 18, 36, 54, 86, 118];

  // Ground-state configurations that differ from the simple Aufbau prediction (neutral atoms).
  const EXCEPTIONS = {
    24: { '4s': 1, '3d': 5 }, 29: { '4s': 1, '3d': 10 },
    41: { '5s': 1, '4d': 4 }, 42: { '5s': 1, '4d': 5 }, 44: { '5s': 1, '4d': 7 }, 45: { '5s': 1, '4d': 8 }, 46: { '5s': 0, '4d': 10 }, 47: { '5s': 1, '4d': 10 },
    57: { '4f': 0, '5d': 1 }, 58: { '4f': 1, '5d': 1 }, 64: { '4f': 7, '5d': 1 },
    78: { '6s': 1, '5d': 9 }, 79: { '6s': 1, '5d': 10 },
    89: { '5f': 0, '6d': 1 }, 90: { '5f': 0, '6d': 2 }, 91: { '5f': 2, '6d': 1 }, 92: { '5f': 3, '6d': 1 }, 93: { '5f': 4, '6d': 1 }, 96: { '5f': 7, '6d': 1 },
    103: { '6d': 0, '7p': 1 }
  };
  const EXC_REASON = {
    24: 'A half-filled 3d⁵ subshell is especially stable, so one 4s electron moves into 3d.',
    29: 'A completely filled 3d¹⁰ subshell is especially stable, so one 4s electron moves into 3d.',
    42: 'Like chromium, molybdenum favors a half-filled 4d⁵ subshell.',
    47: 'Like copper, silver favors a completely filled 4d¹⁰ subshell.',
    79: 'Like copper, gold favors a completely filled 5d¹⁰ subshell.',
    46: 'Palladium ends up with a completely filled 4d¹⁰ subshell and an empty 5s.'
  };

  const sub = (name) => ({ name, n: parseInt(name, 10), l: L_OF[name.slice(-1)], letter: name.slice(-1), cap: CAP[name.slice(-1)] });

  function aufbau(electrons) {
    const out = []; let left = electrons;
    for (const name of ORDER) {
      if (left <= 0) break;
      const s = sub(name); const e = Math.min(s.cap, left);
      out.push(Object.assign(s, { e })); left -= e;
    }
    return out;
  }
  function applyOverrides(cfg, ov) {
    const map = {}; cfg.forEach((s) => (map[s.name] = s.e));
    Object.keys(ov).forEach((k) => (map[k] = ov[k]));
    return ORDER.filter((n) => map[n] > 0).map((n) => Object.assign(sub(n), { e: map[n] }));
  }
  const totalE = (cfg) => cfg.reduce((a, s) => a + s.e, 0);

  /** Remove electrons for a cation: highest n first, then highest l within that n. */
  function ionize(cfg, k) {
    const c = cfg.map((s) => Object.assign({}, s));
    const removed = [];
    for (let i = 0; i < k; i++) {
      let best = null;
      c.forEach((s) => { if (s.e > 0 && (!best || s.n > best.n || (s.n === best.n && s.l > best.l))) best = s; });
      if (!best) break;
      best.e--; removed.push(best.name);
    }
    return { cfg: c.filter((s) => s.e > 0), removed };
  }

  const supE = (n) => String(n).split('').map((d) => U.SUP_MAP[d]).join('');
  function cfgText(cfg) { return cfg.map((s) => s.name + supE(s.e)).join(' '); }
  function cfgHTML(cfg) { return cfg.map((s) => s.name + '<sup>' + s.e + '</sup>').join(' '); }

  function nobleGasForm(cfg, electrons, isIon) {
    let core = 0;
    for (const z of NOBLE) if (z < electrons || (isIon && z === electrons)) core = z;
    if (!core) return null;
    const coreSet = {}; aufbau(core).forEach((s) => (coreSet[s.name] = s.e));
    const coreSym = C.elements.list[core - 1].sym;
    // remainder = subshells not completely contained in the core
    const rem = cfg.filter((s) => !(coreSet[s.name] && coreSet[s.name] === s.e && s.e === s.cap));
    const coreUsed = cfg.reduce((a, s) => a + (coreSet[s.name] && coreSet[s.name] === s.e && s.e === s.cap ? s.e : 0), 0);
    if (coreUsed !== core) return null; // core not fully present (unusual ion) — skip shorthand
    return { core: coreSym, coreZ: core, rem, text: '[' + coreSym + ']' + (rem.length ? ' ' + cfgText(rem) : ''), html: '[' + coreSym + ']' + (rem.length ? ' ' + cfgHTML(rem) : '') };
  }

  /** Orbital boxes using Hund's rule: singles (spin up) first, then pair (spin down). */
  function boxes(s) {
    const m = 2 * s.l + 1; const arr = new Array(m).fill(0);
    for (let k = 0; k < s.e; k++) arr[k % m]++;
    return arr.map((count, i) => ({ ml: -s.l + i, up: count >= 1, down: count >= 2 }));
  }

  /** Quantum numbers of the k-th electron (1-based) placed in subshell s (Hund filling, ml from −l upward, +½ first). */
  function qnFor(s, k) {
    const m = 2 * s.l + 1;
    if (k <= m) return { n: s.n, l: s.l, ml: -s.l + (k - 1), ms: '+½' };
    return { n: s.n, l: s.l, ml: -s.l + (k - m - 1), ms: '−½' };
  }

  /**
   * Full analysis of an element or ion.
   * @param Z atomic number, charge integer (e.g. +2, -1)
   */
  function analyze(Z, charge) {
    charge = charge || 0;
    const el = C.elements.list[Z - 1];
    if (!el) return { ok: false, error: 'Unknown element.' };
    const electrons = Z - charge;
    if (electrons < 0) return { ok: false, error: 'That charge removes more electrons than the atom has.' };
    if (charge < -4 || charge > 8) return { ok: false, error: 'Use a realistic ion charge (between 4− and 8+).' };
    const predicted = aufbau(Z);
    const exception = EXCEPTIONS[Z] ? applyOverrides(predicted, EXCEPTIONS[Z]) : null;
    let neutral = exception || predicted;
    let cfg = neutral, removed = [];
    if (charge > 0) { const r = ionize(neutral, charge); cfg = r.cfg; removed = r.removed; }
    else if (charge < 0) cfg = aufbau(electrons);
    const isIon = charge !== 0;
    const ng = electrons > 0 ? nobleGasForm(cfg, electrons, isIon) : null;
    const byShell = cfg.slice().sort((a, b) => a.n - b.n || a.l - b.l);
    const maxN = cfg.length ? Math.max.apply(null, cfg.map((s) => s.n)) : 0;
    const outer = cfg.filter((s) => s.n === maxN).reduce((a, s) => a + s.e, 0);
    const unpaired = cfg.reduce((a, s) => a + boxes(s).filter((b) => b.up && !b.down).length, 0);
    // last electron: last subshell in filling order
    const last = cfg[cfg.length - 1];
    const lastQN = last ? qnFor(last, last.e) : null;
    return {
      ok: true, el, Z, charge, electrons, cfg, predicted, exception: !!exception && !isIon, exceptionReason: EXC_REASON[Z] || 'Electron–electron repulsion and the close energies of these subshells make this arrangement lower in energy than the simple Aufbau prediction.',
      removed, text: cfgText(cfg), html: cfgHTML(cfg), byShellHTML: cfgHTML(byShell), byShell, noble: ng,
      outerShell: maxN, outerElectrons: outer, unpaired, magnetic: unpaired > 0 ? 'paramagnetic' : 'diamagnetic', last, lastQN,
      predicted_html: cfgHTML(predicted), predictedOnly: Z > 103
    };
  }

  /** Validate a set of quantum numbers. */
  function validate(n, l, ml, ms) {
    const issues = []; const ok = [];
    if (!Number.isInteger(n) || n < 1) issues.push('n must be a positive integer (1, 2, 3, …).'); else ok.push('n = ' + n + ' is a positive integer.');
    if (!Number.isInteger(l) || l < 0) issues.push('ℓ must be a whole number ≥ 0.');
    else if (Number.isInteger(n) && l > n - 1) issues.push('ℓ must be between 0 and n − 1. For n = ' + n + ', ℓ can be ' + range(0, n - 1).join(', ') + ' — so ℓ = ' + l + ' is not allowed.');
    else ok.push('ℓ = ' + l + ' is between 0 and n − 1 (' + (n - 1) + '), giving a ' + 'spdfghi'[l] + ' subshell.');
    if (!Number.isInteger(ml)) issues.push('mℓ must be an integer.');
    else if (Number.isInteger(l) && Math.abs(ml) > l) issues.push('mℓ must be between −ℓ and +ℓ. For ℓ = ' + l + ', mℓ can be ' + range(-l, l).join(', ') + '.');
    else if (Number.isInteger(l) && l >= 0) ok.push('mℓ = ' + ml + ' is between −' + l + ' and +' + l + '.');
    if (ms !== 0.5 && ms !== -0.5) issues.push('ms must be +½ or −½.'); else ok.push('ms = ' + (ms > 0 ? '+½' : '−½') + ' is a valid spin.');
    return { valid: issues.length === 0, issues, ok, subshell: issues.length === 0 ? n + 'spdfghi'[l] : null };
  }
  function range(a, b) { const r = []; for (let i = a; i <= b; i++) r.push(i); return r; }
  function allowed(n) {
    const rows = [];
    for (let l = 0; l < n; l++) rows.push({ l, name: n + 'spdfghi'[l], mls: range(-l, l), orbitals: 2 * l + 1, electrons: 2 * (2 * l + 1) });
    return { n, rows, orbitals: n * n, electrons: 2 * n * n };
  }

  /** Parse "Fe", "iron", "26", "Fe3+", "O2-", "Cl^-" into { Z, charge }. */
  function parseSpecies(q) {
    const s = U.normalizeFormulaInput(String(q || '')).replace(/\s+/g, '');
    if (!s) return null;
    let m = s.match(/^([A-Za-z]+|\d+)(?:\^?(\d*)([+-]))?$/);
    if (!m) return null;
    const el = C.elements.find(m[1]);
    if (!el) return null;
    const charge = m[3] ? (m[2] ? parseInt(m[2], 10) : 1) * (m[3] === '-' ? -1 : 1) : 0;
    return { Z: el.Z, charge };
  }

  C.electrons = { ORDER, CAP, analyze, validate, allowed, boxes, qnFor, parseSpecies, cfgHTML, cfgText, aufbau, EXCEPTIONS };
})();
