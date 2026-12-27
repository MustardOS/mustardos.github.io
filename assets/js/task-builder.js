(() => {
  "use strict";
  const $ = id => document.getElementById(`task-${id}`);
  const {saveFile, statusLine} = window.MUPage;
  const setStatus = statusLine("task-status");
  const STORE = "task-builder";
  const EXAMPLES = {
    count: {
      name: "Count My Games", icon: "storage", help: "Counts the files in your ROMS folder", ask: false, question: "", cancel: true,
      done: "Found $COUNT files",
      steps: [{text: "Counting files", commands: "ROMS=\"$(GET_VAR \"device\" \"storage/rom/mount\")/ROMS\"\nCOUNT=$(find \"$ROMS\" -type f | wc -l)"}]
    },
    copy: {
      name: "Copy Screenshots to SD2", icon: "sdcard", help: "Copies your screenshots to SD2", ask: true,
      question: "Copy every screenshot to SD2?", cancel: true, done: "Screenshots copied",
      steps: [
        {text: "Checking SD2", commands: "SD2=$(GET_VAR \"device\" \"storage/sdcard/mount\")\ngrep -q \" $SD2 \" /proc/mounts"},
        {text: "Copying screenshots", commands: "mkdir -p \"$SD2/Screenshots\"\ncp -r \"$MUOS_STORE_DIR/screenshot/.\" \"$SD2/Screenshots/\""}
      ]
    },
    tidy: {
      name: "Clear Old Logs", icon: "clear", help: "Removes MustardOS logs older than 30 days from SD1", ask: true,
      question: "Remove logs older than 30 days?", cancel: false, done: "Old logs removed",
      steps: [{text: "Removing old logs", commands: "LOGS=\"$(GET_VAR \"device\" \"storage/rom/mount\")/MUOS/log\"\nfind \"$LOGS\" -type f -mtime +30 -exec rm -f {} +"}]
    }
  };
  const BLANK = {name: "My Task", icon: "star", help: "", ask: false, question: "", cancel: false, done: "Finished", steps: [{text: "Working", commands: ""}]};
  let steps = [];

  const oneLine = value => value.replace(/\s+/g, " ").trim();
  const quoted = value => `"${oneLine(value).replace(/[\\"`]/g, "\\$&")}"`;
  const fileName = () => oneLine($("name").value).replace(/[\\/:*?"<>|]/g, "").replace(/^\.+/, "") || BLANK.name;
  const id = () => fileName().toLowerCase().replace(/[^a-z0-9]+/g, "_").replace(/^_+|_+$/g, "") || "my_task";

  function values() {
    return {
      name: $("name").value, icon: $("icon").value, help: $("help").value, ask: $("ask").checked,
      question: $("question").value, cancel: $("cancel").checked, done: $("done").value, steps
    };
  }

  function script() {
    const task = values();
    const title = quoted(fileName());
    const used = steps.filter(step => step.commands.trim());
    const lines = [
      "#!/bin/sh",
      `# HELP: ${oneLine(task.help) || fileName()}`,
      `# ICON: ${task.icon}`,
      `# EXECUTION_MODE: ${task.ask ? "prompt" : "progress"}`,
      `# CAN_CANCEL: ${task.cancel ? 1 : 0}`,
      "# PROTOCOL_VERSION: 1",
      "",
      ". /opt/muos/script/var/func.sh",
      ". /opt/muos/script/var/ui.sh",
      "",
      `TASK_BEGIN "${id()}" ${title}`,
      ""
    ];
    if (task.ask) {
      lines.push(
        `CHOICE=$(TASK_PROMPT "${id()}" "confirm" ${title} \\`,
        `\t${quoted(task.question || "Start this task?")} "Start|Cancel" "Cancel") || CHOICE="Cancel"`,
        "",
        "if [ \"$CHOICE\" != \"Start\" ]; then",
        "\tTASK_COMPLETE \"Nothing was changed\"",
        "\texit 0",
        "fi",
        ""
      );
    }
    if (used.length) {
      lines.push("STOP() {", "\tTASK_ERROR \"failed\" \"$1\"", "\texit 1", "}", "");
    }
    used.forEach((step, place) => {
      const text = oneLine(step.text) || `Step ${place + 1}`;
      lines.push(
        `TASK_STATUS ${quoted(text)}`,
        `TASK_PROGRESS ${place} ${used.length}`,
        "{",
        ...step.commands.replace(/\s+$/, "").split("\n").map(line => line.trim() ? `\t${line}` : ""),
        `} || STOP ${quoted(`${text} did not finish`)}`,
        ""
      );
    });
    if (used.length) lines.push(`TASK_PROGRESS ${used.length} ${used.length}`);
    lines.push(`TASK_COMPLETE ${quoted(task.done || BLANK.done)}`, "");
    return lines.join("\n");
  }

  function refresh() {
    $("question-field").hidden = !$("ask").checked;
    $("text").value = script();
    $("text").rows = Math.min(40, $("text").value.split("\n").length);
    try { localStorage.setItem(STORE, JSON.stringify(values())); } catch (_) {}
  }

  function field(label, control, value, onInput) {
    const wrapper = document.createElement("label");
    const caption = document.createElement("span");
    caption.textContent = label;
    control.value = value;
    control.addEventListener("input", () => { onInput(control.value); refresh(); });
    wrapper.append(caption, control);
    return wrapper;
  }

  function button(label, onClick, className) {
    const node = document.createElement("button");
    node.type = "button";
    node.textContent = label;
    if (className) node.className = className;
    node.addEventListener("click", onClick);
    return node;
  }

  function move(place, distance) {
    [steps[place], steps[place + distance]] = [steps[place + distance], steps[place]];
    render();
  }

  function render() {
    $("steps").replaceChildren(...steps.map((step, place) => {
      const row = document.createElement("div");
      row.className = "entry-block";
      const commands = document.createElement("textarea");
      commands.rows = Math.max(3, step.commands.split("\n").length);
      commands.spellcheck = false;
      const actions = document.createElement("div");
      actions.className = "row-actions";
      const up = button("Move Up", () => move(place, -1));
      const down = button("Move Down", () => move(place, 1));
      const remove = button("Remove", () => { steps.splice(place, 1); render(); }, "danger");
      up.disabled = place === 0;
      down.disabled = place === steps.length - 1;
      remove.disabled = steps.length === 1;
      actions.append(up, down, remove);
      row.append(
        field(`Step ${place + 1} message`, document.createElement("input"), step.text, value => { step.text = value; }),
        field("Commands", commands, step.commands, value => { step.commands = value; }),
        actions
      );
      return row;
    }));
    refresh();
  }

  function open(task) {
    ["name", "icon", "help", "question", "done"].forEach(name => { $(name).value = task[name]; });
    ["ask", "cancel"].forEach(name => { $(name).checked = task[name]; });
    steps = task.steps.map(step => ({...step}));
    render();
  }

  function ready() {
    if (steps.some(step => step.commands.trim())) return true;
    setStatus("Add a command to one of the steps first.", "bad");
    return false;
  }

  ["name", "icon", "help", "ask", "question", "cancel", "done"].forEach(name => $(name).addEventListener("input", refresh));
  $("add").addEventListener("click", () => {
    steps.push({text: "", commands: ""});
    render();
    $("steps").lastElementChild.querySelector("input").focus();
  });
  $("example").addEventListener("change", event => {
    const example = EXAMPLES[event.target.value];
    if (example) open(example);
    event.target.value = "";
    setStatus("");
  });
  $("copy").addEventListener("click", async () => {
    if (!ready()) return;
    await navigator.clipboard.writeText(script());
    setStatus("Copied.", "good");
  });
  $("download").addEventListener("click", () => {
    if (!ready()) return;
    const name = `${fileName()}.sh`;
    saveFile(name, script(), "application/x-sh");
    setStatus(`Downloaded ${name}.`, "good");
  });

  let saved = null;
  try { saved = JSON.parse(localStorage.getItem(STORE)); } catch (_) {}
  open(saved && Array.isArray(saved.steps) && saved.steps.length ? {...BLANK, ...saved} : BLANK);
})();
