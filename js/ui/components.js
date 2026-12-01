/* Catalyst — shared UI components. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;
  const esc = U.esc;

  const SRC_CLASS = { R: 'src-r', F: 'src-f', S: 'src-s' };
  function srcBadge(code) {
    if (!code) return '';
    return '<span class="src-badge ' + SRC_CLASS[code] + '" title="Source: ' + C.topics.SRC[code] + '">' + C.topics.SRC[code] + '</span>';
  }

  // ---------- solver mode (Quick / Guided) ----------
  function getMode() { try { return localStorage.getItem('catalyst.mode') || 'guided'; } catch (e) { return 'guided'; } }
  function setMode(m) { try { localStorage.setItem('catalyst.mode', m); } catch (e) {} }
  function modeToggle() {
    const m = getMode();
    return '<div class="seg" role="radiogroup" aria-label="Solver mode">' +
      '<button type="button" role="radio" class="seg-btn' + (m === 'quick' ? ' on' : '') + '" aria-checked="' + (m === 'quick') + '" data-mode="quick">' + C.icon('bolt') + 'Quick</button>' +
      '<button type="button" role="radio" class="seg-btn' + (m === 'guided' ? ' on' : '') + '" aria-checked="' + (m === 'guided') + '" data-mode="guided">' + C.icon('steps') + 'Guided</button></div>';
  }

  /**
   * Render a solver result.
   * res: { answer, answerNote?, summary, formula?, steps: [{ title, body }], visual?, warnings?: [] }
   */
  function solution(res, mode) {
    if (!res) return '';
    if (res.error) return '<div class="alert alert-error" role="alert">' + C.icon('info') + '<div>' + res.error + '</div></div>';
    mode = mode || getMode();
    const warn = (res.warnings || []).map((w) => '<div class="alert alert-warn">' + C.icon('info') + '<div>' + w + '</div></div>').join('');
    const answer = '<div class="answer-card"><div class="answer-label">Answer</div><div class="answer-value">' + res.answer + '</div>' + (res.answerNote ? '<div class="answer-note">' + res.answerNote + '</div>' : '') + '</div>';
    const visual = res.visual ? '<div class="visual">' + res.visual + '</div>' : '';
    if (mode === 'quick') {
      return '<div class="solution quick">' + answer +
        '<div class="quick-explain">' + (res.formula ? '<div class="formula-chip"><span class="muted">Formula</span> ' + res.formula + '</div>' : '') + '<p>' + res.summary + '</p></div>' +
        visual + warn + '<p class="tiny muted">Switch to <b>Guided</b> to see every step.</p></div>';
    }
    const steps = res.steps || [];
    return '<div class="solution guided" data-revealed="1">' + warn +
      '<ol class="steps">' + steps.map((s, i) =>
        '<li class="step' + (i > 0 ? ' is-hidden' : '') + '" data-step="' + i + '"><details open><summary><span class="step-num">' + (i + 1) + '</span><span class="step-title">' + s.title + '</span>' + C.icon('down', 'chev') + '</summary><div class="step-body">' + s.body + '</div></details></li>'
      ).join('') + '</ol>' +
      '<div class="step-controls"' + (steps.length <= 1 ? ' hidden' : '') + '><button type="button" class="btn btn-primary" data-act="next-step">' + C.icon('right') + 'Next step</button><button type="button" class="btn btn-ghost" data-act="all-steps">Show all steps</button><span class="tiny muted step-count">Step 1 of ' + steps.length + '</span></div>' +
      '<div class="final' + (steps.length > 1 ? ' is-hidden' : '') + '">' + visual + answer + '</div></div>';
  }

  /** Handle next-step/all-steps clicks inside a guided solution. */
  function handleStepClick(btn) {
    const sol = btn.closest('.solution');
    if (!sol) return;
    const steps = U.$$('.step', sol);
    let n = parseInt(sol.dataset.revealed || '1', 10);
    n = btn.dataset.act === 'all-steps' ? steps.length : n + 1;
    if (C.audio) C.audio.play(n >= steps.length ? 'solved' : 'step');
    sol.dataset.revealed = n;
    steps.forEach((s, i) => s.classList.toggle('is-hidden', i >= n));
    const cnt = U.$('.step-count', sol); if (cnt) cnt.textContent = 'Step ' + Math.min(n, steps.length) + ' of ' + steps.length;
    if (n >= steps.length) {
      U.$('.final', sol).classList.remove('is-hidden');
      U.$('.step-controls', sol).hidden = true;
    }
    const target = n >= steps.length ? U.$('.final', sol) : steps[n - 1];
    if (target && target.scrollIntoView) target.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'nearest' });
  }

  // ---------- small helpers ----------
  const field = (id, label, input, hint) => '<div class="field"><label for="' + id + '">' + label + '</label>' + input + (hint ? '<div class="hint">' + hint + '</div>' : '') + '</div>';
  const frac = (num, den, cls) => '<span class="frac ' + (cls || '') + '"><span>' + num + '</span><span>' + den + '</span></span>';
  const eq = (html) => '<div class="eq">' + html + '</div>';
  function table(head, rows, cls) {
    return '<div class="tbl-wrap"><table class="tbl ' + (cls || '') + '"><thead><tr>' + head.map((h) => '<th scope="col">' + h + '</th>').join('') + '</tr></thead><tbody>' +
      rows.map((r) => '<tr>' + r.map((c) => '<td>' + c + '</td>').join('') + '</tr>').join('') + '</tbody></table></div>';
  }
  function progressRing(pct, size, label) {
    size = size || 56; const r = size / 2 - 5, c = 2 * Math.PI * r, off = c * (1 - Math.max(0, Math.min(100, pct)) / 100);
    return '<svg class="ring" width="' + size + '" height="' + size + '" viewBox="0 0 ' + size + ' ' + size + '" role="img" aria-label="' + (label || pct + '% complete') + '">' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="ring-bg"/>' +
      '<circle cx="' + size / 2 + '" cy="' + size / 2 + '" r="' + r + '" class="ring-fg" stroke-dasharray="' + c.toFixed(2) + '" stroke-dashoffset="' + off.toFixed(2) + '" transform="rotate(-90 ' + size / 2 + ' ' + size / 2 + ')"/>' +
      '<text x="50%" y="50%" dominant-baseline="central" text-anchor="middle">' + Math.round(pct) + '%</text></svg>';
  }
  const bar = (pct) => '<div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + Math.round(pct) + '"><span style="width:' + Math.max(0, Math.min(100, pct)) + '%"></span></div>';

  // ---------- orbital diagram ----------
  function orbitalDiagram(cfg) {
    return '<div class="orbitals">' + cfg.map((s) => {
      const bx = C.electrons.boxes(s);
      return '<div class="orb-sub"><div class="orb-boxes">' + bx.map((b) => '<span class="orb-box" title="mℓ = ' + b.ml + '"><span class="' + (b.up ? 'e' : 'e off') + '">↑</span><span class="' + (b.down ? 'e' : 'e off') + '">↓</span></span>').join('') + '</div><div class="orb-label">' + s.name + '</div></div>';
    }).join('') + '</div>';
  }

  // ---------- Lewis structure SVG ----------
  const ATOM_COLORS = { H: '#f5f5f7', C: '#4b4f6b', N: '#a9c1ff', O: '#ffa3b1', F: '#bfeeb5', Cl: '#b5e8a8', Br: '#ebb08a', I: '#cfa9f2', S: '#ffe28f', P: '#ffc9a1', B: '#f3cfa6', Xe: '#a9e4f0' };
  const LAYOUT = { 2: [180, 0], 3: [150, 30, 270], 4: [180, 0, 90, 270], 5: [270, 90, 180, 330, 30], 6: [180, 0, 90, 270, 45, 225] };
  const rad = (d) => (d * Math.PI) / 180;
  function lpAngles(theta, k) {
    if (k === 1) return [theta];
    if (k === 2) return [theta + 70, theta - 70];
    if (k === 3) return [theta, theta + 90, theta - 90];
    return [];
  }
  function lewisSVG(mol) {
    const L = mol.lewis; if (!L) return '';
    const R = 15, BL = 64;
    let angles, ligAngles, lpCenter;
    if (L.lig.length === 1) { ligAngles = [0]; lpCenter = lpAngles(180, L.clp); }
    else { angles = LAYOUT[L.lig.length + L.clp]; ligAngles = angles.slice(0, L.lig.length); lpCenter = angles.slice(L.lig.length); }
    const parts = [];
    const dots = (cx, cy, ang) => {
      const dx = Math.cos(rad(ang)), dy = Math.sin(rad(ang));
      const px = -dy, py = dx; const d = R + 8;
      const x = cx + dx * d, y = cy + dy * d;
      return '<circle cx="' + (x + px * 4).toFixed(1) + '" cy="' + (y + py * 4).toFixed(1) + '" r="2.6" class="lp"/><circle cx="' + (x - px * 4).toFixed(1) + '" cy="' + (y - py * 4).toFixed(1) + '" r="2.6" class="lp"/>';
    };
    const atom = (x, y, sym) => {
      const fill = ATOM_COLORS[sym] || '#e6e1f5';
      const dark = sym === 'C';
      return '<g class="atom"><circle cx="' + x.toFixed(1) + '" cy="' + y.toFixed(1) + '" r="' + R + '" fill="' + fill + '" class="atom-c"/><text x="' + x.toFixed(1) + '" y="' + y.toFixed(1) + '" dominant-baseline="central" text-anchor="middle" fill="' + (dark ? '#fff' : '#1f2440') + '">' + sym + '</text></g>';
    };
    const pos = ligAngles.map((a) => ({ a, x: Math.cos(rad(a)) * BL, y: Math.sin(rad(a)) * BL }));
    // bonds
    L.lig.forEach((lg, i) => {
      const p = pos[i]; const order = lg[1];
      const ux = Math.cos(rad(p.a)), uy = Math.sin(rad(p.a)); const px = -uy, py = ux;
      const offs = order === 1 ? [0] : order === 2 ? [-4, 4] : [-6.5, 0, 6.5];
      offs.forEach((o) => {
        parts.push('<line x1="' + (ux * R + px * o).toFixed(1) + '" y1="' + (uy * R + py * o).toFixed(1) + '" x2="' + (p.x - ux * R + px * o).toFixed(1) + '" y2="' + (p.y - uy * R + py * o).toFixed(1) + '" class="bond"/>');
      });
    });
    lpCenter.forEach((a) => parts.push(dots(0, 0, a)));
    L.lig.forEach((lg, i) => { lpAngles(pos[i].a, lg[2]).forEach((a) => parts.push(dots(pos[i].x, pos[i].y, a))); });
    parts.push(atom(0, 0, L.c));
    L.lig.forEach((lg, i) => parts.push(atom(pos[i].x, pos[i].y, lg[0])));
    return '<svg class="lewis" viewBox="-105 -105 210 210" role="img" aria-label="Lewis structure of ' + esc(mol.name) + '">' + parts.join('') + '</svg>';
  }
  function lewisCounts(mol) {
    const L = mol.lewis;
    const p = C.formula.parse(mol.f);
    let valence = 0; const rows = [];
    p.order.forEach((s) => { const v = C.elements.bySym[s].valence; valence += v * p.counts[s]; rows.push({ sym: s, n: p.counts[s], v }); });
    const bondPairs = L.lig.reduce((a, l) => a + l[1], 0);
    const lonePairs = L.clp + L.lig.reduce((a, l) => a + l[2], 0);
    return { valence, rows, bondPairs, lonePairs, used: 2 * (bondPairs + lonePairs) };
  }

  // ---------- periodic table ----------
  const CAT_CLASS = { 'alkali metal': 'pt-alk', 'alkaline earth metal': 'pt-ae', 'transition metal': 'pt-tm', lanthanide: 'pt-lan', actinide: 'pt-act', 'post-transition metal': 'pt-ptm', metalloid: 'pt-mtd', nonmetal: 'pt-nm', halogen: 'pt-hal', 'noble gas': 'pt-ng', unknown: 'pt-unk' };
  function periodicTable(selected) {
    const cells = C.elements.list.map((e) => {
      let row = e.period, col = e.group;
      if (e.fblock) { row = e.period + 3; const start = e.period === 6 ? 57 : 89; col = 3 + (e.Z - start); }
      return '<button type="button" class="pt-el ' + CAT_CLASS[e.category] + (selected === e.Z ? ' sel' : '') + '" style="grid-row:' + row + ';grid-column:' + col + '" data-z="' + e.Z + '" aria-label="' + e.name + ', atomic number ' + e.Z + '"><span class="pt-z">' + e.Z + '</span><span class="pt-sym">' + e.sym + '</span></button>';
    });
    const gap = '<div class="pt-gap" style="grid-row:8;grid-column:1 / -1" aria-hidden="true"></div>';
    const lanLbl = '<div class="pt-flabel" style="grid-row:6;grid-column:3" aria-hidden="true">57–71</div><div class="pt-flabel" style="grid-row:7;grid-column:3" aria-hidden="true">89–103</div>';
    const legend = Object.keys(CAT_CLASS).filter((k) => k !== 'unknown').map((k) => '<span class="pt-leg"><i class="' + CAT_CLASS[k] + '"></i>' + k + '</span>').join('');
    return '<div class="pt-scroll" tabindex="0" aria-label="Periodic table (scrolls horizontally)"><div class="pt-grid">' + cells.join('') + gap + lanLbl + '</div></div><div class="pt-legend">' + legend + '</div>';
  }

  // ---------- topic card ----------
  function topicCard(t, compact) {
    const st = C.store.topicStats(t.id);
    return '<a class="topic-card tc-' + t.color + (compact ? ' compact' : '') + '" href="#/learn/' + t.id + '">' +
      '<div class="tc-art"><img src="' + t.image + '" alt="" loading="lazy"></div>' +
      '<div class="tc-body"><div class="tc-kicker pixel">Topic ' + t.num + '</div><h3 class="tc-title">' + t.title + '</h3>' +
      (compact ? '' : '<p class="tc-desc">' + t.short + '</p>') +
      '<div class="tc-foot">' + bar(st.pct) + '<span class="tiny">' + (st.complete ? 'Complete ✓' : st.pct ? st.pct + '%' : 'Not started') + '</span></div></div></a>';
  }

  function emptyState(img, title, text, action) {
    return '<div class="empty"><img src="' + img + '" alt="" loading="lazy"><h3>' + title + '</h3><p>' + text + '</p>' + (action || '') + '</div>';
  }

  C.ui = { srcBadge, getMode, setMode, modeToggle, solution, handleStepClick, field, frac, eq, table, progressRing, bar, orbitalDiagram, lewisSVG, lewisCounts, periodicTable, topicCard, emptyState };
})();
