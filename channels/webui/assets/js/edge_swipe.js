// -- AI GENERATED CODE (Claude Opus 5.6) :: 2026-12-27 11:43 +08:00 harness:Claude
/*
 * iPhone and iPad: a swipe from the edge of the screen must not go back or forward.
 * there is no switch for it, so pages inside the app leave nothing to go back to, and where
 * that isn't enough (a Safari tab, older versions) a thin strip on the edge takes the swipe.
 * the strip is there because a touch listener on the whole page would slow down scrolling
 */
(() => {
    if (!('standalone' in navigator)) return;

    const STRIP_PX = 24;
    const TAP_PX = 10;
    const TAP_MS = 500;

    // #documents and #pi are pages inside the app
    window.navigation?.addEventListener('navigate', (event) => {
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
