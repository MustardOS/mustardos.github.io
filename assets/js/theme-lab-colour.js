(() => {
  "use strict";

  const lab = window.MULab;
  const clamp = (value, low, high) => Math.min(high, Math.max(low, value));

  function toLinear(value) {
    const part = value / 255;
    return part <= 0.04045 ? part / 12.92 : ((part + 0.055) / 1.055) ** 2.4;
  }

  function fromLinear(value) {
    return (value <= 0.0031308 ? value * 12.92 : 1.055 * value ** (1 / 2.4) - 0.055) * 255;
  }

  function parts(colour) {
    const [r, g, b] = lab.rgb(colour).map(toLinear);
    const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b);
    const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b);
    const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b);
    const light = 0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s;
    const one = 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s;
    const two = 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s;
    return { light, strength: Math.hypot(one, two), hue: Math.atan2(two, one) * 180 / Math.PI };
  }

  function mixed(light, strength, hue) {
    const one = strength * Math.cos(hue * Math.PI / 180);
    const two = strength * Math.sin(hue * Math.PI / 180);
    const l = (light + 0.3963377774 * one + 0.2158037573 * two) ** 3;
    const m = (light - 0.1055613458 * one - 0.0638541728 * two) ** 3;
    const s = (light - 0.0894841775 * one - 1.291485548 * two) ** 3;
    return [4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s, -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
      -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s];
  }

  function colour(light, strength, hue) {
    let channels = mixed(light, strength, hue);
    for (let step = 20; step >= 0 && channels.some(value => value < -0.001 || value > 1.001); step--) {
      channels = mixed(light, strength * step / 20, hue);
    }
    return channels.map(value => Math.round(clamp(fromLinear(clamp(value, 0, 1)), 0, 255)).toString(16).padStart(2, "0")).join("")
      .toUpperCase();
  }

  function mix(first, second, amount) {
    const [a, b] = [lab.rgb(first), lab.rgb(second)];
    return a.map((value, index) => Math.round(value + (b[index] - value) * amount).toString(16).padStart(2, "0")).join("").toUpperCase();
  }

  const contrast = (first, second) => lab.contrast(lab.rgb(first), lab.rgb(second));

  function readable(on) {
    const { hue, strength } = parts(on);
    const dark = colour(0.17, Math.min(strength, 0.03), hue);
    return contrast(dark, on) >= contrast("FFFFFF", on) ? dark : "FFFFFF";
  }

  function focusText(style, highlight, background, text) {
    if (style === "filled" || style === "faded") return readable(highlight);
    if (style === "soft") return text;
    return contrast(highlight, background) >= 4.5 ? highlight : text;
  }

  function highlightStyle(v) {
    const alpha = Number(v["list.LIST_FOCUS_BACKGROUND_ALPHA"]);
    const side = Number(v["list.LIST_FOCUS_INDICATOR_ALPHA"]) && Number(v["list.LIST_FOCUS_BORDER_WIDTH"])
      ? Number(v["list.LIST_FOCUS_BORDER_SIDE"]) : 0;
    if (alpha >= 200) return Number(v["list.LIST_FOCUS_GRADIENT_DIRECTION"]) && Number(v["list.LIST_FOCUS_GRADIENT_START"]) < 255 ? "faded" : "filled";
    if (alpha > 10) return side === 4 ? "side" : "soft";
    return { 15: "outline", 4: "side", 1: "underline", 0: "text" }[side] || "outline";
  }

  function palette({ background, bottom, highlight, text }) {
    const dark = parts(background).light < 0.6;
    const box = dark ? mix(background, text, 0.08) : mix(background, "FFFFFF", 0.55);
    const bar = dark ? mix(bottom, "000000", 0.25) : mix(bottom, text, 0.08);
    return {
      highlight, highlight_text: readable(highlight), highlight_shadow: mix(highlight, dark ? "000000" : "FFFFFF", 0.35),
      background, background_bottom: bottom, text, text_shadow: dark ? mix(bottom, "000000", 0.6) : mix(bottom, "FFFFFF", 0.5),
      glyphs: text, border: mix(background, highlight, 0.4), header_background: bar, header_text: text, status_icons: text,
      footer_background: bar, footer_text: text, dialogue_background: box, dialogue_text: text, help_background: box,
      help_text: text, keyboard_background: box, keyboard_text: text, progress_bar: highlight
    };
  }

  lab.colour = { parts, colour, mix, contrast, readable, focusText, highlightStyle, palette };
})();
