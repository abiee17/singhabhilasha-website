/* The Karma Project case study — interactive pieces.
   Ported from the Verse Karma page (React) to plain JS:
   realm wheel · Chapter 1 kindness moment · hum statue · page cat. */
(() => {
  const ART = '../assets/case-studies/karma';
  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const $ = (sel, root = document) => root.querySelector(sel);
  const h = (tag, attrs = {}, kids = []) => {
    const el = document.createElement(tag);
    for (const [k, v] of Object.entries(attrs)) {
      if (k === 'text') el.textContent = v;
      else if (k === 'html') el.innerHTML = v; // only ever used with static markup below
      else if (k === 'style') Object.assign(el.style, v);
      else el.setAttribute(k, v);
    }
    for (const kid of [].concat(kids)) if (kid) el.append(kid);
    return el;
  };

  /* ───────────── Realm explorer ───────────── */
  const realms = [
    { id: 'god', name: 'God realm', hue: '#8f7bff', mood: 'Bliss that forgot everyone else',
      feels: 'Everything is beautiful, easy and endless. Nothing hurts, so nothing matters much, and nobody looks down.',
      today: 'The comfortable bubble. A perfect feed, a perfect weekend, and no idea how the neighbours are doing.',
      way: 'Gratitude, and sharing good fortune while you still have it.', skill: 'Gratitude', status: 'In design' },
    { id: 'demigod', name: 'Demi-God realm', hue: '#35c58b', mood: 'Winning, and still not enough',
      feels: 'Strong, clever, and furious that somebody else has more. Every gift is measured against a rival’s.',
      today: 'Comparison culture. Leaderboards, follower counts, the sting when a friend gets the thing you wanted.',
      way: 'Being glad for someone else’s win, and building something together instead.', skill: 'Cooperation', status: 'In design' },
    { id: 'human', name: 'Human realm', hue: '#f0a84b', mood: 'Wanting, doubting, choosing',
      feels: 'Enough comfort to think and enough trouble to care. The one realm where you can see the pattern and change it.',
      today: 'An ordinary Tuesday. The moment you notice you are about to snap at someone, and don’t.',
      way: 'Curiosity and attention: pausing long enough to choose.', skill: 'Awareness', status: 'In design' },
    { id: 'animal', name: 'Animal realm', hue: '#e2645a', mood: 'Head down, just surviving',
      feels: 'Fear, habit and instinct. Eat, hide, repeat. There is no room to wonder whether today could go differently.',
      today: 'Autopilot. Burnout. Doing what you did yesterday because looking up feels too dangerous.',
      way: 'Safety and trust: one calm, patient presence that makes it possible to look up.', skill: 'Trust', status: 'In design' },
    { id: 'ghost', name: 'Hungry Ghost realm', hue: '#e24bd0', mood: 'Never, ever full',
      feels: 'A huge appetite and a throat too small to swallow. More arrives constantly and none of it lands.',
      today: 'One more episode, one more scroll, one more order. Getting the thing and feeling the hole anyway.',
      way: 'Generosity. The cup fills when you pour it out for someone else.', skill: 'Generosity', status: 'Chapter 1 · in development' },
    { id: 'hell', name: 'Hell realm', hue: '#4aa3e8', mood: 'Burning, or frozen solid',
      feels: 'Rage that scorches everything nearby, or despair so cold nothing moves. Either way, pain feels permanent.',
      today: 'The argument replayed at 3am. The day everything feels like an attack, including help.',
      way: 'Patience and compassion, beginning with compassion for yourself.', skill: 'Compassion', status: 'In design' },
  ];
  const ICONS = { // 24-unit line icons
    god: '<path d="M12 4c2.2 3 2.2 7 0 10.5c-2.2-3.5-2.2-7.5 0-10.5z"/><path d="M12 14.5c-3.4 0-6.4-2.3-7.4-6.5c3.4 0.2 6.4 2.4 7.4 6.5z"/><path d="M12 14.5c3.4 0 6.4-2.3 7.4-6.5c-3.4 0.2-6.4 2.4-7.4 6.5z"/><path d="M4 17.5h16M7.5 20.5h9"/>',
    demigod: '<path d="M4 4l11.5 11.5M13 17.5l4.5-4.5M16.5 16.5L20 20"/><path d="M20 4L8.5 15.5M11 17.5L6.5 13M7.5 16.5L4 20"/>',
    human: '<path d="M2.5 12S6 6 12 6s9.5 6 9.5 6S18 18 12 18S2.5 12 2.5 12z"/><circle cx="12" cy="12" r="3"/><circle cx="12" cy="12" r="0.6" fill="currentColor"/>',
    animal: '<g fill="currentColor" stroke="none"><ellipse cx="12" cy="16" rx="4.3" ry="3.6"/><circle cx="6.4" cy="10.6" r="1.9"/><circle cx="9.8" cy="6.6" r="1.9"/><circle cx="14.2" cy="6.6" r="1.9"/><circle cx="17.6" cy="10.6" r="1.9"/></g>',
    ghost: '<path d="M3 11.5h18a9 7.5 0 0 1-18 0z"/><path d="M9 21h6"/><path d="M9.5 8c-1-1.3 1-2.2 0-4M14.5 8c-1-1.3 1-2.2 0-4"/>',
    hell: '<path d="M12 3c1.2 3.6 5.5 5.6 5.5 10.5a5.5 5.5 0 0 1-11 0c0-2.8 1.6-4.4 2.7-5.5c0 2.2 1 3.3 2.2 3.3c0-3.2-1.1-5.7.6-8.3z"/><path d="M12 20.5a2.2 2.2 0 0 1-2.2-2.2c0-1.6 2.2-3.3 2.2-3.3s2.2 1.7 2.2 3.3a2.2 2.2 0 0 1-2.2 2.2z"/>',
  };

  function realmExplorer(root) {
    const RING = { x: 50, y: 50, r: 38 }, STEP = 360 / realms.length;
    let index = realms.findIndex((r) => r.id === 'ghost');
    let rot = -index * STEP, anim = null;

    const wheel = h('div', { class: 'wheel', 'aria-hidden': 'true' });
    const tabs = h('div', { class: 'orbitTabs', role: 'tablist', 'aria-label': 'The six realms' });
    const orbit = h('div', { class: 'orbit' }, [
      h('img', { class: 'deity', src: `${ART}/realm-deity.webp`, alt: '', width: 722, height: 686, loading: 'lazy' }), wheel, tabs]);
    const panel = h('div', { id: 'karma-realm-panel', role: 'tabpanel', class: 'realmPanel' });
    root.append(h('div', { class: 'orbitCol' }, [orbit, h('p', { class: 'orbitHint', text: 'Tap an orb to turn the wheel and read about that realm.' })]), panel);

    const buttons = realms.map((r, i) => {
      const b = h('button', { type: 'button', role: 'tab', id: `karma-tab-${r.id}`, 'aria-controls': 'karma-realm-panel', 'aria-label': r.name, class: 'orbitOrb' }, [
        h('span', { class: 'medallion', html: `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICONS[r.id]}</svg>` }),
        h('span', { class: 'orbitName', 'aria-hidden': 'true', text: r.name.replace(' realm', '') }),
      ]);
      b.style.setProperty('--realm', r.hue);
      b.addEventListener('click', () => select(i));
      tabs.append(b);
      return b;
    });
    tabs.addEventListener('keydown', (e) => {
      let next = index;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') next = (index + 1) % realms.length;
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') next = (index - 1 + realms.length) % realms.length;
      else if (e.key === 'Home') next = 0;
      else if (e.key === 'End') next = realms.length - 1;
      else return;
      e.preventDefault(); select(next); buttons[next].focus();
    });

    const place = () => {
      wheel.style.transform = `translate(-50%, -50%) rotate(${rot}deg)`;
      buttons.forEach((b, i) => {
        const a = ((90 + i * STEP + rot) * Math.PI) / 180;
        b.style.left = `${RING.x + Math.cos(a) * RING.r}%`;
        b.style.top = `${RING.y + Math.sin(a) * RING.r}%`;
      });
    };
    const fill = (animate) => {
      const r = realms[index];
      root.style.setProperty('--realm', r.hue);
      buttons.forEach((b, i) => { b.setAttribute('aria-selected', String(i === index)); b.tabIndex = i === index ? 0 : -1; });
      panel.setAttribute('aria-labelledby', `karma-tab-${r.id}`);
      panel.replaceChildren(
        h('div', { class: 'realmHead' }, [h('span', { class: 'realmStatus', text: r.status }), h('h3', { text: r.name }), h('p', { class: 'realmMood', text: r.mood })]),
        h('dl', { class: 'realmFacts' }, [
          h('div', {}, [h('dt', { text: 'How it feels' }), h('dd', { text: r.feels })]),
          h('div', {}, [h('dt', { text: 'Where you have met it' }), h('dd', { text: r.today })]),
          h('div', { class: 'realmWay' }, [h('dt', { text: `The way through · ${r.skill}` }), h('dd', { text: r.way })]),
        ]));
      if (animate) { panel.classList.remove('rise'); void panel.offsetWidth; panel.classList.add('rise'); }
    };
    function select(i) {
      if (i === index) return;
      index = i; fill(true);
      const from = rot;
      let delta = (-index * STEP - from) % 360;
      if (delta > 180) delta -= 360;
      if (delta < -180) delta += 360;
      if (anim) cancelAnimationFrame(anim);
      if (reduceMotion || delta === 0) { rot = from + delta; place(); return; }
      const start = performance.now(), dur = 600 + Math.abs(delta) * 4;
      const step = (now) => {
        const k = Math.min(1, (now - start) / dur);
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2;
        rot = from + delta * e; place();
        anim = k < 1 ? requestAnimationFrame(step) : null;
      };
      anim = requestAnimationFrame(step);
    }
    place(); fill(false);
  }

  /* ───────────── Kindness moment (fail-soft in miniature) ───────────── */
  function kindnessMoment(root) {
    const choices = [
      { label: 'Hold out the bread', petals: 3, reply: 'She takes it, and for a second her eyes actually land on you. Giving without being asked is the shortest road through this realm.' },
      { label: 'Sit down beside her', petals: 2, reply: 'You say nothing. Neither does she. But she stops reaching for the next thing. Sometimes company is the offering.' },
      { label: 'Keep it for later', petals: 1, reply: 'That is allowed. Nobody scolds you, and the story does not stop. Ananda only asks, later on, what the bread felt like in your bag.' },
    ];
    const petals = [0, 1, 2].map(() => h('span', { class: 'petal', 'data-on': 'false' }));
    const petalRow = h('div', { class: 'petals', role: 'img', 'aria-label': 'Karma: 0 of 3 lotus petals' }, petals);
    const reply = h('p', { text: 'There is no wrong answer here. Every choice gets a written response, including the ones where you hold back.' });
    const note = h('p', { class: 'momentNote', text: 'Karma is fail-soft on purpose: a game about not grasping should not punish you for stumbling.', hidden: '' });
    const btns = choices.map((c) => {
      const b = h('button', { type: 'button', class: 'choice', 'aria-pressed': 'false', text: c.label });
      b.addEventListener('click', () => {
        btns.forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
        petals.forEach((p, i) => p.setAttribute('data-on', String(i < c.petals)));
        petalRow.setAttribute('aria-label', `Karma: ${c.petals} of 3 lotus petals`);
        reply.textContent = c.reply; note.hidden = false;
      });
      return b;
    });
    root.append(
      h('div', { class: 'momentScene' }, [
        h('span', { class: 'momentLabel', text: 'Try a moment from Chapter 1' }),
        h('p', { text: 'Serna is sitting alone beside a bench full of cakes she cannot taste. You have one loaf of blessed bread in your backpack. What do you do?' }),
        h('div', { class: 'momentChoices' }, btns)]),
      h('div', { class: 'momentResult', 'aria-live': 'polite' }, [petalRow, reply, note]));
  }

  /* ───────────── Hum statue ─────────────
     A real hum through the microphone (pitch tracked in the browser, as in the
     in-game statue), or a held button. */
  const HOLD_MS = 1500, NOTES = ['Low note', 'Middle note', 'High note'];
  const TARGETS = [0.15, 0.5, 0.85], TOLERANCE = 0.17, DEFAULT_RANGE = [155, 335];
  const SLOT_TOP = [69, 57.2, 45.2]; // key slot centres (low, middle, high), % of the drawn statue

  /** Loudness and pitch of the newest window (YIN normalised difference at half rate). */
  function listen(m) {
    const buf = m.buf, hf = m.half, d = m.diff;
    let sum = 0;
    for (let i = 0; i < buf.length; i++) sum += buf[i] * buf[i];
    const rms = Math.sqrt(sum / buf.length);
    const n = buf.length >> 1, r = m.ctx.sampleRate / 2;
    for (let i = 0; i < n; i++) hf[i] = 0.5 * (buf[2 * i] + buf[2 * i + 1]);
    const minLag = Math.max(2, Math.floor(r / 800)), maxLag = Math.min(Math.ceil(r / 60), n >> 1), span = n - maxLag;
    let running = 0;
    for (let lag = 1; lag <= maxLag; lag++) {
      let acc = 0;
      for (let i = 0; i < span; i++) { const x = hf[i] - hf[i + lag]; acc += x * x; }
      running += acc;
      d[lag] = running > 0 ? (acc * lag) / running : 1;
    }
    let at = -1;
    for (let lag = minLag; lag <= maxLag; lag++) {
      if (d[lag] < 0.15) { while (lag < maxLag && d[lag + 1] < d[lag]) lag++; at = lag; break; }
    }
    if (at < 0) { let low = 1; for (let lag = minLag; lag <= maxLag; lag++) if (d[lag] < low) { low = d[lag]; at = lag; } }
    if (at < 0) return { rms, hz: 0, clear: 0 };
    let nudge = 0;
    if (at > 1 && at < maxLag) { const a = d[at - 1], b = d[at], c = d[at + 1], den = a - 2 * b + c; if (den > 1e-9) nudge = (0.5 * (a - c)) / den; }
    return { rms, hz: r / (at + nudge), clear: 1 - d[at] };
  }
  /** One frame from the mic: smoothed pitch in Hz, or 0 when no hum is heard. */
  function micFrame(m, dt) {
    m.an.getFloatTimeDomainData(m.buf);
    const f = listen(m);
    if (f.rms < m.floor) m.floor = Math.max(0.0005, f.rms);
    else if (!m.voiced && f.clear < 0.5) m.floor = Math.min(0.02, m.floor + (f.rms - m.floor) * Math.min(1, dt * 0.5));
    const tone = f.hz >= 60 && f.hz <= 800;
    const on = tone && f.clear > 0.75 && f.rms > Math.max(0.006, m.floor * 3.5);
    const still = tone && f.clear > 0.5 && f.rms > Math.max(0.004, m.floor * 2.2);
    if (!m.voiced) { if (on) { m.voiced = true; m.quiet = 0; m.hz = f.hz; } }
    else if (still) { m.quiet = 0; m.hz += (f.hz - m.hz) * (1 - Math.exp(-25 * dt)); }
    else if ((m.quiet += dt) >= 0.12) m.voiced = false;
    return m.voiced ? m.hz : 0;
  }
  async function openMic() {
    const devices = navigator.mediaDevices, Ctx = window.AudioContext || window.webkitAudioContext;
    if (!devices || !devices.getUserMedia || !Ctx) return null;
    const ctx = new Ctx(); // created inside the click, so it is allowed to run
    let stream;
    try {
      // Call clean-up filters treat a steady hum as noise and remove it, so they are off.
      stream = await devices.getUserMedia({ audio: { echoCancellation: false, noiseSuppression: false, autoGainControl: false } });
    } catch { ctx.close().catch(() => {}); return null; }
    if (ctx.state === 'suspended') { try { await ctx.resume(); } catch { /* stays suspended */ } }
    const an = ctx.createAnalyser();
    an.fftSize = ctx.sampleRate > 60000 ? 4096 : 2048;
    an.smoothingTimeConstant = 0;
    ctx.createMediaStreamSource(stream).connect(an); // analysed only: never played, stored or sent
    return { ctx, stream, an, buf: new Float32Array(an.fftSize), half: new Float32Array(an.fftSize >> 1), diff: new Float32Array((an.fftSize >> 2) + 2),
      floor: 0.003, voiced: false, quiet: 0, hz: 0 };
  }
  function closeMic(m) { if (!m) return; m.stream.getTracks().forEach((t) => t.stop()); m.ctx.close().catch(() => {}); }

  function humStatue(root) {
    // ── build the statue ──
    const statue = h('div', { class: 'statue', 'data-done': 'false' }, [
      h('img', { src: `${ART}/hum-statue.webp`, alt: 'A carved stone statue of a seated, smiling figure with three key-shaped stone slots down its front', width: 640, height: 857, loading: 'lazy' })]);
    const slots = [2, 1, 0].map((orb, row) => {
      const art = h('img', { class: 'slotArt', src: `${ART}/hum-slot-empty.webp`, alt: '', width: 256, height: 256 });
      const el = h('span', { class: 'slot', 'data-row': row, 'data-state': 'empty', 'data-now': 'false', 'aria-hidden': 'true' }, [h('span', { class: 'orbGlow' }), art]);
      statue.append(el);
      return { orb, el, art, state: 'empty' };
    }).sort((a, b) => a.orb - b.orb);
    const heart = h('span', { class: 'heart', 'data-on': 'false', 'aria-hidden': 'true', text: '♥' });
    const keyImg = h('img', { src: `${ART}/hum-key.webp`, alt: '', width: 256, height: 256 });
    const key = h('span', { class: 'key', 'data-on': 'false', 'aria-hidden': 'true', hidden: '' }, [keyImg]);
    const marker = h('span', { class: 'marker', 'data-on': 'false' });
    const railTargets = TARGETS.map((t) => h('span', { class: 'railTarget', 'data-state': 'next', style: { bottom: `${t * 100}%` } }));
    const rail = h('div', { class: 'rail', 'data-fit': 'false', 'aria-hidden': 'true', hidden: '' }, [...railTargets, marker]);
    statue.append(heart, key, rail);

    // ── the panel ──
    const steps = NOTES.map((n) => h('li', { 'data-state': 'next', text: n }));
    const status = h('p', { class: 'humStatus', 'aria-live': 'polite' });
    const notice = h('p', { class: 'humNote', hidden: '' });
    const micBtn = h('button', { type: 'button', class: 'btn btnPrimary', text: 'Hum with my microphone' });
    const holdChoice = h('button', { type: 'button', class: 'btn btnGhost', text: 'No mic? Hold a button' });
    const chooseRow = h('div', { class: 'ctas' }, [micBtn, holdChoice]);
    const fitFill = h('span');
    const fitBar = h('div', { class: 'fitBar', role: 'progressbar', 'aria-label': 'Learning your voice', 'aria-valuemin': '0', 'aria-valuemax': '100', 'aria-valuenow': '0', hidden: '' }, [fitFill]);
    const holdBtn = h('button', { type: 'button', class: 'btn btnPrimary humButton', 'data-holding': 'false', text: 'Hold to hum', hidden: '' });
    const readout = h('p', { class: 'humReadout', hidden: '' });
    const again = h('button', { type: 'button', class: 'linkButton', text: 'Start over', hidden: '' });
    const privacy = h('p', { class: 'humNote' });
    const facts = h('ul', { class: 'humFacts', html:
      '<li><strong>Fits your voice.</strong> A quick low-to-high slide sets the three notes inside your own range.</li>' +
      '<li><strong>Forgiving first.</strong> Early sessions accept a wide pitch window, then gently tighten.</li>' +
      '<li><strong>Breath built in.</strong> A pause to breathe sits between notes, because the pause is the practice.</li>' });
    root.append(
      h('div', { class: 'statueWrap' }, [statue]),
      h('div', { class: 'humPanel' }, [h('ol', { class: 'humSteps' }, steps), status, notice, chooseRow, fitBar, holdBtn, readout, again, privacy, facts]));

    // ── state ──
    let frame = null, last = 0, mic = null;
    let st = { mode: 'choose', lit: 0, progress: 0, holding: false, onTarget: false, pos: 0, range: DEFAULT_RANGE, samples: [], voicedFor: 0, fitFor: 0, hz: 0, fit: 0, active: false };
    const pitch01 = (v) => { const [lo, hi] = st.range; return Math.max(0, Math.min(1, (Math.log2(v) - Math.log2(lo)) / (Math.log2(hi) - Math.log2(lo)))); };

    function render() {
      const done = st.lit >= 3, mode = st.mode, active = st.active;
      const playing = (mode === 'mic' || mode === 'hold') && !done;
      const note = NOTES[Math.min(st.lit, 2)].toLowerCase();
      let s = 'Choose how you want to play.';
      if (done) s = 'All three keys are locked in. That is session 1 of 3 for today, and one heart glows on the statue.';
      else if (mode === 'fit') s = st.hz ? 'Lovely. Keep sliding from your lowest hum up to your highest.' : 'Hum gently, sliding from low to high, so the statue can learn your voice.';
      else if (mode === 'mic') s = active ? 'Great work. Hold that hum a second more…' : !st.hz ? `Take a breath, then hum the ${note}.` : st.pos < TARGETS[st.lit] ? 'Raise your hum a little…' : 'Lower your hum a little…';
      else if (mode === 'hold') s = active ? 'Great work. Keep holding…' : st.lit === 0 && st.progress === 0 ? 'Press and hold to raise the key to the first slot.' : `Take a breath, then hold again for the ${note}.`;
      if (status.textContent !== s) status.textContent = s;

      steps.forEach((li, i) => li.setAttribute('data-state', st.lit > i ? 'done' : st.lit === i && (mode === 'mic' || mode === 'hold') ? 'now' : 'next'));
      statue.setAttribute('data-done', String(done));
      heart.setAttribute('data-on', String(done));
      slots.forEach((sl) => {
        const state = st.lit > sl.orb ? 'locked' : playing && st.lit === sl.orb && active ? 'near' : 'empty';
        if (state !== sl.state) {
          sl.state = state; sl.el.setAttribute('data-state', state); sl.art.src = `${ART}/hum-slot-${state}.webp`;
          if (state === 'locked') sl.el.append(h('img', { class: 'burst', src: `${ART}/hum-burst-ring.webp`, alt: '', width: 256, height: 256 }));
          else sl.el.querySelectorAll('.burst').forEach((b) => b.remove());
        }
        sl.el.setAttribute('data-now', String(playing && st.lit === sl.orb));
        sl.el.style.setProperty('--fill', st.lit === sl.orb ? st.progress : st.lit > sl.orb ? 1 : 0);
      });
      key.hidden = !playing;
      if (playing) {
        key.setAttribute('data-on', String(active));
        key.style.top = `${active ? SLOT_TOP[st.lit] : 74.1 - st.pos * 34}%`;
        const src = `${ART}/hum-key${active ? '-lit' : ''}.webp`;
        if (!keyImg.src.endsWith(src.slice(2))) keyImg.src = src;
      }
      rail.hidden = !(mode === 'fit' || playing);
      rail.setAttribute('data-fit', String(mode === 'fit'));
      railTargets.forEach((t, i) => { t.hidden = mode === 'fit'; t.setAttribute('data-state', st.lit > i ? 'done' : st.lit === i ? 'now' : 'next'); });
      marker.style.bottom = `${st.pos * 100}%`;
      marker.setAttribute('data-on', String(active));

      chooseRow.hidden = mode !== 'choose';
      fitBar.hidden = mode !== 'fit';
      fitFill.style.width = `${st.fit * 100}%`; fitBar.setAttribute('aria-valuenow', String(Math.round(st.fit * 100)));
      holdBtn.hidden = !(mode === 'hold' && !done);
      holdBtn.setAttribute('data-holding', String(active));
      readout.hidden = !((mode === 'fit' || mode === 'mic') && !done);
      readout.textContent = st.hz ? `Hearing ${st.hz} Hz` : 'Listening…';
      again.hidden = mode === 'choose';
      again.textContent = done ? 'Hum again' : 'Start over';
      privacy.textContent = mode === 'hold'
        ? 'This version uses a held button, not your microphone. In the game, your real hum moves the pitch marker.'
        : 'Your hum is analysed inside your browser only. Nothing is recorded, stored or sent anywhere, and the microphone switches off when the statue is lit.';
    }

    function tick(now) {
      const dtMs = Math.min(now - last, 250), dt = dtMs / 1000; // tolerate slow or throttled frames
      last = now;
      let goal = 0, sounding = false;
      if (mic && (st.mode === 'fit' || st.mode === 'mic')) {
        const heard = micFrame(mic, dt);
        st.hz = heard ? Math.round(heard) : 0; sounding = heard > 0;
        if (st.mode === 'fit') {
          // Voice warm-up: slide from low to high so the three notes fit this voice.
          st.fitFor += dt;
          if (heard) { st.samples.push(heard); st.voicedFor += dt; }
          const sorted = [...st.samples].sort((x, y) => x - y);
          const lo = sorted[Math.floor(sorted.length * 0.08)] || 0, hi = sorted[Math.floor(sorted.length * 0.92)] || 0;
          const wide = lo > 0 && hi / lo >= 1.25;
          st.fit = Math.min(1, st.voicedFor / 2.5);
          if (heard) goal = Math.max(0, Math.min(1, (Math.log2(heard) - Math.log2(90)) / (Math.log2(600) - Math.log2(90))));
          if ((st.voicedFor >= 2.5 && wide) || st.fitFor >= 14) {
            if (wide) st.range = [lo, hi];
            else if (sorted.length > 20) { const mid = sorted[sorted.length >> 1]; st.range = [mid / 1.3, mid * 1.3]; }
            else st.range = DEFAULT_RANGE;
            st.mode = 'mic';
          }
        } else if (heard) {
          goal = pitch01(heard);
          // Wider window to stay on a note than to land on it, so the marker does not flicker off.
          const win = st.onTarget ? TOLERANCE * 1.3 : TOLERANCE;
          st.onTarget = st.lit < 3 && Math.abs(goal - TARGETS[st.lit]) <= win;
        } else st.onTarget = false;
      } else if (st.mode === 'hold') {
        // Holding the button is a steady hum that climbs to the next note.
        sounding = st.holding;
        if (st.holding && st.lit < 3) goal = TARGETS[st.lit];
        st.onTarget = st.holding && st.lit < 3 && Math.abs(st.pos - TARGETS[st.lit]) <= TOLERANCE * 0.5;
      }
      // Marker follows the voice quickly, slides down slowly when silent, snaps to the slot once matched.
      if (st.onTarget) goal = TARGETS[st.lit];
      const rate = st.onTarget ? 18 : sounding ? (st.mode === 'hold' ? 2.6 : 14) : 2.2;
      st.pos += (goal - st.pos) * (1 - Math.exp(-rate * dt));
      if (st.pos < 0.001) st.pos = 0;
      if (st.lit < 3 && (st.mode === 'mic' || st.mode === 'hold')) {
        // Fill while the note is held; drain gently when it slips, like the in-game hold ring.
        st.progress += (st.onTarget ? dtMs : -dtMs * 0.8) / HOLD_MS;
        if (st.progress >= 1) { st.lit += 1; st.progress = 0; st.onTarget = false; }
        if (st.progress < 0) st.progress = 0;
      }
      st.active = st.onTarget && st.lit < 3;
      render();
      const micRunning = mic !== null && st.lit < 3;
      const holdRunning = st.mode === 'hold' && st.lit < 3 && (st.holding || st.progress > 0 || st.pos > 0);
      frame = micRunning || holdRunning ? requestAnimationFrame(tick) : null;
      if (st.lit >= 3 && mic) { closeMic(mic); mic = null; }
    }
    const run = () => { if (frame === null) { last = performance.now(); frame = requestAnimationFrame(tick); } };
    const clear = (mode) => {
      st = { ...st, mode, lit: 0, progress: 0, holding: false, onTarget: false, pos: 0, samples: [], voicedFor: 0, fitFor: 0, hz: 0, fit: 0, active: false };
      render();
    };

    micBtn.addEventListener('click', async () => {
      notice.hidden = true;
      const opened = await openMic();
      if (!opened) { notice.textContent = 'No microphone available, so here is the hold-button version instead.'; notice.hidden = false; clear('hold'); return; }
      mic = opened; clear('fit'); run();
    });
    holdChoice.addEventListener('click', () => { notice.hidden = true; clear('hold'); });
    again.addEventListener('click', () => {
      closeMic(mic); mic = null;
      if (frame !== null) { cancelAnimationFrame(frame); frame = null; }
      notice.hidden = true; clear('choose');
    });
    const press = () => { if (st.lit < 3) { st.holding = true; run(); } };
    const release = () => { st.holding = false; };
    holdBtn.addEventListener('pointerdown', (e) => { if (holdBtn.setPointerCapture) holdBtn.setPointerCapture(e.pointerId); press(); });
    holdBtn.addEventListener('pointerup', release);
    holdBtn.addEventListener('pointercancel', release);
    holdBtn.addEventListener('keydown', (e) => { if ((e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(); } });
    holdBtn.addEventListener('keyup', (e) => { if (e.key === ' ' || e.key === 'Enter') release(); });
    holdBtn.addEventListener('blur', release);
    holdBtn.addEventListener('contextmenu', (e) => e.preventDefault());
    addEventListener('pagehide', () => { closeMic(mic); mic = null; });
    render();
  }

  /* ───────────── Page cat ─────────────
     The game's cat strolls along the bottom of the page, left to right, wrapping around.
     Every few seconds she stops and looks out at the reader, then walks on. Scrolling makes her hurry. */
  function pageCat(el) {
    const walkEl = $('.scrollcat__walk', el), lookEl = $('.scrollcat__sit', el);
    const WALK_FRAMES = 15, LOOK_FRAMES = 16;
    const STROLL = 0.27;   // walking speed, in cat-widths per second (an unhurried amble)
    const HURRY = 0.4;     // extra speed while the reader scrolls
    const STRIDE = 0.376;  // ground covered per walk cycle, in cat-widths (measured from the clip)
    // while she looks at the reader her head drifts: 7-8 = looking at you, 3-5 = glancing off to the side
    const GLANCES = [[7,7,7,8,8,7,7,5,4,4,4,5,7,7,7,8,8,7], [7,7,8,8,7,7,7,7,5,3,3,4,6,7,7,8,7,7], [7,8,8,7,7,5,4,5,7,7,8,8,7,7,5,4,5,7]];
    const rand = (a, b) => a + Math.random() * (b - a);
    let x = -0.1 * innerWidth, frame = 0, lookFrame = 0, pauseLen = 1, glance = GLANCES[0];
    let walkLeft = rand(3, 6), pauseLeft = 0, boost = 0, lastY = scrollY, lastT = 0;

    const draw = (pausing) => {
      const w = el.offsetWidth;
      el.dataset.sit = pausing;
      el.style.transform = `translateX(${x}px) scaleX(-1)`; // sprites face left; she walks right
      walkEl.style.backgroundPosition = `${-Math.floor(frame) * w}px 0`;
      lookEl.style.backgroundPosition = `${-lookFrame * w}px 0`;
    };
    function tick(t) {
      const dt = Math.min(0.05, (t - (lastT || t)) / 1000); lastT = t;
      const w = el.offsetWidth;
      const scrolled = Math.abs(scrollY - lastY); lastY = scrollY;
      boost = Math.min(1, Math.max(boost - dt * 1.5, scrolled / 40));
      let pausing = false;
      if (pauseLeft > 0) {
        pauseLeft -= dt; pausing = true;
        if (scrolled > 60) pauseLeft = Math.min(pauseLeft, 0.3); // a big scroll gets her moving again
        // turn to the reader (0.7 s), look and glance around, then turn back (0.7 s)
        const TURN = 0.7, t2 = pauseLen - Math.max(0, pauseLeft), mid = 7;
        if (t2 < TURN) lookFrame = Math.round(mid * t2 / TURN);
        else if (pauseLeft > TURN) lookFrame = glance[Math.min(glance.length - 1, Math.floor((t2 - TURN) / (pauseLen - 2 * TURN) * glance.length))];
        else lookFrame = Math.min(LOOK_FRAMES - 1, Math.round(mid + 1 + (LOOK_FRAMES - mid - 2) * (1 - pauseLeft / TURN)));
        if (pauseLeft <= 0) walkLeft = rand(4, 8);
      } else {
        const step = (STROLL + HURRY * boost) * w * dt;
        x += step;
        frame = (frame + step / (w * STRIDE / WALK_FRAMES)) % WALK_FRAMES; // planted paws stay put
        if (x > innerWidth + w * 0.1) x = -w * 1.1; // walk off the right, come back on the left
        walkLeft -= dt;
        const onScreen = x > w * 0.2 && x < innerWidth - w * 1.2;
        if (walkLeft <= 0 && onScreen && boost < 0.3) { pauseLeft = pauseLen = rand(4, 5.5); lookFrame = 0; glance = GLANCES[Math.floor(Math.random() * GLANCES.length)]; }
      }
      draw(pausing);
      requestAnimationFrame(tick);
    }
    if (reduceMotion) { x = innerWidth * 0.06; lookFrame = 7; draw(true); return; }
    requestAnimationFrame(tick);
  }

  const boot = () => {
    const r = $('#realm-explorer'); if (r) realmExplorer(r);
    const k = $('#kindness-moment'); if (k) kindnessMoment(k);
    const s = $('#hum-statue'); if (s) humStatue(s);
    const c = $('.scrollcat'); if (c) pageCat(c);
  };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot); else boot();
})();
