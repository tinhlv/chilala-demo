/* Check-in / check-out pair: no past dates, check-out always after check-in. */
function ChilalaDates(checkin, checkout, changed) {
    'use strict';
    function iso(d) { return new Date(d.getTime() - d.getTimezoneOffset() * 60000).toISOString().slice(0, 10); }
    function sync() {
        var today = new Date(), first = checkin.value ? new Date(checkin.value + 'T00:00') : today;
        var next = new Date(first.getTime()); next.setDate(next.getDate() + 1);
        checkin.min = iso(today);
        checkout.min = iso(next);
        if (checkin.value && checkin.value < checkin.min) checkin.value = '';
        if (checkout.value && checkout.value < checkout.min) checkout.value = '';
        if (changed) changed();
    }
    checkin.addEventListener('change', sync);
    checkout.addEventListener('change', sync);
    sync();
}
