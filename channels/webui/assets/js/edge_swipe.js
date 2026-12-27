// -- AI GENERATED CODE (Claude Opus 5.6) :: 2026-12-27 12:20 +08:00 harness:Claude
/*
 * iPhone and iPad: a swipe from the edge of the screen must not go back or forward.
 * there is no switch for it, so:
 * - pages inside the app leave nothing to go back to
 * - where there is something (a Safari tab, after a login), a thin strip on the edge takes the swipe.
 *   a touch listener on the whole page would slow down scrolling
 * - if iOS goes back anyway, it lands on the page you are on, instead of loading the one before the app
 */
(() => {
    if (!('standalone' in navigator)) return;

    const STRIP_PX = 24;
    const TAP_PX = 10;
    const TAP_MS = 500;

    let guardIndex = null;
    let pageBeforeSwipe = null;
    const entryIndex = () => window.navigation?.currentEntry?.index ?? 0;
    const onGuard = () => guardIndex !== null && entryIndex() >= guardIndex;

    // iOS skips history entries that no tap has made, init.js's guard too. in Chrome a swipe then went to
    // its New Tab page, with a gesture of its own that no page can stop and a white cover for 3 seconds
    document.addEventListener('click', (event) => {
        const nothingBefore = navigator.standalone && history.length === 1;
        if (onGuard() || nothingBefore || !event.isTrusted) return;
        history.pushState(null, '', location.href);
        guardIndex = entryIndex();
    }, true);

    // a swipe went back anyway: keep the page and return to the guard, ready for the next one
    window.addEventListener('popstate', () => {
        // older versions can't tell a swipe from an opened # page, the next tap sets a new guard
        if (!window.navigation) guardIndex = null;
        if (guardIndex === null || onGuard()) return;
        if (pageBeforeSwipe) history.replaceState(history.state, '', pageBeforeSwipe);
        history.forward();
    });

    // #documents and #pi are pages inside the app
    window.navigation?.addEventListener('navigate', (event) => {
        if (event.navigationType === 'traverse') pageBeforeSwipe = location.href;
        if (event.navigationType !== 'push' || !event.hashChange || !event.cancelable) return;
        event.preventDefault();
        location.replace(event.destination.url);
    });

    function addStrip(side, canGo) {
        const strip = document.createElement('div');
        strip.style.cssText = `position: fixed; top: 0; bottom: 0; ${side}: 0; width: ${STRIP_PX}px; z-index: 20000`;

        const clickBelow = ({ clientX, clientY }) => {
            const below = document.elementsFromPoint(clientX, clientY).find(element => element !== strip);
            below?.closest('input, textarea, select, [contenteditable]')?.focus();
            below?.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window, clientX, clientY }));
        };

        let start = null;
        strip.addEventListener('touchstart', (event) => {
            event.preventDefault();
            const { clientX, clientY } = event.touches[0];
            start = event.touches.length === 1 ? { clientX, clientY, at: event.timeStamp } : null;
        }, { passive: false });
        strip.addEventListener('touchend', (event) => {
            const end = event.changedTouches[0];
            const tapped = start && event.timeStamp - start.at < TAP_MS
                && Math.hypot(end.clientX - start.clientX, end.clientY - start.clientY) < TAP_PX;
            if (tapped) clickBelow(end);
        });
        // a mouse or trackpad on iPad
        strip.addEventListener('click', clickBelow);

        const showWhenNeeded = () => { strip.hidden = window.navigation?.[canGo] === false; };
        window.navigation?.addEventListener('currententrychange', showWhenNeeded);
        showWhenNeeded();
        document.body.append(strip);
    }

    document.addEventListener('DOMContentLoaded', () => {
        addStrip('left', 'canGoBack');
        addStrip('right', 'canGoForward');
    });
})();
