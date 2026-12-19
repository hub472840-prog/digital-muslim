/* Pengaturan (Settings) — Digital Muslim V2.0 */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.settings = (function () {
  function render(container) {
    const state = DM.store.get();
    const s = state.settings;

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Pengaturan</h2>
          <p>Sesuaikan kenyamanan ibadah, tema, dan pengingat.</p>
        </div>

        <div class="card card-soft">
          <h3 class="section-title" style="margin-bottom:6px;">Pasang Aplikasi</h3>
          <p class="muted" style="font-size:0.82rem;margin:0 0 12px;">Tambahkan Digital Muslim ke perangkat agar mudah dibuka seperti aplikasi.</p>
          <button type="button" class="btn btn-primary btn-block" id="set-install-app">Instal Digital Muslim</button>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:12px;">Tampilan & Kenyamanan</h3>

          <div class="setting-row">
            <div>
              <div class="setting-label">Mode Gelap</div>
              <div class="setting-desc">Nyaman dibaca saat malam hari</div>
            </div>
            <button type="button" class="toggle ${state.colorMode === 'dark' ? 'on' : ''}" id="set-dark-mode" aria-label="Mode gelap"></button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Animasi Lembut</div>
              <div class="setting-desc">Transisi halus antarhalaman dan kartu</div>
            </div>
            <button type="button" class="toggle ${s.animations ? 'on' : ''}" id="set-animations" aria-label="Animasi lembut"></button>
          </div>

          <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:8px;">
            <div style="display:flex;justify-content:space-between;">
              <div class="setting-label">Ukuran Teks Arab</div>
              <span class="badge" id="arabic-scale-val">${Math.round(s.arabicScale * 100)}%</span>
            </div>
            <div class="font-control">
              <span class="muted">80%</span>
              <input id="set-arabic-scale" class="range-input" type="range" min="0.8" max="1.5" step="0.05" value="${s.arabicScale}" />
              <span class="muted">150%</span>
            </div>
            <div class="arabic arabic-center arabic-sm" style="margin-top:4px;padding:8px;background:var(--surface-alt);border-radius:12px;">
              بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
            </div>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tampilkan Transliterasi Latin</div>
              <div class="setting-desc">Pada Al-Qur'an, Dzikir & Ayatul Khirzi</div>
            </div>
            <button type="button" class="toggle ${s.showLatin ? 'on' : ''}" id="set-latin"></button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Tampilkan Terjemahan Indonesia</div>
              <div class="setting-desc">Terjemahan resmi di bawah ayat</div>
            </div>
            <button type="button" class="toggle ${s.showTranslation ? 'on' : ''}" id="set-translation"></button>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:12px;">Pengingat Sholat & Audio</h3>

          <div class="setting-row">
            <div>
              <div class="setting-label">Pengingat Waktu Sholat</div>
              <div class="setting-desc">Notifikasi browser saat aplikasi terbuka</div>
            </div>
            <button type="button" class="toggle ${s.notifications ? 'on' : ''}" id="set-notif"></button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Ingatkan Sebelum Sholat</div>
              <div class="setting-desc">Pilih jeda notifikasi sebelum adzan</div>
            </div>
            <select id="set-reminder-min" class="select" style="width:auto;">
              <option value="5" ${s.reminderMinutes === 5 ? 'selected' : ''}>5 menit</option>
              <option value="10" ${s.reminderMinutes === 10 ? 'selected' : ''}>10 menit</option>
              <option value="15" ${s.reminderMinutes === 15 ? 'selected' : ''}>15 menit</option>
            </select>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Suara Lembut</div>
              <div class="setting-desc">Efek suara tasbih & pengingat adzan</div>
            </div>
            <button type="button" class="toggle ${s.sound ? 'on' : ''}" id="set-sound"></button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Getaran (Haptic)</div>
              <div class="setting-desc">Getar lembut saat menghitung tasbih</div>
            </div>
            <button type="button" class="toggle ${s.vibration ? 'on' : ''}" id="set-vibration"></button>
          </div>

          <div class="setting-row" style="flex-direction:column;align-items:stretch;gap:6px;">
            <div class="setting-label">Qari Murottal Al-Qur'an</div>
            <select id="set-qari" class="select">
              ${Object.entries(DM.api.QARI_LIST).map(([id, name]) => `
                <option value="${id}" ${s.qari === id ? 'selected' : ''}>${DM.utils.escapeHtml(name)}</option>
              `).join('')}
            </select>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:12px;">Lokasi & Sistem</h3>

          <div class="setting-row">
            <div>
              <div class="setting-label">Kota Jadwal Sholat</div>
              <div class="setting-desc">${DM.utils.escapeHtml(state.location.cityName)} · Zona WIB (UTC+7)</div>
            </div>
            <button type="button" class="btn btn-soft btn-sm" id="set-change-loc">Ubah</button>
          </div>

          <div class="setting-row">
            <div>
              <div class="setting-label">Simpan Otomatis</div>
              <div class="setting-desc">Simpan progres & bookmark secara otomatis</div>
            </div>
            <button type="button" class="toggle ${s.autoSave ? 'on' : ''}" id="set-autosave"></button>
          </div>

          <div style="display:flex;gap:8px;margin-top:12px;">
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="set-export-btn">${DM.icons.download}<span>Ekspor Data</span></button>
            <button type="button" class="btn btn-danger-soft btn-sm" style="flex:1;" id="set-reset-btn">${DM.icons.trash}<span>Reset Data</span></button>
          </div>
        </div>

        <div class="card card-soft">
          <div class="setting-label" style="margin-bottom:6px;color:var(--sage-deep);">Konfigurasi Sistem V2.0</div>
          <pre style="margin:0;font-size:0.72rem;overflow-x:auto;color:var(--text-secondary);line-height:1.45;">${DM.utils.escapeHtml(JSON.stringify(DM.store.getConfigSpec(), null, 2))}</pre>
        </div>
      </div>
    `;

    container.querySelector('#set-install-app').addEventListener('click', async () => {
      try {
        const outcome = await DM.app.installApp();
        if (outcome === 'accepted') {
          DM.app.toast('Digital Muslim sedang dipasang.');
          return;
        }
        if (outcome === 'dismissed') return;
      } catch {
        // Continue with browser installation instructions.
      }

      DM.app.openModal('Pasang Digital Muslim', '<div style="display:flex;flex-direction:column;gap:12px;"><p style="margin:0;">Buka web ini melalui localhost atau alamat HTTPS, lalu pilih <strong>Instal aplikasi</strong> atau <strong>Tambahkan ke layar utama</strong> dari menu browser.</p><p class="muted" style="margin:0;font-size:0.8rem;">Di iPhone atau iPad, buka menu Bagikan di Safari lalu pilih “Tambahkan ke Layar Utama”.</p></div>');
    });

    container.querySelector('#set-dark-mode').addEventListener('click', (e) => {
      const nextMode = DM.store.get().colorMode === 'dark' ? 'light' : 'dark';
      DM.store.update((st) => { st.colorMode = nextMode; });
      DM.app.applyThemeAndMotion();
      e.currentTarget.classList.toggle('on', nextMode === 'dark');
    });

    container.querySelector('#set-animations').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.animations = !st.settings.animations; });
      DM.app.applyThemeAndMotion();
      e.currentTarget.classList.toggle('on', DM.store.get().settings.animations);
    });

    container.querySelector('#set-arabic-scale').addEventListener('input', (e) => {
      const val = Number(e.target.value);
      DM.store.update((st) => { st.settings.arabicScale = val; });
      document.documentElement.style.setProperty('--arabic-scale', val);
      container.querySelector('#arabic-scale-val').textContent = `${Math.round(val * 100)}%`;
    });

    container.querySelector('#set-latin').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.showLatin = !st.settings.showLatin; });
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#set-translation').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.showTranslation = !st.settings.showTranslation; });
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#set-notif').addEventListener('click', async (e) => {
      const btn = e.currentTarget;
      const nextVal = !DM.store.get().settings.notifications;
      if (nextVal && 'Notification' in window && Notification.permission === 'default') {
        const perm = await Notification.requestPermission();
        if (perm !== 'granted') {
          DM.app.toast('Izin notifikasi belum diberikan oleh browser.');
          return;
        }
      }
      DM.store.update((st) => { st.settings.notifications = nextVal; });
      btn.classList.toggle('on', nextVal);
      DM.app.toast(nextVal ? 'Pengingat sholat diaktifkan.' : 'Pengingat sholat dimatikan.');
    });

    container.querySelector('#set-reminder-min').addEventListener('change', (e) => {
      DM.store.update((st) => { st.settings.reminderMinutes = Number(e.target.value); });
      DM.app.toast(`Pengingat disetel ${e.target.value} menit sebelum sholat.`);
    });

    container.querySelector('#set-sound').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.sound = !st.settings.sound; });
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#set-vibration').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.vibration = !st.settings.vibration; });
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#set-qari').addEventListener('change', (e) => {
      DM.store.update((st) => { st.settings.qari = e.target.value; });
      DM.app.toast(`Qari diganti ke ${DM.api.QARI_LIST[e.target.value]}.`);
    });

    container.querySelector('#set-change-loc').addEventListener('click', () => DM.app.navigate('prayer'));

    container.querySelector('#set-autosave').addEventListener('click', (e) => {
      DM.store.update((st) => { st.settings.autoSave = !st.settings.autoSave; });
      DM.store.save();
      e.currentTarget.classList.toggle('on');
    });

    container.querySelector('#set-export-btn').addEventListener('click', () => {
      const data = JSON.stringify(DM.store.get(), null, 2);
      const blob = new Blob([data], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `digital-muslim-backup-${DM.utils.todayKey()}.json`;
      a.click();
      URL.revokeObjectURL(url);
      DM.app.toast('Data cadangan berhasil diunduh.');
    });

    container.querySelector('#set-reset-btn').addEventListener('click', () => {
      DM.app.openModal('Reset Seluruh Data?', `
        <p class="muted" style="margin-top:0;">Semua bookmark, riwayat tasbih, progres dzikir, dan pengaturan akan dikembalikan ke awal.</p>
        <div style="display:flex;gap:10px;">
          <button type="button" class="btn btn-outline" style="flex:1;" id="reset-cancel">Batal</button>
          <button type="button" class="btn btn-primary" style="flex:1;background:var(--danger);" id="reset-confirm">Hapus & Reset</button>
        </div>
      `, (modal) => {
        modal.querySelector('#reset-cancel').addEventListener('click', () => DM.app.closeModal());
        modal.querySelector('#reset-confirm').addEventListener('click', () => {
          DM.store.reset();
          DM.app.applyThemeAndMotion();
          DM.app.closeModal();
          DM.app.toast('Data berhasil direset.');
          render(container);
        });
      });
    });
  }

  return { render, title: 'Pengaturan', subtitle: 'Preferensi aplikasi' };
})();
