(() => {
  "use strict";

  const { make, showToast, t } = window.MU;
  const lab = window.MULab;
  const FOLDER = "/tour/assets/glyphs/";
  const PAGE = 120;
  let library = null;

  async function load() {
    if (library) return library;
    const response = await fetch("/assets/data/glyph-library.json");
    if (!response.ok) throw new Error(t("The MustardOS glyphs could not be loaded"));
    library = await response.json();
    return library;
  }

  lab.pickGlyph = async (screen, glyph, status) => {
    let entries;
    try {
      entries = await load();
    } catch (error) {
      showToast(error.message, "bad");
      return;
    }

    const dialog = make("dialog", "studio-library");
    const search = make("input");
    search.type = "search";
    search.placeholder = t("Search the MustardOS glyphs");
    search.setAttribute("aria-label", t("Search the MustardOS glyphs"));
    const grid = make("div", "studio-library-grid");
    const more = make("button", "btn", t("Show More"));
    more.type = "button";
    const close = make("button", "btn", t("Cancel"));
    close.type = "button";
    close.addEventListener("click", () => dialog.close());
    let shown = PAGE;

    const choose = async path => {
      dialog.close();
      const name = path.replace(/^mux/, "").replace(/\//g, "-");
      status.textContent = t("Replacing %s...", glyph.name);
      const response = await fetch(`${FOLDER}${path}`).catch(() => null);
      if (!response || !response.ok) {
        status.textContent = t("The glyph could not be replaced");
        return;
      }
      const file = new File([await response.blob()], name, { type: "image/svg+xml" });
      if (!(await lab.sendLabFiles([file], status, "glyph"))) return;
      await lab.applyAll([["action=glyph", `screen=${screen}`, `glyph=${glyph.name}`, `source=${name}`]], status, t("Glyph replaced"));
    };

    const paint = () => {
      const words = search.value.trim().toLowerCase().split(/\s+/).filter(Boolean);
      const found = entries.filter(([, names]) => words.every(word => names.includes(word)));
      grid.replaceChildren(...found.slice(0, shown).map(([path]) => {
        const name = path.split("/").pop().replace(/\.svg$/, "");
        const button = make("button", "studio-library-glyph");
        button.type = "button";
        button.title = name;
        button.setAttribute("aria-label", name);
        const icon = make("span", "studio-glyph-icon");
        icon.style.maskImage = icon.style.webkitMaskImage = `url("${FOLDER}${path}")`;
        button.append(icon);
        button.addEventListener("click", () => choose(path));
        return button;
      }));
      if (!found.length) grid.replaceChildren(make("p", "note", t("No glyphs match that search.")));
      more.hidden = found.length <= shown;
    };

    search.addEventListener("input", () => {
      shown = PAGE;
      paint();
    });
    more.addEventListener("click", () => {
      shown += PAGE;
      paint();
    });
    const foot = make("div", "studio-actions");
    foot.append(more, close);
    dialog.append(make("h2", "", t("Glyph for %s", glyph.name)), search, grid, foot);
    dialog.addEventListener("close", () => dialog.remove());
    dialog.addEventListener("click", event => {
      if (event.target === dialog) dialog.close();
    });
    document.getElementById("view-studio").append(dialog);
    paint();
    dialog.showModal();
    search.focus();
  };
})();
