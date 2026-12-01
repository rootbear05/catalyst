/* Catalyst — core utilities (escaping, formatting, DOM helpers) */
(function () {
  'use strict';
  const C = (window.Catalyst = window.Catalyst || {});

  const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
  const esc = (s) => String(s == null ? '' : s).replace(/[&<>"']/g, (c) => ESC[c]);

  const SUP_MAP = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '-': '⁻', '+': '⁺' };
  const SUB_MAP = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉' };
  const FROM_SUP = {}; Object.keys(SUP_MAP).forEach((k) => (FROM_SUP[SUP_MAP[k]] = k));
  const FROM_SUB = {}; Object.keys(SUB_MAP).forEach((k) => (FROM_SUB[SUB_MAP[k]] = k));

  /** Convert unicode super/subscript digits to plain ASCII. */
  function plainDigits(s) {
    return String(s).replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹⁻⁺]/g, (c) => FROM_SUP[c]).replace(/[₀₁₂₃₄₅₆₇₈₉]/g, (c) => FROM_SUB[c]);
  }
  /** Normalise a typed chemical formula: unicode sub/superscripts -> ASCII, superscript charges -> ^ notation. */
  function normalizeFormulaInput(s) {
    let out = String(s).trim();
    // superscript charge like SO₄²⁻ -> SO4^2-
    out = out.replace(/([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])/g, (m) => '^' + plainDigits(m));
    out = plainDigits(out);
    return out;
  }

  /**
   * Chemical formula to HTML with subscripts, superscript charges and state symbols.
   * Accepts: H2O, Ca(OH)2, SO4^2-, Fe^3+, CuSO4·5H2O, Na+, e^-, NaCl(aq), 2H2O
   */
  function fHTML(formula) {
    const s = normalizeFormulaInput(formula);
    let out = '';
    let i = 0;
    let prevTakesSub = false; // previous char allows subscript digits
    while (i < s.length) {
      const ch = s[i];
      // state symbols
      const st = s.slice(i).match(/^\((s|l|g|aq)\)/);
      if (st && i > 0) { out += '<span class="state">(' + st[1] + ')</span>'; i += st[0].length; prevTakesSub = false; continue; }
      if (ch === '^') {
        const m = s.slice(i + 1).match(/^(\d*[+-]|[+-]\d*)/);
        if (m) {
          let c = m[1];
          if (/^[+-]\d+$/.test(c)) c = c.slice(1) + c[0];
          if (c === '1+' || c === '1-') c = c[1];
          out += '<sup>' + esc(c.replace('-', '−')) + '</sup>';
          i += 1 + m[1].length; prevTakesSub = false; continue;
        }
      }
      if (ch === '{') {
        const m = s.slice(i).match(/^\{(\d*[+-])\}/);
        if (m) { out += '<sup>' + esc(m[1].replace('-', '−')) + '</sup>'; i += m[0].length; prevTakesSub = false; continue; }
      }
      if (/\d/.test(ch)) {
        let j = i; while (j < s.length && /[\d.]/.test(s[j]) && !(s[j] === '.' && !/\d/.test(s[j + 1] || ''))) j++;
        const num = s.slice(i, j);
        if (prevTakesSub) out += '<sub>' + num + '</sub>';
        else out += num;
        i = j; continue;
      }
      if ((ch === '+' || ch === '-') && prevTakesSub && (i === s.length - 1 || /[\s)]/.test(s[i + 1]) || s.slice(i + 1).match(/^\((s|l|g|aq)\)/))) {
        out += '<sup>' + (ch === '-' ? '−' : '+') + '</sup>'; i++; prevTakesSub = false; continue;
      }
      if (ch === '*' || ch === '·' || ch === '•') { out += '·'; i++; prevTakesSub = false; continue; }
      out += esc(ch);
      prevTakesSub = /[A-Za-z)\]]/.test(ch);
      i++;
    }
    return out;
  }

  /** Superscript HTML for an integer exponent. */
  const supNum = (n) => '<sup>' + String(n).replace('-', '−') + '</sup>';

  /** Format a mantissa/exponent pair as HTML scientific notation. */
  function sciHTML(mantissa, exp) {
    if (exp === 0) return esc(mantissa);
    return esc(mantissa) + ' × 10' + supNum(exp);
  }

  /** Readable string for a raw number (no sig-fig intent). Up to `digits` significant digits. */
  function fmt(x, digits) {
    digits = digits || 6;
    if (!isFinite(x)) return String(x);
    if (x === 0) return '0';
    const ax = Math.abs(x);
    if (ax >= 1e6 || ax < 1e-4) {
      const [m, e] = x.toExponential(digits - 1).split('e');
      return sciHTML(trimZeros(m), parseInt(e, 10));
    }
    return trimZeros(Number(x.toPrecision(digits)).toString());
  }
  /** Same as fmt but plain text (× 10^n). */
  function fmtText(x, digits) {
    return fmt(x, digits).replace(/<sup>(.*?)<\/sup>/g, '^$1').replace(/−/g, '-');
  }
  function trimZeros(m) {
    if (m.indexOf('.') === -1) return m;
    return m.replace(/\.?0+$/, '');
  }

  /** Parse a numeric user entry: supports 1.5e3, 1.5 x 10^3, 1.5×10^3, 1.5*10**3, superscripts. */
  function parseNumber(str) {
    if (str == null) return NaN;
    let s = plainDigits(String(str)).trim().replace(/\s+/g, '').replace(/−/g, '-');
    if (!s) return NaN;
    s = s.replace(/[×xX*]10(\^|\*\*)?([+-]?\d+)$/, 'e$2');
    if (!/^[+-]?(\d+\.?\d*|\.\d+)(e[+-]?\d+)?$/i.test(s)) return NaN;
    return parseFloat(s);
  }

  /** Strip a numeric string to the canonical form understood by sig-fig routines. */
  function cleanNumberString(str) {
    let s = plainDigits(String(str)).trim().replace(/\s+/g, '').replace(/−/g, '-');
    s = s.replace(/[×xX*]10(\^|\*\*)?([+-]?\d+)$/, 'e$2');
    return s;
  }

  // ---------- DOM helpers ----------
  const $ = (sel, root) => (root || document).querySelector(sel);
  const $$ = (sel, root) => Array.from((root || document).querySelectorAll(sel));

  function toast(msg) {
    const t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toast._t);
    toast._t = setTimeout(() => t.classList.remove('show'), 2400);
  }

  function todayKey(d) {
    d = d || new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  }

  /** Deterministic PRNG (mulberry32) */
  function rng(seed) {
    let a = seed >>> 0;
    return function () {
      a |= 0; a = (a + 0x6d2b79f5) | 0;
      let t = Math.imul(a ^ (a >>> 15), 1 | a);
      t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }
  const pick = (arr, r) => arr[Math.floor((r || Math.random)() * arr.length)];
  function shuffle(arr, r) {
    const a = arr.slice(); r = r || Math.random;
    for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; }
    return a;
  }
  function hashStr(s) { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }

  C.util = { esc, fHTML, sciHTML, supNum, fmt, fmtText, trimZeros, parseNumber, cleanNumberString, plainDigits, normalizeFormulaInput, $, $$, toast, todayKey, rng, pick, shuffle, hashStr, SUP_MAP, SUB_MAP };
})();
