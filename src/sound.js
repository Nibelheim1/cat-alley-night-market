/* 桥边夜曲 · original pentatonic score and acoustic game cues. */
(function (w) {
  'use strict';
  const doc = w.document;
  let ctx, musicBus, sfxBus, waves, shutter, timer = 0, at = 0, step = 0;
  let enabledMusic = true, enabledFx = true, started = false, away = false;
  let place = 'home', pumping = false;
  const playing = new Map();
  const last = Object.create(null);
  const quiet = () => away || !!(doc && doc.hidden);
  const freq = midi => 440 * Math.pow(2, (midi - 69) / 12);

  // Foreground and music have separate envelopes. Short reflections only carry
  // the melody, leaving quick repeated pickups as dry and precise as possible.
  function createGraph() {
    const master = ctx.createGain();
    master.gain.value = .81;
    master.connect(ctx.destination);
    musicBus = ctx.createGain();
    sfxBus = ctx.createGain();
    musicBus.gain.value = 0;
    sfxBus.gain.value = enabledFx ? .78 : 0;
    musicBus.connect(master);
    sfxBus.connect(master);
    if (ctx.createDelay) {
      const send = ctx.createGain(), echo = ctx.createDelay(.4);
      echo.delayTime.value = .216;
      send.gain.value = .13;
      musicBus.connect(echo);
      echo.connect(send);
      send.connect(master);
    }
    waves = {};
    if (ctx.createPeriodicWave) {
      const shapes = {
        silk: [0,1,.28,.12,.068,.023,.012],
        wood: [0,1,.065,.015,.19,.008,.012],
        round:[0,1,.195,.05,.007],
        voice:[0,1,.56,.30,.14,.095,.055,.02]
      };
      for (const key in shapes) {
        const imag = new Float32Array(shapes[key]);
        waves[key] = ctx.createPeriodicWave(new Float32Array(imag.length), imag);
      }
    }
    shutter = null;
    Object.keys(last).forEach(key => delete last[key]);
  }

  function track(src, envelope, bus, t, duration, peak, attack) {
    const g = envelope.gain;
    g.setValueAtTime(0, t);
    g.linearRampToValueAtTime(peak, t + attack);
    g.exponentialRampToValueAtTime(.00005, t + duration);
    src.connect(envelope);
    envelope.connect(bus);
    playing.set(src, bus);
    src.onended = () => { playing.delete(src); src.disconnect(); envelope.disconnect(); };
    src.start(t);
    src.stop(t + duration + .01);
  }

  function note(bus, t, key, duration, vol, timbre, slide = 0, attack = .009) {
    const osc = ctx.createOscillator(), hz = freq(key);
    if (waves[timbre]) osc.setPeriodicWave(waves[timbre]);
    osc.frequency.setValueAtTime(hz, t);
    if (slide) osc.frequency.exponentialRampToValueAtTime(freq(key + slide), t + duration * .64);
    track(osc, ctx.createGain(), bus, t, duration, vol, attack);
    return osc;
  }

  function stopVoices(bus) {
    for (const [src, target] of playing) {
      if (!bus || bus === target) {
        try { src.stop(ctx.currentTime + .016); } catch (_) {}
        playing.delete(src);
      }
    }
  }

  function fade(bus, level, speed) {
    const now = ctx.currentTime;
    bus.gain.cancelScheduledValues(now);
    bus.gain.setTargetAtTime(level, now, speed);
  }

  const volume = () => place === 'home' ? .187 : .124;
  function duck(seconds) {
    if (!enabledMusic) return;
    fade(musicBus, volume() * .48, .042);
    musicBus.gain.setTargetAtTime(volume(), ctx.currentTime + seconds, .20);
  }

  // Eight eighth-notes per bar. A phrase across the bridge, then a lower
  // answering phrase. The final cadence and ornaments alternate on each pass.
  const scale = [62,64,66,69,71,74,76,78,81];
  const song = [
    '0.2.34.2','1..0..1.','2.43.2.0','1...3...',
    '4.53..2.','3..12.0.','1.2.1..0','0.......',
    '..3.45.6','5..3.2.1','2.1.0..2','3...4.3.',
    '5.43..2.','1..30.1.','2...1..0','0.......'
  ];
  const answer = ['5..67.5.','4.3..2.1','0.1..3.2','0.......'];
  const harmony = [
    [38,57,66],[45,59,64],[47,54,62],[42,57,64],
    [43,59,62],[38,57,66],[45,52,64],[38,57,62],
    [47,54,62],[42,57,64],[43,59,64],[45,57,64],
    [43,59,62],[38,54,62],[45,52,64],[38,57,62]
  ];

  function beat(i, time) {
    const bar = (i >> 3) % 16, pos = i % 8;
    const pass = Math.floor(i / 128), street = place === 'home';
    const t = time + (pos % 2 ? .023 : 0);
    const [low, mid, high] = harmony[bar];
    if (pos === 0) {
      note(musicBus,t,low,2.16,.34,'round',0,.041);
      note(musicBus,t+.027,mid,1.55,.17,'round',0,.053);
    } else if (pos === 4 && (street || bar % 2 === 0)) {
      note(musicBus,t,high,1.22,.17,'silk');
    } else if (pos === 6 && street && bar % 2 === 0) {
      note(musicBus,t,mid,.72,.15,'wood');
    }
    const phrase = pass % 2 && bar >= 12 ? answer[bar-12] : song[bar];
    if (phrase[pos] === '.' || (!street && pos % 2 && bar % 3)) return;
    const k = scale[+phrase[pos]];
    const accent = pos === 0 ? .49 : pos % 2 ? .31 : .405;
    const color = (bar < 8) !== !!(pass % 2) ? 'silk' : 'wood';
    note(musicBus,t,k,bar % 8 === 7 ? 2.3 : 1.16,accent,color);
    if (street && pos === 0 && bar % 4 === 0 && pass % 3 === 1) {
      note(musicBus,t+.093,k+12,.86,.12,'sine');
    }
  }
  function schedule() {
    if (!ctx || ctx.state !== 'running' || quiet() || !enabledMusic) return;
    const now = ctx.currentTime;
    if (at < now - .05) at = now + .035;
    while (at < now + .17) {
      beat(step++, Math.max(at, now + .003));
      at += 30 / (place === 'home' ? 89 : 78);
    }
  }
  function sync() {
    if (!ctx) return;
    if (ctx.state !== 'running' || !enabledMusic || quiet()) {
      w.clearInterval(timer); timer = 0;
    } else if (!timer) {
      at = ctx.currentTime + .045;
      fade(musicBus, volume(), .115);
      schedule();
      timer = w.setInterval(schedule, 104);
    }
  }

  function init() {
    started = true;
    if (quiet() || (!enabledMusic && !enabledFx)) return;
    if (!ctx || ctx.state === 'closed') {
      const Audio = w.AudioContext || w.webkitAudioContext;
      if (!Audio) return;
      try {
        ctx = new Audio();
        createGraph();
        ctx.onstatechange = sync;
      } catch (_) { ctx = null; return; }
    }
    if (ctx.state !== 'running' && !pumping && ctx.resume) {
      pumping = true;
      try {
        Promise.resolve(ctx.resume()).then(() => { pumping = false; sync(); }, () => { pumping = false; });
      } catch (_) { pumping = false; }
    }
    sync();
  }

  function set(d) {
    if (!d) return;
    const oldMusic = enabledMusic, oldFx = enabledFx;
    if (typeof d.music === 'boolean') enabledMusic = d.music;
    if (typeof d.sound === 'boolean') enabledFx = d.sound;
    if (!started) return;
    if (!ctx) { init(); return; }
    if (enabledMusic !== oldMusic && !enabledMusic) {
      fade(musicBus,0,.005); stopVoices(musicBus);
    }
    if (enabledFx !== oldFx) {
      fade(sfxBus,enabledFx ? .78 : 0,.005);
      if (!enabledFx) stopVoices(sfxBus);
    }
    if (enabledMusic || enabledFx) init();
    else sync();
  }

  function scene(where) {
    if ((where !== 'home' && where !== 'play') || place === where) return;
    place = where;
    if (ctx && enabledMusic && !quiet()) fade(musicBus, volume(), .27);
  }

  function snap(t, amp=.245, rate=1) {
    if (!ctx.createBuffer || !ctx.createBufferSource) return;
    if (!shutter) {
      shutter = ctx.createBuffer(1, Math.ceil(ctx.sampleRate * .065), ctx.sampleRate);
      const a = shutter.getChannelData(0);
      let v=0;
      for (let i=0;i<a.length;i++) { v=.62*v+.38*(Math.random()*2-1); a[i]=v; }
    }
    const s = ctx.createBufferSource();s.buffer=shutter;
    if (rate !== 1 && s.playbackRate) s.playbackRate.value = rate;
    track(s,ctx.createGain(),sfxBus,t,.059/rate,amp,.002);
  }

  function fx(name,n) {
    if (!enabledFx || quiet()) return;
    if (name === 'tick' && !(n === 10 || (Number.isInteger(n) && n >= 1 && n <= 5))) return;
    init();
    if (!ctx || ctx.state === 'closed') return;
    const base = ctx.currentTime + .005;
    if (base - (last[name] ?? -1) < (name === 'meow' ? .22 : .032)) return;
    last[name] = base;
    const hit = (key,dt=0,len=.25,amp=.169,timbre='wood',slide=0) =>
      note(sfxBus,base+dt,key,len,amp,timbre,slide,.005);
    const run = (keys,gap,len,amp=.161) =>
      keys.forEach((k,i) => hit(k,gap*i,len,amp,i%2?'wood':'silk'));

    switch (name) {
      case 'pick': {
        const key = [74,69,71,76,78][n] || 74;
        hit(key,0,.195,.185,'wood',.36); hit(key+12,.009,.081,.054,'sine'); break;
      }
      case 'blocked': hit(55,0,.115,.19,'wood',-1); hit(50,.093,.154,.17,'wood',-1.5); break;
      case 'tick':
        hit(n === 10 ? 71 : n <= 2 ? 78 : 74,0,.103,n <= 2 ? .124 : .1,'wood');
        break;
      case 'penalty':
        hit(66,0,.135,.155,'wood',-3); hit(57,.068,.178,.159,'round',-2);
        break;
      case 'timeup':
        duck(.4); hit(74,0,.22,.137,'wood'); hit(69,.113,.29,.15,'silk');
        hit(62,.25,.52,.165,'round'); break;
      case 'match': duck(.23); run([69,74,78],.069,.55); hit(62,.131,.50,.12,'round'); break;
      case 'win':
        duck(.72); hit(50,0,1.16,.17,'round');
        run([62,66,69,74,78],.105,.69);hit(81,.63,1.03,.16,'sine');hit(74,.63,1.31,.15,'silk');break;
      case 'lose': duck(.36); hit(69,0,.42,.175,'round',-2);hit(64,.18,.67,.155,'silk',-2);break;
      case 'build': duck(.47);hit(50,0,.16,.17,'wood');hit(57,.115,.18,.17,'wood');run([62,69,71,78],.119,.66);break;
      case 'ribbon':
        snap(base,.135,1.18); snap(base+.047,.105,1.42);
        run([62,69,74,78],.091,.45,.118);
        hit(69,.414,.6,.083,'round');hit(81,.414,.65,.106,'silk');break;
      case 'pour':
        // A soft stream beneath little bubbles. The cup resonates higher as it fills.
        [0,.062,.112,.169,.209,.268,.324].forEach((dt,i) => {
          snap(base+dt,.062,.25+i*.02);
          hit([62,66,64,69,67,71,74][i],dt,.116,.079,'sine',7);
        });
        hit(81,.408,.38,.071,'sine'); break;
      case 'sweet':
        [0,.15,.25].forEach((dt,i) => {
          snap(base+dt,.091-i*.02,.32);
          note(sfxBus,base+dt,57+i*5,.227-i*.035,.153-i*.033,'round',10-i*2,.016);
        });
        break;
      case 'stamp':
        snap(base,.141,.67);hit(50,0,.145,.17,'wood',-3);
        hit(81,.111,.53,.099,'sine');hit(93,.112,.22,.024,'sine');break;
      case 'coin': hit(81,0,.18,.118,'sine');hit(86,.077,.36,.122,'wood');break;
      case 'hint': hit(74,0,.434,.14,'sine');hit(81,.105,.67,.113,'silk');break;
      case 'undo': run([74,69],.069,.28,.152);break;
      case 'order': duck(.29);run([69,71,74,81],.079,.53,.14);break;
      case 'meow': {
        const key = [72,68,74][n] || 72;
        const o = note(sfxBus,base,key,.50,.225,'voice',0,.078);
        o.frequency.exponentialRampToValueAtTime(freq(key+5),base+.09);
        o.frequency.exponentialRampToValueAtTime(freq(key+4),base+.154);
        o.frequency.exponentialRampToValueAtTime(freq(key-3),base+.354);break;
      }
      case 'photo': snap(base);snap(base+.101);hit(60,.017,.102,.135,'wood',-3);hit(76,.152,.24,.072,'sine');break;
      case 'restart': run([62,57,66],.067,.32,.135);break;
      case 'tap': default: hit(68,0,.103,.151,'wood',-1);break;
    }
  }

  function visibility() {
    if (!started || !ctx) return;
    if (quiet()) {
      sync();
      fade(musicBus,0,.004);fade(sfxBus,0,.004);stopVoices();
      if (ctx.state === 'running' && ctx.suspend) {
        try { Promise.resolve(ctx.suspend()).catch(() => {}); } catch (_) {}
      }
    } else {
      fade(sfxBus,enabledFx ? .78 : 0,.013);
      init();
    }
  }

  function background(hidden) {
    if (away===hidden) return;
    away=hidden;
    visibility();
  }
  w.Melody = {init,set,scene,fx,background};
})(window);
