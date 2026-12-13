(() => {
    const player = document.querySelector('.film-oynatici');
    const video = player.querySelector('video');
    const cover = player.querySelector('.film-kapak');
    const controls = player.querySelector('.film-kontrol');
    const play = player.querySelector('.film-oynat');
    const sound = player.querySelector('.film-ses');
    const progress = player.querySelector('.film-ilerleme span');
    const fallback = player.querySelector('.film-yedek');
    const sources = video.querySelectorAll('source[data-src]');
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)');

    let loaded = false;
    let visible = false;
    let manualPause = false;

    function loadFilm() {
        if (loaded) return;
        loaded = true;
        video.preload = 'metadata';
        sources.forEach(source => { source.src = source.dataset.src; });
        video.load();
    }

    function updateControls() {
        const playing = !video.paused && !video.ended;
        play.classList.toggle('aktif', playing);
        play.setAttribute('aria-label', playing ? 'Duraklat' : video.ended ? 'Tekrar oynat' : 'Oynat');
        sound.classList.toggle('aktif', !video.muted);
        sound.setAttribute('aria-label', video.muted ? 'Sesi aç' : 'Sesi kapat');
    }

    async function startFilm() {
        loadFilm();
        try {
            await video.play();
        } catch (error) {
            // Tarayıcı otomatik oynatmayı engellerse düğme kullanılabilir.
            if (error.name !== 'AbortError') updateControls();
        }
    }

    function syncPlayback() {
        if (!visible || document.hidden) {
            video.pause();
        } else if (video.paused && !manualPause && !video.ended && !reducedMotion.matches) {
            video.muted = true;
            startFilm();
        }
    }

    function showFallback() {
        controls.hidden = true;
        fallback.hidden = false;
        cover.hidden = false;
    }

    controls.hidden = false;
    fallback.hidden = true;
    video.muted = true;
    video.addEventListener('error', showFallback);
    sources[sources.length - 1].addEventListener('error', showFallback);
    video.addEventListener('playing', () => { cover.hidden = true; });
    for (const event of ['play', 'pause', 'ended', 'volumechange']) {
        video.addEventListener(event, updateControls);
    }
    video.addEventListener('timeupdate', () => {
        const ratio = video.duration ? video.currentTime / video.duration : 0;
        progress.style.transform = `scaleX(${ratio})`;
    });

    play.addEventListener('click', () => {
        manualPause = !video.paused;
        if (manualPause) video.pause();
        else startFilm();
    });
    sound.addEventListener('click', () => {
        video.muted = !video.muted;
        updateControls();
    });

    // Eski tarayıcılarda film yalnızca oynat düğmesiyle yüklenir.
    if (!('IntersectionObserver' in window)) return;

    // site.js bu dosyayı yalnızca oynatıcıya yaklaşınca etkinleştirir.
    if (!reducedMotion.matches && !document.hidden) loadFilm();

    const playback = new IntersectionObserver(entries => {
        const entry = entries[entries.length - 1];
        player.closest('.tanitim').classList.toggle('film-gorunur', entry.isIntersecting);
        visible = entry.intersectionRatio >= 0.5;
        syncPlayback();
    }, { threshold: [0, 0.5] });

    playback.observe(video);
    document.addEventListener('visibilitychange', syncPlayback);
    reducedMotion.addEventListener?.('change', () => {
        if (reducedMotion.matches) video.pause();
        else syncPlayback();
    });
})();
