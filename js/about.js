/* About page and home photo pair: scroll-driven reveals. Without JS or with reduced motion everything is simply visible. */
(function () {
    'use strict';
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || !('IntersectionObserver' in window)) return;

    var seen = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            e.target.classList.add('in');
            seen.unobserve(e.target);
            e.target.querySelectorAll('[data-count]').forEach(count);
        });
    }, { threshold: 0.2 });
    document.querySelectorAll('[data-wipe]').forEach(function (el) { el.classList.add('wipe'); seen.observe(el); });

    function count(el) {
        var end = +el.getAttribute('data-count'), start = null;
        requestAnimationFrame(function step(t) {
            if (start === null) start = t;
            var k = Math.min((t - start) / 1200, 1);
            el.textContent = Math.round(end * (1 - Math.pow(1 - k, 3)));
            if (k < 1) requestAnimationFrame(step);
        });
    }

    var say = document.querySelector('.ab-say'),
        walk = document.querySelector('.ab-walk'),
        track = walk && walk.querySelector('.ab-track'),
        drift = document.querySelectorAll('[data-drift]'),
        hero = document.querySelector('.hero-slider'),
        wide = window.matchMedia('(min-width: 992px) and (min-height: 560px)'),
        distance = 0, queued = false;

    function clamp(v) { return Math.max(0, Math.min(1, v)); }

    function measure() {
        if (!walk) return;
        var pin = wide.matches;
        walk.classList.toggle('pinned', pin);
        walk.style.height = '';
        track.style.transform = '';
        if (!pin) return;
        distance = Math.max(0, track.scrollWidth - document.documentElement.clientWidth);
        walk.style.height = (window.innerHeight + distance) + 'px';
    }

    function frame() {
        queued = false;
        var vh = window.innerHeight;
        if (say) {
            say.classList.add('lit');
            var r = say.getBoundingClientRect();
            say.style.setProperty('--lit', (clamp((vh * 0.85 - r.top) / (r.height + vh * 0.3)) * 100).toFixed(1) + '%');
        }
        if (walk && walk.classList.contains('pinned') && distance) {
            var p = clamp(-walk.getBoundingClientRect().top / distance);
            track.style.transform = 'translate3d(' + (-p * distance) + 'px,0,0)';
            walk.style.setProperty('--p', p.toFixed(3));
        }
        // home slider: the photos fall behind the page as it scrolls (starts after a short delay so no edge shows)
        // desktop only: moving photos by script while a finger scrolls looks jerky
        if (hero && wide.matches) {
            var lag = Math.max(0, Math.min(window.scrollY - 60, hero.offsetHeight)) * 0.35;
            hero.querySelectorAll('img').forEach(function (img) { img.style.translate = '0 ' + lag.toFixed(1) + 'px'; });
        }
        drift.forEach(function (el) {
            var b = el.parentNode.getBoundingClientRect();
            var off = (b.top + b.height / 2 - vh / 2) / vh;
            el.style.translate = '0 ' + (off * +el.getAttribute('data-drift')).toFixed(1) + 'px';
        });
    }
    function queue() { if (!queued) { queued = true; requestAnimationFrame(frame); } }

    // keyboard users: bring a focused or off-screen card into the pinned viewport
    if (track) track.addEventListener('focusin', function (e) {
        if (!walk.classList.contains('pinned')) return;
        window.scrollTo(0, walk.offsetTop + Math.min(distance, e.target.closest('figure').offsetLeft));
    });

    window.addEventListener('scroll', queue, { passive: true });
    window.addEventListener('resize', function () { measure(); queue(); });
    window.addEventListener('load', function () { measure(); queue(); });
    // translated text can change card widths
    document.addEventListener('click', function (e) { if (e.target.closest('.lang-switch')) setTimeout(function () { measure(); queue(); }, 60); });
    measure();
    frame();
})();
