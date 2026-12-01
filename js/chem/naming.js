/* Catalyst — ions, ionic & binary molecular compound naming and formula writing. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;
  const E = C.elements;

  // Cations. variable: true -> Stock (Roman numeral) naming
  const CATIONS = [
    { f: 'H', q: 1, name: 'hydrogen' },
    { f: 'Li', q: 1, name: 'lithium' }, { f: 'Na', q: 1, name: 'sodium' }, { f: 'K', q: 1, name: 'potassium' },
    { f: 'Rb', q: 1, name: 'rubidium' }, { f: 'Cs', q: 1, name: 'cesium' }, { f: 'Ag', q: 1, name: 'silver' },
    { f: 'NH4', q: 1, name: 'ammonium', poly: true },
    { f: 'Be', q: 2, name: 'beryllium' }, { f: 'Mg', q: 2, name: 'magnesium' }, { f: 'Ca', q: 2, name: 'calcium' },
    { f: 'Sr', q: 2, name: 'strontium' }, { f: 'Ba', q: 2, name: 'barium' }, { f: 'Zn', q: 2, name: 'zinc' }, { f: 'Cd', q: 2, name: 'cadmium' },
    { f: 'Al', q: 3, name: 'aluminum' }, { f: 'Ga', q: 3, name: 'gallium' },
    { f: 'Fe', q: 2, name: 'iron', variable: true }, { f: 'Fe', q: 3, name: 'iron', variable: true },
    { f: 'Cu', q: 1, name: 'copper', variable: true }, { f: 'Cu', q: 2, name: 'copper', variable: true },
    { f: 'Co', q: 2, name: 'cobalt', variable: true }, { f: 'Co', q: 3, name: 'cobalt', variable: true },
    { f: 'Ni', q: 2, name: 'nickel', variable: true },
    { f: 'Cr', q: 2, name: 'chromium', variable: true }, { f: 'Cr', q: 3, name: 'chromium', variable: true },
    { f: 'Mn', q: 2, name: 'manganese', variable: true },
    { f: 'Sn', q: 2, name: 'tin', variable: true }, { f: 'Sn', q: 4, name: 'tin', variable: true },
    { f: 'Pb', q: 2, name: 'lead', variable: true }, { f: 'Pb', q: 4, name: 'lead', variable: true },
    { f: 'Hg', q: 2, name: 'mercury', variable: true }, { f: 'Au', q: 3, name: 'gold', variable: true }
  ];
  const ANIONS = [
    { f: 'F', q: -1, name: 'fluoride' }, { f: 'Cl', q: -1, name: 'chloride' }, { f: 'Br', q: -1, name: 'bromide' }, { f: 'I', q: -1, name: 'iodide' },
    { f: 'O', q: -2, name: 'oxide' }, { f: 'S', q: -2, name: 'sulfide' }, { f: 'Se', q: -2, name: 'selenide' },
    { f: 'N', q: -3, name: 'nitride' }, { f: 'P', q: -3, name: 'phosphide' }, { f: 'H', q: -1, name: 'hydride' },
    { f: 'OH', q: -1, name: 'hydroxide', poly: true }, { f: 'CN', q: -1, name: 'cyanide', poly: true },
    { f: 'NO3', q: -1, name: 'nitrate', poly: true }, { f: 'NO2', q: -1, name: 'nitrite', poly: true },
    { f: 'HCO3', q: -1, name: 'hydrogen carbonate (bicarbonate)', poly: true, short: 'hydrogen carbonate' },
    { f: 'HSO4', q: -1, name: 'hydrogen sulfate', poly: true },
    { f: 'CH3COO', q: -1, name: 'acetate', poly: true }, { f: 'C2H3O2', q: -1, name: 'acetate', poly: true, alt: true },
    { f: 'ClO', q: -1, name: 'hypochlorite', poly: true }, { f: 'ClO2', q: -1, name: 'chlorite', poly: true },
    { f: 'ClO3', q: -1, name: 'chlorate', poly: true }, { f: 'ClO4', q: -1, name: 'perchlorate', poly: true },
    { f: 'MnO4', q: -1, name: 'permanganate', poly: true },
    { f: 'H2PO4', q: -1, name: 'dihydrogen phosphate', poly: true },
    { f: 'SO4', q: -2, name: 'sulfate', poly: true }, { f: 'SO3', q: -2, name: 'sulfite', poly: true },
    { f: 'CO3', q: -2, name: 'carbonate', poly: true }, { f: 'HPO4', q: -2, name: 'hydrogen phosphate', poly: true },
    { f: 'CrO4', q: -2, name: 'chromate', poly: true }, { f: 'Cr2O7', q: -2, name: 'dichromate', poly: true },
    { f: 'C2O4', q: -2, name: 'oxalate', poly: true }, { f: 'O2', q: -2, name: 'peroxide', poly: true },
    { f: 'PO4', q: -3, name: 'phosphate', poly: true }
  ];
  const ROMAN = ['', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII'];
  const PREFIX = ['', 'mono', 'di', 'tri', 'tetra', 'penta', 'hexa', 'hepta', 'octa', 'nona', 'deca'];
  const IDE = { H: 'hydride', B: 'boride', C: 'carbide', N: 'nitride', O: 'oxide', F: 'fluoride', Si: 'silicide', P: 'phosphide', S: 'sulfide', Cl: 'chloride', As: 'arsenide', Se: 'selenide', Br: 'bromide', Te: 'telluride', I: 'iodide', At: 'astatide' };
  const COMMON = { H2O: 'water', NH3: 'ammonia', CH4: 'methane', H2O2: 'hydrogen peroxide' };

  const gcd = (a, b) => (b ? gcd(b, a % b) : Math.abs(a));
  const cationName = (c) => c.name + (c.variable ? '(' + ROMAN[c.q] + ')' : '');
  const anionShort = (a) => a.short || a.name;
  const ionLabel = (ion) => ion.f + '^' + (Math.abs(ion.q) > 1 ? Math.abs(ion.q) : '') + (ion.q > 0 ? '+' : '-');

  /** Write the formula of an ionic compound from a cation and anion (criss-cross + reduce). */
  function ionicFormula(cat, an) {
    const a = Math.abs(an.q), c = cat.q;
    const g = gcd(a, c);
    const nc = a / g, na = c / g;
    const part = (ion, n) => (n === 1 ? ion.f : (ion.poly ? '(' + ion.f + ')' + n : ion.f + n));
    const formula = part(cat, nc) + part(an, na);
    const steps = [
      { title: 'Identify the ions', body: 'Cation: ' + U.fHTML(ionLabel(cat)) + ' (' + cationName(cat) + '). Anion: ' + U.fHTML(ionLabel(an)) + ' (' + anionShort(an) + ').' },
      { title: 'Balance the charges', body: 'The total positive charge must equal the total negative charge. Least common multiple of ' + c + ' and ' + a + ' = ' + (c * a / g) + '. So we need ' + nc + ' × (' + c + '+) = ' + (nc * c) + '+ and ' + na + ' × (' + a + '−) = ' + (na * a) + '−.' },
      { title: 'Write the formula', body: 'Cation first, then anion; use subscripts for the counts' + ((cat.poly && nc > 1) || (an.poly && na > 1) ? ' and parentheses around a polyatomic ion that appears more than once' : '') + ': <b>' + U.fHTML(formula) + '</b>.' }
    ];
    return { formula, name: cationName(cat) + ' ' + anionShort(an), nc, na, steps };
  }

  /** Name a formula (ionic, or binary molecular). Returns steps. */
  function nameFormula(input) {
    const s = U.normalizeFormulaInput(input).replace(/\s+/g, '');
    const p = C.formula.parse(s);
    if (!p.ok) return { ok: false, error: p.error };
    if (p.charge) return { ok: false, error: 'Enter a neutral compound (no charge).' };
    if (COMMON[s]) return { ok: true, type: 'common', name: COMMON[s], steps: [{ title: 'Common name', body: U.fHTML(s) + ' is almost always called by its common name, <b>' + COMMON[s] + '</b>.' }] };
    // ---- ionic? starts with metal or NH4
    let catF = null, catN = 1, rest = '';
    let m;
    if ((m = s.match(/^\(NH4\)(\d+)(.*)$/))) { catF = 'NH4'; catN = +m[1]; rest = m[2]; }
    else if ((m = s.match(/^NH4(.*)$/))) { catF = 'NH4'; rest = m[1]; }
    else if ((m = s.match(/^([A-Z][a-z]?)(\d*)(.*)$/)) && E.bySym[m[1]] && E.bySym[m[1]].metal) { catF = m[1]; catN = m[2] ? +m[2] : 1; rest = m[3]; }
    if (catF) {
      // candidate readings of the anion part: monatomic first, then polyatomic
      const cands = [];
      if ((m = rest.match(/^\((.+)\)(\d+)$/))) { const a = ANIONS.find((x) => x.f === m[1] && x.poly); if (a) cands.push({ an: a, n: +m[2] }); }
      else {
        const mm = rest.match(/^([A-Z][a-z]?)(\d*)$/);
        if (mm) { const a = ANIONS.find((x) => !x.poly && x.f === mm[1]); if (a) cands.push({ an: a, n: mm[2] ? +mm[2] : 1 }); }
        const pa = ANIONS.find((x) => x.poly && x.f === rest); if (pa) cands.push({ an: pa, n: 1 });
      }
      if (!cands.length) return { ok: false, error: 'Catalyst could not recognise the anion "' + rest + '". Check the formula, or see the polyatomic ion table in the Library.' };
      const options = CATIONS.filter((c) => c.f === catF);
      const pickC = cands.find((x) => options.some((c) => c.q === (x.n * Math.abs(x.an.q)) / catN)) || cands[0];
      const an = pickC.an, anN = pickC.n;
      const totalNeg = anN * Math.abs(an.q);
      const q = totalNeg / catN;
      const cat = options.find((c) => c.q === q);
      if (!Number.isInteger(q) || !cat) {
        const usual = options.map((c) => c.q + '+').join(' or ');
        return { ok: false, error: 'The charges do not work out: ' + anN + ' × ' + an.f + ' (' + an.q + ') would need ' + catF + ' to be ' + (Number.isInteger(q) ? q + '+' : q.toFixed(2) + '+') + (usual ? ', but ' + catF + ' usually forms ' + usual : '') + '.' };
      }
      const steps = [
        { title: 'Classify', body: (catF === 'NH4' ? 'It starts with the ammonium ion' : catF + ' is a metal') + ', so this is an <b>ionic compound</b>: name the cation, then the anion.' },
        { title: 'Identify the anion', body: (an.poly ? 'Polyatomic ion ' : 'Monatomic anion ') + U.fHTML(ionLabel(an)) + ' = <b>' + anionShort(an) + '</b>' + (anN > 1 ? ', and there are ' + anN + ' of them (total charge ' + totalNeg + '−).' : '.') },
        cat.variable
          ? { title: 'Find the metal\'s charge', body: catF + ' can form more than one ion, so work out its charge: total negative charge ' + totalNeg + '− shared by ' + catN + ' ' + catF + ' ion' + (catN > 1 ? 's' : '') + ' → each is ' + q + '+. Write it as a Roman numeral: (' + ROMAN[q] + ').' }
          : { title: 'Name the cation', body: U.fHTML(ionLabel(cat)) + ' has only one common charge, so no Roman numeral is used: <b>' + cat.name + '</b>.' },
        { title: 'Combine', body: 'Cation name + anion name = <b>' + cationName(cat) + ' ' + anionShort(an) + '</b>. (Prefixes like di- or tri- are not used for ionic compounds.)' }
      ];
      return { ok: true, type: 'ionic', name: cationName(cat) + ' ' + anionShort(an), cation: cat, anion: an, steps };
    }
    // ---- binary molecular (two nonmetals)
    if (p.order.length === 2 && p.order.every((x) => !E.bySym[x].metal)) {
      const [a, b] = p.order;
      const na = p.counts[a], nb = p.counts[b];
      if (na > 10 || nb > 10) return { ok: false, error: 'Subscripts above 10 are outside the prefix system Catalyst supports.' };
      if (!IDE[b]) return { ok: false, error: 'Catalyst does not have an "-ide" name for ' + b + '.' };
      if (a === 'H' && na <= 2) {
        const name = 'hydrogen ' + IDE[b];
        return { ok: true, type: 'molecular', name, steps: [
          { title: 'Classify', body: 'A binary compound of hydrogen with a nonmetal.' },
          { title: 'Name it', body: 'Hydrogen compounds such as HCl and H₂S are named without Greek prefixes: <b>' + name + '</b>. (Dissolved in water, some are named as acids, e.g. hydrochloric acid.)' }
        ] };
      }
      const first = (na > 1 ? PREFIX[na] : '') + E.bySym[a].name.toLowerCase();
      let pre = PREFIX[nb]; let root = IDE[b];
      if (/^o/.test(root) && /[ao]$/.test(pre)) pre = pre.slice(0, -1);
      const second = pre + root;
      const name = first + ' ' + second;
      const steps = [
        { title: 'Classify', body: 'Both ' + a + ' and ' + b + ' are nonmetals, so this is a <b>binary molecular (covalent) compound</b>. Use Greek prefixes to show how many atoms of each element there are.' },
        { title: 'First element', body: na + ' ' + a + ' atom' + (na > 1 ? 's' : '') + ' → ' + (na > 1 ? '"' + PREFIX[na] + '" + ' : '') + E.bySym[a].name.toLowerCase() + (na === 1 ? ' (mono- is omitted for the first element)' : '') + ' = <b>' + first + '</b>.' },
        { title: 'Second element', body: nb + ' ' + b + ' atom' + (nb > 1 ? 's' : '') + ' → "' + PREFIX[nb] + '" + ' + root + (pre !== PREFIX[nb] ? ' (the final vowel of the prefix is dropped before "o")' : '') + ' = <b>' + second + '</b>.' },
        { title: 'Combine', body: '<b>' + name + '</b>' }
      ];
      return { ok: true, type: 'molecular', name, steps };
    }
    return { ok: false, error: 'Catalyst names ionic compounds (metal or ammonium + anion) and binary molecular compounds (two nonmetals). This formula does not fit those patterns.' };
  }

  /** Convert a compound name to a formula. */
  function formulaFromName(input) {
    const n = String(input || '').toLowerCase().trim().replace(/\s+/g, ' ');
    if (!n) return { ok: false, error: 'Enter a compound name.' };
    for (const k in COMMON) if (COMMON[k] === n) return { ok: true, formula: k, type: 'common', steps: [{ title: 'Common name', body: '<b>' + n + '</b> is the common name for ' + U.fHTML(k) + '.' }] };
    // ionic: try every cation name (longest first)
    const cats = CATIONS.slice().sort((a, b) => cationName(b).length - cationName(a).length);
    for (const c of cats) {
      const cn = cationName(c).toLowerCase();
      const plain = c.name.toLowerCase();
      let rest = null;
      if (n.startsWith(cn + ' ')) rest = n.slice(cn.length + 1);
      else if (!c.variable && n.startsWith(plain + ' ')) rest = n.slice(plain.length + 1);
      else if (c.variable && n.startsWith(plain + ' (' + ROMAN[c.q].toLowerCase() + ') ')) rest = n.slice((plain + ' (' + ROMAN[c.q].toLowerCase() + ') ').length);
      if (rest == null) continue;
      const an = ANIONS.find((a) => !a.alt && (a.name === rest || anionShort(a) === rest || (a.name.indexOf('(') !== -1 && a.name.replace(/.*\((.*)\)/, '$1') === rest)));
      if (!an) continue;
      const r = ionicFormula(c, an);
      return { ok: true, type: 'ionic', formula: r.formula, steps: r.steps };
    }
    if (CATIONS.some((c) => c.variable && n.startsWith(c.name + ' ') && !/\(/.test(n))) {
      return { ok: false, error: 'This metal can form more than one ion — include the Roman numeral, e.g. "iron(III) oxide".' };
    }
    // molecular: prefix + element, prefix + ide
    const words = n.split(' ');
    if (words.length === 2) {
      const prefixes = PREFIX.map((p, i) => ({ p, i })).filter((x) => x.p).sort((a, b) => b.p.length - a.p.length);
      // try every prefix reading (including the dropped-vowel form before "o") and keep one whose root is valid
      const splitPrefix = (w, isValid) => {
        for (const { p, i } of prefixes) {
          const cands = [];
          if (w.startsWith(p)) cands.push(w.slice(p.length));
          if (w.startsWith(p.slice(0, -1)) && /^o/.test(w.slice(p.length - 1))) cands.push(w.slice(p.length - 1));
          const root = cands.find(isValid);
          if (root) return { count: i, root };
        }
        return { count: 1, root: w };
      };
      const isIde = (r) => Object.keys(IDE).some((k) => IDE[k] === r);
      const a = splitPrefix(words[0], (r) => !!E.find(r)), b = splitPrefix(words[1], isIde);
      const elA = E.find(a.root);
      const symB = Object.keys(IDE).find((k) => IDE[k] === b.root);
      if (elA && symB && !elA.metal) {
        const formula = elA.sym + (a.count > 1 ? a.count : '') + symB + (b.count > 1 ? b.count : '');
        return { ok: true, type: 'molecular', formula, steps: [
          { title: 'Classify', body: 'Greek prefixes and two nonmetals → a <b>binary molecular compound</b>. Prefixes give the subscripts directly (no charge balancing).' },
          { title: 'Read the prefixes', body: words[0] + ' → ' + a.count + ' ' + elA.sym + '; ' + words[1] + ' → ' + b.count + ' ' + symB + '.' },
          { title: 'Write the formula', body: '<b>' + U.fHTML(formula) + '</b>' }
        ] };
      }
    }
    return { ok: false, error: 'Catalyst could not interpret that name. Try forms like "calcium chloride", "iron(III) sulfate" or "dinitrogen tetroxide".' };
  }

  C.naming = { CATIONS, ANIONS, ionicFormula, nameFormula, formulaFromName, cationName, anionShort, ionLabel, PREFIX, ROMAN };
})();
