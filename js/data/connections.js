/* Catalyst — concept connection map: nodes (topics + key ideas) and labelled links. Coordinates in a 1000 × 640 viewBox. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const nodes = [
    { id: 'sig-figs', label: 'Significant Figures', topic: true, x: 130, y: 90, color: 'butter' },
    { id: 'dimensional-analysis', label: 'Dimensional Analysis', topic: true, x: 420, y: 70, color: 'cyan' },
    { id: 'avogadros-number', label: "Avogadro's Number", topic: true, x: 560, y: 260, color: 'mint' },
    { id: 'stoichiometry', label: 'Stoichiometry', topic: true, x: 820, y: 130, color: 'blue' },
    { id: 'quantum-numbers', label: 'Quantum Numbers', topic: true, x: 150, y: 470, color: 'lavender' },
    { id: 'ionic-covalent-bonding', label: 'Bonding', topic: true, x: 470, y: 520, color: 'peach' },
    { id: 'intermolecular-forces', label: 'Intermolecular Forces', topic: true, x: 820, y: 500, color: 'pink' },
    { id: 'c-precision', label: 'Precision', x: 120, y: 250, desc: 'How finely a value is known. Sig figs carry precision through every calculation.' },
    { id: 'c-factor', label: 'Conversion factor', x: 330, y: 220, desc: 'A ratio equal to 1. Molar mass, N_A and mole ratios are all conversion factors.' },
    { id: 'c-molar', label: 'Molar mass', x: 690, y: 330, desc: 'Grams per mole, computed from the formula. Connects mass to moles.' },
    { id: 'c-ratio', label: 'Mole ratio', x: 900, y: 300, desc: 'Coefficients of a balanced equation give the mole ratios used in stoichiometry.' },
    { id: 'c-valence', label: 'Valence electrons', x: 290, y: 380, desc: 'Outer-shell electrons from the electron configuration; they form bonds and decide ion charges.' },
    { id: 'c-en', label: 'Electronegativity', x: 610, y: 430, desc: 'Pull on shared electrons. ΔEN sets bond type and bond polarity.' },
    { id: 'c-polarity', label: 'Polarity', x: 690, y: 600, desc: 'Polar bonds + unsymmetrical shape = polar molecule → dipole–dipole forces.' },
    { id: 'c-formula', label: 'Chemical formula', x: 650, y: 150, desc: 'From bonding and naming rules; needed for molar mass and balancing.' },
    { id: 'c-size', label: 'Electron cloud size', x: 330, y: 590, desc: 'More electrons in higher shells → more polarizable → stronger dispersion forces.' }
  ];
  const links = [
    ['sig-figs', 'c-precision', 'measures'],
    ['c-precision', 'dimensional-analysis', 'kept through conversions'],
    ['dimensional-analysis', 'c-factor', 'uses'],
    ['c-factor', 'avogadros-number', 'N_A is a factor'],
    ['avogadros-number', 'c-molar', 'uses'],
    ['c-molar', 'stoichiometry', 'g ⇄ mol'],
    ['c-ratio', 'stoichiometry', 'core of'],
    ['c-formula', 'c-molar', 'determines'],
    ['c-formula', 'stoichiometry', 'balanced equations'],
    ['quantum-numbers', 'c-valence', 'gives'],
    ['c-valence', 'ionic-covalent-bonding', 'decides'],
    ['ionic-covalent-bonding', 'c-en', 'classified by'],
    ['c-en', 'c-polarity', 'bond dipoles'],
    ['c-polarity', 'intermolecular-forces', 'determines'],
    ['quantum-numbers', 'c-size', 'n and electron count'],
    ['c-size', 'intermolecular-forces', 'dispersion strength'],
    ['ionic-covalent-bonding', 'c-formula', 'naming & formulas'],
    ['sig-figs', 'stoichiometry', 'final answers'],
    ['ionic-covalent-bonding', 'avogadros-number', 'molecules vs formula units']
  ];
  C.connections = { nodes, links };
})();
