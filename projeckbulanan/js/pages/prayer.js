/* Fitur 2: Jadwal Sholat Otomatis (WIB, UTC+7, Kemenag via MyQuran v2) */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.prayer = (function () {
  let tab = 'today'; // 'today' | 'tomorrow' | 'month'
  let cdTimer = null;

  const PRAYER_FIELDS = [
    { key: 'imsak', label: 'Imsak' },
    { key: 'subuh', label: 'Subuh' },
    { key: 'terbit', label: 'Terbit' },
    { key: 'dhuha', label: 'Dhuha' },
    { key: 'dzuhur', label: 'Dzuhur' },
    { key: 'ashar', label: 'Ashar' },
    { key: 'maghrib', label: 'Maghrib' },
    { key: 'isya', label: 'Isya' }
  ];

  function formatCountdown(ms) {
    if (ms <= 0) return '00:00:00';
    const s = Math.floor(ms / 1000);
    return `${DM.utils.pad2(Math.floor(s / 3600))}:${DM.utils.pad2(Math.floor((s % 3600) / 60))}:${DM.utils.pad2(s % 60)}`;
  }

  function convertScheduleToWib(jadwal, offsetHours) {
    const out = {};
    PRAYER_FIELDS.forEach((f) => {
      out[f.key] = DM.utils.shiftTimeStr(jadwal[f.key], -offsetHours);
    });
    return out;
  }

  function dateKeyWithOffset(daysOffset) {
    const d = new Date(Date.now() + daysOffset * 86400000);
    return DM.utils.todayKey(d);
  }

  function render(container) {
    cleanup();
    const state = DM.store.get();
    const now = new Date();
    const hijri = DM.utils.getLocalHijri(now);
    const greg = DM.utils.formatGregorianID(now);

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Jadwal Sholat</h2>
          <p>"Jaga sholatmu, tenangkan hatimu."</p>
        </div>

        <div class="card card-compact">
          <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
            <div style="min-width:0;">
              <div style="font-size:0.72rem;color:var(--sage-deep);font-weight:600;">Lokasi · Zona Waktu WIB (UTC+7)</div>
              <div style="font-size:0.95rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${DM.utils.escapeHtml(state.location.cityName)}</div>
              <div class="muted" style="font-size:0.74rem;">${hijri.formatted} · ${greg}</div>
            </div>
            <div style="display:flex;gap:6px;flex-shrink:0;">
              <button type="button" class="icon-btn" style="background:var(--accent-bg);color:var(--sage-deep);" id="prayer-gps-btn" title="Deteksi lokasi GPS">${DM.icons.pin}</button>
              <button type="button" class="btn btn-soft btn-sm" id="prayer-city-btn">Ubah Kota</button>
            </div>
          </div>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${tab === 'today' ? 'active' : ''}" data-ptab="today">Hari Ini</button>
          <button type="button" class="tab-btn ${tab === 'tomorrow' ? 'active' : ''}" data-ptab="tomorrow">Besok</button>
          <button type="button" class="tab-btn ${tab === 'month' ? 'active' : ''}" data-ptab="month">Bulanan</button>
        </div>

        <div id="prayer-content">
          <div class="card state-box"><div class="spinner"></div><p>Memuat jadwal sholat dari server...</p></div>
        </div>

        <div class="card">
          <div class="section-header" style="margin-bottom:10px;">
            <h3 class="section-title">Pengingat Sholat</h3>
            <span class="badge">${state.settings.notifications ? 'Aktif' : 'Nonaktif'}</span>
          </div>
          <div class="setting-row">
            <div>
              <div class="setting-label">Notifikasi Waktu Sholat</div>
              <div class="setting-desc">Muncul saat aplikasi terbuka di browser</div>
            </div>
            <button type="button" class="toggle ${state.settings.notifications ? 'on' : ''}" id="p-notif-toggle"></button>
          </div>
          <div class="setting-row">
            <div class="setting-label">Ingatkan Sebelum Sholat</div>
            <select id="p-reminder-min" class="select" style="width:auto;">
              <option value="5" ${state.settings.reminderMinutes === 5 ? 'selected' : ''}>5 menit</option>
              <option value="10" ${state.settings.reminderMinutes === 10 ? 'selected' : ''}>10 menit</option>
              <option value="15" ${state.settings.reminderMinutes === 15 ? 'selected' : ''}>15 menit</option>
            </select>
          </div>
          <div class="setting-row">
            <div class="setting-label">Suara Pengingat</div>
            <button type="button" class="toggle ${state.settings.sound ? 'on' : ''}" id="p-sound-toggle"></button>
          </div>
          <div class="setting-row">
            <div class="setting-label">Getaran</div>
            <button type="button" class="toggle ${state.settings.vibration ? 'on' : ''}" id="p-vib-toggle"></button>
          </div>
        </div>

        <div class="muted" style="font-size:0.74rem;padding:0 4px;">
          Sumber data: API jadwal salat berbasis data Kementerian Agama RI (SIHAT / Bimas Islam). Rujukan resmi:
          <a href="https://sihat.kemenag.go.id/pengembang/dokumentasi" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">sihat.kemenag.go.id</a>.
        </div>
      </div>
    `;

    container.querySelectorAll('[data-ptab]').forEach((b) => {
      b.addEventListener('click', () => {
        tab = b.dataset.ptab;
        render(container);
      });
    });

    container.querySelector('#prayer-city-btn').addEventListener('click', () => openCityModal(container));
    container.querySelector('#prayer-gps-btn').addEventListener('click', () => detectCityByGps(container));

    container.querySelector('#p-notif-toggle').addEventListener('click', async (e) => {
      const next = !DM.store.get().settings.notifications;
      if (next && 'Notification' in window && Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          DM.app.toast('Izin notifikasi belum diberikan.');
          return;
        }
      }
      DM.store.update((s) => { s.settings.notifications = next; });
      render(container);
    });

    container.querySelector('#p-reminder-min').addEventListener('change', (e) => {
      DM.store.update((s) => { s.settings.reminderMinutes = Number(e.target.value); });
      DM.app.toast(`Pengingat disetel ${e.target.value} menit sebelumnya.`);
    });

    container.querySelector('#p-sound-toggle').addEventListener('click', (e) => {
      DM.store.update((s) => { s.settings.sound = !s.settings.sound; });
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#p-vib-toggle').addEventListener('click', (e) => {
      DM.store.update((s) => { s.settings.vibration = !s.settings.vibration; });
      e.currentTarget.classList.toggle('on');
    });

    if (tab === 'month') {
      loadMonthly(container, state);
    } else {
      loadDaily(container, state, tab === 'tomorrow' ? 1 : 0);
    }
  }

  async function loadDaily(container, state, daysOffset) {
    const targetEl = container.querySelector('#prayer-content');
    if (!targetEl) return;
    const dateStr = dateKeyWithOffset(daysOffset);

    try {
      const data = await DM.api.getDailyPrayer(state.location.cityId, dateStr);
      if (!document.body.contains(targetEl)) return;
      const offset = DM.utils.detectCityOffsetFromWib(data.lokasi || state.location.cityName);
      const wib = convertScheduleToWib(data.jadwal, offset.hours);

      let nextPrayer = null;
      if (daysOffset === 0) {
        const checkOrder = ['subuh', 'dzuhur', 'ashar', 'maghrib', 'isya'];
        for (const k of checkOrder) {
          const ts = new Date(`${dateStr}T${wib[k]}:00+07:00`).getTime();
          if (ts > Date.now()) {
            nextPrayer = { key: k, label: PRAYER_FIELDS.find((f) => f.key === k).label, time: wib[k], targetMs: ts };
            break;
          }
        }
      }

      targetEl.innerHTML = `
        <div style="display:flex;flex-direction:column;gap:12px;">
          ${offset.hours > 0 ? `
            <div class="card card-gold" style="font-size:0.79rem;padding:12px 14px;">
              <strong>Catatan Konversi Zona Waktu:</strong> ${DM.utils.escapeHtml(data.lokasi)} berada di wilayah <strong>${offset.label}</strong>. Seluruh waktu di bawah telah dikonversi ke <strong>WIB (UTC+7)</strong> (-${offset.hours} jam dari waktu setempat) agar tidak menimbulkan kebingungan.
            </div>
          ` : ''}

          ${daysOffset === 0 ? `
            <div class="card prayer-hero-card">
              <div class="prayer-hero-top">
                <div>
                  <div class="prayer-hero-label">Sholat Berikutnya</div>
                  <div class="prayer-hero-name">${nextPrayer ? nextPrayer.label : 'Subuh (Esok Hari)'}</div>
                </div>
                <div class="prayer-hero-time">${nextPrayer ? nextPrayer.time : wib.subuh}</div>
              </div>
              <div class="prayer-hero-bottom">
                <span>Hitung Mundur</span>
                <span class="countdown-mono" id="prayer-cd">${nextPrayer ? formatCountdown(nextPrayer.targetMs - Date.now()) : '--:--:--'}</span>
              </div>
            </div>
          ` : ''}

          <div class="card card-compact">
            <div class="section-header" style="margin-bottom:10px;">
              <h3 class="section-title">${daysOffset === 0 ? 'Jadwal Hari Ini' : 'Jadwal Besok'} · ${DM.utils.escapeHtml(data.jadwal.tanggal)}</h3>
              <span class="badge">WIB (24 Jam)</span>
            </div>
            <div class="prayer-list">
              ${PRAYER_FIELDS.map((f) => `
                <div class="prayer-row ${nextPrayer && nextPrayer.key === f.key ? 'next' : ''}">
                  <div class="prayer-row-left">
                    <span class="prayer-dot"></span>
                    <span class="prayer-name">${f.label}</span>
                  </div>
                  <span class="prayer-time">${wib[f.key]}</span>
                </div>
              `).join('')}
            </div>
          </div>
        </div>
      `;

      if (nextPrayer) {
        const cdEl = targetEl.querySelector('#prayer-cd');
        cdTimer = setInterval(() => {
          const diff = nextPrayer.targetMs - Date.now();
          if (cdEl) cdEl.textContent = formatCountdown(diff);
          if (diff <= 0) {
            cleanup();
            render(container);
          }
        }, 1000);
      }
    } catch (err) {
      if (!document.body.contains(targetEl)) return;
      targetEl.innerHTML = `
        <div class="card state-box">
          ${DM.icons.info}
          <h4>Jadwal Sholat Gagal Dimuat</h4>
          <p>${DM.utils.escapeHtml(err.message)} Data tidak ditampilkan sebagai jadwal valid sampai koneksi berhasil.</p>
          <button type="button" class="btn btn-primary btn-sm" id="prayer-retry">Coba Lagi</button>
        </div>
      `;
      targetEl.querySelector('#prayer-retry').addEventListener('click', () => render(container));
    }
  }

  async function loadMonthly(container, state) {
    const targetEl = container.querySelector('#prayer-content');
    if (!targetEl) return;
    const p = DM.utils.getWibParts();
    const todayStr = DM.utils.todayKey();
    try {
      const data = await DM.api.getMonthlyPrayer(state.location.cityId, p.year, p.month);
      if (!document.body.contains(targetEl)) return;
      const offset = DM.utils.detectCityOffsetFromWib(data.lokasi || state.location.cityName);

      targetEl.innerHTML = `
        <div class="card card-compact">
          <div class="section-header" style="margin-bottom:10px;">
            <h3 class="section-title">${DM.utils.INDO_MONTHS[p.month - 1]} ${p.year}</h3>
            <span class="badge">WIB</span>
          </div>
          ${offset.hours > 0 ? `<p class="muted" style="margin:0 0 8px;font-size:0.74rem;">Dikonversi dari ${offset.label} ke WIB (-${offset.hours} jam).</p>` : ''}
          <div class="table-scroll">
            <table class="prayer-table">
              <thead>
                <tr>
                  <th>Tgl</th><th>Imsak</th><th>Subuh</th><th>Dzuhur</th><th>Ashar</th><th>Maghrib</th><th>Isya</th>
                </tr>
              </thead>
              <tbody>
                ${data.jadwal.map((row) => {
                  const w = convertScheduleToWib(row, offset.hours);
                  const isToday = row.date === todayStr;
                  const dayNum = (row.date || '').split('-')[2] || row.tanggal;
                  return `
                    <tr class="${isToday ? 'is-today' : ''}">
                      <td>${dayNum}</td>
                      <td>${w.imsak}</td>
                      <td>${w.subuh}</td>
                      <td>${w.dzuhur}</td>
                      <td>${w.ashar}</td>
                      <td>${w.maghrib}</td>
                      <td>${w.isya}</td>
                    </tr>
                  `;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      `;
    } catch (err) {
      if (!document.body.contains(targetEl)) return;
      targetEl.innerHTML = `
        <div class="card state-box">
          ${DM.icons.info}
          <h4>Jadwal Bulanan Gagal Dimuat</h4>
          <p>${DM.utils.escapeHtml(err.message)}</p>
          <button type="button" class="btn btn-primary btn-sm" id="prayer-m-retry">Coba Lagi</button>
        </div>
      `;
      targetEl.querySelector('#prayer-m-retry').addEventListener('click', () => render(container));
    }
  }

  function openCityModal(container) {
    DM.app.openModal('Pilih Kota / Kabupaten', `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="input-wrap">
          <span class="input-icon">${DM.icons.search}</span>
          <input id="city-search-input" class="input" type="search" placeholder="Ketik nama kota (mis. Magetan, Bandung)..." />
        </div>
        <div id="city-results" style="display:flex;flex-direction:column;gap:6px;max-height:50vh;overflow-y:auto;">
          <div class="muted" style="text-align:center;padding:16px;">Ketik minimal 2 huruf untuk mencari kota.</div>
        </div>
      </div>
    `, (modal) => {
      const input = modal.querySelector('#city-search-input');
      const results = modal.querySelector('#city-results');
      input.focus();
      const doSearch = DM.utils.debounce(async (q) => {
        if (q.trim().length < 2) {
          results.innerHTML = `<div class="muted" style="text-align:center;padding:16px;">Ketik minimal 2 huruf untuk mencari kota.</div>`;
          return;
        }
        results.innerHTML = `<div class="state-box" style="padding:16px;"><div class="spinner"></div></div>`;
        try {
          const list = await DM.api.searchCities(q);
          if (list.length === 0) {
            results.innerHTML = `<div class="muted" style="text-align:center;padding:16px;">Kota tidak ditemukan.</div>`;
            return;
          }
          results.innerHTML = list.map((c) => `
            <button type="button" class="list-card" style="padding:10px 12px;" data-cid="${c.id}" data-cname="${DM.utils.escapeHtml(c.lokasi)}">
              <div class="list-body"><div class="list-title" style="font-size:0.86rem;">${DM.utils.escapeHtml(c.lokasi)}</div></div>
            </button>
          `).join('');
          results.querySelectorAll('[data-cid]').forEach((btn) => {
            btn.addEventListener('click', () => {
              DM.store.update((s) => {
                s.location.cityId = btn.dataset.cid;
                s.location.cityName = btn.dataset.cname;
                s.location.source = 'manual';
                s.location.updatedAt = Date.now();
              });
              DM.app.closeModal();
              DM.app.toast(`Lokasi diubah ke ${btn.dataset.cname}.`);
              render(container);
            });
          });
        } catch {
          results.innerHTML = `<div class="muted" style="text-align:center;padding:16px;">Gagal mengambil daftar kota. Periksa koneksi internet.</div>`;
        }
      }, 280);
      input.addEventListener('input', (e) => doSearch(e.target.value));
    });
  }

  function detectCityByGps(container) {
    if (!navigator.geolocation) {
      DM.app.toast('Perangkat tidak mendukung GPS.');
      return;
    }
    DM.app.toast('Mendeteksi kota Anda...');
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        DM.store.update((s) => {
          s.location.lat = latitude;
          s.location.lon = longitude;
        });
        const geo = await DM.api.reverseGeocode(latitude, longitude);
        const query = (geo?.city || '').replace(/^(Kota|Kabupaten)\s+/i, '').trim();
        if (query) {
          try {
            const matches = await DM.api.searchCities(query);
            if (matches.length > 0) {
              DM.store.update((s) => {
                s.location.cityId = matches[0].id;
                s.location.cityName = matches[0].lokasi;
                s.location.source = 'gps';
                s.location.updatedAt = Date.now();
              });
              DM.app.toast(`Lokasi terdeteksi: ${matches[0].lokasi}`);
              render(container);
              return;
            }
          } catch {
            // fall through
          }
        }
        DM.app.toast('Koordinat disimpan. Silakan pilih kota terdekat secara manual.');
        openCityModal(container);
      },
      () => DM.app.toast('Izin lokasi ditolak atau sinyal belum tersedia.'),
      { timeout: 10000 }
    );
  }

  function cleanup() {
    if (cdTimer) {
      clearInterval(cdTimer);
      cdTimer = null;
    }
  }

  return { render, cleanup, title: 'Jadwal Sholat', subtitle: 'Zona waktu WIB (UTC+7)' };
})();
