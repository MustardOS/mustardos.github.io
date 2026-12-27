(function () {
    var since = document.getElementById("changes-since");
    var find = document.getElementById("changes-find");
    var status = document.getElementById("changes-status");
    var releases = Array.from(document.querySelectorAll(".release-changes-since")).map(function (section) {
        return {
            section: section,
            version: section.dataset.version,
            items: Array.from(section.querySelectorAll("li")).map(function (item) {
                return {item: item, text: item.textContent.replace(/\u00a0/g, " ").toLowerCase()};
            })
        };
    });

    function show() {
        var words = find.value.toLowerCase().split(/\s+/).filter(Boolean);
        var newer = true;
        var total = 0;
        releases.forEach(function (release) {
            if (release.version === since.value) newer = false;
            var found = 0;
            release.items.forEach(function (entry) {
                var match = newer && words.every(function (word) { return entry.text.includes(word); });
                entry.item.hidden = !match;
                if (match) found += 1;
            });
            release.section.hidden = !found;
            total += found;
        });
        status.textContent = !total ? "Nothing matches." : total + (total === 1 ? " change" : " changes") + (since.value ? " since " + since.value : "");
    }

    try { since.value = localStorage.getItem("my-version") || ""; } catch (error) {}
    if (since.selectedIndex < 0) since.value = "";
    since.addEventListener("change", function () {
        try { localStorage.setItem("my-version", since.value); } catch (error) {}
        show();
    });
    find.addEventListener("input", show);
    show();
})();
