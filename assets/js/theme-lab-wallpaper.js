(() => {
  "use strict";

  const { make, t } = window.MU;
  const lab = window.MULab;
  const { mix } = lab.colour;

  const PATTERNS = [["fade", "Two Colour Fade"], ["glow", "Glow"], ["stripes", "Stripes"], ["checks", "Checks"],
    ["dots", "Dots"], ["grid", "Grid Lines"], ["waves", "Waves"], ["triangles", "Triangles"], ["rings", "Rings"],
    ["picture", "Your Picture"]];
  const PLACES = [["default", "Every Screen"], ...lab.WALL_SLOTS, ["bootlogo", "Boot Logo"], ["reboot", "Reboot Screen"],
    ["shutdown", "Shutdown Screen"], ["screensaver", "Screensaver"], ["kiosk", "Kiosk Screen"]];

  const design = { pattern: "waves", first: "", second: "", size: 40, angle: 30, strength: 60, blur: 0, darken: 30, tint: 0,
    grain: 0, seed: 7, place: "default", image: null };

  function random(seed) {
    let state = seed;
    return () => {
      state = (state * 1664525 + 1013904223) >>> 0;
      return state / 4294967296;
    };
  }

  function turned(ctx, width, height, angle, draw) {
    const reach = Math.hypot(width, height) / 2;
    ctx.save();
    ctx.translate(width / 2, height / 2);
    ctx.rotate(angle * Math.PI / 180);
    draw(reach);
    ctx.restore();
  }

  function fade(ctx, width, height, angle, from, to) {
    const turn = angle * Math.PI / 180;
    const reach = (Math.abs(Math.sin(turn)) * width + Math.abs(Math.cos(turn)) * height) / 2;
    const [x, y] = [Math.sin(turn) * reach, Math.cos(turn) * reach];
    const paint = ctx.createLinearGradient(width / 2 - x, height / 2 - y, width / 2 + x, height / 2 + y);
    paint.addColorStop(0, from);
    paint.addColorStop(1, to);
    ctx.fillStyle = paint;
    ctx.fillRect(0, 0, width, height);
  }

  const DRAW = {
    fade: (ctx, w, h, { angle, first, blended }) => fade(ctx, w, h, angle, first, blended),
    glow: (ctx, w, h, { step, blended, clear, angle }) => {
      const turn = angle * Math.PI / 180;
      const [x, y] = [w / 2 + Math.sin(turn) * w * 0.3, h / 2 - Math.cos(turn) * h * 0.3];
      const paint = ctx.createRadialGradient(x, y, 0, x, y, step * 5);
      paint.addColorStop(0, blended);
      paint.addColorStop(1, clear);
      ctx.fillStyle = paint;
      ctx.fillRect(0, 0, w, h);
    },
    stripes: (ctx, w, h, { step, angle }) => turned(ctx, w, h, angle, reach => {
      for (let y = -Math.ceil(reach / step) * step; y < reach; y += step) ctx.fillRect(-reach, y, reach * 2, step / 2);
    }),
    checks: (ctx, w, h, { step, angle }) => turned(ctx, w, h, angle, reach => {
      const count = Math.ceil(reach / step);
      for (let y = -count; y < count; y++) {
        for (let x = -count; x < count; x++) if ((x + y) & 1) ctx.fillRect(x * step, y * step, step + 0.5, step + 0.5);
      }
    }),
    dots: (ctx, w, h, { step, angle }) => turned(ctx, w, h, angle, reach => {
      const count = Math.ceil(reach / step);
      ctx.beginPath();
      for (let y = -count; y <= count; y++) {
        for (let x = -count; x <= count; x++) {
          const at = [(x + (y & 1 ? 0.5 : 0)) * step, y * step];
          ctx.moveTo(at[0] + step * 0.22, at[1]);
          ctx.arc(at[0], at[1], step * 0.22, 0, Math.PI * 2);
        }
      }
      ctx.fill();
    }),
    grid: (ctx, w, h, { step, angle, thin }) => turned(ctx, w, h, angle, reach => {
      for (let at = -Math.ceil(reach / step) * step; at < reach; at += step) {
        ctx.fillRect(-reach, at, reach * 2, thin);
        ctx.fillRect(at, -reach, thin, reach * 2);
      }
    }),
    waves: (ctx, w, h, { step, angle, scale }) => {
      const bands = 5;
      const rise = step * 0.6;
      ctx.globalAlpha /= 2.4;
      for (let band = 0; band < bands; band++) {
        const base = h * (0.35 + band * 0.15);
        ctx.beginPath();
        ctx.moveTo(0, h);
        for (let x = 0; x <= w + 4; x += 4) {
          const at = x / (step * (4 + band * 0.7)) + band * 1.7 + angle / 30;
          ctx.lineTo(x, base + Math.sin(at) * rise + Math.sin(at * 0.47 + band) * rise * 0.6 + scale);
        }
        ctx.lineTo(w, h);
        ctx.fill();
      }
    },
    triangles: (ctx, w, h, { step, seed }) => {
      const next = random(seed);
      const strong = ctx.globalAlpha;
      const high = step * 0.866;
      for (let row = -1; row * high < h + high; row++) {
        for (let half = -2; half * step / 2 < w + step; half++) {
          const up = (half + row) & 1;
          const [x, y] = [half * step / 2, row * high];
          ctx.globalAlpha = strong * next();
          ctx.beginPath();
          ctx.moveTo(x, up ? y + high : y);
          ctx.lineTo(x + step, up ? y + high : y);
          ctx.lineTo(x + step / 2, up ? y : y + high);
          ctx.fill();
        }
      }
    },
    rings: (ctx, w, h, { step, angle }) => {
      const turn = angle * Math.PI / 180;
      const [x, y] = [w / 2 + Math.sin(turn) * w / 2, h / 2 + Math.cos(turn) * h / 2];
      ctx.lineWidth = step / 2;
      for (let radius = step / 2; radius < Math.hypot(w, h) * 1.1; radius += step) {
        ctx.beginPath();
        ctx.arc(x, y, radius, 0, Math.PI * 2);
        ctx.stroke();
      }
    }
  };

  function cover(ctx, image, width, height, blur) {
    const room = blur * 2;
    const scale = Math.max((width + room * 2) / image.naturalWidth, (height + room * 2) / image.naturalHeight);
    const [w, h] = [image.naturalWidth * scale, image.naturalHeight * scale];
    ctx.filter = blur ? `blur(${blur}px)` : "none";
    ctx.drawImage(image, (width - w) / 2, (height - h) / 2, w, h);
    ctx.filter = "none";
  }

  function draw(canvas, width, height) {
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext("2d");
    const scale = Math.min(width / 640, height / 480);
    const first = `#${design.first}`;
    ctx.fillStyle = first;
    ctx.fillRect(0, 0, width, height);

    if (design.pattern === "picture") {
      if (design.image) cover(ctx, design.image, width, height, design.blur / 5 * scale);
      ctx.fillStyle = first;
      ctx.globalAlpha = design.tint / 100;
      ctx.fillRect(0, 0, width, height);
      ctx.fillStyle = "#000";
      ctx.globalAlpha = design.darken / 100;
      ctx.fillRect(0, 0, width, height);
    } else {
      const amount = design.strength / 100;
      const step = (12 + design.size * 1.4) * scale;
      ctx.fillStyle = ctx.strokeStyle = `#${design.second}`;
      if (design.pattern !== "fade" && design.pattern !== "glow") ctx.globalAlpha = amount;
      DRAW[design.pattern](ctx, width, height, { step, scale, first, angle: design.angle, seed: design.seed,
        thin: Math.max(1, scale * 1.5), blended: `#${mix(design.first, design.second, amount)}`,
        clear: `rgb(${lab.rgb(design.first).join(" ")} / 0)` });
    }
    ctx.globalAlpha = 1;

    if (design.grain) {
      const pixels = ctx.getImageData(0, 0, width, height);
      const next = random(design.seed + 99);
      for (let at = 0; at < pixels.data.length; at += 4) {
        const noise = (next() - 0.5) * design.grain * 0.6;
        for (let channel = 0; channel < 3; channel++) pixels.data[at + channel] += noise;
      }
      ctx.putImageData(pixels, 0, 0);
    }
  }

  function largest() {
    const { lab: state, target } = lab.state();
    const dims = [target, state.devicedim, ...state.dims].filter(dim => /^\d+x\d+$/.test(dim || ""))
      .map(dim => dim.split("x").map(Number)).sort((a, b) => b[0] * b[1] - a[0] * a[1]);
    return target ? target.split("x").map(Number) : dims[0] || [640, 480];
  }

  async function open(file) {
    const url = URL.createObjectURL(file);
    try {
      const image = new Image();
      image.src = url;
      await image.decode();
      return image;
    } catch (error) {
      return null;
    }
  }

  lab.add("wallpapers", () => {
    const { colours, lab: state, editable } = lab.state();
    if (!design.first) {
      design.first = lab.hex(colours.background) || "101010";
      design.second = lab.hex(colours.highlight) || "F7C518";
    }
    const { box, rows } = lab.section("Make a Wallpaper",
      "Draw a wallpaper from two colours, or soften one of your own pictures so the text over it stays easy to read.");
    const status = make("p", "note");
    const [width, height] = largest();
    const sample = make("canvas", "studio-wall");
    sample.setAttribute("role", "img");
    sample.setAttribute("aria-label", t("The wallpaper you are making"));
    const paint = () => draw(sample, 480, Math.round(480 * height / width));

    const slider = (label, key, low, high) => {
      const input = make("input");
      input.type = "range";
      input.min = String(low);
      input.max = String(high);
      input.value = String(design[key]);
      input.disabled = !editable;
      input.addEventListener("input", () => {
        design[key] = Number(input.value);
        paint();
      });
      return lab.row(label, input);
    };
    const picked = (label, key) => lab.row(label, lab.colourField(design[key], value => {
      design[key] = value;
      paint();
    }));

    const picker = make("input");
    picker.type = "file";
    picker.accept = "image/*";
    picker.hidden = true;
    picker.addEventListener("change", async () => {
      const [file] = picker.files;
      picker.value = "";
      const image = file && await open(file);
      if (!image) {
        if (file) status.textContent = t("That picture could not be read");
        return;
      }
      design.image = image;
      design.pattern = "picture";
      controls();
    });

    const pattern = lab.choice(PATTERNS, design.pattern, value => {
      if (value === "picture" && !design.image) {
        pattern.value = design.pattern;
        picker.click();
        return;
      }
      design.pattern = value;
      controls();
    });

    function controls() {
      pattern.value = design.pattern;
      const shaped = !["fade", "picture"].includes(design.pattern);
      rows.replaceChildren(lab.row("Pattern", pattern), ...(design.pattern === "picture"
        ? [slider("Blur", "blur", 0, 100), slider("Darken", "darken", 0, 90), slider("Tint", "tint", 0, 90), picked("Tint Colour", "first")]
        : [picked("First Colour", "first"), picked("Second Colour", "second"), slider("Strength", "strength", 5, 100),
          ...(shaped ? [slider("Size", "size", 0, 100)] : []),
          ...(design.pattern === "triangles" ? [] : [slider("Direction", "angle", 0, 180)])]),
      slider("Grain", "grain", 0, 100));
      paint();
    }

    const shuffle = () => {
      const list = PATTERNS.slice(0, -1);
      design.pattern = list[Math.floor(Math.random() * list.length)][0];
      design.size = Math.round(Math.random() * 90 + 5);
      design.angle = Math.round(Math.random() * 12) * 15;
      design.strength = Math.round(Math.random() * 60 + 20);
      design.seed = Math.floor(Math.random() * 1e9);
      controls();
    };

    const save = async button => {
      button.disabled = true;
      status.textContent = t("Drawing...");
      const canvas = document.createElement("canvas");
      draw(canvas, width, height);
      const blob = await new Promise(resolve => canvas.toBlob(resolve, "image/png"));
      let count = 1;
      while (state.files.includes(`made-${count}.png`)) count++;
      const name = `made-${count}.png`;
      if (await lab.sendLabFiles([new File([blob], name, { type: "image/png" })], status)) {
        await lab.applyAll([["action=wall", `slot=${design.place}`, `source=${name}`]], status, t("Wallpaper set"));
      }
      button.disabled = false;
    };

    const place = lab.choice(PLACES, design.place, value => { design.place = value; });
    const actions = make("div", "studio-actions");
    actions.append(lab.action("Use This Wallpaper", save, true), lab.action("Shuffle", shuffle),
      lab.action("Choose a Picture", () => picker.click()), picker);
    const wrap = make("div", "studio-maker");
    const side = make("div", "studio-maker-side");
    side.append(rows, lab.row("Use It For", place), actions, status);
    wrap.append(sample, side);
    box.append(wrap);
    controls();
  });

  lab.wallpaper = { design, draw, PATTERNS };
})();
