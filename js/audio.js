/* =========================================================
   EVOLUTION OF A WARRIOR — audio sintetizado
   No hay archivos de sonido en el material original, así que
   los efectos se generan con Web Audio API (8-bit style).
   ========================================================= */
window.EOWAudio = (function () {
  "use strict";

  let ctx = null;
  let master = null;
  let enabled = true;

  function init() {
    if (ctx) {
      if (ctx.state === "suspended") ctx.resume();
      return;
    }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    ctx = new AC();
    master = ctx.createGain();
    master.gain.value = 0.22;
    master.connect(ctx.destination);
  }

  function now() {
    return ctx ? ctx.currentTime : 0;
  }

  function tone(opts) {
    if (!enabled || !ctx) return;
    const t0 = now() + (opts.delay || 0);
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = opts.type || "square";
    osc.frequency.setValueAtTime(opts.freq, t0);
    if (opts.endFreq) {
      osc.frequency.exponentialRampToValueAtTime(
        Math.max(30, opts.endFreq),
        t0 + opts.dur
      );
    }
    const vol = opts.gain == null ? 0.14 : opts.gain;
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(vol, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + opts.dur);
    osc.connect(gain);
    gain.connect(master);
    osc.start(t0);
    osc.stop(t0 + opts.dur + 0.03);
  }

  function noise(dur, vol, filterFreq) {
    if (!enabled || !ctx) return;
    const t0 = now();
    const len = Math.floor(ctx.sampleRate * dur);
    const buffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < len; i++) {
      data[i] = (Math.random() * 2 - 1) * (1 - i / len);
    }
    const src = ctx.createBufferSource();
    src.buffer = buffer;
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.value = filterFreq || 900;
    filter.Q.value = 0.9;
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(vol || 0.18, t0);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    src.connect(filter);
    filter.connect(gain);
    gain.connect(master);
    src.start(t0);
  }

  const SFX = {
    click() {
      tone({ freq: 460, endFreq: 620, dur: 0.07, gain: 0.07 });
    },
    start() {
      tone({ freq: 330, dur: 0.12, gain: 0.12 });
      tone({ freq: 440, dur: 0.12, gain: 0.12, delay: 0.12 });
      tone({ freq: 660, dur: 0.22, gain: 0.14, delay: 0.24 });
    },
    catchFish() {
      tone({ freq: 620, endFreq: 900, dur: 0.09, gain: 0.12 });
      tone({ freq: 980, endFreq: 1240, dur: 0.12, gain: 0.09, delay: 0.07 });
      noise(0.09, 0.08, 1500);
    },
    eat() {
      noise(0.1, 0.16, 600);
      tone({ freq: 220, endFreq: 140, dur: 0.1, gain: 0.1 });
      tone({ freq: 180, endFreq: 110, dur: 0.08, gain: 0.08, delay: 0.1 });
    },
    heal() {
      tone({ freq: 520, endFreq: 780, dur: 0.18, gain: 0.11, type: "triangle" });
      tone({ freq: 780, endFreq: 1040, dur: 0.22, gain: 0.09, delay: 0.12, type: "triangle" });
    },
    hurt() {
      tone({ freq: 170, endFreq: 60, dur: 0.26, gain: 0.17, type: "sawtooth" });
      noise(0.16, 0.12, 300);
    },
    sleep() {
      tone({ freq: 440, endFreq: 330, dur: 0.3, gain: 0.08, type: "triangle" });
      tone({ freq: 330, endFreq: 220, dur: 0.4, gain: 0.07, delay: 0.2, type: "triangle" });
    },
    wake() {
      tone({ freq: 330, endFreq: 520, dur: 0.18, gain: 0.09, type: "triangle" });
      tone({ freq: 520, endFreq: 780, dur: 0.26, gain: 0.1, delay: 0.14, type: "triangle" });
    },
    evolve() {
      [392, 523, 659, 784, 1046].forEach((f, i) => {
        tone({ freq: f, dur: 0.3, gain: 0.1, delay: i * 0.13, type: "square" });
        tone({ freq: f * 2, dur: 0.22, gain: 0.04, delay: i * 0.13, type: "triangle" });
      });
      noise(0.6, 0.05, 2000);
    },
    predator() {
      tone({ freq: 120, endFreq: 60, dur: 0.35, gain: 0.14, type: "sawtooth" });
    },
    fail() {
      tone({ freq: 300, endFreq: 120, dur: 0.5, gain: 0.14, type: "square" });
      tone({ freq: 200, endFreq: 80, dur: 0.6, gain: 0.1, delay: 0.2, type: "sawtooth" });
    },
    levelPoint() {
      tone({ freq: 740, endFreq: 880, dur: 0.08, gain: 0.06, type: "square" });
    },
  };

  return {
    init,
    sfx: SFX,
    setEnabled(value) {
      enabled = !!value;
      if (master) master.gain.value = enabled ? 0.22 : 0;
    },
    isEnabled() {
      return enabled;
    },
  };
})();
