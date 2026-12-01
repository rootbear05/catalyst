/* Catalyst — learning modules for the seven core topics.
 * src codes: R = documents/chemistry-reviewer.pdf, F = documents/chemistry-formulas.pdf, S = Catalyst supplement (added content). */
(function () {
  'use strict';
  const C = window.Catalyst;

  const SECTIONS = [
    { id: 'overview', label: 'Overview' },
    { id: 'concepts', label: 'Core concepts' },
    { id: 'definitions', label: 'Definitions' },
    { id: 'formulas', label: 'Formulas' },
    { id: 'examples', label: 'Worked examples' },
    { id: 'mistakes', label: 'Common mistakes' },
    { id: 'tool', label: 'Interactive tool' },
    { id: 'practice', label: 'Practice' },
    { id: 'connections', label: 'Connections' },
    { id: 'review', label: 'Review' }
  ];

  const T = [];

  // =====================================================================
  T.push({
    id: 'sig-figs', num: 1, title: 'Significant Figures', color: 'butter',
    image: 'assets/chemistry/significant-figures.png',
    short: 'Count the digits that carry real measurement information — and report answers with honest precision.',
    tool: { solver: 'sigfigs', label: 'Sig-fig counter & calculator' },
    overview: {
      src: 'R',
      html: '<p><b>Significant figures (sig figs)</b> communicate the precision of a measured or calculated value. Digits that carry measurement information are significant; the final reported result should not imply more precision than the measurements support.</p><p>Every measurement has some uncertainty. If a balance reads 2.300 g, the scientist is claiming the mass is known to the thousandths place. Writing 2.3 g would throw that information away, and writing 2.30000 g would invent precision that does not exist. Sig figs are the shared language chemists use to avoid both errors.</p>'
    },
    objectives: [
      'Count the significant figures in any measured number, including numbers in scientific notation.',
      'Explain why leading zeros never count while captive zeros always count.',
      'Decide when trailing zeros are significant and when they are ambiguous.',
      'Apply the multiplication/division rule and the addition/subtraction rule.',
      'Round correctly, keeping guard digits until the final step.'
    ],
    concepts: [
      { title: 'Measured vs. exact numbers', src: 'S', html: '<p>Sig-fig rules apply to <b>measured</b> values, which always have uncertainty. <b>Exact numbers</b> — counted items (12 eggs), defined relationships (1 m = 100 cm, 1 in = 2.54 cm) and SI-defined constants (Avogadro\'s number) — have unlimited significant figures and never limit the precision of an answer.</p>' },
      { title: 'Rules for counting significant figures', src: 'R', html: '<ul><li><b>Nonzero digits</b> are significant. 347 has 3.</li><li><b>Zeros between nonzero digits</b> (captive zeros) are significant. 1002 has 4.</li><li><b>Leading zeros</b> are not significant. 0.0045 has 2.</li><li><b>Trailing zeros after a decimal point</b> are significant. 2.300 has 4.</li><li><b>Trailing zeros in a whole number without a decimal</b> may be ambiguous. Use scientific notation to show intended precision: 1.5 × 10³ (2 sig figs) or 1.500 × 10³ (4).</li></ul>' },
      { title: 'Why leading zeros don\'t count', src: 'S', html: '<p>Leading zeros only locate the decimal point. 0.0045 m is the same length as 4.5 mm — changing the unit removes the zeros but not the information. Only the 4 and the 5 were actually measured.</p>' },
      { title: 'Scientific notation', src: 'S', html: '<p>A number in scientific notation has the form <b>a × 10ⁿ</b> with 1 ≤ |a| < 10. Every digit in the coefficient <i>a</i> is significant; the power of ten only moves the decimal point. This removes the trailing-zero ambiguity: 1500 could have 2, 3 or 4 sig figs, but 1.50 × 10³ clearly has 3.</p>' },
      { title: 'Multiplication and division', src: 'R', html: '<p>The answer has the same number of significant figures as the input with the <b>fewest significant figures</b>.</p><p class="eq">4.56 × 1.4 = 6.384 → <b>6.4</b> &nbsp;(1.4 has only 2 sig figs)</p>' },
      { title: 'Addition and subtraction', src: 'R', html: '<p>Round to the <b>least precise decimal place</b> among the inputs — count decimal places, not sig figs.</p><p class="eq">12.11 + 0.3 + 1.245 = 13.655 → <b>13.7</b> &nbsp;(0.3 is only known to the tenths place)</p>' },
      { title: 'Rounding and guard digits', src: 'R', html: '<p>Keep guard digits during intermediate calculations; round only at the end unless instructed otherwise.</p><p>To round, look at the first digit you are dropping: if it is <b>5 or greater</b>, round up; if it is <b>less than 5</b>, leave the last kept digit alone. Catalyst uses this "round half up" convention; some instructors prefer "round half to even" for an exact 5 — follow your instructor.</p>', srcNote: 'Rounding direction rule: Catalyst supplement.' }
    ],
    definitions: [
      { term: 'Significant figures', def: 'The digits in a measured value that carry meaningful information about its precision.', src: 'R' },
      { term: 'Precision', def: 'How closely repeated measurements agree, and how finely a value is reported.', src: 'S' },
      { term: 'Accuracy', def: 'How close a measurement is to the true or accepted value.', src: 'S' },
      { term: 'Exact number', def: 'A counted or defined value with no uncertainty (e.g. 12 in a dozen, 1 in = 2.54 cm).', src: 'S' },
      { term: 'Leading zero', def: 'A zero before the first nonzero digit (0.0045). Never significant.', src: 'R' },
      { term: 'Captive zero', def: 'A zero between nonzero digits (1005). Always significant.', src: 'F' },
      { term: 'Trailing zero', def: 'A zero after the last nonzero digit. Significant when a decimal point is shown (7.20); ambiguous in whole numbers (1500).', src: 'F' },
      { term: 'Scientific notation', def: 'Writing a number as a × 10ⁿ with 1 ≤ |a| < 10; all digits of a are significant.', src: 'S' },
      { term: 'Guard digit', def: 'An extra digit kept during intermediate steps to avoid rounding error.', src: 'R' }
    ],
    formulas: [
      { name: 'Multiplication / division rule', expr: 'sig figs(answer) = min(sig figs of measured inputs)', meaning: 'Round to the fewest significant figures in the measured inputs.', vars: [['inputs', 'The measured numbers being multiplied or divided', '—']], units: 'Units multiply/divide along with the numbers.', when: 'Any product or quotient: density, molar conversions, rates.', example: '3.25 × 2.1 = 6.825 → 6.8 (2.1 has 2 sig figs)', src: 'F' },
      { name: 'Addition / subtraction rule', expr: 'decimal place(answer) = least precise decimal place', meaning: 'Round to the least precise decimal place.', vars: [['inputs', 'The measured numbers being added or subtracted', '—']], units: 'All inputs must share the same unit before adding.', when: 'Sums and differences: total mass, temperature change, K = °C + 273.15.', example: '25.0 + 273.15 = 298.15 → 298.2', src: 'F' },
      { name: 'Leading zeros', expr: '0.0032 → 2 sig figs', meaning: 'Do not count leading zeros.', vars: [], units: '—', when: 'Small decimal numbers.', example: '0.0032 has 2 sig figs', src: 'F' },
      { name: 'Captive zeros', expr: '1005 → 4 sig figs', meaning: 'Zeros between nonzero digits count.', vars: [], units: '—', when: 'Any number with internal zeros.', example: '1005 has 4 sig figs', src: 'F' },
      { name: 'Trailing decimal zeros', expr: '7.20 → 3 sig figs', meaning: 'Trailing zeros count when a decimal point is shown.', vars: [], units: '—', when: 'Numbers written with a decimal point.', example: '7.20 has 3 sig figs', src: 'F' }
    ],
    examples: [
      { title: 'Counting: 0.006020', src: 'R', problem: 'How many significant figures are in 0.006020?', steps: [
        { t: 'Find the first nonzero digit', b: 'The first nonzero digit is 6. The three zeros before it (0.00) are leading zeros — not significant.' },
        { t: 'Check zeros between digits', b: 'The 0 between 6 and 2 is a captive zero — significant.' },
        { t: 'Check trailing zeros', b: 'The final 0 comes after a decimal point — significant.' },
        { t: 'Count', b: '6, 0, 2, 0 → 4 significant figures.' }
      ], answer: '4 significant figures' },
      { title: 'Multiplication: 4.56 × 1.4', src: 'R', problem: 'Calculate 4.56 × 1.4 with the correct number of significant figures.', steps: [
        { t: 'Count each input', b: '4.56 has 3 sig figs; 1.4 has 2 sig figs.' },
        { t: 'Apply the rule', b: 'For multiplication, keep the fewest: 2 sig figs.' },
        { t: 'Calculate', b: '4.56 × 1.4 = 6.384 (calculator value).' },
        { t: 'Round', b: 'Keep 2 digits: 6.3|84. The first dropped digit is 8 (≥ 5), so 6.3 rounds up to 6.4.' }
      ], answer: '6.4' },
      { title: 'Addition: 12.11 + 0.3 + 1.245', src: 'R', problem: 'Add 12.11 + 0.3 + 1.245.', steps: [
        { t: 'Find each decimal place', b: '12.11 → hundredths; 0.3 → tenths; 1.245 → thousandths.' },
        { t: 'Least precise place', b: 'Tenths (from 0.3).' },
        { t: 'Calculate', b: '12.11 + 0.3 + 1.245 = 13.655.' },
        { t: 'Round to tenths', b: 'The digit after the tenths place is 5 → round up: 13.7.' }
      ], answer: '13.7' },
      { title: 'Mixed operations with guard digits', src: 'S', problem: 'Calculate (12.5 − 2.31) ÷ 3.0.', steps: [
        { t: 'Subtraction first', b: '12.5 − 2.31 = 10.19. Precise to the tenths (from 12.5), so this result carries 3 sig figs (10.2) — but keep 10.19 as a guard value.' },
        { t: 'Division', b: '10.19 ÷ 3.0 = 3.3966…  The numerator has 3 sig figs, 3.0 has 2 → answer gets 2.' },
        { t: 'Round only at the end', b: '3.3966… → 3.4' }
      ], answer: '3.4' }
    ],
    mistakes: [
      { mistake: 'Counting leading zeros (saying 0.0045 has 4 sig figs).', why: 'The zeros look like digits, but they only place the decimal point.', fix: 'Start counting at the first nonzero digit.' },
      { mistake: 'Dropping significant trailing zeros (writing 2.300 g as 2.3 g).', why: 'Calculators drop trailing zeros automatically.', fix: 'Re-attach the zeros needed to show the correct precision.' },
      { mistake: 'Using the sig-fig rule for addition.', why: 'The two rules are easy to mix up.', fix: 'Addition/subtraction: look at decimal places. Multiplication/division: count sig figs.' },
      { mistake: 'Rounding after every step.', why: 'It feels tidier, but errors accumulate.', fix: 'Keep guard digits and round once at the end.' },
      { mistake: 'Letting exact numbers limit the answer.', why: 'Every number looks like it has "a few" digits.', fix: 'Counted values and defined conversions are exact — ignore them when choosing sig figs.' },
      { mistake: 'Reporting 1500 when you mean 3 sig figs.', why: 'Whole numbers with trailing zeros are ambiguous.', fix: 'Write 1.50 × 10³.' }
    ],
    connections: [
      { to: 'dimensional-analysis', text: 'Every unit conversion ends with a sig-fig decision; exact conversion factors do not limit precision.' },
      { to: 'avogadros-number', text: 'Avogadro\'s number (6.022 × 10²³) is written in scientific notation, and mole answers are rounded with the multiplication rule.' },
      { to: 'stoichiometry', text: 'Multi-step stoichiometry relies on guard digits so the final mass is reported with the right precision.' }
    ],
    review: [
      'Nonzero digits and captive zeros always count; leading zeros never count.',
      'Trailing zeros count only when a decimal point is shown; otherwise use scientific notation.',
      'Multiply/divide → fewest sig figs. Add/subtract → least precise decimal place.',
      'Exact numbers do not limit precision.',
      'Keep guard digits; round once at the end.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'dimensional-analysis', num: 2, title: 'Dimensional Analysis', color: 'cyan',
    image: 'assets/chemistry/dimensional-analysis.png',
    short: 'Use conversion factors so unwanted units cancel and the target unit remains.',
    tool: { solver: 'dimensional', label: 'Guided unit-conversion solver' },
    overview: { src: 'R', html: '<p><b>Dimensional analysis</b> uses conversion factors — ratios equal to 1 — to change units while preserving the quantity. Arrange factors so unwanted units cancel and the desired unit remains.</p><p>It is the backbone of almost every chemistry calculation: grams to moles, milliliters to liters, hours to seconds. If the units work out, the setup is almost certainly right; if they don\'t, the units tell you exactly what went wrong.</p>' },
    objectives: [
      'Write a conversion factor in both orientations from an equality such as 1 L = 1000 mL.',
      'Build a chain of conversion factors so units cancel step by step.',
      'Use SI base units and metric prefixes confidently.',
      'Convert temperatures with formulas rather than conversion factors.',
      'Use density (ρ = m/V) as a conversion factor between mass and volume.'
    ],
    concepts: [
      { title: 'Conversion factors equal 1', src: 'R', html: '<p>Because 1 h = 60 min, the ratios <span class="frac"><span>60 min</span><span>1 h</span></span> and <span class="frac"><span>1 h</span><span>60 min</span></span> both equal 1. Multiplying by 1 changes the units but not the quantity.</p>' },
      { title: 'The method', src: 'R', html: '<ol><li>Write the given quantity with its unit.</li><li>Multiply by conversion factors arranged so the starting unit cancels.</li><li>Continue until the target unit remains.</li><li>Calculate and check that the units and magnitude make sense.</li></ol>' },
      { title: 'Choosing the orientation', src: 'S', html: '<p>Put the unit you want to cancel in the <b>denominator</b> of the next factor. If you start with hours and want minutes, use (60 min / 1 h) so "h" cancels.</p>' },
      { title: 'SI units and metric prefixes', src: 'S', html: '<p>SI base units used in chemistry include the meter (m), kilogram (kg), second (s), kelvin (K) and mole (mol). The liter (L) is a common non-SI volume unit (1 L = 1 dm³). Prefixes scale units by powers of ten: kilo (k) = 10³, centi (c) = 10⁻², milli (m) = 10⁻³, micro (µ) = 10⁻⁶, nano (n) = 10⁻⁹.</p>' },
      { title: 'Conversion chains', src: 'S', html: '<p>When there is no single factor, chain several: km → m → cm needs (1000 m / 1 km) × (100 cm / 1 m). Each intermediate unit appears once on top and once on the bottom, so it cancels.</p>' },
      { title: 'Squared and cubed units', src: 'S', html: '<p>Area and volume units need the factor squared or cubed: 1 m = 100 cm, so 1 m³ = (100 cm)³ = 10⁶ cm³. A common shortcut: 1 mL = 1 cm³.</p>' },
      { title: 'Temperature is different', src: 'F', html: '<p>Temperature scales have different zero points, so they need formulas, not ratios:</p><p class="eq">K = °C + 273.15 &nbsp;·&nbsp; °C = K − 273.15<br>°F = (9/5)°C + 32 &nbsp;·&nbsp; °C = (5/9)(°F − 32)</p>' },
      { title: 'Density as a conversion factor', src: 'F', html: '<p class="eq">ρ = m/V &nbsp;·&nbsp; m = ρV &nbsp;·&nbsp; V = m/ρ</p><p>A density like 1.00 g/mL links mass and volume, so it can be used as a conversion factor in either orientation.</p>' },
      { title: 'Pressure units', src: 'S', html: '<p>Common pressure equalities: 1 atm = 101.325 kPa = 760 mmHg = 760 torr; 1 bar = 100 kPa. These are useful when gas problems give pressures in mixed units.</p>' }
    ],
    definitions: [
      { term: 'Dimensional analysis', def: 'A problem-solving method that uses units and conversion factors to set up calculations.', src: 'R' },
      { term: 'Conversion factor', def: 'A ratio of two equivalent quantities in different units; it equals 1.', src: 'R' },
      { term: 'Unit cancellation', def: 'When the same unit appears in a numerator and a denominator, it divides out.', src: 'S' },
      { term: 'SI unit', def: 'A unit of the International System of Units, e.g. meter, kilogram, second, kelvin, mole.', src: 'S' },
      { term: 'Metric prefix', def: 'A prefix that multiplies a unit by a power of ten (kilo-, milli-, micro-, …).', src: 'S' },
      { term: 'Density (ρ)', def: 'Mass per unit volume, ρ = m/V.', src: 'F' }
    ],
    formulas: [
      { name: 'Mass equalities', expr: '1 kg = 10³ g; 1 g = 10³ mg; 1 mg = 10³ µg', meaning: 'Each step is a factor of 1000.', vars: [], units: 'kg, g, mg, µg', when: 'Converting between mass units.', example: '3.25 g × (1000 mg / 1 g) = 3250 mg', src: 'F' },
      { name: 'Volume equalities', expr: '1 L = 10³ mL; 1 mL = 1 cm³; 1 m³ = 10³ L', meaning: 'Liters, milliliters and cubic centimeters.', vars: [], units: 'L, mL, cm³, m³', when: 'Solution volumes, gas volumes.', example: '750.0 mL × (1 L / 1000 mL) = 0.7500 L', src: 'F' },
      { name: 'Length equalities', expr: '1 m = 100 cm = 1000 mm; 1 cm = 10 mm; 1 in = 2.54 cm (exact)', meaning: 'Metric and inch conversions.', vars: [], units: 'm, cm, mm, in', when: 'Converting lengths.', example: '12.0 in × (2.54 cm / 1 in) = 30.5 cm', src: 'F' },
      { name: 'Time equalities', expr: '1 min = 60 s; 1 h = 3600 s; 1 day = 24 h', meaning: 'Time units.', vars: [], units: 's, min, h, day', when: 'Rates and kinetics.', example: '2.50 h × (60 min/1 h) × (60 s/1 min) = 9.00 × 10³ s', src: 'F' },
      { name: 'Celsius → Kelvin', expr: 'K = °C + 273.15', meaning: 'Shift the zero point to absolute zero.', vars: [['K', 'Kelvin temperature', 'K'], ['°C', 'Celsius temperature', '°C']], units: 'K (no degree sign)', when: 'Gas laws and any formula that needs absolute temperature.', example: '25.0 °C + 273.15 = 298.2 K', src: 'F' },
      { name: 'Celsius → Fahrenheit', expr: '°F = (9/5)°C + 32', meaning: 'Scale by 9/5, then shift by 32.', vars: [['°F', 'Fahrenheit temperature', '°F'], ['°C', 'Celsius temperature', '°C']], units: '°F', when: 'Converting everyday temperatures.', example: '(9/5)(37.0) + 32 = 98.6 °F', src: 'F' },
      { name: 'Fahrenheit → Celsius', expr: '°C = (5/9)(°F − 32)', meaning: 'Remove the 32 offset, then scale by 5/9.', vars: [['°C', 'Celsius', '°C'], ['°F', 'Fahrenheit', '°F']], units: '°C', when: 'Converting Fahrenheit data.', example: '(5/9)(212 − 32) = 100 °C', src: 'F' },
      { name: 'Density', expr: 'ρ = m / V', meaning: 'Mass per unit volume.', vars: [['ρ', 'density', 'g/mL or g/cm³'], ['m', 'mass', 'g'], ['V', 'volume', 'mL or cm³']], units: 'g/mL (liquids), g/cm³ (solids), g/L (gases)', when: 'Converting between mass and volume of a substance.', example: 'm = ρV = (0.789 g/mL)(25.0 mL) = 19.7 g of ethanol', src: 'F' }
    ],
    examples: [
      { title: 'Hours to seconds', src: 'R', problem: 'Convert 2.50 hours to seconds.', steps: [
        { t: 'Given and target', b: 'Given 2.50 h; target unit s.' },
        { t: 'Conversion chain', b: '2.50 h × (60 min / 1 h) × (60 s / 1 min)' },
        { t: 'Cancel units', b: 'Hours cancel with hours; minutes cancel with minutes; seconds remain.' },
        { t: 'Calculate', b: '2.50 × 60 × 60 = 9000' },
        { t: 'Sig figs', b: '2.50 has 3 sig figs; 60 is exact → 9.00 × 10³ s.' }
      ], answer: '9.00 × 10³ s' },
      { title: 'Milliliters to liters', src: 'R', problem: 'Convert 750.0 mL to liters.', steps: [
        { t: 'Factor', b: '1 L = 1000 mL, so use (1 L / 1000 mL) to cancel mL.' },
        { t: 'Set up', b: '750.0 mL × (1 L / 1000 mL)' },
        { t: 'Calculate', b: '750.0 ÷ 1000 = 0.7500' },
        { t: 'Sig figs', b: '750.0 has 4 sig figs → 0.7500 L.' }
      ], answer: '0.7500 L' },
      { title: 'Celsius to kelvin', src: 'R', problem: 'Convert 25.0 °C to kelvin.', steps: [
        { t: 'Formula', b: 'K = °C + 273.15 (a formula, not a ratio).' },
        { t: 'Substitute', b: 'K = 25.0 + 273.15 = 298.15' },
        { t: 'Round (addition rule)', b: '25.0 is precise to the tenths → 298.2 K.' }
      ], answer: '298.2 K' },
      { title: 'Using density', src: 'S', problem: 'What volume does 50.0 g of ethanol occupy? (ρ = 0.789 g/mL)', steps: [
        { t: 'Rearrange', b: 'V = m / ρ' },
        { t: 'Set up with units', b: '50.0 g × (1 mL / 0.789 g)' },
        { t: 'Calculate', b: '50.0 ÷ 0.789 = 63.37…' },
        { t: 'Sig figs', b: 'Both have 3 sig figs → 63.4 mL.' }
      ], answer: '63.4 mL' }
    ],
    mistakes: [
      { mistake: 'Writing the factor upside down.', why: 'Choosing the orientation by habit instead of by the units.', fix: 'Put the unit you want to cancel in the denominator. Check that it actually cancels.' },
      { mistake: 'Converting temperature with a ratio.', why: 'It looks like other conversions.', fix: 'Temperature scales have different zeros — use K = °C + 273.15 and the °F formulas.' },
      { mistake: 'Forgetting to cube the factor for volumes.', why: '1 m = 100 cm is memorized, but 1 m³ = 100 cm³ is wrong.', fix: 'Cube the whole factor: (100 cm / 1 m)³ = 10⁶ cm³/m³.' },
      { mistake: 'Mixing up milli- and micro-.', why: 'Both start with "m".', fix: 'milli (m) = 10⁻³; micro (µ) = 10⁻⁶.' },
      { mistake: 'Letting exact factors limit sig figs.', why: '"1 L" looks like 1 sig fig.', fix: 'Defined equalities are exact; only the measured value sets the sig figs.' }
    ],
    connections: [
      { to: 'sig-figs', text: 'Converted answers keep the sig figs of the measured value.' },
      { to: 'avogadros-number', text: 'Molar mass (g/mol) and Avogadro\'s number (particles/mol) are conversion factors.' },
      { to: 'stoichiometry', text: 'Stoichiometry is one long dimensional-analysis chain: g → mol → mol → g.' }
    ],
    review: [
      'A conversion factor is a ratio equal to 1.',
      'Arrange factors so unwanted units cancel; the target unit remains.',
      'Chain factors when there is no direct equality.',
      'Temperature uses formulas: K = °C + 273.15.',
      'Density links mass and volume: ρ = m/V.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'avogadros-number', num: 3, title: "Avogadro's Number", color: 'mint',
    image: 'assets/chemistry/avogadros-number.png',
    short: 'The mole links the particle world to the gram world: 6.022 × 10²³ entities per mole.',
    tool: { solver: 'mole', label: 'Mole conversion solver' },
    overview: { src: 'R', html: '<p>A <b>mole (mol)</b> is an amount of substance containing exactly <b>6.02214076 × 10²³</b> specified entities. This constant is <b>Avogadro\'s number (N<sub>A</sub>)</b>. The entities may be atoms, molecules, ions, or other particles; identify what is being counted.</p><p>Atoms are far too small to count one by one, so chemists count them by weighing. The mole is the bridge: molar mass converts grams to moles, and Avogadro\'s number converts moles to particles.</p>' },
    objectives: [
      'State the definition of the mole and the value of Avogadro\'s number.',
      'Calculate molar mass from a chemical formula.',
      'Convert between grams, moles and particles in either direction.',
      'Choose the correct entity: atoms, molecules, formula units or ions.',
      'Count the atoms of one element inside a given amount of compound.'
    ],
    concepts: [
      { title: 'The mole is a counting unit', src: 'R', html: '<p>Just as a dozen means 12, a mole means 6.02214076 × 10²³. This value is <b>exact by SI definition</b>. In calculations, 6.022 × 10²³ mol⁻¹ is usually precise enough.</p>' },
      { title: 'Core relationships', src: 'R', html: '<table class="tbl"><thead><tr><th>Relationship</th><th>Formula</th><th>Use</th></tr></thead><tbody><tr><td>Particles ↔ moles</td><td>N = nN<sub>A</sub>; n = N/N<sub>A</sub></td><td>Count entities from amount or vice versa</td></tr><tr><td>Mass ↔ moles</td><td>n = m/M; m = nM</td><td>m in grams; M in g/mol</td></tr><tr><td>Molar mass</td><td>M = mass per mole</td><td>Numerically based on formula and atomic masses</td></tr></tbody></table>' },
      { title: 'Molar mass', src: 'S', html: '<p>Add the atomic masses of every atom in the formula. For H<sub>2</sub>O: 2(1.008) + 15.999 = 18.015 g/mol. Subscripts multiply only the element (or group in parentheses) they follow: Ca(OH)<sub>2</sub> contains 1 Ca, 2 O and 2 H.</p>' },
      { title: 'The mole road map', src: 'S', html: '<p class="eq">grams ⇄ (÷M / ×M) ⇄ moles ⇄ (×N<sub>A</sub> / ÷N<sub>A</sub>) ⇄ particles</p><p>You cannot jump directly from grams to particles — always pass through moles.</p>' },
      { title: 'Which entity are you counting?', src: 'R', html: '<ul><li>For molecular substances, count <b>molecules</b>.</li><li>For ionic compounds, <b>formula units</b> are usually the appropriate entity.</li><li>Use the molar mass of the exact chemical formula.</li><li>Keep the entity label in the unit (atoms, molecules, ions, or formula units).</li></ul>' },
      { title: 'Atoms inside molecules', src: 'S', html: '<p>One H<sub>2</sub>O molecule contains 2 H atoms, so 1 mol H<sub>2</sub>O contains 2 mol H atoms. Multiply by the subscript to switch from molecules to atoms of one element.</p>' }
    ],
    definitions: [
      { term: 'Mole (mol)', def: 'The amount of substance containing exactly 6.02214076 × 10²³ specified entities.', src: 'R' },
      { term: "Avogadro's number (N_A)", def: '6.02214076 × 10²³ mol⁻¹ — exact by SI definition.', src: 'F' },
      { term: 'Molar mass (M)', def: 'Mass of one mole of a substance, in g/mol; the sum of atomic masses in the formula.', src: 'F' },
      { term: 'Atom', def: 'The smallest unit of an element.', src: 'S' },
      { term: 'Molecule', def: 'A group of atoms held together by covalent bonds (e.g. H₂O, CO₂).', src: 'S' },
      { term: 'Formula unit', def: 'The simplest ratio of ions in an ionic compound (e.g. one NaCl).', src: 'R' },
      { term: 'Entity', def: 'Whatever is being counted: atoms, molecules, ions, formula units, electrons…', src: 'R' }
    ],
    formulas: [
      { name: 'Avogadro constant', expr: 'N<sub>A</sub> = 6.02214076 × 10²³ mol⁻¹', meaning: 'Number of entities in one mole.', vars: [['N<sub>A</sub>', 'Avogadro constant', 'mol⁻¹']], units: 'entities per mole', when: 'Any particles ↔ moles conversion.', example: 'Exact value by SI definition.', src: 'F' },
      { name: 'Particles from moles', expr: 'N = n × N<sub>A</sub>', meaning: 'Multiply moles by Avogadro\'s number.', vars: [['N', 'number of entities', 'atoms / molecules / formula units'], ['n', 'amount', 'mol'], ['N<sub>A</sub>', 'Avogadro constant', 'mol⁻¹']], units: 'entities', when: 'You know moles and need a particle count.', example: '0.250 mol × 6.022 × 10²³ = 1.51 × 10²³ molecules', src: 'F' },
      { name: 'Moles from particles', expr: 'n = N / N<sub>A</sub>', meaning: 'Divide a particle count by Avogadro\'s number.', vars: [['n', 'amount', 'mol'], ['N', 'number of entities', 'entities']], units: 'mol', when: 'You know a particle count and need moles.', example: '3.011 × 10²³ atoms ÷ 6.022 × 10²³ = 0.5000 mol', src: 'F' },
      { name: 'Moles from mass', expr: 'n = m / M', meaning: 'Divide mass by molar mass.', vars: [['n', 'amount', 'mol'], ['m', 'mass', 'g'], ['M', 'molar mass', 'g/mol']], units: 'mol', when: 'You weighed a sample and need moles.', example: '18.0 g ÷ 18.02 g/mol = 0.999 mol H₂O', src: 'F' },
      { name: 'Mass from moles', expr: 'm = n × M', meaning: 'Multiply moles by molar mass.', vars: [['m', 'mass', 'g'], ['n', 'amount', 'mol'], ['M', 'molar mass', 'g/mol']], units: 'g', when: 'You need to weigh out a given number of moles.', example: '0.500 mol × 58.44 g/mol = 29.2 g NaCl', src: 'F' },
      { name: 'Molar mass', expr: 'M = Σ (count × atomic mass)', meaning: 'Add atomic masses according to the formula.', vars: [['M', 'molar mass', 'g/mol']], units: 'g/mol', when: 'Before any gram ↔ mole conversion.', example: 'CO₂: 12.011 + 2(15.999) = 44.009 g/mol', src: 'F' }
    ],
    examples: [
      { title: 'Moles to molecules', src: 'R', problem: 'How many molecules are in 0.250 mol of H₂O?', steps: [
        { t: 'Given / required', b: 'n = 0.250 mol H₂O; find N (molecules).' },
        { t: 'Formula', b: 'N = n × N<sub>A</sub>' },
        { t: 'Substitute', b: 'N = 0.250 mol × 6.022 × 10²³ molecules/mol' },
        { t: 'Calculate', b: '= 1.5055 × 10²³' },
        { t: 'Sig figs', b: '0.250 has 3 sig figs → 1.51 × 10²³ molecules.' }
      ], answer: '1.51 × 10²³ molecules' },
      { title: 'Grams to moles', src: 'R', problem: 'How many moles are in 18.0 g H₂O? Use M ≈ 18.02 g/mol.', steps: [
        { t: 'Formula', b: 'n = m / M' },
        { t: 'Substitute', b: 'n = 18.0 g ÷ 18.02 g/mol' },
        { t: 'Calculate', b: '= 0.99889 mol' },
        { t: 'Sig figs', b: '3 sig figs → 0.999 mol.' }
      ], answer: '0.999 mol' },
      { title: 'Grams to molecules (two steps)', src: 'S', problem: 'How many CO₂ molecules are in 10.0 g of CO₂?', steps: [
        { t: 'Molar mass', b: 'M(CO₂) = 12.011 + 2(15.999) = 44.009 g/mol' },
        { t: 'Grams → moles', b: 'n = 10.0 g ÷ 44.009 g/mol = 0.22722 mol (keep guard digits)' },
        { t: 'Moles → molecules', b: 'N = 0.22722 mol × 6.022 × 10²³ = 1.3684 × 10²³' },
        { t: 'Round', b: '3 sig figs → 1.37 × 10²³ molecules' }
      ], answer: '1.37 × 10²³ molecules CO₂' },
      { title: 'Atoms of one element', src: 'S', problem: 'How many hydrogen atoms are in 2.00 mol of H₂O?', steps: [
        { t: 'Subscript ratio', b: 'Each H₂O has 2 H atoms → 2 mol H per 1 mol H₂O.' },
        { t: 'Moles of H', b: '2.00 mol H₂O × (2 mol H / 1 mol H₂O) = 4.00 mol H' },
        { t: 'Atoms', b: '4.00 mol × 6.022 × 10²³ = 2.41 × 10²⁴ H atoms' }
      ], answer: '2.41 × 10²⁴ H atoms' }
    ],
    mistakes: [
      { mistake: 'Going straight from grams to particles.', why: 'Skipping the mole step.', fix: 'Always pass through moles: g → mol → particles.' },
      { mistake: 'Multiplying when you should divide by N_A.', why: 'Not checking units.', fix: 'Write units: particles ÷ (particles/mol) = mol.' },
      { mistake: 'Using the wrong molar mass (e.g. O instead of O₂).', why: 'Ignoring the actual formula.', fix: 'Use the molar mass of the exact chemical formula.' },
      { mistake: 'Dropping the entity label.', why: '"1.5 × 10²³" alone is ambiguous.', fix: 'Write atoms, molecules, ions, or formula units.' },
      { mistake: 'Misreading parentheses in formulas.', why: 'Ca(OH)₂ has 2 O and 2 H, not 1.', fix: 'Multiply everything inside the parentheses by the subscript.' }
    ],
    connections: [
      { to: 'stoichiometry', text: 'Every stoichiometry problem converts grams to moles first — this topic is step 1.' },
      { to: 'dimensional-analysis', text: 'Molar mass and N_A are conversion factors used exactly like 60 min / 1 h.' },
      { to: 'ionic-covalent-bonding', text: 'Whether you count molecules or formula units depends on whether the compound is covalent or ionic.' },
      { to: 'sig-figs', text: 'Results are rounded with the multiplication/division rule.' }
    ],
    review: [
      '1 mol = 6.02214076 × 10²³ entities (exact).',
      'n = m/M and m = nM link grams and moles.',
      'N = nN_A and n = N/N_A link moles and particles.',
      'Always go through moles.',
      'Label the entity: atoms, molecules, formula units or ions.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'quantum-numbers', num: 4, title: 'Quantum Numbers & Electron Configuration', color: 'lavender',
    image: 'assets/chemistry/quantum-numbers-electron-configuration.png',
    short: 'Describe where electrons live: shells, subshells, orbitals and the four quantum numbers.',
    tool: { solver: 'econfig', label: 'Electron configuration explorer' },
    overview: { src: 'R', html: '<p><b>Quantum numbers</b> describe an electron\'s state in an atom. <b>Electron configurations</b> show how electrons occupy subshells. The four quantum numbers are <i>n</i>, <i>ℓ</i>, <i>m<sub>ℓ</sub></i>, and <i>m<sub>s</sub></i>.</p><p>Electron arrangement explains the shape of the periodic table, why elements in the same group behave alike, which ions an element forms, and how atoms bond.</p>' },
    objectives: [
      'Describe shells, subshells and orbitals and how they are related.',
      'State the allowed values of n, ℓ, mℓ and ms and test whether a set is allowed.',
      'Write full and noble-gas electron configurations using the Aufbau order.',
      'Draw orbital diagrams using the Pauli exclusion principle and Hund\'s rule.',
      'Connect electron configurations to blocks of the periodic table.'
    ],
    concepts: [
      { title: 'Atomic structure overview', src: 'S', html: '<p>An atom has a tiny nucleus of protons and neutrons surrounded by electrons. The atomic number <i>Z</i> equals the number of protons — and, in a neutral atom, the number of electrons. Electrons occupy regions of space called orbitals, grouped into subshells and shells.</p>' },
      { title: 'Shells, subshells, orbitals', src: 'S', html: '<ul><li><b>Shell</b> — all orbitals with the same <i>n</i> (energy level 1, 2, 3, …).</li><li><b>Subshell</b> — orbitals with the same <i>n</i> and <i>ℓ</i> (e.g. 2p).</li><li><b>Orbital</b> — a region that holds at most 2 electrons; specified by <i>n</i>, <i>ℓ</i>, <i>m<sub>ℓ</sub></i>.</li></ul><p>Shell <i>n</i> contains <i>n</i> subshells, <i>n</i>² orbitals and up to 2<i>n</i>² electrons.</p>' },
      { title: 'The four quantum numbers', src: 'R', html: '<table class="tbl"><thead><tr><th>Symbol</th><th>Meaning</th><th>Allowed values</th></tr></thead><tbody><tr><td><i>n</i></td><td>Principal energy level</td><td>Positive integers: 1, 2, 3…</td></tr><tr><td><i>ℓ</i></td><td>Subshell / orbital angular momentum</td><td>0 to n − 1; 0=s, 1=p, 2=d, 3=f</td></tr><tr><td><i>m<sub>ℓ</sub></i></td><td>Orbital orientation</td><td>Integers from −ℓ to +ℓ</td></tr><tr><td><i>m<sub>s</sub></i></td><td>Electron spin</td><td>+½ or −½</td></tr></tbody></table>' },
      { title: 'Subshell capacities', src: 'R', html: '<table class="tbl"><thead><tr><th>Subshell</th><th>Orbitals</th><th>Max electrons</th></tr></thead><tbody><tr><td>s</td><td>1</td><td>2</td></tr><tr><td>p</td><td>3</td><td>6</td></tr><tr><td>d</td><td>5</td><td>10</td></tr><tr><td>f</td><td>7</td><td>14</td></tr></tbody></table>' },
      { title: 'Filling principles', src: 'R', html: '<ul><li><b>Aufbau principle:</b> electrons occupy available lower-energy orbitals before higher-energy ones (with known exceptions in some atoms).</li><li><b>Pauli exclusion principle:</b> an orbital holds at most two electrons, and they must have opposite spins.</li><li><b>Hund\'s rule:</b> within equal-energy orbitals, electrons occupy separate orbitals with parallel spins before pairing.</li></ul>' },
      { title: 'Filling order', src: 'R', html: '<p class="eq small">1s → 2s → 2p → 3s → 3p → 4s → 3d → 4p → 5s → 4d → 5p → 6s → 4f → 5d → 6p → 7s → 5f → 6d → 7p</p><p>Note that 4s fills before 3d — a common surprise.</p>' },
      { title: 'Notation styles', src: 'S', html: '<ul><li><b>Electron configuration:</b> 1s² 2s² 2p⁴ (superscripts = electrons in each subshell).</li><li><b>Noble-gas notation:</b> replace the core with the previous noble gas in brackets: [He] 2s² 2p⁴.</li><li><b>Orbital notation:</b> boxes for orbitals, arrows for electrons (↑ and ↓ for opposite spins).</li></ul>' },
      { title: 'Periodic table connection', src: 'S', html: '<p>The table is organized by the subshell being filled: groups 1–2 are the <b>s-block</b>, groups 13–18 the <b>p-block</b>, groups 3–12 the <b>d-block</b>, and the lanthanides/actinides the <b>f-block</b>. The period number matches the highest <i>n</i> for s- and p-block elements.</p>' },
      { title: 'Exceptions', src: 'S', html: '<p>A few atoms differ from the simple prediction because half-filled or filled d subshells are especially stable. Chromium is [Ar] 3d⁵ 4s¹ (not 3d⁴ 4s²) and copper is [Ar] 3d¹⁰ 4s¹ (not 3d⁹ 4s²). Follow your instructor\'s conventions for which exceptions to memorize.</p>' },
      { title: 'Ions', src: 'S', html: '<p>Anions add electrons following the Aufbau order. Cations lose electrons from the <b>highest n first</b> — so transition metals lose 4s electrons before 3d: Fe is [Ar] 4s² 3d⁶, Fe²⁺ is [Ar] 3d⁶.</p>' }
    ],
    definitions: [
      { term: 'Principal quantum number (n)', def: 'Energy level / shell; positive integers 1, 2, 3, …', src: 'R' },
      { term: 'Angular momentum quantum number (ℓ)', def: 'Subshell shape; 0 to n − 1 (0 = s, 1 = p, 2 = d, 3 = f).', src: 'R' },
      { term: 'Magnetic quantum number (mℓ)', def: 'Orbital orientation; integers −ℓ to +ℓ.', src: 'R' },
      { term: 'Spin quantum number (ms)', def: 'Electron spin; +½ or −½.', src: 'R' },
      { term: 'Orbital', def: 'A region of space that holds up to two electrons of opposite spin.', src: 'S' },
      { term: 'Aufbau principle', def: 'Electrons fill lower-energy orbitals first.', src: 'R' },
      { term: 'Pauli exclusion principle', def: 'No orbital holds more than two electrons, and they must have opposite spins.', src: 'R' },
      { term: "Hund's rule", def: 'Equal-energy orbitals each get one electron (parallel spins) before any pairing.', src: 'R' },
      { term: 'Valence electrons', def: 'Electrons in the outermost shell, which take part in bonding.', src: 'S' },
      { term: 'Paramagnetic / diamagnetic', def: 'Has unpaired electrons (attracted to magnets) / all electrons paired.', src: 'S' }
    ],
    formulas: [
      { name: 'Allowed n', expr: 'n = 1, 2, 3, …', meaning: 'Principal energy level.', vars: [['n', 'principal quantum number', '—']], units: '—', when: 'Identifying the shell.', example: '3p electron → n = 3', src: 'F' },
      { name: 'Allowed ℓ', expr: 'ℓ = 0 to n − 1', meaning: 'Subshell: 0 = s, 1 = p, 2 = d, 3 = f.', vars: [['ℓ', 'angular momentum quantum number', '—']], units: '—', when: 'Checking whether a subshell exists in a shell.', example: 'n = 3 → ℓ = 0, 1, 2 (3s, 3p, 3d)', src: 'F' },
      { name: 'Allowed mℓ', expr: 'mℓ = −ℓ … +ℓ (integers)', meaning: 'Orbital orientation; 2ℓ + 1 values.', vars: [['mℓ', 'magnetic quantum number', '—']], units: '—', when: 'Counting orbitals in a subshell.', example: 'ℓ = 1 → mℓ = −1, 0, +1 (three p orbitals)', src: 'F' },
      { name: 'Allowed ms', expr: 'ms = +½ or −½', meaning: 'Spin.', vars: [['ms', 'spin quantum number', '—']], units: '—', when: 'Pairing electrons in an orbital.', example: 'Two electrons in one orbital: +½ and −½', src: 'F' },
      { name: 'Capacity of a shell', expr: 'orbitals = n² ; electrons = 2n²', meaning: 'Maximum orbitals and electrons in shell n.', vars: [['n', 'shell number', '—']], units: '—', when: 'Checking how many electrons fit in a shell.', example: 'n = 3 → 9 orbitals, 18 electrons', src: 'S' }
    ],
    examples: [
      { title: 'Oxygen and sodium', src: 'R', problem: 'Write configurations for O (Z = 8) and Na (Z = 11).', steps: [
        { t: 'Oxygen: place 8 electrons', b: '1s² (2) → 2s² (4) → 2p⁴ (8). So O = 1s² 2s² 2p⁴ = [He] 2s² 2p⁴.' },
        { t: 'Sodium: place 11 electrons', b: '1s² 2s² 2p⁶ (10) → 3s¹ (11). So Na = 1s² 2s² 2p⁶ 3s¹ = [Ne] 3s¹.' }
      ], answer: 'O: [He] 2s² 2p⁴ · Na: [Ne] 3s¹' },
      { title: 'Iron (a transition metal)', src: 'S', problem: 'Write the configuration of Fe (Z = 26).', steps: [
        { t: 'Follow the filling order', b: '1s² 2s² 2p⁶ 3s² 3p⁶ (18) → 4s² (20) → 3d⁶ (26).' },
        { t: 'Noble-gas shorthand', b: 'The first 18 electrons match argon: [Ar] 4s² 3d⁶.' },
        { t: 'Unpaired electrons', b: 'Hund\'s rule in 3d⁶: five orbitals get one each, the sixth pairs → 4 unpaired electrons.' }
      ], answer: '[Ar] 4s² 3d⁶' },
      { title: 'Is n = 2, ℓ = 2 allowed?', src: 'R', problem: 'Are n = 2, ℓ = 2 allowed quantum numbers?', steps: [
        { t: 'Rule', b: 'ℓ must be 0 to n − 1.' },
        { t: 'Apply', b: 'For n = 2, ℓ can only be 0 or 1.' },
        { t: 'Conclusion', b: 'ℓ = 2 is not allowed — there is no "2d" subshell.' }
      ], answer: 'Not allowed' },
      { title: 'Quantum numbers of oxygen\'s last electron', src: 'S', problem: 'Give a set of quantum numbers for the last electron added to oxygen (2p⁴).', steps: [
        { t: 'Subshell', b: '2p → n = 2, ℓ = 1.' },
        { t: 'Fill the p orbitals (Hund)', b: 'mℓ = −1, 0, +1 each get one ↑ electron (3 electrons). The 4th pairs in mℓ = −1 with spin ↓.' },
        { t: 'Result', b: 'n = 2, ℓ = 1, mℓ = −1, ms = −½ (using the convention of filling mℓ from −ℓ and +½ first).' }
      ], answer: 'n = 2, ℓ = 1, mℓ = −1, ms = −½' }
    ],
    mistakes: [
      { mistake: 'Filling 3d before 4s.', why: 'Assuming the order follows n.', fix: 'Use the filling order: 4s then 3d.' },
      { mistake: 'Pairing electrons too early in p, d or f orbitals.', why: 'Forgetting Hund\'s rule.', fix: 'Put one electron in each orbital first, all with parallel spins.' },
      { mistake: 'Allowing ℓ = n.', why: 'Mixing up "0 to n − 1" with "1 to n".', fix: 'For n = 2: ℓ = 0 or 1 only.' },
      { mistake: 'Removing 3d electrons first when forming cations.', why: '3d was filled last, so it seems it should leave first.', fix: 'Remove electrons from the highest n first (4s before 3d).' },
      { mistake: 'Putting more than 2 electrons in an orbital.', why: 'Confusing orbitals with subshells.', fix: 'Orbital = 2 electrons max; p subshell = 3 orbitals = 6 electrons.' }
    ],
    connections: [
      { to: 'ionic-covalent-bonding', text: 'Valence electrons decide which ions form and how many bonds an atom makes in a Lewis structure.' },
      { to: 'intermolecular-forces', text: 'Larger electron clouds (more electrons, higher n) are more polarizable, giving stronger London dispersion forces.' },
      { to: 'avogadros-number', text: 'Atomic number and atomic mass come from the same periodic table you use for molar mass.' }
    ],
    review: [
      'n = 1, 2, 3…; ℓ = 0 to n − 1; mℓ = −ℓ to +ℓ; ms = ±½.',
      's, p, d, f hold 2, 6, 10, 14 electrons.',
      'Aufbau: fill low energy first (4s before 3d).',
      'Pauli: max 2 electrons per orbital, opposite spins.',
      'Hund: spread out with parallel spins before pairing.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'intermolecular-forces', num: 5, title: 'Intermolecular Forces', color: 'pink',
    image: 'assets/chemistry/intermolecular-forces.png',
    short: 'Attractions between particles explain boiling points, viscosity, surface tension and solubility.',
    tool: { solver: 'imf', label: 'IMF analyzer & comparer' },
    overview: { src: 'R', html: '<p><b>Intermolecular forces (IMFs)</b> are attractions between particles. They influence properties such as boiling point, melting point, viscosity, surface tension, and volatility. They are generally weaker than the chemical bonds within molecules.</p><p>Why is water a liquid at room temperature while methane, a molecule of similar size, is a gas? The answer is intermolecular forces.</p>' },
    objectives: [
      'Distinguish intermolecular forces from intramolecular (chemical) bonds.',
      'Identify London dispersion, dipole–dipole, hydrogen bonding and ion–dipole forces.',
      'Decide whether a molecule is polar using bond polarity and shape.',
      'Predict and explain trends in boiling point, vapor pressure, viscosity and solubility.'
    ],
    concepts: [
      { title: 'Intramolecular vs. intermolecular', src: 'S', html: '<p><b>Intramolecular</b> forces are the chemical bonds <i>inside</i> a molecule (covalent bonds in H<sub>2</sub>O). <b>Intermolecular</b> forces act <i>between</i> molecules. Boiling water separates molecules from each other; it does not break O–H bonds.</p>' },
      { title: 'Main types', src: 'R', html: '<table class="tbl"><thead><tr><th>Force</th><th>Description</th><th>Typical occurrence</th></tr></thead><tbody><tr><td>London dispersion</td><td>Temporary dipoles induce attractions; present in all particles</td><td>All atoms and molecules; often stronger with greater polarizability / size</td></tr><tr><td>Dipole–dipole</td><td>Attraction between permanent molecular dipoles</td><td>Polar molecules</td></tr><tr><td>Hydrogen bonding</td><td>Strong dipole attraction involving H bonded to N, O, or F and a lone pair on N, O, or F of another molecule</td><td>Molecules with suitable N–H, O–H, or F–H bonds</td></tr></tbody></table>' },
      { title: 'Ion–dipole forces', src: 'S', html: '<p>When an ionic compound dissolves in water, each ion is surrounded by water molecules: the δ− oxygen end faces cations and the δ+ hydrogen end faces anions. These <b>ion–dipole</b> attractions are stronger than dipole–dipole forces and are why salts dissolve in polar solvents.</p>' },
      { title: 'Molecular polarity', src: 'R', html: '<p>Molecular polarity depends on both bond polarity and molecular geometry. Symmetrical molecules may have bond dipoles that cancel. CO<sub>2</sub> has polar C=O bonds but is linear, so it is nonpolar; H<sub>2</sub>O is bent, so it is polar.</p>' },
      { title: 'How to compare', src: 'R', html: '<ul><li>All molecules experience London dispersion forces.</li><li>Polar molecules can have dipole–dipole attractions in addition to dispersion.</li><li>Hydrogen bonding is a special, relatively strong type of intermolecular attraction when the required atoms and arrangement are present.</li><li>Comparisons depend on molecular size, shape, and polarizability; avoid treating one simple rule as universal.</li></ul>' },
      { title: 'Size, shape and polarizability', src: 'S', html: '<p>Larger electron clouds are easier to distort, so dispersion forces grow with the number of electrons: F<sub>2</sub> (−188 °C) < Cl<sub>2</sub> (−34 °C) < Br<sub>2</sub> (59 °C) < I<sub>2</sub> (184 °C). Long, straight molecules have more surface contact than compact, branched ones of the same mass, so they boil higher.</p>' },
      { title: 'Effects on physical properties', src: 'S', html: '<table class="tbl"><thead><tr><th>Property</th><th>Stronger IMFs →</th></tr></thead><tbody><tr><td>Boiling point</td><td>Higher</td></tr><tr><td>Melting point</td><td>Generally higher</td></tr><tr><td>Viscosity</td><td>Higher (flows more slowly)</td></tr><tr><td>Surface tension</td><td>Higher</td></tr><tr><td>Vapor pressure</td><td>Lower (less volatile)</td></tr></tbody></table>' },
      { title: 'Solubility: like dissolves like', src: 'S', html: '<p>Substances mix well when their IMFs are similar. Polar and ionic substances tend to dissolve in polar solvents such as water; nonpolar substances dissolve in nonpolar solvents such as hexane. Oil (nonpolar) and water (polar, hydrogen-bonded) do not mix.</p>' }
    ],
    definitions: [
      { term: 'Intermolecular force', def: 'An attraction between separate particles (molecules, atoms or ions).', src: 'R' },
      { term: 'London dispersion force', def: 'Attraction from temporary, induced dipoles; present in all particles.', src: 'R' },
      { term: 'Dipole–dipole force', def: 'Attraction between permanent dipoles of polar molecules.', src: 'R' },
      { term: 'Hydrogen bond', def: 'Strong dipole attraction between H bonded to N, O or F and a lone pair on N, O or F of another molecule.', src: 'R' },
      { term: 'Ion–dipole force', def: 'Attraction between an ion and a polar molecule.', src: 'S' },
      { term: 'Polarizability', def: 'How easily an electron cloud can be distorted to form a temporary dipole.', src: 'R' },
      { term: 'Vapor pressure', def: 'Pressure of a vapor in equilibrium with its liquid; higher when IMFs are weaker.', src: 'S' },
      { term: 'Viscosity', def: 'Resistance of a liquid to flow.', src: 'S' },
      { term: 'Surface tension', def: 'Energy needed to increase the surface area of a liquid.', src: 'S' }
    ],
    formulas: [
      { name: 'London dispersion', expr: 'temporary / induced dipoles', meaning: 'Present in all particles; affected by polarizability and shape.', vars: [], units: '—', when: 'Every substance — the only IMF in nonpolar molecules.', example: 'I₂ has stronger dispersion than F₂ (more electrons).', src: 'F' },
      { name: 'Dipole–dipole', expr: 'permanent δ+ ··· δ− attraction', meaning: 'Permanent dipoles attract.', vars: [], units: '—', when: 'Polar molecules.', example: 'HCl molecules attract H(δ+) to Cl(δ−).', src: 'F' },
      { name: 'Hydrogen bonding', expr: 'X–H ··· :Y  (X, Y = N, O or F)', meaning: 'Attraction involving H bonded to N, O, or F and a suitable lone pair on N, O, or F.', vars: [['X', 'atom bonded to H (donor)', 'N, O, F'], ['Y', 'atom with lone pair (acceptor)', 'N, O, F']], units: '—', when: 'Molecules with a suitable donor/acceptor arrangement.', example: 'H₂O, NH₃, HF, alcohols.', src: 'F' },
      { name: 'Polarity check', expr: 'polar molecule = polar bonds + unsymmetrical shape', meaning: 'Symmetrical molecules may have bond dipoles that cancel.', vars: [], units: '—', when: 'Deciding whether dipole–dipole forces are present.', example: 'CO₂ (linear) nonpolar; H₂O (bent) polar.', src: 'F' }
    ],
    examples: [
      { title: 'Water vs. hydrogen sulfide', src: 'S', problem: 'H₂O boils at 100 °C but H₂S boils at −60 °C, even though H₂S is heavier. Why?', steps: [
        { t: 'List IMFs', b: 'Both are bent and polar → dispersion + dipole–dipole. H₂O also has H bonded to O → hydrogen bonding. S is not N, O or F, so H₂S has no hydrogen bonding.' },
        { t: 'Compare', b: 'H₂S is heavier, so its dispersion forces are slightly stronger — but hydrogen bonding in water is much stronger overall.' },
        { t: 'Conclusion', b: 'More energy is needed to separate water molecules → higher boiling point.' }
      ], answer: 'Hydrogen bonding in water' },
      { title: 'Halogen trend', src: 'S', problem: 'Rank F₂, Cl₂, Br₂, I₂ by boiling point.', steps: [
        { t: 'Identify IMFs', b: 'All are nonpolar diatomics → London dispersion only.' },
        { t: 'Compare size', b: 'Electrons increase F₂ < Cl₂ < Br₂ < I₂, so polarizability and dispersion forces increase.' },
        { t: 'Rank', b: 'F₂ (−188 °C) < Cl₂ (−34 °C) < Br₂ (59 °C) < I₂ (184 °C).' }
      ], answer: 'F₂ < Cl₂ < Br₂ < I₂' },
      { title: 'Is CO₂ polar?', src: 'R', problem: 'Is CO₂ polar overall? What intermolecular force does it experience?', steps: [
        { t: 'Bonds', b: 'Each C=O bond is polar (O is more electronegative).' },
        { t: 'Shape', b: 'CO₂ is linear (O=C=O), so the two bond dipoles point in opposite directions and cancel.' },
        { t: 'IMF', b: 'Nonpolar overall → London dispersion only.' }
      ], answer: 'Nonpolar; London dispersion' },
      { title: 'Same formula, different IMFs', src: 'S', problem: 'Ethanol (C₂H₅OH) boils at 78 °C; dimethyl ether (CH₃OCH₃) boils at −24 °C. Both are C₂H₆O. Explain.', steps: [
        { t: 'Same mass', b: 'Identical molar masses (46.07 g/mol), so dispersion forces are similar.' },
        { t: 'Find H on N, O, F', b: 'Ethanol has an O–H bond → hydrogen bonding. In dimethyl ether every H is on carbon → no hydrogen bonding between molecules.' },
        { t: 'Conclusion', b: 'Hydrogen bonding makes ethanol boil about 100 °C higher.' }
      ], answer: 'Ethanol hydrogen-bonds; dimethyl ether cannot' }
    ],
    mistakes: [
      { mistake: 'Saying boiling breaks covalent bonds.', why: 'Confusing intra- and intermolecular forces.', fix: 'Boiling separates molecules; the bonds inside stay intact.' },
      { mistake: 'Calling any molecule with H a hydrogen bonder.', why: 'Overlooking the N, O, F requirement.', fix: 'H must be bonded directly to N, O or F (CH₄ has no hydrogen bonding).' },
      { mistake: 'Calling a molecule polar just because it has polar bonds.', why: 'Ignoring shape.', fix: 'Check symmetry: CO₂, CCl₄ and BF₃ are nonpolar.' },
      { mistake: 'Forgetting dispersion forces in polar molecules.', why: 'Listing only the "main" force.', fix: 'Every molecule has London dispersion forces.' },
      { mistake: 'Assuming hydrogen bonding always wins.', why: 'Over-applying a rule of thumb.', fix: 'Large nonpolar molecules (I₂, octane) can boil higher than water.' }
    ],
    connections: [
      { to: 'ionic-covalent-bonding', text: 'Bond polarity (electronegativity) plus shape determines molecular polarity — the key input for IMFs.' },
      { to: 'quantum-numbers', text: 'Bigger electron clouds (more electrons, higher n) are more polarizable.' },
      { to: 'stoichiometry', text: 'Solubility decides which substances dissolve and react in solution.' }
    ],
    review: [
      'IMFs act between particles; bonds act within them.',
      'All particles: London dispersion. Polar: + dipole–dipole. H on N/O/F: + hydrogen bonding.',
      'Polarity needs polar bonds and an unsymmetrical shape.',
      'Stronger IMFs → higher bp, mp, viscosity, surface tension; lower vapor pressure.',
      'Like dissolves like.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'ionic-covalent-bonding', num: 6, title: 'Ionic & Covalent Bonding', color: 'peach',
    image: 'assets/chemistry/ionic-covalent-bonding.png',
    short: 'Electron transfer vs. electron sharing — and how to name, write and draw compounds.',
    tool: { solver: 'bond', label: 'Bond type & polarity tool' },
    overview: { src: 'R', html: '<p>Chemical bonds hold atoms or ions together. Introductory models distinguish <b>ionic bonding</b>, involving attraction between oppositely charged ions, and <b>covalent bonding</b>, involving shared electron pairs.</p><p>The type of bond decides a substance\'s properties — table salt is a hard, high-melting solid; water is a liquid made of discrete molecules — and how we name and write its formula.</p>' },
    objectives: [
      'Classify bonds as ionic, polar covalent or nonpolar covalent using electronegativity.',
      'Explain how cations and anions form and combine in neutral ratios.',
      'Draw basic Lewis structures and apply the octet rule.',
      'Decide whether a molecule is polar using bond polarity and shape.',
      'Name ionic and binary molecular compounds and write their formulas.'
    ],
    concepts: [
      { title: 'Comparison of bond types', src: 'R', html: '<table class="tbl"><thead><tr><th>Bond type</th><th>Model</th><th>Common example</th></tr></thead><tbody><tr><td>Ionic</td><td>Electron transfer creates cations and anions; electrostatic attraction forms an ionic solid</td><td>NaCl; MgO</td></tr><tr><td>Covalent</td><td>Atoms share electron pairs</td><td>H<sub>2</sub>; H<sub>2</sub>O; CO<sub>2</sub></td></tr><tr><td>Polar covalent</td><td>Sharing is unequal because of differences in electronegativity</td><td>H–Cl; O–H bonds</td></tr><tr><td>Nonpolar covalent</td><td>Sharing is equal or nearly equal</td><td>H–H; often C–C</td></tr></tbody></table>' },
      { title: 'Electronegativity', src: 'S', html: '<p><b>Electronegativity (EN)</b> measures how strongly an atom attracts shared electrons. It increases across a period and up a group; fluorine is highest (3.98). A common introductory guide uses the difference ΔEN:</p><ul><li>ΔEN < 0.4 → nonpolar covalent</li><li>0.4 ≤ ΔEN ≤ 1.7 → polar covalent</li><li>ΔEN > 1.7 → mostly ionic</li></ul><p>These cut-offs are approximate and vary between textbooks; bonding is a continuum. A metal combined with a nonmetal is usually treated as ionic.</p>' },
      { title: 'Cations and anions', src: 'S', html: '<p>Metals tend to <b>lose</b> electrons to form <b>cations</b> (Na → Na⁺ + e⁻). Nonmetals tend to <b>gain</b> electrons to form <b>anions</b> (Cl + e⁻ → Cl⁻). Many main-group ions reach a noble-gas configuration. Group 1 forms 1+, group 2 forms 2+, group 15 often 3−, group 16 2−, group 17 1−.</p>' },
      { title: 'The octet rule', src: 'S', html: '<p>Atoms tend to gain, lose or share electrons so that they have eight valence electrons (two for hydrogen). Exceptions include incomplete octets (BF<sub>3</sub>, boron has 6), odd-electron molecules (NO) and expanded octets for period-3+ atoms (SF<sub>6</sub>).</p>' },
      { title: 'Lewis structures (basic steps)', src: 'R', html: '<ol><li>Count total valence electrons (adjust for ionic charge).</li><li>Choose a skeletal arrangement; commonly the least electronegative atom is central, except hydrogen is terminal.</li><li>Connect atoms with single bonds and distribute remaining electrons to complete outer shells where appropriate.</li><li>Create multiple bonds if needed to satisfy octets, and check total electron count and formal charges.</li></ol>' },
      { title: 'Single, double and triple bonds', src: 'S', html: '<p>A single bond shares one pair of electrons, a double bond two pairs and a triple bond three pairs. More shared pairs make the bond <b>shorter and stronger</b>: C–C > C=C > C≡C in length.</p>' },
      { title: 'Polarity', src: 'R', html: '<p>Bond polarity depends on electronegativity difference. Molecular polarity also depends on shape: bond dipoles can cancel in a symmetrical molecule. For example, CO<sub>2</sub> has polar C=O bonds but is linear, so its dipoles cancel; H<sub>2</sub>O is bent, so it is polar.</p>' },
      { title: 'Metallic bonding (supplemental)', src: 'S', html: '<p>In metals, valence electrons are delocalized in a "sea" around a lattice of cations. This explains electrical conductivity, malleability and luster.</p>' },
      { title: 'Naming compounds', src: 'S', html: '<ul><li><b>Ionic:</b> cation name + anion name. NaCl = sodium chloride; CaCO<sub>3</sub> = calcium carbonate. Metals with more than one possible charge get a Roman numeral: FeCl<sub>3</sub> = iron(III) chloride. No prefixes.</li><li><b>Binary molecular:</b> Greek prefixes (mono, di, tri, tetra, penta, hexa…) for each element; omit mono for the first element. N<sub>2</sub>O<sub>4</sub> = dinitrogen tetroxide, CO = carbon monoxide.</li></ul>' },
      { title: 'Writing formulas for ionic compounds', src: 'S', html: '<p>The total positive charge must equal the total negative charge. Al³⁺ and O²⁻: LCM of 3 and 2 is 6 → 2 Al³⁺ (6+) and 3 O²⁻ (6−) → Al<sub>2</sub>O<sub>3</sub>. Use parentheses for more than one polyatomic ion: Ca(NO<sub>3</sub>)<sub>2</sub>.</p>' }
    ],
    definitions: [
      { term: 'Ionic bond', def: 'Electrostatic attraction between cations and anions, commonly modeled after electron transfer.', src: 'F' },
      { term: 'Covalent bond', def: 'A shared pair (or pairs) of electrons between atoms.', src: 'F' },
      { term: 'Electronegativity', def: 'An atom\'s ability to attract shared electrons in a bond.', src: 'S' },
      { term: 'Cation', def: 'A positively charged ion (lost electrons).', src: 'S' },
      { term: 'Anion', def: 'A negatively charged ion (gained electrons).', src: 'S' },
      { term: 'Polyatomic ion', def: 'A charged group of covalently bonded atoms, e.g. SO₄²⁻, NH₄⁺.', src: 'S' },
      { term: 'Lewis structure', def: 'A diagram showing bonds as lines and lone pairs as dots.', src: 'F' },
      { term: 'Octet rule', def: 'Atoms tend to reach eight valence electrons (two for H).', src: 'S' },
      { term: 'Lone pair', def: 'A pair of valence electrons not shared in a bond.', src: 'S' },
      { term: 'Formula unit', def: 'The simplest ratio of ions in an ionic compound.', src: 'S' }
    ],
    formulas: [
      { name: 'Electronegativity difference', expr: 'ΔEN = |EN(A) − EN(B)|', meaning: 'Electronegativity difference affects unequal sharing.', vars: [['EN', 'Pauling electronegativity', '—']], units: 'unitless', when: 'Classifying a bond as nonpolar, polar covalent or ionic.', example: 'H–Cl: |2.20 − 3.16| = 0.96 → polar covalent', src: 'F' },
      { name: 'Valence electron count', expr: 'total e⁻ = Σ valence e⁻ − (charge)', meaning: 'Count valence electrons, connect atoms, distribute electrons, check octets/charges.', vars: [['charge', 'ion charge (subtract for +, add for −)', '—']], units: 'electrons', when: 'Step 1 of every Lewis structure.', example: 'CO₂: 4 + 2(6) = 16 valence electrons', src: 'F' },
      { name: 'Charge balance', expr: 'Σ(+ charges) = Σ(− charges)', meaning: 'Ionic compounds are electrically neutral.', vars: [], units: '—', when: 'Writing ionic formulas.', example: 'Al³⁺ + O²⁻ → Al₂O₃ (6+ = 6−)', src: 'S' },
      { name: 'Molecular polarity', expr: 'consider bond dipoles + shape', meaning: 'Vector cancellation may occur.', vars: [], units: '—', when: 'Deciding if a molecule is polar.', example: 'CCl₄ symmetrical → nonpolar', src: 'F' }
    ],
    examples: [
      { title: 'Classify the bonding in MgCl₂ and H₂O', src: 'R', problem: 'Identify the bonding model in MgCl₂ and H₂O.', steps: [
        { t: 'MgCl₂', b: 'Mg is a metal, Cl a nonmetal; ΔEN = |1.31 − 3.16| = 1.85 → modeled as ionic (Mg²⁺ and Cl⁻).' },
        { t: 'H₂O', b: 'Both nonmetals; O–H ΔEN = |2.20 − 3.44| = 1.24 → polar covalent bonds.' }
      ], answer: 'MgCl₂ ionic; H₂O covalent (polar)' },
      { title: 'Lewis structure of CO₂', src: 'R', problem: 'Draw a basic Lewis structure for CO₂ and describe its shape.', steps: [
        { t: 'Count valence electrons', b: 'C: 4, O: 6 × 2 = 12 → 16 total.' },
        { t: 'Skeleton', b: 'C is less electronegative → central: O–C–O (4 electrons used).' },
        { t: 'Distribute', b: 'Put the remaining 12 as lone pairs on O (6 each). C has only 4 electrons around it.' },
        { t: 'Multiple bonds', b: 'Move one lone pair from each O into a bond → O=C=O. Each atom now has an octet; 16 electrons used.' },
        { t: 'Shape', b: 'Two electron domains around C → linear, 180°. Overall nonpolar.' }
      ], answer: 'O=C=O, linear' },
      { title: 'Write the formula for aluminum sulfate', src: 'S', problem: 'Write the formula for aluminum sulfate.', steps: [
        { t: 'Ions', b: 'Al³⁺ and SO₄²⁻.' },
        { t: 'Balance charge', b: 'LCM(3, 2) = 6 → 2 Al³⁺ (6+) and 3 SO₄²⁻ (6−).' },
        { t: 'Write', b: 'Parentheses around the polyatomic ion: Al₂(SO₄)₃.' }
      ], answer: 'Al₂(SO₄)₃' },
      { title: 'Name Fe₂O₃', src: 'S', problem: 'Name Fe₂O₃.', steps: [
        { t: 'Classify', b: 'Fe is a metal → ionic. Iron can be 2+ or 3+, so a Roman numeral is needed.' },
        { t: 'Find iron\'s charge', b: '3 O²⁻ = 6− total; 2 Fe must supply 6+ → each Fe is 3+.' },
        { t: 'Name', b: 'iron(III) oxide' }
      ], answer: 'iron(III) oxide' }
    ],
    mistakes: [
      { mistake: 'Using prefixes for ionic compounds ("magnesium dichloride").', why: 'Mixing the two naming systems.', fix: 'Prefixes are only for binary molecular compounds.' },
      { mistake: 'Forgetting Roman numerals for transition metals.', why: 'Many metals have more than one common charge.', fix: 'Work out the metal\'s charge from the anion and write it: copper(II) sulfate.' },
      { mistake: 'Not reducing ionic subscripts (Mg₂O₂).', why: 'Criss-crossing without simplifying.', fix: 'Ionic formulas use the simplest ratio: MgO.' },
      { mistake: 'Dropping parentheses: CaOH2 instead of Ca(OH)₂.', why: 'Forgetting the polyatomic ion is a unit.', fix: 'Put parentheses around a polyatomic ion that appears more than once.' },
      { mistake: 'Making H a central atom or giving it an octet.', why: 'Applying the octet rule everywhere.', fix: 'Hydrogen forms one bond and holds two electrons.' },
      { mistake: 'Assuming polar bonds mean a polar molecule.', why: 'Ignoring geometry.', fix: 'Check whether the bond dipoles cancel.' }
    ],
    connections: [
      { to: 'quantum-numbers', text: 'Valence electrons from the electron configuration decide ion charges and bonding.' },
      { to: 'intermolecular-forces', text: 'Bond polarity and molecular shape determine polarity, which sets the IMFs.' },
      { to: 'avogadros-number', text: 'Ionic compounds are counted in formula units, molecular compounds in molecules.' },
      { to: 'stoichiometry', text: 'Correct formulas are essential for balanced equations and molar masses.' }
    ],
    review: [
      'Ionic = electron transfer, cations + anions. Covalent = shared electron pairs.',
      'ΔEN < 0.4 nonpolar, 0.4–1.7 polar covalent, > 1.7 mostly ionic (approximate).',
      'Lewis: count valence e⁻, skeleton, single bonds, lone pairs, multiple bonds if needed.',
      'Polar molecule = polar bonds + unsymmetrical shape.',
      'Ionic names: no prefixes, Roman numerals for variable metals. Molecular names: Greek prefixes.'
    ]
  });

  // =====================================================================
  T.push({
    id: 'stoichiometry', num: 7, title: 'Stoichiometry', color: 'blue',
    image: 'assets/chemistry/stoichiometry.png',
    short: 'Use balanced equations to predict how much reacts and how much forms.',
    tool: { solver: 'stoich', label: 'Guided stoichiometry solver' },
    overview: { src: 'R', html: '<p><b>Stoichiometry</b> uses a balanced chemical equation to relate quantities of reactants and products. Coefficients represent mole ratios, not mass ratios or particle counts of individual atoms.</p><p>It answers practical questions: how much product can a reaction make, which reactant runs out first, and how efficient was the experiment?</p>' },
    objectives: [
      'Balance chemical equations using conservation of mass.',
      'Use mole ratios from coefficients to convert between substances.',
      'Solve mole–mole, mass–mole, mole–mass and mass–mass problems.',
      'Identify the limiting and excess reactants and calculate theoretical yield.',
      'Calculate percent yield from actual and theoretical yields.'
    ],
    concepts: [
      { title: 'Conservation of mass', src: 'S', html: '<p>Atoms are not created or destroyed in a chemical reaction, only rearranged. A balanced equation has the same number of each kind of atom on both sides — which is why total mass is conserved.</p>' },
      { title: 'Balancing equations', src: 'F', html: '<p>Use coefficients so each element has equal atom count on both sides. Never change subscripts — that would change the substance itself.</p><p class="eq">N<sub>2</sub> + 3H<sub>2</sub> → 2NH<sub>3</sub></p>' },
      { title: 'General workflow', src: 'R', html: '<ol><li>Write and balance the chemical equation.</li><li>Convert the given quantity to moles if necessary.</li><li>Use the coefficient ratio from the balanced equation to find moles of the target substance.</li><li>Convert target moles to the requested unit (mass, particles, volume, etc.).</li><li>Check units, significant figures, and whether the answer is chemically reasonable.</li></ol>' },
      { title: 'Mole-ratio relationship', src: 'R', html: '<p>For a balanced equation aA + bB → cC + dD, the mole ratios are n(A):n(B):n(C):n(D) = a:b:c:d for quantities reacting or produced according to the equation.</p><p class="eq">n(target) = n(given) × coefficient(target) / coefficient(given)</p>' },
      { title: 'Limiting reactant', src: 'R', html: '<p>When reactants are provided in amounts that are not exactly stoichiometric, the <b>limiting reactant</b> is consumed first and determines the maximum amount of product. Calculate product from each reactant separately; the smaller product amount identifies the limiting reactant.</p>' },
      { title: 'Excess reactant', src: 'S', html: '<p>The other reactant is in <b>excess</b>. To find how much is left: use the limiting reactant to calculate how much of the excess reactant is consumed, then subtract from the amount supplied.</p>' },
      { title: 'Theoretical, actual and percent yield', src: 'F', html: '<p>The <b>theoretical yield</b> is the maximum product calculated from the limiting reactant. The <b>actual yield</b> is what you really obtain. Then:</p><p class="eq">% yield = (actual yield / theoretical yield) × 100%</p>' }
    ],
    definitions: [
      { term: 'Stoichiometry', def: 'The quantitative relationships between reactants and products in a balanced equation.', src: 'R' },
      { term: 'Coefficient', def: 'The number in front of a formula in a balanced equation; gives mole ratios.', src: 'R' },
      { term: 'Mole ratio', def: 'A ratio of coefficients used to convert moles of one substance to moles of another.', src: 'R' },
      { term: 'Limiting reactant', def: 'The reactant consumed first; it determines the maximum product.', src: 'R' },
      { term: 'Excess reactant', def: 'A reactant left over when the limiting reactant is used up.', src: 'S' },
      { term: 'Theoretical yield', def: 'The maximum amount of product predicted from the limiting reactant.', src: 'S' },
      { term: 'Actual yield', def: 'The amount of product actually obtained in an experiment.', src: 'S' },
      { term: 'Percent yield', def: '(actual / theoretical) × 100%.', src: 'F' }
    ],
    formulas: [
      { name: 'Mass → moles', expr: 'n = m / M', meaning: 'Convert a given mass to moles.', vars: [['n', 'amount', 'mol'], ['m', 'mass', 'g'], ['M', 'molar mass', 'g/mol']], units: 'mol', when: 'Step 2 when the given amount is a mass.', example: '4.00 g H₂ ÷ 2.016 g/mol = 1.984 mol', src: 'F' },
      { name: 'Mole ratio', expr: 'n(target) = n(given) × coef(target) / coef(given)', meaning: 'Switch substances using the balanced equation.', vars: [['coef', 'coefficient in the balanced equation', '—']], units: 'mol', when: 'The heart of every stoichiometry problem.', example: '2H₂ + O₂ → 2H₂O: 1.984 mol H₂ × 2/2 = 1.984 mol H₂O', src: 'F' },
      { name: 'Moles → mass', expr: 'm = n × M', meaning: 'Convert target moles to grams.', vars: [['m', 'mass', 'g'], ['n', 'amount', 'mol'], ['M', 'molar mass', 'g/mol']], units: 'g', when: 'When the question asks for a mass.', example: '1.984 mol × 18.02 g/mol = 35.7 g H₂O', src: 'F' },
      { name: 'Moles → particles', expr: 'N = n × N<sub>A</sub>', meaning: 'Convert target moles to a particle count.', vars: [['N', 'number of entities', 'entities'], ['N<sub>A</sub>', '6.022 × 10²³', 'mol⁻¹']], units: 'entities', when: 'When the question asks for molecules or atoms.', example: '1.50 mol × 6.022 × 10²³ = 9.03 × 10²³', src: 'F' },
      { name: 'Limiting reactant', expr: 'smallest product amount ⇒ limiting', meaning: 'Calculate possible product from each reactant; the smallest amount of product identifies the limiting reactant.', vars: [], units: '—', when: 'Amounts of two or more reactants are given.', example: 'See the limiting-reactant worked example.', src: 'F' },
      { name: 'Percent yield', expr: '% yield = (actual yield / theoretical yield) × 100%', meaning: 'Efficiency of a reaction.', vars: [['actual', 'mass obtained', 'g'], ['theoretical', 'mass predicted', 'g']], units: '%', when: 'Comparing experiment with prediction.', example: '(15.0 g / 18.0 g) × 100% = 83.3%', src: 'F' }
    ],
    examples: [
      { title: 'Mass-to-mass', src: 'R', problem: '2H₂ + O₂ → 2H₂O. If 4.00 g H₂ reacts with excess O₂, what mass of H₂O forms? Use M(H₂) ≈ 2.016 g/mol and M(H₂O) ≈ 18.02 g/mol.', steps: [
        { t: 'Grams → moles', b: 'n(H₂) = 4.00 g ÷ 2.016 g/mol ≈ 1.984 mol.' },
        { t: 'Mole ratio', b: 'H₂ : H₂O = 2 : 2, so n(H₂O) ≈ 1.984 mol.' },
        { t: 'Moles → grams', b: 'm(H₂O) ≈ 1.984 mol × 18.02 g/mol ≈ 35.7 g H₂O (3 significant figures).' }
      ], answer: '35.7 g H₂O' },
      { title: 'Balancing', src: 'R', problem: 'Balance: N₂ + H₂ → NH₃.', steps: [
        { t: 'Count atoms', b: 'Left: 2 N, 2 H. Right: 1 N, 3 H.' },
        { t: 'Balance N', b: 'Put 2 in front of NH₃: now 2 N and 6 H on the right.' },
        { t: 'Balance H', b: 'Put 3 in front of H₂: 6 H on the left.' },
        { t: 'Check', b: 'N: 2 = 2 · H: 6 = 6 ✓' }
      ], answer: 'N₂ + 3H₂ → 2NH₃' },
      { title: 'Limiting reactant and percent yield', src: 'S', problem: '4.00 g H₂ and 16.0 g O₂ react: 2H₂ + O₂ → 2H₂O. Find the limiting reactant and theoretical yield. If 15.0 g of water is collected, what is the percent yield?', steps: [
        { t: 'Moles of each reactant', b: 'n(H₂) = 4.00 ÷ 2.016 = 1.984 mol; n(O₂) = 16.0 ÷ 31.998 = 0.5000 mol.' },
        { t: 'Product from H₂', b: '1.984 mol H₂ × (2 H₂O / 2 H₂) = 1.984 mol H₂O.' },
        { t: 'Product from O₂', b: '0.5000 mol O₂ × (2 H₂O / 1 O₂) = 1.000 mol H₂O.' },
        { t: 'Limiting reactant', b: 'O₂ gives less product → O₂ is limiting; H₂ is in excess.' },
        { t: 'Theoretical yield', b: '1.000 mol × 18.015 g/mol = 18.0 g H₂O.' },
        { t: 'Percent yield', b: '(15.0 g ÷ 18.0 g) × 100% = 83.3%.' }
      ], answer: 'O₂ limiting; 18.0 g; 83.3%' },
      { title: 'Mole-to-mole', src: 'R', problem: 'For 2Mg + O₂ → 2MgO, how many moles of MgO form from 1.50 mol Mg with excess O₂?', steps: [
        { t: 'Mole ratio', b: 'Mg : MgO = 2 : 2.' },
        { t: 'Calculate', b: '1.50 mol Mg × (2 mol MgO / 2 mol Mg) = 1.50 mol MgO.' }
      ], answer: '1.50 mol MgO' }
    ],
    mistakes: [
      { mistake: 'Using an unbalanced equation.', why: 'Rushing to the numbers.', fix: 'Always balance first — the ratios come from the coefficients.' },
      { mistake: 'Using mass ratios instead of mole ratios.', why: 'Coefficients look like they could be grams.', fix: 'Coefficients are mole ratios; convert grams to moles first.' },
      { mistake: 'Changing subscripts to balance.', why: 'It seems quicker.', fix: 'Only change coefficients; subscripts define the substance.' },
      { mistake: 'Picking the reactant with less mass as limiting.', why: 'Mass is not moles, and ratios matter.', fix: 'Compare the product each reactant can make.' },
      { mistake: 'Percent yield upside down.', why: 'Mixing up actual and theoretical.', fix: 'Actual on top: it is usually ≤ 100%.' }
    ],
    connections: [
      { to: 'avogadros-number', text: 'Grams ↔ moles ↔ particles conversions bookend every stoichiometry chain.' },
      { to: 'dimensional-analysis', text: 'Stoichiometry is dimensional analysis with mole ratios as conversion factors.' },
      { to: 'ionic-covalent-bonding', text: 'Correct formulas (from bonding and naming rules) are needed to balance equations.' },
      { to: 'sig-figs', text: 'Keep guard digits through multi-step calculations; round the final answer.' }
    ],
    review: [
      'Balance first: coefficients are mole ratios.',
      'Given → moles → mole ratio → target moles → requested unit.',
      'Limiting reactant = the one that makes the least product.',
      'Theoretical yield comes from the limiting reactant.',
      '% yield = actual / theoretical × 100%.'
    ]
  });

  const byId = {};
  T.forEach((t) => { t.sectionIds = SECTIONS.map((s) => s.id); byId[t.id] = t; });
  const SRC = { R: 'Reviewer PDF', F: 'Formula Sheet', S: 'Catalyst supplement' };

  C.topics = { list: T, byId, SECTIONS, SRC };
})();
