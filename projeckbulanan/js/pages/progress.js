/* Progres Ibadah */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.progress = (function () {
  function render(container) {
    const state = DM.store.get();
    const pagiDone = DM.data.DZIKIR.pagi.filter((d) => (state.dzikir.pagi[d.id] || 0) >= d.count).length;
    const pagiTotal = DM.data.DZIKIR.pagi.length;
    const petangDone = DM.data.DZIKIR.petang.filter((d) => (state.dzikir.petang[d.id] || 0) >= d.count).length;
    const petangTotal = DM.data.DZIKIR.petang.length;
    const akDone = state.ayatulKhirzi.completed.length;
    const akTotal = DM.data.AYATUL_KHIRZI.sections.length;

    const pagiPct = Math.round((pagiDone / pagiTotal) * 100);
    const petangPct = Math.round((petangDone / petangTotal) * 100);
    const akPct = Math.round((akDone / akTotal) * 100);

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Progres Ibadah</h2>
          <p>Pantau konsistensi dzikir dan tilawah harianmu.</p>
        </div>

        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">Konsistensi (Streak)</div>
            <div class="stat-value">${state.streak.days} hari</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Tasbih Hari Ini</div>
            <div class="stat-value">${state.tasbih.todayTotal}×</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Tasbih</div>
            <div class="stat-value">${state.tasbih.allTimeTotal}×</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Total Bookmark</div>
            <div class="stat-value">${state.quran.bookmarks.length + state.asmaulHusna.bookmarks.length + state.ayatulKhirzi.bookmarks.length}</div>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:14px;">Capaian Harian & Wirid</h3>

          <div style="margin-bottom:14px;">
            <div class="section-header" style="margin-bottom:6px;">
              <span style="font-size:0.86rem;font-weight:600;">Dzikir Pagi</span>
              <span class="badge">${pagiDone}/${pagiTotal} (${pagiPct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pagiPct}%"></div></div>
          </div>

          <div style="margin-bottom:14px;">
            <div class="section-header" style="margin-bottom:6px;">
              <span style="font-size:0.86rem;font-weight:600;">Dzikir Petang</span>
              <span class="badge">${petangDone}/${petangTotal} (${petangPct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${petangPct}%"></div></div>
          </div>

          <div>
            <div class="section-header" style="margin-bottom:6px;">
              <span style="font-size:0.86rem;font-weight:600;">Ayatul Khirzi Temboro</span>
              <span class="badge badge-gold">${akDone}/${akTotal} (${akPct}%)</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${akPct}%;background:var(--soft-gold);"></div></div>
          </div>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:10px;">Simpanan Bookmark</h3>
          <div class="resume-row" data-nav-bm="quran" role="button" tabindex="0">
            <span class="resume-icon">${DM.icons.quran}</span>
            <div class="resume-body">
              <div class="resume-title">Bookmark Al-Qur'an</div>
              <div class="resume-sub">${state.quran.bookmarks.length} ayat tersimpan</div>
            </div>
            <span class="muted">${DM.icons.next}</span>
          </div>
          <div class="resume-row" data-nav-bm="asmaul-husna" role="button" tabindex="0">
            <span class="resume-icon" style="background:var(--gold-bg);color:#917D4D;">${DM.icons.sparkles}</span>
            <div class="resume-body">
              <div class="resume-title">Favorit Asmaul Husna</div>
              <div class="resume-sub">${state.asmaulHusna.bookmarks.length} nama tersimpan</div>
            </div>
            <span class="muted">${DM.icons.next}</span>
          </div>
          <div class="resume-row" data-nav-bm="ayatul-khirzi" role="button" tabindex="0">
            <span class="resume-icon">${DM.icons.scroll}</span>
            <div class="resume-body">
              <div class="resume-title">Bookmark Ayatul Khirzi</div>
              <div class="resume-sub">${(state.ayatulKhirzi.pageBookmarks || []).length + state.ayatulKhirzi.bookmarks.length} tersimpan · terakhir hal. ${state.ayatulKhirzi.lastPage || 1}/42</div>
            </div>
            <span class="muted">${DM.icons.next}</span>
          </div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-nav-bm]').forEach((el) => {
      el.addEventListener('click', () => {
        const dest = el.dataset.navBm;
        if (dest === 'quran') DM.app.navigate('quran', { view: 'bookmarks' });
        else if (dest === 'asmaul-husna') DM.app.navigate('asmaul-husna', { onlyFav: true });
        else DM.app.navigate(dest);
      });
    });
  }

  return { render, title: 'Progres Ibadah', subtitle: 'Rekap harian & bookmark' };
})();
