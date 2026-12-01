/* Catalyst — periodic table data.
 * Atomic masses: IUPAC standard/conventional atomic weights (abridged). Values in [brackets] in the UI
 * are mass numbers of the most stable/common isotope for elements with no stable isotopes.
 * Electronegativity: Pauling scale (blank where not established).
 * Format: Symbol|Name|Mass|EN|radioactive-mass-flag */
(function () {
  'use strict';
  const C = window.Catalyst;
  const RAW = [
    'H|Hydrogen|1.008|2.20', 'He|Helium|4.0026|', 'Li|Lithium|6.94|0.98', 'Be|Beryllium|9.0122|1.57', 'B|Boron|10.81|2.04',
    'C|Carbon|12.011|2.55', 'N|Nitrogen|14.007|3.04', 'O|Oxygen|15.999|3.44', 'F|Fluorine|18.998|3.98', 'Ne|Neon|20.180|',
    'Na|Sodium|22.990|0.93', 'Mg|Magnesium|24.305|1.31', 'Al|Aluminum|26.982|1.61', 'Si|Silicon|28.085|1.90', 'P|Phosphorus|30.974|2.19',
    'S|Sulfur|32.06|2.58', 'Cl|Chlorine|35.45|3.16', 'Ar|Argon|39.948|', 'K|Potassium|39.098|0.82', 'Ca|Calcium|40.078|1.00',
    'Sc|Scandium|44.956|1.36', 'Ti|Titanium|47.867|1.54', 'V|Vanadium|50.942|1.63', 'Cr|Chromium|51.996|1.66', 'Mn|Manganese|54.938|1.55',
    'Fe|Iron|55.845|1.83', 'Co|Cobalt|58.933|1.88', 'Ni|Nickel|58.693|1.91', 'Cu|Copper|63.546|1.90', 'Zn|Zinc|65.38|1.65',
    'Ga|Gallium|69.723|1.81', 'Ge|Germanium|72.630|2.01', 'As|Arsenic|74.922|2.18', 'Se|Selenium|78.971|2.55', 'Br|Bromine|79.904|2.96',
    'Kr|Krypton|83.798|3.00', 'Rb|Rubidium|85.468|0.82', 'Sr|Strontium|87.62|0.95', 'Y|Yttrium|88.906|1.22', 'Zr|Zirconium|91.224|1.33',
    'Nb|Niobium|92.906|1.6', 'Mo|Molybdenum|95.95|2.16', 'Tc|Technetium|98|1.9|r', 'Ru|Ruthenium|101.07|2.2', 'Rh|Rhodium|102.91|2.28',
    'Pd|Palladium|106.42|2.20', 'Ag|Silver|107.87|1.93', 'Cd|Cadmium|112.41|1.69', 'In|Indium|114.82|1.78', 'Sn|Tin|118.71|1.96',
    'Sb|Antimony|121.76|2.05', 'Te|Tellurium|127.60|2.1', 'I|Iodine|126.90|2.66', 'Xe|Xenon|131.29|2.6', 'Cs|Cesium|132.91|0.79',
    'Ba|Barium|137.33|0.89', 'La|Lanthanum|138.91|1.10', 'Ce|Cerium|140.12|1.12', 'Pr|Praseodymium|140.91|1.13', 'Nd|Neodymium|144.24|1.14',
    'Pm|Promethium|145|1.13|r', 'Sm|Samarium|150.36|1.17', 'Eu|Europium|151.96|1.2', 'Gd|Gadolinium|157.25|1.20', 'Tb|Terbium|158.93|1.1',
    'Dy|Dysprosium|162.50|1.22', 'Ho|Holmium|164.93|1.23', 'Er|Erbium|167.26|1.24', 'Tm|Thulium|168.93|1.25', 'Yb|Ytterbium|173.05|1.1',
    'Lu|Lutetium|174.97|1.27', 'Hf|Hafnium|178.49|1.3', 'Ta|Tantalum|180.95|1.5', 'W|Tungsten|183.84|2.36', 'Re|Rhenium|186.21|1.9',
    'Os|Osmium|190.23|2.2', 'Ir|Iridium|192.22|2.20', 'Pt|Platinum|195.08|2.28', 'Au|Gold|196.97|2.54', 'Hg|Mercury|200.59|2.00',
    'Tl|Thallium|204.38|1.62', 'Pb|Lead|207.2|2.33', 'Bi|Bismuth|208.98|2.02', 'Po|Polonium|209|2.0|r', 'At|Astatine|210|2.2|r',
    'Rn|Radon|222|2.2|r', 'Fr|Francium|223|0.7|r', 'Ra|Radium|226|0.9|r', 'Ac|Actinium|227|1.1|r', 'Th|Thorium|232.04|1.3',
    'Pa|Protactinium|231.04|1.5', 'U|Uranium|238.03|1.38', 'Np|Neptunium|237|1.36|r', 'Pu|Plutonium|244|1.28|r', 'Am|Americium|243|1.13|r',
    'Cm|Curium|247|1.28|r', 'Bk|Berkelium|247|1.3|r', 'Cf|Californium|251|1.3|r', 'Es|Einsteinium|252|1.3|r', 'Fm|Fermium|257|1.3|r',
    'Md|Mendelevium|258|1.3|r', 'No|Nobelium|259|1.3|r', 'Lr|Lawrencium|262||r', 'Rf|Rutherfordium|267||r', 'Db|Dubnium|268||r',
    'Sg|Seaborgium|269||r', 'Bh|Bohrium|270||r', 'Hs|Hassium|277||r', 'Mt|Meitnerium|278||r', 'Ds|Darmstadtium|281||r',
    'Rg|Roentgenium|282||r', 'Cn|Copernicium|285||r', 'Nh|Nihonium|286||r', 'Fl|Flerovium|289||r', 'Mc|Moscovium|290||r',
    'Lv|Livermorium|293||r', 'Ts|Tennessine|294||r', 'Og|Oganesson|294||r'
  ];

  const PERIOD_ENDS = [2, 10, 18, 36, 54, 86, 118];
  const METALLOIDS = ['B', 'Si', 'Ge', 'As', 'Sb', 'Te'];
  const NONMETALS = ['H', 'C', 'N', 'O', 'P', 'S', 'Se'];

  function position(Z) {
    let period = 1; while (Z > PERIOD_ENDS[period - 1]) period++;
    const start = period === 1 ? 1 : PERIOD_ENDS[period - 2] + 1;
    const idx = Z - start; // 0-based within period
    let group = null, fblock = false;
    if (period === 1) group = Z === 1 ? 1 : 18;
    else if (period <= 3) group = idx < 2 ? idx + 1 : idx + 11;
    else if (period <= 5) group = idx + 1;
    else {
      if (idx < 2) group = idx + 1;
      else if (idx <= 16) { fblock = true; group = 3; } // La–Lu / Ac–Lr shown in f-block rows
      else group = idx - 13;
    }
    return { period, group, fblock };
  }
  function category(sym, Z, pos) {
    if (pos.fblock) return pos.period === 6 ? 'lanthanide' : 'actinide';
    if (pos.group === 18) return 'noble gas';
    if (pos.group === 17) return Z > 117 ? 'unknown' : 'halogen';
    if (sym === 'H') return 'nonmetal';
    if (pos.group === 1) return 'alkali metal';
    if (pos.group === 2) return 'alkaline earth metal';
    if (pos.group >= 3 && pos.group <= 12) return 'transition metal';
    if (METALLOIDS.indexOf(sym) !== -1) return 'metalloid';
    if (NONMETALS.indexOf(sym) !== -1) return 'nonmetal';
    return 'post-transition metal';
  }

  const list = RAW.map((row, i) => {
    const [sym, name, mass, en, r] = row.split('|');
    const Z = i + 1;
    const pos = position(Z);
    const cat = category(sym, Z, pos);
    return {
      Z, sym, name, mass: parseFloat(mass), en: en ? parseFloat(en) : null, radioactive: r === 'r',
      period: pos.period, group: pos.group, fblock: pos.fblock, category: cat,
      metal: ['alkali metal', 'alkaline earth metal', 'transition metal', 'lanthanide', 'actinide', 'post-transition metal'].indexOf(cat) !== -1,
      valence: valenceFor(pos.group, Z, pos.fblock)
    };
  });
  function valenceFor(group, Z, fblock) {
    if (Z === 2) return 2;
    if (fblock || group == null) return null;
    if (group <= 2) return group;
    if (group >= 13) return group - 10;
    return null; // transition metals: valence varies
  }

  const bySym = {}; const byName = {};
  list.forEach((e) => { bySym[e.sym] = e; byName[e.name.toLowerCase()] = e; });
  byName['aluminium'] = bySym.Al; byName['caesium'] = bySym.Cs; byName['sulphur'] = bySym.S;

  /** Find an element by symbol (case-sensitive first, then insensitive), name, or atomic number. */
  function find(q) {
    if (q == null) return null;
    const s = String(q).trim();
    if (!s) return null;
    if (/^\d+$/.test(s)) return list[parseInt(s, 10) - 1] || null;
    if (bySym[s]) return bySym[s];
    const cap = s.charAt(0).toUpperCase() + s.slice(1).toLowerCase();
    if (bySym[cap]) return bySym[cap];
    return byName[s.toLowerCase()] || null;
  }
  const massLabel = (e) => (e.radioactive ? '[' + e.mass + ']' : String(e.mass));

  C.elements = { list, bySym, find, massLabel };
})();
