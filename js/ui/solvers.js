/* Catalyst — individual solver definitions.
 * Each solver: { id, title, cat, topic, desc, icon, examples, form(), compute(values, formEl), mount?(root) }
 * compute() returns { answer, summary, formula?, steps[], visual?, warnings?, answerNote? } or { error }. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util, UI = C.ui, SF = C.sigfigs, F = C.formula;
  const esc = U.esc;
  const NA = 6.02214076e23;
  const S = [];
  const def = (s) => S.push(s);

  // ---------- helpers ----------
  const input = (name, opts) => {
    opts = opts || {};
    return '<input id="f-' + name + '" name="' + name + '" class="input" type="' + (opts.type || 'text') + '"' +
      (opts.inputmode ? ' inputmode="' + opts.inputmode + '"' : '') + (opts.placeholder ? ' placeholder="' + esc(opts.placeholder) + '"' : '') +
      (opts.value != null ? ' value="' + esc(opts.value) + '"' : '') + (opts.min != null ? ' min="' + opts.min + '"' : '') + (opts.max != null ? ' max="' + opts.max + '"' : '') +
      (opts.step ? ' step="' + opts.step + '"' : '') + (opts.list ? ' list="' + opts.list + '"' : '') + ' autocomplete="off" autocapitalize="off" spellcheck="false"' + (opts.required ? ' required' : '') + '>';
  };
  const select = (name, options, value) => '<select id="f-' + name + '" name="' + name + '" class="input">' +
    options.map((o) => { const v = Array.isArray(o) ? o[0] : o, l = Array.isArray(o) ? o[1] : o; return '<option value="' + esc(v) + '"' + (String(v) === String(value) ? ' selected' : '') + '>' + l + '</option>'; }).join('') + '</select>';
  const fld = (name, label, control, hint) => UI.field('f-' + name, label, control, hint);
  const row = (...cols) => '<div class="form-row">' + cols.join('') + '</div>';
  const sfCount = (s) => { const c = SF.count(s); return c.ok && !c.isZero ? c.count : null; };
  const rnd = (x, sf) => (sf ? SF.roundSig(x, sf) : null);
  const num = (x) => U.fmt(x, 6);
  const err = (m) => ({ error: m });
  function parseVal(s, label) {
    const v = U.parseNumber(s);
    if (!isFinite(v)) return { e: 'Enter a number for ' + label + ' (e.g. 2.50, 1.5e3 or 6.02 × 10^23).' };
    return { v, sf: sfCount(s) };
  }
  function fmtFactor(v) {
    if (v === 1) return '1';
    const lg = Math.log10(v);
    if (Math.abs(lg - Math.round(lg)) < 1e-9 && Math.abs(lg) >= 4) return '10' + U.supNum(Math.round(lg));
    if (v >= 1e5 || v < 1e-3) return U.fmt(v, 9);
    return String(parseFloat(v.toPrecision(10)));
  }
  const sfNote = (sf, extra) => sf ? 'The measured value has <b>' + sf + '</b> significant figure' + (sf > 1 ? 's' : '') + (extra || '') + ', so the answer is rounded to ' + sf + '.' : '';

  // =====================================================================
  def({
    id: 'sigfigs', title: 'Significant Figures', cat: 'Measurement', topic: 'sig-figs', icon: 'sigma',
    desc: 'Count significant figures, see every digit classified, and round to any precision.',
    examples: [{ label: '0.04050', v: { num: '0.04050', n: '' } }, { label: '1500', v: { num: '1500', n: '' } }, { label: '8.376 → 3 sf', v: { num: '8.376', n: '3' } }, { label: '6.0221e23', v: { num: '6.0221e23', n: '3' } }],
    form: () => row(fld('num', 'Number', input('num', { placeholder: 'e.g. 0.006020 or 1.50 × 10^3', inputmode: 'decimal', required: true })), fld('n', 'Round to (optional)', input('n', { type: 'number', min: 1, max: 15, placeholder: 'sig figs', inputmode: 'numeric' }))),
    compute(v) {
      const c = SF.count(v.num);
      if (!c.ok) return err(c.error);
      const LABEL = { nonzero: 'non-zero', captive: 'captive zero', leading: 'leading zero', 'trailing-decimal': 'trailing zero (decimal shown)', 'trailing-ambiguous': 'trailing zero (ambiguous)', zero: 'zero', point: '' };
      const visual = '<div class="digits" aria-label="Digit classification">' + (c.parsed.neg ? '<span class="dg">−</span>' : '') + c.chars.map((ch) => '<span class="dg dg-' + ch.kind + '" title="' + LABEL[ch.kind] + '">' + ch.ch + '</span>').join('') + (c.parsed.sci ? '<span class="dg dg-exp">× 10' + U.supNum(c.parsed.exp) + '</span>' : '') + '</div>' +
        '<div class="dg-legend"><span><i class="dg-nonzero"></i>significant</span><span><i class="dg-captive"></i>captive zero</span><span><i class="dg-trailing-decimal"></i>trailing zero (counts)</span><span><i class="dg-leading"></i>not significant</span>' + (c.ambiguous ? '<span><i class="dg-trailing-ambiguous"></i>ambiguous</span>' : '') + '</div>';
      const countTxt = c.count + ' significant figure' + (c.count === 1 ? '' : 's');
      const steps = [
        { title: 'Identify the problem', body: 'Count the significant figures in <b>' + esc(v.num) + '</b>' + (v.n ? ' and round it to ' + v.n + ' significant figures.' : '.') },
        { title: 'Classify each digit', body: visual + '<ul>' + c.why.map((w) => '<li>' + w + '</li>').join('') + '</ul>' },
        { title: 'Count', body: 'Significant digits: <b>' + countTxt + '</b>' + (c.ambiguous ? ' (could be up to ' + c.max + ' if the trailing zeros were measured).' : '.') }
      ];
      let answer = countTxt, summary = c.why.join(' ');
      const n = parseInt(v.n, 10);
      if (n > 0) {
        if (c.isZero) return err('Zero cannot be rounded to significant figures.');
        const r = SF.roundSig(v.num, n);
        const sigDigits = c.chars.filter((x) => x.kind !== 'leading' && x.kind !== 'point' && x.kind !== 'zero').map((x) => x.ch).join('');
        steps.push({ title: 'Round to ' + n + ' significant figure' + (n > 1 ? 's' : ''), body: n >= c.count
          ? 'The number already has ' + c.count + ' significant figure' + (c.count > 1 ? 's' : '') + '. To show ' + n + ', add trailing zeros after the last digit (only if they were actually measured).'
          : 'Keep the first ' + n + ' significant digits: <b>' + sigDigits.slice(0, n) + '</b>|' + sigDigits.slice(n) + '. The first dropped digit is <b>' + r.dropped + '</b> → ' + (r.roundedUp ? '5 or more, so round the last kept digit <b>up</b>.' : 'less than 5, so the kept digits stay the same.') });
        steps.push({ title: 'Write the result', body: '<span class="big">' + r.html + '</span>' + (r.ambiguousFixed ? '<p>Written as a plain number (' + esc(r.fixed) + ') the trailing zeros would be ambiguous, so scientific notation shows the ' + n + ' significant figures clearly.</p>' : '') });
        answer = countTxt + ' &nbsp;→&nbsp; <b>' + r.html + '</b> <span class="muted">(' + n + ' s.f.)</span>';
        summary += ' Rounded to ' + n + ': first dropped digit ' + r.dropped + (r.roundedUp ? ' (≥ 5, round up)' : ' (< 5, keep)') + ' → ' + r.html + '.';
      }
      return { answer, summary, steps, visual: n > 0 ? '' : visual, warnings: c.ambiguous ? ['Trailing zeros without a decimal point are ambiguous. Write ' + esc(v.num) + ' in scientific notation to state the precision you mean.'] : [] };
    }
  });

  // =====================================================================
  def({
    id: 'sigcalc', title: 'Sig-Fig Calculator', cat: 'Measurement', topic: 'sig-figs', icon: 'calc',
    desc: 'Evaluate +, −, ×, ÷ expressions and round using the correct significant-figure rules.',
    examples: [{ label: '4.56 × 1.4', v: { expr: '4.56 * 1.4' } }, { label: '12.11 + 0.3 + 1.245', v: { expr: '12.11 + 0.3 + 1.245' } }, { label: '(12.5 − 2.31) ÷ 3.0', v: { expr: '(12.5 - 2.31) / 3.0' } }],
    form: () => fld('expr', 'Calculation', input('expr', { placeholder: 'e.g. 4.56 * 1.4  or  (12.5 - 2.31) / 3.0', required: true }), 'Use + − * / and parentheses. Enter measured values only — exact numbers don\'t limit precision.'),
    compute(v) {
      let ev; try { ev = SF.evaluate(v.expr); } catch (e) { return err(e.message); }
      const steps = [];
      steps.push({ title: 'Identify the problem', body: 'Evaluate <b>' + esc(v.expr) + '</b> and report it with the correct precision.' });
      steps.push({ title: 'Precision of each measured value', body: UI.table(['Number', 'Sig figs', 'Last significant place'], ev.leaves.map((l) => [esc(l.raw), l.sf + (l.ambiguous ? '*' : ''), SF.placeName(l.place)])) + (ev.leaves.some((l) => l.ambiguous) ? '<p class="tiny">* trailing zeros ambiguous — counted as not significant.</p>' : '') });
      ev.steps.forEach((s) => {
        steps.push({ title: s.type.charAt(0).toUpperCase() + s.type.slice(1) + ': ' + esc(s.node.text), body: '<p>' + s.rule + '</p><p>Unrounded result: <b>' + num(s.node.value) + '</b>' + (s.node.kind === 'add' ? ' (precise to the ' + SF.placeName(s.node.place) + ')' : ' (' + s.node.sf + ' sig figs)') + '. Keep guard digits — don\'t round yet.</p>' });
      });
      const last = ev.root;
      steps.push({ title: 'Round once at the end', body: 'Calculator value: ' + num(ev.raw) + '. ' + (last.kind === 'add' ? 'Round to the ' + SF.placeName(last.place) + '.' : last.kind === 'mul' ? 'Round to ' + last.sf + ' significant figure' + (last.sf > 1 ? 's' : '') + '.' : 'A single value keeps its own precision.') + '<div class="big">' + ev.final.html + '</div>' });
      const ruleSum = ev.steps.length ? ev.steps[ev.steps.length - 1].rule : 'A single measured value keeps its own significant figures.';
      return { answer: ev.final.html, answerNote: 'Calculator value: ' + num(ev.raw), summary: ruleSum, steps };
    }
  });

  // =====================================================================
  function unitOptions(cat) { return Object.keys(C.units.CATS[cat].units).map((k) => [k, k + ' — ' + C.units.CATS[cat].units[k].name]); }
  def({
    id: 'dimensional', title: 'Dimensional Analysis', cat: 'Measurement', topic: 'dimensional-analysis', icon: 'ruler',
    desc: 'Convert units with a full conversion-factor chain and visible unit cancellation.',
    examples: [{ label: '2.50 h → s', v: { val: '2.50', cat: 'time', from: 'h', to: 's' } }, { label: '750.0 mL → L', v: { val: '750.0', cat: 'volume', from: 'mL', to: 'L' } }, { label: '5.0 km → cm', v: { val: '5.0', cat: 'length', from: 'km', to: 'cm' } }, { label: '25.0 °C → K', v: { val: '25.0', cat: 'temperature', from: '°C', to: 'K' } }],
    form: () => row(fld('val', 'Starting value', input('val', { placeholder: 'e.g. 2.50', inputmode: 'decimal', required: true })), fld('cat', 'Quantity', select('cat', Object.keys(C.units.CATS).map((k) => [k, C.units.CATS[k].name]), 'mass'))) +
      row(fld('from', 'From unit', select('from', unitOptions('mass'), 'kg')), fld('to', 'To unit', select('to', unitOptions('mass'), 'g'))),
    mount(root) {
      const cat = U.$('#f-cat', root);
      cat.addEventListener('change', () => {
        const opts = unitOptions(cat.value);
        ['from', 'to'].forEach((n, i) => { const s = U.$('#f-' + n, root); s.innerHTML = opts.map((o) => '<option value="' + esc(o[0]) + '">' + o[1] + '</option>').join(''); s.selectedIndex = Math.min(i, opts.length - 1); });
      });
    },
    beforeFill(root, v) { if (v.cat) { const c = U.$('#f-cat', root); c.value = v.cat; c.dispatchEvent(new Event('change')); } },
    compute(v) {
      const res = C.units.convert(v.val, v.from, v.to);
      if (!res.ok) return err(res.error);
      const uName = (s) => C.units.CATS[res.cat].units[s].name;
      if (res.special) {
        const steps = [
          { title: 'Identify the problem', body: 'Convert <b>' + esc(v.val) + ' ' + res.from + '</b> to <b>' + res.to + '</b>.' },
          { title: 'Why not a conversion factor?', body: 'Temperature scales have different zero points, so they are related by formulas that include an added constant — not by a simple ratio.' }
        ];
        res.tempSteps.forEach((t) => steps.push({ title: 'Apply ' + t.formula, body: UI.eq(t.sub + ' = ' + num(t.result) + ' ' + t.unit) }));
        if (!res.tempSteps.length) steps.push({ title: 'Same unit', body: 'No conversion needed.' });
        const usesF = res.from === '°F' || res.to === '°F';
        steps.push({ title: 'Round', body: usesF ? 'The Fahrenheit formula multiplies by 9/5 (exact), so keep the ' + res.sf.count + ' significant figures of the measured value.' : 'Adding 273.15 (exact) is an addition, so keep the decimal place of the measured value (' + SF.placeName(res.sf.place) + ').' });
        return { answer: res.rounded.html + ' ' + res.to, answerNote: 'Unrounded: ' + num(res.value) + ' ' + res.to, formula: res.tempSteps.map((t) => t.formula).join(', then ') || '—', summary: (res.tempSteps.map((t) => t.sub + ' = ' + U.fmtText(t.result) + ' ' + t.unit).join('; ') || 'No conversion needed.'), steps };
      }
      const chain = res.steps;
      const equalities = chain.map((s) => (s.den.v === 1 ? '1 ' + s.den.u : fmtFactor(s.den.v) + ' ' + s.den.u) + ' = ' + fmtFactor(s.num.v) + ' ' + s.num.u + (s.approx ? ' (approx.)' : ''));
      const cancelHTML = (u, keep) => keep ? '<b>' + esc(u) + '</b>' : '<span class="cancel">' + esc(u) + '</span>';
      const setup = esc(v.val) + ' ' + cancelHTML(res.from, chain.length === 0) + chain.map((s, i) => ' × ' + UI.frac(fmtFactor(s.num.v) + ' ' + cancelHTML(s.num.u, i === chain.length - 1), fmtFactor(s.den.v) + ' ' + cancelHTML(s.den.u, false))).join('');
      const plainSetup = esc(v.val) + ' ' + esc(res.from) + chain.map((s) => ' × ' + UI.frac(fmtFactor(s.num.v) + ' ' + esc(s.num.u), fmtFactor(s.den.v) + ' ' + esc(s.den.u))).join('');
      const cancelled = [res.from].concat(chain.slice(0, -1).map((s) => s.num.u));
      const ans = res.rounded ? res.rounded.html : num(res.value);
      const steps = [
        { title: 'Starting quantity', body: '<b>' + esc(v.val) + ' ' + res.from + '</b> (' + uName(res.from) + ')' + (res.sf.ok ? ' — ' + res.sf.count + ' significant figure' + (res.sf.count > 1 ? 's' : '') + '.' : '.') },
        { title: 'Target unit', body: '<b>' + res.to + '</b> (' + uName(res.to) + ')' },
        { title: 'Conversion factors', body: chain.length ? '<ul>' + equalities.map((e) => '<li>' + e + '</li>').join('') + '</ul><p>Each equality can be written as a ratio equal to 1. Orient each so the unit to cancel is on the bottom.</p>' : 'The units are the same — no factor needed.' },
        { title: 'Set up the chain', body: UI.eq(plainSetup) },
        { title: 'Cancel units', body: UI.eq(setup) + '<p>' + (cancelled.length ? cancelled.map((u) => esc(u)).join(', ') + ' cancel' + (cancelled.length === 1 ? 's' : '') + '; <b>' + esc(res.to) + '</b> remains.' : '') + '</p>' },
        { title: 'Calculate', body: UI.eq(esc(v.val) + chain.map((s) => (s.num.v / s.den.v >= 1 ? ' × ' + fmtFactor(s.num.v / s.den.v) : ' ÷ ' + fmtFactor(s.den.v / s.num.v))).join('') + ' = ' + num(res.value) + ' ' + esc(res.to)) },
        { title: 'Final answer', body: '<div class="big">' + ans + ' ' + esc(res.to) + '</div><p>' + (res.sf.ok ? sfNote(res.sf.count) + ' Defined conversion factors are exact and do not limit precision.' : '') + (res.approx ? ' One factor is approximate, so the last digit may be uncertain.' : '') + '</p>' }
      ];
      return { answer: ans + ' ' + esc(res.to), answerNote: 'Unrounded: ' + num(res.value) + ' ' + esc(res.to), formula: plainSetup, summary: 'Multiply by conversion factors so ' + esc(res.from) + ' cancels and ' + esc(res.to) + ' remains. ' + (res.sf.ok ? 'Rounded to ' + res.sf.count + ' sig figs (factors are exact).' : ''), steps };
    }
  });

  // =====================================================================
  def({
    id: 'density', title: 'Density (ρ = m/V)', cat: 'Measurement', topic: 'dimensional-analysis', icon: 'flask',
    desc: 'Solve for density, mass or volume with unit conversion and significant figures.',
    examples: [{ label: 'ρ of 50.0 g in 63.4 mL', v: { solve: 'rho', m: '50.0', mu: 'g', V: '63.4', Vu: 'mL' } }, { label: 'm of 25.0 mL ethanol', v: { solve: 'm', rho: '0.789', V: '25.0', Vu: 'mL' } }, { label: 'V of 1.00 kg water', v: { solve: 'V', rho: '1.00', m: '1.00', mu: 'kg' } }],
    form: () => fld('solve', 'Solve for', select('solve', [['rho', 'Density ρ'], ['m', 'Mass m'], ['V', 'Volume V']], 'rho')) +
      row(fld('m', 'Mass', input('m', { inputmode: 'decimal', placeholder: 'mass' })), fld('mu', 'Mass unit', select('mu', ['g', 'kg', 'mg'], 'g'))) +
      row(fld('V', 'Volume', input('V', { inputmode: 'decimal', placeholder: 'volume' })), fld('Vu', 'Volume unit', select('Vu', ['mL', 'L', 'cm³'], 'mL'))) +
      fld('rho', 'Density (g/mL)', input('rho', { inputmode: 'decimal', placeholder: 'e.g. 0.789' }), 'Leave blank whichever quantity you are solving for.'),
    compute(v) {
      const toG = { g: 1, kg: 1000, mg: 0.001 }, toML = { mL: 1, L: 1000, 'cm³': 1 };
      const steps = [{ title: 'Identify the problem', body: 'Use <b>ρ = m / V</b> to find ' + ({ rho: 'the density', m: 'the mass', V: 'the volume' })[v.solve] + '.' }];
      const conv = [];
      let m, V, rho, sfs = [];
      if (v.solve !== 'm') { const p = parseVal(v.m, 'mass'); if (p.e) return err(p.e); m = p.v * toG[v.mu]; sfs.push(p.sf); if (v.mu !== 'g') conv.push(esc(v.m) + ' ' + v.mu + ' = ' + num(m) + ' g'); }
      if (v.solve !== 'V') { const p = parseVal(v.V, 'volume'); if (p.e) return err(p.e); V = p.v * toML[v.Vu]; sfs.push(p.sf); if (v.Vu === 'L') conv.push(esc(v.V) + ' L = ' + num(V) + ' mL'); if (v.Vu === 'cm³') conv.push('1 cm³ = 1 mL, so ' + esc(v.V) + ' cm³ = ' + num(V) + ' mL'); }
      if (v.solve !== 'rho') { const p = parseVal(v.rho, 'density'); if (p.e) return err(p.e); rho = p.v; sfs.push(p.sf); }
      if ((m != null && m <= 0) || (V != null && V <= 0) || (rho != null && rho <= 0)) return err('Mass, volume and density must be positive.');
      steps.push({ title: 'Given values', body: '<ul>' + (m != null ? '<li>m = ' + esc(v.m) + ' ' + v.mu + '</li>' : '') + (V != null ? '<li>V = ' + esc(v.V) + ' ' + v.Vu + '</li>' : '') + (rho != null ? '<li>ρ = ' + esc(v.rho) + ' g/mL</li>' : '') + '</ul>' });
      if (conv.length) steps.push({ title: 'Convert to g and mL', body: '<ul>' + conv.map((c) => '<li>' + c + '</li>').join('') + '</ul>' });
      const sf = sfs.every((x) => x) ? Math.min.apply(null, sfs) : null;
      let result, unit, formula, sub;
      if (v.solve === 'rho') { result = m / V; unit = 'g/mL'; formula = 'ρ = m / V'; sub = 'ρ = ' + num(m) + ' g ÷ ' + num(V) + ' mL'; }
      if (v.solve === 'm') { result = rho * V; unit = 'g'; formula = 'm = ρ × V'; sub = 'm = ' + num(rho) + ' g/mL × ' + num(V) + ' mL'; }
      if (v.solve === 'V') { result = m / rho; unit = 'mL'; formula = 'V = m / ρ'; sub = 'V = ' + num(m) + ' g ÷ ' + num(rho) + ' g/mL'; }
      steps.push({ title: 'Formula', body: UI.eq(formula) });
      steps.push({ title: 'Substitute and calculate', body: UI.eq(sub + ' = ' + num(result) + ' ' + unit) + '<p>Units: ' + (v.solve === 'rho' ? 'g ÷ mL = g/mL' : v.solve === 'm' ? '(g/mL) × mL = g (mL cancels)' : 'g ÷ (g/mL) = mL (g cancels)') + '.</p>' });
      const r = rnd(result, sf);
      steps.push({ title: 'Final answer', body: '<div class="big">' + (r ? r.html : num(result)) + ' ' + unit + '</div><p>' + (sf ? 'Multiplication/division → fewest significant figures among the inputs: ' + sf + '.' : '') + '</p>' });
      return { answer: (r ? r.html : num(result)) + ' ' + unit, answerNote: 'Unrounded: ' + num(result) + ' ' + unit, formula, summary: sub + ' = ' + num(result) + ' ' + unit + (sf ? ', rounded to ' + sf + ' sig figs.' : '.'), steps };
    }
  });

  // =====================================================================
  def({
    id: 'molarmass', title: 'Molar Mass & Composition', cat: 'Moles & formulas', topic: 'avogadros-number', icon: 'molecule',
    desc: 'Molar mass from any formula — parentheses and hydrates included — with mass-percent composition.',
    examples: [{ label: 'H2O', v: { f: 'H2O' } }, { label: 'Ca(OH)2', v: { f: 'Ca(OH)2' } }, { label: 'CuSO4·5H2O', v: { f: 'CuSO4·5H2O' } }, { label: 'C6H12O6', v: { f: 'C6H12O6' } }],
    form: () => fld('f', 'Chemical formula', input('f', { placeholder: 'e.g. Al2(SO4)3', required: true }), 'Case matters: Co is cobalt, CO is carbon monoxide. Hydrates: CuSO4·5H2O or CuSO4*5H2O.'),
    compute(v) {
      const mm = F.molarMass(v.f);
      if (!mm.ok) return err(mm.error);
      const fh = U.fHTML(mm.parsed.raw);
      const rows = mm.rows.map((r) => [r.sym + ' (' + r.name + ')', r.count, (r.radioactive ? '[' + r.mass + ']' : r.mass) + ' g/mol', r.count + ' × ' + r.mass + ' = ' + num(r.subtotal), r.pct.toFixed(2) + '%']);
      const tbl = UI.table(['Element', 'Atoms', 'Atomic mass', 'Subtotal (g/mol)', 'Mass %'], rows);
      const steps = [
        { title: 'Identify the problem', body: 'Find the molar mass of ' + fh + ' by adding the atomic masses of every atom in the formula.' },
        { title: 'Count the atoms', body: '<ul>' + mm.rows.map((r) => '<li>' + r.sym + ': ' + r.count + '</li>').join('') + '</ul><p>Subscripts multiply the element (or the whole group in parentheses) they follow; a hydrate\'s coefficient multiplies the whole water unit.</p>' },
        { title: 'Multiply by atomic masses', body: tbl },
        { title: 'Add the subtotals', body: UI.eq(mm.rows.map((r) => num(r.subtotal)).join(' + ') + ' = <b>' + mm.total.toFixed(3) + ' g/mol</b>') },
        { title: 'Mass percent composition', body: '<p>Mass % of an element = (subtotal ÷ molar mass) × 100%.</p>' + mm.rows.map((r) => r.sym + ': ' + r.pct.toFixed(2) + '%').join(' · ') }
      ];
      const warnings = mm.rows.some((r) => r.radioactive) ? ['This formula contains an element with no stable isotopes; its mass number in brackets is used.'] : [];
      return { answer: 'M(' + fh + ') = ' + mm.total.toFixed(3) + ' g/mol', summary: mm.rows.map((r) => r.count + '(' + r.mass + ')').join(' + ') + ' = ' + mm.total.toFixed(3) + ' g/mol', formula: 'M = Σ (atoms × atomic mass)', steps, visual: tbl, warnings };
    }
  });

  // =====================================================================
  def({
    id: 'mole', title: 'Mole Conversions', cat: 'Moles & formulas', topic: 'avogadros-number', icon: 'atom',
    desc: 'Grams ⇄ moles ⇄ particles with molar mass, Avogadro\'s number and the entity label.',
    examples: [{ label: '0.250 mol H2O → molecules', v: { f: 'H2O', from: 'mol', val: '0.250', to: 'particles' } }, { label: '18.0 g H2O → mol', v: { f: 'H2O', from: 'g', val: '18.0', to: 'mol' } }, { label: '10.0 g CO2 → molecules', v: { f: 'CO2', from: 'g', val: '10.0', to: 'particles' } }, { label: 'H atoms in 2.00 mol H2O', v: { f: 'H2O', from: 'mol', val: '2.00', to: 'particles', el: 'H' } }],
    form: () => fld('f', 'Substance (formula)', input('f', { placeholder: 'e.g. H2O, NaCl, Fe', required: true })) +
      row(fld('val', 'Given amount', input('val', { inputmode: 'decimal', placeholder: 'e.g. 18.0 or 3.011e23', required: true })), fld('from', 'Given unit', select('from', [['g', 'grams (g)'], ['mol', 'moles (mol)'], ['particles', 'particles']], 'g'))) +
      row(fld('to', 'Find', select('to', [['mol', 'moles (mol)'], ['g', 'grams (g)'], ['particles', 'particles']], 'mol')), fld('el', 'Count atoms of one element (optional)', input('el', { placeholder: 'e.g. H' }))),
    compute(v) {
      const mm = F.molarMass(v.f);
      if (!mm.ok) return err(mm.error);
      const p = parseVal(v.val, 'the given amount'); if (p.e) return err(p.e);
      if (p.v < 0) return err('Amounts cannot be negative.');
      if (v.from === v.to && !v.el) return err('Choose a different unit to find.');
      const fh = U.fHTML(mm.parsed.raw);
      const ent = F.entityFor(mm.parsed);
      const M = mm.total;
      let el = null, elCount = 1;
      if (v.el && v.el.trim()) {
        const e = C.elements.find(v.el.trim());
        if (!e || !mm.parsed.counts[e.sym]) return err('That element is not in ' + esc(v.f) + '.');
        el = e; elCount = mm.parsed.counts[e.sym];
        if (v.to === 'g') return err('Atom counting works with moles or particles as the target.');
      }
      const unitLbl = (u) => (u === 'g' ? 'g' : u === 'mol' ? 'mol' : ent);
      const steps = [];
      steps.push({ title: 'Given', body: '<b>' + esc(v.val) + ' ' + unitLbl(v.from) + '</b> of ' + fh + (p.sf ? ' (' + p.sf + ' sig figs)' : '') + '.' });
      steps.push({ title: 'Required', body: el ? 'Number of <b>' + el.name + ' atoms</b> (' + (v.to === 'mol' ? 'in moles' : 'as a count') + ').' : 'Amount in <b>' + unitLbl(v.to) + '</b>.' + (v.to === 'particles' || v.from === 'particles' ? ' For ' + fh + ', the entity is <b>' + ent + '</b>.' : '') });
      const route = [v.from === 'g' ? 'grams' : v.from === 'mol' ? 'moles' : 'particles'];
      if (v.from !== 'mol') route.push('moles');
      if (v.to !== 'mol') route.push(v.to === 'g' ? 'grams' : 'particles');
      steps.push({ title: 'Plan the route', body: 'Always pass through moles: ' + route.join(' → ') + (el ? ' → ' + el.sym + ' atoms' : '') + '.' });
      const needM = v.from === 'g' || v.to === 'g';
      if (needM) steps.push({ title: 'Molar mass of ' + fh, body: mm.rows.map((r) => r.count + ' × ' + r.mass).join(' + ') + ' = <b>' + M.toFixed(3) + ' g/mol</b>' });
      let n;
      const formulas = [];
      if (v.from === 'g') { n = p.v / M; formulas.push('n = m / M'); steps.push({ title: 'Grams → moles', body: UI.eq('n = m / M = ' + esc(v.val) + ' g × ' + UI.frac('1 mol', M.toFixed(3) + ' g') + ' = ' + num(n) + ' mol') + '<p>Grams cancel, leaving moles.</p>' }); }
      else if (v.from === 'particles') { n = p.v / NA; formulas.push('n = N / N<sub>A</sub>'); steps.push({ title: 'Particles → moles', body: UI.eq('n = N / N<sub>A</sub> = ' + num(p.v) + ' ' + ent + ' × ' + UI.frac('1 mol', '6.02214076 × 10' + U.supNum(23) + ' ' + ent) + ' = ' + num(n) + ' mol') }); }
      else n = p.v;
      let result, unit;
      if (el) {
        const nEl = n * elCount;
        steps.push({ title: 'Moles of ' + fh + ' → moles of ' + el.sym, body: 'Each ' + (ent === 'formula units' ? 'formula unit' : 'molecule') + ' contains ' + elCount + ' ' + el.sym + ' atom' + (elCount > 1 ? 's' : '') + '.' + UI.eq(num(n) + ' mol × ' + UI.frac(elCount + ' mol ' + el.sym, '1 mol ' + esc(v.f)) + ' = ' + num(nEl) + ' mol ' + el.sym) });
        if (v.to === 'particles') { result = nEl * NA; unit = el.sym + ' atoms'; formulas.push('N = n × N<sub>A</sub>'); steps.push({ title: 'Moles → atoms', body: UI.eq('N = ' + num(nEl) + ' mol × 6.02214076 × 10' + U.supNum(23) + ' mol⁻¹ = ' + num(result) + ' atoms') }); }
        else { result = nEl; unit = 'mol ' + el.sym; }
      } else if (v.to === 'g') { result = n * M; unit = 'g'; formulas.push('m = n × M'); steps.push({ title: 'Moles → grams', body: UI.eq('m = n × M = ' + num(n) + ' mol × ' + UI.frac(M.toFixed(3) + ' g', '1 mol') + ' = ' + num(result) + ' g') }); }
      else if (v.to === 'particles') { result = n * NA; unit = ent; formulas.push('N = n × N<sub>A</sub>'); steps.push({ title: 'Moles → particles', body: UI.eq('N = n × N<sub>A</sub> = ' + num(n) + ' mol × ' + UI.frac('6.02214076 × 10' + U.supNum(23) + ' ' + ent, '1 mol') + ' = ' + num(result) + ' ' + ent) }); }
      else { result = n; unit = 'mol'; }
      const r = rnd(result, p.sf);
      steps.push({ title: 'Final answer', body: '<div class="big">' + (r ? r.html : num(result)) + ' ' + unit + '</div><p>' + (p.sf ? sfNote(p.sf, ' (molar mass and N<sub>A</sub> are known more precisely)') : '') + '</p>' });
      return { answer: (r ? r.html : num(result)) + ' ' + unit, answerNote: 'Unrounded: ' + num(result) + ' ' + unit, formula: formulas.join(', then ') || 'no conversion', summary: route.join(' → ') + '. ' + (needM ? 'M(' + esc(v.f) + ') = ' + M.toFixed(3) + ' g/mol. ' : '') + (v.to === 'particles' || v.from === 'particles' ? 'N<sub>A</sub> = 6.022 × 10²³ mol⁻¹. ' : ''), steps };
    }
  });

  // =====================================================================
  def({
    id: 'empirical', title: 'Empirical & Molecular Formula', cat: 'Moles & formulas', topic: 'avogadros-number', icon: 'grid',
    desc: 'Find the simplest whole-number formula from percent composition or masses.',
    examples: [{ label: 'C 40.0, H 6.7, O 53.3 (M=180)', v: { e1: 'C', a1: '40.0', e2: 'H', a2: '6.7', e3: 'O', a3: '53.3', M: '180' } }, { label: 'Fe 69.9, O 30.1', v: { e1: 'Fe', a1: '69.9', e2: 'O', a2: '30.1', e3: '', a3: '' } }],
    form: () => '<p class="hint">Enter mass percent or grams for each element (percent is treated as grams in a 100 g sample).</p>' +
      [1, 2, 3, 4].map((i) => row(fld('e' + i, 'Element ' + i, input('e' + i, { placeholder: ['C', 'H', 'O', ''][i - 1] })), fld('a' + i, 'Mass or %', input('a' + i, { inputmode: 'decimal' })))).join('') +
      fld('M', 'Molar mass (optional, g/mol)', input('M', { inputmode: 'decimal', placeholder: 'for the molecular formula' })),
    compute(v) {
      const rows = [];
      for (let i = 1; i <= 4; i++) { if ((v['e' + i] || '').trim() || (v['a' + i] || '').trim()) { const a = U.parseNumber(v['a' + i]); rows.push({ sym: (v['e' + i] || '').trim(), value: a }); } }
      const M = U.parseNumber(v.M);
      const r = F.empirical(rows, isFinite(M) ? M : 0);
      if (!r.ok) return err(r.error);
      const steps = [
        { title: 'Identify the problem', body: 'Find the simplest whole-number ratio of atoms. If percentages are given, assume a 100 g sample so each percent becomes grams.' },
        { title: 'Convert grams to moles', body: UI.table(['Element', 'Mass (g)', 'Atomic mass', 'Moles'], r.data.map((d) => [d.sym, d.value, d.mass, d.value + ' ÷ ' + d.mass + ' = ' + d.mol.toFixed(4)])) },
        { title: 'Divide by the smallest', body: UI.table(['Element', 'Moles', 'Ratio'], r.data.map((d) => [d.sym, d.mol.toFixed(4), d.ratio.toFixed(3)])) },
        { title: 'Make whole numbers', body: r.mult > 1 ? 'Some ratios are not close to whole numbers, so multiply all by ' + r.mult + ': ' + r.data.map((d) => d.sym + ' ' + (d.ratio * r.mult).toFixed(2) + ' → ' + d.whole).join(', ') + '.' : 'All ratios are close to whole numbers: ' + r.data.map((d) => d.sym + ' ' + d.whole).join(', ') + '.' },
        { title: 'Empirical formula', body: '<div class="big">' + U.fHTML(r.formula) + '</div><p>Empirical formula mass = ' + r.empiricalMass.toFixed(2) + ' g/mol.</p>' }
      ];
      let answer = 'Empirical formula: ' + U.fHTML(r.formula);
      if (r.molecular) {
        steps.push({ title: 'Molecular formula', body: 'n = molar mass ÷ empirical mass = ' + r.molarGiven + ' ÷ ' + r.empiricalMass.toFixed(2) + ' ≈ ' + r.n + '. Multiply every subscript by ' + r.n + ': <b>' + U.fHTML(r.molecular) + '</b>.' });
        answer += ' · Molecular formula: ' + U.fHTML(r.molecular);
      }
      return { answer, summary: 'Moles of each element: ' + r.data.map((d) => d.sym + ' ' + d.mol.toFixed(3)).join(', ') + '; divide by the smallest' + (r.mult > 1 ? ', multiply by ' + r.mult : '') + ' → ' + U.fHTML(r.formula) + '.', formula: 'n = m / M, then divide by smallest', steps, warnings: r.data.some((d) => Math.abs(d.ratio * r.mult - d.whole) > 0.12) ? ['Some ratios were not very close to whole numbers — check the data for rounding or typing errors.'] : [] };
    }
  });

  // =====================================================================
  def({
    id: 'econfig', title: 'Electron Configuration', cat: 'Atomic structure', topic: 'quantum-numbers', icon: 'atom',
    desc: 'Configuration, noble-gas notation, orbital diagram and quantum numbers for any element or ion.',
    examples: [{ label: 'O', v: { sp: 'O' } }, { label: 'Fe', v: { sp: 'Fe' } }, { label: 'Cu (exception)', v: { sp: 'Cu' } }, { label: 'Fe³⁺', v: { sp: 'Fe3+' } }, { label: 'Cl⁻', v: { sp: 'Cl-' } }],
    form: () => fld('sp', 'Element or ion', input('sp', { placeholder: 'e.g. Fe, iron, 26, Fe3+, O2-', required: true }), 'Enter a symbol, name, or atomic number. Add a charge like 2+ or 3- for ions.'),
    compute(v) {
      const sp = C.electrons.parseSpecies(v.sp);
      if (!sp) return err('Catalyst could not find that element. Try a symbol (Fe), a name (iron) or an atomic number (26).');
      const a = C.electrons.analyze(sp.Z, sp.charge);
      if (!a.ok) return err(a.error);
      const el = a.el;
      const lab = el.sym + (a.charge ? '<sup>' + (Math.abs(a.charge) > 1 ? Math.abs(a.charge) : '') + (a.charge > 0 ? '+' : '−') + '</sup>' : '');
      // filling table for the neutral/anion prediction
      const base = a.charge < 0 ? C.electrons.aufbau(a.electrons) : a.predicted;
      let running = 0;
      const fillRows = base.map((s) => { running += s.e; return [s.name, s.e + ' / ' + s.cap, running]; });
      const diag = UI.orbitalDiagram(a.cfg.filter((s) => s.e > 0));
      const qn = a.lastQN;
      const block = a.cfg.length ? a.cfg[a.cfg.length - 1].letter : '-';
      const steps = [
        { title: 'Identify the atom', body: '<b>' + el.name + '</b> (' + el.sym + '), atomic number Z = ' + el.Z + '. ' + (a.charge ? 'Charge ' + (a.charge > 0 ? '+' : '') + a.charge + ' → ' + el.Z + ' − (' + a.charge + ') = ' : 'Neutral atom → ') + '<b>' + a.electrons + ' electrons</b>.' },
        { title: 'Filling order (Aufbau principle)', body: '<p class="eq small">' + C.electrons.ORDER.slice(0, Math.max(base.length, 1)).join(' → ') + '</p><p>Lower-energy subshells fill first. Note that 4s fills before 3d.</p>' },
        { title: 'Fill the subshells', body: UI.table(['Subshell', 'Electrons / capacity', 'Running total'], fillRows) + '<p>s holds 2, p holds 6, d holds 10, f holds 14.</p>' }
      ];
      if (a.exception) steps.push({ title: 'Known exception', body: '<p>Aufbau prediction: ' + a.predicted_html + '</p><p>Actual ground state: <b>' + a.html + '</b></p><p>' + a.exceptionReason + '</p>' });
      if (a.charge > 0) steps.push({ title: 'Form the cation', body: 'Remove ' + a.charge + ' electron' + (a.charge > 1 ? 's' : '') + ' from the highest n first: ' + a.removed.join(', ') + '. (Transition metals lose ns electrons before (n−1)d.)' });
      if (a.charge < 0) steps.push({ title: 'Form the anion', body: 'Add ' + (-a.charge) + ' electron' + (a.charge < -1 ? 's' : '') + ' to the next available orbital(s), following the Aufbau order.' });
      steps.push({ title: 'Electron configuration', body: '<div class="big">' + a.html + '</div>' + (a.byShellHTML !== a.html ? '<p class="tiny">Written in shell order: ' + a.byShellHTML + '</p>' : '') });
      if (a.noble) steps.push({ title: 'Noble-gas notation', body: 'The first ' + a.noble.coreZ + ' electrons match ' + C.elements.list[a.noble.coreZ - 1].name + ': <b>' + a.noble.html + '</b>' });
      steps.push({ title: 'Orbital diagram (Pauli + Hund)', body: diag + '<p>Each box is an orbital (max 2 electrons, opposite spins — Pauli). Within a subshell, electrons spread out with parallel spins before pairing (Hund). Unpaired electrons: <b>' + a.unpaired + '</b> → ' + a.magnetic + '.</p>' });
      if (qn) steps.push({ title: 'Quantum numbers of the last electron', body: 'Last electron is in <b>' + a.last.name + '</b>: n = ' + qn.n + ', ℓ = ' + qn.l + ' (' + a.last.letter + '), mℓ = ' + qn.ml + ', ms = ' + qn.ms + '.<p class="tiny">Convention: orbitals fill from mℓ = −ℓ upward, spin +½ first. Other textbooks may start at +ℓ.</p>' });
      steps.push({ title: 'Interpretation', body: 'Highest shell n = ' + a.outerShell + ' with ' + a.outerElectrons + ' electron' + (a.outerElectrons === 1 ? '' : 's') + '. ' + (a.charge === 0 ? el.name + ' is in period ' + el.period + (el.group ? ', group ' + el.group : '') + ' — the ' + block + '-block.' : '') });
      const warnings = []; if (a.predictedOnly) warnings.push('Configurations for elements beyond Z = 103 are predictions; they have not all been confirmed experimentally.');
      return {
        answer: lab + ': ' + a.html + (a.noble ? ' &nbsp;=&nbsp; ' + a.noble.html : ''),
        summary: a.electrons + ' electrons filled in Aufbau order' + (a.exception ? ' (with a known exception)' : '') + '. ' + a.unpaired + ' unpaired electron' + (a.unpaired === 1 ? '' : 's') + ' (' + a.magnetic + ').' + (qn ? ' Last electron: n = ' + qn.n + ', ℓ = ' + qn.l + ', mℓ = ' + qn.ml + ', ms = ' + qn.ms + '.' : ''),
        visual: diag, steps, warnings
      };
    }
  });

  // =====================================================================
  def({
    id: 'quantum', title: 'Quantum Numbers', cat: 'Atomic structure', topic: 'quantum-numbers', icon: 'target',
    desc: 'Check whether a set (n, ℓ, mℓ, ms) is allowed, or list every allowed combination for a shell.',
    examples: [{ label: '(2, 2, 0, +½)', v: { n: '2', l: '2', ml: '0', ms: '0.5' } }, { label: '(3, 1, −1, −½)', v: { n: '3', l: '1', ml: '-1', ms: '-0.5' } }, { label: 'List n = 3', v: { n: '3', l: '', ml: '', ms: '0.5', act: 'list' } }],
    form: () => row(fld('n', 'n', input('n', { type: 'number', min: 1, max: 7, inputmode: 'numeric', placeholder: '1–7' })), fld('l', 'ℓ', input('l', { type: 'number', min: 0, max: 6, inputmode: 'numeric', placeholder: '0…n−1' }))) +
      row(fld('ml', 'mℓ', input('ml', { type: 'number', min: -6, max: 6, inputmode: 'numeric', placeholder: '−ℓ…+ℓ' })), fld('ms', 'ms', select('ms', [['0.5', '+½'], ['-0.5', '−½']], '0.5'))) +
      '<input type="hidden" name="act" id="f-act" value="check">',
    extraButtons: '<button type="submit" class="btn btn-ghost" data-set-act="list">List all for n</button>',
    compute(v) {
      const n = parseInt(v.n, 10);
      if (v.act === 'list') {
        if (!(n >= 1 && n <= 7)) return err('Enter n between 1 and 7.');
        const a = C.electrons.allowed(n);
        const tbl = UI.table(['ℓ', 'Subshell', 'mℓ values', 'Orbitals', 'Max e⁻'], a.rows.map((r) => [r.l, r.name, r.mls.join(', '), r.orbitals, r.electrons]));
        return { answer: 'n = ' + n + ': ' + a.rows.map((r) => r.name).join(', ') + ' — ' + a.orbitals + ' orbitals, ' + a.electrons + ' electrons', summary: 'ℓ runs from 0 to n − 1; each ℓ has 2ℓ + 1 values of mℓ; each orbital holds 2 electrons (ms = ±½).', visual: tbl, formula: 'orbitals = n², electrons = 2n²',
          steps: [
            { title: 'Allowed ℓ values', body: 'ℓ = 0 to n − 1 → ' + a.rows.map((r) => r.l).join(', ') + ' (' + a.rows.map((r) => r.name).join(', ') + ').' },
            { title: 'Allowed mℓ for each ℓ', body: tbl },
            { title: 'Totals', body: 'Orbitals: n² = ' + a.orbitals + '. Electrons: 2n² = ' + a.electrons + '.' }
          ] };
      }
      const l = parseInt(v.l, 10), ml = parseInt(v.ml, 10), ms = parseFloat(v.ms);
      if ([v.n, v.l, v.ml].some((x) => x === '' || x == null)) return err('Enter values for n, ℓ and mℓ.');
      const r = C.electrons.validate(n, l, ml, ms);
      const steps = [
        { title: 'Check n', body: Number.isInteger(n) && n >= 1 ? '✓ n = ' + n + ' is a positive integer.' : '✗ n must be 1, 2, 3, …' },
        { title: 'Check ℓ (0 to n − 1)', body: r.issues.find((x) => x.startsWith('ℓ')) ? '✗ ' + r.issues.find((x) => x.startsWith('ℓ')) : '✓ ' + (r.ok.find((x) => x.startsWith('ℓ')) || '') },
        { title: 'Check mℓ (−ℓ to +ℓ)', body: r.issues.find((x) => x.startsWith('mℓ')) ? '✗ ' + r.issues.find((x) => x.startsWith('mℓ')) : '✓ ' + (r.ok.find((x) => x.startsWith('mℓ')) || '') },
        { title: 'Check ms', body: '✓ ms = ' + (ms > 0 ? '+½' : '−½') + ' is allowed.' },
        { title: 'Conclusion', body: r.valid ? '<b>Allowed.</b> This electron is in a <b>' + r.subshell + '</b> orbital.' : '<b>Not allowed.</b> ' + r.issues.join(' ') }
      ];
      return { answer: '(' + n + ', ' + l + ', ' + ml + ', ' + (ms > 0 ? '+½' : '−½') + ') is ' + (r.valid ? '<span class="ok">allowed</span> — a ' + r.subshell + ' electron' : '<span class="bad">not allowed</span>'), summary: r.valid ? r.ok.join(' ') : r.issues.join(' '), formula: 'n ≥ 1; 0 ≤ ℓ ≤ n − 1; −ℓ ≤ mℓ ≤ ℓ; ms = ±½', steps };
    }
  });

  // =====================================================================
  def({
    id: 'bond', title: 'Bond Type & Polarity', cat: 'Bonding & forces', topic: 'ionic-covalent-bonding', icon: 'molecule',
    desc: 'Classify a bond using electronegativity difference, show partial charges and likely ions.',
    examples: [{ label: 'Na–Cl', v: { a: 'Na', b: 'Cl' } }, { label: 'H–Cl', v: { a: 'H', b: 'Cl' } }, { label: 'C–H', v: { a: 'C', b: 'H' } }, { label: 'O–H', v: { a: 'O', b: 'H' } }, { label: 'Mg–O', v: { a: 'Mg', b: 'O' } }],
    form: () => row(fld('a', 'Element A', input('a', { placeholder: 'e.g. H', required: true })), fld('b', 'Element B', input('b', { placeholder: 'e.g. Cl', required: true }))),
    compute(v) {
      const A = C.elements.find(v.a), B = C.elements.find(v.b);
      if (!A || !B) return err('Enter two valid element symbols or names.');
      if (A.en == null || B.en == null) return err((A.en == null ? A.name : B.name) + ' has no established Pauling electronegativity (noble gases rarely form bonds).');
      const d = Math.abs(A.en - B.en);
      let type = d < 0.4 ? 'Nonpolar covalent' : d <= 1.7 ? 'Polar covalent' : 'Ionic';
      const mm = A.metal && B.metal, mn = A.metal !== B.metal;
      let note = '';
      if (mm) { type = 'Metallic'; note = 'Both are metals, so they are described by metallic bonding (delocalized electrons), not by ΔEN.'; }
      else if (mn && type !== 'Ionic') note = 'ΔEN alone suggests ' + type.toLowerCase() + ', but a metal–nonmetal pair is usually modeled as ionic in introductory chemistry. The cut-offs are approximate — bonding is a continuum.';
      const pos = A.en < B.en ? A : B, neg = A.en < B.en ? B : A;
      const pct = Math.min(100, (d / 3.3) * 100);
      const visual = '<div class="en-scale" aria-label="Electronegativity difference scale"><div class="en-zone z1" style="width:' + (0.4 / 3.3 * 100) + '%">nonpolar</div><div class="en-zone z2" style="width:' + (1.3 / 3.3 * 100) + '%">polar covalent</div><div class="en-zone z3">ionic</div><span class="en-marker" style="left:' + pct + '%"><b>ΔEN ' + d.toFixed(2) + '</b></span></div>' +
        (d >= 0.4 && !mm ? '<div class="dipole"><span>δ+ ' + pos.sym + '</span><span class="dip-arrow">⟶</span><span>' + neg.sym + ' δ−</span></div>' : '');
      const steps = [
        { title: 'Identify the elements', body: A.name + ' (' + A.sym + '): EN = ' + A.en + ', ' + (A.metal ? 'metal' : 'nonmetal/metalloid') + '<br>' + B.name + ' (' + B.sym + '): EN = ' + B.en + ', ' + (B.metal ? 'metal' : 'nonmetal/metalloid') },
        { title: 'Electronegativity difference', body: UI.eq('ΔEN = |' + A.en + ' − ' + B.en + '| = ' + d.toFixed(2)) },
        { title: 'Compare with the guide', body: 'ΔEN < 0.4 → nonpolar covalent; 0.4–1.7 → polar covalent; > 1.7 → ionic. ' + d.toFixed(2) + ' → <b>' + (d < 0.4 ? 'nonpolar covalent' : d <= 1.7 ? 'polar covalent' : 'ionic') + '</b>.' + visual }
      ];
      if (note) steps.push({ title: 'Metal / nonmetal check', body: note });
      if (type === 'Polar covalent' || (type === 'Nonpolar covalent' && d > 0)) steps.push({ title: 'Partial charges', body: neg.name + ' attracts the shared electrons more strongly, so it carries a partial negative charge (δ−) and ' + pos.name + ' carries δ+.' });
      let answer = '<b>' + type + '</b> (ΔEN = ' + d.toFixed(2) + ')';
      if ((type === 'Ionic' || (mn && !mm)) && pos.metal) {
        const qOf = (e, metal) => { if (metal) return e.group <= 2 ? e.group : e.group === 13 ? 3 : null; return e.group >= 15 && e.group <= 17 ? e.group - 18 : null; };
        const qc = qOf(pos, true), qa = qOf(neg, false);
        if (qc && qa) {
          const an = C.naming.ANIONS.find((x) => x.f === neg.sym && !x.poly);
          const cat = C.naming.CATIONS.find((x) => x.f === pos.sym && x.q === qc) || { f: pos.sym, q: qc, name: pos.name.toLowerCase() };
          if (an) {
            const fr = C.naming.ionicFormula(cat, an);
            steps.push({ title: 'Ions and formula', body: pos.sym + ' tends to lose ' + qc + ' electron' + (qc > 1 ? 's' : '') + ' → ' + U.fHTML(C.naming.ionLabel(cat)) + '; ' + neg.sym + ' tends to gain ' + (-qa) + ' → ' + U.fHTML(C.naming.ionLabel(an)) + '. Balancing charges gives <b>' + U.fHTML(fr.formula) + '</b> (' + fr.name + ').' });
            answer += ' · forms ' + U.fHTML(fr.formula);
          }
        }
      }
      return { answer, summary: 'ΔEN = |' + A.en + ' − ' + B.en + '| = ' + d.toFixed(2) + ' → ' + type.toLowerCase() + '. ' + note, formula: 'ΔEN = |EN(A) − EN(B)|', visual, steps };
    }
  });

  // =====================================================================
  const molOptions = (filter) => C.molecules.list.filter(filter || (() => true)).map((m) => [m.f, m.name + ' (' + m.f + ')']);
  function imfAnalysis(m) {
    const I = C.molecules.IMF_INFO;
    return '<div class="imf-card"><div class="imf-head"><b>' + U.fHTML(m.f) + '</b> · ' + m.name + '</div>' +
      '<div class="chips">' + m.imfs.map((k) => '<span class="chip chip-' + k + '">' + I[k].name + '</span>').join('') + '</div>' +
      '<dl class="kv"><dt>Shape</dt><dd>' + m.shape + '</dd><dt>Polarity</dt><dd>' + (m.ionic ? 'ionic' : m.polar ? 'polar' : 'nonpolar') + '</dd><dt>Molar mass</dt><dd>' + m.mass.toFixed(2) + ' g/mol</dd><dt>Boiling point</dt><dd>' + (m.bp == null ? 'n/a (sublimes)' : m.bp + ' °C' + (m.sub ? ' (sublimes)' : '')) + '</dd></dl></div>';
  }
  function imfReasonSteps(m) {
    const st = [];
    if (m.ionic) { st.push({ title: 'Ions or molecules?', body: U.fHTML(m.f) + ' is an ionic compound — it is made of ions, not molecules. ' + m.why }); return st; }
    st.push({ title: 'London dispersion', body: 'Present in every substance. ' + U.fHTML(m.f) + ' has ' + Math.round(C.formula.parse(m.f).order.reduce((a, s) => a + C.elements.bySym[s].Z * C.formula.parse(m.f).counts[s], 0)) + ' electrons (molar mass ' + m.mass.toFixed(1) + ' g/mol).' });
    st.push({ title: 'Is it polar?', body: (m.polar ? '<b>Yes.</b> ' : '<b>No.</b> ') + m.why + (m.polar ? ' → dipole–dipole forces are present.' : ' → no dipole–dipole forces.') });
    st.push({ title: 'Hydrogen bonding?', body: m.hbond ? '<b>Yes.</b> It has H bonded directly to N, O or F, and a lone pair on N, O or F — so molecules hydrogen-bond to each other.' : m.acceptor ? '<b>No</b> (between its own molecules). It has a lone pair on N, O or F (it can <i>accept</i> hydrogen bonds from water), but no H on N, O or F to donate.' : '<b>No.</b> There is no H bonded to N, O or F.' });
    return st;
  }
  def({
    id: 'imf', title: 'Intermolecular Forces', cat: 'Bonding & forces', topic: 'intermolecular-forces', icon: 'map',
    desc: 'Identify the IMFs in a molecule, compare two substances, or classify any molecule with a guided checklist.',
    examples: [{ label: 'Water', v: { mode: 'analyze', a: 'H2O' } }, { label: 'H₂O vs H₂S', v: { mode: 'compare', a: 'H2O', b: 'H2S' } }, { label: 'Ethanol vs dimethyl ether', v: { mode: 'compare', a: 'C2H5OH', b: 'CH3OCH3' } }, { label: 'I₂ vs H₂O', v: { mode: 'compare', a: 'I2', b: 'H2O' } }],
    form: () => fld('mode', 'What do you want to do?', select('mode', [['analyze', 'Analyze one molecule'], ['compare', 'Compare two substances'], ['identify', 'Classify any molecule (checklist)']], 'analyze')) +
      '<div data-show="analyze compare">' + row(fld('a', 'Substance A', select('a', molOptions(), 'H2O')), '<div data-show="compare" class="field-wrap">' + fld('b', 'Substance B', select('b', molOptions(), 'H2S')) + '</div>') + '</div>' +
      '<div data-show="identify">' + fld('q1', 'Is the substance made of ions (metal + nonmetal, or a salt)?', select('q1', [['no', 'No — it is molecular'], ['yes', 'Yes — ionic']], 'no')) +
      fld('q2', 'Is the molecule polar (polar bonds AND unsymmetrical shape)?', select('q2', [['no', 'No'], ['yes', 'Yes']], 'no')) +
      fld('q3', 'Does it have H bonded directly to N, O or F?', select('q3', [['no', 'No'], ['yes', 'Yes']], 'no')) +
      fld('q4', 'Is it dissolved in water (or another polar solvent)?', select('q4', [['no', 'No — pure substance'], ['yes', 'Yes']], 'no')) + '</div>',
    mount(root) {
      const mode = U.$('#f-mode', root);
      const upd = () => U.$$('[data-show]', root).forEach((el) => { el.hidden = el.dataset.show.split(' ').indexOf(mode.value) === -1; });
      mode.addEventListener('change', upd); upd();
    },
    beforeFill(root, v) { const m = U.$('#f-mode', root); m.value = v.mode; m.dispatchEvent(new Event('change')); },
    compute(v) {
      const I = C.molecules.IMF_INFO;
      if (v.mode === 'identify') {
        const list = [];
        const steps = [];
        if (v.q1 === 'yes') {
          list.push('ionic'); steps.push({ title: 'Ionic substance', body: 'Ions are held by strong electrostatic attractions in a lattice (much stronger than IMFs).' });
          if (v.q4 === 'yes') { list.push('ion–dipole'); steps.push({ title: 'In solution', body: 'Dissolved ions are surrounded by solvent dipoles → <b>ion–dipole</b> forces.' }); }
        } else {
          list.push('London dispersion'); steps.push({ title: 'Every molecule', body: 'All molecules have <b>London dispersion</b> forces.' });
          if (v.q2 === 'yes') { list.push('dipole–dipole'); steps.push({ title: 'Polar', body: 'A permanent dipole → <b>dipole–dipole</b> forces.' }); }
          else steps.push({ title: 'Nonpolar', body: 'No permanent dipole → no dipole–dipole forces.' });
          if (v.q3 === 'yes') {
            if (v.q2 !== 'yes') steps.push({ title: 'Check your answers', body: 'A molecule with an N–H, O–H or F–H bond is almost always polar — double-check the polarity question.' });
            list.push('hydrogen bonding'); steps.push({ title: 'H on N, O or F', body: 'Hydrogen bonding is possible — the strongest of these intermolecular forces.' });
          }
          if (v.q4 === 'yes' && v.q2 === 'yes') steps.push({ title: 'In water', body: 'Polar molecules also attract water dipoles (and may hydrogen-bond with water) — "like dissolves like".' });
        }
        return { answer: list.join(' + '), summary: steps.map((s) => s.body.replace(/<[^>]+>/g, '')).join(' '), steps };
      }
      const A = C.molecules.find(v.a);
      if (!A) return err('Choose a substance.');
      if (v.mode === 'analyze') {
        const steps = imfReasonSteps(A);
        const strongest = A.imfs[A.imfs.length - 1];
        steps.push({ title: 'Strongest attraction', body: '<b>' + I[strongest].name + '</b>. ' + I[strongest].desc });
        steps.push({ title: 'Interpretation', body: A.bp == null ? 'It sublimes rather than boils at 1 atm.' : 'Normal boiling point: <b>' + A.bp + ' °C</b>' + (A.sub ? ' (sublimes)' : '') + '. Stronger attractions → higher boiling point, viscosity and surface tension, and lower vapor pressure.' });
        return { answer: U.fHTML(A.f) + ': ' + A.imfs.map((k) => I[k].name).join(' + '), summary: A.why + ' Strongest: ' + I[strongest].name.toLowerCase() + '.', visual: imfAnalysis(A), steps };
      }
      const B = C.molecules.find(v.b);
      if (!B || A === B) return err('Choose two different substances to compare.');
      const rA = Math.max.apply(null, A.imfs.map((k) => I[k].rank)), rB = Math.max.apply(null, B.imfs.map((k) => I[k].rank));
      const heavy = A.mass >= B.mass ? A : B, light = heavy === A ? B : A;
      const ratio = heavy.mass / light.mass;
      let pred, why, conf = 'high';
      const top = (m) => I[m.imfs[m.imfs.length - 1]].name.toLowerCase();
      if (rA !== rB && (ratio < 2 || (rA > rB ? A : B) === heavy)) { pred = rA > rB ? A : B; why = pred.name + ' has a stronger type of attraction (' + top(pred) + ')' + (ratio < 2 ? ' and the molar masses are similar, so the type of force dominates.' : ' and is also heavier.'); }
      else if (rA === rB) { pred = heavy; why = 'Both have the same strongest force (' + top(A) + '), so the larger, more polarizable ' + heavy.name + ' should have stronger dispersion forces.'; if (ratio < 1.15) { conf = 'low'; why += ' The masses are very close, so shape and polarity details matter.'; } }
      else { const strong = rA > rB ? A : B; pred = strong; conf = 'low'; why = 'Competing factors: ' + strong.name + ' has the stronger type of attraction (' + top(strong) + '), but ' + heavy.name + ' is much heavier (' + ratio.toFixed(1) + '× the molar mass), giving it strong dispersion forces.'; }
      const both = A.bp != null && B.bp != null;
      const actual = both ? (A.bp > B.bp ? A : B) : null;
      const steps = [
        { title: 'IMFs in ' + A.name, body: imfReasonSteps(A).map((s) => '<p><b>' + s.title + '</b> ' + s.body + '</p>').join('') },
        { title: 'IMFs in ' + B.name, body: imfReasonSteps(B).map((s) => '<p><b>' + s.title + '</b> ' + s.body + '</p>').join('') },
        { title: 'Compare size', body: A.name + ': ' + A.mass.toFixed(1) + ' g/mol · ' + B.name + ': ' + B.mass.toFixed(1) + ' g/mol. Larger molecules have more polarizable electron clouds → stronger dispersion.' },
        { title: 'Prediction', body: '<b>' + pred.name + '</b> should have stronger overall attractions and the higher boiling point. ' + why + (conf === 'low' ? ' <i>(Low-confidence prediction.)</i>' : '') },
        { title: 'Check with data', body: both ? A.name + ': ' + A.bp + ' °C · ' + B.name + ': ' + B.bp + ' °C. ' + (actual === pred ? '✓ The data agree with the prediction.' : '✗ The data show ' + actual.name + ' boils higher — here ' + (actual === heavy ? 'molecular size (dispersion forces) wins over the stronger type of force.' : 'the stronger type of force wins over size.') + ' This is why simple rules are not universal.') : 'Boiling-point data are not available for one of these (it sublimes).' }
      ];
      return { answer: 'Higher boiling point: <b>' + (actual || pred).name + '</b>' + (both ? ' (' + A.bp + ' °C vs ' + B.bp + ' °C)' : ''), summary: why, visual: '<div class="imf-compare">' + imfAnalysis(A) + imfAnalysis(B) + '</div>', steps };
    }
  });

  // =====================================================================
  def({
    id: 'lewis', title: 'Lewis Structures', cat: 'Bonding & forces', topic: 'ionic-covalent-bonding', icon: 'molecule',
    desc: 'Build Lewis structures step by step: valence electrons, skeleton, bonds, lone pairs and octet check.',
    examples: [{ label: 'CO₂', v: { m: 'CO2' } }, { label: 'H₂O', v: { m: 'H2O' } }, { label: 'NH₃', v: { m: 'NH3' } }, { label: 'HCN', v: { m: 'HCN' } }, { label: 'BF₃', v: { m: 'BF3' } }],
    form: () => fld('m', 'Molecule', select('m', molOptions((m) => m.lewis), 'CO2')),
    compute(v) {
      const m = C.molecules.find(v.m);
      if (!m || !m.lewis) return err('Choose a molecule from the list.');
      const L = m.lewis, cnt = UI.lewisCounts(m);
      const svg = UI.lewisSVG(m);
      const single = L.lig.length;
      const outerLP = L.lig.reduce((a, l) => a + l[2], 0);
      const multi = L.lig.filter((l) => l[1] > 1);
      const octet = (sym, bonds, lp) => { const e = 2 * bonds + 2 * lp; const target = sym === 'H' ? 2 : 8; return sym + ': ' + e + ' electrons' + (e === target ? ' ✓' : e < target ? ' (incomplete octet)' : ' (expanded octet)'); };
      const centralBonds = L.lig.reduce((a, l) => a + l[1], 0);
      const steps = [
        { title: 'Count valence electrons', body: UI.table(['Element', 'Atoms', 'Valence e⁻ each', 'Total'], cnt.rows.map((r) => [r.sym, r.n, r.v, r.n * r.v])) + '<p>Total = <b>' + cnt.valence + '</b> valence electrons (' + cnt.valence / 2 + ' pairs).</p>' },
        { title: 'Choose the skeleton', body: single === 1 ? 'A two-atom molecule: connect the two atoms.' : '<b>' + L.c + '</b> is the central atom' + (L.lig.some((l) => l[0] === 'H') ? ' (hydrogen is always terminal)' : '') + (L.lig.every((l) => C.elements.bySym[l[0]].en > C.elements.bySym[L.c].en || l[0] === 'H') ? '; it is the least electronegative non-hydrogen atom.' : '.') },
        { title: 'Connect with single bonds', body: single + ' single bond' + (single > 1 ? 's' : '') + ' use ' + 2 * single + ' electrons. Remaining: ' + cnt.valence + ' − ' + 2 * single + ' = ' + (cnt.valence - 2 * single) + '.' },
        { title: 'Distribute lone pairs', body: 'Place remaining electrons as lone pairs, outer atoms first, then the central atom. Final structure: ' + outerLP + ' lone pair' + (outerLP === 1 ? '' : 's') + ' on outer atoms and ' + L.clp + ' on ' + L.c + '.' },
        { title: 'Multiple bonds?', body: multi.length ? 'The central atom lacked an octet, so lone pairs from outer atoms were shared to form ' + multi.map((l) => (l[1] === 2 ? 'a double' : 'a triple') + ' bond to ' + l[0]).join(' and ') + '.' : 'No multiple bonds are needed.' },
        { title: 'Check', body: 'Electrons used: 2 × (' + cnt.bondPairs + ' bonding pairs + ' + cnt.lonePairs + ' lone pairs) = <b>' + cnt.used + '</b> = ' + cnt.valence + ' ✓<ul><li>' + octet(L.c, centralBonds, L.clp) + '</li>' + L.lig.map((l) => '<li>' + octet(l[0], l[1], l[2]) + '</li>').join('') + '</ul>' },
        { title: 'Shape and polarity', body: 'Electron domains on ' + L.c + ': ' + (L.lig.length + L.clp) + ' (' + L.lig.length + ' bonded, ' + L.clp + ' lone pair' + (L.clp === 1 ? '' : 's') + ') → <b>' + m.shape + '</b>. ' + m.why + ' Overall: <b>' + (m.polar ? 'polar' : 'nonpolar') + '</b>.' }
      ];
      return { answer: U.fHTML(m.f) + ': ' + cnt.valence + ' valence e⁻, ' + m.shape + ', ' + (m.polar ? 'polar' : 'nonpolar'), summary: cnt.bondPairs + ' bonding pairs and ' + cnt.lonePairs + ' lone pairs (' + cnt.used + ' electrons). ' + m.why, visual: '<div class="lewis-wrap">' + svg + '</div>', steps };
    }
  });

  // =====================================================================
  const catOpts = () => C.naming.CATIONS.filter((c) => c.f !== 'H').map((c, i) => [C.naming.CATIONS.indexOf(c), C.naming.cationName(c) + ' — ' + c.f + (c.q > 1 ? c.q : '') + '+']);
  const anOpts = () => C.naming.ANIONS.filter((a) => !a.alt).map((a) => [C.naming.ANIONS.indexOf(a), C.naming.anionShort(a) + ' — ' + a.f + (Math.abs(a.q) > 1 ? Math.abs(a.q) : '') + '−']);
  def({
    id: 'naming', title: 'Naming & Formula Writing', cat: 'Bonding & forces', topic: 'ionic-covalent-bonding', icon: 'book',
    desc: 'Name ionic and binary molecular compounds, write formulas from names, or build compounds from ions.',
    examples: [{ label: 'Fe2O3', v: { mode: 'name', text: 'Fe2O3' } }, { label: 'N2O4', v: { mode: 'name', text: 'N2O4' } }, { label: 'aluminum sulfate', v: { mode: 'formula', text: 'aluminum sulfate' } }, { label: 'copper(II) nitrate', v: { mode: 'formula', text: 'copper(II) nitrate' } }],
    form: () => fld('mode', 'Task', select('mode', [['name', 'Formula → name'], ['formula', 'Name → formula'], ['ions', 'Build from ions']], 'name')) +
      '<div data-show="name formula">' + fld('text', 'Formula or name', input('text', { placeholder: 'e.g. CaCl2 or calcium chloride' })) + '</div>' +
      '<div data-show="ions">' + row(fld('cat', 'Cation', select('cat', catOpts(), 2)), fld('an', 'Anion', select('an', anOpts(), 1))) + '</div>',
    mount(root) {
      const mode = U.$('#f-mode', root);
      const upd = () => U.$$('[data-show]', root).forEach((el) => { el.hidden = el.dataset.show.split(' ').indexOf(mode.value) === -1; });
      mode.addEventListener('change', upd); upd();
    },
    beforeFill(root, v) { const m = U.$('#f-mode', root); m.value = v.mode; m.dispatchEvent(new Event('change')); },
    compute(v) {
      if (v.mode === 'ions') {
        const c = C.naming.CATIONS[+v.cat], a = C.naming.ANIONS[+v.an];
        const r = C.naming.ionicFormula(c, a);
        return { answer: U.fHTML(r.formula) + ' — ' + r.name, summary: r.steps.map((s) => s.body).join(' '), steps: r.steps };
      }
      if (!v.text || !v.text.trim()) return err('Enter a formula or a name.');
      if (v.mode === 'name') {
        const r = C.naming.nameFormula(v.text);
        if (!r.ok) return err(r.error);
        return { answer: U.fHTML(v.text.trim()) + ' = <b>' + r.name + '</b>', summary: r.steps.map((s) => s.body).join(' '), steps: r.steps };
      }
      const r = C.naming.formulaFromName(v.text);
      if (!r.ok) return err(r.error);
      return { answer: esc(v.text.trim()) + ' = <b>' + U.fHTML(r.formula) + '</b>', summary: r.steps.map((s) => s.body).join(' '), steps: r.steps };
    }
  });

  // =====================================================================
  function speciesOptions(bal, side) { return bal.species.map((s, i) => ({ s, i })).filter((x) => side == null || x.s.side === side).map((x) => [x.i, x.s.text.replace(/</g, '')]); }
  function fillSpecies(root, eqInput, targets) {
    const bal = F.balance(eqInput.value);
    const prev = U.$('.eq-preview', root);
    if (!bal.ok) { prev.innerHTML = eqInput.value.trim() ? '<span class="bad">' + esc(bal.error) + '</span>' : ''; return; }
    prev.innerHTML = 'Balanced: ' + F.equationHTML(bal.species, true);
    targets.forEach(([id, side]) => {
      const sel = U.$('#f-' + id, root); if (!sel) return;
      const old = sel.value;
      sel.innerHTML = speciesOptions(bal, side).map((o) => '<option value="' + o[0] + '">' + esc(o[1]) + '</option>').join('');
      if ([...sel.options].some((o) => o.value === old)) sel.value = old;
      else if (id === 'tgt') sel.selectedIndex = sel.options.length - 1;
    });
    return bal;
  }
  def({
    id: 'stoich', title: 'Stoichiometry', cat: 'Reactions', topic: 'stoichiometry', icon: 'scale',
    desc: 'From a given amount of one substance to the amount of another — with balancing, molar masses and mole ratios.',
    examples: [{ label: '4.00 g H₂ → g H₂O', v: { eq: 'H2 + O2 -> H2O', giv: '0', amt: '4.00', gu: 'g', tgt: '2', tu: 'g' } }, { label: '1.50 mol Mg → mol MgO', v: { eq: 'Mg + O2 -> MgO', giv: '0', amt: '1.50', gu: 'mol', tgt: '2', tu: 'mol' } }, { label: '16.0 g CH₄ → g CO₂', v: { eq: 'CH4 + O2 -> CO2 + H2O', giv: '0', amt: '16.0', gu: 'g', tgt: '2', tu: 'g' } }],
    form: () => fld('eq', 'Chemical equation (balanced automatically)', input('eq', { placeholder: 'e.g. H2 + O2 -> H2O', value: 'H2 + O2 -> H2O', required: true }), '<span class="eq-preview"></span>') +
      row(fld('giv', 'Given substance', select('giv', [])), fld('amt', 'Given amount', input('amt', { inputmode: 'decimal', placeholder: 'e.g. 4.00', required: true }))) +
      row(fld('gu', 'Given unit', select('gu', [['g', 'grams'], ['mol', 'moles'], ['particles', 'particles']], 'g')), fld('tgt', 'Find amount of', select('tgt', []))) +
      fld('tu', 'Answer unit', select('tu', [['g', 'grams'], ['mol', 'moles'], ['particles', 'particles']], 'g')),
    mount(root) {
      const eqI = U.$('#f-eq', root); let t;
      const go = () => fillSpecies(root, eqI, [['giv', null], ['tgt', null]]);
      eqI.addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 250); }); go();
    },
    beforeFill(root, v) { const e = U.$('#f-eq', root); e.value = v.eq; fillSpecies(root, e, [['giv', null], ['tgt', null]]); },
    compute(v) {
      const bal = F.balance(v.eq);
      if (!bal.ok) return err(bal.error);
      const G = bal.species[+v.giv], T = bal.species[+v.tgt];
      if (!G || !T) return err('Choose the given and target substances.');
      const p = parseVal(v.amt, 'the given amount'); if (p.e) return err(p.e);
      if (p.v <= 0) return err('The given amount must be positive.');
      const MG = F.molarMass(G.parsed).total, MT = F.molarMass(T.parsed).total;
      const gh = U.fHTML(G.text), th = U.fHTML(T.text);
      const entG = F.entityFor(G.parsed), entT = F.entityFor(T.parsed);
      const uLbl = (u, ent) => (u === 'g' ? 'g' : u === 'mol' ? 'mol' : ent);
      const steps = [];
      steps.push({ title: 'Given and required', body: 'Given: <b>' + esc(v.amt) + ' ' + uLbl(v.gu, entG) + ' ' + gh + '</b>. Find: amount of <b>' + th + '</b> in ' + uLbl(v.tu, entT) + '.' });
      steps.push({ title: 'Balance the equation', body: '<div class="eq">' + F.equationHTML(bal.species, true) + '</div>' + (bal.alreadyBalanced ? '<p>The equation was already balanced.</p>' : '<p>Coefficients: ' + bal.species.map((s) => s.coef + ' ' + U.fHTML(s.text)).join(', ') + '.</p>') + UI.table(['Element', 'Reactants', 'Products'], bal.table.map((t) => [t.label, t.after[0], t.after[1]])) });
      const needM = [];
      if (v.gu === 'g') needM.push([G, MG]);
      if (v.tu === 'g' && T !== G) needM.push([T, MT]);
      if (needM.length) steps.push({ title: 'Molar masses', body: needM.map(([s, M]) => 'M(' + U.fHTML(s.text) + ') = ' + F.molarMass(s.parsed).rows.map((r) => r.count + '(' + r.mass + ')').join(' + ') + ' = <b>' + M.toFixed(3) + ' g/mol</b>').join('<br>') });
      let nG;
      if (v.gu === 'g') { nG = p.v / MG; steps.push({ title: 'Convert the given amount to moles', body: UI.eq(esc(v.amt) + ' g ' + gh + ' × ' + UI.frac('1 mol ' + gh, MG.toFixed(3) + ' g ' + gh) + ' = ' + num(nG) + ' mol ' + gh) }); }
      else if (v.gu === 'particles') { nG = p.v / NA; steps.push({ title: 'Convert the given amount to moles', body: UI.eq(num(p.v) + ' ' + entG + ' ÷ 6.02214076 × 10' + U.supNum(23) + ' mol⁻¹ = ' + num(nG) + ' mol') }); }
      else { nG = p.v; steps.push({ title: 'Moles of the given substance', body: 'Already in moles: ' + num(nG) + ' mol ' + gh + '.' }); }
      const nT = nG * T.coef / G.coef;
      steps.push({ title: 'Use the mole ratio', body: 'From the balanced equation, ' + G.coef + ' mol ' + gh + ' ↔ ' + T.coef + ' mol ' + th + '.' + UI.eq(num(nG) + ' mol ' + gh + ' × ' + UI.frac(T.coef + ' mol ' + th, G.coef + ' mol ' + gh) + ' = ' + num(nT) + ' mol ' + th) });
      let result, unit;
      if (v.tu === 'g') { result = nT * MT; unit = 'g'; steps.push({ title: 'Convert to grams', body: UI.eq(num(nT) + ' mol × ' + UI.frac(MT.toFixed(3) + ' g', '1 mol') + ' = ' + num(result) + ' g ' + th) }); }
      else if (v.tu === 'particles') { result = nT * NA; unit = entT; steps.push({ title: 'Convert to particles', body: UI.eq(num(nT) + ' mol × 6.02214076 × 10' + U.supNum(23) + ' mol⁻¹ = ' + num(result) + ' ' + entT) }); }
      else { result = nT; unit = 'mol'; }
      const r = rnd(result, p.sf);
      steps.push({ title: 'Final answer', body: '<div class="big">' + (r ? r.html : num(result)) + ' ' + unit + ' ' + th + '</div><p>' + (p.sf ? sfNote(p.sf) + ' Coefficients are exact.' : '') + '</p>' });
      return { answer: (r ? r.html : num(result)) + ' ' + unit + ' ' + th, answerNote: 'Unrounded: ' + num(result), formula: 'given → mol → × (' + T.coef + '/' + G.coef + ') → ' + (v.tu === 'g' ? 'g' : v.tu), summary: 'Balanced: ' + F.equationHTML(bal.species, true) + '. ' + (v.gu === 'g' ? esc(v.amt) + ' g ÷ ' + MG.toFixed(3) + ' g/mol = ' + num(nG) + ' mol; ' : '') + '× ' + T.coef + '/' + G.coef + ' = ' + num(nT) + ' mol ' + th + (v.tu === 'g' ? '; × ' + MT.toFixed(3) + ' g/mol' : '') + '.', steps };
    }
  });

  // =====================================================================
  def({
    id: 'limiting', title: 'Limiting Reactant & Yield', cat: 'Reactions', topic: 'stoichiometry', icon: 'target',
    desc: 'Find the limiting reactant, theoretical yield, leftover excess and percent yield.',
    examples: [{ label: '4.00 g H₂ + 16.0 g O₂', v: { eq: 'H2 + O2 -> H2O', a0: '4.00', u0: 'g', a1: '16.0', u1: 'g', prod: '2', act: '15.0' } }, { label: '2.0 mol H₂ + 2.0 mol O₂', v: { eq: 'H2 + O2 -> H2O', a0: '2.0', u0: 'mol', a1: '2.0', u1: 'mol', prod: '2', act: '' } }, { label: 'N₂ + H₂ → NH₃', v: { eq: 'N2 + H2 -> NH3', a0: '28.0', u0: 'g', a1: '10.0', u1: 'g', prod: '2', act: '' } }],
    form: () => fld('eq', 'Chemical equation', input('eq', { value: 'H2 + O2 -> H2O', required: true }), '<span class="eq-preview"></span>') +
      '<div class="reactant-inputs"></div>' +
      row(fld('prod', 'Product', select('prod', [])), fld('act', 'Actual yield in g (optional)', input('act', { inputmode: 'decimal', placeholder: 'for percent yield' }))),
    mount(root) {
      const eqI = U.$('#f-eq', root); let t;
      const go = () => {
        const bal = fillSpecies(root, eqI, [['prod', 1]]);
        const box = U.$('.reactant-inputs', root);
        if (!bal) { box.innerHTML = ''; return; }
        const reacts = bal.species.filter((s) => s.side === 0);
        const old = {}; U.$$('input,select', box).forEach((el) => (old[el.name] = el.value));
        box.innerHTML = reacts.map((s, i) => row(fld('a' + i, 'Amount of ' + U.fHTML(s.text), input('a' + i, { inputmode: 'decimal', value: old['a' + i] || '' })), fld('u' + i, 'Unit', select('u' + i, [['g', 'grams'], ['mol', 'moles']], old['u' + i] || 'g')))).join('');
      };
      eqI.addEventListener('input', () => { clearTimeout(t); t = setTimeout(go, 250); }); go();
      root._refill = go;
    },
    beforeFill(root, v) { const e = U.$('#f-eq', root); e.value = v.eq; if (root._refill) root._refill(); },
    compute(v) {
      const bal = F.balance(v.eq);
      if (!bal.ok) return err(bal.error);
      const reacts = bal.species.filter((s) => s.side === 0);
      if (reacts.length < 2) return err('A limiting-reactant problem needs at least two reactants.');
      const P = bal.species[+v.prod];
      if (!P || P.side !== 1) return err('Choose a product.');
      const MP = F.molarMass(P.parsed).total;
      const ph = U.fHTML(P.text);
      const data = [];
      for (let i = 0; i < reacts.length; i++) {
        const s = reacts[i]; const pv = parseVal(v['a' + i], 'the amount of ' + s.text); if (pv.e) return err(pv.e);
        if (pv.v <= 0) return err('Amounts must be positive.');
        const M = F.molarMass(s.parsed).total;
        const n = v['u' + i] === 'g' ? pv.v / M : pv.v;
        data.push({ s, M, n, raw: v['a' + i], unit: v['u' + i], sf: pv.sf, prodMol: (n * P.coef) / s.coef });
      }
      const lim = data.reduce((a, b) => (b.prodMol < a.prodMol ? b : a));
      const theo = lim.prodMol * MP;
      const sf = data.every((d) => d.sf) ? Math.min.apply(null, data.map((d) => d.sf)) : null;
      const steps = [];
      steps.push({ title: 'Balance the equation', body: '<div class="eq">' + F.equationHTML(bal.species, true) + '</div>' });
      steps.push({ title: 'Convert each reactant to moles', body: data.map((d) => d.unit === 'g' ? 'n(' + U.fHTML(d.s.text) + ') = ' + esc(d.raw) + ' g ÷ ' + d.M.toFixed(3) + ' g/mol = <b>' + num(d.n) + ' mol</b>' : 'n(' + U.fHTML(d.s.text) + ') = <b>' + num(d.n) + ' mol</b> (given)').join('<br>') });
      steps.push({ title: 'Product possible from each reactant', body: data.map((d) => U.fHTML(d.s.text) + ': ' + num(d.n) + ' mol × ' + UI.frac(P.coef + ' mol ' + ph, d.s.coef + ' mol ' + U.fHTML(d.s.text)) + ' = <b>' + num(d.prodMol) + ' mol ' + ph + '</b>').join('<br>') });
      steps.push({ title: 'Identify the limiting reactant', body: '<b>' + U.fHTML(lim.s.text) + '</b> produces the least product (' + num(lim.prodMol) + ' mol), so it runs out first and limits the reaction. ' + data.filter((d) => d !== lim).map((d) => U.fHTML(d.s.text)).join(', ') + ' ' + (data.length > 2 ? 'are' : 'is') + ' in excess.' });
      const tr = rnd(theo, sf);
      steps.push({ title: 'Theoretical yield', body: UI.eq(num(lim.prodMol) + ' mol ' + ph + ' × ' + MP.toFixed(3) + ' g/mol = ' + num(theo) + ' g') + 'Theoretical yield = <b>' + (tr ? tr.html : num(theo)) + ' g ' + ph + '</b>' });
      const excessTxt = data.filter((d) => d !== lim).map((d) => {
        const used = (lim.n * d.s.coef) / lim.s.coef; const left = d.n - used;
        return U.fHTML(d.s.text) + ': used ' + num(lim.n) + ' × ' + d.s.coef + '/' + lim.s.coef + ' = ' + num(used) + ' mol; left = ' + num(d.n) + ' − ' + num(used) + ' = <b>' + num(left) + ' mol</b> (' + num(left * d.M) + ' g)';
      });
      steps.push({ title: 'Excess reactant remaining', body: excessTxt.join('<br>') });
      let answer = 'Limiting: <b>' + U.fHTML(lim.s.text) + '</b> · Theoretical yield: <b>' + (tr ? tr.html : num(theo)) + ' g ' + ph + '</b>';
      if (v.act && v.act.trim()) {
        const a = parseVal(v.act, 'the actual yield'); if (a.e) return err(a.e);
        const pct = (a.v / theo) * 100;
        const psf = a.sf && sf ? Math.min(a.sf, sf) : 3;
        const pr = SF.roundSig(pct, psf);
        steps.push({ title: 'Percent yield', body: UI.eq('% yield = ' + UI.frac('actual yield', 'theoretical yield') + ' × 100% = ' + UI.frac(esc(v.act) + ' g', num(theo) + ' g') + ' × 100% = ' + pr.html + '%') + (pct > 100 ? '<p class="bad">A yield above 100% usually means the product was impure or still wet.</p>' : '') });
        answer += ' · Percent yield: <b>' + pr.html + '%</b>';
      }
      return { answer, summary: 'Compare the product each reactant can make; ' + esc(lim.s.text) + ' makes the least (' + num(lim.prodMol) + ' mol ' + esc(P.text) + '), so it is limiting. Theoretical yield = ' + num(theo) + ' g.', formula: 'smallest product amount ⇒ limiting; % yield = actual/theoretical × 100%', steps };
    }
  });

  // =====================================================================
  def({
    id: 'percentyield', title: 'Percent Yield', cat: 'Reactions', topic: 'stoichiometry', icon: 'chart',
    desc: 'Compare actual and theoretical yield.',
    examples: [{ label: '15.0 of 18.0 g', v: { act: '15.0', theo: '18.0' } }, { label: '42.5 of 50.0 g', v: { act: '42.5', theo: '50.0' } }],
    form: () => row(fld('act', 'Actual yield (g)', input('act', { inputmode: 'decimal', required: true })), fld('theo', 'Theoretical yield (g)', input('theo', { inputmode: 'decimal', required: true }))),
    compute(v) {
      const a = parseVal(v.act, 'actual yield'), t = parseVal(v.theo, 'theoretical yield');
      if (a.e) return err(a.e); if (t.e) return err(t.e);
      if (t.v <= 0 || a.v < 0) return err('Yields must be positive.');
      const pct = (a.v / t.v) * 100; const sf = a.sf && t.sf ? Math.min(a.sf, t.sf) : 3;
      const r = SF.roundSig(pct, sf);
      const steps = [
        { title: 'Given', body: 'Actual yield = ' + esc(v.act) + ' g; theoretical yield = ' + esc(v.theo) + ' g.' },
        { title: 'Formula', body: UI.eq('% yield = ' + UI.frac('actual yield', 'theoretical yield') + ' × 100%') },
        { title: 'Substitute', body: UI.eq(UI.frac(esc(v.act) + ' g', esc(v.theo) + ' g') + ' × 100% = ' + num(pct) + '%') + '<p>Grams cancel — percent yield has no unit other than %.</p>' },
        { title: 'Final answer', body: '<div class="big">' + r.html + '%</div><p>Division → fewest sig figs (' + sf + ').' + (pct > 100 ? ' <span class="bad">Above 100% suggests an impure or wet product, or an error.</span>' : '') + '</p>' }
      ];
      return { answer: r.html + '%', formula: '% yield = (actual / theoretical) × 100%', summary: '(' + esc(v.act) + ' ÷ ' + esc(v.theo) + ') × 100% = ' + r.html + '%.', steps };
    }
  });

  // Balancer lives on its own tool page; register a link entry for the hub.
  S.push({ id: 'balancer', title: 'Equation Balancer', cat: 'Reactions', topic: 'stoichiometry', icon: 'scale', desc: 'Balance any chemical equation, with atom counts and the algebra shown.', href: '#/tools/balancer' });

  const byId = {}; S.forEach((s) => (byId[s.id] = s));
  const CATS = ['Measurement', 'Moles & formulas', 'Atomic structure', 'Bonding & forces', 'Reactions'];
  C.solvers = { list: S, byId, CATS };
})();
