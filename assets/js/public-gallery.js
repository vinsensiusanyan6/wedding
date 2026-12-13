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
