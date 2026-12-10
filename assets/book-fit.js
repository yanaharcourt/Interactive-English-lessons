/* Fits the open book page into the screen: if the text plus the
   smallest picture still overflow, shrink the text in small steps. */
(function () {
    const MIN = 0.7, STEP = 0.04;

    function fit() {
        const page = document.querySelector('.book-page.active:not(.cover-page)');
        if (!page) return;
        let f = 1;
        page.style.setProperty('--fit', f);
        const imgs = [...page.querySelectorAll('.page-image')];
        const tooSmall = () => imgs.some(img => img.getBoundingClientRect().height < 150);
        while ((page.scrollHeight > page.clientHeight + 1 || tooSmall()) && f > MIN) {
            f -= STEP;
            page.style.setProperty('--fit', f.toFixed(2));
        }
    }

    let raf = 0;
    const schedule = () => { cancelAnimationFrame(raf); raf = requestAnimationFrame(fit); };

    function start() {
        const book = document.querySelector('.book-content') || document.body;
        new MutationObserver(schedule).observe(book, { attributes: true, attributeFilter: ['class'], subtree: true });
        window.addEventListener('resize', schedule);
        document.querySelectorAll('.page-image').forEach(img => img.addEventListener('load', schedule));
        if (document.fonts && document.fonts.ready) document.fonts.ready.then(schedule);
        schedule();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();

/* Reading progress: remembers the page you stopped on in every book
   (shared with the bookshelf, which shows "continue reading"). */
(function () {
    const KEY = 'bookshelf-progress';
    const file = decodeURIComponent(location.pathname.split('/').pop());

    function load() {
        try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { return {}; }
    }
    function save(page, total) {
        try {
            const all = load();
            const prev = all[file] || {};
            all[file] = {
                page: page,
                total: total,
                done: prev.done || page === total - 1,
                ts: Date.now()
            };
            localStorage.setItem(KEY, JSON.stringify(all));
            localStorage.setItem('bookshelf-last', file);
        } catch (e) { /* storage unavailable: reading still works */ }
    }

    function start() {
        const pages = [...document.querySelectorAll('.book-page')];
        if (!pages.length) return;
        const saved = load()[file];
        if (saved && saved.page > 0 && saved.page < pages.length && typeof goToPage === 'function') {
            goToPage(saved.page);
        }
        const record = () => {
            const i = pages.findIndex(p => p.classList.contains('active'));
            if (i >= 0) save(i, pages.length);
        };
        new MutationObserver(record).observe(document.querySelector('.book-content') || document.body,
            { attributes: true, attributeFilter: ['class'], subtree: true });
        record();
    }

    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', start);
    else start();
})();
