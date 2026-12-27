(function () {
    var COLUMNS = 20;
    var ROWS = 13;
    var CELL = 32;
    var SLOWEST_MS = 150;
    var FASTEST_MS = 75;
    var TURNS = {up: [0, -1], down: [0, 1], left: [-1, 0], right: [1, 0]};
    var KEYS = {ArrowUp: "up", ArrowDown: "down", ArrowLeft: "left", ArrowRight: "right", w: "up", s: "down", a: "left", d: "right"};
    var board = document.getElementById("lost-board");
    var button = document.getElementById("lost-start");
    var status = document.getElementById("lost-status");
    var pen = board.getContext("2d");
    var trail, turns, heading, sausage, timer;
    var best = 0;

    try { best = Number(localStorage.getItem("lost-best")) || 0; } catch (error) {}

    function same(one, two) {
        return one[0] === two[0] && one[1] === two[1];
    }

    function middle(cell) {
        return [(cell[0] + 0.5) * CELL, (cell[1] + 0.5) * CELL];
    }

    function dropSausage() {
        do {
            sausage = [Math.floor(Math.random() * COLUMNS), Math.floor(Math.random() * ROWS)];
        } while (trail.some(function (cell) { return same(cell, sausage); }));
    }

    function line(from, to, size, colour) {
        pen.lineWidth = size;
        pen.strokeStyle = colour;
        pen.beginPath();
        pen.moveTo(from[0], from[1]);
        pen.lineTo(to[0], to[1]);
        pen.stroke();
    }

    function draw() {
        var spot = middle(sausage);
        pen.clearRect(0, 0, board.width, board.height);
        pen.lineCap = "round";
        line([spot[0] - 9, spot[1] + 4], [spot[0] + 9, spot[1] - 4], 15, "#c4634a");
        trail.forEach(function (cell, place) {
            var next = trail[place + 1] || cell;
            var beside = Math.abs(next[0] - cell[0]) + Math.abs(next[1] - cell[1]) <= 1;
            line(middle(cell), middle(beside ? next : cell), 16, "#cbaa0f");
        });
        line(middle(trail[0]), middle(trail[0]), 26, "#efd614");
    }

    function score() {
        return trail.length - 3;
    }

    function report(text) {
        status.textContent = text + "Sausages: " + score() + ". Best: " + best + ".";
    }

    function finish(text) {
        clearTimeout(timer);
        timer = null;
        best = Math.max(best, score());
        try { localStorage.setItem("lost-best", best); } catch (error) {}
        button.hidden = false;
        button.textContent = "Play Again";
        report(text);
    }

    function step() {
        heading = turns.shift() || heading;
        var head = [(trail[0][0] + TURNS[heading][0] + COLUMNS) % COLUMNS, (trail[0][1] + TURNS[heading][1] + ROWS) % ROWS];
        var ate = same(head, sausage);
        if (!ate) trail.pop();
        if (trail.some(function (cell) { return same(cell, head); })) {
            finish("What a mess. ");
            return;
        }
        trail.unshift(head);
        if (ate) {
            dropSausage();
            report("");
        }
        draw();
        timer = setTimeout(step, Math.max(FASTEST_MS, SLOWEST_MS - score() * 3));
    }

    function turn(way) {
        var previous = turns[turns.length - 1] || heading;
        if (!timer || turns.length > 2 || way === previous) return;
        if (TURNS[way][0] === -TURNS[previous][0] && TURNS[way][1] === -TURNS[previous][1]) return;
        turns.push(way);
    }

    function reset() {
        trail = [[6, 6], [5, 6], [4, 6]];
        turns = [];
        heading = "right";
        sausage = [13, 6];
        draw();
    }

    button.addEventListener("click", function () {
        reset();
        report("");
        button.hidden = true;
        timer = setTimeout(step, SLOWEST_MS);
    });

    document.addEventListener("keydown", function (event) {
        var way = KEYS[event.key.length === 1 ? event.key.toLowerCase() : event.key];
        if (!timer || event.ctrlKey || event.metaKey || event.altKey || event.target.closest("input, select")) return;
        if (event.key === "Escape") finish("Stopped. ");
        if (!way) return;
        event.preventDefault();
        turn(way);
    });

    document.querySelectorAll("[data-turn]").forEach(function (key) {
        key.addEventListener("pointerdown", function () { turn(key.dataset.turn); });
    });

    ["visibilitychange", "funchange"].forEach(function (type) {
        document.addEventListener(type, function () { if (timer) finish("Stopped. "); });
    });

    board.width = COLUMNS * CELL;
    board.height = ROWS * CELL;
    reset();
    report("");
})();
