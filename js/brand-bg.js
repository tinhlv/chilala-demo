/* Brand backdrops: lanterns, the logo roof, the house name and pool ripples, drifting at different speeds behind the content.
   Purely decorative (hidden from screen readers, never clickable). With reduced motion they simply stand still. */
(function () {
    'use strict';
    // section selector -> layers. L/R = lantern left/right, roof, word, ripple
    var SCENES = [
        ['.intro.container', ['roof', 'L']],
        ['.amen', ['word', 'R', 'ripple']],
        ['.gm', ['roof', 'L', 'R']],
        ['.ab-intro', ['word', 'L', 'R']],
        ['.ab-walk', ['roof', 'word']],
        ['.ab-open', ['L', 'R', 'ripple']],
        ['#about:not(.ab-intro)', ['roof', 'R']],
        ['.rc', ['word', 'R']],
        ['.fx-travel', ['roof', 'L', 'ripple']],
        ['.ct', ['word', 'R']],
        ['.site-footer', ['roof', 'L']]
    ];

    function lantern(side) {
        return '<span class="bd-lantern bd-' + side + '"><span><svg viewBox="0 0 80 190" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round">' +
            '<path d="M40 0v52"/><path d="M27 52h26l3 9H24z"/>' +
            '<path d="M24 61C6 72 4 112 24 128h32c20-16 18-56-0-67z" fill="currentColor" fill-opacity=".14"/>' +
            '<path d="M40 61v67M31 61c-12 16-12 51 0 67M49 61c12 16 12 51 0 67"/>' +
            '<path d="M24 128h32l-4 9H28zM40 137v14M36 151h8M37 151l-3 34M40 151v38M43 151l3 34"/></svg></span></span>';
    }
    function ripple() {
        var d = '';
        for (var i = 0; i < 5; i++) d += '<path d="M0 ' + (14 + i * 22) + 'q75 -18 150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0t150 0"/>';
        return '<span class="bd-ripple"><svg viewBox="0 0 1600 120" preserveAspectRatio="none" fill="none" stroke="currentColor" stroke-width="1.2">' + d + '</svg></span>';
    }
    var MAKE = {
        roof: function () { return '<span class="bd-roof"></span>'; },
        word: function () { return '<span class="bd-word" data-word="Chilala · Hội An"></span>'; },
        L: function () { return lantern('l'); },
        R: function () { return lantern('r'); },
        ripple: ripple
    };

    var scenes = [];
    SCENES.forEach(function (scene) {
        document.querySelectorAll(scene[0]).forEach(function (host) {
            if (host.querySelector(':scope > .bd')) return;
            var layer = document.createElement('div');
            layer.className = 'bd';
            layer.setAttribute('aria-hidden', 'true');
            layer.innerHTML = scene[1].map(function (n) { return MAKE[n](); }).join('');
            host.classList.add('bd-host');
            host.insertBefore(layer, host.firstChild);
            scenes.push(host);
        });
    });

    if (!scenes.length || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    var queued = false;
    function frame() {
        queued = false;
        var vh = window.innerHeight;
        scenes.forEach(function (host) {
            var r = host.getBoundingClientRect();
            if (r.bottom < -100 || r.top > vh + 100) return;
            // -1 (section below the screen) .. 1 (section above it)
            var y = (vh / 2 - (r.top + r.height / 2)) / ((vh + r.height) / 2);
            host.style.setProperty('--bd', Math.max(-1, Math.min(1, y)).toFixed(3));
        });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }
    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', queue);
    window.addEventListener('load', queue);
    frame();
})();
