/* Catalyst — units & dimensional analysis.
 * Each unit is defined relative to a parent: rel [a, b] means "a <unit> = b <parent>".
 * Conversion chains walk the unit tree, producing one conversion factor per step. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;

  const CATS = {
    mass: { name: 'Mass', base: 'g', units: {
      g: { name: 'gram' },
      kg: { name: 'kilogram', parent: 'g', rel: [1, 1000] },
      mg: { name: 'milligram', parent: 'g', rel: [1000, 1] },
      'µg': { name: 'microgram', parent: 'mg', rel: [1000, 1] },
      ng: { name: 'nanogram', parent: 'µg', rel: [1000, 1] },
      t: { name: 'metric ton', parent: 'kg', rel: [1, 1000] },
      lb: { name: 'pound', parent: 'g', rel: [1, 453.59237] },
      oz: { name: 'ounce', parent: 'lb', rel: [16, 1] },
      amu: { name: 'atomic mass unit (u)', parent: 'g', rel: [1, 1.66053906660e-24], approx: true }
    } },
    length: { name: 'Length', base: 'm', units: {
      m: { name: 'meter' },
      km: { name: 'kilometer', parent: 'm', rel: [1, 1000] },
      cm: { name: 'centimeter', parent: 'm', rel: [100, 1] },
      mm: { name: 'millimeter', parent: 'cm', rel: [10, 1] },
      'µm': { name: 'micrometer', parent: 'mm', rel: [1000, 1] },
      nm: { name: 'nanometer', parent: 'm', rel: [1e9, 1] },
      pm: { name: 'picometer', parent: 'nm', rel: [1000, 1] },
      'Å': { name: 'ångström', parent: 'nm', rel: [10, 1] },
      in: { name: 'inch', parent: 'cm', rel: [1, 2.54] },
      ft: { name: 'foot', parent: 'in', rel: [1, 12] },
      yd: { name: 'yard', parent: 'ft', rel: [1, 3] },
      mi: { name: 'mile', parent: 'ft', rel: [1, 5280] }
    } },
    volume: { name: 'Volume', base: 'L', units: {
      L: { name: 'liter' },
      mL: { name: 'milliliter', parent: 'L', rel: [1000, 1] },
      'cm³': { name: 'cubic centimeter', parent: 'mL', rel: [1, 1] },
      'µL': { name: 'microliter', parent: 'mL', rel: [1000, 1] },
      dL: { name: 'deciliter', parent: 'L', rel: [10, 1] },
      'dm³': { name: 'cubic decimeter', parent: 'L', rel: [1, 1] },
      'm³': { name: 'cubic meter', parent: 'L', rel: [1, 1000] },
      gal: { name: 'US gallon', parent: 'L', rel: [1, 3.785411784] },
      qt: { name: 'US quart', parent: 'gal', rel: [4, 1] },
      'fl oz': { name: 'US fluid ounce', parent: 'qt', rel: [32, 1] }
    } },
    time: { name: 'Time', base: 's', units: {
      s: { name: 'second' },
      ms: { name: 'millisecond', parent: 's', rel: [1000, 1] },
      'µs': { name: 'microsecond', parent: 'ms', rel: [1000, 1] },
      ns: { name: 'nanosecond', parent: 'µs', rel: [1000, 1] },
      min: { name: 'minute', parent: 's', rel: [1, 60] },
      h: { name: 'hour', parent: 'min', rel: [1, 60] },
      day: { name: 'day', parent: 'h', rel: [1, 24] },
      week: { name: 'week', parent: 'day', rel: [1, 7] },
      yr: { name: 'year (365.25 d)', parent: 'day', rel: [1, 365.25] }
    } },
    pressure: { name: 'Pressure', base: 'Pa', units: {
      Pa: { name: 'pascal' },
      kPa: { name: 'kilopascal', parent: 'Pa', rel: [1, 1000] },
      atm: { name: 'atmosphere', parent: 'kPa', rel: [1, 101.325] },
      mmHg: { name: 'millimeter of mercury', parent: 'atm', rel: [760, 1] },
      torr: { name: 'torr', parent: 'mmHg', rel: [1, 1] },
      bar: { name: 'bar', parent: 'kPa', rel: [1, 100] },
      psi: { name: 'pound per square inch', parent: 'atm', rel: [14.6959, 1], approx: true }
    } },
    energy: { name: 'Energy', base: 'J', units: {
      J: { name: 'joule' },
      kJ: { name: 'kilojoule', parent: 'J', rel: [1, 1000] },
      cal: { name: 'calorie', parent: 'J', rel: [1, 4.184] },
      kcal: { name: 'kilocalorie (Cal)', parent: 'cal', rel: [1, 1000] }
    } },
    amount: { name: 'Amount', base: 'mol', units: {
      mol: { name: 'mole' },
      mmol: { name: 'millimole', parent: 'mol', rel: [1000, 1] },
      'µmol': { name: 'micromole', parent: 'mmol', rel: [1000, 1] },
      kmol: { name: 'kilomole', parent: 'mol', rel: [1, 1000] }
    } },
    temperature: { name: 'Temperature', base: 'K', special: true, units: {
      K: { name: 'kelvin' }, '°C': { name: 'degree Celsius' }, '°F': { name: 'degree Fahrenheit' }
    } }
  };

  const ALIASES = { ug: 'µg', mcg: 'µg', um: 'µm', uL: 'µL', ul: 'µL', ml: 'mL', l: 'L', cc: 'cm³', cm3: 'cm³', dm3: 'dm³', m3: 'm³', A: 'Å', hr: 'h', hrs: 'h', sec: 's', mins: 'min', days: 'day', C: '°C', F: '°F', degC: '°C', degF: '°F', us: 'µs', umol: 'µmol', lbs: 'lb', floz: 'fl oz' };

  function findUnit(sym) {
    const s = ALIASES[sym] || sym;
    for (const k in CATS) if (CATS[k].units[s]) return { cat: k, sym: s };
    return null;
  }
  function pathToRoot(cat, sym) {
    const units = CATS[cat].units; const path = [sym];
    while (units[path[path.length - 1]].parent) path.push(units[path[path.length - 1]].parent);
    return path;
  }

  /** Build the chain of conversion factors from -> to within a category. */
  function chain(cat, from, to) {
    const units = CATS[cat].units;
    const up = pathToRoot(cat, from), down = pathToRoot(cat, to);
    let lca = up.find((u) => down.indexOf(u) !== -1);
    const steps = [];
    for (let i = 0; i < up.indexOf(lca); i++) {
      const child = up[i], u = units[child];
      // multiply by (b parent / a child)
      steps.push({ num: { v: u.rel[1], u: u.parent }, den: { v: u.rel[0], u: child }, factor: u.rel[1] / u.rel[0], approx: !!u.approx });
    }
    const downSeg = down.slice(0, down.indexOf(lca)).reverse();
    downSeg.forEach((child) => {
      const u = units[child];
      steps.push({ num: { v: u.rel[0], u: child }, den: { v: u.rel[1], u: u.parent }, factor: u.rel[0] / u.rel[1], approx: !!u.approx });
    });
    return steps;
  }

  function convertTemp(v, from, to) {
    const steps = [];
    if (from === to) return { value: v, steps };
    let c;
    if (from === '°C') c = v;
    else if (from === 'K') { c = v - 273.15; steps.push({ formula: '°C = K − 273.15', sub: '°C = ' + v + ' − 273.15', result: c, unit: '°C' }); }
    else { c = (5 / 9) * (v - 32); steps.push({ formula: '°C = (5/9)(°F − 32)', sub: '°C = (5/9)(' + v + ' − 32)', result: c, unit: '°C' }); }
    if (to === '°C') return { value: c, steps };
    if (to === 'K') { const k = c + 273.15; steps.push({ formula: 'K = °C + 273.15', sub: 'K = ' + U.fmtText(c, 8) + ' + 273.15', result: k, unit: 'K' }); return { value: k, steps }; }
    const f = (9 / 5) * c + 32;
    steps.push({ formula: '°F = (9/5)°C + 32', sub: '°F = (9/5)(' + U.fmtText(c, 8) + ') + 32', result: f, unit: '°F' });
    return { value: f, steps };
  }

  /** Main conversion: returns value, chain and sig-fig info. valueStr keeps written precision. */
  function convert(valueStr, from, to) {
    const fu = findUnit(from), tu = findUnit(to);
    if (!fu || !tu) return { ok: false, error: 'Unknown unit.' };
    if (fu.cat !== tu.cat) return { ok: false, error: 'Cannot convert ' + CATS[fu.cat].name.toLowerCase() + ' (' + fu.sym + ') to ' + CATS[tu.cat].name.toLowerCase() + ' (' + tu.sym + ').' };
    const v = U.parseNumber(valueStr);
    if (!isFinite(v)) return { ok: false, error: 'Enter a numeric starting value, e.g. 2.50 or 1.5e3.' };
    const sf = C.sigfigs.count(valueStr);
    if (CATS[fu.cat].special) {
      if (fu.sym === 'K' && v < 0) return { ok: false, error: 'Kelvin temperatures cannot be negative.' };
      const t = convertTemp(v, fu.sym, tu.sym);
      // temperature: additive -> decimal-place rule
      let rounded = null;
      if (sf.ok) {
        // K <-> °C adds an exact constant: keep the input's decimal place. °F involves ×(9/5): keep its sig figs.
        const usesF = fu.sym === '°F' || tu.sym === '°F';
        rounded = usesF ? C.sigfigs.roundSig(t.value, Math.max(1, sf.count)) : C.sigfigs.roundPlace(t.value, sf.place);
      }
      if (tu.sym === 'K' && t.value < 0) return { ok: false, error: 'That temperature is below absolute zero (0 K), which is impossible.' };
      return { ok: true, cat: fu.cat, special: true, from: fu.sym, to: tu.sym, input: v, value: t.value, tempSteps: t.steps, rounded, sf };
    }
    const steps = chain(fu.cat, fu.sym, tu.sym);
    const value = steps.reduce((acc, s) => acc * s.factor, v);
    const approx = steps.some((s) => s.approx);
    const rounded = sf.ok && v !== 0 ? C.sigfigs.roundSig(value, sf.count) : null;
    return { ok: true, cat: fu.cat, from: fu.sym, to: tu.sym, input: v, value, steps, approx, rounded, sf };
  }

  const PREFIXES = [
    ['tera', 'T', 12], ['giga', 'G', 9], ['mega', 'M', 6], ['kilo', 'k', 3], ['hecto', 'h', 2], ['deka', 'da', 1],
    ['(base)', '—', 0], ['deci', 'd', -1], ['centi', 'c', -2], ['milli', 'm', -3], ['micro', 'µ', -6], ['nano', 'n', -9], ['pico', 'p', -12], ['femto', 'f', -15]
  ];

  C.units = { CATS, findUnit, convert, chain, PREFIXES };
})();
