/* Al-Qur'an 30 Juz & Bookmark Al-Qur'an (via EQuran.id API v2 — Kemenag RI) */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.quran = (function () {
  let view = 'list'; // 'list' | 'bookmarks' | 'juz' | 'read'
  let surahs = [];
  let currentSurah = null;
  let searchQuery = '';

  function isBookmarked(surahNo, ayatNo) {
    return DM.store.get().quran.bookmarks.some((b) => b.surah === surahNo && b.ayat === ayatNo);
  }

  async function render(container, params = {}) {
    if (params.surah) {
      await openSurah(container, params.surah, params.ayat || 1);
      return;
    }
    if (params.view) view = params.view;
    if (view === 'read' && currentSurah) {
      renderReader(container, currentSurah);
      return;
    }
    renderListShell(container);
    if (view === 'list') {
      await loadAndRenderSurahs(container);
    } else if (view === 'juz') {
      renderJuzList(container);
    } else if (view === 'bookmarks') {
      renderBookmarks(container);
    }
  }

  function renderListShell(container) {
    const state = DM.store.get();
    const last = state.quran.lastRead;
    container.innerHTML = `
      <div class="page-view">
        ${last ? `
          <div class="card card-soft" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
            <div style="min-width:0;">
              <div class="muted" style="font-size:0.72rem;font-weight:600;color:var(--sage-deep);">Terakhir Dibaca</div>
              <div style="font-size:0.92rem;font-weight:700;">QS. ${DM.utils.escapeHtml(last.surahName)} · Ayat ${last.ayat}</div>
            </div>
            <button type="button" class="btn btn-primary btn-sm" id="quran-resume-btn">Lanjut</button>
          </div>
        ` : ''}

        <div class="tabs">
          <button type="button" class="tab-btn ${view === 'list' ? 'active' : ''}" data-qtab="list">Surah (114)</button>
          <button type="button" class="tab-btn ${view === 'juz' ? 'active' : ''}" data-qtab="juz">30 Juz</button>
          <button type="button" class="tab-btn ${view === 'bookmarks' ? 'active' : ''}" data-qtab="bookmarks">Bookmark (${state.quran.bookmarks.length})</button>
        </div>

        <div id="quran-body"></div>
      </div>
    `;

    const resumeBtn = container.querySelector('#quran-resume-btn');
    if (resumeBtn) {
      resumeBtn.addEventListener('click', () => openSurah(container, last.surah, last.ayat));
    }
    container.querySelectorAll('[data-qtab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        view = btn.dataset.qtab;
        render(container);
      });
    });
  }

  async function loadAndRenderSurahs(container) {
    const body = container.querySelector('#quran-body');
    if (!body) return;
    body.innerHTML = `
      <div class="input-wrap" style="margin-bottom:12px;">
        <span class="input-icon">${DM.icons.search}</span>
        <input id="surah-search" class="input" type="search" placeholder="Cari nama surah atau arti..." value="${DM.utils.escapeHtml(searchQuery)}" />
      </div>
      <div id="surah-items" style="display:flex;flex-direction:column;gap:8px;">
        <div class="state-box"><div class="spinner"></div><p>Memuat daftar 114 surah Al-Qur'an...</p></div>
      </div>
    `;

    try {
      if (surahs.length === 0) {
        surahs = await DM.api.getSurahList();
      }
      if (!document.body.contains(body)) return;
      const draw = () => {
        const itemsEl = body.querySelector('#surah-items');
        if (!itemsEl) return;
        const q = searchQuery.trim().toLowerCase();
        const filtered = surahs.filter((s) =>
          !q || s.namaLatin.toLowerCase().includes(q) || s.arti.toLowerCase().includes(q) || String(s.nomor) === q
        );
        if (filtered.length === 0) {
          itemsEl.innerHTML = `<div class="state-box"><p>Surah tidak ditemukan.</p></div>`;
          return;
        }
        itemsEl.innerHTML = filtered.map((s) => `
          <button type="button" class="list-card" data-surah="${s.nomor}">
            <span class="list-num">${s.nomor}</span>
            <div class="list-body">
              <div class="list-title">${DM.utils.escapeHtml(s.namaLatin)}</div>
              <div class="list-sub">${DM.utils.escapeHtml(s.arti)} · ${s.jumlahAyat} ayat · ${DM.utils.escapeHtml(s.tempatTurun)}</div>
            </div>
            <span class="list-arabic">${s.nama}</span>
          </button>
        `).join('');
        itemsEl.querySelectorAll('[data-surah]').forEach((b) => {
          b.addEventListener('click', () => openSurah(container, Number(b.dataset.surah), 1));
        });
      };
      draw();
      body.querySelector('#surah-search').addEventListener('input', (e) => {
        searchQuery = e.target.value;
        draw();
      });
    } catch (err) {
      const itemsEl = body.querySelector('#surah-items');
      if (itemsEl) {
        itemsEl.innerHTML = `
          <div class="state-box">
            ${DM.icons.info}
            <h4>Gagal Memuat Al-Qur'an</h4>
            <p>${DM.utils.escapeHtml(err.message)} Pastikan perangkat terhubung ke internet.</p>
            <button type="button" class="btn btn-primary btn-sm" id="retry-surah">Coba Lagi</button>
          </div>
        `;
        itemsEl.querySelector('#retry-surah').addEventListener('click', () => loadAndRenderSurahs(container));
      }
    }
  }

  function renderJuzList(container) {
    const body = container.querySelector('#quran-body');
    if (!body) return;
    body.innerHTML = `
      <div style="display:grid;grid-template-columns:repeat(2,1fr);gap:9px;">
        ${DM.data.JUZ_MAP.map((j) => `
          <button type="button" class="list-card" style="padding:12px;" data-juz-surah="${j.surah}" data-juz-ayat="${j.ayat}">
            <span class="list-num">${j.juz}</span>
            <div class="list-body">
              <div class="list-title" style="font-size:0.86rem;">Juz ${j.juz}</div>
              <div class="list-sub" style="font-size:0.72rem;">Mulai ${DM.utils.escapeHtml(j.label)}</div>
            </div>
          </button>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('[data-juz-surah]').forEach((b) => {
      b.addEventListener('click', () => openSurah(container, Number(b.dataset.juzSurah), Number(b.dataset.juzAyat)));
    });
  }

  function renderBookmarks(container) {
    const body = container.querySelector('#quran-body');
    if (!body) return;
    const bookmarks = DM.store.get().quran.bookmarks;
    if (bookmarks.length === 0) {
      body.innerHTML = `
        <div class="card state-box">
          ${DM.icons.bookmark}
          <h4>Belum Ada Bookmark</h4>
          <p>Ketuk ikon penanda di samping ayat saat membaca Al-Qur'an untuk menyimpannya di sini.</p>
        </div>
      `;
      return;
    }
    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:9px;">
        ${bookmarks.map((b, i) => `
          <div class="card card-compact" style="display:flex;flex-direction:column;gap:6px;">
            <div style="display:flex;align-items:center;justify-content:space-between;">
              <button type="button" style="text-align:left;font-weight:700;font-size:0.9rem;color:var(--sage-deep);" data-open-bm="${b.surah}" data-open-ayat="${b.ayat}">
                QS. ${DM.utils.escapeHtml(b.surahName)} : ${b.ayat}
              </button>
              <button type="button" class="icon-btn" style="width:32px;height:32px;color:var(--danger);" data-del-bm="${i}" aria-label="Hapus bookmark">
                ${DM.icons.trash}
              </button>
            </div>
            <div class="arabic arabic-sm">${b.teksArab}</div>
            <div class="muted" style="font-size:0.78rem;">${DM.utils.escapeHtml(b.teksIndonesia)}</div>
          </div>
        `).join('')}
      </div>
    `;
    body.querySelectorAll('[data-open-bm]').forEach((b) => {
      b.addEventListener('click', () => openSurah(container, Number(b.dataset.openBm), Number(b.dataset.openAyat)));
    });
    body.querySelectorAll('[data-del-bm]').forEach((b) => {
      b.addEventListener('click', () => {
        const idx = Number(b.dataset.delBm);
        DM.store.update((s) => { s.quran.bookmarks.splice(idx, 1); });
        render(container);
      });
    });
  }

  async function openSurah(container, surahNo, scrollToAyat = 1) {
    view = 'read';
    container.innerHTML = `
      <div class="page-view">
        <div class="state-box"><div class="spinner"></div><p>Memuat Surah ke-${surahNo}...</p></div>
      </div>
    `;
    try {
      const detail = await DM.api.getSurahDetail(surahNo);
      currentSurah = detail;
      DM.store.markWorshipActivity();
      DM.store.update((s) => {
        s.quran.lastRead = {
          surah: detail.nomor,
          surahName: detail.namaLatin,
          ayat: scrollToAyat,
          updatedAt: Date.now()
        };
      });
      renderReader(container, detail, scrollToAyat);
    } catch (err) {
      view = 'list';
      container.innerHTML = `
        <div class="page-view">
          <div class="card state-box">
            ${DM.icons.info}
            <h4>Surah Belum Dapat Dimuat</h4>
            <p>${DM.utils.escapeHtml(err.message)}</p>
            <div style="display:flex;gap:8px;">
              <button type="button" class="btn btn-outline btn-sm" id="back-surah-list">Kembali</button>
              <button type="button" class="btn btn-primary btn-sm" id="retry-surah-detail">Coba Lagi</button>
            </div>
          </div>
        </div>
      `;
      container.querySelector('#back-surah-list').addEventListener('click', () => render(container));
      container.querySelector('#retry-surah-detail').addEventListener('click', () => openSurah(container, surahNo, scrollToAyat));
    }
  }

  function renderReader(container, detail, scrollToAyat = null) {
    const state = DM.store.get();
    const qari = state.settings.qari || '05';
    const fullAudioUrl = detail.audioFull?.[qari] || detail.audioFull?.['05'];
    const showBismillah = detail.nomor !== 1 && detail.nomor !== 9;

    container.innerHTML = `
      <div class="page-view">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="reader-back">${DM.icons.back}<span>Daftar Surah</span></button>
          <div style="display:flex;gap:6px;">
            <button type="button" class="btn btn-soft btn-sm" id="reader-font-btn">Aa</button>
            ${fullAudioUrl ? `<button type="button" class="btn btn-primary btn-sm" id="reader-play-full">${DM.icons.play}<span>Putar Surah</span></button>` : ''}
          </div>
        </div>

        <div class="card card-soft" style="text-align:center;">
          <div class="arabic arabic-center arabic-lg" style="color:var(--sage-deep);">${detail.nama}</div>
          <h2 style="margin:2px 0 0;font-size:1.2rem;">${DM.utils.escapeHtml(detail.namaLatin)}</h2>
          <p class="muted" style="margin:2px 0 0;">${DM.utils.escapeHtml(detail.arti)} · ${detail.jumlahAyat} ayat · ${DM.utils.escapeHtml(detail.tempatTurun)}</p>
          ${showBismillah ? `<div class="arabic arabic-center" style="margin-top:12px;padding-top:12px;border-top:1px solid var(--border-strong);">بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ</div>` : ''}
        </div>

        <div style="display:flex;flex-direction:column;gap:12px;">
          ${detail.ayat.map((a) => {
            const bm = isBookmarked(detail.nomor, a.nomorAyat);
            const audioUrl = a.audio?.[qari] || a.audio?.['05'];
            return `
              <article class="verse-card" id="ayat-${a.nomorAyat}">
                <div class="verse-head">
                  <span class="verse-num">${a.nomorAyat}</span>
                  <div class="verse-actions">
                    ${audioUrl ? `<button type="button" class="icon-btn" data-play-ayat="${a.nomorAyat}" data-url="${DM.utils.escapeHtml(audioUrl)}" aria-label="Putar audio ayat">${DM.icons.play}</button>` : ''}
                    <button type="button" class="icon-btn ${bm ? 'active' : ''}" data-bm-ayat="${a.nomorAyat}" aria-label="Bookmark ayat">
                      ${bm ? DM.icons.bookmarkFill : DM.icons.bookmark}
                    </button>
                  </div>
                </div>
                <div class="arabic">${a.teksArab}</div>
                ${state.settings.showLatin ? `<div class="latin-text">${DM.utils.escapeHtml(a.teksLatin)}</div>` : ''}
                ${state.settings.showTranslation ? `<div class="translation-text">${DM.utils.escapeHtml(a.teksIndonesia)}</div>` : ''}
              </article>
            `;
          }).join('')}
        </div>

        <div style="display:flex;gap:10px;">
          ${detail.nomor > 1 ? `<button type="button" class="btn btn-outline" style="flex:1;" id="prev-surah-btn">${DM.icons.back}<span>Surah Sebelumnya</span></button>` : ''}
          ${detail.nomor < 114 ? `<button type="button" class="btn btn-primary" style="flex:1;" id="next-surah-btn"><span>Surah Berikutnya</span>${DM.icons.next}</button>` : ''}
        </div>
      </div>
    `;

    container.querySelector('#reader-back').addEventListener('click', () => {
      view = 'list';
      render(container);
    });

    const playFull = container.querySelector('#reader-play-full');
    if (playFull) {
      playFull.addEventListener('click', () => {
        DM.app.playAudio(fullAudioUrl, `QS. ${detail.namaLatin} (Full)`, DM.api.QARI_LIST[qari] || 'Qari');
      });
    }

    container.querySelector('#reader-font-btn').addEventListener('click', () => {
      const s = DM.store.get().settings;
      DM.app.openModal('Pengaturan Bacaan', `
        <div style="display:flex;flex-direction:column;gap:14px;">
          <div>
            <div class="setting-label" style="margin-bottom:6px;">Ukuran Teks Arab</div>
            <div class="font-control">
              <span class="muted">Kecil</span>
              <input id="modal-arabic-scale" class="range-input" type="range" min="0.8" max="1.5" step="0.05" value="${s.arabicScale}" />
              <span class="muted">Besar</span>
            </div>
          </div>
          <div class="setting-row">
            <div class="setting-label">Tampilkan Latin</div>
            <button type="button" class="toggle ${s.showLatin ? 'on' : ''}" id="modal-toggle-latin"></button>
          </div>
          <div class="setting-row">
            <div class="setting-label">Tampilkan Terjemahan</div>
            <button type="button" class="toggle ${s.showTranslation ? 'on' : ''}" id="modal-toggle-trans"></button>
          </div>
        </div>
      `, (modal) => {
        modal.querySelector('#modal-arabic-scale').addEventListener('input', (e) => {
          const val = Number(e.target.value);
          DM.store.update((st) => { st.settings.arabicScale = val; });
          document.documentElement.style.setProperty('--arabic-scale', val);
        });
        modal.querySelector('#modal-toggle-latin').addEventListener('click', (e) => {
          e.currentTarget.classList.toggle('on');
          DM.store.update((st) => { st.settings.showLatin = !st.settings.showLatin; });
          renderReader(container, detail);
        });
        modal.querySelector('#modal-toggle-trans').addEventListener('click', (e) => {
          e.currentTarget.classList.toggle('on');
          DM.store.update((st) => { st.settings.showTranslation = !st.settings.showTranslation; });
          renderReader(container, detail);
        });
      });
    });

    container.querySelectorAll('[data-play-ayat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        btn.classList.add('anim-pulse');
        setTimeout(() => btn.classList.remove('anim-pulse'), 320);
        DM.app.playAudio(btn.dataset.url, `QS. ${detail.namaLatin} : ${btn.dataset.playAyat}`, DM.api.QARI_LIST[qari] || 'Qari');
      });
    });

    container.querySelectorAll('[data-bm-ayat]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const ayatNo = Number(btn.dataset.bmAyat);
        const ayatObj = detail.ayat.find((x) => x.nomorAyat === ayatNo);
        let added = false;
        DM.store.update((s) => {
          const idx = s.quran.bookmarks.findIndex((b) => b.surah === detail.nomor && b.ayat === ayatNo);
          if (idx >= 0) {
            s.quran.bookmarks.splice(idx, 1);
          } else {
            added = true;
            s.quran.bookmarks.unshift({
              surah: detail.nomor,
              surahName: detail.namaLatin,
              ayat: ayatNo,
              teksArab: ayatObj.teksArab,
              teksIndonesia: ayatObj.teksIndonesia,
              savedAt: Date.now()
            });
          }
          s.quran.lastRead = { surah: detail.nomor, surahName: detail.namaLatin, ayat: ayatNo, updatedAt: Date.now() };
        });
        btn.classList.toggle('active', added);
        btn.innerHTML = added ? DM.icons.bookmarkFill : DM.icons.bookmark;
        btn.classList.remove('anim-pop');
        void btn.offsetWidth;
        btn.classList.add('anim-pop');
        DM.app.toast(added ? `Ayat ${ayatNo} ditambahkan ke Bookmark.` : `Bookmark ayat ${ayatNo} dihapus.`);
      });
    });

    const prevBtn = container.querySelector('#prev-surah-btn');
    if (prevBtn) prevBtn.addEventListener('click', () => openSurah(container, detail.nomor - 1, 1));
    const nextBtn = container.querySelector('#next-surah-btn');
    if (nextBtn) nextBtn.addEventListener('click', () => openSurah(container, detail.nomor + 1, 1));

    if (scrollToAyat && scrollToAyat > 1) {
      setTimeout(() => {
        const target = container.querySelector(`#ayat-${scrollToAyat}`);
        if (target) target.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }, 160);
    }
  }

  return { render, title: 'Al-Qur\'an 30 Juz', subtitle: 'Terjemahan Kemenag RI' };
})();
