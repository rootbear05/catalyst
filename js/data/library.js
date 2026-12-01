/* Catalyst — library reference data (constants, conversions, solubility hints). */
(function () {
  'use strict';
  const C = window.Catalyst;
  C.library = {
    constants: [
      { name: 'Avogadro constant', sym: 'N<sub>A</sub>', value: '6.02214076 × 10²³ mol⁻¹', note: 'Exact (SI definition)', src: 'F' },
      { name: 'Standard gravity', sym: 'g<sub>n</sub>', value: '9.80665 m/s²', note: 'Exact by convention', src: 'F' },
      { name: 'Water molar mass', sym: 'M(H₂O)', value: '18.02 g/mol', note: 'Approximate; depends on atomic-mass convention', src: 'F' },
      { name: 'Absolute zero', sym: '0 K', value: '−273.15 °C', note: 'Exact by definition', src: 'S' },
      { name: 'Gas constant', sym: 'R', value: '8.314 J/(mol·K) = 0.08206 L·atm/(mol·K)', note: 'Common values', src: 'S' },
      { name: 'Planck constant', sym: 'h', value: '6.62607015 × 10⁻³⁴ J·s', note: 'Exact (SI definition)', src: 'S' },
      { name: 'Speed of light', sym: 'c', value: '2.99792458 × 10⁸ m/s', note: 'Exact (SI definition)', src: 'S' },
      { name: 'Elementary charge', sym: 'e', value: '1.602176634 × 10⁻¹⁹ C', note: 'Exact (SI definition)', src: 'S' },
      { name: 'Standard pressure', sym: '1 atm', value: '101.325 kPa = 760 mmHg', note: 'Exact by definition', src: 'S' }
    ],
    conversions: [
      { q: 'Time', v: '1 min = 60 s; 1 h = 60 min; 1 day = 24 h', src: 'R' },
      { q: 'Length', v: '1 m = 100 cm; 1 cm = 10 mm; 1 in = 2.54 cm (exact)', src: 'R' },
      { q: 'Mass', v: '1 kg = 1000 g; 1 g = 1000 mg; 1 mg = 10³ µg', src: 'R' },
      { q: 'Volume', v: '1 L = 1000 mL; 1 mL = 1 cm³; 1 m³ = 10³ L', src: 'R' },
      { q: 'Temperature', v: 'K = °C + 273.15; °F = (9/5)°C + 32; °C = (5/9)(°F − 32)', src: 'F' },
      { q: 'Density', v: 'ρ = m/V; m = ρV; V = m/ρ', src: 'F' },
      { q: 'Pressure', v: '1 atm = 101.325 kPa = 760 mmHg = 760 torr; 1 bar = 100 kPa', src: 'S' },
      { q: 'Energy', v: '1 cal = 4.184 J; 1 kcal = 1000 cal', src: 'S' }
    ],
    vsepr: [
      ['2', '0', 'Linear', '180°', 'CO₂, BeCl₂'],
      ['3', '0', 'Trigonal planar', '120°', 'BF₃, CH₂O'],
      ['2', '1', 'Bent', '< 120°', 'SO₂'],
      ['4', '0', 'Tetrahedral', '109.5°', 'CH₄, CCl₄'],
      ['3', '1', 'Trigonal pyramidal', '≈ 107°', 'NH₃'],
      ['2', '2', 'Bent', '≈ 104.5°', 'H₂O'],
      ['5', '0', 'Trigonal bipyramidal', '90°, 120°', 'PCl₅'],
      ['6', '0', 'Octahedral', '90°', 'SF₆'],
      ['4', '2', 'Square planar', '90°', 'XeF₄']
    ],
    studyNote: 'This reviewer is a general study aid. Follow your instructor\'s preferred conventions, especially for significant figures, electron-configuration exceptions, and the level of detail expected in Lewis structures and stoichiometry problems.'
  };
})();
