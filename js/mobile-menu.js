// Phone action bar: call, Zalo and booking are always one tap away.
(function () {
    if (/\/booking(\.html)?$/.test(location.pathname)) return; // that page is already the booking form
    function icon(d) {
        return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
    }
    var bar = document.createElement('nav');
    bar.className = 'm-bar';
    bar.setAttribute('aria-label', 'Quick actions');
    bar.innerHTML =
        '<a href="tel:+84909720720">' + icon('M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z') + '<span>Call</span></a>' +
        '<a href="https://zalo.me/0909720720" target="_blank" rel="noopener">' + icon('M4 5h16v11H10l-5 4v-4H4zM8 9h8M8 12h5') + '<span>Zalo</span></a>' +
        '<a class="m-book" href="booking.html#booking_section">' + icon('M4 6h16v14H4zM4 10h16M8 3v5M16 3v5') + '<span>Book Now</span></a>';
    document.body.appendChild(bar);
    document.documentElement.classList.add('has-m-bar');
})();

// Phone and tablet menu: a drawer that slides in from the right (own code, no library).
// Layout: logo + flags + close / title bar / links with icons / contact block pinned at the bottom.
// <dialog> gives the dimmed backdrop, Escape to close and keeps focus inside the menu.
(function () {
    var source = document.querySelector('#mainNav > ul');
    var drawer = document.createElement('dialog');
    if (!source || !drawer.showModal) return; // old browsers keep the original menu

    function icon(d) {
        return '<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"><path d="' + d + '"/></svg>';
    }
    var ICONS = {
        'index.html': 'M4 11l8-7 8 7M6 10v10h12V10M10 20v-6h4v6',
        'about.html': 'M5 21V4h14v17M3 21h18M9 8h1M14 8h1M9 12h1M14 12h1M10 21v-4h4v4',
        'rooms.html': 'M3 19V6M3 15h18v4M7 12a2 2 0 1 0 0-4 2 2 0 0 0 0 4M11 15V9h6a4 4 0 0 1 4 4v2',
        'facilities.html': 'M5 9h11v5a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5zM16 10h2a2.5 2.5 0 0 1 0 5h-2M8 3v3M12 3v3',
        'gallery.html': 'M4 5h16v14H4zM4 16l5-5 4 4 3-3 4 4M15 9h.01',
        'blog.html': 'M12 6c-2-1.5-5-2-8-1v13c3-1 6-.5 8 1 2-1.5 5-2 8-1V5c-3-1-6-.5-8 1zM12 6v13',
        'contact.html': 'M3 6h18v12H3zM3 7l9 6 9-6',
        pin: 'M12 21s-7-6-7-11a7 7 0 0 1 14 0c0 5-7 11-7 11zM12 12.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5',
        phone: 'M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a1 1 0 0 1-1 1A15 15 0 0 1 4 5a1 1 0 0 1 1-1z',
        next: 'M9 5l7 7-7 7',
        back: 'M15 5l-7 7 7 7'
    };
    var ROOMS = [['suite', 'King Suite Grande'], ['balcony', 'King Balcony Studio'], ['family', 'Familia Studio'],
        ['casa', 'Casa Deluxe Apartment'], ['lux', 'Familia Balcony Lux Studio']];
    var page = location.pathname.split('/').pop().replace(/\.html$/, '') || 'index';

    drawer.className = 'drawer';
    drawer.setAttribute('aria-label', 'Menu');
    drawer.innerHTML =
        '<div class="drawer-box">' +
            '<div class="drawer-head">' +
                '<a href="index.html"><img src="img/chilala/logo-light.png" width="132" height="52" alt="Chilala Hoi An"></a>' +
                '<div class="lang-switch drawer-langs"></div>' +
                '<button type="button" class="drawer-close" aria-label="Close menu">' + icon('M6 6l12 12M18 6L6 18') + '</button>' +
            '</div>' +
            '<div class="drawer-title">' +
                '<button type="button" class="drawer-back" aria-label="Back" hidden>' + icon(ICONS.back) + '</button>' +
                '<p class="drawer-title-main">Menu</p><p class="drawer-title-sub" hidden>Accommodation</p>' +
            '</div>' +
            '<nav class="drawer-scroll">' +
                '<ul class="drawer-main"></ul>' +
                '<ul class="drawer-sub" id="drawer-rooms" hidden><li><a href="rooms.html">View all rooms</a></li>' +
                    ROOMS.map(function (r) { return '<li><a href="rooms.html#' + r[0] + '">' + r[1] + '</a></li>'; }).join('') +
                '</ul>' +
            '</nav>' +
            '<div class="drawer-foot">' +
                '<div class="drawer-info">' + icon(ICONS.pin) + '<div><span>60 Hung Vuong, Hoi An Ward, Da Nang City</span>' +
                    '<a href="https://www.google.com/maps/search/?api=1&amp;query=60+Hung+Vuong+Hoi+An" target="_blank" rel="noopener">View on map</a></div></div>' +
                '<div class="drawer-info">' + icon(ICONS['contact.html']) + '<a href="mailto:contact@chilala.com">contact@chilala.com</a></div>' +
                '<div class="drawer-actions"><a class="drawer-book" href="booking.html">Book Now</a>' +
                    '<a class="drawer-phone" href="tel:+84909720720">' + icon(ICONS.phone) + '0909.720.720</a></div>' +
                '<div class="drawer-social">' +
                    '<a href="https://zalo.me/0909720720" target="_blank" rel="noopener">Zalo</a>' +
                    '<a href="https://wa.me/84909720720" target="_blank" rel="noopener" aria-label="WhatsApp"><i class="bi bi-whatsapp" aria-hidden="true"></i></a>' +
                '</div>' +
            '</div>' +
        '</div>';

    var main = drawer.querySelector('.drawer-main'), sub = drawer.querySelector('.drawer-sub');
    var langs = drawer.querySelector('.drawer-langs'), back = drawer.querySelector('.drawer-back');

    function addItem(href, label) {
        var li = document.createElement('li');
        var el = document.createElement(href === 'rooms.html' ? 'button' : 'a');
        if (href === 'rooms.html') { el.type = 'button'; el.setAttribute('aria-controls', 'drawer-rooms'); el.className = 'drawer-more'; }
        else el.href = href;
        if (href === page + '.html') el.setAttribute('aria-current', 'page');
        el.innerHTML = '<span class="drawer-ico">' + icon(ICONS[href] || ICONS.next) + '</span><span class="drawer-label"></span>' +
            (href === 'rooms.html' ? '<span class="drawer-arrow">' + icon(ICONS.next) + '</span>' : '');
        el.querySelector('.drawer-label').textContent = label;
        li.appendChild(el);
        main.appendChild(li);
    }
    Array.prototype.forEach.call(source.children, function (item) {
        if (item.classList.contains('lang-switch')) {
            Array.prototype.forEach.call(item.children, function (b) { langs.appendChild(b.cloneNode(true)); });
            return;
        }
        var link = item.querySelector('a');
        // Book Now already has its own button in the bottom block
        if (!link.classList.contains('btn_1')) addItem(link.getAttribute('href'), link.textContent.trim());
    });
    document.body.appendChild(drawer);

    function showRooms(on) {
        main.hidden = on;
        sub.hidden = back.hidden = !on;
        drawer.querySelector('.drawer-title-main').hidden = on;
        drawer.querySelector('.drawer-title-sub').hidden = !on;
        drawer.querySelector('.drawer-scroll').scrollTop = 0;
    }

    drawer.addEventListener('click', function (e) {
        var flag = e.target.closest('.drawer-langs button');
        if (flag) document.querySelector('#mainNav .lang-switch [data-lang="' + flag.dataset.lang + '"]').click();
        else if (e.target.closest('.drawer-more')) { showRooms(true); back.focus(); }
        else if (e.target.closest('.drawer-back')) { showRooms(false); main.querySelector('.drawer-more').focus(); }
        // the dialog itself is only hit when the backdrop is tapped
        else if (e.target === drawer || e.target.closest('.drawer-close, a')) shut();
    });
    // slide out before the dialog really closes
    var closing = 0;
    function shut() {
        if (!drawer.open || closing) return;
        drawer.classList.remove('is-in');
        closing = setTimeout(function () { closing = 0; drawer.close(); }, 300);
    }
    drawer.addEventListener('cancel', function (e) { e.preventDefault(); shut(); }); // Escape key
    // swipe the panel to the right to close it
    var startX = null, startY = 0;
    drawer.addEventListener('touchstart', function (e) { startX = e.touches[0].clientX; startY = e.touches[0].clientY; }, { passive: true });
    drawer.addEventListener('touchend', function (e) {
        var t = e.changedTouches[0];
        if (startX !== null && t.clientX - startX > 70 && Math.abs(t.clientY - startY) < 60) shut();
        startX = null;
    }, { passive: true });
    drawer.addEventListener('close', function () { drawer.classList.remove('is-in'); document.documentElement.classList.remove('drawer-open'); });

    var small = window.matchMedia('(max-width: 991px)');
    document.addEventListener('click', function (e) {
        if (!small.matches || !e.target.closest('header .open_close_menu')) return;
        e.preventDefault();
        e.stopPropagation(); // stop the template's old menu from opening as well
        showRooms(false);
        drawer.showModal();
        drawer.getBoundingClientRect(); // start from off screen, then slide in
        drawer.classList.add('is-in');
        document.documentElement.classList.add('drawer-open');
    }, true);
    small.addEventListener('change', function () { if (!small.matches && drawer.open) { drawer.classList.remove('is-in'); drawer.close(); } });
})();
