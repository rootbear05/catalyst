/* Catalyst — sound effects and background music.
 * Files live in assets/music/. Settings (on/off + volume for effects and music) are stored locally.
 * Over http(s) audio is routed through the Web Audio API so volume works on iOS too (iOS ignores
 * HTMLAudioElement.volume). From file:// it falls back to plain <audio> elements.
 * Nothing plays until the user's first tap/key press (browser autoplay rules). Music is off by default. */
(function () {
  'use strict';
  const C = window.Catalyst;
  const U = C.util;
  const BASE = 'assets/music/';
  const SFX = ['click', 'correct', 'wrong', 'step', 'solved', 'error', 'quiz-done', 'complete'];
  const AC = window.AudioContext || window.webkitAudioContext;
  const useWA = !!AC && /^https?:$/.test(location.protocol);

  let ctx = null, sfxGain = null, musicGain = null, unlocked = false;
  const buffers = {}, pools = {}, tracks = {};
  const music = { el: null, track: null, scene: 'study', resumeOnShow: false };
  const S = () => C.store.get().sound;

  // ---------- unlock on first gesture ----------
  function unlock() {
    if (!unlocked) {
      unlocked = true;
      if (useWA) {
        try {
          ctx = new AC();
          sfxGain = ctx.createGain(); sfxGain.connect(ctx.destination);
          musicGain = ctx.createGain(); musicGain.connect(ctx.destination);
          applyVolumes();
          SFX.forEach(loadBuffer);
        } catch (e) { ctx = null; }
      }
      if (S().musicOn) startMusic();
    }
    if (ctx && ctx.state === 'suspended') ctx.resume().catch(() => {});
  }
  ['pointerdown', 'keydown', 'touchstart'].forEach((ev) => document.addEventListener(ev, unlock, { capture: true, passive: true }));

  function loadBuffer(name) {
    fetch(BASE + name + '.mp3')
      .then((r) => { if (!r.ok) throw new Error(r.status); return r.arrayBuffer(); })
      .then((ab) => new Promise((res, rej) => ctx.decodeAudioData(ab, res, rej)))
      .then((b) => { buffers[name] = b; })
      .catch(() => { /* falls back to <audio> for this sound */ });
  }

  // ---------- sound effects ----------
  let lastAt = 0, lastName = '';
  function play(name) {
    const s = S();
    if (!unlocked || !s.sfxOn || s.sfxVol <= 0 || SFX.indexOf(name) === -1) return;
    const now = Date.now();
    if (name === lastName && now - lastAt < 60) return; // ignore accidental double triggers
    lastAt = now; lastName = name;
    if (ctx && buffers[name]) {
      try {
        if (ctx.state === 'suspended') ctx.resume().catch(() => {});
        const src = ctx.createBufferSource(); src.buffer = buffers[name]; src.connect(sfxGain); src.start(0);
        return;
      } catch (e) { /* fall through */ }
    }
    const p = pools[name] || (pools[name] = { i: 0, els: [0, 1, 2].map(() => { const a = new Audio(BASE + name + '.mp3'); a.preload = 'auto'; return a; }) });
    const a = p.els[p.i++ % p.els.length];
    try { a.volume = s.sfxVol; a.currentTime = 0; const pr = a.play(); if (pr && pr.catch) pr.catch(() => {}); } catch (e) {}
  }

  // ---------- music ----------
  const trackFor = (scene) => (scene === 'quiz' ? 'bgm-quiz' : 'bgm-study');
  function getTrack(name) {
    if (tracks[name]) return tracks[name];
    const a = new Audio(BASE + name + '.mp3');
    a.loop = true; a.preload = 'auto'; a._level = 0;
    if (ctx) {
      try { const node = ctx.createMediaElementSource(a); a._gain = ctx.createGain(); a._gain.gain.value = 0; node.connect(a._gain); a._gain.connect(musicGain); } catch (e) { a._gain = null; }
    }
    tracks[name] = a;
    return a;
  }
  function setLevel(a, v) {
    a._level = v;
    if (a._gain) a._gain.gain.value = v;
    else a.volume = Math.max(0, Math.min(1, v * S().musicVol));
  }
  function fade(a, to, ms, done) {
    clearInterval(a._fade);
    const from = a._level || 0, steps = Math.max(1, Math.round(ms / 30)); let i = 0;
    a._fade = setInterval(() => {
      i++; setLevel(a, from + (to - from) * (i / steps));
      if (i >= steps) { clearInterval(a._fade); done && done(); }
    }, 30);
  }
  function startMusic() {
    if (!unlocked || !S().musicOn) return;
    const name = trackFor(music.scene);
    const el = getTrack(name), old = music.el;
    if (old === el && !el.paused) { fade(el, 1, 400); return; }
    music.el = el; music.track = name;
    const pr = el.play(); if (pr && pr.catch) pr.catch(() => {});
    fade(el, 1, 900);
    if (old && old !== el) fade(old, 0, 900, () => old.pause());
  }
  function stopMusic() {
    const el = music.el; if (!el) return;
    music.el = null;
    fade(el, 0, 500, () => el.pause());
  }
  function setScene(scene) {
    if (scene === music.scene) return;
    music.scene = scene;
    if (S().musicOn && unlocked) startMusic();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { if (music.el && !music.el.paused) { music.resumeOnShow = true; music.el.pause(); } }
    else if (music.resumeOnShow && music.el && S().musicOn) { music.resumeOnShow = false; const pr = music.el.play(); if (pr && pr.catch) pr.catch(() => {}); }
  });

  // ---------- settings ----------
  function applyVolumes() {
    const s = S();
    if (sfxGain) sfxGain.gain.value = s.sfxVol;
    if (musicGain) musicGain.gain.value = s.musicVol;
    Object.keys(tracks).forEach((k) => { const a = tracks[k]; if (!a._gain) setLevel(a, a._level || 0); });
  }
  function set(partial) {
    const before = S();
    C.store.setSound(partial);
    applyVolumes();
    if ('musicOn' in partial && partial.musicOn !== before.musicOn) { if (partial.musicOn) startMusic(); else stopMusic(); }
    sync();
  }

  // ---------- controls UI ----------
  const pct = (v) => Math.round(v * 100);
  function controlsHTML() {
    const s = S();
    const row = (key, volKey, label, ic) =>
      '<div class="snd-row"><label class="switch"><input type="checkbox" data-snd="' + key + '"' + (s[key] ? ' checked' : '') + '><span class="sw" aria-hidden="true"></span><span class="snd-label">' + C.icon(ic) + label + '</span></label>' +
      '<div class="snd-vol"><input type="range" min="0" max="100" step="5" value="' + pct(s[volKey]) + '" data-snd="' + volKey + '" aria-label="' + label + ' volume"' + (s[key] ? '' : ' disabled') + '><span class="snd-val" data-snd-val="' + volKey + '">' + pct(s[volKey]) + '%</span></div></div>';
    return '<div class="snd-controls">' + row('sfxOn', 'sfxVol', 'Sound effects', 'volume') + row('musicOn', 'musicVol', 'Music', 'music') +
      '<p class="tiny muted snd-note">Music starts after your first tap and switches to an upbeat track during quizzes.</p></div>';
  }
  function sync() {
    const s = S();
    U.$$('[data-snd]').forEach((el) => {
      const k = el.dataset.snd;
      if (el.type === 'checkbox') el.checked = !!s[k];
      else { if (document.activeElement !== el) el.value = pct(s[k]); el.disabled = !s[k === 'sfxVol' ? 'sfxOn' : 'musicOn']; }
    });
    U.$$('[data-snd-val]').forEach((el) => { el.textContent = pct(s[el.dataset.sndVal]) + '%'; });
    const anyOn = s.sfxOn || s.musicOn;
    U.$$('[data-action="sound"]').forEach((b) => {
      b.innerHTML = C.icon(anyOn ? 'volume' : 'mute') + '<span class="tt-label">Sound</span>';
    });
  }
  document.addEventListener('change', (e) => {
    const el = e.target.closest && e.target.closest('[data-snd]'); if (!el) return;
    const k = el.dataset.snd;
    if (el.type === 'checkbox') { set({ [k]: el.checked }); if (k === 'sfxOn' && el.checked) play('click'); }
    else { set({ [k]: el.value / 100 }); if (k === 'sfxVol') play('click'); }
  });
  document.addEventListener('input', (e) => {
    const el = e.target.closest && e.target.closest('input[type=range][data-snd]'); if (!el) return;
    C.store.setSound({ [el.dataset.snd]: el.value / 100 }); applyVolumes();
    U.$$('[data-snd-val="' + el.dataset.snd + '"]').forEach((v) => { v.textContent = el.value + '%'; });
  });

  // ---------- sound panel (popover) ----------
  function panel() { return document.getElementById('sound-panel'); }
  function openPanel(btn) {
    const p = panel(); if (!p) return;
    p.innerHTML = '<div class="snd-head"><b>Sound</b><button type="button" class="icon-btn icon-btn-sm" data-snd-close aria-label="Close sound settings">' + C.icon('x') + '</button></div>' + controlsHTML();
    p.hidden = false;
    p.classList.toggle('from-side', !!btn.closest('.sidebar'));
    U.$$('[data-action="sound"]').forEach((b) => b.setAttribute('aria-expanded', 'true'));
    const first = U.$('input', p); if (first) first.focus();
  }
  function closePanel() {
    const p = panel(); if (!p || p.hidden) return;
    p.hidden = true;
    U.$$('[data-action="sound"]').forEach((b) => b.setAttribute('aria-expanded', 'false'));
  }

  // global clicks: open/close panel + generic click sound
  const NO_CLICK = '[data-choice],[data-check],[data-act="next-step"],[data-act="all-steps"],button[type="submit"],[data-ex],[data-bex],[data-key="eq"],[data-snd],.switch,[data-action="sound"],[data-snd-close]';
  document.addEventListener('click', (e) => {
    const t = e.target;
    const sb = t.closest('[data-action="sound"]');
    if (sb) { const p = panel(); if (p && !p.hidden) closePanel(); else openPanel(sb); play('click'); return; }
    if (t.closest('[data-snd-close]')) { closePanel(); return; }
    const p = panel();
    if (p && !p.hidden && !t.closest('#sound-panel')) closePanel();
    const el = t.closest('button, a[href], summary, [role="button"], .seg-btn, label.check');
    if (el && !el.closest(NO_CLICK) && !el.disabled) play('click');
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') closePanel(); });

  C.audio = { play, set, setScene, controlsHTML, sync, startMusic, stopMusic, get unlocked() { return unlocked; }, get scene() { return music.scene; } };
})();
