/* Catalyst — local progress storage. All progress comes from real user activity. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const KEY = 'catalyst.v1';

  const DEFAULT = () => ({
    theme: 'light',          // pastel light theme by default; user can pick dark or "match device"
    themeChosen: false,
    last: null,              // { route, title, kind, at }
    sections: {},            // topicId -> [sectionId, ...] viewed
    practice: {},            // questionKey -> { topic, correct, attempts, at }
    quizzes: [],             // { at, topics, total, correct, seconds }
    activityDays: [],        // ['YYYY-MM-DD', ...]
    daily: {},               // 'YYYY-MM-DD' -> { correct }
    calcHistory: [],         // [{ expr, result }]
    solverRuns: 0,
    sound: { sfxOn: true, sfxVol: 0.7, musicOn: false, musicVol: 0.4 }
  });

  let state = load();
  const listeners = [];

  function load() {
    try {
      const raw = localStorage.getItem(KEY);
      if (!raw) return DEFAULT();
      const parsed = JSON.parse(raw);
      if (!parsed.themeChosen) parsed.theme = 'light'; // earlier versions defaulted to the device theme
      const d = DEFAULT();
      parsed.sound = Object.assign({}, d.sound, parsed.sound);
      return Object.assign(d, parsed);
    } catch (e) {
      return DEFAULT();
    }
  }
  function save() {
    try { localStorage.setItem(KEY, JSON.stringify(state)); } catch (e) { /* storage unavailable: keep in memory */ }
    listeners.forEach((fn) => { try { fn(state); } catch (e) {} });
  }
  // topic completion events (celebration sound + toast when a topic becomes complete)
  function wasComplete(topicId) { return C.topics && C.topics.byId[topicId] ? store.topicStats(topicId).complete : false; }
  function checkComplete(topicId, was) {
    if (was || !wasComplete(topicId)) return;
    setTimeout(() => {
      if (C.audio) C.audio.play('complete');
      C.util.toast('Topic complete: ' + C.topics.byId[topicId].title + '!');
    }, 450);
  }
  function markActivity() {
    const d = C.util.todayKey();
    if (state.activityDays[state.activityDays.length - 1] !== d) {
      state.activityDays.push(d);
      if (state.activityDays.length > 400) state.activityDays = state.activityDays.slice(-400);
    }
  }

  const store = {
    get: () => state,
    onChange: (fn) => listeners.push(fn),
    setTheme(t) { state.theme = t; state.themeChosen = true; save(); },
    setLast(route, title, kind) { state.last = { route, title, kind, at: Date.now() }; save(); },
    viewSection(topicId, sectionId) {
      const arr = state.sections[topicId] || (state.sections[topicId] = []);
      if (arr.indexOf(sectionId) === -1) { const was = wasComplete(topicId); arr.push(sectionId); markActivity(); save(); checkComplete(topicId, was); }
    },
    recordAnswer(key, topic, correct) {
      const was = wasComplete(topic);
      const prev = state.practice[key];
      state.practice[key] = { topic, correct: correct || (prev ? prev.correct : false), attempts: (prev ? prev.attempts : 0) + 1, at: Date.now() };
      markActivity(); save(); checkComplete(topic, was);
    },
    setSound(p) { state.sound = Object.assign({}, state.sound, p); save(); },
    recordQuiz(q) { state.quizzes.push(q); if (state.quizzes.length > 100) state.quizzes = state.quizzes.slice(-100); markActivity(); save(); },
    recordDaily(correct) { state.daily[C.util.todayKey()] = { correct }; markActivity(); save(); },
    recordSolver() { state.solverRuns++; markActivity(); save(); },
    addCalc(expr, result) { state.calcHistory.unshift({ expr, result }); state.calcHistory = state.calcHistory.slice(0, 30); save(); },
    clearCalc() { state.calcHistory = []; save(); },
    reset() { const theme = state.theme, chosen = state.themeChosen, sound = state.sound; state = DEFAULT(); state.theme = theme; state.themeChosen = chosen; state.sound = sound; save(); },

    // ----- derived statistics -----
    topicStats(topicId) {
      const t = C.topics.byId[topicId];
      const total = t ? t.sectionIds.length : 1;
      const viewed = (state.sections[topicId] || []).filter((s) => !t || t.sectionIds.indexOf(s) !== -1).length;
      let answered = 0, correct = 0;
      Object.keys(state.practice).forEach((k) => { const p = state.practice[k]; if (p.topic === topicId) { answered++; if (p.correct) correct++; } });
      const sectionFrac = viewed / total;
      const practiceFrac = Math.min(1, correct / 3);
      const pct = Math.round((sectionFrac * 0.7 + practiceFrac * 0.3) * 100);
      return { viewed, total, answered, correct, pct, complete: viewed >= total && correct >= 3 };
    },
    overall() {
      const ids = C.topics.list.map((t) => t.id);
      const stats = ids.map((id) => store.topicStats(id));
      const answered = Object.keys(state.practice).length;
      const correct = Object.values(state.practice).filter((p) => p.correct).length;
      const qz = state.quizzes;
      const qTotal = qz.reduce((a, q) => a + q.total, 0), qCorrect = qz.reduce((a, q) => a + q.correct, 0);
      return {
        topicsCompleted: stats.filter((s) => s.complete).length,
        topicsStarted: stats.filter((s) => s.viewed > 0 || s.answered > 0).length,
        overallPct: Math.round(stats.reduce((a, s) => a + s.pct, 0) / ids.length),
        answered, correct,
        quizzes: qz.length,
        quizAvg: qTotal ? Math.round((qCorrect / qTotal) * 100) : null,
        bestQuiz: qz.length ? Math.max.apply(null, qz.map((q) => Math.round((q.correct / q.total) * 100))) : null,
        streak: store.streak(),
        hasActivity: state.activityDays.length > 0
      };
    },
    streak() {
      const days = new Set(state.activityDays);
      let n = 0; const d = new Date();
      if (!days.has(C.util.todayKey(d))) d.setDate(d.getDate() - 1); // streak still alive if yesterday counted
      while (days.has(C.util.todayKey(d))) { n++; d.setDate(d.getDate() - 1); }
      return n;
    }
  };
  C.store = store;
})();
