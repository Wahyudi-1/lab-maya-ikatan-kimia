/* ==========================================================================
   LabAudio - Efek Suara Sintetis Offline (Web Audio API)
   0 KB file eksternal | Aman lintas browser (Chrome 64+ / Safari 12+)
   ========================================================================== */
(function (global) {
  "use strict";

  var ctx = null;
  var muted = false;

  function ensureContext() {
    if (muted) return null;
    try {
      if (!ctx) {
        var AC = global.AudioContext || global.webkitAudioContext;
        if (!AC) return null;
        ctx = new AC();
      }
      if (ctx.state === "suspended" && typeof ctx.resume === "function") {
        var res = ctx.resume();
        if (res && typeof res.catch === "function") {
          res.catch(function () {});
        }
      }
      return ctx;
    } catch (err) {
      return null;
    }
  }

  function playTone(freq, duration, type, gainVal, delaySec) {
    var audio = ensureContext();
    if (!audio) return;
    try {
      var now = audio.currentTime + (delaySec || 0);
      var dur = duration || 0.12;
      var osc = audio.createOscillator();
      var gain = audio.createGain();
      osc.type = type || "sine";
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(Math.max(0.001, gainVal || 0.06), now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + dur);
      osc.connect(gain);
      gain.connect(audio.destination);
      osc.start(now);
      osc.stop(now + dur + 0.01);
    } catch (err) {}
  }

  function playCrack() {
    var audio = ensureContext();
    if (!audio) return;
    try {
      var dur = 0.14;
      var sampleCount = Math.floor(audio.sampleRate * dur);
      var buffer = audio.createBuffer(1, sampleCount, audio.sampleRate);
      var data = buffer.getChannelData(0);
      for (var i = 0; i < sampleCount; i++) {
        var env = Math.pow(1 - i / sampleCount, 2.2);
        data[i] = (Math.random() * 2 - 1) * env * 0.5;
      }
      var src = audio.createBufferSource();
      src.buffer = buffer;
      var filter = audio.createBiquadFilter();
      filter.type = "bandpass";
      filter.frequency.value = 1400;
      filter.Q.value = 0.8;
      var gain = audio.createGain();
      gain.gain.value = 0.14;
      src.connect(filter);
      filter.connect(gain);
      gain.connect(audio.destination);
      src.start();
    } catch (err) {}
  }

  function play(kind) {
    if (muted) return;
    if (kind === "click") {
      playTone(540, 0.055, "triangle", 0.045, 0);
    } else if (kind === "pop") {
      playTone(680, 0.075, "sine", 0.055, 0);
    } else if (kind === "transfer") {
      playTone(440, 0.09, "sine", 0.055, 0);
      playTone(660, 0.12, "sine", 0.055, 0.07);
      playTone(880, 0.14, "triangle", 0.05, 0.14);
    } else if (kind === "crack") {
      playCrack();
      playTone(170, 0.12, "sawtooth", 0.04, 0.02);
    } else if (kind === "record") {
      playTone(587.33, 0.08, "sine", 0.055, 0);
      playTone(880, 0.14, "sine", 0.06, 0.08);
    } else if (kind === "correct") {
      playTone(523.25, 0.1, "sine", 0.065, 0);
      playTone(659.25, 0.16, "sine", 0.065, 0.09);
    } else if (kind === "wrong") {
      playTone(230, 0.16, "sawtooth", 0.045, 0);
      playTone(185, 0.2, "sawtooth", 0.035, 0.08);
    } else if (kind === "complete") {
      playTone(523.25, 0.14, "triangle", 0.055, 0);
      playTone(659.25, 0.14, "triangle", 0.055, 0.11);
      playTone(783.99, 0.22, "triangle", 0.06, 0.22);
    }
  }

  function setMuted(val) {
    muted = Boolean(val);
  }

  function isMuted() {
    return muted;
  }

  function toggleMute() {
    muted = !muted;
    if (!muted) {
      play("click");
    }
    return muted;
  }

  global.LabAudio = {
    play: play,
    setMuted: setMuted,
    isMuted: isMuted,
    toggleMute: toggleMute
  };
})(window);
