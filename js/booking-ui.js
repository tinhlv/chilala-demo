/* Booking controls: a date-range calendar over the two native date inputs, guest steppers and a price estimate.
   The inputs keep their values and names, so forms submit as before. Without this script the native controls stay. */
(function () {
    'use strict';
    function lang() { return document.documentElement.lang === 'vi' ? 'vi-VN' : 'en-GB'; }
    function iso(d) { return d.getFullYear() + '-' + ('0' + (d.getMonth() + 1)).slice(-2) + '-' + ('0' + d.getDate()).slice(-2); }
    function date(s) { var p = s.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
    function nights(a, b) { return Math.round((date(b) - date(a)) / 864e5); }
    function nice(s) { var p = s.split('-'); return date(s).toLocaleDateString(lang(), { weekday: 'short' }).replace('Th ', 'T').replace('Thứ ', 'T') + ', ' + p[2] + '/' + p[1]; }
    function nightText(n) { return lang() === 'vi-VN' ? n + ' đêm' : n + (n === 1 ? ' night' : ' nights'); }
    var today = iso(new Date());

    function range(checkin, checkout) {
        if (!checkin || !checkout || !window.HTMLDialogElement) return;
        var dialog = document.createElement('dialog'), view, picking = checkin, hover = '';
        dialog.className = 'cal';
        dialog.setAttribute('aria-label', 'Choose your dates');
        document.body.appendChild(dialog);

        var buttons = [checkin, checkout].map(function (input) {
            var b = document.createElement('button');
            b.type = 'button';
            b.className = 'cal-field';
            b.setAttribute('aria-haspopup', 'dialog');
            b.innerHTML = '<span class="cal-value"></span>';
            input.classList.add('cal-native');
            input.tabIndex = -1;
            input.insertAdjacentElement('afterend', b);
            b.addEventListener('click', function (e) {
                e.preventDefault();
                picking = input === checkout && checkin.value ? checkout : checkin;
                view = date(picking.value || checkin.value || today);
                view.setDate(1);
                draw();
                dialog.showModal();
                focusDay(picking.value || checkin.value || today);
            });
            // a click on the label should open the calendar, not the native one
            input.closest('label').addEventListener('click', function (e) { if (!b.contains(e.target)) { e.preventDefault(); b.click(); } });
            return b;
        });

        function labels() {
            [checkin, checkout].forEach(function (input, i) {
                var span = buttons[i].firstChild;
                buttons[i].classList.toggle('empty', !input.value);
                span.textContent = input.value ? nice(input.value) : 'Select date';
            });
        }

        function month(first) {
            var y = first.getFullYear(), m = first.getMonth(), html = '', i;
            var lead = (new Date(y, m, 1).getDay() + 6) % 7, days = new Date(y, m + 1, 0).getDate();
            html += '<div class="cal-month"><p class="cal-name">' + first.toLocaleDateString(lang(), { month: 'long', year: 'numeric' }) + '</p><div class="cal-grid">';
            for (i = 0; i < 7; i++) html += '<span class="cal-dow" aria-hidden="true">' + new Date(2024, 0, 1 + i).toLocaleDateString(lang(), { weekday: lang() === 'vi-VN' ? 'narrow' : 'short' }).slice(0, 2) + '</span>';
            if (lang() === 'vi-VN') html = html.replace(/(<span class="cal-dow"[^>]*>)[^<]*<\/span>/g, '$1§</span>');
            ['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].forEach(function (d) { html = html.replace('§', d); });
            for (i = 0; i < lead; i++) html += '<span></span>';
            for (i = 1; i <= days; i++) {
                var s = iso(new Date(y, m, i)), a = checkin.value, b = checkout.value || (picking === checkout ? hover : '');
                var off = s < today || (picking === checkout && a && s <= a && s !== a);
                var cls = (s === a ? ' start' : '') + (s === checkout.value ? ' end' : '') + (a && b && s > a && s < b ? ' between' : '') + (s === today ? ' today' : '');
                html += '<button type="button" class="cal-day' + cls + '" data-day="' + s + '"' + (off && s < today ? ' disabled' : '') +
                    ' aria-label="' + date(s).toLocaleDateString(lang(), { day: 'numeric', month: 'long', year: 'numeric' }) + '"' +
                    ' aria-pressed="' + (s === a || s === checkout.value) + '">' + i + '</button>';
            }
            return html + '</div></div>';
        }

        function draw() {
            var next = new Date(view.getFullYear(), view.getMonth() + 1, 1), n = checkin.value && checkout.value ? nights(checkin.value, checkout.value) : 0;
            dialog.innerHTML =
                '<div class="cal-head"><p class="cal-title">' + (picking === checkin ? 'Select your check-in date' : 'Select your check-out date') + '</p>' +
                    '<button type="button" class="cal-close" aria-label="Close">&#215;</button></div>' +
                '<div class="cal-body">' +
                    '<button type="button" class="cal-nav prev" aria-label="Previous month"' + (iso(view) <= today.slice(0, 8) + '01' ? ' disabled' : '') + '>&#8249;</button>' +
                    month(view) + month(next) +
                    '<button type="button" class="cal-nav next" aria-label="Next month">&#8250;</button>' +
                '</div>' +
                '<div class="cal-foot"><p class="cal-sum" aria-live="polite">' + (n ? '<strong>' + nightText(n) + '</strong> ' + nice(checkin.value) + ' → ' + nice(checkout.value) : '') + '</p>' +
                    '<button type="button" class="cal-clear">Clear dates</button><button type="button" class="cal-done">Done</button></div>';
        }

        function focusDay(s) {
            var el = dialog.querySelector('[data-day="' + s + '"]') || dialog.querySelector('.cal-day:not([disabled])');
            if (el) el.focus();
        }

        function commit() {
            checkin.dispatchEvent(new Event('change', { bubbles: true }));
            checkout.dispatchEvent(new Event('change', { bubbles: true }));
            labels();
        }

        function pick(s) {
            if (picking === checkin || !checkin.value || s <= checkin.value) {
                checkin.value = s;
                if (checkout.value && checkout.value <= s) checkout.value = '';
                picking = checkout;
            } else {
                checkout.value = s;
                picking = checkin;
            }
            var done = checkin.value && checkout.value && picking === checkin;
            checkout.min = '';
            commit();
            draw();
            focusDay(s);
            if (done) setTimeout(function () { if (dialog.open) dialog.close(); }, 350);
        }

        dialog.addEventListener('click', function (e) {
            var day = e.target.closest('.cal-day'), nav = e.target.closest('.cal-nav');
            if (day) pick(day.dataset.day);
            else if (nav) { view.setMonth(view.getMonth() + (nav.classList.contains('next') ? 1 : -1)); draw(); dialog.querySelector('.cal-nav.' + (nav.classList.contains('next') ? 'next' : 'prev')).focus(); }
            else if (e.target.closest('.cal-clear')) { checkin.value = checkout.value = ''; picking = checkin; commit(); draw(); }
            else if (e.target === dialog || e.target.closest('.cal-close, .cal-done')) dialog.close();
        });
        // arrow keys walk the days
        dialog.addEventListener('keydown', function (e) {
            var step = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[e.key], day = e.target.closest('.cal-day');
            if (!step || !day) return;
            e.preventDefault();
            var d = date(day.dataset.day);
            d.setDate(d.getDate() + step);
            if (iso(d) < today) return;
            if (!dialog.querySelector('[data-day="' + iso(d) + '"]')) { view = new Date(d.getFullYear(), d.getMonth(), 1); draw(); }
            focusDay(iso(d));
        });
        document.addEventListener('click', function (e) { if (e.target.closest('.lang-switch')) setTimeout(labels, 30); });
        checkin.addEventListener('change', labels);
        checkout.addEventListener('change', labels);
        labels();
    }

    // guest steppers
    document.querySelectorAll('.stepper').forEach(function (box) {
        var input = box.querySelector('input'), minus = box.querySelector('[data-step="-1"]'), plus = box.querySelector('[data-step="1"]');
        var min = +box.dataset.min, max = +box.dataset.max;
        function set(v) {
            input.value = Math.max(min, Math.min(max, v));
            minus.disabled = +input.value <= min;
            plus.disabled = +input.value >= max;
        }
        box.addEventListener('click', function (e) {
            var b = e.target.closest('[data-step]');
            if (b) set((parseInt(input.value, 10) || 0) + +b.dataset.step);
        });
        set(parseInt(input.value, 10) || 0);
        setTimeout(function () { set(parseInt(input.value, 10) || 0); }, 0); // after any ?adults= prefill
    });

    // estimate under the booking form
    var estimate = document.getElementById('estimate');
    if (estimate) {
        var PRICES = { 'King Suite Grande': 750000, 'King Balcony Studio': 900000, 'Familia Studio': 2000000, 'Casa Deluxe Apartment': 2800000, 'Familia Balcony Lux Studio': 2400000 };
        var room = document.getElementById('rooms_booking'), a = document.getElementById('checkin'), b = document.getElementById('checkout');
        var update = function () {
            var price = PRICES[room.value], n = a.value && b.value ? nights(a.value, b.value) : 0;
            estimate.hidden = !(price && n > 0);
            if (estimate.hidden) return;
            estimate.querySelector('.est-line').textContent = nightText(n) + ' × ' + price.toLocaleString('en-US') + ' VND';
            estimate.querySelector('strong').textContent = (n * price).toLocaleString('en-US') + ' VND';
        };
        [room, a, b].forEach(function (el) { el.addEventListener('change', update); });
        document.addEventListener('click', function (e) { if (e.target.closest('.lang-switch')) setTimeout(update, 30); });
        setTimeout(update, 0);
    }

    window.ChilalaRange = range;
})();
