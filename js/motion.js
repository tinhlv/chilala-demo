/* Scroll reveal and back-to-top. Content stays visible without JS or with reduced motion. */
(function () {
    'use strict';
    var calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var top = document.createElement('button');
    top.type = 'button';
    top.className = 'to-top';
    top.setAttribute('aria-label', 'Back to top');
    top.innerHTML = '<i class="bi bi-arrow-up-short" aria-hidden="true"></i>';
    top.addEventListener('click', function () { window.scrollTo({ top: 0, behavior: calm ? 'auto' : 'smooth' }); });
    document.body.appendChild(top);
    function toggle() { top.classList.toggle('show', window.scrollY > 600); }
    window.addEventListener('scroll', toggle, { passive: true });
    toggle();

    if (calm || !('IntersectionObserver' in window)) return;

    var observer = new IntersectionObserver(function (entries) {
        entries.forEach(function (entry) {
            if (!entry.isIntersecting) return;
            var el = entry.target;
            observer.unobserve(el);
            el.classList.add('is-visible');
            // drop the reveal classes afterwards so hover transitions work normally
            setTimeout(function () { el.classList.remove('reveal', 'is-visible'); el.style.transitionDelay = ''; }, 1400);
        });
    }, { rootMargin: '0px 0px -8% 0px' });

    var targets = '.title, .room-heading, .tiles > a, .service-card, .intro > p, .room-tabs, .room-stage, .site-footer .row > div, .tour-video';
    document.querySelectorAll(targets).forEach(function (el) {
        if (el.closest('[data-cue], [data-cues]') || el.querySelector('[data-cue]')) return; // already animated by the template
        var index = Array.prototype.indexOf.call(el.parentNode.children, el);
        if (el.matches('.tiles > a')) el.style.transitionDelay = index * 90 + 'ms';
        if (el.matches('.service-card')) el.style.transitionDelay = Array.prototype.indexOf.call(el.parentNode.parentNode.children, el.parentNode) * 120 + 'ms';
        el.classList.add('reveal');
        observer.observe(el);
    });
})();
