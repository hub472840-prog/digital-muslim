/* Application Shell Controller, Router, Audio Player & Reminder Scheduler */
window.DM = window.DM || {};

DM.app = (function () {
  const headerEl = document.getElementById('app-header');
  const mainEl = document.getElementById('app-main');
  const navEl = document.getElementById('bottom-nav');
  const audioBar = document.getElementById('audio-bar');
  const modalRoot = document.getElementById('modal-root');
  const toastRoot = document.getElementById('toast-root');

  const NAV_ITEMS = [
    { route: 'home', label: 'Beranda', icon: 'home' },
    { route: 'quran', label: 'Al-Qur\'an', icon: 'quran' },
    { route: 'tasbih', label: 'Tasbih', icon: 'tasbih' },
    { route: 'dzikir', label: 'Dzikir', icon: 'hands' },
    { route: 'more', label: 'Lainnya', icon: 'grid' }
  ];

  const MORE_ROUTES = ['more', 'qibla', 'prayer', 'asmaul-husna', 'calendar', 'ayatul-khirzi', 'progress', 'settings'];

  let currentRoute = 'home';
  let currentAudio = new Audio();
  let audioMeta = null;
  let deferredInstallPrompt = null;

  window.addEventListener('beforeinstallprompt', (event) => {
    event.preventDefault();
    deferredInstallPrompt = event;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    toast('Digital Muslim berhasil dipasang.');
  });
  let reminderInterval = null;

  function applyThemeAndMotion() {
    const state = DM.store.get();
    document.documentElement.setAttribute('data-theme', state.colorMode === 'dark' ? 'dark' : 'light');
    document.documentElement.setAttribute('data-animations', state.settings.animations ? 'on' : 'off');
    document.documentElement.style.setProperty('--arabic-scale', state.settings.arabicScale || 1);
  }

  function renderHeader(page) {
    const state = DM.store.get();
    const isDark = state.colorMode === 'dark';

    if (page.isHome) {
      headerEl.innerHTML = `
        <div class="header-left" style="flex:1;">
          <div class="brand-mark">
            <span class="brand-badge">
              <svg width="19" height="19" viewBox="0 0 24 24" fill="currentColor"><path d="M15.5 4.2a8.2 8.2 0 1 0 4.3 13.4A6.7 6.7 0 0 1 15.5 4.2Z"/></svg>
            </span>
            <span class="brand-name">Digital Muslim</span>
            <span class="brand-version">V2.0</span>
          </div>
        </div>
        <div class="header-right">
          <button type="button" class="icon-btn" id="hdr-theme-btn" aria-label="Ganti tema">${isDark ? DM.icons.sun : DM.icons.moon}</button>
          <button type="button" class="icon-btn" id="hdr-settings-btn" aria-label="Pengaturan">${DM.icons.settings}</button>
        </div>
      `;
      headerEl.querySelector('#hdr-theme-btn').addEventListener('click', toggleTheme);
      headerEl.querySelector('#hdr-settings-btn').addEventListener('click', () => navigate('settings'));
    } else {
      headerEl.innerHTML = `
        <div class="header-left">
          <button type="button" class="icon-btn" id="hdr-back-btn" aria-label="Kembali">${DM.icons.back}</button>
        </div>
        <div class="header-title-wrap">
          <h1 class="header-title">${DM.utils.escapeHtml(page.title || 'Digital Muslim')}</h1>
          ${page.subtitle ? `<p class="header-subtitle">${DM.utils.escapeHtml(page.subtitle)}</p>` : ''}
        </div>
        <div class="header-right">
          <button type="button" class="icon-btn" id="hdr-theme-btn" aria-label="Ganti tema">${isDark ? DM.icons.sun : DM.icons.moon}</button>
        </div>
      `;
      headerEl.querySelector('#hdr-back-btn').addEventListener('click', () => {
        if (MORE_ROUTES.includes(currentRoute) && currentRoute !== 'more') navigate('more');
        else navigate('home');
      });
      headerEl.querySelector('#hdr-theme-btn').addEventListener('click', toggleTheme);
    }
  }

  function renderNav() {
    const activeTab = MORE_ROUTES.includes(currentRoute) ? 'more' : currentRoute;
    navEl.innerHTML = NAV_ITEMS.map((item) => `
      <button type="button" class="nav-item ${activeTab === item.route ? 'active' : ''}" data-tab-route="${item.route}">
        <span class="nav-icon-wrap">${DM.icons[item.icon]}</span>
        <span>${item.label}</span>
      </button>
    `).join('');
    navEl.querySelectorAll('[data-tab-route]').forEach((btn) => {
      btn.addEventListener('click', () => navigate(btn.dataset.tabRoute));
    });
  }

  function toggleTheme() {
    const next = DM.store.get().colorMode === 'dark' ? 'light' : 'dark';
    DM.store.update((s) => { s.colorMode = next; });
    applyThemeAndMotion();
    const page = DM.pages[currentRoute];
    if (page) renderHeader(page);
  }

  function navigate(route, params = {}) {
    const nextPage = DM.pages[route] ? route : 'home';
    const prevPageObj = DM.pages[currentRoute];
    if (prevPageObj && typeof prevPageObj.cleanup === 'function') {
      prevPageObj.cleanup();
    }
    currentRoute = nextPage;
    if (location.hash !== `#/${nextPage}`) {
      try {
        history.replaceState(null, '', `#/${nextPage}`);
      } catch {
        location.hash = `#/${nextPage}`;
      }
    }
    const pageObj = DM.pages[nextPage];
    renderHeader(pageObj);
    renderNav();
    window.scrollTo({ top: 0, behavior: 'auto' });
    pageObj.render(mainEl, params);

    const footer = document.createElement('footer');
    footer.className = 'app-footer';
    footer.innerHTML = '<span>© 2026 Digital Muslim</span><span>Nama pembuat: <strong>Muhammad Ali</strong></span>';
    mainEl.appendChild(footer);
  }

  /* Toast */
  function toast(message, duration = 2600) {
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = message;
    toastRoot.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 220ms ease';
      setTimeout(() => el.remove(), 240);
    }, duration);
  }

  /* Modal */
  function openModal(title, bodyHtml, onReady) {
    modalRoot.innerHTML = `
      <div class="modal-sheet">
        <div class="modal-head">
          <h3>${DM.utils.escapeHtml(title)}</h3>
          <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Tutup">${DM.icons.close}</button>
        </div>
        <div class="modal-body">${bodyHtml}</div>
      </div>
    `;
    modalRoot.classList.remove('hidden');
    modalRoot.querySelector('#modal-close-btn').addEventListener('click', closeModal);
    modalRoot.onclick = (e) => {
      if (e.target === modalRoot) closeModal();
    };
    if (typeof onReady === 'function') onReady(modalRoot);
  }

  function closeModal() {
    modalRoot.classList.add('hidden');
    modalRoot.innerHTML = '';
  }

  /* Audio Player */
  function updateAudioBar() {
    if (!audioMeta) {
      audioBar.classList.add('hidden');
      mainEl.classList.remove('has-audio');
      return;
    }
    audioBar.classList.remove('hidden');
    mainEl.classList.add('has-audio');
    const playing = !currentAudio.paused;
    audioBar.innerHTML = `
      <button type="button" class="icon-btn" style="background:var(--accent);color:#fff;width:36px;height:36px;" id="aud-toggle">
        ${playing ? DM.icons.pause : DM.icons.play}
      </button>
      <div class="audio-meta">
        <div class="audio-title">${DM.utils.escapeHtml(audioMeta.title)}</div>
        <div class="audio-sub">${DM.utils.escapeHtml(audioMeta.subtitle)}</div>
      </div>
      <button type="button" class="icon-btn" style="width:32px;height:32px;" id="aud-stop" aria-label="Tutup pemutar">${DM.icons.close}</button>
    `;
    audioBar.querySelector('#aud-toggle').addEventListener('click', () => {
      if (currentAudio.paused) currentAudio.play().catch(() => toast('Audio tidak dapat diputar.'));
      else currentAudio.pause();
    });
    audioBar.querySelector('#aud-stop').addEventListener('click', () => {
      currentAudio.pause();
      currentAudio.src = '';
      audioMeta = null;
      updateAudioBar();
    });
  }

  function playAudio(url, title, subtitle = 'Murottal') {
    if (!url) return;
    audioMeta = { url, title, subtitle };
    currentAudio.src = url;
    currentAudio.play().catch(() => toast('Gagal memutar audio. Periksa koneksi internet.'));
    updateAudioBar();
  }

  currentAudio.addEventListener('play', updateAudioBar);
  currentAudio.addEventListener('pause', updateAudioBar);
  currentAudio.addEventListener('ended', () => {
    audioMeta = null;
    updateAudioBar();
  });

  /* Prayer Reminder Checker (while app is open) */
  function startPrayerReminderLoop() {
    if (reminderInterval) clearInterval(reminderInterval);
    reminderInterval = setInterval(async () => {
      const state = DM.store.get();
      if (!state.settings.notifications) return;
      const dateStr = DM.utils.todayKey();
      try {
        const data = await DM.api.getDailyPrayer(state.location.cityId, dateStr);
        const offset = DM.utils.detectCityOffsetFromWib(data.lokasi || state.location.cityName);
        const list = [
          { key: 'subuh', label: 'Subuh' },
          { key: 'dzuhur', label: 'Dzuhur' },
          { key: 'ashar', label: 'Ashar' },
          { key: 'maghrib', label: 'Maghrib' },
          { key: 'isya', label: 'Isya' }
        ];
        const leadMin = state.settings.reminderMinutes || 10;
        const nowMs = Date.now();
        list.forEach((p) => {
          const wibTime = DM.utils.shiftTimeStr(data.jadwal[p.key], -offset.hours);
          if (!/^\d{2}:\d{2}$/.test(wibTime)) return;
          const pMs = new Date(`${dateStr}T${wibTime}:00+07:00`).getTime();
          const diffMin = (pMs - nowMs) / 60000;

          const preKey = `${dateStr}_${p.key}_pre`;
          const exactKey = `${dateStr}_${p.key}_now`;
          if (diffMin <= leadMin && diffMin > leadMin - 1 && !state.notifiedKeys[preKey]) {
            DM.store.update((s) => { s.notifiedKeys[preKey] = true; });
            fireReminder(`Pengingat Sholat ${p.label}`, `${leadMin} menit menuju waktu ${p.label} (${wibTime} WIB).`);
          }
          if (diffMin <= 0 && diffMin > -1 && !state.notifiedKeys[exactKey]) {
            DM.store.update((s) => { s.notifiedKeys[exactKey] = true; });
            fireReminder(`Waktu Sholat ${p.label}`, `Telah masuk waktu ${p.label} (${wibTime} WIB) untuk ${data.lokasi}.`);
          }
        });
      } catch {
        // Silent when offline
      }
    }, 30000);
  }

  async function installApp() {
    if (!deferredInstallPrompt) return null;

    const installPrompt = deferredInstallPrompt;
    deferredInstallPrompt = null;
    await installPrompt.prompt();
    const choice = await installPrompt.userChoice;
    return choice.outcome;
  }

  function fireReminder(title, body) {
    DM.utils.playChime('adzan');
    DM.utils.vibrate([120, 80, 120]);
    toast(`${title}: ${body}`, 5000);
    if ('Notification' in window && Notification.permission === 'granted') {
      try {
        new Notification(title, { body });
      } catch {
        // ignore notification errors
      }
    }
  }

  function init() {
    applyThemeAndMotion();
    const initialRoute = (location.hash || '').replace(/^#\/?/, '').split('?')[0] || 'home';
    navigate(DM.pages[initialRoute] ? initialRoute : 'home');
    startPrayerReminderLoop();
    window.addEventListener('hashchange', () => {
      const r = (location.hash || '').replace(/^#\/?/, '').split('?')[0] || 'home';
      if (r !== currentRoute && DM.pages[r]) navigate(r);
    });
  }

  return { init, navigate, applyThemeAndMotion, toast, openModal, closeModal, playAudio, installApp };
})();

document.addEventListener('DOMContentLoaded', () => DM.app.init());
