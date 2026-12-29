/* Small, progressive enhancements; all content is readable without JavaScript. */
(() => {
  const previewToggle = document.querySelector('.preview-toggle');
  if (previewToggle) {
    const previews = document.querySelectorAll('.home-demos picture source');
    const motion = window.matchMedia(previews[0].media);
    const setPreviews = playing => {
      previews.forEach(source => { source.media = playing ? 'all' : 'not all'; });
      previewToggle.classList.toggle('paused', !playing);
      previewToggle.textContent = playing ? 'Pause previews' : 'Play previews';
    };
    setPreviews(motion.matches);
    previewToggle.hidden = false;
    previewToggle.addEventListener('click', () => setPreviews(previewToggle.classList.contains('paused')));
    motion.addEventListener('change', event => setPreviews(event.matches));
  }

  const player = document.querySelector('.demo-player');
  if (player?.showModal) {
    const video = player.querySelector('video');
    document.querySelectorAll('a[data-video]').forEach(link => {
      link.addEventListener('click', event => {
        if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
        event.preventDefault();
        const title = link.dataset.title || link.closest('article').querySelector('h3').textContent;
        const caption = player.querySelector('.demo-caption');
        if (caption) caption.textContent = link.dataset.caption || '';
        player.querySelector('#demo-title').textContent = title;
        player.querySelector('.demo-original').href = link.href;
        player.classList.toggle('demo-wide', link.hasAttribute('data-wide'));
        video.setAttribute('aria-label', title);
        if (link.dataset.captions) {
          video.crossOrigin = 'anonymous';
          const track = document.createElement('track');
          track.kind = 'captions';
          track.label = 'English';
          track.srclang = 'en';
          track.src = link.dataset.captions;
          video.append(track);
        }
        video.src = link.dataset.video;
        player.showModal();
        video.play().catch(() => {}); // Native controls and the original page remain available.
      });
    });
    player.addEventListener('close', () => {
      video.removeAttribute('src');
      video.querySelector('track')?.remove();
      video.removeAttribute('crossorigin');
      video.load();
    });
  }

  const button = document.querySelector('.openbtn');
  const menu = document.querySelector('#layout-menu');
  if (!button || !menu) return;
  document.documentElement.classList.add('js');
  const setOpen = open => {
    button.setAttribute('aria-expanded', String(open));
    menu.classList.toggle('is-open', open);
  };
  button.addEventListener('click', () => setOpen(button.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', event => {
    if (event.key === 'Escape' && button.getAttribute('aria-expanded') === 'true') {
      setOpen(false);
      button.focus();
    }
  });
  document.addEventListener('click', event => {
    if (!menu.contains(event.target) && !button.contains(event.target)) setOpen(false);
  });
  menu.addEventListener('click', event => {
    if (event.target.closest('a')) setOpen(false);
  });
  window.matchMedia('(min-width: 761px)').addEventListener('change', () => setOpen(false));
})();
