// Rooms page extras: guest filter for the comparison list and a booking bar on phones.
(function () {
    var filter = document.querySelector('.rc-filter'), rows = document.querySelectorAll('.rc-table tbody tr');
    if (filter) filter.addEventListener('click', function (e) {
        var button = e.target.closest('button');
        if (!button) return;
        filter.querySelectorAll('button').forEach(function (b) { b.setAttribute('aria-pressed', b === button); });
        rows.forEach(function (row) { row.hidden = button.dataset.guests !== '0' && row.dataset.adults !== button.dataset.guests; });
    });

    var bar = document.querySelector('.rm-bar');
    if (!bar || !window.IntersectionObserver) return;
    var name = bar.querySelector('.rm-name'), price = bar.querySelector('.rm-price'), link = bar.querySelector('a'), inView = new Set();
    var watch = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) { inView[e.isIntersecting ? 'add' : 'delete'](e.target); });
        var room = Array.from(inView).pop();
        // hidden while the room's own button is the one to use, i.e. outside the room blocks
        bar.classList.toggle('show', !!room);
        document.documentElement.classList.toggle('has-rm-bar', !!room);
        if (!room) return;
        // copy the nodes' text so the chosen language carries over
        name.textContent = room.querySelector('h3').textContent;
        price.textContent = room.querySelector('.room-price').textContent.trim();
        link.href = room.querySelector('.room-cta').getAttribute('href');
    }, { rootMargin: '-40% 0px -45% 0px' });
    document.querySelectorAll('.mz-room').forEach(function (r) { watch.observe(r); });
})();
