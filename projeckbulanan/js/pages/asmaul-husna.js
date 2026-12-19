/* Fitur 3: Asmaul Husna — 99 Nama Allah */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages['asmaul-husna'] = (function () {
  let query = '';
  let onlyFav = false;
  let detailIdx = null;

  function speakArabic(text, btn) {
    if (btn) {
      btn.classList.remove('anim-pulse');
      void btn.offsetWidth;
      btn.classList.add('anim-pulse');
    }
    if (!('speechSynthesis' in window)) {
      DM.app.toast('Audio pelafalan tidak didukung oleh browser ini.');
      return;
    }
    try {
      window.speechSynthesis.cancel();
      const utter = new SpeechSynthesisUtterance(text);
      utter.lang = 'ar-SA';
      utter.rate = 0.78;
      window.speechSynthesis.speak(utter);
    } catch {
      DM.app.toast('Audio pelafalan sedang tidak tersedia.');
    }
  }

  function toggleFav(no, btn) {
    let added = false;
    DM.store.update((s) => {
      const idx = s.asmaulHusna.bookmarks.indexOf(no);
      if (idx >= 0) s.asmaulHusna.bookmarks.splice(idx, 1);
      else {
        added = true;
        s.asmaulHusna.bookmarks.push(no);
      }
    });
    if (btn) {
      btn.classList.toggle('active', added);
      btn.innerHTML = added ? DM.icons.bookmarkFill : DM.icons.bookmark;
      btn.classList.remove('anim-pop');
      void btn.offsetWidth;
      btn.classList.add('anim-pop');
    }
    DM.app.toast(added ? 'Disimpan ke Asmaul Husna favorit.' : 'Dihapus dari favorit.');
  }

  function render(container, params = {}) {
    if (typeof params.onlyFav === 'boolean') onlyFav = params.onlyFav;
    const state = DM.store.get();
    const favs = state.asmaulHusna.bookmarks;
    const list = DM.data.ASMAUL_HUSNA;
    const q = query.trim().toLowerCase();
    const filtered = list.filter((item) => {
      if (onlyFav && !favs.includes(item.no)) return false;
      if (!q) return true;
      return item.latin.toLowerCase().includes(q)
        || item.meaning.toLowerCase().includes(q)
        || String(item.no) === q;
    });

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Asmaul Husna</h2>
          <p>"Mengenal Allah melalui nama-nama-Nya yang indah."</p>
        </div>

        <div class="input-wrap">
          <span class="input-icon">${DM.icons.search}</span>
          <input id="asma-search" class="input" type="search" placeholder="Cari nama, arti, atau nomor (1–99)..." value="${DM.utils.escapeHtml(query)}" />
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${!onlyFav ? 'active' : ''}" data-atab="all">Semua (99)</button>
          <button type="button" class="tab-btn ${onlyFav ? 'active' : ''}" data-atab="fav">Favorit (${favs.length})</button>
        </div>

        ${filtered.length === 0 ? `
          <div class="card state-box">
            ${DM.icons.sparkles}
            <h4>Tidak Ditemukan</h4>
            <p>${onlyFav ? 'Belum ada nama yang ditandai sebagai favorit.' : 'Coba kata kunci pencarian lain.'}</p>
          </div>
        ` : `
          <div class="asma-grid">
            ${filtered.map((item, i) => {
              const isFav = favs.includes(item.no);
              return `
                <article class="asma-card" style="animation-delay:${Math.min(i, 12) * 20}ms;">
                  <div class="asma-card-top">
                    <span class="asma-num">${DM.utils.pad2(item.no)}</span>
                    <button type="button" class="icon-btn ${isFav ? 'active' : ''}" style="width:30px;height:30px;color:${isFav ? 'var(--gold)' : 'var(--text-secondary)'};" data-asma-fav="${item.no}" aria-label="Favorit">
                      ${isFav ? DM.icons.bookmarkFill : DM.icons.bookmark}
                    </button>
                  </div>
                  <button type="button" data-asma-detail="${item.no}" style="display:flex;flex-direction:column;gap:3px;flex:1;">
                    <div class="asma-arabic">${item.arabic}</div>
                    <div class="asma-latin">${DM.utils.escapeHtml(item.latin)}</div>
                    <div class="asma-meaning">${DM.utils.escapeHtml(item.meaning)}</div>
                  </button>
                  <div class="asma-actions">
                    <button type="button" class="btn btn-soft btn-sm btn-block" data-asma-audio="${item.no}">
                      ${DM.icons.volume}<span>Audio</span>
                    </button>
                  </div>
                </article>
              `;
            }).join('')}
          </div>
        `}
      </div>
    `;

    container.querySelector('#asma-search').addEventListener('input', (e) => {
      query = e.target.value;
      render(container);
      const inp = container.querySelector('#asma-search');
      if (inp) {
        inp.focus();
        inp.setSelectionRange(query.length, query.length);
      }
    });

    container.querySelectorAll('[data-atab]').forEach((b) => {
      b.addEventListener('click', () => {
        onlyFav = b.dataset.atab === 'fav';
        render(container);
      });
    });

    container.querySelectorAll('[data-asma-fav]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        toggleFav(Number(btn.dataset.asmaFav), btn);
        if (onlyFav) render(container);
      });
    });

    container.querySelectorAll('[data-asma-audio]').forEach((btn) => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const item = list.find((x) => x.no === Number(btn.dataset.asmaAudio));
        if (item) speakArabic(item.arabic, btn);
      });
    });

    container.querySelectorAll('[data-asma-detail]').forEach((btn) => {
      btn.addEventListener('click', () => {
        detailIdx = list.findIndex((x) => x.no === Number(btn.dataset.asmaDetail));
        openDetailModal(container);
      });
    });
  }

  function openDetailModal(container, slideDir = '') {
    const list = DM.data.ASMAUL_HUSNA;
    const item = list[detailIdx];
    if (!item) return;
    const isFav = DM.store.get().asmaulHusna.bookmarks.includes(item.no);

    DM.app.openModal(`Asmaul Husna · ${DM.utils.pad2(item.no)}`, `
      <div class="${slideDir === 'next' ? 'anim-slide-left' : slideDir === 'prev' ? 'anim-slide-right' : ''}" style="text-align:center;display:flex;flex-direction:column;gap:12px;">
        <div class="arabic arabic-center" style="font-size:calc(2.65rem * var(--arabic-scale));padding:14px 8px;background:var(--accent-bg);border-radius:18px;">
          ${item.arabic}
        </div>
        <div>
          <div style="font-size:1.25rem;font-weight:700;">${DM.utils.escapeHtml(item.latin)}</div>
          <div class="muted" style="font-size:0.95rem;margin-top:4px;">${DM.utils.escapeHtml(item.meaning)}</div>
        </div>
        <div style="display:flex;gap:8px;justify-content:center;">
          <button type="button" class="btn btn-primary btn-sm" id="detail-audio-btn">${DM.icons.volume}<span>Putar Pelafalan</span></button>
          <button type="button" class="btn ${isFav ? 'btn-soft' : 'btn-outline'} btn-sm" id="detail-fav-btn">
            ${isFav ? DM.icons.bookmarkFill : DM.icons.bookmark}<span>${isFav ? 'Favorit' : 'Simpan'}</span>
          </button>
        </div>
        <div style="display:flex;gap:10px;padding-top:8px;border-top:1px solid var(--border);">
          <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="detail-prev" ${detailIdx === 0 ? 'disabled' : ''}>${DM.icons.back}<span>Sebelumnya</span></button>
          <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="detail-next" ${detailIdx === list.length - 1 ? 'disabled' : ''}><span>Berikutnya</span>${DM.icons.next}</button>
        </div>
      </div>
    `, (modal) => {
      modal.querySelector('#detail-audio-btn').addEventListener('click', (e) => speakArabic(item.arabic, e.currentTarget));
      modal.querySelector('#detail-fav-btn').addEventListener('click', () => {
        toggleFav(item.no);
        openDetailModal(container);
        render(container);
      });
      modal.querySelector('#detail-prev').addEventListener('click', () => {
        if (detailIdx > 0) {
          detailIdx -= 1;
          openDetailModal(container, 'prev');
        }
      });
      modal.querySelector('#detail-next').addEventListener('click', () => {
        if (detailIdx < list.length - 1) {
          detailIdx += 1;
          openDetailModal(container, 'next');
        }
      });
    });
  }

  return { render, title: 'Asmaul Husna', subtitle: '99 Nama Allah' };
})();
