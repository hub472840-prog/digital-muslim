/* Dzikir Pagi & Dzikir Petang */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.dzikir = (function () {
  let activeTab = 'pagi';
  const quranCache = {};

  async function resolveQuranRef(ref) {
    const key = `${ref.surah}:${ref.from}-${ref.to}`;
    if (quranCache[key]) return quranCache[key];
    const surah = await DM.api.getSurahDetail(ref.surah);
    const verses = surah.ayat.filter((a) => a.nomorAyat >= ref.from && a.nomorAyat <= ref.to);
    const resolved = {
      arabic: verses.map((v) => `${v.teksArab} ﴿${v.nomorAyat}﴾`).join(' '),
      latin: verses.map((v) => v.teksLatin).join(' '),
      translation: verses.map((v) => `(${v.nomorAyat}) ${v.teksIndonesia}`).join(' ')
    };
    quranCache[key] = resolved;
    return resolved;
  }

  function render(container, params = {}) {
    if (params.tab === 'petang' || params.tab === 'pagi') activeTab = params.tab;
    const state = DM.store.get();
    const list = DM.data.DZIKIR[activeTab];
    const progressMap = state.dzikir[activeTab];
    const doneCount = list.filter((d) => (progressMap[d.id] || 0) >= d.count).length;
    const pct = Math.round((doneCount / list.length) * 100);

    container.innerHTML = `
      <div class="page-view">
        <div class="tabs">
          <button type="button" class="tab-btn ${activeTab === 'pagi' ? 'active' : ''}" data-tab="pagi">Dzikir Pagi</button>
          <button type="button" class="tab-btn ${activeTab === 'petang' ? 'active' : ''}" data-tab="petang">Dzikir Petang</button>
        </div>

        <div class="card card-soft">
          <div class="section-header" style="margin-bottom:8px;">
            <span class="section-title">Progres ${activeTab === 'pagi' ? 'Pagi' : 'Petang'}</span>
            <div style="display:flex;align-items:center;gap:8px;">
              <span class="badge">${doneCount}/${list.length} selesai</span>
              ${doneCount > 0 ? `<button type="button" class="btn btn-sm btn-outline" id="dzikir-reset-tab">Ulang</button>` : ''}
            </div>
          </div>
          <div class="progress-track">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
        </div>

        <div id="dzikir-list" style="display:flex;flex-direction:column;gap:12px;">
          ${list.map((item, idx) => {
            const cur = progressMap[item.id] || 0;
            const isDone = cur >= item.count;
            return `
              <article class="verse-card ${isDone ? 'done' : ''}" id="card-${item.id}">
                <div class="verse-head">
                  <div style="display:flex;align-items:center;gap:10px;min-width:0;">
                    <span class="verse-num">${idx + 1}</span>
                    <div style="min-width:0;">
                      <div style="font-size:0.9rem;font-weight:700;">${DM.utils.escapeHtml(item.title)}</div>
                      <div class="muted" style="font-size:0.72rem;">${DM.utils.escapeHtml(item.source)}</div>
                    </div>
                  </div>
                  <span class="badge ${isDone ? '' : 'badge-gold'}">${item.count}×</span>
                </div>

                <div class="arabic" id="arab-${item.id}">${item.quranRef ? 'Memuat ayat Al-Qur\'an...' : item.arabic}</div>
                ${state.settings.showLatin ? `<div class="latin-text" id="latin-${item.id}">${item.quranRef ? '' : DM.utils.escapeHtml(item.latin)}</div>` : ''}
                ${state.settings.showTranslation ? `<div class="translation-text" id="indo-${item.id}">${item.quranRef ? '' : DM.utils.escapeHtml(item.translation)}</div>` : ''}

                <div style="display:flex;align-items:center;justify-content:space-between;gap:10px;padding-top:6px;">
                  <div class="muted" id="status-${item.id}">${isDone ? 'Selesai dibaca ✓' : `${cur} dari ${item.count}`}</div>
                  <button type="button" class="btn ${isDone ? 'btn-soft' : 'btn-primary'} btn-sm" data-tap="${item.id}" data-max="${item.count}">
                    ${isDone ? `${DM.icons.check}<span>Selesai</span>` : `Hitung (${cur}/${item.count})`}
                  </button>
                </div>
              </article>
            `;
          }).join('')}
        </div>
      </div>
    `;

    // Hydrate Quran references cleanly from EQuran.id API
    list.forEach((item) => {
      if (!item.quranRef) return;
      resolveQuranRef(item.quranRef).then((res) => {
        const a = container.querySelector(`#arab-${item.id}`);
        const l = container.querySelector(`#latin-${item.id}`);
        const t = container.querySelector(`#indo-${item.id}`);
        if (a) a.textContent = res.arabic;
        if (l) l.textContent = res.latin;
        if (t) t.textContent = res.translation;
      }).catch(() => {
        const a = container.querySelector(`#arab-${item.id}`);
        if (a) a.innerHTML = `<span class="muted" style="font-family:var(--font-sans);direction:ltr;display:block;text-align:left;font-size:0.84rem;">Gagal memuat teks ayat (${item.source}). Periksa koneksi internet Anda.</span>`;
      });
    });

    container.querySelectorAll('[data-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.tab;
        render(container);
      });
    });

    container.querySelectorAll('[data-tap]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.tap;
        const max = Number(btn.dataset.max);
        DM.store.markWorshipActivity();
        let nextVal = 0;
        DM.store.update((s) => {
          const cur = s.dzikir[activeTab][id] || 0;
          if (cur < max) {
            nextVal = cur + 1;
            s.dzikir[activeTab][id] = nextVal;
          } else {
            nextVal = cur;
          }
        });
        if (nextVal >= max) {
          DM.utils.vibrate([25, 40, 25]);
          DM.utils.playChime('complete');
        } else {
          DM.utils.vibrate(12);
          DM.utils.playChime('tick');
        }
        render(container);
      });
    });

    const resetBtn = container.querySelector('#dzikir-reset-tab');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        DM.store.update((s) => { s.dzikir[activeTab] = {}; });
        render(container);
      });
    }
  }

  return { render, title: 'Dzikir Harian', subtitle: 'Dzikir pagi dan petang' };
})();
