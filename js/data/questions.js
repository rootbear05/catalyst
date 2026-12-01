/* Catalyst — practice question bank + random question generators.
 * type: mcq (answer = index) | num (answer = number; tol = relative tolerance; sf = required sig figs) | text (answer = [accepted strings])
 * diff: 1 easy, 2 medium, 3 hard.  src: R (Reviewer PDF + answer key), S (Catalyst supplement). */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;

  const Q = [
    // ---------------- Significant figures ----------------
    { id: 'sf1', topic: 'sig-figs', type: 'num', diff: 1, src: 'R', q: 'How many significant figures are in 0.04050?', answer: 4, tol: 0, explain: 'Leading zeros (0.0) do not count. 4, the captive 0, 5, and the trailing 0 after the decimal point count → 4.' },
    { id: 'sf2', topic: 'sig-figs', type: 'num', diff: 1, src: 'R', q: 'Round 8.376 to 3 significant figures.', answer: 8.38, tol: 1e-9, sf: 3, explain: 'Keep 8.37|6. The dropped digit 6 ≥ 5, so round up → 8.38.' },
    { id: 'sf3', topic: 'sig-figs', type: 'num', diff: 2, src: 'R', q: 'Calculate 3.25 × 2.1 with the correct significant figures.', answer: 6.8, tol: 1e-9, sf: 2, explain: '3.25 × 2.1 = 6.825. 2.1 has 2 sig figs, so the answer gets 2 → 6.8.' },
    { id: 'sf4', topic: 'sig-figs', type: 'mcq', diff: 1, src: 'S', q: 'Which number has exactly 3 significant figures?', choices: ['0.00340', '1500', '2.030', '100.0'], answer: 0, explain: '0.00340: leading zeros don\'t count; 3, 4 and the trailing decimal zero do → 3. 2.030 and 100.0 have 4; 1500 is ambiguous.' },
    { id: 'sf5', topic: 'sig-figs', type: 'num', diff: 2, src: 'R', q: 'Calculate 12.11 + 0.3 + 1.245 with correct significant figures.', answer: 13.7, tol: 1e-9, sf: 3, explain: 'Addition → least precise decimal place. 0.3 is known to the tenths. 13.655 → 13.7.' },
    { id: 'sf6', topic: 'sig-figs', type: 'mcq', diff: 1, src: 'S', q: 'How many significant figures are in 1.50 × 10³?', choices: ['2', '3', '4', 'Ambiguous'], answer: 1, explain: 'Only the coefficient counts: 1, 5 and the trailing decimal 0 → 3.' },
    { id: 'sf7', topic: 'sig-figs', type: 'mcq', diff: 2, src: 'S', q: 'Which rule decides the precision of 25.4 − 3.112?', choices: ['Fewest significant figures', 'Least precise decimal place', 'Most significant figures', 'Always keep 3 sig figs'], answer: 1, explain: 'For subtraction, round to the least precise decimal place (tenths) → 22.3.' },
    { id: 'sf8', topic: 'sig-figs', type: 'num', diff: 2, src: 'S', q: 'Calculate 0.0820 × 3.0 with the correct significant figures.', answer: 0.25, tol: 1e-9, sf: 2, explain: '0.0820 × 3.0 = 0.246. 3.0 has 2 sig figs → 0.25.' },
    { id: 'sf9', topic: 'sig-figs', type: 'mcq', diff: 2, src: 'S', q: 'A recipe calls for 12 eggs per dozen. How many significant figures does "12" have here?', choices: ['1', '2', 'Unlimited — it is an exact number', 'It depends on the scale'], answer: 2, explain: 'Counted and defined numbers are exact and never limit precision.' },
    { id: 'sf10', topic: 'sig-figs', type: 'num', diff: 2, src: 'S', q: 'Round 0.0045651 to 2 significant figures.', answer: 0.0046, tol: 1e-9, sf: 2, explain: 'First two sig figs: 4 and 5. The next digit is 6 ≥ 5 → 0.0046.' },

    // ---------------- Dimensional analysis ----------------
    { id: 'da1', topic: 'dimensional-analysis', type: 'num', diff: 1, src: 'R', q: 'Convert 750.0 mL to liters.', unit: 'L', answer: 0.75, tol: 1e-9, sf: 4, explain: '750.0 mL × (1 L / 1000 mL) = 0.7500 L (4 sig figs).' },
    { id: 'da2', topic: 'dimensional-analysis', type: 'num', diff: 1, src: 'R', q: 'Convert 3.25 g to milligrams.', unit: 'mg', answer: 3250, tol: 1e-9, explain: '3.25 g × (1000 mg / 1 g) = 3250 mg (3 sig figs; 3.25 × 10³ mg shows this clearly).' },
    { id: 'da3', topic: 'dimensional-analysis', type: 'num', diff: 1, src: 'R', q: 'Convert 25.0 °C to kelvin.', unit: 'K', answer: 298.2, tol: 1e-9, explain: 'K = 25.0 + 273.15 = 298.15 → 298.2 K (rounded to 1 decimal place, matching 25.0).' },
    { id: 'da4', topic: 'dimensional-analysis', type: 'num', diff: 1, src: 'R', q: 'Convert 2.50 hours to seconds.', unit: 's', answer: 9000, tol: 1e-9, explain: '2.50 h × (60 min/1 h) × (60 s/1 min) = 9.00 × 10³ s.' },
    { id: 'da5', topic: 'dimensional-analysis', type: 'mcq', diff: 1, src: 'S', q: 'Which conversion factor converts kilometers to meters?', choices: ['1 km / 1000 m', '1000 m / 1 km', '1 m / 1000 km', '100 m / 1 km'], answer: 1, explain: 'km must be in the denominator to cancel, and 1 km = 1000 m.' },
    { id: 'da6', topic: 'dimensional-analysis', type: 'num', diff: 1, src: 'S', q: 'Convert 5.00 in to centimeters (1 in = 2.54 cm exactly).', unit: 'cm', answer: 12.7, tol: 1e-9, sf: 3, explain: '5.00 in × (2.54 cm / 1 in) = 12.7 cm.' },
    { id: 'da7', topic: 'dimensional-analysis', type: 'mcq', diff: 1, src: 'S', q: '1 mL is equal to…', choices: ['1 cm³', '1 dm³', '10 cm³', '1 m³'], answer: 0, explain: '1 mL = 1 cm³ (exact).' },
    { id: 'da8', topic: 'dimensional-analysis', type: 'num', diff: 2, src: 'S', q: 'What is the mass of 25.0 mL of ethanol? (ρ = 0.789 g/mL)', unit: 'g', answer: 19.7, tol: 0.003, explain: 'm = ρV = 0.789 g/mL × 25.0 mL = 19.725 → 19.7 g.' },
    { id: 'da9', topic: 'dimensional-analysis', type: 'num', diff: 2, src: 'S', q: 'Convert 98.6 °F to °C.', unit: '°C', answer: 37.0, tol: 0.002, explain: '°C = (5/9)(98.6 − 32) = (5/9)(66.6) = 37.0 °C.' },
    { id: 'da10', topic: 'dimensional-analysis', type: 'num', diff: 3, src: 'S', q: 'How many cm³ are in 1.00 m³?', unit: 'cm³', answer: 1e6, tol: 1e-9, explain: '1 m = 100 cm, so 1 m³ = (100 cm)³ = 1.00 × 10⁶ cm³. Remember to cube the factor!' },
    { id: 'da11', topic: 'dimensional-analysis', type: 'num', diff: 2, src: 'S', q: 'Convert 1.50 atm to mmHg (1 atm = 760 mmHg).', unit: 'mmHg', answer: 1140, tol: 0.002, explain: '1.50 atm × (760 mmHg / 1 atm) = 1140 mmHg = 1.14 × 10³ mmHg.' },

    // ---------------- Avogadro ----------------
    { id: 'av1', topic: 'avogadros-number', type: 'num', diff: 1, src: 'R', q: 'How many moles are in 3.011 × 10²³ atoms?', unit: 'mol', answer: 0.5, tol: 0.002, explain: 'n = N/N_A = 3.011 × 10²³ ÷ 6.022 × 10²³ = 0.5000 mol.' },
    { id: 'av2', topic: 'avogadros-number', type: 'num', diff: 1, src: 'R', q: 'Find the number of molecules in 2.00 mol CO₂.', unit: 'molecules', answer: 1.2044e24, tol: 0.005, explain: 'N = 2.00 mol × 6.022 × 10²³ = 1.20 × 10²⁴ molecules.' },
    { id: 'av3', topic: 'avogadros-number', type: 'num', diff: 1, src: 'R', q: 'How many moles are in 18.0 g H₂O? Use M ≈ 18.02 g/mol.', unit: 'mol', answer: 0.999, tol: 0.002, explain: 'n = 18.0 g ÷ 18.02 g/mol = 0.999 mol.' },
    { id: 'av4', topic: 'avogadros-number', type: 'num', diff: 1, src: 'S', q: 'What is the molar mass of CO₂? (C = 12.011, O = 15.999)', unit: 'g/mol', answer: 44.009, tol: 0.001, explain: '12.011 + 2(15.999) = 44.009 g/mol.' },
    { id: 'av5', topic: 'avogadros-number', type: 'num', diff: 2, src: 'S', q: 'What is the molar mass of Ca(OH)₂? (Ca = 40.078, O = 15.999, H = 1.008)', unit: 'g/mol', answer: 74.092, tol: 0.001, explain: '40.078 + 2(15.999 + 1.008) = 74.092 g/mol. The subscript 2 applies to both O and H.' },
    { id: 'av6', topic: 'avogadros-number', type: 'num', diff: 2, src: 'S', q: 'What mass of NaCl is 0.500 mol? (M = 58.44 g/mol)', unit: 'g', answer: 29.22, tol: 0.003, explain: 'm = nM = 0.500 × 58.44 = 29.2 g.' },
    { id: 'av7', topic: 'avogadros-number', type: 'mcq', diff: 1, src: 'R', q: 'What entity is usually counted for an ionic compound like NaCl?', choices: ['Molecules', 'Formula units', 'Atoms only', 'Electrons'], answer: 1, explain: 'Ionic compounds are lattices, not molecules, so we count formula units.' },
    { id: 'av8', topic: 'avogadros-number', type: 'num', diff: 2, src: 'S', q: 'How many hydrogen atoms are in 1.00 mol of CH₄?', unit: 'atoms', answer: 2.4089e24, tol: 0.005, explain: '1.00 mol CH₄ × 4 mol H/mol CH₄ = 4.00 mol H × 6.022 × 10²³ = 2.41 × 10²⁴ atoms.' },
    { id: 'av9', topic: 'avogadros-number', type: 'mcq', diff: 1, src: 'S', q: 'To go from grams to number of particles you should…', choices: ['× M, then × N_A', '÷ M, then × N_A', '÷ N_A, then × M', '× N_A only'], answer: 1, explain: 'Grams ÷ molar mass = moles; moles × N_A = particles.' },
    { id: 'av10', topic: 'avogadros-number', type: 'num', diff: 3, src: 'S', q: 'How many atoms are in 5.00 g of carbon? (C = 12.011 g/mol)', unit: 'atoms', answer: 2.5069e23, tol: 0.005, explain: '5.00 ÷ 12.011 = 0.4163 mol × 6.022 × 10²³ = 2.51 × 10²³ atoms.' },

    // ---------------- Quantum numbers ----------------
    { id: 'qn1', topic: 'quantum-numbers', type: 'mcq', diff: 1, src: 'R', q: 'Write the electron configuration of nitrogen (Z = 7).', choices: ['1s² 2s² 2p³', '1s² 2s³ 2p²', '1s² 2p⁵', '1s² 2s² 2p² 3s¹'], answer: 0, explain: '7 electrons: 1s² (2), 2s² (4), 2p³ (7).' },
    { id: 'qn2', topic: 'quantum-numbers', type: 'mcq', diff: 1, src: 'R', q: 'What values can ℓ have when n = 3?', choices: ['0, 1, 2', '1, 2, 3', '0, 1, 2, 3', '−2 to +2'], answer: 0, explain: 'ℓ ranges from 0 to n − 1 → 0, 1, 2 (3s, 3p, 3d).' },
    { id: 'qn3', topic: 'quantum-numbers', type: 'num', diff: 1, src: 'R', q: 'How many electrons can the 3d subshell hold?', answer: 10, tol: 0, explain: 'd subshell: 5 orbitals × 2 electrons = 10.' },
    { id: 'qn4', topic: 'quantum-numbers', type: 'mcq', diff: 2, src: 'R', q: 'Are n = 2, ℓ = 2 allowed quantum numbers?', choices: ['Yes', 'No — ℓ must be 0 to n − 1', 'No — n must be larger than 3', 'Only for excited states'], answer: 1, explain: 'For n = 2, ℓ can be only 0 or 1.' },
    { id: 'qn5', topic: 'quantum-numbers', type: 'mcq', diff: 1, src: 'S', q: 'Which subshell fills immediately after 4s?', choices: ['4p', '3d', '4d', '5s'], answer: 1, explain: 'Filling order: … 4s → 3d → 4p …' },
    { id: 'qn6', topic: 'quantum-numbers', type: 'num', diff: 2, src: 'S', q: 'How many unpaired electrons does an oxygen atom have?', answer: 2, tol: 0, explain: '2p⁴: three orbitals get one electron each, then one pairs → 2 unpaired.' },
    { id: 'qn7', topic: 'quantum-numbers', type: 'mcq', diff: 1, src: 'S', q: 'What is the noble-gas configuration of potassium (Z = 19)?', choices: ['[Ar] 4s¹', '[Ar] 3d¹', '[Ne] 3s¹', '[Kr] 5s¹'], answer: 0, explain: 'The first 18 electrons match argon; the 19th goes into 4s.' },
    { id: 'qn8', topic: 'quantum-numbers', type: 'mcq', diff: 2, src: 'S', q: 'What is the maximum number of electrons in the n = 3 shell?', choices: ['8', '9', '18', '32'], answer: 2, explain: '2n² = 2(3²) = 18.' },
    { id: 'qn9', topic: 'quantum-numbers', type: 'mcq', diff: 1, src: 'S', q: 'Which principle says electrons occupy equal-energy orbitals singly before pairing?', choices: ['Aufbau principle', 'Pauli exclusion principle', "Hund's rule", 'Octet rule'], answer: 2, explain: "Hund's rule: spread out with parallel spins first." },
    { id: 'qn10', topic: 'quantum-numbers', type: 'mcq', diff: 3, src: 'S', q: 'What is the ground-state configuration of copper (Z = 29)?', choices: ['[Ar] 4s² 3d⁹', '[Ar] 3d¹⁰ 4s¹', '[Ar] 4s¹ 3d⁹ 4p¹', '[Kr] 3d⁹'], answer: 1, explain: 'Copper is an exception: a filled 3d¹⁰ subshell is more stable, so one 4s electron moves to 3d.' },
    { id: 'qn11', topic: 'quantum-numbers', type: 'mcq', diff: 3, src: 'S', q: 'What is the configuration of the Fe²⁺ ion?', choices: ['[Ar] 4s² 3d⁴', '[Ar] 3d⁶', '[Ar] 4s¹ 3d⁵', '[Ar] 3d⁸'], answer: 1, explain: 'Fe is [Ar] 4s² 3d⁶. Cations lose electrons from the highest n first (4s), giving [Ar] 3d⁶.' },
    { id: 'qn12', topic: 'quantum-numbers', type: 'mcq', diff: 2, src: 'S', q: 'Which set of quantum numbers (n, ℓ, mℓ, ms) is NOT allowed?', choices: ['(2, 1, 0, +½)', '(3, 2, −2, −½)', '(3, 1, −2, +½)', '(1, 0, 0, −½)'], answer: 2, explain: 'For ℓ = 1, mℓ can only be −1, 0, +1. mℓ = −2 is not allowed.' },

    // ---------------- Intermolecular forces ----------------
    { id: 'imf1', topic: 'intermolecular-forces', type: 'mcq', diff: 1, src: 'R', q: 'Which IMF is characteristic of water molecules?', choices: ['Hydrogen bonding', 'Only London dispersion', 'Ionic bonding', 'Metallic bonding'], answer: 0, explain: 'Water has H bonded to O plus lone pairs on O → hydrogen bonding (in addition to dispersion and dipole–dipole).' },
    { id: 'imf2', topic: 'intermolecular-forces', type: 'mcq', diff: 2, src: 'R', q: 'Why do larger nonpolar molecules often have stronger dispersion forces?', choices: ['They have permanent dipoles', 'Larger electron clouds are more polarizable', 'They form hydrogen bonds', 'They are ionic'], answer: 1, explain: 'Larger electron clouds are generally more polarizable and can produce stronger dispersion.' },
    { id: 'imf3', topic: 'intermolecular-forces', type: 'mcq', diff: 2, src: 'R', q: 'Is CO₂ polar overall, and what IMF does it experience?', choices: ['Polar; dipole–dipole', 'Nonpolar; London dispersion', 'Polar; hydrogen bonding', 'Nonpolar; ion–dipole'], answer: 1, explain: 'CO₂ is linear, so the C=O dipoles cancel → nonpolar → London dispersion.' },
    { id: 'imf4', topic: 'intermolecular-forces', type: 'mcq', diff: 1, src: 'S', q: 'Which has the highest boiling point?', choices: ['CH₄', 'C₂H₆', 'C₃H₈', 'C₄H₁₀'], answer: 3, explain: 'All nonpolar; the largest molecule (butane) has the strongest dispersion forces.' },
    { id: 'imf5', topic: 'intermolecular-forces', type: 'mcq', diff: 2, src: 'S', q: 'Which substance can form hydrogen bonds with itself?', choices: ['CH₃OCH₃', 'CH₃OH', 'CH₄', 'HCl'], answer: 1, explain: 'Methanol has an O–H bond. In dimethyl ether all H atoms are bonded to C.' },
    { id: 'imf6', topic: 'intermolecular-forces', type: 'mcq', diff: 1, src: 'R', q: 'Which intermolecular force is present in ALL molecules?', choices: ['Hydrogen bonding', 'Dipole–dipole', 'London dispersion', 'Ion–dipole'], answer: 2, explain: 'All molecules experience London dispersion forces.' },
    { id: 'imf7', topic: 'intermolecular-forces', type: 'mcq', diff: 1, src: 'S', q: 'A liquid with stronger IMFs will have a ___ vapor pressure.', choices: ['higher', 'lower', 'identical', 'negative'], answer: 1, explain: 'Stronger attractions keep molecules in the liquid → fewer escape → lower vapor pressure.' },
    { id: 'imf8', topic: 'intermolecular-forces', type: 'mcq', diff: 2, src: 'S', q: 'Which force mainly holds Na⁺ ions to water molecules in salt water?', choices: ['London dispersion', 'Ion–dipole', 'Covalent bonding', 'Hydrogen bonding'], answer: 1, explain: 'An ion attracted to the partial charge of a polar molecule = ion–dipole.' },
    { id: 'imf9', topic: 'intermolecular-forces', type: 'mcq', diff: 2, src: 'S', q: 'Which molecule is polar?', choices: ['CCl₄', 'BF₃', 'NH₃', 'CO₂'], answer: 2, explain: 'NH₃ is trigonal pyramidal, so its N–H dipoles do not cancel. The others are symmetrical.' },
    { id: 'imf10', topic: 'intermolecular-forces', type: 'mcq', diff: 1, src: 'S', q: 'When water boils, what is overcome?', choices: ['O–H covalent bonds', 'Attractions between water molecules', 'Nuclear forces', 'Ionic bonds'], answer: 1, explain: 'Boiling separates molecules (intermolecular forces); the O–H bonds stay intact.' },

    // ---------------- Bonding ----------------
    { id: 'bd1', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 1, src: 'R', q: 'Identify the bonding model in MgCl₂.', choices: ['Ionic', 'Nonpolar covalent', 'Metallic', 'Hydrogen bonding'], answer: 0, explain: 'Metal + nonmetal (ΔEN = 1.85) → modeled as ionic.' },
    { id: 'bd2', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 2, src: 'R', q: "Why is a molecule's polarity not determined only by its bonds?", choices: ['Bond dipoles can cancel depending on molecular shape', 'Bonds have no polarity', 'Only lone pairs matter', 'Polarity depends only on mass'], answer: 0, explain: 'Molecular polarity depends on geometry and dipole cancellation.' },
    { id: 'bd3', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 2, src: 'R', q: 'What is the Lewis structure and shape of CO₂?', choices: ['O=C=O, linear', 'O–C–O with lone pairs on C, bent', 'C=O=O, linear', 'O≡C–O, bent'], answer: 0, explain: 'CO₂ is O=C=O, linear and overall nonpolar.' },
    { id: 'bd4', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 1, src: 'S', q: 'H–Cl has ΔEN = 0.96. How is the bond classified?', choices: ['Nonpolar covalent', 'Polar covalent', 'Ionic', 'Metallic'], answer: 1, explain: 'Using the common guide, 0.4 ≤ ΔEN ≤ 1.7 → polar covalent.' },
    { id: 'bd5', topic: 'ionic-covalent-bonding', type: 'text', diff: 1, src: 'S', q: 'Write the formula for calcium chloride.', answer: ['CaCl2'], explain: 'Ca²⁺ + 2 Cl⁻ → CaCl₂.' },
    { id: 'bd6', topic: 'ionic-covalent-bonding', type: 'text', diff: 2, src: 'S', q: 'Name Fe₂O₃.', answer: ['iron(III) oxide', 'iron (III) oxide', 'iron iii oxide'], explain: '3 O²⁻ = 6−, shared by 2 Fe → Fe³⁺ → iron(III) oxide.' },
    { id: 'bd7', topic: 'ionic-covalent-bonding', type: 'text', diff: 2, src: 'S', q: 'Name N₂O₄.', answer: ['dinitrogen tetroxide', 'dinitrogen tetraoxide'], explain: 'Two nonmetals → prefixes: di-nitrogen tetr-oxide.' },
    { id: 'bd8', topic: 'ionic-covalent-bonding', type: 'text', diff: 3, src: 'S', q: 'Write the formula for aluminum sulfate.', answer: ['Al2(SO4)3'], explain: 'Al³⁺ and SO₄²⁻: LCM 6 → 2 Al and 3 SO₄ → Al₂(SO₄)₃.' },
    { id: 'bd9', topic: 'ionic-covalent-bonding', type: 'num', diff: 1, src: 'S', q: 'How many valence electrons are in a CO₂ molecule?', answer: 16, tol: 0, explain: 'C has 4, each O has 6: 4 + 12 = 16.' },
    { id: 'bd10', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 2, src: 'S', q: 'Which carbon–carbon bond is the shortest and strongest?', choices: ['C–C', 'C=C', 'C≡C', 'All are equal'], answer: 2, explain: 'More shared pairs → shorter, stronger bond.' },
    { id: 'bd11', topic: 'ionic-covalent-bonding', type: 'mcq', diff: 1, src: 'S', q: 'What ion does magnesium usually form?', choices: ['Mg⁺', 'Mg²⁺', 'Mg²⁻', 'Mg³⁺'], answer: 1, explain: 'Group 2 metals lose 2 valence electrons → Mg²⁺.' },

    // ---------------- Stoichiometry ----------------
    { id: 'st1', topic: 'stoichiometry', type: 'mcq', diff: 1, src: 'R', q: 'Balance: N₂ + H₂ → NH₃. What are the coefficients?', choices: ['1, 3, 2', '1, 1, 1', '2, 3, 2', '1, 3, 1'], answer: 0, explain: 'N₂ + 3H₂ → 2NH₃ (N: 2 = 2, H: 6 = 6).' },
    { id: 'st2', topic: 'stoichiometry', type: 'num', diff: 1, src: 'R', q: 'Using 2H₂ + O₂ → 2H₂O, how many moles of H₂O can form from 3.00 mol H₂ with excess O₂?', unit: 'mol', answer: 3.0, tol: 0.001, explain: 'Ratio H₂ : H₂O = 2 : 2 → 3.00 mol H₂O.' },
    { id: 'st3', topic: 'stoichiometry', type: 'num', diff: 1, src: 'R', q: 'For 2Mg + O₂ → 2MgO, how many moles of MgO form from 1.50 mol Mg with excess O₂?', unit: 'mol', answer: 1.5, tol: 0.001, explain: 'Ratio Mg : MgO = 2 : 2 → 1.50 mol MgO.' },
    { id: 'st4', topic: 'stoichiometry', type: 'num', diff: 2, src: 'R', q: '2H₂ + O₂ → 2H₂O. What mass of H₂O forms from 4.00 g H₂ with excess O₂? (M(H₂) = 2.016, M(H₂O) = 18.02 g/mol)', unit: 'g', answer: 35.7, tol: 0.004, explain: '4.00 ÷ 2.016 = 1.984 mol H₂ → 1.984 mol H₂O × 18.02 = 35.7 g.' },
    { id: 'st5', topic: 'stoichiometry', type: 'mcq', diff: 1, src: 'R', q: 'Coefficients in a balanced equation represent…', choices: ['mass ratios', 'mole ratios', 'volume of solids', 'atomic numbers'], answer: 1, explain: 'Coefficients represent mole ratios, not mass ratios.' },
    { id: 'st6', topic: 'stoichiometry', type: 'num', diff: 1, src: 'S', q: 'A reaction has a theoretical yield of 18.0 g; 15.0 g is collected. What is the percent yield?', unit: '%', answer: 83.33, tol: 0.003, explain: '(15.0 / 18.0) × 100% = 83.3%.' },
    { id: 'st7', topic: 'stoichiometry', type: 'mcq', diff: 1, src: 'R', q: 'The limiting reactant is the reactant that…', choices: ['has the smallest mass', 'is consumed first and limits product', 'is left over', 'has the largest coefficient'], answer: 1, explain: 'It runs out first and determines the maximum product.' },
    { id: 'st8', topic: 'stoichiometry', type: 'num', diff: 2, src: 'S', q: '2H₂ + O₂ → 2H₂O. How many moles of O₂ are needed to react with 5.0 mol H₂?', unit: 'mol', answer: 2.5, tol: 0.001, explain: '5.0 mol H₂ × (1 O₂ / 2 H₂) = 2.5 mol O₂.' },
    { id: 'st9', topic: 'stoichiometry', type: 'num', diff: 3, src: 'S', q: 'CH₄ + 2O₂ → CO₂ + 2H₂O. What mass of CO₂ forms from 16.0 g CH₄ with excess O₂?', unit: 'g', answer: 43.89, tol: 0.004, explain: '16.0 ÷ 16.043 = 0.9973 mol CH₄ → 0.9973 mol CO₂ × 44.009 = 43.9 g.' },
    { id: 'st10', topic: 'stoichiometry', type: 'mcq', diff: 2, src: 'S', q: '2H₂ + O₂ → 2H₂O. With 2.0 mol H₂ and 2.0 mol O₂, which is limiting?', choices: ['H₂', 'O₂', 'Neither', 'Both'], answer: 0, explain: '2.0 mol H₂ → 2.0 mol H₂O; 2.0 mol O₂ → 4.0 mol H₂O. H₂ makes less → limiting.' }
  ];

  // ----------------------------------------------------------------- generators
  function pickSig(r, n) {
    const d = [1 + Math.floor(r() * 9)]; for (let i = 1; i < n; i++) d.push(Math.floor(r() * 10));
    return d.join('');
  }
  const GEN = {
    'sig-figs': [
      function count(r) {
        const shapes = [
          () => '0.0' + pickSig(r, 2) + '0',
          () => pickSig(r, 1) + '0' + pickSig(r, 1) + '.' + '0'.repeat(1 + Math.floor(r() * 2)),
          () => '0.00' + pickSig(r, 3),
          () => pickSig(r, 2) + '.' + pickSig(r, 1) + '0',
          () => pickSig(r, 1) + '.' + pickSig(r, 2) + ' × 10^' + (2 + Math.floor(r() * 5)),
          () => pickSig(r, 1) + '00' + pickSig(r, 1)
        ];
        const s = U.pick(shapes, r)();
        const c = C.sigfigs.count(s);
        return { type: 'num', diff: 1, q: 'How many significant figures are in <b>' + U.esc(s).replace(/\^(\d+)/, '<sup>$1</sup>') + '</b>?', answer: c.count, tol: 0, explain: c.why.join(' ') };
      },
      function round(r) {
        const n = 2 + Math.floor(r() * 2);
        const s = r() < 0.5 ? '0.0' + pickSig(r, 5) : pickSig(r, 1) + '.' + pickSig(r, 4).replace(/^./, String(Math.floor(r() * 10)));
        const res = C.sigfigs.roundSig(s, n);
        return { type: 'num', diff: 1, q: 'Round <b>' + s + '</b> to ' + n + ' significant figures.', answer: res.value, tol: 1e-9, sf: n, explain: 'Keep ' + n + ' significant digits; the first dropped digit is ' + res.dropped + (res.roundedUp ? ' (≥ 5, round up)' : ' (< 5, leave as is)') + ' → ' + res.text + '.' };
      },
      function multiply(r) {
        const a = (1 + r() * 9).toFixed(2 + Math.floor(r() * 2)), b = (1 + r() * 9).toFixed(1);
        const ev = C.sigfigs.evaluate(a + ' * ' + b);
        return { type: 'num', diff: 2, q: 'Calculate <b>' + a + ' × ' + b + '</b> with the correct significant figures.', answer: ev.final.value, tol: 1e-9, sf: ev.root.sf, explain: ev.steps[0].rule + ' Raw value ' + U.fmtText(ev.raw, 8) + ' → ' + ev.final.text + '.' };
      }
    ],
    'dimensional-analysis': [
      function convert(r) {
        const pairs = [['g', 'mg'], ['kg', 'g'], ['mL', 'L'], ['L', 'mL'], ['cm', 'm'], ['mm', 'cm'], ['min', 's'], ['h', 'min'], ['km', 'm'], ['atm', 'mmHg'], ['in', 'cm'], ['mg', 'g'], ['day', 'h']];
        const [from, to] = U.pick(pairs, r);
        const v = (1 + r() * 98).toPrecision(3);
        const res = C.units.convert(v, from, to);
        const chain = res.steps.map((s) => '(' + s.num.v + ' ' + s.num.u + ' / ' + s.den.v + ' ' + s.den.u + ')').join(' × ');
        return { type: 'num', diff: 1, q: 'Convert <b>' + v + ' ' + from + '</b> to ' + to + '.', unit: to, answer: res.value, tol: 0.006, explain: v + ' ' + from + ' × ' + chain + ' = ' + (res.rounded ? res.rounded.text : U.fmtText(res.value)) + ' ' + to + '.' };
      },
      function temp(r) {
        const c = (Math.floor(r() * 900) / 10).toFixed(1);
        const res = C.units.convert(c, '°C', 'K');
        return { type: 'num', diff: 1, q: 'Convert <b>' + c + ' °C</b> to kelvin.', unit: 'K', answer: res.value, tol: 0.0005, explain: 'K = ' + c + ' + 273.15 = ' + res.rounded.text + ' K.' };
      }
    ],
    'avogadros-number': [
      function gToMol(r) {
        const f = U.pick(['H2O', 'CO2', 'NaCl', 'CH4', 'O2', 'NH3', 'C6H12O6', 'CaCO3', 'H2SO4'], r);
        const m = C.formula.molarMass(f).total;
        const g = (1 + r() * 99).toPrecision(3);
        return { type: 'num', diff: 1, q: 'How many moles are in <b>' + g + ' g</b> of ' + U.fHTML(f) + '?', unit: 'mol', answer: g / m, tol: 0.006, explain: 'M(' + f + ') = ' + m.toFixed(3) + ' g/mol. n = ' + g + ' ÷ ' + m.toFixed(3) + ' = ' + C.sigfigs.roundSig(g / m, 3).text + ' mol.' };
      },
      function molToParticles(r) {
        const f = U.pick(['H2O', 'CO2', 'NH3', 'CH4', 'N2'], r);
        const n = (0.1 + r() * 4.9).toPrecision(3);
        const N = n * 6.02214076e23;
        return { type: 'num', diff: 1, q: 'How many molecules are in <b>' + n + ' mol</b> of ' + U.fHTML(f) + '?', unit: 'molecules', answer: N, tol: 0.006, explain: 'N = ' + n + ' mol × 6.022 × 10²³ = ' + C.sigfigs.roundSig(N, 3).text + ' molecules.' };
      },
      function gToParticles(r) {
        const f = U.pick(['H2O', 'CO2', 'O2', 'CH4'], r);
        const m = C.formula.molarMass(f).total; const g = (1 + r() * 49).toPrecision(3);
        const N = (g / m) * 6.02214076e23;
        return { type: 'num', diff: 2, q: 'How many molecules are in <b>' + g + ' g</b> of ' + U.fHTML(f) + '?', unit: 'molecules', answer: N, tol: 0.006, explain: g + ' g ÷ ' + m.toFixed(3) + ' g/mol = ' + (g / m).toPrecision(4) + ' mol; × 6.022 × 10²³ = ' + C.sigfigs.roundSig(N, 3).text + '.' };
      }
    ],
    'quantum-numbers': [
      function config(r) {
        const pool = []; for (let z = 3; z <= 36; z++) if (!C.electrons.EXCEPTIONS[z]) pool.push(z);
        const Z = U.pick(pool, r);
        const a = C.electrons.analyze(Z, 0);
        const right = a.noble ? a.noble.html : a.html;
        const wrong = new Set();
        const alt1 = C.electrons.analyze(Z + 1, 0); wrong.add(alt1.noble ? alt1.noble.html : alt1.html);
        const alt2 = C.electrons.analyze(Z - 1, 0); wrong.add(alt2.noble ? alt2.noble.html : alt2.html);
        // swapped: move one electron to the next subshell in a wrong way
        const cfg = a.cfg.map((s) => Object.assign({}, s));
        if (cfg.length > 1 && cfg[cfg.length - 2].e > 1) { cfg[cfg.length - 2].e -= 1; cfg[cfg.length - 1].e += 1; if (cfg[cfg.length - 1].e <= cfg[cfg.length - 1].cap) wrong.add(C.electrons.cfgHTML(cfg)); }
        const choices = U.shuffle([right].concat(Array.from(wrong).filter((x) => x !== right).slice(0, 3)), r);
        return { type: 'mcq', diff: 2, q: 'Which is the ground-state configuration of <b>' + a.el.name + '</b> (Z = ' + Z + ')?', choices, answer: choices.indexOf(right), html: true, explain: a.el.name + ': ' + a.html + (a.noble ? ' = ' + a.noble.html : '') + '.' };
      },
      function unpaired(r) {
        const pool = []; for (let z = 1; z <= 36; z++) if (!C.electrons.EXCEPTIONS[z]) pool.push(z);
        const a = C.electrons.analyze(U.pick(pool, r), 0);
        return { type: 'num', diff: 2, q: 'How many unpaired electrons are in a ground-state <b>' + a.el.name + '</b> atom?', answer: a.unpaired, tol: 0, explain: 'Configuration ' + a.html + '. Applying Hund\'s rule to the partly filled subshell gives ' + a.unpaired + ' unpaired electron' + (a.unpaired === 1 ? '' : 's') + '.' };
      }
    ],
    'intermolecular-forces': [
      function strongest(r) {
        const pool = C.molecules.list.filter((m) => !m.ionic);
        const m = U.pick(pool, r);
        const top = m.imfs[m.imfs.length - 1];
        const opts = ['London dispersion only', 'Dipole–dipole (strongest)', 'Hydrogen bonding (strongest)'];
        const ans = top === 'hbond' ? 2 : top === 'dipole' ? 1 : 0;
        return { type: 'mcq', diff: 2, q: 'What is the strongest intermolecular force between molecules of <b>' + U.fHTML(m.f) + '</b> (' + m.name + ')?', choices: opts, answer: ans, explain: m.why + ' IMFs present: ' + m.imfs.map((k) => C.molecules.IMF_INFO[k].name).join(', ') + '.' };
      },
      function higherBp(r) {
        const pool = C.molecules.list.filter((m) => m.bp != null && !m.ionic);
        const a = U.pick(pool, r); let b = U.pick(pool, r); let guard = 0;
        while ((b === a || Math.abs(a.bp - b.bp) < 15) && guard++ < 30) b = U.pick(pool, r);
        const hi = a.bp > b.bp ? 0 : 1;
        return { type: 'mcq', diff: 3, q: 'Which has the higher boiling point?', choices: [U.fHTML(a.f) + ' (' + a.name + ')', U.fHTML(b.f) + ' (' + b.name + ')'], html: true, answer: hi, explain: a.name + ': ' + a.bp + ' °C (' + a.imfs.map((k) => C.molecules.IMF_INFO[k].short).join(', ') + '); ' + b.name + ': ' + b.bp + ' °C (' + b.imfs.map((k) => C.molecules.IMF_INFO[k].short).join(', ') + '). Consider the strongest IMF and molecular size.' };
      }
    ],
    'ionic-covalent-bonding': [
      function formula(r) {
        const cats = C.naming.CATIONS.filter((c) => c.f !== 'H');
        const ans = C.naming.ANIONS.filter((a) => !a.alt && a.f !== 'H' && a.f !== 'O2');
        const c = U.pick(cats, r), a = U.pick(ans, r);
        const res = C.naming.ionicFormula(c, a);
        return { type: 'text', diff: 2, q: 'Write the formula for <b>' + res.name + '</b>.', answer: [res.formula], explain: res.steps.map((s) => s.body).join(' ') };
      },
      function name(r) {
        const cats = C.naming.CATIONS.filter((c) => c.f !== 'H');
        const ans = C.naming.ANIONS.filter((a) => !a.alt && a.f !== 'H' && a.f !== 'O2');
        const c = U.pick(cats, r), a = U.pick(ans, r);
        const res = C.naming.ionicFormula(c, a);
        return { type: 'text', diff: 2, q: 'Name <b>' + U.fHTML(res.formula) + '</b>.', answer: [res.name, res.name.replace('(', ' ('), res.name.replace(/\((\w+)\)/, ' $1').toLowerCase()], explain: 'Cation ' + C.naming.cationName(c) + ' + anion ' + C.naming.anionShort(a) + '.' };
      },
      function bondType(r) {
        const syms = ['H', 'C', 'N', 'O', 'F', 'Cl', 'Br', 'S', 'P', 'Na', 'K', 'Mg', 'Ca', 'Li', 'Al', 'Si'];
        let a = U.pick(syms, r), b = U.pick(syms, r); let g = 0;
        while ((a === b || (C.elements.bySym[a].metal && C.elements.bySym[b].metal)) && g++ < 20) b = U.pick(syms, r);
        const res = classifyBond(a, b);
        const opts = ['Nonpolar covalent', 'Polar covalent', 'Ionic'];
        return { type: 'mcq', diff: 2, q: 'Classify the bond between <b>' + a + '</b> and <b>' + b + '</b> (use ΔEN: < 0.4 nonpolar, 0.4–1.7 polar, > 1.7 ionic).', choices: opts, answer: opts.indexOf(res.type), explain: 'EN(' + a + ') = ' + res.enA + ', EN(' + b + ') = ' + res.enB + ', ΔEN = ' + res.d.toFixed(2) + ' → ' + res.type.toLowerCase() + '.' };
      }
    ],
    stoichiometry: [
      function massToMass(r) {
        const rx = U.pick([
          ['2H2 + O2 -> 2H2O', 'H2', 'H2O'], ['N2 + 3H2 -> 2NH3', 'H2', 'NH3'], ['CH4 + 2O2 -> CO2 + 2H2O', 'CH4', 'CO2'],
          ['2Mg + O2 -> 2MgO', 'Mg', 'MgO'], ['CaCO3 -> CaO + CO2', 'CaCO3', 'CO2'], ['4Fe + 3O2 -> 2Fe2O3', 'Fe', 'Fe2O3'], ['2Na + Cl2 -> 2NaCl', 'Na', 'NaCl']
        ], r);
        const bal = C.formula.balance(rx[0]);
        const gi = bal.species.find((s) => s.text === rx[1]), ti = bal.species.find((s) => s.text === rx[2]);
        const Mg = C.formula.molarMass(rx[1]).total, Mt = C.formula.molarMass(rx[2]).total;
        const g = (1 + r() * 49).toPrecision(3);
        const ans = (g / Mg) * (ti.coef / gi.coef) * Mt;
        return { type: 'num', diff: 3, q: 'For ' + C.formula.equationHTML(bal.species, true) + ', what mass of ' + U.fHTML(rx[2]) + ' forms from <b>' + g + ' g</b> of ' + U.fHTML(rx[1]) + ' (other reactants in excess)?', unit: 'g', answer: ans, tol: 0.008, explain: g + ' g ÷ ' + Mg.toFixed(3) + ' = ' + (g / Mg).toPrecision(4) + ' mol ' + rx[1] + '; × ' + ti.coef + '/' + gi.coef + ' = ' + ((g / Mg) * ti.coef / gi.coef).toPrecision(4) + ' mol ' + rx[2] + '; × ' + Mt.toFixed(3) + ' g/mol = ' + C.sigfigs.roundSig(ans, 3).text + ' g.' };
      },
      function percent(r) {
        const th = (10 + r() * 40).toPrecision(3); const act = (th * (0.6 + r() * 0.35)).toPrecision(3);
        return { type: 'num', diff: 1, q: 'Theoretical yield = ' + th + ' g; actual yield = ' + act + ' g. What is the percent yield?', unit: '%', answer: (act / th) * 100, tol: 0.004, explain: '(' + act + ' / ' + th + ') × 100% = ' + C.sigfigs.roundSig((act / th) * 100, 3).text + '%.' };
      }
    ]
  };

  function classifyBond(a, b) {
    const A = C.elements.bySym[a], B = C.elements.bySym[b];
    const d = Math.abs(A.en - B.en);
    const type = d < 0.4 ? 'Nonpolar covalent' : d <= 1.7 ? 'Polar covalent' : 'Ionic';
    return { d, type, enA: A.en, enB: B.en };
  }

  function generate(topic, seed) {
    const list = GEN[topic]; if (!list) return null;
    const r = U.rng(seed);
    const fn = list[Math.floor(r() * list.length)];
    const q = fn(r);
    q.id = 'gen:' + topic + ':' + seed; q.topic = topic; q.src = 'S'; q.generated = true;
    return q;
  }

  const byTopic = {};
  Q.forEach((q) => { (byTopic[q.topic] = byTopic[q.topic] || []).push(q); });
  const byId = {}; Q.forEach((q) => (byId[q.id] = q));

  C.questions = { list: Q, byTopic, byId, generate, classifyBond };
})();
