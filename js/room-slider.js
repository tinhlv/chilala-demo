// Arrows are drawn as SVG: the text characters sit off centre inside a round button.
function chevron(d) {
    return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
}
var ARROW_PREV = chevron('M19 12H5M11 6l-6 6 6 6'), ARROW_NEXT = chevron('M5 12h14M13 6l6 6-6 6');

// Home hero: a light cross-fade of its own. Only opacity and transform change, so phones keep up,
// and a photo is decoded before it is shown. It keeps Slick's class names for the styles.
(function () {
    var list = document.querySelector('.hs-list');
    if (!list) return;
    var slides = Array.prototype.slice.call(list.querySelectorAll('.hs-slide'));
    if (slides.length < 2) return;
    var still = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var dots = document.createElement('ul'), current = 0, wanted = 0, timer = 0, startX = null, startY = 0, seen = true;
    dots.className = 'slick-dots';
    slides.forEach(function (slide, i) {
        var li = document.createElement('li'), button = document.createElement('button');
        button.type = 'button';
        button.setAttribute('aria-label', 'Photo ' + (i + 1));
        button.addEventListener('click', function () { go(i); });
        li.appendChild(button);
        dots.appendChild(li);
    });
    list.appendChild(dots);

    function paint() {
        slides.forEach(function (slide, i) {
            slide.classList.toggle('slick-active', i === current);
            slide.setAttribute('aria-hidden', i !== current);
            dots.children[i].classList.toggle('slick-active', i === current);
        });
    }
    function plan() {
        clearTimeout(timer);
        if (!still && seen && !document.hidden) timer = setTimeout(function () { go(current + 1); }, 5000);
    }
    function go(i) {
        wanted = (i + slides.length) % slides.length;
        var next = wanted, img = slides[next].querySelector('img');
        clearTimeout(timer);
        function show() {
            if (next !== wanted) return; // another photo was asked for meanwhile
            current = next;
            paint();
            plan();
        }
        if (img.decode) img.decode().then(show, show); else show();
    }
    list.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    list.addEventListener('touchend', function (e) {
        if (startX === null) return;
        var dx = e.changedTouches[0].clientX - startX, dy = e.changedTouches[0].clientY - startY;
        startX = null;
        if (Math.abs(dx) > 40 && Math.abs(dx) > Math.abs(dy)) go(current + (dx < 0 ? 1 : -1));
    }, { passive: true });
    // no work while it is off screen or the tab is hidden
    if (window.IntersectionObserver) new IntersectionObserver(function (e) { seen = e[0].isIntersecting; plan(); }).observe(list);
    document.addEventListener('visibilitychange', plan);

    list.classList.add('slick-initialized', 'hs-fade');
    paint();
    plan();
})();

// Home "Guest moments": photo slider
(function ($) {
    var list = $('.gm-list');
    if (!list.length || !$.fn.slick) return;
    list.slick({
        rows: 0,
        variableWidth: true, // every photo keeps its own shape, so nobody is cropped out
        centerMode: true,
        autoplay: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        autoplaySpeed: 3500,
        speed: 900,
        cssEase: 'cubic-bezier(.22, .61, .36, 1)',
        swipeToSlide: true,
        dots: false,
        focusOnSelect: true, // clicking a side photo brings it to the middle
        pauseOnHover: true,
        prevArrow: '<button type="button" class="gm-arrow prev" aria-label="Previous photo">' + ARROW_PREV + '</button>',
        nextArrow: '<button type="button" class="gm-arrow next" aria-label="Next photo">' + ARROW_NEXT + '</button>'
    });
})(window.jQuery);

// Home "Rooms & Suites"
(function ($) {
    var list = $('.rx-list');
    if (!list.length) return;
    // Phones and tablets: the browser's own swipe with snap points. A script-driven carousel lags under a finger.
    if (window.matchMedia('(max-width: 991px)').matches) { swipe(list[0]); return; }
    if (!$.fn.slick) return; // without Slick the cards stay as a plain list
    function swipe(row) {
        var cards = Array.prototype.slice.call(row.children), names = Array.prototype.slice.call(document.querySelectorAll('.rx-tabs button'));
        var current = -1, queued = false;
        row.classList.add('rx-native');
        function place(i) { return cards[i].offsetLeft - (row.clientWidth - cards[i].offsetWidth) / 2; }
        function update() {
            queued = false;
            var best = 0;
            cards.forEach(function (c, i) { if (Math.abs(place(i) - row.scrollLeft) < Math.abs(place(best) - row.scrollLeft)) best = i; });
            if (best === current) return;
            current = best;
            names.forEach(function (b, i) { b.setAttribute('aria-pressed', i === best ? 'true' : 'false'); });
            var t = names[best];
            if (t) t.parentNode.scrollTo({ left: t.offsetLeft - (t.parentNode.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
        }
        row.addEventListener('scroll', function () { if (!queued) { queued = true; requestAnimationFrame(update); } }, { passive: true });
        names.forEach(function (b, i) { b.addEventListener('click', function () { row.scrollTo({ left: place(i), behavior: 'smooth' }); }); });
        update();
    }
    function arrow(cls, label, icon) {
        return '<button type="button" class="rx-arrow ' + cls + '" aria-label="' + label + '">' + icon + '</button>';
    }
    // a side card slides to the middle first; the middle one opens its room
    list.on('click', '.slick-slide:not(.slick-center) a', function (e) {
        if (!(e.metaKey || e.ctrlKey || e.shiftKey)) e.preventDefault();
    });
    // the room names above the slider show where we are and jump to a room
    var tabs = $('.rx-tabs button');
    function mark(i) {
        tabs.each(function (k) { this.setAttribute('aria-pressed', k === i ? 'true' : 'false'); });
        var row = tabs.parent()[0], t = tabs[i];
        if (row && t) row.scrollTo({ left: t.offsetLeft - (row.clientWidth - t.offsetWidth) / 2, behavior: 'smooth' });
    }
    tabs.on('click', function () { list.slick('slickGoTo', tabs.index(this)); });
    // style the target card as the slide starts, including its looping copy, so nothing snaps at the end
    list.on('beforeChange', function (e, slick, current, next) {
        var n = slick.slideCount, want = ((next % n) + n) % n;
        mark(want);
        setTimeout(function () {
            list.find('.slick-slide').each(function () {
                var i = ((+this.getAttribute('data-slick-index') % n) + n) % n;
                this.classList.toggle('slick-center', i === want);
            });
        });
    });
    mark(Math.floor(list.children().length / 2));
    list.slick({
        rows: 0,
        slidesToShow: 1,
        centerMode: true,
        centerPadding: '18%',
        initialSlide: Math.floor(list.children().length / 2),
        autoplay: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        autoplaySpeed: 4000,
        speed: 1100,
        cssEase: 'cubic-bezier(.22, .61, .36, 1)',
        waitForAnimate: false,
        swipeToSlide: true,
        touchThreshold: 12,
        pauseOnHover: true,
        pauseOnFocus: true,
        focusOnSelect: true,
        dots: false,
        prevArrow: arrow('prev', 'Previous room', ARROW_PREV),
        nextArrow: arrow('next', 'Next room', ARROW_NEXT),
        responsive: [
            { breakpoint: 992, settings: { centerPadding: '10%' } },
            { breakpoint: 576, settings: { centerPadding: '20px', arrows: false } }
        ]
    });
})(window.jQuery);
