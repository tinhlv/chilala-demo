/* Dropdowns in the site's colours. The native <select> stays in the form and keeps the value, so
   submitting, validation and prefill work as before. Without this script the native control shows. */
(function () {
    'use strict';
    var count = 0;
    function enhance(select) {
        var box = document.createElement('span'), button = document.createElement('button'), list = document.createElement('span');
        var id = 'dd-' + (++count), active = 0;
        box.className = 'dd';
        button.type = 'button';
        button.className = 'dd-button';
        button.setAttribute('role', 'combobox');
        button.setAttribute('aria-haspopup', 'listbox');
        button.setAttribute('aria-expanded', 'false');
        button.setAttribute('aria-controls', id);
        list.className = 'dd-list';
        list.id = id;
        list.setAttribute('role', 'listbox');
        list.hidden = true;
        var label = select.closest('label') || (select.id && document.querySelector('label[for="' + select.id + '"]'));
        var name = label && (label.querySelector('span:not(.ms)') || label);
        if (name && name !== label || label && !label.contains(select)) {
            name.id = name.id || id + '-label';
            button.setAttribute('aria-labelledby', name.id + ' ' + id + '-value');
        }
        button.innerHTML = '<span class="dd-value" id="' + id + '-value"></span>';
        select.parentNode.insertBefore(box, select);
        box.appendChild(select);
        box.appendChild(button);
        box.appendChild(list);
        select.classList.add('dd-native');
        select.tabIndex = -1;
        select.setAttribute('aria-hidden', 'true');

        function sync() {
            var o = select.options[select.selectedIndex];
            button.firstChild.textContent = o ? o.textContent : '';
            button.classList.toggle('empty', !select.value);
        }
        function mark(i) {
            var items = list.children;
            active = Math.max(0, Math.min(items.length - 1, i));
            for (var k = 0; k < items.length; k++) items[k].classList.toggle('active', k === active);
            button.setAttribute('aria-activedescendant', items[active].id);
            var el = items[active];
            if (el.offsetTop < list.scrollTop) list.scrollTop = el.offsetTop;
            else if (el.offsetTop + el.offsetHeight > list.scrollTop + list.clientHeight) list.scrollTop = el.offsetTop + el.offsetHeight - list.clientHeight;
        }
        function open() {
            list.innerHTML = '';
            Array.prototype.forEach.call(select.options, function (o, i) {
                var item = document.createElement('span');
                item.className = 'dd-option';
                item.id = id + '-' + i;
                item.setAttribute('role', 'option');
                item.setAttribute('aria-selected', i === select.selectedIndex);
                item.textContent = o.textContent;
                list.appendChild(item);
            });
            list.hidden = false;
            // open upwards when there is not enough room below (phones have a bar at the bottom)
            var r = button.getBoundingClientRect(), bar = window.innerWidth < 768 ? 90 : 8;
            var below = window.innerHeight - r.bottom - bar, above = r.top - (window.innerWidth < 992 ? 90 : 120); // header on top
            box.classList.toggle('up', below < list.offsetHeight && above > list.offsetHeight);
            button.setAttribute('aria-expanded', 'true');
            mark(select.selectedIndex);
            // neither side fits: scroll the page just enough to show the whole list
            var over = list.getBoundingClientRect().bottom + bar - window.innerHeight;
            if (!box.classList.contains('up') && over > 0) window.scrollBy({ top: over, behavior: 'smooth' });
        }
        function close() {
            list.hidden = true;
            button.setAttribute('aria-expanded', 'false');
            button.removeAttribute('aria-activedescendant');
        }
        function choose(i) {
            var changed = select.selectedIndex !== i;
            select.selectedIndex = i;
            close();
            sync();
            if (changed) {
                select.dispatchEvent(new Event('input', { bubbles: true }));
                select.dispatchEvent(new Event('change', { bubbles: true }));
            }
        }
        box.addEventListener('click', function (e) {
            e.preventDefault(); // inside a <label> a click would otherwise be passed on to the native select
            var item = e.target.closest('.dd-option');
            if (item) { choose(Array.prototype.indexOf.call(list.children, item)); button.focus(); }
            else if (e.target.closest('.dd-button')) { if (list.hidden) open(); else close(); }
        });
        if (label) label.addEventListener('click', function (e) {
            if (box.contains(e.target)) return;
            e.preventDefault();
            button.focus();
        });
        button.addEventListener('keydown', function (e) {
            var k = e.key;
            if (list.hidden) {
                if (k === 'ArrowDown' || k === 'ArrowUp') { e.preventDefault(); open(); }
                return;
            }
            if (k === 'ArrowDown') mark(active + 1);
            else if (k === 'ArrowUp') mark(active - 1);
            else if (k === 'Home') mark(0);
            else if (k === 'End') mark(list.children.length - 1);
            else if (k === 'Enter' || k === ' ') choose(active);
            else if (k === 'Escape') close();
            else { if (k === 'Tab') close(); return; }
            e.preventDefault();
        });
        document.addEventListener('click', function (e) {
            if (!box.contains(e.target)) close();
            if (e.target.closest('.lang-switch')) setTimeout(sync, 60);
        });
        select.addEventListener('change', sync);
        if (select.form) select.form.addEventListener('reset', function () { setTimeout(sync, 0); });
        window.addEventListener('load', sync);
        setTimeout(sync, 0); // after translation and any ?room= prefill
        sync();
    }
    document.querySelectorAll('main form select').forEach(enhance);
})();
