/* Catalyst — scientific calculator expression parser (recursive descent, no eval). */
(function () {
  'use strict';
  const C = window.Catalyst;

  const CONSTS = {
    'π': Math.PI, pi: Math.PI, e: Math.E,
    NA: 6.02214076e23, R: 8.314462618, h: 6.62607015e-34, c: 299792458, k: 1.380649e-23, F: 96485.33212, qe: 1.602176634e-19
  };
  const FUNCS = ['asin', 'acos', 'atan', 'sinh', 'cosh', 'tanh', 'sin', 'cos', 'tan', 'log', 'ln', 'sqrt', '√', 'abs', 'exp', 'cbrt'];

  function tokenize(src) {
    const s = String(src).replace(/×/g, '*').replace(/÷/g, '/').replace(/−/g, '-').replace(/\s+/g, '');
    const toks = []; let i = 0;
    while (i < s.length) {
      const rest = s.slice(i);
      let m = rest.match(/^(\d+\.?\d*|\.\d+)(E[+-]?\d+)?/);
      if (m) { toks.push({ t: 'num', v: parseFloat(m[0].replace('E', 'e')) }); i += m[0].length; continue; }
      const fn = FUNCS.find((f) => rest.startsWith(f));
      if (fn) { toks.push({ t: 'fn', v: fn === '√' ? 'sqrt' : fn }); i += fn.length; continue; }
      if (rest.startsWith('Ans')) { toks.push({ t: 'ans' }); i += 3; continue; }
      const cn = Object.keys(CONSTS).sort((a, b) => b.length - a.length).find((k) => rest.startsWith(k));
      if (cn) { toks.push({ t: 'num', v: CONSTS[cn], c: cn }); i += cn.length; continue; }
      if ('+-*/^()!%²'.indexOf(s[i]) !== -1) { toks.push({ t: s[i] }); i++; continue; }
      throw new Error('Unrecognised input near "' + rest.slice(0, 6) + '"');
    }
    return toks;
  }

  function factorial(n) {
    if (n < 0 || !Number.isInteger(n)) throw new Error('Factorial needs a whole number ≥ 0.');
    if (n > 170) return Infinity;
    let r = 1; for (let i = 2; i <= n; i++) r *= i; return r;
  }

  function evaluate(src, opts) {
    opts = opts || {};
    const deg = opts.angle !== 'rad';
    const ans = opts.ans || 0;
    const toks = tokenize(src);
    // auto-close parentheses
    let depth = 0; toks.forEach((t) => { if (t.t === '(') depth++; if (t.t === ')') depth--; });
    if (depth < 0) throw new Error('Too many closing parentheses.');
    while (depth-- > 0) toks.push({ t: ')' });
    let pos = 0;
    const peek = () => toks[pos];
    const startsPrimary = (t) => t && (t.t === 'num' || t.t === 'fn' || t.t === '(' || t.t === 'ans');

    function expr() {
      let v = term();
      while (peek() && (peek().t === '+' || peek().t === '-')) { const op = toks[pos++].t; const r = term(); v = op === '+' ? v + r : v - r; }
      return v;
    }
    function term() {
      let v = unary();
      for (;;) {
        const t = peek();
        if (t && (t.t === '*' || t.t === '/')) { pos++; const r = unary(); if (t.t === '/' && r === 0) throw new Error('Cannot divide by zero.'); v = t.t === '*' ? v * r : v / r; }
        else if (startsPrimary(t)) { v = v * unary(); } // implicit multiplication: 2π, 3(4)
        else break;
      }
      return v;
    }
    function unary() {
      const t = peek();
      if (t && t.t === '-') { pos++; return -unary(); }
      if (t && t.t === '+') { pos++; return unary(); }
      return power();
    }
    function power() {
      const b = postfix();
      if (peek() && peek().t === '^') { pos++; const ex = unary(); return Math.pow(b, ex); }
      return b;
    }
    function postfix() {
      let v = primary();
      while (peek() && (peek().t === '!' || peek().t === '²' || peek().t === '%')) {
        const t = toks[pos++].t;
        if (t === '!') v = factorial(v); else if (t === '²') v = v * v; else v = v / 100;
      }
      return v;
    }
    function primary() {
      const t = toks[pos++];
      if (!t) throw new Error('Incomplete expression.');
      if (t.t === 'num') return t.v;
      if (t.t === 'ans') return ans;
      if (t.t === '(') { const v = expr(); if (!peek() || peek().t !== ')') throw new Error('Missing ")".'); pos++; return v; }
      if (t.t === 'fn') {
        let a;
        if (peek() && peek().t === '(') { pos++; a = expr(); if (!peek() || peek().t !== ')') throw new Error('Missing ")".'); pos++; }
        else a = postfix();
        return applyFn(t.v, a);
      }
      throw new Error('Unexpected "' + t.t + '".');
    }
    function applyFn(f, a) {
      const toR = (x) => (deg ? (x * Math.PI) / 180 : x);
      const fromR = (x) => (deg ? (x * 180) / Math.PI : x);
      const clean = (x) => (Math.abs(x) < 1e-13 ? 0 : x);
      switch (f) {
        case 'sin': return clean(Math.sin(toR(a)));
        case 'cos': return clean(Math.cos(toR(a)));
        case 'tan': { if (deg && Math.abs((((a % 180) + 180) % 180) - 90) < 1e-12) throw new Error('tan is undefined at 90° + k·180°.'); return clean(Math.tan(toR(a))); }
        case 'asin': if (a < -1 || a > 1) throw new Error('asin needs a value from −1 to 1.'); return fromR(Math.asin(a));
        case 'acos': if (a < -1 || a > 1) throw new Error('acos needs a value from −1 to 1.'); return fromR(Math.acos(a));
        case 'atan': return fromR(Math.atan(a));
        case 'sinh': return Math.sinh(a); case 'cosh': return Math.cosh(a); case 'tanh': return Math.tanh(a);
        case 'log': if (a <= 0) throw new Error('log needs a positive number.'); return Math.log10(a);
        case 'ln': if (a <= 0) throw new Error('ln needs a positive number.'); return Math.log(a);
        case 'sqrt': if (a < 0) throw new Error('Square root of a negative number is not real.'); return Math.sqrt(a);
        case 'cbrt': return Math.cbrt(a);
        case 'abs': return Math.abs(a);
        case 'exp': return Math.exp(a);
      }
      throw new Error('Unknown function ' + f);
    }
    const v = expr();
    if (pos < toks.length) throw new Error('Unexpected "' + (toks[pos].t === 'num' ? toks[pos].v : toks[pos].t) + '".');
    if (!isFinite(v)) throw new Error(isNaN(v) ? 'Result is undefined.' : 'Result is too large.');
    return v;
  }

  /** Format a calculator result: up to 12 significant digits, scientific notation when large/small. */
  function format(v) {
    if (v === 0) return { text: '0', html: '0' };
    const a = Math.abs(v);
    if (a >= 1e12 || a < 1e-6) {
      const [m, e] = v.toExponential(9).split('e');
      const mt = C.util.trimZeros(m);
      return { text: mt + 'E' + parseInt(e, 10), html: C.util.sciHTML(mt, parseInt(e, 10)) };
    }
    const t = String(parseFloat(v.toPrecision(12)));
    return { text: t, html: t };
  }

  C.calc = { evaluate, format, CONSTS };
})();
