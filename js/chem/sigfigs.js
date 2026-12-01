/* Catalyst — significant figures engine.
 * Works on decimal digit strings (not binary floats) so rounding is exact.
 * Rounding convention: round half up (5 or more rounds up) on the decimal value as written. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;

  /** Parse a numeric string while preserving written precision. */
  function parse(str) {
    const s = U.cleanNumberString(str);
    if (/,/.test(s)) return { ok: false, error: 'Remove commas — write 1500 or 1.5e3 instead of 1,500.' };
    const m = s.match(/^([+-]?)(\d*)(\.?)(\d*)(?:[eE]([+-]?\d+))?$/);
    if (!m || (m[2] === '' && m[4] === '')) return { ok: false, error: 'Enter a number such as 0.04050, 1500, 2.300 or 1.50e3.' };
    return { ok: true, neg: m[1] === '-', int: m[2], point: m[3] === '.', frac: m[4], exp: m[5] ? parseInt(m[5], 10) : 0, sci: m[5] != null, raw: String(str).trim() };
  }

  /** Count significant figures and classify every digit. */
  function count(str) {
    const p = parse(str);
    if (!p.ok) return p;
    const digits = (p.int + p.frac).split('');
    const firstNZ = digits.findIndex((d) => d !== '0');
    let lastNZ = -1; for (let i = digits.length - 1; i >= 0; i--) if (digits[i] !== '0') { lastNZ = i; break; }
    const kinds = digits.map((d, i) => {
      if (firstNZ === -1) return 'zero';
      if (i < firstNZ) return 'leading';
      if (d !== '0') return 'nonzero';
      if (i < lastNZ) return 'captive';
      return p.point ? 'trailing-decimal' : 'trailing-ambiguous';
    });
    const tally = { nonzero: 0, captive: 0, leading: 0, 'trailing-decimal': 0, 'trailing-ambiguous': 0, zero: 0 };
    kinds.forEach((k) => tally[k]++);
    let n = tally.nonzero + tally.captive + tally['trailing-decimal'];
    let isZero = false;
    if (firstNZ === -1) { isZero = true; n = p.point && p.frac.length ? p.frac.length : 1; }
    const amb = tally['trailing-ambiguous'];
    // display chars with classification
    const chars = [];
    p.int.split('').forEach((d, i) => chars.push({ ch: d, kind: kinds[i] }));
    if (p.point) chars.push({ ch: '.', kind: 'point' });
    p.frac.split('').forEach((d, i) => chars.push({ ch: d, kind: kinds[p.int.length + i] }));

    const why = [];
    if (p.sci) why.push('In scientific notation only the digits of the coefficient count; the power of ten just places the decimal point.');
    if (tally.nonzero) why.push(tally.nonzero + ' non-zero digit' + (tally.nonzero > 1 ? 's' : '') + ' — non-zero digits are always significant.');
    if (tally.captive) why.push(tally.captive + ' captive zero' + (tally.captive > 1 ? 's' : '') + ' — zeros between non-zero digits are significant.');
    if (tally.leading) why.push(tally.leading + ' leading zero' + (tally.leading > 1 ? 's' : '') + ' — leading zeros only locate the decimal point, so they are not significant.');
    if (tally['trailing-decimal']) why.push(tally['trailing-decimal'] + ' trailing zero' + (tally['trailing-decimal'] > 1 ? 's' : '') + ' with a decimal point — significant, because they show the measured precision.');
    if (amb) why.push(amb + ' trailing zero' + (amb > 1 ? 's' : '') + ' in a whole number without a decimal point — ambiguous. Counted as not significant here; the number could have between ' + n + ' and ' + (n + amb) + ' significant figures. Use scientific notation to show the intended precision.');
    if (isZero) why.push('The value is zero. Conventions for zero vary; Catalyst counts the zeros written after the decimal point.');

    return { ok: true, parsed: p, count: n, min: n, max: n + amb, ambiguous: amb > 0, isZero, chars, tally, why, place: lsdPlace(p) };
  }

  /** Power of ten of the least significant (last significant) digit. */
  function lsdPlace(p) {
    if (p.point) return -p.frac.length + p.exp;
    const d = p.int; let last = -1;
    for (let i = d.length - 1; i >= 0; i--) if (d[i] !== '0') { last = i; break; }
    if (last === -1) return p.exp;
    return d.length - 1 - last + p.exp;
  }

  /** Digit string D (no leading zeros) and exponent e of first digit, from a parsed string. */
  function toDE(p) {
    const digits = p.int + p.frac;
    const first = digits.search(/[1-9]/);
    if (first === -1) return { D: '0', e: 0, zero: true };
    const D = digits.slice(first).replace(/0+$/, '') || '0';
    const e = p.int.length - 1 - first + p.exp;
    return { D, e, zero: false };
  }
  function numToDE(x) {
    if (x === 0 || !isFinite(x)) return { D: '0', e: 0, zero: true, neg: false };
    const p = parse(Math.abs(x).toPrecision(15));
    const de = toDE(p);
    de.neg = x < 0;
    return de;
  }

  function roundDigits(D, e, n) {
    if (D.length <= n) return { D: D.padEnd(n, '0'), e };
    const head = D.slice(0, n).split('').map(Number);
    if (+D[n] >= 5) {
      let i = n - 1;
      while (i >= 0) { head[i]++; if (head[i] < 10) break; head[i] = 0; i--; }
      if (i < 0) { head.unshift(1); head.pop(); e++; }
    }
    return { D: head.join(''), e };
  }

  /** Build display forms for n significant digits D at exponent e. */
  function format(D, e, n, neg) {
    const sign = neg ? '−' : '';
    const signTxt = neg ? '-' : '';
    const mant = D[0] + (n > 1 ? '.' + D.slice(1, n) : '');
    let fixed;
    if (e >= 0) {
      if (e >= n - 1) fixed = D.slice(0, n) + '0'.repeat(e - (n - 1));
      else fixed = D.slice(0, e + 1) + '.' + D.slice(e + 1, n);
    } else fixed = '0.' + '0'.repeat(-e - 1) + D.slice(0, n);
    const fixedClear = (e < n - 1 || (e === n - 1 && D[n - 1] !== '0'));
    const preferSci = !fixedClear || e < -4 || e > 9;
    const sciHtml = sign + U.sciHTML(mant, e);
    const sciText = signTxt + mant + (e ? ' × 10^' + e : '');
    return {
      n, mantissa: mant, exp: e, fixed: signTxt + fixed, sciText,
      html: preferSci ? sciHtml : sign + fixed,
      text: preferSci ? sciText : signTxt + fixed,
      sciHtml, preferSci, ambiguousFixed: !fixedClear,
      value: parseFloat(signTxt + mant + 'e' + e)
    };
  }

  /** Round a numeric string (or number) to n significant figures. */
  function roundSig(input, n) {
    let de, neg;
    if (typeof input === 'number') { de = numToDE(input); neg = de.neg; }
    else { const p = parse(input); if (!p.ok) return p; de = toDE(p); neg = p.neg; }
    n = Math.max(1, Math.floor(n));
    if (de.zero) return Object.assign(format('0'.repeat(n), 0, n, false), { ok: true, zero: true, html: '0', text: '0', fixed: '0' });
    const r = roundDigits(de.D, de.e, n);
    const out = format(r.D, r.e, n, neg);
    out.ok = true;
    out.dropped = de.D.length > n ? de.D[n] : null; // first dropped digit (for explanations)
    out.roundedUp = out.dropped != null && +out.dropped >= 5;
    return out;
  }

  /** Round a number to a decimal place (power of ten), e.g. place = -1 -> tenths. */
  function roundPlace(x, place) {
    const de = numToDE(x);
    if (de.zero) return zeroAt(place);
    const n = de.e - place + 1;
    if (n <= 0) {
      if (n === 0 && +de.D[0] >= 5) { const o = format('1', place, 1, de.neg); o.ok = true; o.sf = 1; return o; }
      return zeroAt(place);
    }
    let r = roundDigits(de.D, de.e, n), nn = n;
    if (r.e > de.e) { r.D += '0'; nn = n + 1; }
    const o = format(r.D, r.e, nn, de.neg);
    o.ok = true; o.sf = nn;
    return o;
  }
  function zeroAt(place) {
    const s = place < 0 ? '0.' + '0'.repeat(-place) : '0';
    return { ok: true, zero: true, n: 0, sf: 0, html: s, text: s, fixed: s, value: 0, sciHtml: s, exp: 0 };
  }

  const placeName = (p) => {
    const names = { '3': 'thousands', '2': 'hundreds', '1': 'tens', '0': 'ones', '-1': 'tenths', '-2': 'hundredths', '-3': 'thousandths', '-4': 'ten-thousandths', '-5': 'hundred-thousandths', '-6': 'millionths' };
    return names[String(p)] || ('10' + U.supNum(p) + ' place');
  };
  const orderOf = (v) => (v === 0 ? 0 : Math.floor(Math.log10(Math.abs(v)) + 1e-12));

  // ---------- expression calculator with sig-fig tracking ----------
  function tokenize(expr) {
    let s = U.plainDigits(String(expr)).replace(/−/g, '-').replace(/÷/g, '/');
    s = s.replace(/\s*[×xX*]\s*10\s*(\^|\*\*)\s*([+-]?\d+)/g, 'e$2');
    s = s.replace(/[×xX]/g, '*');
    const toks = []; let i = 0;
    while (i < s.length) {
      const ch = s[i];
      if (/\s/.test(ch)) { i++; continue; }
      const m = s.slice(i).match(/^(\d+\.?\d*|\.\d+)([eE][+-]?\d+)?/);
      if (m) { toks.push({ t: 'num', v: m[0] }); i += m[0].length; continue; }
      if ('+-*/()'.indexOf(ch) !== -1) { toks.push({ t: ch }); i++; continue; }
      throw new Error('Unexpected character "' + ch + '". Use numbers with + − × ÷ and parentheses.');
    }
    return toks;
  }

  function evaluate(expr) {
    const toks = tokenize(expr);
    if (!toks.length) throw new Error('Enter a calculation such as 4.56 * 1.4 or 12.11 + 0.3 + 1.245');
    let pos = 0; const steps = []; const leaves = [];
    const peek = () => toks[pos];
    function leaf(raw) {
      const c = count(raw);
      if (!c.ok) throw new Error(c.error);
      const node = { kind: 'num', raw, value: parseFloat(U.cleanNumberString(raw)), sf: c.count, place: c.place, ambiguous: c.ambiguous, text: raw };
      leaves.push(node);
      return node;
    }
    function primary() {
      const t = peek();
      if (!t) throw new Error('The expression ends too early.');
      if (t.t === 'num') { pos++; return leaf(t.v); }
      if (t.t === '(') { pos++; const v = add(); if (!peek() || peek().t !== ')') throw new Error('Missing closing parenthesis.'); pos++; return Object.assign({}, v, { text: '(' + v.text + ')' }); }
      if (t.t === '-') { pos++; const v = primary(); return Object.assign({}, v, { value: -v.value, text: '−' + v.text }); }
      throw new Error('Unexpected "' + t.t + '".');
    }
    function mul() {
      let a = primary();
      while (peek() && (peek().t === '*' || peek().t === '/')) {
        const op = toks[pos++].t; const b = primary();
        if (op === '/' && b.value === 0) throw new Error('Division by zero.');
        const value = op === '*' ? a.value * b.value : a.value / b.value;
        const sf = Math.min(a.sf, b.sf);
        const node = { kind: 'mul', value, sf, place: orderOf(value) - sf + 1, text: a.text + (op === '*' ? ' × ' : ' ÷ ') + b.text };
        steps.push({ type: op === '*' ? 'multiplication' : 'division', a, b, node, rule: 'For ' + (op === '*' ? 'multiplication' : 'division') + ', keep the fewest significant figures: ' + a.text + ' has ' + a.sf + ', ' + b.text + ' has ' + b.sf + ' → ' + sf + ' significant figure' + (sf > 1 ? 's' : '') + '.' });
        a = node;
      }
      return a;
    }
    function add() {
      let a = mul();
      while (peek() && (peek().t === '+' || peek().t === '-')) {
        const op = toks[pos++].t; const b = mul();
        const value = op === '+' ? a.value + b.value : a.value - b.value;
        const place = Math.max(a.place, b.place);
        const sf = value === 0 ? 0 : orderOf(value) - place + 1;
        const node = { kind: 'add', value, sf, place, text: a.text + (op === '+' ? ' + ' : ' − ') + b.text };
        steps.push({ type: op === '+' ? 'addition' : 'subtraction', a, b, node, rule: 'For ' + (op === '+' ? 'addition' : 'subtraction') + ', keep the least precise decimal place: ' + a.text + ' is precise to the ' + placeName(a.place) + ', ' + b.text + ' to the ' + placeName(b.place) + ' → round to the ' + placeName(place) + '.' });
        a = node;
      }
      return a;
    }
    const root = add();
    if (pos < toks.length) throw new Error('Unexpected "' + toks[pos].t + '" — check the operators.');
    let final;
    if (root.kind === 'add') final = roundPlace(root.value, root.place);
    else final = roundSig(root.value, root.sf);
    return { root, steps, leaves, final, raw: root.value };
  }

  C.sigfigs = { parse, count, roundSig, roundPlace, evaluate, placeName, lsdPlace, orderOf };
})();
