(function () {
    function setUpMenu() {
        var button = document.getElementById("site-menu-button");
        var menu = document.getElementById("site-menu");
        if (!button || !menu) return;

        function toggle(open) {
            document.documentElement.classList.toggle("menu-open", open);
            button.setAttribute("aria-expanded", String(open));
        }

        button.addEventListener("click", function () {
            toggle(button.getAttribute("aria-expanded") !== "true");
        });
        document.addEventListener("click", function (event) {
            if (!event.target.closest("#site-menu, #site-menu-button")) toggle(false);
        });
        document.addEventListener("keydown", function (event) {
            if (event.key !== "Escape" || button.getAttribute("aria-expanded") !== "true") return;
            toggle(false);
            button.focus();
        });

        var clicked = {};
        menu.addEventListener("click", function (event) {
            var link = event.target.closest("a");
            if (link) clicked = {link: link.getAttribute("href"), height: link.offsetTop - menu.scrollTop};
        });
        window.addEventListener("pagehide", function () {
            clicked.top = menu.scrollTop;
            try { sessionStorage.setItem("menu", JSON.stringify(clicked)); } catch (error) {}
        });
    }

    function setUpWidth() {
        var picker = document.getElementById("page-width");
        if (!picker) return;

        function offer() {
            Array.from(picker.options).forEach(function (choice) {
                choice.hidden = !choice.selected && choice.value.endsWith("px") && parseInt(choice.value, 10) >= window.innerWidth;
            });
        }

        picker.addEventListener("change", function () {
            document.documentElement.style.setProperty("--page-width", picker.value);
            try {
                if (picker.selectedOptions[0].hasAttribute("data-default")) localStorage.removeItem("page-width");
                else localStorage.setItem("page-width", picker.value);
            } catch (error) {}
            offer();
        });
        window.addEventListener("resize", offer);
        offer();
    }

    function setUpScheme() {
        var root = document.documentElement;
        var bar = document.querySelector('meta[name="theme-color"]');

        function paint() {
            bar.content = getComputedStyle(root).getPropertyValue("--bg").trim();
        }

        document.querySelectorAll(".scheme-button").forEach(function (button) {
            button.addEventListener("click", function () {
                root.dataset.scheme = root.dataset.scheme === "light" ? "dark" : "light";
                try { localStorage.setItem("scheme", root.dataset.scheme); } catch (error) {}
                paint();
                document.dispatchEvent(new Event("schemechange"));
            });
        });
        paint();
    }

    function setUpFun() {
        var root = document.documentElement;
        document.querySelectorAll(".fun-button").forEach(function (button) {
            button.addEventListener("click", function () {
                root.dataset.fun = root.dataset.fun === "on" ? "off" : "on";
                try { localStorage.setItem("fun", root.dataset.fun); } catch (error) {}
                document.dispatchEvent(new Event("funchange"));
            });
        });
    }

    function setUpTips() {
        function toggle(off) {
            document.documentElement.classList.toggle("tips-off", off);
        }

        document.addEventListener("keydown", function (event) {
            if (event.key === "Escape") toggle(true);
        });
        ["pointerover", "focusin"].forEach(function (type) {
            document.addEventListener(type, function () { toggle(false); });
        });
    }

    function setUpScrolling() {
        var areas = Array.from(document.querySelectorAll(".table-wrapper, .page pre"));

        function mark() {
            areas.forEach(function (area) {
                if (area.scrollWidth <= area.clientWidth) {
                    area.removeAttribute("tabindex");
                    return;
                }
                area.tabIndex = 0;
                area.setAttribute("role", "group");
                area.setAttribute("aria-label", area.matches("pre") ? "Code" : area.matches(".table-wrapper") ? "Table" : "Pictures");
            });
        }

        window.addEventListener("resize", mark);
        document.fonts.ready.then(mark);
        mark();
    }

    function setUpContents() {
        var side = document.querySelector(".contents");
        if (!side) return;

        var button = document.getElementById("contents-button");

        function toggle(open) {
            side.classList.toggle("open", open);
            button.setAttribute("aria-expanded", String(open));
        }

        button.addEventListener("click", function () { toggle(!side.classList.contains("open")); });
        side.addEventListener("click", function (event) {
            if (event.target.closest("a")) toggle(false);
        });

        var links = Array.from(side.querySelectorAll("a"));
        var headings = links.map(function (link) {
            return document.getElementById(decodeURIComponent(link.hash.slice(1)));
        });
        var here = -1;
        var waiting = false;

        function update() {
            waiting = false;
            var line = window.innerHeight * 0.2;
            var next = 0;
            headings.forEach(function (heading, place) {
                if (heading && heading.offsetParent && heading.getBoundingClientRect().top <= line) next = place;
            });
            if (window.scrollY > 0 && window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2) next = links.length - 1;
            if (next === here) return;
            if (links[here]) links[here].classList.remove("here");
            here = next;
            links[here].classList.add("here");
            var top = links[here].offsetTop;
            if (top < side.scrollTop + 40 || top > side.scrollTop + side.clientHeight - 60) {
                side.scrollTop = top - side.clientHeight / 2;
            }
        }

        function queue() {
            if (waiting) return;
            waiting = true;
            requestAnimationFrame(update);
        }

        window.addEventListener("scroll", queue, {passive: true});
        window.addEventListener("resize", queue);
        update();
    }

    function setUpCopy() {
        if (!navigator.clipboard) return;
        document.querySelectorAll(".page pre").forEach(function (code) {
            var block = document.createElement("div");
            var button = document.createElement("button");
            block.className = "code-block";
            button.type = "button";
            button.className = "btn code-copy";
            button.textContent = "Copy";
            button.addEventListener("click", function () {
                navigator.clipboard.writeText(code.innerText.replace(/\n$/, "")).then(function () {
                    button.textContent = "Copied";
                    setTimeout(function () { button.textContent = "Copy"; }, 1500);
                });
            });
            code.replaceWith(block);
            block.append(code, button);
        });
    }

    setUpMenu();
    setUpWidth();
    setUpScheme();
    setUpFun();
    setUpTips();
    setUpScrolling();
    setUpContents();
    setUpCopy();
})();
