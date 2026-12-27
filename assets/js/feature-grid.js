/*
 * Homepage feature grid: renders a random subset of the feature pool below, every
 * slot included, and rewires itself on demand via the "Refresh" button.
 */
(function () {
    var POOL = [
        {
            icon: "/tour/assets/glyphs/muxretro/settings.svg",
            href: "/tour/modules/muxretro",
            title: "Pickles",
            desc: "Our own game player, with menus that match your theme, several ways to save and multiplayer over your network."
        },
        {
            icon: "/tour/assets/glyphs/muxmedia/video.svg",
            href: "/tour/modules/muxmedia",
            title: "Wasabi",
            desc: "Watch a video, play some music or tune in to live television and radio. Bookmark your spot to come back to it later."
        },
        {
            icon: "/tour/assets/glyphs/muxoption/core.svg",
            href: "/tour/modules/muxoption",
            title: "Content Options",
            desc: "Pick the core, performance level and controls for a single game or a whole folder."
        },
        {
            icon: "/tour/assets/glyphs/muxtweakgen/rgb.svg",
            href: "/tour/modules/muxrgb",
            title: "RGB Lighting",
            desc: "If your device has RGB lights, choose how they move, how bright they are and what colour each zone is."
        },
        {
            icon: "/tour/assets/glyphs/muxoption/overlay.svg",
            href: "/tour/modules/muxretro-overlay",
            title: "Overlays",
            desc: "Put a picture around your games in Pickles, using one from Downloads or your own, then set its size and position."
        },
        {
            icon: "/tour/assets/glyphs/muxcustom/animation.svg",
            href: "/tour/modules/muxcustom#box-art",
            title: "Box Art Transitions",
            desc: "Fade or slide box art in as you scroll through Explore, or turn transitions off."
        },
        {
            icon: "/tour/assets/glyphs/muxcustom/videowallpaper.svg",
            href: "/tour/modules/muxcustom",
            title: "Video Wallpapers",
            desc: "Some themes come with a moving background. Turn it on from Customisation when yours has one."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/shimmerfix.svg",
            href: "/tour/modules/muxretro-imagecorrections",
            title: "Shimmer Fix",
            desc: "Stop the shimmer you sometimes see when a game scrolls by keeping every pixel the same size."
        },
        {
            icon: "/tour/assets/glyphs/muxconfig/theme.svg",
            href: "/tour/modules/muxtheme",
            title: "Theme Customisation",
            desc: "Download a theme on your device or copy one across, and every screen changes to match."
        },
        {
            icon: "/tour/assets/glyphs/muxkiosk/advanced.svg",
            href: "/tour/modules/muxkiosk",
            title: "Kiosk Mode",
            desc: "Handing your device to somebody else? Hide or lock the parts you would rather they left alone."
        },
        {
            icon: "/tour/assets/glyphs/muxinfo/activity.svg",
            href: "/tour/modules/muxactivity",
            title: "Activity Tracker",
            desc: "See how long you have played each game, how often you open it and how that changes over time."
        },
        {
            icon: "/tour/assets/glyphs/muxconfig/backup.svg",
            href: "/tour/modules/muxbackup",
            title: "Device Backup",
            desc: "Back up one thing at a time or put everything in a single archive, which is handy before an update."
        },
        {
            icon: "/tour/assets/glyphs/muxassign/core.svg",
            href: "/systems/cores",
            title: "Core Assignment",
            desc: "Choose which core opens each folder. MustardOS already recognises more than a hundred systems by folder name."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/state.svg",
            href: "/tour/modules/muxretro-gamestate",
            title: "Game State",
            desc: "Keep quicksaves, autosaves and numbered slots for your games, each with a screenshot so you know where you were."
        },
        {
            icon: "/tour/assets/glyphs/muxconnect/bluetooth.svg",
            href: "/tour/modules/muxbtall",
            title: "Bluetooth",
            desc: "Pair controllers, headphones and other Bluetooth devices, and look after the ones you have paired before."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/patch.svg",
            href: "/tour/modules/muxretro-patches",
            title: "Patches",
            desc: "Keep translations and fixes beside your games and turn them on when you want them. The original file is never changed."
        },
        {
            icon: "/tour/assets/glyphs/muxsearch/global.svg",
            href: "/tour/modules/muxsearch",
            title: "Universal Search",
            desc: "Search for a game by name across every card and drive connected to your device."
        },
        {
            icon: "/tour/assets/glyphs/muxremap/layout.svg",
            href: "/tour/modules/muxremap",
            title: "Button Remapping",
            desc: "Change what each button and stick does in your games, with separate Retro and Modern layouts."
        },
        {
            icon: "/tour/assets/glyphs/muxcustom/type.svg",
            href: "/tour/modules/muxcustom#font",
            title: "Font Settings",
            desc: "Choose where fonts come from and set the text size for different parts of the screen."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/network.svg",
            href: "/tour/modules/muxretro-netplay",
            title: "Network Play",
            desc: "Play the same game together over your home network or the internet. One device hosts and the other joins."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/network.svg",
            href: "/tour/modules/muxretro-gamelink",
            title: "Game Link",
            desc: "Trade and battle like you did with a link cable, between two devices or with two games side by side on one."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/trophy.svg",
            href: "/tour/modules/muxretro-cheevo",
            title: "RetroAchievements",
            desc: "Earn achievements and climb leaderboards in supported games. Your unlocks are kept if the connection drops for a moment."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/cheat.svg",
            href: "/tour/modules/muxretro-cheats",
            title: "Cheats",
            desc: "Turn cheats on and off for the game you are playing when it has a matching cheat file."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/macro.svg",
            href: "/tour/modules/muxretro-macros",
            title: "Macros",
            desc: "Record a run of button presses and play it back with one button. Each controller port has its own macros."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/settings.svg",
            href: "/tour/modules/muxretro-profiles",
            title: "Pickles Profiles",
            desc: "Start with Safe, Balanced or Quality, or save your own settings as a profile for one game, one core or everything."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/shader.svg",
            href: "/tour/modules/muxretro-shaders",
            title: "Shaders",
            desc: "Download shaders and preview them over your game, then adjust them until the picture looks right."
        },
        {
            icon: "/tour/assets/glyphs/muxretro/border.svg",
            href: "/tour/modules/muxretro-vignette",
            title: "Vignette",
            desc: "Soften the edges of the picture with a round, square or squircle vignette, and watch it change as you adjust it."
        },
        {
            icon: "/tour/assets/glyphs/muxmedia/bookmark.svg",
            href: "/tour/modules/muxmedia-bookmarks",
            title: "Media Bookmarks",
            desc: "Name a spot in any video or song in Wasabi and jump straight back to it, with a thumbnail to help you find it."
        },
        {
            icon: "/tour/assets/glyphs/muxterm/terminal.svg",
            href: "/tour/modules/muxterm",
            title: "Mustard Terminal",
            desc: "Open a full command line from Applications, with its own on-screen keyboard and the colours and fonts of your theme."
        },
        {
            icon: "/tour/assets/glyphs/muxconnect/link.svg",
            href: "/tour/modules/muxlink",
            title: "Device Link",
            desc: "Join two MustardOS devices with a USB-C cable or wired network adapters, and they find each other on their own."
        },
        {
            icon: "/tour/assets/glyphs/muxconnect/service.svg",
            href: "/tour/modules/muxwebserv",
            title: "Web Services",
            desc: "Reach your device from a computer to move files, keep folders in sync or open the Web Dashboard."
        },
        {
            icon: "/tour/assets/glyphs/muxlaunch/collection.svg",
            href: "/tour/modules/muxcollect",
            title: "Collections",
            desc: "Group your favourites into sets and folders, with games from different systems side by side."
        },
        {
            icon: "/tour/assets/glyphs/muxinfo/screenshot.svg",
            href: "/tour/modules/muxshot",
            title: "Screenshots",
            desc: "Look through the screenshots you have taken and clear out the ones you no longer want."
        },
        {
            icon: "/tour/assets/glyphs/muxconfig/access.svg",
            href: "/tour/modules/muxprofile",
            title: "Profiles",
            desc: "Switch to an accessibility profile, the one supplied with your device or settings you saved yourself."
        },
        {
            icon: "/tour/assets/glyphs/muxtweakgen/displaytemp.svg",
            href: "/tour/modules/muxdistemp",
            title: "Colour Temperature",
            desc: "Warm the screen between sunset and sunrise, or pick one colour temperature and keep it there."
        },
        {
            icon: "/tour/assets/glyphs/muxtweakgen/lock.svg",
            href: "/tour/modules/muxpasscfg",
            title: "Passcodes",
            desc: "Set a PIN for starting the device, opening games or changing settings, and add a message to the lock screen if you like."
        },
        {
            icon: "/tour/assets/glyphs/muxtweakgen/soundfont.svg",
            href: "/tour/modules/muxsoundfont",
            title: "Soundfonts",
            desc: "Change the instruments you hear in MIDI music by choosing a different soundfont."
        },
        {
            icon: "/tour/assets/glyphs/muxcustom/logo.svg",
            href: "/tour/modules/muxlogo",
            title: "Boot Logo",
            desc: "Choose the picture you see while your device starts, including one of your own."
        },
        {
            icon: "/tour/assets/glyphs/muxinfo/space.svg",
            href: "/tour/modules/muxspace",
            title: "Storage Space",
            desc: "See how much room is left on every card and drive."
        },
        {
            icon: "/tour/assets/glyphs/muxapp/archive.svg",
            href: "/tour/modules/muxarchive",
            title: "Archive Manager",
            desc: "Copy updates, applications, themes or saves onto your device, then install them from here."
        },
        {
            icon: "/tour/assets/glyphs/muxinfo/tester.svg",
            href: "/tour/modules/muxtester",
            title: "Input Tester",
            desc: "Press a button or push a stick and watch it light up, so you can tell that everything works."
        }
    ];

    var DISPLAY_COUNT = 6; /* cards drawn at random from POOL */

    function shuffle(arr) {
        /* Fisher-Yates */
        for (var i = arr.length - 1; i > 0; i--) {
            var j = Math.floor(Math.random() * (i + 1));
            var temp = arr[i];
            arr[i] = arr[j];
            arr[j] = temp;
        }
        return arr;
    }

    function buildCard(feature) {
        var a = document.createElement("a");
        a.className = "feature-card";
        a.href = feature.href;

        var img = document.createElement("img");
        img.src = feature.icon;
        img.alt = "";
        img.width = 40;
        img.height = 40;
        img.decoding = "async";
        a.appendChild(img);

        var title = document.createElement("div");
        title.className = "feature-card-title";
        title.textContent = feature.title;
        a.appendChild(title);

        var desc = document.createElement("p");
        desc.textContent = feature.desc;
        a.appendChild(desc);

        return a;
    }

    function render() {
        var grid = document.getElementById("feature-grid");
        if (!grid) return;

        var features = shuffle(POOL.slice()).slice(0, DISPLAY_COUNT);

        grid.innerHTML = "";
        features.forEach(function (feature) { grid.appendChild(buildCard(feature)); });
    }

    function init() {
        render();

        var refreshBtn = document.getElementById("feature-refresh");
        if (refreshBtn) refreshBtn.addEventListener("click", render);
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", init);
    } else {
        init();
    }
})();
