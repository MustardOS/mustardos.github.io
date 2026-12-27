(function () {
    var root = document.documentElement;
    var data = JSON.parse(document.currentScript.dataset.fun);
    var FRAME_MS = 33;
    var VISIT_MS = 15000;
    var NOTE_MS = 6000;
    var TURN = Math.PI * 2;
    var SHELLS = [
        {sparks: 90, drag: 1.7, pull: 24, life: 3, tail: 4, inner: 0.35},
        {sparks: 90, drag: 1.7, pull: 24, life: 3.2, tail: 6, inner: 0.2, glitter: true},
        {sparks: 60, drag: 1.1, pull: 34, life: 4.2, tail: 1.6, inner: 0},
        {sparks: 44, drag: 1.7, pull: 20, life: 2.8, tail: 3, inner: 0, ring: true}
    ];
    var width, height, ratio, sky, pen, flake, sparkColours, effect, pieces, last, frame, timer, note, noteTimer;
    var clock = 0;
    var wind = 0;
    var pressed = [];

    function between(low, high) {
        return low + Math.random() * (high - low);
    }

    function pick(list) {
        return list[Math.floor(Math.random() * list.length)];
    }

    function roughCircle() {
        var path = new Path2D();
        var corners = 8 + Math.floor(Math.random() * 3);
        for (var corner = 0; corner < corners; corner += 1) {
            var angle = corner * TURN / corners;
            var radius = between(0.72, 1);
            path.lineTo(Math.cos(angle) * radius, Math.sin(angle) * radius);
        }
        path.closePath();
        return path;
    }

    var flakes = Array.from({length: 12}, roughCircle);

    function falling(share, small, large, rate, draw) {
        return {
            share: share,
            place: function (piece, first) {
                piece.depth = Math.pow(Math.random(), 1.8);
                piece.size = small + (large - small) * piece.depth;
                piece.x = between(-40, width + 40);
                piece.y = first ? between(-40, height) : between(-120, -40);
                piece.speed = between(11, 19) + piece.depth * 24;
                piece.sway = between(3, 8) + piece.depth * 8;
                piece.pace = between(0.4, 1);
                piece.phase = between(0, TURN);
                piece.angle = between(0, TURN);
                piece.turn = between(-0.35, 0.35);
                piece.alpha = between(0.35, 0.85) * (1 - piece.depth * 0.5);
                piece.shape = pick(flakes);
            },
            move: function (piece, step) {
                step *= rate;
                piece.phase += piece.pace * step;
                piece.angle += piece.turn * step;
                piece.x += (wind * (0.4 + piece.depth) + Math.cos(piece.phase) * piece.sway) * step;
                piece.y += piece.speed * (1 + Math.sin(piece.phase * 2) * 0.2) * step;
                if (piece.x < -45) piece.x = width + 40;
                if (piece.x > width + 45) piece.x = -40;
                if (piece.y > height + 40) this.place(piece);
            },
            draw: draw
        };
    }

    function drawFlake(piece) {
        pen.scale(piece.size, piece.size);
        pen.globalAlpha = piece.alpha;
        pen.fillStyle = flake;
        pen.fill(piece.shape);
    }

    function drawMustard(piece) {
        pen.rotate(-piece.angle);
        pen.fillStyle = "#cbaa0f";
        pen.beginPath();
        pen.moveTo(0, -piece.size * 2);
        pen.quadraticCurveTo(piece.size * 1.6, piece.size, 0, piece.size);
        pen.quadraticCurveTo(-piece.size * 1.6, piece.size, 0, -piece.size * 2);
        pen.fill();
    }

    function drawPickle(piece) {
        pen.lineCap = "round";
        pen.lineWidth = piece.size;
        pen.strokeStyle = "#5c8a2d";
        pen.beginPath();
        pen.moveTo(-piece.size, 0);
        pen.quadraticCurveTo(0, piece.size * 0.7, piece.size, 0);
        pen.stroke();
        pen.fillStyle = "#86b34d";
        [-0.8, 0, 0.8].forEach(function (place) {
            pen.beginPath();
            pen.arc(place * piece.size, piece.size * 0.15, piece.size * 0.12, 0, 7);
            pen.fill();
        });
    }

    var effects = {
        snow: falling(85, 1, 6.5, 0.5, drawFlake),
        mustard: falling(35, 4, 10, 1, drawMustard),
        pickles: falling(22, 8, 18, 1, drawPickle),

        bats: {
            share: 9,
            place: function (piece, first) {
                piece.x = first ? between(0, width) : -40;
                piece.y = between(80, height * 0.7);
                piece.size = between(8, 16);
                piece.speed = between(50, 110);
                piece.phase = between(0, 6);
            },
            move: function (piece, step) {
                piece.phase += step;
                piece.x += piece.speed * step;
                piece.y += Math.sin(piece.phase * 1.5) * 24 * step;
                if (piece.x > width + 40) this.place(piece);
            },
            draw: function (piece) {
                var wing = Math.sin(piece.phase * 9) * piece.size * 0.6;
                pen.fillStyle = flake;
                pen.beginPath();
                pen.moveTo(0, -piece.size * 0.3);
                pen.quadraticCurveTo(piece.size, -piece.size - wing, piece.size * 2, wing);
                pen.quadraticCurveTo(piece.size, -piece.size * 0.1, 0, piece.size * 0.5);
                pen.quadraticCurveTo(-piece.size, -piece.size * 0.1, -piece.size * 2, wing);
                pen.quadraticCurveTo(-piece.size, -piece.size - wing, 0, -piece.size * 0.3);
                pen.fill();
            }
        },

        fireworks: {
            share: 3,
            place: function (piece, first) {
                piece.x = between(width * 0.1, width * 0.9);
                piece.y = between(height * 0.12, height * 0.5);
                piece.age = first ? between(-4, 0) : between(-6, -1.5);
                piece.rise = between(1.5, 2.1);
                piece.lean = between(-50, 50);
                piece.reach = between(90, 190);
                piece.shell = pick(SHELLS);
                piece.colour = pick(sparkColours);
                piece.middle = pick(sparkColours);
                piece.sparks = null;
            },
            move: function (piece, step) {
                piece.age += step;
                if (piece.age < piece.rise) return;
                if (!piece.sparks) piece.sparks = burst(piece);
                if (piece.age > piece.rise + piece.shell.life) {
                    this.place(piece);
                    return;
                }
                var slow = Math.exp(-piece.shell.drag * step);
                var follow = 1 - Math.exp(-piece.shell.tail * step);
                piece.sparks.forEach(function (spark) {
                    spark.across *= slow;
                    spark.down = spark.down * slow + piece.shell.pull * step;
                    spark.x += spark.across * step;
                    spark.y += spark.down * step;
                    spark.tailX += (spark.x - spark.tailX) * follow;
                    spark.tailY += (spark.y - spark.tailY) * follow;
                });
            },
            draw: function (piece) {
                if (piece.age <= 0) return;
                pen.lineCap = "round";
                if (!piece.sparks) drawRocket(piece);
                else drawBurst(piece);
            }
        }
    };

    function burst(piece) {
        var shell = piece.shell;
        var squash = between(0.25, 0.9);
        var lean = between(0, TURN);
        return Array.from({length: shell.sparks}, function (none, place) {
            var angle = shell.ring ? place * TURN / shell.sparks : between(0, TURN);
            var spread = shell.ring ? 1 : Math.sqrt(1 - Math.pow(between(-1, 1), 2));
            var inner = Math.random() < shell.inner;
            var speed = piece.reach * shell.drag * between(0.9, 1.05) * (inner ? 0.5 : 1);
            var across = Math.cos(angle) * spread * speed;
            var down = Math.sin(angle) * spread * speed * (shell.ring ? squash : 1);
            return {
                x: 0,
                y: 0,
                tailX: 0,
                tailY: 0,
                across: shell.ring ? across * Math.cos(lean) - down * Math.sin(lean) : across,
                down: shell.ring ? across * Math.sin(lean) + down * Math.cos(lean) : down,
                inner: inner,
                lasts: between(0.7, 1),
                phase: between(0, TURN)
            };
        });
    }

    function drawRocket(piece) {
        var left = 1 - piece.age / piece.rise;
        var before = Math.min(left + 0.07, 1);
        var climb = height - piece.y;
        pen.globalAlpha = 0.35 + left * 0.5;
        pen.strokeStyle = sparkColours[0];
        pen.lineWidth = 1.8;
        pen.beginPath();
        pen.moveTo(piece.lean * before, climb * before * before);
        pen.lineTo(piece.lean * left, climb * left * left);
        pen.stroke();
    }

    function drawSparks(piece, inner, length, thick, alpha) {
        var shell = piece.shell;
        var spent = (piece.age - piece.rise) / shell.life;
        pen.globalAlpha = alpha * (1 - spent * spent * spent);
        pen.strokeStyle = inner ? piece.middle : piece.colour;
        pen.lineWidth = thick * (1 - spent * 0.5);
        pen.beginPath();
        piece.sparks.forEach(function (spark) {
            if (spark.inner !== inner || spent > spark.lasts) return;
            if (shell.glitter && spent > 0.45 && Math.sin(clock * 9 + spark.phase) < 0) return;
            pen.moveTo(spark.x, spark.y);
            pen.lineTo(spark.x + (spark.tailX - spark.x) * length, spark.y + (spark.tailY - spark.y) * length);
        });
        pen.stroke();
    }

    function drawBurst(piece) {
        var since = piece.age - piece.rise;
        if (since < 0.4) {
            var glow = pen.createRadialGradient(0, 0, 0, 0, 0, 60);
            glow.addColorStop(0, piece.colour);
            glow.addColorStop(1, "transparent");
            pen.globalAlpha = 0.3 * (1 - since / 0.4);
            pen.fillStyle = glow;
            pen.fillRect(-60, -60, 120, 120);
        }
        [false, true].forEach(function (inner) {
            drawSparks(piece, inner, 1, 1.2, 0.3);
            drawSparks(piece, inner, 0.45, 1.7, 0.4);
            drawSparks(piece, inner, 0.06, 2.6, 1);
        });
    }

    function measure() {
        if (!sky) return;
        var style = getComputedStyle(root);
        ratio = Math.min(window.devicePixelRatio || 1, 2);
        width = window.innerWidth;
        height = window.innerHeight;
        sky.width = Math.round(width * ratio);
        sky.height = Math.round(height * ratio);
        flake = style.getPropertyValue("--flake").trim();
        sparkColours = style.getPropertyValue("--sparks").trim().split(/\s+/);
    }

    function paint(now) {
        frame = requestAnimationFrame(paint);
        if (now - last < FRAME_MS) return;
        var step = Math.min((now - last) / 1000, 0.1);
        last = now;
        clock += step;
        wind = Math.sin(clock * 0.13) * 9 + Math.sin(clock * 0.05 + 2) * 7;
        pen.setTransform(1, 0, 0, 1, 0, 0);
        pen.clearRect(0, 0, sky.width, sky.height);
        pieces.forEach(function (piece) {
            effect.move(piece, step);
            pen.setTransform(ratio, 0, 0, ratio, piece.x * ratio, piece.y * ratio);
            if (piece.angle) pen.rotate(piece.angle);
            effect.draw(piece);
            pen.globalAlpha = 1;
        });
    }

    function stop() {
        cancelAnimationFrame(frame);
        if (sky) sky.remove();
        sky = null;
    }

    function start(name) {
        stop();
        sky = document.createElement("canvas");
        sky.className = "fun-sky";
        sky.setAttribute("aria-hidden", "true");
        document.body.append(sky);
        pen = sky.getContext("2d");
        measure();
        effect = effects[name];
        pieces = Array.from({length: Math.ceil(effect.share * Math.min(width * height / 1e6, 2))}, function () {
            var piece = {};
            effect.place(piece, true);
            return piece;
        });
        last = performance.now();
        frame = requestAnimationFrame(paint);
    }

    function startSeason() {
        var now = new Date();
        var today = String(now.getMonth() + 1).padStart(2, "0") + "-" + String(now.getDate()).padStart(2, "0");
        var season = data.seasons.find(function (entry) {
            if (entry.from > entry.to) return today >= entry.from || today <= entry.to;
            return today >= entry.from && today <= entry.to;
        });
        clearTimeout(timer);
        if (season) start(season.play);
        else stop();
    }

    function setPocket(on) {
        root.classList.toggle("pocket", on);
        try {
            if (on) sessionStorage.setItem("pocket", "1");
            else sessionStorage.removeItem("pocket");
        } catch (error) {}
        measure();
        return on;
    }

    function roll() {
        root.classList.add("fun-roll");
        setTimeout(function () { root.classList.remove("fun-roll"); }, 1300);
    }

    function say(text) {
        if (!note) {
            note = document.createElement("div");
            note.className = "fun-note";
            note.setAttribute("role", "status");
            document.body.append(note);
        }
        clearTimeout(noteTimer);
        setTimeout(function () { note.textContent = text || ""; }, 50);
        noteTimer = setTimeout(function () { note.textContent = ""; }, NOTE_MS);
    }

    function play(entry) {
        var shown = true;
        if (entry.play === "pocket") {
            shown = setPocket(!root.classList.contains("pocket"));
        } else if (entry.play === "roll") {
            roll();
        } else {
            start(entry.play);
            clearTimeout(timer);
            timer = setTimeout(startSeason, VISIT_MS);
        }
        say(shown ? entry.note : "");
    }

    function on() {
        return root.dataset.fun === "on";
    }

    function begin() {
        if (on()) startSeason();
    }

    document.addEventListener("funchange", function () {
        if (on()) {
            startSeason();
            return;
        }
        clearTimeout(timer);
        stop();
        setPocket(false);
        if (note) note.textContent = "";
    });

    document.addEventListener("schemechange", function () { setPocket(false); });
    window.addEventListener("resize", measure);

    document.addEventListener("keydown", function (event) {
        if (!on() || event.target.closest("input, select, textarea, [contenteditable]")) return;
        pressed.push(event.key.length === 1 ? event.key.toLowerCase() : event.key);
        pressed = pressed.slice(-data.code.keys.length);
        if (pressed.join() !== data.code.keys.join()) return;
        pressed = [];
        play(data.code);
    });

    document.getElementById("search-input").addEventListener("input", function (event) {
        var typed = event.target.value.trim().toLowerCase();
        var entry = on() && data.words.find(function (choice) { return choice.word === typed; });
        if (entry) play(entry);
    });

    console.log("%cMustardOS%c\n" + data.hello.join("\n"), "color:#cbaa0f;font:bold 2em sans-serif", "");

    if (document.readyState === "complete") begin();
    else window.addEventListener("load", begin);
})();
