// Services page: the large photo on the side follows the chapter being read.
(function () {
    var shots = document.querySelectorAll('.fx-stage img'), links = document.querySelectorAll('.fx-nav a');
    var box = document.querySelector('.fx-nav .container');
    if (!window.IntersectionObserver) return;
    var watch = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
            if (!e.isIntersecting) return;
            var id = e.target.id;
            if (e.target.matches('.fx-ch')) shots.forEach(function (img) { img.classList.toggle('on', img.dataset.for === id); });
            links.forEach(function (a) {
                var on = a.hash === '#' + id;
                a.setAttribute('aria-current', on ? 'true' : 'false');
                if (on) box.scrollTo({ left: a.offsetLeft - (box.clientWidth - a.clientWidth) / 2, behavior: 'smooth' });
            });
        });
    }, { rootMargin: '-45% 0px -50% 0px' });
    document.querySelectorAll('.fx-ch, .fx-travel').forEach(function (c) { watch.observe(c); });
})();
