(() => {
  "use strict";

  const { make, t } = window.MU;
  const lab = window.MULab;
  const FILES = [["glyphs", "Glyphs"], ["fonts", "Fonts"], ["wallpapers", "Wallpapers and Screens"], ["sounds", "Sounds"],
    ["music", "Music"], ["overlays", "Overlays"], ["boxart", "Box Art"]];
  const PAINT = /_ALPHA$|_ALPHA_FOCUS$|GRADIENT|_SHADOW_(COLOUR|ALPHA)/;
  const NEVER = /^misc\.(MENU_STYLE|MENU_STYLE_NAME|CONTENT_WIDTH)$/;

  let donor = null;

  function dimensions() {
    const { lab: state, target } = lab.state();
    if (target) return [target];
    if (window.MU.offline) return state.dims.length ? state.dims : [""];
    return [state.dims.includes(state.devicedim) ? state.devicedim : ""];
  }

  async function own(dim) {
    if (!window.MU.offline) return lab.readValues("");
    window.MUOffline.view(dim);
    const values = window.MUOffline.values("");
    window.MUOffline.view(lab.state().target);
    return values;
  }

  async function changes(kind) {
    const lines = [];
    const missed = [];
    const [first, ...others] = dimensions();
    const { target } = lab.state();
    const copy = async (dim, colours, prefix) => {
      const [{ fields, dim: found }, mine] = [window.MUOffline.donorValues(dim), await own(dim)];
      if (!mine) throw new Error(t("The theme's settings could not be read"));
      if (!colours && dim && found !== dim) {
        missed.push(dim);
        return;
      }
      fields.forEach(([section, key, type, , , value]) => {
        const name = `${section}.${key}`;
        const paint = type === "hex" || PAINT.test(key);
        if (paint !== colours || NEVER.test(name) || value === "" || String(value) === String(mine[name])) return;
        lines.push(`set=${prefix}${name}:${value}`);
      });
    };
    if (kind === "colours") {
      await copy(first, true, "");
      return lines;
    }
    for (const dim of [first, ...others]) await copy(dim, false, target ? "" : `${dim}/`);
    if (missed.length > others.length) throw new Error(t("%s has no layout for the resolutions in your theme", donor.name));
    return lines;
  }

  lab.add("start", () => {
    const { box, rows } = lab.section("Copy From Another Theme", window.MU.offline
      ? "Open another theme's package and copy the parts you like into yours. The other theme is not changed."
      : "Open another theme's package and copy its colours or its layout into yours. The other theme is not changed.");
    rows.remove();
    const status = make("p", "note");
    const picker = make("input");
    picker.type = "file";
    picker.accept = ".muxthm,.zip";
    picker.hidden = true;
    const checks = make("div", "studio-checks");
    const boxes = new Map();

    const copy = lab.action("Copy These Parts", async () => {
      const chosen = [...boxes].filter(([, input]) => input.checked).map(([name]) => name);
      if (!chosen.length) {
        status.textContent = t("Choose at least one part");
        return;
      }
      copy.disabled = true;
      try {
        const requests = [];
        for (const kind of ["colours", "layout"].filter(name => chosen.includes(name))) {
          lab.split(await changes(kind)).filter(part => part.length)
            .forEach(part => requests.push(["action=batch", "screen=", `shared=${kind === "layout" ? 1 : 0}`, ...part]));
        }
        chosen.filter(name => name !== "colours" && name !== "layout").forEach(name => requests.push(["action=parts", `name=${name}`]));
        if (requests.length) await lab.applyAll(requests, status, t("Copied from %s", donor.name));
        else status.textContent = t("Your theme already matches those parts");
      } catch (error) {
        status.textContent = error.message;
      }
      copy.disabled = false;
    }, true);

    const paint = () => {
      checks.replaceChildren();
      boxes.clear();
      copy.hidden = checks.hidden = !donor;
      if (!donor) return;
      const parts = [["colours", "Colours"], ["layout", "Layout"],
        ...(window.MU.offline ? FILES.filter(([name]) => donor.parts.includes(name)) : [])];
      parts.forEach(([name, label]) => {
        const line = make("label");
        const input = make("input");
        input.type = "checkbox";
        boxes.set(name, input);
        line.append(input, ` ${t(label)}`);
        checks.append(line);
      });
    };

    picker.addEventListener("change", async () => {
      const [file] = picker.files;
      picker.value = "";
      if (!file) return;
      status.textContent = t("Opening %s...", file.name);
      try {
        donor = { name: file.name.replace(/\.(muxthm|zip)$/i, ""), parts: await window.MUOffline.openDonor(file) };
        status.textContent = t("Choose the parts to copy from %s", donor.name);
      } catch (error) {
        donor = null;
        status.textContent = t("That theme package could not be opened");
      }
      paint();
    });

    const actions = make("div", "studio-actions");
    actions.append(copy, lab.action("Open Theme Package", () => picker.click()), picker);
    box.append(checks, actions, status);
    if (donor) status.textContent = t("Choose the parts to copy from %s", donor.name);
    paint();
  });
})();
