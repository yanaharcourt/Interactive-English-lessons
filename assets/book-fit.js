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
