(() => {
    const toggle = document.querySelector('.menu-toggle');
    const dropdown = document.getElementById('silimDropdown');

    function setMenu(open) {
        dropdown.hidden = !open;
        toggle.setAttribute('aria-expanded', String(open));
    }
    toggle.addEventListener('click', () => setMenu(dropdown.hidden));
    dropdown.addEventListener('click', () => setMenu(false));
    document.addEventListener('click', event => {
        if (!toggle.parentElement.contains(event.target)) setMenu(false);
    });
    document.addEventListener('keydown', event => {
        if (event.key === 'Escape' && !dropdown.hidden) {
            setMenu(false);
            toggle.focus();
        }
    });
    toggle.parentElement.addEventListener('focusout', event => {
        if (!toggle.parentElement.contains(event.relatedTarget)) setMenu(false);
    });

    const region = document.querySelector('#bolge');
    if (region) {
        function showRegion() {
            const selected = Array.from(dropdown.querySelectorAll('a')).find(link => link.hash === location.hash);
            region.hidden = !selected;
            if (!selected) return;
            region.querySelector('span').textContent = selected.textContent + ' · Mermer silim ve parlatma';
            region.scrollIntoView({ block: 'center' });
        }
        window.addEventListener('hashchange', showRegion);
        showRegion();
    }

    const waveButton = document.querySelector('.dalga-dugme');
    if (waveButton) {
        const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
        function setWaves(enabled) {
            document.documentElement.classList.toggle('dalga-aktif', enabled);
            waveButton.setAttribute('aria-label', enabled ? 'Dalga animasyonunu duraklat' : 'Dalga animasyonunu oynat');
        }
        function syncMotion() {
            waveButton.hidden = !reduced.matches;
            setWaves(false);
        }
        syncMotion();
        reduced.addEventListener?.('change', syncMotion);
        waveButton.addEventListener('click', () => setWaves(!document.documentElement.classList.contains('dalga-aktif')));
    }

    const hero = document.querySelector('.hero');
    if (hero) {
        const photos = ['media/mermer-zemin.webp', 'after2.jpeg', 'Medya (3).jpg'];
        let current = 0;
        hero.querySelectorAll('.slayt button').forEach((button, index) => {
            button.addEventListener('click', () => {
                current = (current + (index ? 1 : -1) + photos.length) % photos.length;
                const next = current;
                const image = new Image();
                image.onload = () => {
                    if (current !== next) return;
                    hero.style.backgroundImage = 'url("' + photos[next] + '")';
                    document.getElementById('sira').textContent = String(next + 1).padStart(2, '0');
                };
                image.src = photos[next];
            });
        });
    }

    const modal = document.querySelector('#resimModal');
    if (modal) {
        const large = modal.querySelector('img');
        document.querySelectorAll('.resim-alani').forEach(button => {
            button.addEventListener('click', () => {
                const image = button.querySelector('img');
                large.src = image.src;
                large.alt = image.alt;
                modal.showModal();
            });
        });
        modal.querySelector('.kapat').addEventListener('click', () => modal.close());
        modal.addEventListener('click', event => {
            if (event.target === modal) modal.close();
        });
    }

    document.querySelectorAll('.kaydirici').forEach(slider => {
        const box = slider.parentElement;
        const before = box.querySelector('.resim-oncesi');
        function compare() {
            // Kaydırıcı tutamacının merkezini ayırıcı çizgiyle hizala.
            const point = 'calc(' + slider.value + '% + ' + (20 - slider.value * 0.4) + 'px)';
            box.style.setProperty('--konum', point);
            before.style.clipPath = 'polygon(0 0, ' + point + ' 0, ' + point + ' 100%, 0 100%)';
        }
        slider.addEventListener('input', compare);
        compare();
    });

})();
