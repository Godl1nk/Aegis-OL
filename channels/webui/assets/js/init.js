marked.setOptions({
    breaks: true,
    gfm: true
});

document.body.classList.toggle('no-frosted', localStorage.getItem('frostedGlassEnabled') === 'false');

document.addEventListener('contextmenu', (event) => event.preventDefault(), true);

// -- AI GENERATED CODE (Claude Opus 5.5) :: 2026-12-21 23:40 +08:00 harness:Claude
// only landing back on the first entry re-pushes; re-pushing on every popstate also trapped back inside #hash pages
// an app on the iPhone's home screen starts with nothing to go back to, so it needs no guard (edge_swipe.js)
if (!navigator.standalone) {
    history.replaceState({ backGuard: true }, '', location.href);
    history.pushState(null, '', location.href);
}
window.addEventListener('popstate', (event) => {
    if (event.state?.backGuard) history.pushState(null, '', location.href);
});

async function initializeOpenLumara() {
    // -- AI GENERATED CODE (GPT-6.2-Sol) :: 2026-11-24 07:36 +08:00 harness:Codex
    // the chat runs under its header, window.css needs to know how far
    const chatHeader = document.querySelector('#chat-window > header');
    if (chatHeader) {
        new ResizeObserver(() => {
            document.documentElement.style.setProperty('--header-height', `${chatHeader.offsetHeight}px`);
        }).observe(chatHeader);
    }

    Alpine.store("system", SYSTEM_STORE);
    Alpine.store("ui", UI_STORE);
    Alpine.store("settings", SETTINGS_STORE);
    Alpine.store("chat", CHAT_STORE);
    Alpine.store('stream', STREAM_STORE);
    Alpine.store('theme', THEME_STORE);
    Alpine.store('audio', AUDIO_STORE);
    Alpine.store('background', BACKGROUND_STORE);
    Alpine.store('upload', UPLOAD_STORE);
    Alpine.store('imageViewer', IMAGE_VIEWER_STORE);
    Alpine.store('htmlPreview', HTML_PREVIEW_STORE);
    Alpine.store('palette', PALETTE);
    Alpine.store('keyboard', KEYBOARD_STORE);
    Alpine.store('notifications', NOTIFY_STORE);

    // -- AI GENERATED CODE (GPT-6.2-Astra) :: 2026-11-30 08:04 +08:00 harness:Codex
    // Alpine initializes each store on registration. Register directives before the first await.
    // pass Alpine's cleanup hook through, or autoScroll's teardown is ignored and its listeners leak per element
    Alpine.directive('auto-scroll', (el, modifiers, { cleanup }) => cleanup(autoScroll(el)));
    Alpine.directive('md', markdownRender);

    // fade-in variants for streamed text (reasoning, tool args/results)
    Alpine.directive('fade-text', Alpine.skipDuringClone(fadeTextRender));
    Alpine.directive('fade-html', Alpine.skipDuringClone((el, d, c) => fadeTextRender(el, d, c, true)));

    // .boxed only when content overflows max-height (only scrollable tool values get the soft bg)
    Alpine.directive('box', (el, modifiers, { cleanup }) => cleanup(boxIfScrolls(el)));

    // bubbles only grow during a stream, never shrink - makes step/toolcall collapse look seamless
    Alpine.directive('height-ratchet', (el, { expression }, { evaluateLater, effect, cleanup }) =>
        heightRatchet(el, evaluateLater(expression), effect, cleanup));

    // fading indicators hold their vertical spot instead of being shoved down by the
    // bubble that replaces them. that bubble lands in the same tick as the leave
    // classes, so the spot is only knowable from the frame before: track it per frame
    Alpine.directive('hold-on-leave', (el, { expression, modifiers }, { cleanup }) => cleanup(holdOnLeave(el, expression, modifiers.includes('out-of-flow'))));

    // sticky user message floating above the assistant message being viewed
    Alpine.directive('prompt-marker', (el, { expression }, { evaluateLater, cleanup }) => {
        const run = evaluateLater(expression);
        cleanup(promptMarker(el, (intersecting) => run(() => {}, { scope: { intersecting } })));
    });

    Alpine.directive('long-press', (el, modifiers, { cleanup }) => cleanup(longPressBind(el)));

    Alpine.directive('peek-scroller', (el, modifiers, { cleanup }) => cleanup(window.initPeekScroller(el)));

    Alpine.directive('cmd-icon', (el, { expression }, { evaluate }) => {
        el.replaceChildren();

        const sprite = document.getElementById('cmd-icons');
        const src = sprite && sprite.querySelector(`[data-cmdi="${evaluate(expression)}"]`);
        const fallback = sprite && sprite.querySelector('[data-cmdi="sparkle"]');

        if (src || fallback) el.appendChild((src ?? fallback).firstElementChild.cloneNode(true));
    });

    await connectWebSocket();

    if ('serviceWorker' in navigator) {
        // updateViaCache 'none': never answer sw.js update checks from the HTTP cache
        navigator.serviceWorker.register('/sw.js', { updateViaCache: 'none' });

        if (navigator.serviceWorker.controller) {
            let swReloadDone = false;
            navigator.serviceWorker.addEventListener('controllerchange', () => {
                if (swReloadDone) { return; }
                swReloadDone = true;
                console.log('Service worker updated: reloading for fresh assets..');
                window.location.reload();
            });
        }
    }

    await Alpine.store('system').loadData();

    if (!window.ADMIN_SETTINGS_DISABLED && SYSTEM_STORE.autoCheckEnabled()) {
        setTimeout(() => Alpine.store('system').checkForUpdates(), 4000);
    }

    try {
        await Alpine.store('chat').load();
        await resumeChatSession(Alpine.store('chat'), Alpine.store('stream'));

        // masked scroll-to-bottom: never paint the chat top first
        await Alpine.store('chat').anchorToBottom();
    } finally {
        // never leave the chat hidden, whatever happened above
        document.getElementById('messages')?.classList.remove('anchor-hidden');
    }

    // static element: attached here rather than via directive, so this
    // never depends on alpine's tree-walk timing
    const messagesEl = document.getElementById('messages');
    if (messagesEl) bubbleIn(messagesEl);

    document.getElementById('user-input')?.focus();

    await registerKeyboardShortcuts();
}

document.addEventListener('alpine:init', async () => {
    try {
        await initializeOpenLumara();
    } catch (error) {
        console.error('OpenLumara initialization failed:', error);
        window.hidePageLoader?.();
    } finally {
        Alpine.nextTick(() => window.hidePageLoader?.());
    }
});
