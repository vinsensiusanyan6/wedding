/* Galeri dari Google Drive (opsional).
   - Hanya dipanggil saat bagian galeri mendekati layar (bukan saat halaman dibuka)
   - Tanpa cache-buster pada URL foto, jadi foto yang sudah diunduh tidak diunduh ulang
   - Set ENABLE_REMOTE_GALLERY = false untuk memakai foto lokal saja (paling ringan) */
(function () {

  const ENABLE_REMOTE_GALLERY = false;

  const GALLERY_API_URL = 'https://script.google.com/macros/s/AKfycbzHT3gwV-qpFUMKgu26zE7Xt_P4LqRA_bnIKMLv-ga1fJP1YQTevBhduNvi_y8fV_pbKQ/exec';

  if (!ENABLE_REMOTE_GALLERY) return;

  function applyGallery(result) {
    const photos = (result && result.photos) || {};
    document.querySelectorAll('[data-slot]').forEach(img => {
      const item = photos[img.dataset.slot];
      if (item && item.url && img.getAttribute('src') !== item.url) {
        img.src = item.url;
      }
    });
  }

  function load() {
    const cb = '__gallery_' + Date.now();
    const s = document.createElement('script');
    const done = () => { delete window[cb]; s.remove(); };
    window[cb] = data => { applyGallery(data); done(); };
    s.onerror = done;
    s.src = GALLERY_API_URL + '?action=list&callback=' + cb + '&ts=' + Date.now();
    document.head.appendChild(s);
  }

  function init() {
    const section = document.getElementById('gallery');
    if (!section || !('IntersectionObserver' in window)) {
      setTimeout(load, 3000);
      return;
    }
    const io = new IntersectionObserver(entries => {
      if (entries.some(e => e.isIntersecting)) {
        io.disconnect();
        load();
      }
    }, { rootMargin: '600px 0px' });
    io.observe(section);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();

/* Klik foto galeri untuk membukanya besar.
   Tutup: tombol ×, tap area gelap, atau Esc. Geser / panah untuk pindah foto. */
(function () {

  function init() {
    const imgs = Array.from(document.querySelectorAll('.gallery-grid img'));
    if (!imgs.length || !window.HTMLDialogElement) return;

    const box = document.createElement('dialog');
    box.className = 'lightbox';
    box.innerHTML =
      '<img alt="">' +
      '<button type="button" class="lb-close" aria-label="Tutup">×</button>' +
      '<button type="button" class="lb-prev" aria-label="Foto sebelumnya">‹</button>' +
      '<button type="button" class="lb-next" aria-label="Foto berikutnya">›</button>';
    document.body.appendChild(box);

    const big = box.querySelector('img');
    let index = 0;

    function show(i) {
      index = (i + imgs.length) % imgs.length;
      big.src = imgs[index].currentSrc || imgs[index].src;
      big.alt = imgs[index].alt;
    }

    imgs.forEach((img, i) => {
      const frame = img.closest('figure') || img;
      const open = () => {
        show(i);
        box.showModal();
        document.documentElement.style.overflow = 'hidden';
      };
      frame.style.cursor = 'pointer';
      frame.tabIndex = 0;
      frame.addEventListener('click', open);
      frame.addEventListener('keydown', e => {
        if (e.key === 'Enter') { e.preventDefault(); open(); }
      });
    });

    box.addEventListener('click', e => {
      if (e.target.closest('.lb-prev')) show(index - 1);
      else if (e.target.closest('.lb-next')) show(index + 1);
      else if (e.target !== big) box.close();
    });
    box.addEventListener('keydown', e => {
      if (e.key === 'ArrowLeft') show(index - 1);
      if (e.key === 'ArrowRight') show(index + 1);
    });
    box.addEventListener('close', () => {
      document.documentElement.style.overflow = '';
    });

    let startX = null;
    box.addEventListener('touchstart', e => {
      startX = e.touches.length === 1 ? e.touches[0].clientX : null;
    }, { passive: true });
    box.addEventListener('touchend', e => {
      if (startX === null) return;
      const dx = e.changedTouches[0].clientX - startX;
      if (Math.abs(dx) > 50) show(index + (dx < 0 ? 1 : -1));
      startX = null;
    }, { passive: true });
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', init);
  } else {
    init();
  }

})();
