/* Beranda (Home) — Digital Muslim V2.0 */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.home = (function () {
  let countdownTimer = null;

  const MENUS = [
    { route: 'tasbih', label: 'Tasbih Digital', icon: 'tasbih' },
    { route: 'dzikir', label: 'Dzikir Harian', icon: 'hands' },
    { route: 'quran', label: 'Al-Qur\'an', icon: 'quran' },
    { route: 'qibla', label: 'Arah Kiblat', icon: 'compass' },
    { route: 'prayer', label: 'Jadwal Sholat', icon: 'mosque' },
    { route: 'asmaul-husna', label: 'Asmaul Husna', icon: 'sparkles', gold: true },
    { route: 'calendar', label: 'Kalender Hijriyah', icon: 'calendar' },
    { route: 'ayatul-khirzi', label: 'Ayatul Khirzi', icon: 'scroll', gold: true }
  ];

  function computeDzikirSummary(state) {
    const pagiDone = DM.data.DZIKIR.pagi.filter((d) => (state.dzikir.pagi[d.id] || 0) >= d.count).length;
    const petangDone = DM.data.DZIKIR.petang.filter((d) => (state.dzikir.petang[d.id] || 0) >= d.count).length;
    return {
      pagiDone,
      pagiTotal: DM.data.DZIKIR.pagi.length,
      petangDone,
      petangTotal: DM.data.DZIKIR.petang.length
    };
  }

  function formatCountdown(ms) {
    if (ms <= 0) return '00:00:00';
    const totalSec = Math.floor(ms / 1000);
    const h = Math.floor(totalSec / 3600);
    const m = Math.floor((totalSec % 3600) / 60);
    const s = totalSec % 60;
    return `${DM.utils.pad2(h)}:${DM.utils.pad2(m)}:${DM.utils.pad2(s)}`;
  }

  function resolveNextPrayer(jadwalWib, dateStr) {
    const order = [
      { key: 'subuh', label: 'Subuh' },
      { key: 'dzuhur', label: 'Dzuhur' },
      { key: 'ashar', label: 'Ashar' },
      { key: 'maghrib', label: 'Maghrib' },
      { key: 'isya', label: 'Isya' }
    ];
    const now = new Date();
    for (const item of order) {
      const timeStr = jadwalWib[item.key];
      if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) continue;
      const target = new Date(`${dateStr}T${timeStr}:00+07:00`);
      if (target.getTime() > now.getTime()) {
        return { name: item.label, time: timeStr, targetMs: target.getTime(), tomorrow: false };
      }
    }
    // Next day Subuh estimate from today's Subuh +24h
    const subuh = jadwalWib.subuh;
    if (subuh && /^\d{2}:\d{2}$/.test(subuh)) {
      const target = new Date(`${dateStr}T${subuh}:00+07:00`).getTime() + 86400000;
      return { name: 'Subuh', time: subuh, targetMs: target, tomorrow: true };
    }
    return null;
  }

  function render(container) {
    cleanup();
    const state = DM.store.get();
    const now = new Date();
    const hijri = DM.utils.getLocalHijri(now);
    const gregorian = DM.utils.formatGregorianID(now);
    const dz = computeDzikirSummary(state);
    const qLast = state.quran.lastRead;
    const akSections = DM.data.AYATUL_KHIRZI.sections;
    const akLastIdx = Math.min(state.ayatulKhirzi.lastSectionIndex || 0, akSections.length - 1);
    const akDoneCount = state.ayatulKhirzi.completed.length;

    const dzPercent = Math.round(((dz.pagiDone + dz.petangDone) / (dz.pagiTotal + dz.petangTotal)) * 100);

    container.innerHTML = `
      <div class="page-view">
        <section class="home-greeting">
          <span class="greeting-label">${DM.utils.getGreetingWIB(now)}</span>
          <h2 class="greeting-title">Assalamu'alaikum</h2>
          <div class="greeting-meta">
            <span class="meta-pill">${DM.icons.calendar}<span>${hijri.formatted}</span></span>
            <span class="meta-pill"><span>${gregorian}</span></span>
            <button class="meta-pill" type="button" data-nav="prayer">
              ${DM.icons.pin}<span>${DM.utils.escapeHtml(state.location.cityName)}</span>
            </button>
          </div>
        </section>

        <section id="home-prayer-card" class="card prayer-hero-card" data-nav="prayer" role="button" tabindex="0">
          <div class="prayer-hero-top">
            <div>
              <div class="prayer-hero-label">Sholat Berikutnya · WIB</div>
              <div class="prayer-hero-name" id="home-next-name">Memuat jadwal...</div>
            </div>
            <div class="prayer-hero-time" id="home-next-time">--:--</div>
          </div>
          <div class="prayer-hero-bottom">
            <span id="home-prayer-loc">${DM.utils.escapeHtml(state.location.cityName)}</span>
            <span class="countdown-mono" id="home-next-countdown">--:--:--</span>
          </div>
        </section>

        <section>
          <div class="section-header" style="margin-bottom:10px;">
            <h3 class="section-title">Menu Utama</h3>
            <span class="muted">8 Fitur Ibadah</span>
          </div>
          <div class="menu-grid">
            ${MENUS.map((m) => `
              <button type="button" class="menu-tile" data-nav="${m.route}">
                <span class="menu-icon ${m.gold ? 'gold' : ''}">${DM.icons[m.icon]}</span>
                <span class="menu-label">${m.label}</span>
              </button>
            `).join('')}
          </div>
        </section>

        <section class="card">
          <div class="section-header" style="margin-bottom:12px;">
            <h3 class="section-title">Ringkasan Ibadah Hari Ini</h3>
            <button type="button" class="section-link" data-nav="progress">Detail ${DM.icons.next}</button>
          </div>

          <div class="resume-row" data-nav="dzikir" role="button" tabindex="0">
            <span class="resume-icon">${DM.icons.hands}</span>
            <div class="resume-body">
              <div class="resume-title">Progres Dzikir Harian</div>
              <div class="resume-sub">Pagi ${dz.pagiDone}/${dz.pagiTotal} · Petang ${dz.petangDone}/${dz.petangTotal} · Tasbih ${state.tasbih.todayTotal}</div>
              <div class="progress-track" style="margin-top:6px;">
                <div class="progress-fill" style="width:${dzPercent}%"></div>
              </div>
            </div>
          </div>

          <div class="resume-row" data-nav="quran" data-open-last-quran="1" role="button" tabindex="0">
            <span class="resume-icon">${DM.icons.quran}</span>
            <div class="resume-body">
              <div class="resume-title">Terakhir Membaca Al-Qur'an</div>
              <div class="resume-sub">${qLast ? `QS. ${DM.utils.escapeHtml(qLast.surahName)} · Ayat ${qLast.ayat}` : 'Belum ada riwayat — mulai baca 30 Juz'}</div>
            </div>
            <span class="muted">${DM.icons.next}</span>
          </div>

          <div class="resume-row" data-nav="ayatul-khirzi" role="button" tabindex="0">
            <span class="resume-icon" style="background:var(--gold-bg);color:#917D4D;">${DM.icons.scroll}</span>
            <div class="resume-body">
              <div class="resume-title">Terakhir Membaca Ayatul Khirzi</div>
              <div class="resume-sub">${state.ayatulKhirzi.updatedAt ? `Halaman ${state.ayatulKhirzi.lastPage || 1}/${DM.data.AYATUL_KHIRZI.totalPages || 42} (Naskah Lengkap)` : 'Mulai baca Ayatul Khirzi Temboro (42 hal.)'}</div>
            </div>
            <span class="muted">${DM.icons.next}</span>
          </div>
        </section>
      </div>
    `;

    // Click handlers
    container.querySelectorAll('[data-nav]').forEach((el) => {
      el.addEventListener('click', () => {
        if (el.dataset.openLastQuran && qLast) {
          DM.app.navigate('quran', { surah: qLast.surah, ayat: qLast.ayat });
          return;
        }
        DM.app.navigate(el.dataset.nav);
      });
    });

    loadNextPrayerCard(container, state);
  }

  async function loadNextPrayerCard(container, state) {
    const nameEl = container.querySelector('#home-next-name');
    const timeEl = container.querySelector('#home-next-time');
    const cdEl = container.querySelector('#home-next-countdown');
    const locEl = container.querySelector('#home-prayer-loc');
    if (!nameEl) return;

    const dateStr = DM.utils.todayKey();
    try {
      const data = await DM.api.getDailyPrayer(state.location.cityId, dateStr);
      if (!document.body.contains(nameEl)) return;
      const offset = DM.utils.detectCityOffsetFromWib(data.lokasi || state.location.cityName);
      const j = data.jadwal;
      const jadwalWib = {
        subuh: DM.utils.shiftTimeStr(j.subuh, -offset.hours),
        dzuhur: DM.utils.shiftTimeStr(j.dzuhur, -offset.hours),
        ashar: DM.utils.shiftTimeStr(j.ashar, -offset.hours),
        maghrib: DM.utils.shiftTimeStr(j.maghrib, -offset.hours),
        isya: DM.utils.shiftTimeStr(j.isya, -offset.hours)
      };

      const next = resolveNextPrayer(jadwalWib, dateStr);
      if (!next) {
        nameEl.textContent = 'Data belum tersedia';
        return;
      }
      nameEl.textContent = next.tomorrow ? `${next.name} (Besok)` : next.name;
      timeEl.textContent = next.time;
      if (offset.hours > 0) {
        locEl.textContent = `${data.lokasi} (konversi ke WIB)`;
      } else {
        locEl.textContent = data.lokasi;
      }

      const tick = () => {
        const diff = next.targetMs - Date.now();
        if (cdEl) cdEl.textContent = formatCountdown(diff);
        if (diff <= 0) {
          cleanup();
          loadNextPrayerCard(container, DM.store.get());
        }
      };
      tick();
      countdownTimer = setInterval(tick, 1000);
    } catch {
      if (!document.body.contains(nameEl)) return;
      nameEl.textContent = 'Gagal memuat jadwal';
      timeEl.textContent = '--:--';
      cdEl.textContent = 'Offline';
      locEl.textContent = 'Ketuk untuk coba lagi';
    }
  }

  function cleanup() {
    if (countdownTimer) {
      clearInterval(countdownTimer);
      countdownTimer = null;
    }
  }

  return { render, cleanup, title: 'Digital Muslim', isHome: true };
})();
