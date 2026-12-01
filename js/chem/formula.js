/* Catalyst — chemical formula parsing, molar mass, empirical formulas and equation balancing. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;
  const E = C.elements;

  // ---------------- formula parsing ----------------
  function parseFormula(input) {
    const raw = String(input == null ? '' : input).trim();
    let s = U.normalizeFormulaInput(raw).replace(/\s+/g, '');
    if (!s) return { ok: false, error: 'Enter a chemical formula, e.g. H2O, Ca(OH)2 or CuSO4·5H2O.' };
    let state = null;
    const sm = s.match(/\((s|l|g|aq)\)$/);
    if (sm) { state = sm[1]; s = s.slice(0, -sm[0].length); }
    if (/^e(\^?-|\{-\}|\^1-)$/.test(s)) {
      return { ok: true, raw, formula: 'e^-', counts: {}, order: [], charge: -1, electron: true, state };
    }
    let charge = 0, m;
    if ((m = s.match(/\^(\d*)([+-])$/))) { charge = (m[1] ? parseInt(m[1], 10) : 1) * (m[2] === '-' ? -1 : 1); s = s.slice(0, -m[0].length); }
    else if ((m = s.match(/\^([+-])(\d*)$/))) { charge = (m[2] ? parseInt(m[2], 10) : 1) * (m[1] === '-' ? -1 : 1); s = s.slice(0, -m[0].length); }
    else if ((m = s.match(/\{(\d*)([+-])\}$/))) { charge = (m[1] ? parseInt(m[1], 10) : 1) * (m[2] === '-' ? -1 : 1); s = s.slice(0, -m[0].length); }
    else if ((m = s.match(/[A-Za-z)\]\d]([+]+|[-]+)$/))) { charge = m[1].length * (m[1][0] === '-' ? -1 : 1); s = s.slice(0, -m[1].length); }

    const counts = {}; const order = [];
    const add = (sym, n) => { if (!(sym in counts)) { counts[sym] = 0; order.push(sym); } counts[sym] += n; };
    const parts = s.split(/[·•*]|\.(?=\d|[A-Z])/);
    try {
      parts.forEach((part) => {
        if (!part) throw new Error('Empty part in hydrate/adduct notation.');
        let mult = 1; const cm = part.match(/^(\d+)(.+)$/);
        if (cm) { mult = parseInt(cm[1], 10); part = cm[2]; }
        const grp = parseGroup(part);
        grp.order.forEach((sym) => add(sym, grp.counts[sym] * mult));
      });
    } catch (e) { return { ok: false, error: e.message }; }
    if (!order.length) return { ok: false, error: 'No elements found in "' + raw + '".' };
    return { ok: true, raw, formula: s + (charge ? '^' + Math.abs(charge) + (charge > 0 ? '+' : '-') : ''), counts, order, charge, state };
  }

  function parseGroup(str) {
    let pos = 0;
    function num() { const m = str.slice(pos).match(/^\d+/); if (!m) return 1; pos += m[0].length; const n = parseInt(m[0], 10); if (n === 0) throw new Error('Subscripts cannot be zero.'); return n; }
    function seq(depth) {
      const counts = {}; const order = [];
      const add = (sym, n) => { if (!(sym in counts)) { counts[sym] = 0; order.push(sym); } counts[sym] += n; };
      while (pos < str.length) {
        const ch = str[pos];
        if (ch === '(' || ch === '[') {
          pos++;
          const inner = seq(depth + 1);
          const close = str[pos];
          if (close !== ')' && close !== ']') throw new Error('Missing closing bracket in "' + str + '".');
          pos++;
          const n = num();
          inner.order.forEach((sym) => add(sym, inner.counts[sym] * n));
        } else if (ch === ')' || ch === ']') {
          if (depth === 0) throw new Error('Unmatched "' + ch + '" in "' + str + '".');
          return { counts, order };
        } else if (/[A-Z]/.test(ch)) {
          let sym = ch; pos++;
          if (pos < str.length && /[a-z]/.test(str[pos])) {
            const two = ch + str[pos];
            if (E.bySym[two]) { sym = two; pos++; }
            else if (!E.bySym[ch]) throw new Error('Unknown element "' + two + '".');
          }
          if (!E.bySym[sym]) throw new Error('Unknown element "' + sym + '".');
          add(sym, num());
        } else if (/[a-z]/.test(ch)) {
          throw new Error('Element symbols start with a capital letter — check "' + str.slice(Math.max(0, pos - 1), pos + 2) + '".');
        } else {
          throw new Error('Unexpected character "' + ch + '" in "' + str + '".');
        }
      }
      if (depth > 0) throw new Error('Missing closing bracket in "' + str + '".');
      return { counts, order };
    }
    return seq(0);
  }

  function molarMass(input) {
    const p = typeof input === 'string' ? parseFormula(input) : input;
    if (!p.ok) return p;
    let total = 0;
    const rows = p.order.map((sym) => {
      const el = E.bySym[sym];
      const sub = el.mass * p.counts[sym];
      total += sub;
      return { sym, name: el.name, count: p.counts[sym], mass: el.mass, subtotal: sub, radioactive: el.radioactive };
    });
    rows.forEach((r) => (r.pct = total ? (r.subtotal / total) * 100 : 0));
    return { ok: true, parsed: p, total, rows };
  }

  /** What entity do we count for this substance? */
  function entityFor(p) {
    if (!p || !p.ok) return 'particles';
    if (p.charge) return 'ions';
    const syms = p.order;
    if (syms.length === 1) return p.counts[syms[0]] === 1 ? 'atoms' : 'molecules';
    const hasMetal = syms.some((s) => E.bySym[s].metal);
    const ammonium = p.counts.N && p.counts.H && /NH4/.test(p.formula);
    if (hasMetal || ammonium) return 'formula units';
    return 'molecules';
  }

  // ---------------- empirical formula ----------------
  function empirical(rows, molar) {
    // rows: [{ sym, value }] value = grams or percent (same thing when assuming 100 g)
    const data = [];
    for (const r of rows) {
      const el = E.find(r.sym);
      if (!el) return { ok: false, error: 'Unknown element "' + r.sym + '".' };
      if (!(r.value > 0)) return { ok: false, error: 'Each amount must be a positive number.' };
      data.push({ sym: el.sym, name: el.name, value: r.value, mass: el.mass, mol: r.value / el.mass });
    }
    if (data.length < 2) return { ok: false, error: 'Enter at least two elements.' };
    const minMol = Math.min.apply(null, data.map((d) => d.mol));
    data.forEach((d) => (d.ratio = d.mol / minMol));
    let mult = 1;
    for (let k = 1; k <= 8; k++) {
      if (data.every((d) => Math.abs(d.ratio * k - Math.round(d.ratio * k)) < 0.1 * Math.max(1, k / 2))) { mult = k; break; }
      if (k === 8) mult = 1;
    }
    data.forEach((d) => (d.whole = Math.max(1, Math.round(d.ratio * mult))));
    const formula = data.map((d) => d.sym + (d.whole > 1 ? d.whole : '')).join('');
    const mm = molarMass(formula);
    const out = { ok: true, data, mult, formula, empiricalMass: mm.total };
    if (molar > 0) {
      out.n = Math.max(1, Math.round(molar / mm.total));
      out.molecular = data.map((d) => d.sym + (d.whole * out.n > 1 ? d.whole * out.n : '')).join('');
      out.molarGiven = molar;
    }
    return out;
  }

  // ---------------- rational arithmetic (BigInt) ----------------
  const gcdB = (a, b) => { a = a < 0n ? -a : a; b = b < 0n ? -b : b; while (b) { const t = a % b; a = b; b = t; } return a; };
  const F = (n, d) => { d = d == null ? 1n : d; if (d < 0n) { n = -n; d = -d; } const g = gcdB(n, d) || 1n; return { n: n / g, d: d / g }; };
  const fsub = (a, b) => F(a.n * b.d - b.n * a.d, a.d * b.d);
  const fmul = (a, b) => F(a.n * b.n, a.d * b.d);
  const fdiv = (a, b) => F(a.n * b.d, a.d * b.n);
  const isZ = (a) => a.n === 0n;

  function nullspace(M) {
    const rows = M.length, cols = M[0].length;
    const A = M.map((r) => r.map((v) => F(BigInt(v))));
    const pivots = []; let r = 0;
    for (let c = 0; c < cols && r < rows; c++) {
      let p = -1; for (let i = r; i < rows; i++) if (!isZ(A[i][c])) { p = i; break; }
      if (p === -1) continue;
      [A[r], A[p]] = [A[p], A[r]];
      const pv = A[r][c];
      A[r] = A[r].map((v) => fdiv(v, pv));
      for (let i = 0; i < rows; i++) {
        if (i !== r && !isZ(A[i][c])) { const f = A[i][c]; A[i] = A[i].map((v, j) => fsub(v, fmul(f, A[r][j]))); }
      }
      pivots.push(c); r++;
    }
    const free = []; for (let c = 0; c < cols; c++) if (pivots.indexOf(c) === -1) free.push(c);
    const basis = free.map((f) => {
      const v = new Array(cols).fill(null).map(() => F(0n));
      v[f] = F(1n);
      pivots.forEach((pc, i) => { v[pc] = F(-A[i][f].n, A[i][f].d); });
      return v;
    });
    return basis;
  }
  function toIntegers(v) {
    let l = 1n; v.forEach((x) => { l = (l * x.d) / gcdB(l, x.d); });
    let ints = v.map((x) => (x.n * l) / x.d);
    let g = 0n; ints.forEach((x) => { g = gcdB(g, x); });
    if (g > 1n) ints = ints.map((x) => x / g);
    if (ints.length && ints.find((x) => x !== 0n) < 0n) ints = ints.map((x) => -x);
    return ints;
  }

  // ---------------- equation parsing & balancing ----------------
  function splitSide(side) {
    side = side.trim();
    if (!side) return [];
    if (/\s\+\s/.test(side)) return side.split(/\s+\+\s+/).map((x) => x.trim()).filter(Boolean);
    const out = []; let cur = '';
    for (let i = 0; i < side.length; i++) {
      const ch = side[i];
      if (ch === '+' && cur && i + 1 < side.length) {
        const prev = side[i - 1];
        const next = side[i + 1];
        const caretCharge = /\^\d*$/.test(cur);
        if (!caretCharge && prev !== '{' && /[A-Z(\[\d]/.test(next)) { out.push(cur.trim()); cur = ''; continue; }
        if (!caretCharge && next === 'e' && /^e(\^?-|$|\s|\()/.test(side.slice(i + 1))) { out.push(cur.trim()); cur = ''; continue; }
      }
      cur += ch;
    }
    if (cur.trim()) out.push(cur.trim());
    return out;
  }

  function parseEquation(eq) {
    const s = U.normalizeFormulaInput(String(eq || '')).replace(/⟶|→|⇒|=>|—>|–>|-+>/g, '->').replace(/⇌|<=>|<->|⇄/g, '->');
    const parts = s.split(/->|=/);
    if (parts.length !== 2) return { ok: false, error: 'Write one arrow between reactants and products, e.g. H2 + O2 -> H2O.' };
    const sides = parts.map(splitSide);
    if (!sides[0].length || !sides[1].length) return { ok: false, error: 'Both sides of the equation need at least one substance.' };
    const species = [];
    for (let si = 0; si < 2; si++) {
      for (const tok of sides[si]) {
        let coef = null; let f = tok;
        const cm = tok.match(/^(\d+)\s*(?=[A-Z(\[e])/);
        if (cm) { coef = parseInt(cm[1], 10); f = tok.slice(cm[0].length); }
        const p = parseFormula(f);
        if (!p.ok) return { ok: false, error: '"' + tok + '": ' + p.error };
        species.push({ side: si, text: f.trim(), userCoef: coef, parsed: p });
      }
    }
    return { ok: true, species };
  }

  function balance(eq) {
    const pe = parseEquation(eq);
    if (!pe.ok) return pe;
    const sp = pe.species;
    const elems = [];
    sp.forEach((x) => x.parsed.order.forEach((e) => { if (elems.indexOf(e) === -1) elems.push(e); }));
    const hasCharge = sp.some((x) => x.parsed.charge);
    const rowsLabels = elems.slice(); if (hasCharge) rowsLabels.push('charge');
    // element appearing on one side only -> impossible
    for (const el of elems) {
      const L = sp.some((x) => x.side === 0 && x.parsed.counts[el]);
      const R = sp.some((x) => x.side === 1 && x.parsed.counts[el]);
      if (!L || !R) return { ok: false, error: el + ' appears only on the ' + (L ? 'reactant' : 'product') + ' side, so the equation cannot be balanced. Check the formulas.', species: sp };
    }
    const M = rowsLabels.map((lab) => sp.map((x) => {
      const v = lab === 'charge' ? x.parsed.charge : (x.parsed.counts[lab] || 0);
      return x.side === 0 ? v : -v;
    }));
    const basis = nullspace(M);
    if (!basis.length) return { ok: false, error: 'No set of coefficients balances this equation. Check that every formula is correct and that no substance is missing.', species: sp };
    let coefs = null, multiple = basis.length > 1;
    if (basis.length === 1) {
      const ints = toIntegers(basis[0]);
      if (ints.every((x) => x > 0n)) coefs = ints;
    } else {
      let best = null;
      const k = Math.min(basis.length, 3);
      const ranges = []; const rec = (arr) => { if (arr.length === k) { ranges.push(arr.slice()); return; } for (let w = 1; w <= 4; w++) { arr.push(w); rec(arr); arr.pop(); } }; rec([]);
      for (const w of ranges) {
        const v = basis[0].map((_, j) => { let acc = F(0n); for (let b = 0; b < k; b++) acc = fsub(acc, fmul(F(BigInt(-w[b])), basis[b][j])); return acc; });
        const ints = toIntegers(v);
        if (ints.every((x) => x > 0n)) { const sum = ints.reduce((a, b) => a + b, 0n); if (!best || sum < best.sum) best = { ints, sum }; }
      }
      if (best) coefs = best.ints;
    }
    if (!coefs) return { ok: false, error: 'This equation cannot be balanced with positive whole-number coefficients. A substance may be on the wrong side or a formula may be incorrect.', species: sp };
    const c = coefs.map((x) => Number(x));
    sp.forEach((x, i) => (x.coef = c[i]));
    // atom tables
    const table = rowsLabels.map((lab) => {
      const get = (x) => (lab === 'charge' ? x.parsed.charge : (x.parsed.counts[lab] || 0));
      const before = [0, 1].map((side) => sp.filter((x) => x.side === side).reduce((a, x) => a + get(x), 0));
      const after = [0, 1].map((side) => sp.filter((x) => x.side === side).reduce((a, x) => a + get(x) * x.coef, 0));
      return { label: lab, before, after };
    });
    const userGave = sp.every((x) => x.userCoef != null) || sp.some((x) => x.userCoef != null);
    const userCorrect = userGave && sp.every((x, i) => (x.userCoef || 1) * 1 === c[i]);
    return { ok: true, species: sp, coefs: c, elements: rowsLabels, table, matrix: M, multiple, userGave, userCorrect, alreadyBalanced: c.every((v) => v === 1) };
  }

  function equationHTML(species, withCoef) {
    const side = (si) => species.filter((x) => x.side === si).map((x) => {
      const co = withCoef && x.coef > 1 ? '<span class="coef">' + x.coef + '</span>' : '';
      const st = x.parsed.state ? '' : '';
      return co + U.fHTML(x.text) + st;
    }).join(' + ');
    return side(0) + ' <span class="arrow">→</span> ' + side(1);
  }
  function equationText(species, withCoef) {
    const side = (si) => species.filter((x) => x.side === si).map((x) => (withCoef && x.coef > 1 ? x.coef : '') + x.text).join(' + ');
    return side(0) + ' → ' + side(1);
  }

  C.formula = { parse: parseFormula, molarMass, entityFor, empirical, balance, parseEquation, equationHTML, equationText };
})();
