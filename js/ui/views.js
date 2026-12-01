/* Catalyst — page views. Each view returns { title, html, mount(root) }. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util, UI = C.ui, ST = C.store;
  const esc = U.esc, icon = (n, c) => C.icon(n, c);
  const V = {};

  const pageHead = (kicker, title, sub, extra) => '<header class="page-head"><div>' + (kicker ? '<div class="kicker pixel">' + kicker + '</div>' : '') + '<h1>' + title + '</h1>' + (sub ? '<p class="lead">' + sub + '</p>' : '') + '</div>' + (extra || '') + '</header>';
  const sectionTitle = (t, link) => '<div class="sec-title"><h2 class="pixel-label">' + t + '</h2>' + (link || '') + '</div>';

  // =============================================================== Dashboard
  V.dashboard = function () {
    const ov = ST.overall();
    const st = ST.get();
    const h = new Date().getHours();
    const greet = h < 12 ? 'Good morning' : h < 18 ? 'Good afternoon' : 'Good evening';
    const last = st.last;
    const cont = last
      ? '<a class="card continue" href="' + esc(last.route) + '"><div class="continue-ico">' + icon(last.kind === 'solver' ? 'flask' : last.kind === 'practice' ? 'quiz' : 'book') + '</div><div class="grow"><div class="kicker pixel">Continue learning</div><div class="continue-title">' + esc(last.title) + '</div><div class="tiny muted">Last opened ' + timeAgo(last.at) + '</div></div>' + icon('right', 'muted') + '</a>'
      : '<a class="card continue" href="#/learn/sig-figs"><div class="continue-ico">' + icon('play') + '</div><div class="grow"><div class="kicker pixel">Start here</div><div class="continue-title">Topic 1 · Significant Figures</div><div class="tiny muted">The foundation for every calculation in chemistry.</div></div>' + icon('right', 'muted') + '</a>';
    const dq = C.practice.dailyQuestion();
    const dd = st.daily[U.todayKey()];
    const daily = '<a class="card daily" href="#/daily"><div class="daily-head"><span class="kicker pixel">Daily challenge</span>' + (dd ? '<span class="pill ' + (dd.correct ? 'pill-ok' : 'pill-warn') + '">' + (dd.correct ? 'Solved ✓' : 'Attempted') + '</span>' : '<span class="pill">New</span>') + '</div><p class="daily-q">' + dq.q.replace(/<[^>]+>/g, '').slice(0, 110) + (dq.q.length > 110 ? '…' : '') + '</p><span class="tiny muted">' + C.topics.byId[dq.topic].title + '</span></a>';
    const tools = [
      ['#/solve', 'flask', 'Chemistry Solver', 'blue'], ['#/tools/calculator', 'calc', 'Scientific Calculator', 'lavender'], ['#/tools/balancer', 'scale', 'Equation Balancer', 'mint'],
      ['#/tools/converter', 'ruler', 'Unit Converter', 'cyan'], ['#/library', 'library', 'Chemistry Library', 'peach'], ['#/practice', 'quiz', 'Practice & Quiz', 'pink']
    ].map((t) => '<a class="tool-tile tt-' + t[3] + '" href="' + t[0] + '"><span class="tool-ico">' + icon(t[1]) + '</span><span>' + t[2] + '</span></a>').join('');
    const progress = ov.hasActivity
      ? '<div class="card progress-card"><div class="pc-ring">' + UI.progressRing(ov.overallPct, 84, 'Overall progress ' + ov.overallPct + '%') + '<div class="tiny muted">overall</div></div><div class="stats">' +
        stat(ov.topicsCompleted + '/7', 'topics completed') + stat(ov.correct + '/' + ov.answered, 'practice correct') + stat(ov.quizAvg == null ? '—' : ov.quizAvg + '%', 'quiz average') + stat(ov.streak + (ov.streak === 1 ? ' day' : ' days'), 'learning streak', 'fire') +
        '</div><a class="btn btn-ghost btn-sm" href="#/progress">Details ' + icon('right') + '</a></div>'
      : '<div class="card">' + UI.emptyState('assets/illustrations/student-learning.png', 'Your progress starts here', 'Open a topic, try a solver, or answer a practice question — Catalyst tracks only what you actually do, on this device.', '<a class="btn btn-primary" href="#/learn/sig-figs">Start Topic 1</a>') + '</div>';
    const html =
      '<section class="hero">' +
        '<div class="hero-scene"><img src="assets/illustrations/laboratory.png" alt="" class="hero-art"></div>' +
        '<div class="hero-text"><div class="kicker pixel">' + greet + '</div><h1>Welcome to Catalyst</h1></div>' +
      '</section>' +
      '<div class="dash-grid"><div class="dash-main">' +
        cont +
        sectionTitle('Chemistry topics', '<a href="#/learn" class="link">All topics ' + icon('right') + '</a>') +
        '<div class="topic-scroller">' + C.topics.list.map((t) => UI.topicCard(t, true)).join('') + '</div>' +
        sectionTitle('Quick tools') + '<div class="tool-grid">' + tools + '</div>' +
      '</div><aside class="dash-side">' +
        sectionTitle('Learning progress') + progress +
        sectionTitle('Today') + daily +
      '</aside></div>';
    return { title: 'Catalyst', html };
  };
  function stat(v, l, ic) { return '<div class="stat"><div class="stat-v">' + (ic ? icon(ic, 'stat-ico') : '') + v + '</div><div class="stat-l">' + l + '</div></div>'; }
  function timeAgo(t) {
    const s = (Date.now() - t) / 1000;
    if (s < 60) return 'just now'; if (s < 3600) return Math.floor(s / 60) + ' min ago'; if (s < 86400) return Math.floor(s / 3600) + ' h ago';
    const d = Math.floor(s / 86400); return d === 1 ? 'yesterday' : d + ' days ago';
  }

  // =============================================================== Learn list
  V.learn = function () {
    const html = pageHead('Learn', 'Chemistry Topics', 'Seven core topics, each with concepts, formulas, worked examples, practice and an interactive tool.') +
      '<div class="topic-grid">' + C.topics.list.map((t) => UI.topicCard(t, false)).join('') + '</div>' +
      '<a class="card map-promo" href="#/map"><img src="assets/illustrations/molecule-illustration.png" alt=""><div><div class="kicker pixel">Concept map</div><h3>See how the topics connect</h3><p class="muted">Explore the ideas that link significant figures to stoichiometry and electrons to intermolecular forces.</p></div>' + icon('right', 'muted') + '</a>';
    return { title: 'Topics', html };
  };

  // =============================================================== Topic page
  V.topic = function (p) {
    const t = C.topics.byId[p.id];
    if (!t) return V.notFound();
    const secs = C.topics.SECTIONS;
    const sec = secs.find((s) => s.id === p.section) ? p.section : 'overview';
    const idx = secs.findIndex((s) => s.id === sec);
    ST.viewSection(t.id, sec);
    ST.setLast('#/learn/' + t.id + '/' + sec, t.title + ' · ' + secs[idx].label, 'topic');
    const stats = ST.topicStats(t.id);
    const viewed = ST.get().sections[t.id] || [];
    const tabs = '<nav class="tabs" aria-label="Topic sections"><div class="tabs-inner">' + secs.map((s) => '<a href="#/learn/' + t.id + '/' + s.id + '" class="tab' + (s.id === sec ? ' on' : '') + '"' + (s.id === sec ? ' aria-current="page"' : '') + '>' + (viewed.indexOf(s.id) !== -1 && s.id !== sec ? '<span class="dot-done" aria-label="viewed"></span>' : '') + s.label + '</a>').join('') + '</div></nav>';
    const head = '<header class="topic-head tc-' + t.color + '"><div class="th-art"><img src="' + t.image + '" alt=""></div><div class="th-text"><a href="#/learn" class="crumb">' + icon('left') + 'Topics</a><div class="kicker pixel">Topic ' + t.num + '</div><h1>' + t.title + '</h1><p>' + t.short + '</p></div><div class="th-ring">' + UI.progressRing(stats.pct, 64) + '<div class="tiny">' + stats.viewed + '/' + stats.total + ' sections</div></div></header>';
    const body = TOPIC_SECTIONS[sec](t);
    const prev = idx > 0 ? '<a class="btn btn-ghost" href="#/learn/' + t.id + '/' + secs[idx - 1].id + '">' + icon('left') + secs[idx - 1].label + '</a>' : '<span></span>';
    const next = idx < secs.length - 1 ? '<a class="btn btn-primary" href="#/learn/' + t.id + '/' + secs[idx + 1].id + '">' + secs[idx + 1].label + icon('right') + '</a>' : '<a class="btn btn-primary" href="#/practice/' + t.id + '">Practice this topic ' + icon('right') + '</a>';
    const html = head + tabs + '<section class="topic-body" aria-labelledby="sec-h"><h2 id="sec-h" class="sec-h">' + secs[idx].label + '</h2>' + body.html + '</section><div class="pager">' + prev + next + '</div>';
    return { title: t.title, html, mount: (root) => { body.mount && body.mount(root); const tab = U.$('.tab.on', root); if (tab && tab.scrollIntoView) tab.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  };

  const TOPIC_SECTIONS = {
    overview(t) {
      return { html: '<div class="card prose">' + UI.srcBadge(t.overview.src) + t.overview.html + '</div><div class="card"><h3>Learning objectives</h3><ul class="checklist">' + t.objectives.map((o) => '<li>' + icon('check') + '<span>' + o + '</span></li>').join('') + '</ul></div>' };
    },
    concepts(t) {
      return { html: '<div class="concepts">' + t.concepts.map((c, i) => '<details class="card concept"' + (i < 2 ? ' open' : '') + '><summary><span class="concept-num">' + (i + 1) + '</span><span class="grow">' + c.title + '</span>' + icon('down', 'chev') + '</summary><div class="prose">' + UI.srcBadge(c.src) + c.html + (c.srcNote ? '<p class="tiny muted">' + c.srcNote + '</p>' : '') + '</div></details>').join('') + '</div>' };
    },
    definitions(t) {
      return { html: '<div class="card"><dl class="defs">' + t.definitions.map((d) => '<div class="def"><dt>' + d.term + '</dt><dd>' + d.def + ' ' + UI.srcBadge(d.src) + '</dd></div>').join('') + '</dl></div>' };
    },
    formulas(t) { return { html: '<div class="formula-grid">' + t.formulas.map(formulaCard).join('') + '</div>' }; },
    examples(t) {
      return { html: t.examples.map((e) => '<article class="card example"><div class="ex-head"><h3>' + e.title + '</h3>' + UI.srcBadge(e.src) + '</div><p class="ex-problem">' + e.problem + '</p>' + UI.solution({ answer: e.answer, summary: '', steps: e.steps.map((s) => ({ title: s.t, body: s.b })) }, 'guided') + '</article>').join('') };
    },
    mistakes(t) {
      return { html: '<div class="mistakes">' + t.mistakes.map((m) => '<div class="card mistake"><div class="mk-row mk-bad">' + icon('x') + '<div><b>Mistake:</b> ' + m.mistake + '</div></div><div class="mk-row mk-why">' + icon('info') + '<div><b>Why it happens:</b> ' + m.why + '</div></div><div class="mk-row mk-good">' + icon('check') + '<div><b>How to avoid it:</b> ' + m.fix + '</div></div></div>').join('') + '</div>' };
    },
    tool(t) {
      const s = C.solvers.byId[t.tool.solver];
      const panel = solverPanel(s);
      return { html: '<p class="lead">' + t.tool.label + ' — try your own numbers. <a class="link" href="#/solve/' + s.id + '">Open full screen ' + icon('right') + '</a></p>' + panel.html, mount: panel.mount };
    },
    practice(t) {
      return { html: '<div class="practice-host" data-topic="' + t.id + '"></div><div class="row-actions"><a class="btn btn-ghost" href="#/practice/' + t.id + '">Open practice mode</a><a class="btn btn-ghost" href="#/quiz?topics=' + t.id + '">Take a quiz on this topic</a></div>', mount: (root) => C.practice.mountSession(U.$('.practice-host', root), { topic: t.id, inline: true }) };
    },
    connections(t) {
      return { html: '<div class="conn-list">' + t.connections.map((c) => { const o = C.topics.byId[c.to]; return '<a class="card conn tc-' + o.color + '" href="#/learn/' + o.id + '"><img src="' + o.image + '" alt=""><div><div class="kicker pixel">Topic ' + o.num + '</div><h3>' + o.title + '</h3><p>' + c.text + '</p></div>' + icon('right', 'muted') + '</a>'; }).join('') + '</div><a class="btn btn-ghost" href="#/map?focus=' + t.id + '">' + icon('map') + 'Open the concept map</a>' };
    },
    review(t) {
      return { html: '<div class="card review"><h3>Key points</h3><ol class="review-list">' + t.review.map((r) => '<li>' + r + '</li>').join('') + '</ol></div><div class="row-actions"><a class="btn btn-primary" href="#/practice/' + t.id + '">Check yourself with practice</a><a class="btn btn-ghost" href="#/library/formulas?topic=' + t.id + '">Formula sheet</a></div>' };
    }
  };

  function formulaCard(f) {
    return '<article class="card formula"><div class="f-head"><h3>' + f.name + '</h3>' + UI.srcBadge(f.src) + '</div><div class="f-expr">' + f.expr + '</div><p>' + f.meaning + '</p>' +
      (f.vars && f.vars.length ? '<table class="vars"><tbody>' + f.vars.map((v) => '<tr><th scope="row">' + v[0] + '</th><td>' + v[1] + '</td><td class="muted">' + v[2] + '</td></tr>').join('') + '</tbody></table>' : '') +
      '<dl class="f-meta"><dt>Units</dt><dd>' + f.units + '</dd><dt>When to use</dt><dd>' + f.when + '</dd><dt>Example</dt><dd>' + f.example + '</dd></dl></article>';
  }

  // =============================================================== Solvers
  V.solveHub = function () {
    const groups = C.solvers.CATS.map((cat) => '<section class="solver-group">' + sectionTitle(cat) + '<div class="solver-grid">' + C.solvers.list.filter((s) => s.cat === cat).map((s) => {
      const t = C.topics.byId[s.topic];
      return '<a class="card solver-card" href="' + (s.href || '#/solve/' + s.id) + '"><span class="sc-ico tc-' + t.color + '">' + icon(s.icon) + '</span><div><h3>' + s.title + '</h3><p>' + s.desc + '</p></div></a>';
    }).join('') + '</div></section>').join('');
    return { title: 'Chemistry Solver', html: pageHead('Solve', 'Chemistry Solver', 'Pick a problem type. Every solver offers a <b>Quick</b> answer or a <b>Guided</b> step-by-step solution.') + groups };
  };

  V.solver = function (p) {
    const s = C.solvers.byId[p.id];
    if (!s || s.href) return V.notFound();
    const t = C.topics.byId[s.topic];
    ST.setLast('#/solve/' + s.id, s.title + ' solver', 'solver');
    const panel = solverPanel(s, p.query);
    const html = '<a href="#/solve" class="crumb">' + icon('left') + 'All solvers</a>' + pageHead('<a href="#/learn/' + t.id + '" class="kicker-link">' + t.title + '</a>', s.title, s.desc) + panel.html;
    return { title: s.title, html, mount: panel.mount };
  };

  /** Build a solver UI (used on solver pages and inside topic pages). */
  function solverPanel(s, query) {
    const ex = (s.examples || []).map((e, i) => '<button type="button" class="chip-btn" data-ex="' + i + '">' + e.label + '</button>').join('');
    const html = '<div class="solver" data-solver="' + s.id + '">' +
      '<div class="solver-top">' + (ex ? '<div class="examples"><span class="tiny muted">Try:</span>' + ex + '</div>' : '<span></span>') + UI.modeToggle() + '</div>' +
      '<form class="card solver-form" novalidate>' + s.form() + '<div class="form-actions"><button type="submit" class="btn btn-primary" data-set-act="check">' + icon('bolt') + 'Solve</button>' + (s.extraButtons || '') + '<button type="reset" class="btn btn-ghost">Clear</button></div></form>' +
      '<div class="result" aria-live="polite"></div></div>';
    function mount(root) {
      const el = U.$('.solver[data-solver="' + s.id + '"]', root) || root;
      const form = U.$('form', el), out = U.$('.result', el);
      if (s.mount) s.mount(el);
      const run = () => {
        const fd = new FormData(form); const v = {}; fd.forEach((val, k) => (v[k] = String(val)));
        let res; try { res = s.compute(v, form); } catch (e) { console.error(e); res = { error: 'Something went wrong: ' + esc(e.message) }; }
        el._res = res;
        out.innerHTML = UI.solution(res);
        if (!res.error) ST.recordSolver();
        if (C.audio) C.audio.play(res.error ? 'error' : 'solved');
        if (out.scrollIntoView && window.innerWidth < 900) out.scrollIntoView({ behavior: 'smooth', block: 'start' });
      };
      form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
      form.addEventListener('reset', () => { setTimeout(() => { out.innerHTML = ''; el._res = null; if (s.mount) s.mount(el); }, 0); });
      U.$$('[data-set-act]', form).forEach((b) => b.addEventListener('click', () => { const h = U.$('#f-act', form); if (h) h.value = b.dataset.setAct; }));
      const fill = (v) => {
        if (s.beforeFill) s.beforeFill(el, v);
        Object.keys(v).forEach((k) => { const f = form.elements[k]; if (f) f.value = v[k]; });
        run();
      };
      U.$$('[data-ex]', el).forEach((b) => b.addEventListener('click', () => fill(s.examples[+b.dataset.ex].v)));
      if (query && Object.keys(query).length) fill(query);
    }
    return { html, mount };
  }
  V.solverPanel = solverPanel;

  // =============================================================== Tools hub
  V.tools = function () {
    const items = [
      ['#/tools/calculator', 'calc', 'Scientific Calculator', 'Trig, logs, powers, constants like N<sub>A</sub>, history and sig-fig rounding.', 'lavender'],
      ['#/tools/balancer', 'scale', 'Equation Balancer', 'Balance any equation, including ions and hydrates, with atom counts.', 'mint'],
      ['#/tools/converter', 'ruler', 'Unit Converter', 'Mass, length, volume, time, pressure, energy, amount and temperature.', 'cyan'],
      ['#/solve', 'flask', 'Chemistry Solver', '16 guided solvers across all seven topics.', 'blue'],
      ['#/library', 'library', 'Chemistry Library', 'Formulas, reviewer notes, glossary, ions, constants.', 'peach'],
      ['#/library/table', 'grid', 'Periodic Table', 'Interactive table with masses, electronegativity and configurations.', 'butter'],
      ['#/map', 'map', 'Concept Map', 'How the seven topics connect.', 'pink'],
      ['#/progress', 'chart', 'Progress', 'Your sections, practice and quiz results.', 'lavender']
    ];
    return { title: 'Tools', html: pageHead('Tools', 'Tools & Reference', 'Everything works offline once Catalyst has loaded.') + '<div class="solver-grid">' + items.map((i) => '<a class="card solver-card" href="' + i[0] + '"><span class="sc-ico tc-' + i[4] + '">' + icon(i[1]) + '</span><div><h3>' + i[2] + '</h3><p>' + i[3] + '</p></div></a>').join('') + '</div>' };
  };

  // =============================================================== Calculator
  V.calculator = function () {
    ST.setLast('#/tools/calculator', 'Scientific Calculator', 'solver');
    const K = [
      ['sin', 'sin(', 'fn'], ['cos', 'cos(', 'fn'], ['tan', 'tan(', 'fn'], ['log', 'log(', 'fn'], ['ln', 'ln(', 'fn'],
      ['sin⁻¹', 'asin(', 'fn'], ['cos⁻¹', 'acos(', 'fn'], ['tan⁻¹', 'atan(', 'fn'], ['10ˣ', '10^(', 'fn'], ['eˣ', 'e^(', 'fn'],
      ['x²', '²', 'fn'], ['xʸ', '^', 'fn'], ['√', '√(', 'fn'], ['(', '(', 'op'], [')', ')', 'op'],
      ['π', 'π', 'fn'], ['e', 'e', 'fn'], ['N<sub>A</sub>', 'NA', 'fn'], ['n!', '!', 'fn'], ['1/x', '1/(', 'fn'],
      ['7', '7'], ['8', '8'], ['9', '9'], ['DEL', 'del', 'act'], ['AC', 'clear', 'act'],
      ['4', '4'], ['5', '5'], ['6', '6'], ['×', '×', 'op'], ['÷', '÷', 'op'],
      ['1', '1'], ['2', '2'], ['3', '3'], ['+', '+', 'op'], ['−', '−', 'op'],
      ['0', '0'], ['.', '.'], ['EXP', 'E', 'fn'], ['Ans', 'Ans', 'fn'], ['=', 'eq', 'eq']
    ];
    const keys = K.map((k) => '<button type="button" class="key key-' + (k[2] || 'num') + '" data-key="' + esc(k[1]) + '" aria-label="' + esc(k[0].replace(/<[^>]+>/g, '')) + '">' + k[0] + '</button>').join('');
    const html = pageHead('Tools', 'Scientific Calculator', 'Type or tap. Supports implicit multiplication (2π), EXP for ×10ⁿ, and constants.') +
      '<div class="calc-layout"><div class="card calc">' +
        '<div class="calc-display"><label class="sr-only" for="calc-in">Expression</label><input id="calc-in" class="calc-in" inputmode="none" autocomplete="off" spellcheck="false" placeholder="0"><div class="calc-out" aria-live="polite"><span class="calc-preview"></span></div></div>' +
        '<div class="calc-bar"><div class="seg seg-sm" role="radiogroup" aria-label="Angle unit"><button type="button" class="seg-btn on" data-angle="deg" role="radio" aria-checked="true">DEG</button><button type="button" class="seg-btn" data-angle="rad" role="radio" aria-checked="false">RAD</button></div>' +
        '<label class="tiny">Round to <select id="calc-sf" class="input input-sm"><option value="">full</option>' + [1, 2, 3, 4, 5, 6].map((n) => '<option>' + n + '</option>').join('') + '</select> s.f.</label></div>' +
        '<div class="keypad">' + keys + '</div>' +
      '</div><div class="card calc-side"><div class="sec-title"><h2 class="pixel-label">History</h2><button type="button" class="btn btn-ghost btn-sm" data-calc="clear-hist">' + icon('trash') + 'Clear</button></div><ul class="calc-hist"></ul>' +
        '<h3 class="mt">Constants</h3><dl class="kv small"><dt>NA</dt><dd>6.02214076 × 10²³</dd><dt>R</dt><dd>8.314462618</dd><dt>h</dt><dd>6.62607015 × 10⁻³⁴</dd><dt>c</dt><dd>299792458</dd><dt>k</dt><dd>1.380649 × 10⁻²³</dd><dt>F</dt><dd>96485.33212</dd></dl><p class="tiny muted">Type the symbol (e.g. NA, R) to use a constant.</p></div></div>';
    function mount(root) {
      const inp = U.$('#calc-in', root), prev = U.$('.calc-preview', root), hist = U.$('.calc-hist', root), sfSel = U.$('#calc-sf', root);
      let angle = 'deg', ans = 0, justEvaluated = false;
      const fmtRes = (v) => { const sf = parseInt(sfSel.value, 10); return sf ? C.sigfigs.roundSig(v, sf).html : C.calc.format(v).html; };
      const preview = () => {
        if (!inp.value.trim()) { prev.innerHTML = ''; prev.className = 'calc-preview'; return; }
        try { const v = C.calc.evaluate(inp.value, { angle, ans }); prev.innerHTML = '= ' + fmtRes(v); prev.className = 'calc-preview'; }
        catch (e) { prev.textContent = ''; prev.className = 'calc-preview'; }
      };
      const renderHist = () => { hist.innerHTML = ST.get().calcHistory.map((h, i) => '<li><button type="button" data-hist="' + i + '"><span class="muted">' + esc(h.expr) + '</span><b>' + h.result + '</b></button></li>').join('') || '<li class="muted tiny">No calculations yet.</li>'; };
      const insert = (txt) => {
        if (justEvaluated && /^[\d.(πeN√]|^[a-z]/.test(txt)) inp.value = '';
        justEvaluated = false;
        const s = inp.selectionStart != null ? inp.selectionStart : inp.value.length, e = inp.selectionEnd != null ? inp.selectionEnd : inp.value.length;
        inp.value = inp.value.slice(0, s) + txt + inp.value.slice(e);
        const pos = s + txt.length; try { inp.setSelectionRange(pos, pos); } catch (er) {}
        preview();
      };
      const evaluate = () => {
        if (!inp.value.trim()) return;
        try {
          const v = C.calc.evaluate(inp.value, { angle, ans });
          ans = v; const out = fmtRes(v);
          ST.addCalc(inp.value, out); renderHist();
          prev.innerHTML = '= ' + out; prev.className = 'calc-preview done';
          inp.value = C.calc.format(v).text; justEvaluated = true;
          if (C.audio) C.audio.play('click');
        } catch (e) { prev.textContent = e.message; prev.className = 'calc-preview err'; if (C.audio) C.audio.play('error'); }
      };
      U.$('.keypad', root).addEventListener('click', (e) => {
        const b = e.target.closest('[data-key]'); if (!b) return;
        const k = b.dataset.key;
        if (k === 'eq') evaluate();
        else if (k === 'clear') { inp.value = ''; preview(); justEvaluated = false; }
        else if (k === 'del') { const s = inp.selectionStart || inp.value.length; if (s > 0) { inp.value = inp.value.slice(0, s - 1) + inp.value.slice(s); try { inp.setSelectionRange(s - 1, s - 1); } catch (er) {} } preview(); justEvaluated = false; }
        else insert(k);
      });
      inp.addEventListener('input', () => { justEvaluated = false; preview(); });
      inp.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === '=') { e.preventDefault(); evaluate(); } if (e.key === 'Escape') { inp.value = ''; preview(); } });
      U.$$('[data-angle]', root).forEach((b) => b.addEventListener('click', () => { angle = b.dataset.angle; U.$$('[data-angle]', root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-checked', x === b); }); preview(); }));
      sfSel.addEventListener('change', preview);
      hist.addEventListener('click', (e) => { const b = e.target.closest('[data-hist]'); if (!b) return; inp.value = ST.get().calcHistory[+b.dataset.hist].expr; preview(); inp.focus(); });
      U.$('[data-calc="clear-hist"]', root).addEventListener('click', () => { ST.clearCalc(); renderHist(); });
      renderHist();
      if (window.matchMedia('(pointer: fine)').matches) inp.focus();
    }
    return { title: 'Scientific Calculator', html, mount };
  };

  // =============================================================== Balancer
  V.balancer = function (p) {
    ST.setLast('#/tools/balancer', 'Equation Balancer', 'solver');
    const examples = ['H2 + O2 -> H2O', 'Fe + O2 -> Fe2O3', 'C3H8 + O2 -> CO2 + H2O', 'Al + H2SO4 -> Al2(SO4)3 + H2', 'KMnO4 + HCl -> KCl + MnCl2 + H2O + Cl2', 'Cu + Ag^+ -> Cu^2+ + Ag', 'CuSO4·5H2O -> CuSO4 + H2O'];
    const html = pageHead('Tools', 'Chemical Equation Balancer', 'Enter an unbalanced equation. Use -> or = for the arrow, ^2+ for charges, and (s), (l), (g), (aq) for states.') +
      '<div class="solver"><div class="solver-top"><div class="examples"><span class="tiny muted">Try:</span>' + examples.map((e, i) => '<button type="button" class="chip-btn" data-bex="' + i + '">' + U.fHTML(e.replace('->', '→')) + '</button>').join('') + '</div>' + UI.modeToggle() + '</div>' +
      '<form class="card solver-form" novalidate>' + UI.field('bal-in', 'Equation', '<input id="bal-in" name="eq" class="input input-lg" autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="e.g. Fe + O2 -> Fe2O3" value="' + esc((p.query && p.query.eq) || '') + '">', 'Formulas are kept exactly as typed — only coefficients are added.') +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">' + icon('scale') + 'Balance</button><button class="btn btn-ghost" type="reset">Clear</button></div></form><div class="result" aria-live="polite"></div></div>';
    function compute(eqs) {
      const r = C.formula.balance(eqs);
      if (!r.ok) return { error: esc(r.error) };
      const sp = r.species, letters = 'abcdefghijklmnopqrstuvwxyz';
      const lt = (i) => letters[i] || ('x' + i);
      const eqnFor = (row) => {
        const side = (si) => sp.map((s, i) => ({ s, i })).filter((x) => x.s.side === si).map((x) => { const c = row.label === 'charge' ? x.s.parsed.charge : (x.s.parsed.counts[row.label] || 0); return c ? (c === 1 ? '' : c === -1 ? '−' : c) + lt(x.i) : null; }).filter(Boolean).join(' + ') || '0';
        return '<b>' + (row.label === 'charge' ? 'Charge' : row.label) + ':</b> ' + side(0) + ' = ' + side(1);
      };
      const beforeTbl = UI.table(['Element', 'Reactants', 'Products', ''], r.table.map((t) => [t.label === 'charge' ? 'charge' : t.label, t.before[0], t.before[1], t.before[0] === t.before[1] ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>']));
      const afterTbl = UI.table(['Element', 'Reactants', 'Products', ''], r.table.map((t) => [t.label === 'charge' ? 'charge' : t.label, t.after[0], t.after[1], t.after[0] === t.after[1] ? '<span class="ok">✓</span>' : '<span class="bad">✗</span>']));
      const balanced = C.formula.equationHTML(sp, true);
      const steps = [
        { title: 'Identify the substances', body: '<p>Reactants: ' + sp.filter((s) => s.side === 0).map((s) => U.fHTML(s.text)).join(', ') + '<br>Products: ' + sp.filter((s) => s.side === 1).map((s) => U.fHTML(s.text)).join(', ') + '</p><p>Subscripts are never changed — only coefficients are added in front.</p>' },
        { title: 'Count atoms (unbalanced)', body: beforeTbl },
        { title: 'Assign unknown coefficients', body: '<div class="eq">' + sp.filter((s) => s.side === 0).map((s) => '<i>' + lt(sp.indexOf(s)) + '</i> ' + U.fHTML(s.text)).join(' + ') + ' → ' + sp.filter((s) => s.side === 1).map((s) => '<i>' + lt(sp.indexOf(s)) + '</i> ' + U.fHTML(s.text)).join(' + ') + '</div>' },
        { title: 'Write one equation per element', body: '<p>Atoms of each element must be equal on both sides (conservation of mass)' + (r.elements.indexOf('charge') !== -1 ? ', and total charge must match' : '') + ':</p><ul class="mono">' + r.table.map((t) => '<li>' + eqnFor(t) + '</li>').join('') + '</ul>' },
        { title: 'Solve for the smallest whole numbers', body: '<p>Solving the system and scaling to the smallest positive whole numbers gives:</p><p class="mono">' + sp.map((s, i) => lt(i) + ' = ' + s.coef).join(', ') + '</p>' + (r.multiple ? '<p class="tiny">This equation has more than one independent way to balance it; Catalyst shows the simplest all-positive solution.</p>' : '') },
        { title: 'Verify the atom counts', body: afterTbl },
        { title: 'Balanced equation', body: '<div class="eq big">' + balanced + '</div>' }
      ];
      const warnings = [];
      if (r.userGave) warnings.push(r.userCorrect ? 'Your coefficients were already correct.' : 'Coefficients you typed were ignored and recalculated.');
      if (r.alreadyBalanced && !r.userGave) warnings.push('This equation was already balanced as written.');
      return { answer: balanced, summary: 'Coefficients ' + sp.map((s) => s.coef).join(' : ') + ' make every element (' + r.elements.filter((e) => e !== 'charge').join(', ') + ') equal on both sides.', visual: afterTbl, steps, warnings };
    }
    function mount(root) {
      const form = U.$('form', root), inp = U.$('#bal-in', root), out = U.$('.result', root), sol = U.$('.solver', root);
      const run = () => { const res = compute(inp.value); sol._res = res; out.innerHTML = UI.solution(res); if (!res.error) ST.recordSolver(); if (C.audio) C.audio.play(res.error ? 'error' : 'solved'); };
      form.addEventListener('submit', (e) => { e.preventDefault(); run(); });
      form.addEventListener('reset', () => setTimeout(() => { out.innerHTML = ''; sol._res = null; }, 0));
      U.$$('[data-bex]', root).forEach((b) => b.addEventListener('click', () => { inp.value = examples[+b.dataset.bex]; run(); }));
      if (inp.value) run();
    }
    return { title: 'Equation Balancer', html, mount };
  };

  // =============================================================== Converter
  V.converter = function () {
    ST.setLast('#/tools/converter', 'Unit Converter', 'solver');
    const cats = C.units.CATS;
    const html = pageHead('Tools', 'Unit Converter', 'Instant conversions. Tap "Show steps" to see the full dimensional-analysis chain.') +
      '<div class="card conv"><div class="conv-tabs" role="tablist">' + Object.keys(cats).map((k, i) => '<button type="button" role="tab" class="chip-btn' + (i === 0 ? ' on' : '') + '" data-cat="' + k + '" aria-selected="' + (i === 0) + '">' + cats[k].name + '</button>').join('') + '</div>' +
      '<div class="conv-row"><div class="field"><label for="cv-val">Value</label><input id="cv-val" class="input input-lg" inputmode="decimal" value="1" autocomplete="off"></div>' +
      '<div class="field"><label for="cv-from">From</label><select id="cv-from" class="input"></select></div>' +
      '<button type="button" class="icon-btn swap" aria-label="Swap units" data-swap>' + icon('refresh') + '</button>' +
      '<div class="field"><label for="cv-to">To</label><select id="cv-to" class="input"></select></div></div>' +
      '<div class="conv-result" aria-live="polite"></div><a class="btn btn-ghost" data-steps href="#/solve/dimensional">' + icon('steps') + 'Show steps</a></div>' +
      '<div class="card"><h3>All units</h3><div class="conv-all"></div></div>';
    function mount(root) {
      let cat = 'mass';
      const val = U.$('#cv-val', root), from = U.$('#cv-from', root), to = U.$('#cv-to', root), out = U.$('.conv-result', root), all = U.$('.conv-all', root), stepsBtn = U.$('[data-steps]', root);
      const fillSel = () => {
        const u = Object.keys(cats[cat].units);
        const opts = u.map((k) => '<option value="' + esc(k) + '">' + esc(k) + ' — ' + cats[cat].units[k].name + '</option>').join('');
        from.innerHTML = opts; to.innerHTML = opts; from.selectedIndex = 0; to.selectedIndex = Math.min(1, u.length - 1);
      };
      const upd = () => {
        const r = C.units.convert(val.value, from.value, to.value);
        if (!r.ok) { out.innerHTML = '<span class="bad">' + esc(r.error) + '</span>'; all.innerHTML = ''; return; }
        out.innerHTML = '<span class="muted">' + esc(val.value) + ' ' + esc(from.value) + ' =</span> <b>' + (r.rounded ? r.rounded.html : U.fmt(r.value)) + ' ' + esc(to.value) + '</b><div class="tiny muted">Unrounded: ' + U.fmt(r.value, 10) + '</div>';
        const q = 'val=' + encodeURIComponent(val.value) + '&cat=' + cat + '&from=' + encodeURIComponent(from.value) + '&to=' + encodeURIComponent(to.value);
        stepsBtn.href = '#/solve/dimensional?' + q;
        all.innerHTML = UI.table(['Unit', 'Value'], Object.keys(cats[cat].units).map((k) => { const x = C.units.convert(val.value, from.value, k); return [esc(k) + ' <span class="muted tiny">' + cats[cat].units[k].name + '</span>', x.ok ? U.fmt(x.value, 8) : '—']; }));
      };
      U.$$('[data-cat]', root).forEach((b) => b.addEventListener('click', () => {
        cat = b.dataset.cat; U.$$('[data-cat]', root).forEach((x) => { x.classList.toggle('on', x === b); x.setAttribute('aria-selected', x === b); });
        if (cat === 'temperature') val.value = '25.0';
        fillSel(); upd();
      }));
      U.$('[data-swap]', root).addEventListener('click', () => { const a = from.value; from.value = to.value; to.value = a; upd(); });
      [val, from, to].forEach((e) => e.addEventListener('input', upd));
      [from, to].forEach((e) => e.addEventListener('change', upd));
      fillSel(); upd();
    }
    return { title: 'Unit Converter', html, mount };
  };

  // =============================================================== Library
  const LIB_TABS = [['formulas', 'Formulas'], ['reviewer', 'Reviewer notes'], ['glossary', 'Glossary'], ['table', 'Periodic table'], ['ions', 'Ions'], ['constants', 'Constants & units'], ['shapes', 'Molecular shapes']];
  V.library = function (p) {
    const tab = LIB_TABS.find((t) => t[0] === p.tab) ? p.tab : 'formulas';
    ST.setLast('#/library/' + tab, 'Library · ' + LIB_TABS.find((t) => t[0] === tab)[1], 'topic');
    const html = pageHead('Reference', 'Chemistry Library', 'Offline reference built from the Catalyst Reviewer and Formula Sheet, plus supplements. Source badges show where each item comes from.') +
      '<div class="lib-search"><label class="sr-only" for="lib-q">Search the library</label>' + icon('search') + '<input id="lib-q" class="input" type="search" placeholder="Search formulas, terms, notes…" autocomplete="off"></div>' +
      '<nav class="tabs" aria-label="Library sections"><div class="tabs-inner">' + LIB_TABS.map((t) => '<a class="tab' + (t[0] === tab ? ' on' : '') + '" href="#/library/' + t[0] + '"' + (t[0] === tab ? ' aria-current="page"' : '') + '>' + t[1] + '</a>').join('') + '</div></nav>' +
      '<div class="lib-results" hidden></div><div class="lib-body">' + LIB[tab](p.query || {}) + '</div>';
    return { title: 'Library', html, mount: (root) => { libSearch(root); if (tab === 'table') ptMount(root); const on = U.$('.tab.on', root); if (on && on.scrollIntoView && p.tab) on.scrollIntoView({ block: 'nearest', inline: 'center' }); } };
  };
  const topicFilter = (q) => (q.topic ? C.topics.list.filter((t) => t.id === q.topic) : C.topics.list);
  const LIB = {
    formulas(q) {
      return topicFilter(q).map((t) => '<section class="lib-sec">' + sectionTitle('Topic ' + t.num + ' · ' + t.title, '<a class="link" href="#/learn/' + t.id + '/formulas">Open topic ' + icon('right') + '</a>') + '<div class="formula-grid">' + t.formulas.map(formulaCard).join('') + '</div></section>').join('') + (q.topic ? '<a class="btn btn-ghost" href="#/library/formulas">Show all topics</a>' : '');
    },
    reviewer() {
      return '<div class="alert alert-info">' + icon('info') + '<div>This section reproduces the study content of the Catalyst Reviewer and Formula Sheet (the two PDFs bundled with the project), organized by topic. Answers to the reviewer\'s practice questions are in the Practice section of each topic.</div></div>' +
        C.topics.list.map((t) => {
          const items = [t.overview].filter((o) => o.src !== 'S').map((o) => '<div class="prose">' + UI.srcBadge(o.src) + o.html + '</div>')
            .concat(t.concepts.filter((c) => c.src !== 'S').map((c) => '<details class="concept-mini"><summary>' + c.title + ' ' + UI.srcBadge(c.src) + '</summary><div class="prose">' + c.html + '</div></details>'));
          const ex = t.examples.filter((e) => e.src === 'R').map((e) => '<details class="concept-mini"><summary>Worked example: ' + e.title + ' ' + UI.srcBadge('R') + '</summary><div class="prose"><p>' + e.problem + '</p><ol>' + e.steps.map((s) => '<li><b>' + s.t + ':</b> ' + s.b + '</li>').join('') + '</ol><p><b>Answer:</b> ' + e.answer + '</p></div></details>');
          const pq = (C.questions.byTopic[t.id] || []).filter((q) => q.src === 'R');
          const pr = pq.length ? '<details class="concept-mini"><summary>Reviewer practice questions &amp; answer key ' + UI.srcBadge('R') + '</summary><ol class="prose">' + pq.map((q) => '<li>' + q.q + '<div class="tiny"><b>Answer:</b> ' + answerText(q) + '</div></li>').join('') + '</ol></details>' : '';
          return '<section class="card lib-sec"><div class="lib-topic-head tc-' + t.color + '"><img src="' + t.image + '" alt=""><h2>' + t.num + '. ' + t.title + '</h2></div>' + items.join('') + ex.join('') + pr + '</section>';
        }).join('') + '<div class="card"><h3>Study note</h3><p>' + C.library.studyNote + '</p>' + UI.srcBadge('R') + '</div>';
    },
    glossary() {
      const all = []; C.topics.list.forEach((t) => t.definitions.forEach((d) => all.push(Object.assign({ topic: t }, d))));
      all.sort((a, b) => a.term.localeCompare(b.term));
      return '<div class="card"><dl class="defs">' + all.map((d) => '<div class="def"><dt>' + d.term + '</dt><dd>' + d.def + ' ' + UI.srcBadge(d.src) + ' <a class="tag" href="#/learn/' + d.topic.id + '/definitions">' + d.topic.title + '</a></dd></div>').join('') + '</dl></div>';
    },
    table() { return '<div class="card">' + UI.periodicTable() + '</div><div class="card pt-detail" aria-live="polite"><p class="muted">Select an element to see its details.</p></div>'; },
    ions() {
      const cat = UI.table(['Ion', 'Name', 'Charge'], C.naming.CATIONS.filter((c) => c.f !== 'H').map((c) => [U.fHTML(C.naming.ionLabel(c)), C.naming.cationName(c), '+' + c.q]));
      const an = UI.table(['Ion', 'Name', 'Charge'], C.naming.ANIONS.filter((a) => !a.alt).map((a) => [U.fHTML(C.naming.ionLabel(a)), C.naming.anionShort(a) + (a.poly ? ' <span class="tag">polyatomic</span>' : ''), '−' + Math.abs(a.q)]));
      return '<div class="alert alert-info">' + icon('info') + '<div>Catalyst supplement. Metals with a Roman numeral can form more than one ion. <a class="link" href="#/solve/naming">Practice naming →</a></div></div><div class="two-col"><div class="card"><h3>Cations</h3>' + cat + '</div><div class="card"><h3>Anions</h3>' + an + '</div></div>';
    },
    constants() {
      return '<div class="card"><h3>Constants</h3>' + UI.table(['Constant', 'Symbol', 'Value', 'Note', 'Source'], C.library.constants.map((c) => [c.name, c.sym, c.value, c.note, UI.srcBadge(c.src)])) + '</div>' +
        '<div class="card"><h3>Useful conversions</h3>' + UI.table(['Quantity', 'Relationship', 'Source'], C.library.conversions.map((c) => [c.q, c.v, UI.srcBadge(c.src)])) + '</div>' +
        '<div class="card"><h3>Metric prefixes</h3>' + UI.table(['Prefix', 'Symbol', 'Factor'], C.units.PREFIXES.map((p) => [p[0], p[1], p[2] === 0 ? '1' : '10' + U.supNum(p[2])])) + UI.srcBadge('S') + '</div>';
    },
    shapes() {
      return '<div class="card"><h3>VSEPR shapes</h3><p>Count electron domains (bonds count once, whether single, double or triple; each lone pair counts once) around the central atom.</p>' + UI.table(['Bonded atoms', 'Lone pairs', 'Shape', 'Angle', 'Examples'], C.library.vsepr) + UI.srcBadge('S') + '</div>' +
        '<div class="card"><h3>Explore structures</h3><div class="lewis-gallery">' + C.molecules.list.filter((m) => m.lewis).map((m) => '<a class="lewis-tile" href="#/solve/lewis?m=' + encodeURIComponent(m.f) + '">' + UI.lewisSVG(m) + '<span>' + U.fHTML(m.f) + ' · ' + m.shape + '</span></a>').join('') + '</div></div>';
    }
  };
  function answerText(q) {
    if (q.type === 'mcq') return q.choices[q.answer];
    if (q.type === 'text') return q.answer[0];
    return U.fmt(q.answer, 4) + (q.unit ? ' ' + q.unit : '');
  }
  function ptMount(root) {
    const det = U.$('.pt-detail', root);
    U.$('.pt-grid', root).addEventListener('click', (e) => {
      const b = e.target.closest('[data-z]'); if (!b) return;
      U.$$('.pt-el.sel', root).forEach((x) => x.classList.remove('sel')); b.classList.add('sel');
      const el = C.elements.list[+b.dataset.z - 1];
      const a = C.electrons.analyze(el.Z, 0);
      det.innerHTML = '<div class="pt-big ' + b.className.split(' ').find((c) => c.startsWith('pt-') && c !== 'pt-el') + '"><span>' + el.Z + '</span><b>' + el.sym + '</b></div><div class="grow"><h3>' + el.name + '</h3><dl class="kv"><dt>Atomic mass</dt><dd>' + C.elements.massLabel(el) + ' g/mol</dd><dt>Electronegativity</dt><dd>' + (el.en == null ? '—' : el.en) + '</dd><dt>Category</dt><dd>' + el.category + '</dd><dt>Period / group</dt><dd>' + el.period + ' / ' + (el.fblock ? 'f-block' : el.group) + '</dd><dt>Configuration</dt><dd>' + (a.noble ? a.noble.html : a.html) + (a.exception ? ' <span class="tag">exception</span>' : '') + '</dd>' + (el.valence ? '<dt>Valence e⁻</dt><dd>' + el.valence + '</dd>' : '') + '</dl><a class="btn btn-ghost btn-sm" href="#/solve/econfig?sp=' + el.sym + '">Electron configuration steps ' + icon('right') + '</a></div>';
    });
  }
  function libSearch(root) {
    const q = U.$('#lib-q', root), res = U.$('.lib-results', root), body = U.$('.lib-body', root);
    const index = [];
    C.topics.list.forEach((t) => {
      t.formulas.forEach((f) => index.push({ kind: 'Formula', title: f.name, text: f.expr + ' ' + f.meaning, html: f.expr, href: '#/learn/' + t.id + '/formulas', t }));
      t.definitions.forEach((d) => index.push({ kind: 'Term', title: d.term, text: d.def, html: d.def, href: '#/learn/' + t.id + '/definitions', t }));
      t.concepts.forEach((c) => index.push({ kind: 'Concept', title: c.title, text: c.html.replace(/<[^>]+>/g, ' '), html: c.html.replace(/<[^>]+>/g, ' ').slice(0, 160) + '…', href: '#/learn/' + t.id + '/concepts', t }));
      t.mistakes.forEach((m) => index.push({ kind: 'Mistake', title: m.mistake, text: m.why + ' ' + m.fix, html: m.fix, href: '#/learn/' + t.id + '/mistakes', t }));
    });
    C.elements.list.forEach((e) => index.push({ kind: 'Element', title: e.name + ' (' + e.sym + ')', text: e.sym + ' ' + e.name + ' ' + e.Z, html: 'Z = ' + e.Z + ', ' + C.elements.massLabel(e) + ' g/mol', href: '#/solve/econfig?sp=' + e.sym }));
    q.addEventListener('input', () => {
      const s = q.value.trim().toLowerCase();
      if (s.length < 2) { res.hidden = true; body.hidden = false; return; }
      const hits = index.filter((x) => (x.title + ' ' + x.text).toLowerCase().indexOf(s) !== -1).slice(0, 40);
      res.hidden = false; body.hidden = true;
      res.innerHTML = '<p class="tiny muted">' + hits.length + (hits.length === 40 ? '+' : '') + ' result' + (hits.length === 1 ? '' : 's') + ' for "' + esc(q.value) + '"</p>' + (hits.map((h) => '<a class="card search-hit" href="' + h.href + '"><span class="tag">' + h.kind + '</span><div><b>' + h.title + '</b><div class="tiny">' + h.html + '</div>' + (h.t ? '<div class="tiny muted">' + h.t.title + '</div>' : '') + '</div></a>').join('') || '<div class="card muted">No matches. Try another word.</div>');
    });
  }

  // =============================================================== Concept map
  V.map = function (p) {
    const N = C.connections.nodes, L = C.connections.links;
    const byId = {}; N.forEach((n) => (byId[n.id] = n));
    const edges = L.map((l, i) => {
      const a = byId[l[0]], b = byId[l[1]];
      const mx = (a.x + b.x) / 2, my = (a.y + b.y) / 2;
      return '<g class="edge" data-a="' + l[0] + '" data-b="' + l[1] + '"><line x1="' + a.x + '" y1="' + a.y + '" x2="' + b.x + '" y2="' + b.y + '"/><text x="' + mx + '" y="' + (my - 6) + '" text-anchor="middle">' + esc(l[2]) + '</text></g>';
    }).join('');
    const nodes = N.map((n) => {
      const w = n.topic ? Math.max(150, n.label.length * 9.5) : Math.max(110, n.label.length * 8.2), h = n.topic ? 46 : 34;
      return '<g class="node ' + (n.topic ? 'node-topic tc-' + n.color : 'node-concept') + '" data-id="' + n.id + '" tabindex="0" role="button" aria-label="' + esc(n.label) + '"><rect x="' + (n.x - w / 2) + '" y="' + (n.y - h / 2) + '" width="' + w + '" height="' + h + '" rx="' + (n.topic ? 14 : 17) + '"/><text x="' + n.x + '" y="' + n.y + '" dominant-baseline="central" text-anchor="middle">' + esc(n.label) + '</text></g>';
    }).join('');
    const list = L.map((l) => '<li><b>' + esc(byId[l[0]].label) + '</b> → <span class="muted">' + esc(l[2]) + '</span> → <b>' + esc(byId[l[1]].label) + '</b></li>').join('');
    const html = pageHead('Explore', 'Concept Connections', 'Tap a node to see what it connects to. Topics are colored; key ideas are white.') +
      '<div class="map-layout"><div class="card map-card"><div class="map-scroll"><svg class="cmap" viewBox="0 0 1000 640" role="group" aria-label="Concept map">' + edges + nodes + '</svg></div></div>' +
      '<aside class="card map-panel" aria-live="polite"><p class="muted">Select a node.</p></aside></div>' +
      '<details class="card"><summary><b>All connections (text list)</b></summary><ul class="conn-text">' + list + '</ul></details>';
    function mount(root) {
      const panel = U.$('.map-panel', root);
      const select = (id) => {
        const n = byId[id]; if (!n) return;
        U.$$('.node', root).forEach((g) => g.classList.toggle('sel', g.dataset.id === id));
        const rel = [];
        U.$$('.edge', root).forEach((g) => { const on = g.dataset.a === id || g.dataset.b === id; g.classList.toggle('hl', on); if (on) rel.push(g.dataset.a === id ? g.dataset.b : g.dataset.a); });
        U.$$('.node', root).forEach((g) => g.classList.toggle('dim', g.dataset.id !== id && rel.indexOf(g.dataset.id) === -1));
        const t = n.topic ? C.topics.byId[id] : null;
        const conns = L.filter((l) => l[0] === id || l[1] === id).map((l) => { const o = byId[l[0] === id ? l[1] : l[0]]; return '<li><button type="button" class="link" data-goto="' + o.id + '">' + esc(o.label) + '</button> <span class="muted">— ' + esc(l[2]) + '</span></li>'; }).join('');
        panel.innerHTML = (t ? '<img class="mp-img" src="' + t.image + '" alt=""><div class="kicker pixel">Topic ' + t.num + '</div><h3>' + t.title + '</h3><p>' + t.short + '</p>' : '<div class="kicker pixel">Key idea</div><h3>' + esc(n.label) + '</h3><p>' + esc(n.desc) + '</p>') +
          '<h4>Connected to</h4><ul class="mp-list">' + conns + '</ul>' + (t ? '<div class="row-actions"><a class="btn btn-primary btn-sm" href="#/learn/' + t.id + '">Open topic</a><a class="btn btn-ghost btn-sm" href="#/learn/' + t.id + '/connections">Connections</a></div>' : '');
      };
      U.$('.cmap', root).addEventListener('click', (e) => { const g = e.target.closest('.node'); if (g) select(g.dataset.id); });
      U.$('.cmap', root).addEventListener('keydown', (e) => { if ((e.key === 'Enter' || e.key === ' ') && e.target.closest('.node')) { e.preventDefault(); select(e.target.closest('.node').dataset.id); } });
      panel.addEventListener('click', (e) => { const b = e.target.closest('[data-goto]'); if (b) select(b.dataset.goto); });
      select((p.query && p.query.focus) || 'stoichiometry');
    }
    return { title: 'Concept Map', html, mount };
  };

  // =============================================================== Progress
  V.progress = function () {
    const ov = ST.overall(), st = ST.get();
    const rows = C.topics.list.map((t) => { const s = ST.topicStats(t.id); return '<a class="card prog-row" href="#/learn/' + t.id + '"><img src="' + t.image + '" alt=""><div class="grow"><div class="pr-top"><b>' + t.title + '</b><span class="tiny">' + (s.complete ? '<span class="pill pill-ok">Complete</span>' : s.pct + '%') + '</span></div>' + UI.bar(s.pct) + '<div class="tiny muted">' + s.viewed + '/' + s.total + ' sections viewed · ' + s.correct + ' correct of ' + s.answered + ' practice answered</div></div></a>'; }).join('');
    const quizzes = st.quizzes.slice().reverse().slice(0, 10);
    const qtbl = quizzes.length ? UI.table(['Date', 'Topics', 'Score'], quizzes.map((q) => [new Date(q.at).toLocaleDateString(), q.topics.map((id) => C.topics.byId[id] ? C.topics.byId[id].num : id).join(', '), q.correct + '/' + q.total + ' (' + Math.round((q.correct / q.total) * 100) + '%)'])) : '<p class="muted">No quizzes yet. <a class="link" href="#/quiz">Take one</a>.</p>';
    const html = pageHead('You', 'Learning Progress', 'All numbers come from your activity on this device.') +
      (ov.hasActivity ? '' : '<div class="card">' + UI.emptyState('assets/illustrations/student-learning.png', 'Nothing tracked yet', 'Progress appears as you open topic sections, answer practice questions and take quizzes.', '<a class="btn btn-primary" href="#/learn">Browse topics</a>') + '</div>') +
      '<div class="card progress-card">' + UI.progressRing(ov.overallPct, 96) + '<div class="stats">' + stat(ov.topicsCompleted + '/7', 'topics completed') + stat(ov.topicsStarted + '/7', 'topics started') + stat(ov.correct + '/' + ov.answered, 'practice correct') + stat(ov.quizzes, 'quizzes taken') + stat(ov.quizAvg == null ? '—' : ov.quizAvg + '%', 'quiz average') + stat(ov.bestQuiz == null ? '—' : ov.bestQuiz + '%', 'best quiz') + stat(ov.streak, 'day streak', 'fire') + stat(st.solverRuns, 'problems solved') + '</div></div>' +
      '<p class="tiny muted">A topic counts as complete when every section has been viewed and at least 3 of its practice questions have been answered correctly. Topic % = 70% sections viewed + 30% practice (up to 3 correct).</p>' +
      sectionTitle('Topics') + '<div class="prog-list">' + rows + '</div>' +
      sectionTitle('Recent quizzes') + '<div class="card">' + qtbl + '</div>';
    return { title: 'Progress', html };
  };

  // =============================================================== About / settings
  V.about = function () {
    const st = ST.get();
    const html = pageHead('Settings', 'About Catalyst', '') +
      '<div class="card about-hero"><img src="assets/icons/logo-mark.png" alt="Catalyst logo" width="72" height="72"><div><h2 class="pixel">CATALYST</h2><p>A chemistry learning platform, problem solver, reviewer and reference library in one offline-ready app. Catalyst explains <i>how</i> an answer is reached, not just what it is.</p></div></div>' +
      '<div class="card"><h3>Appearance</h3><div class="field"><label for="set-theme">Theme</label><select id="set-theme" class="input"><option value="system">Match device</option><option value="light">Light</option><option value="dark">Dark</option></select></div>' +
      '<div class="field"><label>Default solver mode</label>' + UI.modeToggle() + '</div></div>' +
      '<div class="card"><h3>Sound</h3>' + (C.audio ? C.audio.controlsHTML() : '') + '</div>' +
      '<div class="card"><h3>Install & offline use</h3><p>Catalyst is a Progressive Web App. After it has loaded once from a web server, it works offline. Install it to get an app icon:</p><ul><li><b>Android / Chrome / Edge:</b> menu → <i>Install app</i> (or use the button below).</li><li><b>iPhone / iPad (Safari):</b> Share → <i>Add to Home Screen</i>.</li></ul><button type="button" class="btn btn-primary" data-install hidden>' + icon('down') + 'Install Catalyst</button><p class="tiny muted" data-sw-status></p></div>' +
      '<div class="card"><h3>Content sources</h3><ul><li>' + UI.srcBadge('R') + ' <b>Catalyst Reviewer</b> (documents/chemistry-reviewer.pdf): concept summaries, worked examples, practice questions and answer key for all seven topics.</li><li>' + UI.srcBadge('F') + ' <b>Formula Sheet</b> (documents/chemistry-formulas.pdf): formulas, conversion tables and constants.</li><li>' + UI.srcBadge('S') + ' <b>Catalyst supplement</b>: additional explanations, examples and data added to complete the modules. Atomic masses follow IUPAC standard atomic weights; electronegativities use the Pauling scale; boiling points are approximate literature values.</li></ul><p class="tiny muted">' + C.library.studyNote + '</p></div>' +
      '<div class="card"><h3>Your data</h3><p>Progress is stored only in this browser (localStorage). Nothing is sent anywhere.</p><p class="tiny muted">' + Object.keys(st.practice).length + ' practice answers · ' + st.quizzes.length + ' quizzes · ' + st.activityDays.length + ' active days</p><button type="button" class="btn btn-danger" data-reset>' + icon('trash') + 'Reset all progress</button></div>';
    function mount(root) {
      const th = U.$('#set-theme', root); th.value = st.theme || 'system';
      th.addEventListener('change', () => { ST.setTheme(th.value); C.app.applyTheme(); });
      // two-tap confirmation (no browser dialogs: they are blocked in some hosts and awkward on phones)
      const rb = U.$('[data-reset]', root); let armed = false, t;
      rb.addEventListener('click', () => {
        if (!armed) { armed = true; rb.innerHTML = C.icon('trash') + 'Tap again to erase everything'; t = setTimeout(() => { armed = false; rb.innerHTML = C.icon('trash') + 'Reset all progress'; }, 4000); return; }
        clearTimeout(t); ST.reset(); U.toast('Progress reset'); C.app.route();
      });
      const ib = U.$('[data-install]', root);
      if (C.app.installPrompt) { ib.hidden = false; ib.addEventListener('click', async () => { C.app.installPrompt.prompt(); await C.app.installPrompt.userChoice; C.app.installPrompt = null; ib.hidden = true; }); }
      const sws = U.$('[data-sw-status]', root);
      if (location.protocol === 'file:') sws.textContent = 'Opened from a file: offline caching and installation need Catalyst to be served over http(s).';
      else if ('serviceWorker' in navigator) navigator.serviceWorker.getRegistration().then((r) => { sws.textContent = r ? 'Offline mode is ready.' : 'Offline cache is being prepared…'; });
    }
    return { title: 'About', html, mount };
  };

  V.notFound = function () {
    return { title: 'Not found', html: '<div class="card">' + UI.emptyState('assets/chemistry/9ad455cdb276cf6c379b5114251c8dac-removebg-preview.png', 'Page not found', 'That page does not exist. It may have been mistyped.', '<a class="btn btn-primary" href="#/">Go home</a>') + '</div>' };
  };

  C.views = V;
})();
