/* Catalyst — molecule reference data for polarity, intermolecular forces and Lewis structures.
 * bp: normal boiling point in °C (approximate literature values; "sub" = sublimes at 1 atm).
 * donor: has H bonded directly to N, O or F.  acceptor: has N, O or F with a lone pair.
 * lewis: single-central-atom structures — c: central atom, clp: central lone pairs,
 *        lig: [atom, bond order, lone pairs on that atom]. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const M = [
    { f: 'H2', name: 'Hydrogen', shape: 'linear', polar: false, bp: -252.9, why: 'The H–H bond joins identical atoms, so electrons are shared equally.', lewis: { c: 'H', clp: 0, lig: [['H', 1, 0]] } },
    { f: 'He', name: 'Helium', shape: 'single atom', polar: false, bp: -268.9, why: 'A single atom with a spherical electron cloud has no permanent dipole.' },
    { f: 'Ne', name: 'Neon', shape: 'single atom', polar: false, bp: -246.0, why: 'A single atom has no permanent dipole.' },
    { f: 'Ar', name: 'Argon', shape: 'single atom', polar: false, bp: -185.8, why: 'A single atom has no permanent dipole.' },
    { f: 'Kr', name: 'Krypton', shape: 'single atom', polar: false, bp: -153.4, why: 'A single atom has no permanent dipole; it is larger and more polarizable than argon.' },
    { f: 'N2', name: 'Nitrogen', shape: 'linear', polar: false, bp: -195.8, why: 'Identical atoms share electrons equally.', lewis: { c: 'N', clp: 1, lig: [['N', 3, 1]] } },
    { f: 'O2', name: 'Oxygen', shape: 'linear', polar: false, bp: -183.0, why: 'Identical atoms share electrons equally.', lewis: { c: 'O', clp: 2, lig: [['O', 2, 2]] } },
    { f: 'F2', name: 'Fluorine', shape: 'linear', polar: false, bp: -188.1, why: 'Identical atoms share electrons equally.', lewis: { c: 'F', clp: 3, lig: [['F', 1, 3]] } },
    { f: 'Cl2', name: 'Chlorine', shape: 'linear', polar: false, bp: -34.0, why: 'Identical atoms share electrons equally.', lewis: { c: 'Cl', clp: 3, lig: [['Cl', 1, 3]] } },
    { f: 'Br2', name: 'Bromine', shape: 'linear', polar: false, bp: 58.8, why: 'Identical atoms share electrons equally.', lewis: { c: 'Br', clp: 3, lig: [['Br', 1, 3]] } },
    { f: 'I2', name: 'Iodine', shape: 'linear', polar: false, bp: 184.3, why: 'Identical atoms share electrons equally. Its large electron cloud is very polarizable.', lewis: { c: 'I', clp: 3, lig: [['I', 1, 3]] } },
    { f: 'CH4', name: 'Methane', shape: 'tetrahedral', polar: false, bp: -161.5, why: 'C–H bonds are nearly nonpolar (ΔEN ≈ 0.35) and the tetrahedral shape is symmetrical.', lewis: { c: 'C', clp: 0, lig: [['H', 1, 0], ['H', 1, 0], ['H', 1, 0], ['H', 1, 0]] } },
    { f: 'C2H6', name: 'Ethane', shape: 'tetrahedral at each C', polar: false, bp: -88.6, why: 'Only C–C and C–H bonds, which are nonpolar or nearly so.' },
    { f: 'C3H8', name: 'Propane', shape: 'chain (tetrahedral C)', polar: false, bp: -42.1, why: 'A hydrocarbon: only nonpolar or nearly nonpolar bonds.' },
    { f: 'C4H10', name: 'Butane', shape: 'chain (tetrahedral C)', polar: false, bp: -0.5, why: 'A hydrocarbon: only nonpolar or nearly nonpolar bonds.' },
    { f: 'C5H12', name: 'Pentane', shape: 'chain (tetrahedral C)', polar: false, bp: 36.1, why: 'A hydrocarbon: only nonpolar or nearly nonpolar bonds.' },
    { f: 'C6H14', name: 'Hexane', shape: 'chain (tetrahedral C)', polar: false, bp: 68.7, why: 'A hydrocarbon: only nonpolar or nearly nonpolar bonds.' },
    { f: 'C8H18', name: 'Octane', shape: 'chain (tetrahedral C)', polar: false, bp: 125.6, why: 'A hydrocarbon: only nonpolar or nearly nonpolar bonds, but a long chain with many electrons.' },
    { f: 'C6H6', name: 'Benzene', shape: 'planar ring', polar: false, bp: 80.1, why: 'A symmetrical flat ring of C–H and C–C bonds.' },
    { f: 'CO2', name: 'Carbon dioxide', shape: 'linear', polar: false, bp: -78.5, sub: true, why: 'Each C=O bond is polar, but the molecule is linear (O=C=O), so the two bond dipoles point in opposite directions and cancel.', lewis: { c: 'C', clp: 0, lig: [['O', 2, 2], ['O', 2, 2]] } },
    { f: 'CCl4', name: 'Carbon tetrachloride', shape: 'tetrahedral', polar: false, bp: 76.7, why: 'C–Cl bonds are polar, but four identical bonds in a symmetrical tetrahedron cancel.', lewis: { c: 'C', clp: 0, lig: [['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3]] } },
    { f: 'BF3', name: 'Boron trifluoride', shape: 'trigonal planar', polar: false, bp: -99.9, why: 'B–F bonds are very polar, but three identical bonds at 120° cancel. (Boron has only 6 valence electrons around it — an incomplete octet.)', lewis: { c: 'B', clp: 0, lig: [['F', 1, 3], ['F', 1, 3], ['F', 1, 3]] } },
    { f: 'SF6', name: 'Sulfur hexafluoride', shape: 'octahedral', polar: false, bp: -63.8, sub: true, why: 'Six identical S–F bond dipoles in an octahedron cancel. (Sulfur has an expanded octet.)', lewis: { c: 'S', clp: 0, lig: [['F', 1, 3], ['F', 1, 3], ['F', 1, 3], ['F', 1, 3], ['F', 1, 3], ['F', 1, 3]] } },
    { f: 'PCl5', name: 'Phosphorus pentachloride', shape: 'trigonal bipyramidal', polar: false, bp: null, why: 'Five identical P–Cl bond dipoles in a trigonal bipyramid cancel. (Expanded octet; it sublimes near 160 °C.)', lewis: { c: 'P', clp: 0, lig: [['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3]] } },
    { f: 'XeF4', name: 'Xenon tetrafluoride', shape: 'square planar', polar: false, bp: null, why: 'Four Xe–F dipoles in a square plane cancel; the two lone pairs sit opposite each other. (It sublimes near 116 °C.)', lewis: { c: 'Xe', clp: 2, lig: [['F', 1, 3], ['F', 1, 3], ['F', 1, 3], ['F', 1, 3]] } },
    { f: 'H2O', name: 'Water', shape: 'bent', polar: true, donor: true, acceptor: true, bp: 100.0, why: 'O–H bonds are very polar and the molecule is bent (two lone pairs on O), so the bond dipoles add up instead of cancelling.', lewis: { c: 'O', clp: 2, lig: [['H', 1, 0], ['H', 1, 0]] } },
    { f: 'NH3', name: 'Ammonia', shape: 'trigonal pyramidal', polar: true, donor: true, acceptor: true, bp: -33.3, why: 'N–H bonds are polar and the lone pair makes the shape pyramidal, so dipoles do not cancel.', lewis: { c: 'N', clp: 1, lig: [['H', 1, 0], ['H', 1, 0], ['H', 1, 0]] } },
    { f: 'HF', name: 'Hydrogen fluoride', shape: 'linear', polar: true, donor: true, acceptor: true, bp: 19.5, why: 'H–F is the most polar common bond (ΔEN = 1.78) and there is nothing to cancel it.', lewis: { c: 'F', clp: 3, lig: [['H', 1, 0]] } },
    { f: 'HCl', name: 'Hydrogen chloride', shape: 'linear', polar: true, acceptor: false, bp: -85.1, why: 'H–Cl is a polar bond (ΔEN = 0.96) in a diatomic molecule.', lewis: { c: 'Cl', clp: 3, lig: [['H', 1, 0]] } },
    { f: 'HBr', name: 'Hydrogen bromide', shape: 'linear', polar: true, bp: -66.8, why: 'H–Br is a polar bond in a diatomic molecule.', lewis: { c: 'Br', clp: 3, lig: [['H', 1, 0]] } },
    { f: 'HI', name: 'Hydrogen iodide', shape: 'linear', polar: true, bp: -35.4, why: 'H–I is only slightly polar, but the molecule is large and polarizable.', lewis: { c: 'I', clp: 3, lig: [['H', 1, 0]] } },
    { f: 'H2S', name: 'Hydrogen sulfide', shape: 'bent', polar: true, bp: -60.3, why: 'Bent like water, so the S–H dipoles do not cancel. S is not N, O or F, so there is no hydrogen bonding.', lewis: { c: 'S', clp: 2, lig: [['H', 1, 0], ['H', 1, 0]] } },
    { f: 'PH3', name: 'Phosphine', shape: 'trigonal pyramidal', polar: true, bp: -87.7, why: 'Pyramidal shape, but P–H bonds are almost nonpolar, so it is only weakly polar. No hydrogen bonding (P is not N, O or F).', lewis: { c: 'P', clp: 1, lig: [['H', 1, 0], ['H', 1, 0], ['H', 1, 0]] } },
    { f: 'NF3', name: 'Nitrogen trifluoride', shape: 'trigonal pyramidal', polar: true, acceptor: true, bp: -129.1, why: 'Pyramidal shape keeps the N–F dipoles from cancelling (weakly polar). It has no H, so it cannot hydrogen-bond with itself.', lewis: { c: 'N', clp: 1, lig: [['F', 1, 3], ['F', 1, 3], ['F', 1, 3]] } },
    { f: 'CH3Cl', name: 'Chloromethane', shape: 'tetrahedral', polar: true, bp: -24.2, why: 'One C–Cl bond is much more polar than the C–H bonds, so the tetrahedron is not balanced.', lewis: { c: 'C', clp: 0, lig: [['H', 1, 0], ['H', 1, 0], ['H', 1, 0], ['Cl', 1, 3]] } },
    { f: 'CH2Cl2', name: 'Dichloromethane', shape: 'tetrahedral', polar: true, bp: 39.6, why: 'Two C–Cl and two C–H bonds do not cancel in a tetrahedron.', lewis: { c: 'C', clp: 0, lig: [['H', 1, 0], ['Cl', 1, 3], ['H', 1, 0], ['Cl', 1, 3]] } },
    { f: 'CHCl3', name: 'Chloroform', shape: 'tetrahedral', polar: true, bp: 61.2, why: 'Three C–Cl bonds and one C–H bond are unbalanced in a tetrahedron.', lewis: { c: 'C', clp: 0, lig: [['H', 1, 0], ['Cl', 1, 3], ['Cl', 1, 3], ['Cl', 1, 3]] } },
    { f: 'SO2', name: 'Sulfur dioxide', shape: 'bent', polar: true, acceptor: true, bp: -10.0, why: 'The lone pair on sulfur bends the molecule, so the S–O dipoles do not cancel. (One resonance structure shown.)', lewis: { c: 'S', clp: 1, lig: [['O', 2, 2], ['O', 1, 3]] } },
    { f: 'CO', name: 'Carbon monoxide', shape: 'linear', polar: true, acceptor: true, bp: -191.5, why: 'A diatomic molecule of two different atoms; it is only slightly polar.', lewis: { c: 'C', clp: 1, lig: [['O', 3, 1]] } },
    { f: 'HCN', name: 'Hydrogen cyanide', shape: 'linear', polar: true, acceptor: true, bp: 26.0, why: 'Linear, but H–C and C≡N pull in different amounts, so the dipoles do not cancel. H is on C, not N, O or F, so it is not a hydrogen-bond donor.', lewis: { c: 'C', clp: 0, lig: [['H', 1, 0], ['N', 3, 1]] } },
    { f: 'CH2O', name: 'Formaldehyde', shape: 'trigonal planar', polar: true, acceptor: true, bp: -19.1, why: 'The C=O bond is much more polar than the C–H bonds, so the molecule is polar. Its H atoms are on C, so it cannot hydrogen-bond with itself.', lewis: { c: 'C', clp: 0, lig: [['O', 2, 2], ['H', 1, 0], ['H', 1, 0]] } },
    { f: 'CH3OH', name: 'Methanol', shape: 'bent at O', polar: true, donor: true, acceptor: true, bp: 64.7, why: 'Contains an O–H group, which is polar and can hydrogen-bond.' },
    { f: 'C2H5OH', name: 'Ethanol', shape: 'bent at O', polar: true, donor: true, acceptor: true, bp: 78.4, why: 'Contains an O–H group, which is polar and can hydrogen-bond.' },
    { f: 'C3H7OH', name: '1-Propanol', shape: 'bent at O', polar: true, donor: true, acceptor: true, bp: 97.2, why: 'Contains an O–H group plus a longer carbon chain.' },
    { f: 'CH3OCH3', name: 'Dimethyl ether', shape: 'bent at O', polar: true, acceptor: true, bp: -24.0, why: 'The C–O–C unit is bent and polar, but every H is bonded to carbon, so molecules cannot hydrogen-bond with each other.' },
    { f: 'CH3COCH3', name: 'Acetone', shape: 'trigonal planar at C=O', polar: true, acceptor: true, bp: 56.1, why: 'The C=O group is strongly polar. No O–H, so no hydrogen bonding between acetone molecules.' },
    { f: 'CH3CHO', name: 'Acetaldehyde', shape: 'trigonal planar at C=O', polar: true, acceptor: true, bp: 20.2, why: 'Polar C=O group; no H on N, O or F.' },
    { f: 'CH3COOH', name: 'Acetic acid', shape: 'planar at COOH', polar: true, donor: true, acceptor: true, bp: 118.1, why: 'The –COOH group has a polar O–H and a C=O, so it hydrogen-bonds strongly.' },
    { f: 'H2O2', name: 'Hydrogen peroxide', shape: 'non-planar (open book)', polar: true, donor: true, acceptor: true, bp: 150.2, why: 'Two O–H groups give extensive hydrogen bonding.' },
    { f: 'CH3NH2', name: 'Methylamine', shape: 'pyramidal at N', polar: true, donor: true, acceptor: true, bp: -6.3, why: 'Has N–H bonds, so it can hydrogen-bond (weaker than O–H).' },
    { f: '(CH3)3N', name: 'Trimethylamine', shape: 'pyramidal at N', polar: true, acceptor: true, bp: 2.9, why: 'Polar, but N has no H attached, so the molecules cannot hydrogen-bond with each other.' },
    { f: 'NaCl', name: 'Sodium chloride', shape: 'ionic lattice', ionic: true, polar: true, bp: 1465, why: 'An ionic compound: Na⁺ and Cl⁻ ions are held by strong electrostatic attractions in a lattice. In water, the ions are surrounded by water dipoles (ion–dipole forces).' }
  ];

  M.forEach((m) => {
    const mm = C.formula.molarMass(m.f);
    m.mass = mm.ok ? mm.total : null;
    m.donor = !!m.donor; m.acceptor = !!m.acceptor;
    m.hbond = m.donor && m.acceptor;
    m.imfs = m.ionic ? ['ionic'] : ['dispersion'].concat(m.polar ? ['dipole'] : []).concat(m.hbond ? ['hbond'] : []);
  });

  const IMF_INFO = {
    ionic: { name: 'Ionic attractions', short: 'Ionic', rank: 4, desc: 'Electrostatic attraction between oppositely charged ions in a lattice — much stronger than intermolecular forces.' },
    hbond: { name: 'Hydrogen bonding', short: 'H-bond', rank: 3, desc: 'A strong dipole attraction between H bonded to N, O or F and a lone pair on N, O or F of a neighboring molecule.' },
    dipole: { name: 'Dipole–dipole', short: 'Dipole', rank: 2, desc: 'Attraction between the permanent δ+ end of one polar molecule and the δ− end of another.' },
    dispersion: { name: 'London dispersion', short: 'LDF', rank: 1, desc: 'Attraction between temporary (instantaneous) and induced dipoles. Present in every substance; stronger for larger, more polarizable electron clouds.' }
  };

  const byFormula = {};
  M.forEach((m) => (byFormula[m.f.toLowerCase()] = m));
  function find(q) {
    if (!q) return null;
    const s = C.util.normalizeFormulaInput(q).replace(/\s+/g, '').toLowerCase();
    return byFormula[s] || M.find((m) => m.name.toLowerCase() === String(q).trim().toLowerCase()) || null;
  }

  C.molecules = { list: M, find, IMF_INFO };
})();
