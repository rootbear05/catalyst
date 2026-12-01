/* Catalyst — practice sessions, quizzes and the daily challenge. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util, UI = C.ui, ST = C.store;
  const esc = U.esc, icon = (n, c) => C.icon(n, c);

  // ---------------- answer checking ----------------
  function normText(s) { return U.plainDigits(String(s || '')).toLowerCase().replace(/[\s_]+/g, '').replace(/[–—−]/g, '-'); }
  function check(q, given) {
    if (q.type === 'mcq') {
      const ok = +given === q.answer;
      return { ok, msg: ok ? 'Correct!' : 'Not quite. The answer is: ' + q.choices[q.answer] };
    }
    if (q.type === 'text') {
      if (!String(given || '').trim()) return { invalid: true, msg: 'Type an answer first.' };
      const g = normText(given);
      const ok = q.answer.some((a) => normText(a) === g);
      return { ok, msg: ok ? 'Correct!' : 'Not quite. Expected: <b>' + (/^[A-Z]/.test(q.answer[0]) ? U.fHTML(q.answer[0]) : esc(q.answer[0])) + '</b>' };
    }
    const v = U.parseNumber(given);
    if (!isFinite(v)) return { invalid: true, msg: 'Enter a number (e.g. 0.250, 1.51e23 or 1.51 x 10^23).' };
    const a = q.answer;
    const tol = q.tol == null ? 0.01 : q.tol;
    const close = a === 0 ? Math.abs(v) <= 1e-12 : tol === 0 ? v === a : Math.abs(v - a) / Math.abs(a) <= Math.max(tol, 1e-9);
    const ansTxt = q.sf ? C.sigfigs.roundSig(a, q.sf).html : U.fmt(a, 4);
    if (!close) return { ok: false, msg: 'Not quite. The answer is <b>' + ansTxt + (q.unit ? ' ' + esc(q.unit) : '') + '</b>.' };
    if (q.sf) {
      const c = C.sigfigs.count(given);
      if (c.ok && c.count !== q.sf && !(c.ambiguous && c.min <= q.sf && c.max >= q.sf)) return { ok: false, msg: 'Right value, but it should have <b>' + q.sf + '</b> significant figure' + (q.sf > 1 ? 's' : '') + ' (you gave ' + c.count + '): <b>' + ansTxt + '</b>.' };
    }
    return { ok: true, msg: 'Correct!' + (q.unit ? ' (' + ansTxt + ' ' + esc(q.unit) + ')' : '') };
  }

  const stars = (d) => '<span class="diff" aria-label="Difficulty ' + d + ' of 3">' + '●'.repeat(d) + '<span class="off">' + '●'.repeat(3 - d) + '</span></span>';
  function questionHTML(q, opts) {
    opts = opts || {};
    const t = C.topics.byId[q.topic];
    let input;
    if (q.type === 'mcq') input = '<div class="choices" role="group" aria-label="Answer choices">' + q.choices.map((c, i) => '<button type="button" class="choice" data-choice="' + i + '"><span class="choice-l">' + 'ABCDEF'[i] + '</span><span>' + c + '</span></button>').join('') + '</div>';
    else input = '<div class="ans-row"><label class="sr-only" for="ans-' + esc(q.id) + '">Your answer</label><input id="ans-' + esc(q.id) + '" class="input input-lg ans" ' + (q.type === 'num' ? 'inputmode="decimal"' : '') + ' autocomplete="off" autocapitalize="off" spellcheck="false" placeholder="' + (q.type === 'num' ? 'Your answer' : 'Type your answer') + '">' + (q.unit ? '<span class="unit">' + esc(q.unit) + '</span>' : '') + '<button type="button" class="btn btn-primary" data-check>Check</button></div>' + (q.type === 'num' ? '<p class="hint">Use e for powers of ten: 1.51e23 = 1.51 × 10²³.</p>' : '');
    return '<div class="card q-card" data-qid="' + esc(q.id) + '"><div class="q-meta">' + (opts.counter ? '<span class="tiny muted">' + opts.counter + '</span>' : '') + '<span class="tag">' + (t ? t.title : '') + '</span>' + stars(q.diff || 1) + (q.generated ? '<span class="tag tag-soft">randomized</span>' : UI.srcBadge(q.src)) + '</div><div class="q-text">' + q.q + '</div>' + input + '<div class="q-feedback" aria-live="polite"></div></div>';
  }

  /** Wire a question card. onDone(result) is called once when answered. */
  function bindQuestion(card, q, onDone, opts) {
    opts = opts || {};
    let done = false;
    const fb = U.$('.q-feedback', card);
    const finish = (given) => {
      if (done) return;
      const r = check(q, given);
      if (r.invalid) { fb.innerHTML = '<div class="alert alert-warn">' + r.msg + '</div>'; if (C.audio) C.audio.play('error'); return; }
      done = true;
      if (C.audio) C.audio.play(r.ok ? (opts.okSound || 'correct') : 'wrong');
      if (q.type === 'mcq') U.$$('.choice', card).forEach((b, i) => { b.disabled = true; if (i === q.answer) b.classList.add('right'); if (i === +given && !r.ok) b.classList.add('wrong'); });
      else { const inp = U.$('.ans', card); inp.disabled = true; inp.classList.add(r.ok ? 'right' : 'wrong'); U.$('[data-check]', card).disabled = true; }
      fb.innerHTML = '<div class="alert ' + (r.ok ? 'alert-ok' : 'alert-error') + '">' + icon(r.ok ? 'check' : 'x') + '<div><b>' + r.msg + '</b>' + (opts.hideExplain ? '' : '<p class="explain">' + q.explain + '</p>') + '</div></div>';
      ST.recordAnswer(q.id, q.topic, r.ok);
      onDone && onDone(r);
    };
    card.addEventListener('click', (e) => {
      const ch = e.target.closest('[data-choice]'); if (ch) finish(ch.dataset.choice);
      if (e.target.closest('[data-check]')) finish(U.$('.ans', card).value);
    });
    const inp = U.$('.ans', card);
    if (inp) inp.addEventListener('keydown', (e) => { if (e.key === 'Enter') { e.preventDefault(); finish(inp.value); } });
  }

  // ---------------- practice session ----------------
  function mountSession(host, opts) {
    const topic = opts.topic;
    const statics = (C.questions.byTopic[topic] || []).slice();
    let i = 0, correct = 0, answered = 0;
    let seed = (Date.now() % 100000) + 1;
    const next = () => {
      const q = i < statics.length ? statics[i] : C.questions.generate(topic, seed++);
      i++;
      const counter = 'Question ' + i + (i <= statics.length ? ' of ' + statics.length + ' (then unlimited randomized)' : ' · randomized');
      host.innerHTML = '<div class="session-bar"><span class="pill">' + correct + ' / ' + answered + ' correct</span>' + (opts.inline ? '' : '<button type="button" class="btn btn-ghost btn-sm" data-skip>Skip</button>') + '</div>' + questionHTML(q, { counter }) + '<div class="q-next" hidden><button type="button" class="btn btn-primary" data-next>Next question ' + icon('right') + '</button></div>';
      const card = U.$('.q-card', host);
      bindQuestion(card, q, (r) => { answered++; if (r.ok) correct++; U.$('.pill', host).textContent = correct + ' / ' + answered + ' correct'; U.$('.q-next', host).hidden = false; U.$('[data-next]', host).focus(); });
      U.$('[data-next]', host).addEventListener('click', next);
      const sk = U.$('[data-skip]', host); if (sk) sk.addEventListener('click', next);
    };
    next();
  }

  // ---------------- daily ----------------
  function dailyQuestion() {
    const list = C.questions.list;
    return list[U.hashStr('catalyst-' + U.todayKey()) % list.length];
  }

  // ---------------- views ----------------
  const V = C.views;
  V.practiceHub = function () {
    const cards = C.topics.list.map((t) => { const s = ST.topicStats(t.id); const n = (C.questions.byTopic[t.id] || []).length; return '<a class="card prac-card tc-' + t.color + '" href="#/practice/' + t.id + '"><img src="' + t.image + '" alt=""><div class="grow"><div class="kicker pixel">Topic ' + t.num + '</div><h3>' + t.title + '</h3><div class="tiny muted">' + n + ' questions + unlimited randomized · ' + (s.answered ? s.correct + '/' + s.answered + ' correct' : 'not started') + '</div></div>' + icon('right', 'muted') + '</a>'; }).join('');
    const dd = ST.get().daily[U.todayKey()];
    const html = '<header class="page-head"><div><div class="kicker pixel">Practice</div><h1>Practice & Quiz</h1><p class="lead">Practice with instant feedback and explanations, or test yourself with a quiz.</p></div></header>' +
      '<div class="two-col"><a class="card big-cta cta-quiz" href="#/quiz"><span class="cta-ico">' + icon('quiz') + '</span><div><h3>Build a quiz</h3><p>Pick topics and length. Get a score and a full review at the end.</p></div></a>' +
      '<a class="card big-cta cta-daily" href="#/daily"><span class="cta-ico">' + icon('star') + '</span><div><h3>Daily challenge</h3><p>' + (dd ? (dd.correct ? 'Solved today ✓' : 'Attempted today') : 'One new question every day.') + '</p></div></a></div>' +
      '<div class="sec-title"><h2 class="pixel-label">Practice by topic</h2></div><div class="prac-list">' + cards + '</div>';
    return { title: 'Practice', html };
  };

  V.practiceTopic = function (p) {
    const t = C.topics.byId[p.id];
    if (!t) return V.notFound();
    ST.setLast('#/practice/' + t.id, 'Practice · ' + t.title, 'practice');
    const html = '<a href="#/practice" class="crumb">' + icon('left') + 'Practice</a><header class="page-head"><div><div class="kicker pixel">Practice · Topic ' + t.num + '</div><h1>' + t.title + '</h1><p class="lead">Questions from the reviewer and Catalyst, then unlimited randomized questions.</p></div></header><div class="practice-host"></div><p class="tiny"><a class="link" href="#/learn/' + t.id + '">Review the topic</a> · <a class="link" href="#/solve/' + t.tool.solver + '">Open the solver</a></p>';
    return { title: 'Practice · ' + t.title, html, mount: (root) => mountSession(U.$('.practice-host', root), { topic: t.id }) };
  };

  V.daily = function () {
    const q = dailyQuestion();
    const dd = ST.get().daily[U.todayKey()];
    const dq = Object.assign({}, q, { id: 'daily:' + U.todayKey() + ':' + q.id });
    const html = '<header class="page-head"><div><div class="kicker pixel">Daily challenge</div><h1>' + new Date().toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric' }) + '</h1><p class="lead">A new question every day, chosen from the Catalyst question bank. Works offline.</p></div></header>' +
      (dd ? '<div class="alert ' + (dd.correct ? 'alert-ok' : 'alert-info') + '">' + icon(dd.correct ? 'check' : 'info') + '<div>' + (dd.correct ? 'You solved today\'s challenge. Come back tomorrow!' : 'You already attempted today\'s challenge — you can try it again for practice.') + '</div></div>' : '') +
      '<div class="daily-host">' + questionHTML(dq) + '</div><div class="row-actions"><a class="btn btn-ghost" href="#/practice/' + q.topic + '">More ' + C.topics.byId[q.topic].title + ' practice</a></div>';
    return { title: 'Daily challenge', html, mount: (root) => bindQuestion(U.$('.q-card', root), dq, (r) => { if (!dd || !dd.correct) ST.recordDaily(r.ok); }, { okSound: 'complete' }) };
  };

  V.quiz = function (p) {
    const pre = p.query && p.query.topics ? p.query.topics.split(',') : C.topics.list.map((t) => t.id);
    const html = '<header class="page-head"><div><div class="kicker pixel">Quiz</div><h1>Build a Quiz</h1><p class="lead">Choose topics and how many questions. Feedback appears after each answer; your score is saved at the end.</p></div></header>' +
      '<form class="card quiz-setup"><fieldset><legend>Topics</legend><div class="check-grid">' + C.topics.list.map((t) => '<label class="check"><input type="checkbox" name="t" value="' + t.id + '"' + (pre.indexOf(t.id) !== -1 ? ' checked' : '') + '><span>' + t.num + '. ' + t.title + '</span></label>').join('') + '</div></fieldset>' +
      '<fieldset><legend>Length</legend><div class="seg" role="radiogroup">' + [5, 10, 15].map((n) => '<label class="seg-btn' + (n === 10 ? ' on' : '') + '"><input type="radio" name="n" value="' + n + '"' + (n === 10 ? ' checked' : '') + ' class="sr-only">' + n + ' questions</label>').join('') + '</div></fieldset>' +
      '<label class="check"><input type="checkbox" name="gen" checked><span>Include randomized questions</span></label>' +
      '<div class="form-actions"><button class="btn btn-primary" type="submit">' + icon('play') + 'Start quiz</button></div></form><div class="quiz-host"></div>';
    function mount(root) {
      const form = U.$('.quiz-setup', root), host = U.$('.quiz-host', root);
      U.$$('.seg input', form).forEach((r) => r.addEventListener('change', () => U.$$('.seg .seg-btn', form).forEach((l) => l.classList.toggle('on', U.$('input', l).checked))));
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const topics = U.$$('input[name=t]:checked', form).map((x) => x.value);
        if (!topics.length) { U.toast('Choose at least one topic'); return; }
        const n = +U.$('input[name=n]:checked', form).value;
        const gen = U.$('input[name=gen]', form).checked;
        let pool = [];
        topics.forEach((t) => pool = pool.concat(C.questions.byTopic[t] || []));
        pool = U.shuffle(pool);
        let qs = [];
        if (gen) {
          const nGen = Math.round(n * 0.4); let seed = Date.now() % 100000;
          qs = pool.slice(0, n - nGen);
          while (qs.length < n) qs.push(C.questions.generate(topics[qs.length % topics.length], seed++));
          qs = U.shuffle(qs);
        } else qs = pool.slice(0, n);
        if (qs.length < n) U.toast('Only ' + qs.length + ' questions available for those topics');
        form.hidden = true;
        runQuiz(host, qs, topics, () => { form.hidden = false; host.innerHTML = ''; });
      });
    }
    return { title: 'Quiz', html, mount };
  };

  function runQuiz(host, qs, topics, restart) {
    let i = 0, correct = 0; const results = []; const t0 = Date.now();
    ST.setLast('#/quiz', 'Quiz', 'practice');
    const show = () => {
      if (i >= qs.length) return finish();
      const q = qs[i];
      host.innerHTML = '<div class="quiz-bar"><span>Question ' + (i + 1) + ' of ' + qs.length + '</span>' + UI.bar((i / qs.length) * 100) + '<span class="pill">' + correct + ' correct</span></div>' + questionHTML(q) + '<div class="q-next" hidden><button type="button" class="btn btn-primary" data-next>' + (i + 1 < qs.length ? 'Next question' : 'See results') + ' ' + icon('right') + '</button></div>';
      bindQuestion(U.$('.q-card', host), q, (r) => { if (r.ok) correct++; results.push({ q, ok: r.ok }); U.$('.q-next', host).hidden = false; U.$('[data-next]', host).focus(); });
      U.$('[data-next]', host).addEventListener('click', () => { i++; show(); });
      host.scrollIntoView && host.scrollIntoView({ block: 'start' });
    };
    const finish = () => {
      const secs = Math.round((Date.now() - t0) / 1000);
      ST.recordQuiz({ at: Date.now(), topics, total: qs.length, correct, seconds: secs });
      if (C.audio) C.audio.play('quiz-done');
      const pct = Math.round((correct / qs.length) * 100);
      host.innerHTML = '<div class="card quiz-result">' + UI.progressRing(pct, 110, 'Score ' + pct + '%') + '<div><h2>' + (pct >= 80 ? 'Excellent work!' : pct >= 50 ? 'Good effort!' : 'Keep practicing!') + '</h2><p>' + correct + ' of ' + qs.length + ' correct · ' + Math.floor(secs / 60) + ' min ' + (secs % 60) + ' s</p><div class="row-actions"><button type="button" class="btn btn-primary" data-again>New quiz</button><a class="btn btn-ghost" href="#/progress">View progress</a></div></div></div>' +
        '<h2 class="pixel-label">Review</h2>' + results.map((r, k) => '<details class="card review-item ' + (r.ok ? 'ok' : 'bad') + '"><summary>' + icon(r.ok ? 'check' : 'x') + '<span class="grow">' + (k + 1) + '. ' + r.q.q.replace(/<(?!\/?(sub|sup|b)\b)[^>]+>/g, '') + '</span>' + icon('down', 'chev') + '</summary><p><b>Answer:</b> ' + (r.q.type === 'mcq' ? r.q.choices[r.q.answer] : r.q.type === 'text' ? esc(r.q.answer[0]) : (r.q.sf ? C.sigfigs.roundSig(r.q.answer, r.q.sf).html : U.fmt(r.q.answer, 4)) + (r.q.unit ? ' ' + esc(r.q.unit) : '')) + '</p><p class="explain">' + r.q.explain + '</p></details>').join('');
      U.$('[data-again]', host).addEventListener('click', restart);
    };
    show();
  }

  C.practice = { check, mountSession, dailyQuestion, questionHTML, bindQuestion };
})();
