// Phone and tablet menu: a drawer that slides in from the right (own code, no library).
// <dialog> gives the dimmed backdrop, Escape to close and keeps focus inside the menu.
(function () {
    var source = document.querySelector('#mainNav > ul');
    var drawer = document.createElement('dialog');
    if (!source || !drawer.showModal) return; // old browsers keep the original menu

    drawer.className = 'drawer';
    drawer.setAttribute('aria-label', 'Menu');
    drawer.innerHTML = '<div class="drawer-box">' +
        '<button type="button" class="drawer-close" aria-label="Close menu">&times;</button>' +
        '<img src="img/chilala/logo-color.png" alt="Chilala Hoi An">' +
        '<nav><ul><li><a href="index.html">Home</a></li></ul></nav>' +
        '<div class="lang-switch drawer-langs"></div>' +
        '<a class="drawer-phone" href="tel:+84909720720">0909.720.720</a></div>';
    var list = drawer.querySelector('ul'), langs = drawer.querySelector('.drawer-langs');
    Array.prototype.forEach.call(source.children, function (item) {
        if (item.classList.contains('lang-switch')) {
            Array.prototype.forEach.call(item.children, function (b) { langs.appendChild(b.cloneNode(true)); });
            return;
        }
        var li = document.createElement('li'), link = item.querySelector('a').cloneNode(true);
        link.className = link.classList.contains('btn_1') ? 'drawer-book' : '';
        li.appendChild(link);
        list.appendChild(li);
    });
    document.body.appendChild(drawer);

    drawer.addEventListener('click', function (e) {
        var flag = e.target.closest('.drawer-langs button');
        if (flag) document.querySelector('#mainNav .lang-switch [data-lang="' + flag.dataset.lang + '"]').click();
        // the dialog itself is only hit when the backdrop is tapped
        else if (e.target === drawer || e.target.closest('.drawer-close, a')) drawer.close();
    });
    drawer.addEventListener('close', function () { document.documentElement.classList.remove('drawer-open'); });

    var small = window.matchMedia('(max-width: 991px)');
    document.addEventListener('click', function (e) {
        if (!small.matches || !e.target.closest('header .open_close_menu')) return;
        e.preventDefault();
        e.stopPropagation(); // stop the template's old menu from opening as well
        drawer.showModal();
        document.documentElement.classList.add('drawer-open');
    }, true);
    small.addEventListener('change', function () { if (!small.matches && drawer.open) drawer.close(); });
})();
