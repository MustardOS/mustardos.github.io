(() => {
  "use strict";

  const { make, t } = window.MU;
  const lab = window.MULab;
  const RATE = 44100;
  const SETS = [["soft", "Soft"], ["chime", "Chime"], ["retro", "Retro"], ["click", "Click"], ["bubble", "Bubble"], ["wood", "Wood"]];
  const PITCHES = [["0.75", "Low"], ["1", "Normal"], ["1.33", "High"]];
  const LEVELS = [["0.25", "Quiet"], ["0.45", "Normal"], ["0.7", "Loud"]];
  const NOTES = {
    navigate: [[0, 1]], option: [[0, 1.5]], keypress: [[0, 1.2]], confirm: [[0, 1], [0.07, 1.5]], back: [[0, 1.5], [0.07, 1]],
    error: [[0, 0.6], [0.11, 0.5]], info_open: [[0, 1], [0.05, 1.25], [0.1, 1.5]], info_close: [[0, 1.5], [0.05, 1.25], [0.1, 1]],
    startup: [[0, 1], [0.14, 1.25], [0.28, 1.5], [0.42, 2, 3]], reboot: [[0, 1.5], [0.14, 1], [0.28, 1.5, 2]],
    shutdown: [[0, 2], [0.14, 1.5], [0.28, 1.25], [0.42, 1, 3]]
  };
  const VOICES = {
    soft: { base: 520, length: 0.09, wave: "sine", attack: 0.006 },
    chime: { base: 780, length: 0.32, wave: "sine", attack: 0.002, over: [[2.76, 0.35, 0.5], [5.4, 0.15, 0.25]] },
    retro: { base: 392, length: 0.07, wave: "square", attack: 0.001, gain: 0.45, flat: true },
    click: { base: 1700, length: 0.018, wave: "triangle", attack: 0.0005, slide: 0.4 },
    bubble: { base: 380, length: 0.08, wave: "sine", attack: 0.004, slide: 1.9 },
    wood: { base: 880, length: 0.045, wave: "triangle", attack: 0.0005, slide: 0.8, over: [[2.4, 0.4, 0.4]] }
  };
  const LISTEN = ["navigate", "navigate", "option", "confirm", "info_open", "info_close", "back", "error"];

  const design = { set: "soft", pitch: "1", level: "0.45" };
  const player = new Audio();

  async function render(slot) {
    const voice = VOICES[design.set];
    const notes = NOTES[slot];
    const last = notes[notes.length - 1];
    const seconds = last[0] + voice.length * (last[2] || 1) + 0.06;
    const audio = new OfflineAudioContext(1, Math.ceil(seconds * RATE), RATE);
    notes.forEach(([at, step, longer = 1]) => {
      const length = voice.length * longer;
      [[1, 1, 1], ...(voice.over || [])].forEach(([ratio, amount, share]) => {
        const tone = audio.createOscillator();
        const level = audio.createGain();
        const hertz = voice.base * step * ratio * Number(design.pitch);
        const peak = Number(design.level) * amount * (voice.gain || 1);
        const end = at + voice.attack + length * share;
        tone.type = voice.wave;
        tone.frequency.setValueAtTime(hertz, at);
        if (voice.slide) tone.frequency.exponentialRampToValueAtTime(hertz * voice.slide, end);
        level.gain.setValueAtTime(0, at);
        level.gain.linearRampToValueAtTime(peak, at + voice.attack);
        if (voice.flat) level.gain.setValueAtTime(peak, at + voice.attack + (end - at - voice.attack) * 0.6);
        level.gain.exponentialRampToValueAtTime(0.0001, end);
        tone.connect(level).connect(audio.destination);
        tone.start(at);
        tone.stop(end);
      });
    });
    return wav((await audio.startRendering()).getChannelData(0));
  }

  function wav(samples) {
    const view = new DataView(new ArrayBuffer(44 + samples.length * 2));
    const word = (at, text) => [...text].forEach((letter, index) => view.setUint8(at + index, letter.charCodeAt(0)));
    word(0, "RIFF");
    view.setUint32(4, 36 + samples.length * 2, true);
    word(8, "WAVEfmt ");
    view.setUint32(16, 16, true);
    view.setUint16(20, 1, true);
    view.setUint16(22, 1, true);
    view.setUint32(24, RATE, true);
    view.setUint32(28, RATE * 2, true);
    view.setUint16(32, 2, true);
    view.setUint16(34, 16, true);
    word(36, "data");
    view.setUint32(40, samples.length * 2, true);
    samples.forEach((value, index) => view.setInt16(44 + index * 2, Math.round(Math.max(-1, Math.min(1, value)) * 32767), true));
    return new Blob([view.buffer], { type: "audio/wav" });
  }

  async function play(blob) {
    URL.revokeObjectURL(player.src);
    player.src = URL.createObjectURL(blob);
    await player.play();
    await new Promise(resolve => {
      player.onended = resolve;
      setTimeout(resolve, 2500);
    });
  }

  lab.add("media", () => {
    const { box, rows } = lab.section("Make a Sound Set",
      "Every menu sound at once, made to match each other. You can still change any single sound below.");
    const status = make("p", "note");
    [["Set", "set", SETS], ["Pitch", "pitch", PITCHES], ["Volume", "level", LEVELS]].forEach(([label, key, options]) => {
      rows.append(lab.row(label, lab.choice(options, design[key], value => { design[key] = value; })));
    });

    const listen = async button => {
      button.disabled = true;
      try {
        for (const slot of LISTEN) {
          await play(await render(slot));
          await new Promise(resolve => setTimeout(resolve, 160));
        }
      } catch (error) {
        status.textContent = t("This browser could not play the sounds");
      }
      button.disabled = false;
    };

    const save = async button => {
      button.disabled = true;
      status.textContent = t("Making the sounds...");
      const slots = Object.keys(NOTES);
      const files = await Promise.all(slots.map(async slot =>
        new File([await render(slot)], `${design.set}-${slot}.wav`, { type: "audio/wav" })));
      if (await lab.sendLabFiles(files, status, "media")) {
        await lab.applyAll(slots.map(slot => ["action=media", `slot=${slot}`, `source=${design.set}-${slot}.wav`]), status,
          t("Sound set saved"));
      }
      button.disabled = false;
    };

    const actions = make("div", "studio-actions");
    actions.append(lab.action("Use This Set", save, true), lab.action("Listen", listen));
    box.append(actions, status);
  });

  lab.sounds = { render, SETS, NOTES, design };
})();
