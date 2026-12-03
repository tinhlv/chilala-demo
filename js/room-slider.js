// Home hero: slogans and photos fade into one another
(function ($) {
    var list = $('.hs-list');
    if (!list.length || !$.fn.slick) return;
    list.slick({
        rows: 0,
        fade: true,
        speed: 1600,
        cssEase: 'ease-in-out',
        autoplay: !window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        autoplaySpeed: 5000,
        pauseOnHover: false,
        pauseOnFocus: true,
        pauseOnDotsHover: true,
        arrows: false,
        dots: true
    });
})(window.jQuery);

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
        prevArrow: '<button type="button" class="gm-arrow prev" aria-label="Previous photo">&#8592;</button>',
        nextArrow: '<button type="button" class="gm-arrow next" aria-label="Next photo">&#8594;</button>'
    });
})(window.jQuery);

// Home "Rooms & Suites"
(function ($) {
    var list = $('.rx-list');
    if (!list.length || !$.fn.slick) return; // without Slick the cards stay as a plain list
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
        prevArrow: arrow('prev', 'Previous room', '&#8592;'),
        nextArrow: arrow('next', 'Next room', '&#8594;'),
        responsive: [
            { breakpoint: 992, settings: { centerPadding: '10%' } },
            { breakpoint: 576, settings: { centerPadding: '20px', arrows: false } }
        ]
    });
})(window.jQuery);
