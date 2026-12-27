(function () {
    var script = document.currentScript;
    var SLICE_MS = 12;
    var MOST_RESULTS = 40;
    var LEAST_LETTERS = 2;
    var SNIPPET_BEFORE = 50;
    var SNIPPET_LENGTH = 170;
    var input, panel, index, docs, loading;

    function addLibrary() {
        return new Promise(function (resolve, reject) {
            var library = document.createElement("script");
            library.src = script.dataset.library;
            library.onload = resolve;
            library.onerror = reject;
            document.head.appendChild(library);
        });
    }

    function getDocs() {
        return fetch(script.dataset.index).then(function (response) {
            if (!response.ok) throw new Error(response.status);
            return response.json();
        });
    }

    function words(value, metadata) {
        var tokens = lunr.tokenizer(value, metadata);
        var hyphenated = /[^\s\-/]+(?:-[^\s\-/]+)+/g;
        var text = String(value == null ? "" : value).toLowerCase();
        var word;
        while ((word = hyphenated.exec(text))) {
            var details = Object.assign({}, metadata, {position: [word.index, word[0].length], index: tokens.length});
            tokens.push(new lunr.Token(word[0].replace(/-/g, ""), details));
        }
        return tokens;
    }

    function branchKey() {
        var edges = this.edges;
        if (this._str) return this._str;
        return Object.keys(edges).sort().reduce(function (key, letter) {
            return key + letter + edges[letter].id + ",";
        }, this.final ? "1" : "0");
    }

    function buildIndex() {
        var builder = new lunr.Builder();
        var next = 0;

        lunr.tokenizer.separator = /[\s\-/]+/;
        lunr.TokenSet.prototype.toString = branchKey;
        builder.tokenizer = words;
        builder.pipeline.add(lunr.trimmer, lunr.stopWordFilter, lunr.stemmer);
        builder.searchPipeline.add(lunr.stemmer);
        builder.ref("id");
        builder.field("title", {boost: 200});
        builder.field("content", {boost: 2});
        builder.field("also", {boost: 50});
        builder.metadataWhitelist = ["position"];

        return new Promise(function (resolve, reject) {
            function work() {
                try {
                    var stop = performance.now() + SLICE_MS;
                    while (next < docs.length && performance.now() < stop) {
                        builder.add({id: next, title: docs[next].title, content: docs[next].content, also: docs[next].also});
                        next += 1;
                    }
                    if (next < docs.length) setTimeout(work, 0);
                    else resolve(builder.build());
                } catch (error) {
                    reject(error);
                }
            }
            work();
        });
    }

    function find(text) {
        var clean = text.replace(/[*~^+:]/g, " ");
        var terms = parts(clean);
        var joined = parts(clean.replace(/-/g, ""));
        var ALL = lunr.Query.presence.REQUIRED;
        var AFTER = lunr.Query.wildcard.TRAILING;
        var found = {};

        function parts(value) {
            return lunr.tokenizer(value).filter(function (token) { return token.toString(); });
        }

        function run(boost, options) {
            add(terms, boost, options);
            if (joined.length) add(joined, boost, options);
        }

        function add(list, boost, options) {
            index.query(function (query) { query.term(list, options); }).forEach(function (result) {
                var known = found[result.ref];
                if (known) known.score += result.score * boost;
                else found[result.ref] = {score: result.score * boost, doc: docs[result.ref], matches: result.matchData.metadata};
            });
        }

        if (!terms.length) return [];
        if (joined.join(" ") === terms.join(" ")) joined = [];
        run(10, {presence: ALL});
        run(1, {presence: ALL, wildcard: AFTER});
        if (!Object.keys(found).length) {
            run(10, {});
            run(1, {wildcard: AFTER});
        }
        if (!Object.keys(found).length && text.length > 3) run(1, {editDistance: 1});

        return Object.values(found).sort(function (a, b) { return b.score - a.score; }).slice(0, MOST_RESULTS);
    }

    function positions(result, field) {
        var spots = [];
        Object.values(result.matches).forEach(function (match) {
            if (match[field]) spots = spots.concat(match[field].position);
        });
        return spots.sort(function (a, b) { return a[0] - b[0]; });
    }

    function marked(parent, text, spots, from, to) {
        var at = from;
        spots.forEach(function (spot) {
            if (spot[0] < at || spot[0] + spot[1] > to) return;
            var mark = document.createElement("mark");
            mark.textContent = text.slice(spot[0], spot[0] + spot[1]);
            parent.append(text.slice(at, spot[0]), mark);
            at = spot[0] + spot[1];
        });
        parent.append(text.slice(at, to));
    }

    function snippet(result) {
        var text = result.doc.content;
        var spots = positions(result, "content");
        var first = spots.length ? spots[0][0] : 0;
        var from = first > SNIPPET_BEFORE ? text.indexOf(" ", first - SNIPPET_BEFORE) + 1 : 0;
        var to = text.length > from + SNIPPET_LENGTH ? text.lastIndexOf(" ", from + SNIPPET_LENGTH) : text.length;
        var line = document.createElement("small");
        if (from > 0) line.append("... ");
        marked(line, text, spots, from, Math.max(to, from));
        if (to < text.length) line.append(" ...");
        return line;
    }

    function row(result) {
        var link = document.createElement("a");
        var title = document.createElement("strong");
        link.href = result.doc.url;
        marked(title, result.doc.title, positions(result, "title"), 0, result.doc.title.length);
        link.append(title);
        if (result.doc.page !== result.doc.title) {
            var page = document.createElement("span");
            page.textContent = result.doc.page;
            link.append(page);
        }
        if (result.doc.content) link.append(snippet(result));
        return link;
    }

    function say(message) {
        var line = document.createElement("p");
        line.textContent = message;
        panel.replaceChildren(line);
        panel.hidden = false;
    }

    function hide() {
        panel.hidden = true;
    }

    function show() {
        var text = input.value.trim();
        if (text.length < LEAST_LETTERS) return hide();
        if (!index) {
            say("Loading search...");
            return load();
        }
        var results = find(text);
        if (!results.length) return say("Nothing matches \u201c" + text + "\u201d.");
        panel.replaceChildren.apply(panel, results.map(row));
        panel.scrollTop = 0;
        panel.hidden = false;
    }

    function load() {
        if (loading || index) return;
        loading = true;
        Promise.all([getDocs(), window.lunr ? null : addLibrary()]).then(function (loaded) {
            docs = loaded[0];
            return buildIndex();
        }).then(function (built) {
            index = built;
            if (document.activeElement === input) show();
        }).catch(function () {
            loading = false;
            if (input.value.trim()) say("Search could not be loaded. Check your connection and try again.");
        });
    }

    function move(step) {
        var rows = Array.from(panel.querySelectorAll("a"));
        if (panel.hidden || !rows.length) return;
        var now = rows.findIndex(function (link) { return link.classList.contains("active"); });
        var next = Math.max(0, Math.min(rows.length - 1, now + step));
        if (now >= 0) rows[now].classList.remove("active");
        rows[next].classList.add("active");
        rows[next].scrollIntoView({block: "nearest"});
    }

    function onKey(event) {
        if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            move(event.key === "ArrowDown" ? 1 : -1);
        } else if (event.key === "Enter") {
            var chosen = panel.querySelector("a.active") || panel.querySelector("a");
            if (chosen && !panel.hidden) chosen.click();
        } else if (event.key === "Escape") {
            hide();
        }
    }

    function init() {
        input = document.getElementById("search-input");
        panel = document.getElementById("search-results");
        if (!input || !panel) return;

        input.addEventListener("pointerenter", load);
        input.addEventListener("focus", function () {
            load();
            show();
        });
        input.addEventListener("input", show);
        input.addEventListener("keydown", onKey);
        panel.addEventListener("click", function (event) {
            if (event.target.closest("a")) hide();
        });
        document.addEventListener("click", function (event) {
            if (!event.target.closest(".search")) hide();
        });
        document.addEventListener("focusin", function (event) {
            if (!event.target.closest(".search")) hide();
        });
        document.addEventListener("keydown", function (event) {
            if (event.key !== "/" || event.ctrlKey || event.metaKey || event.altKey) return;
            if (event.target.closest("input, textarea, select, [contenteditable], [role=group]")) return;
            event.preventDefault();
            input.focus();
        });
        if (document.activeElement === input) load();
    }

    init();
})();
