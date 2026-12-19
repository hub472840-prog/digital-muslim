/* Fitur 5: Ayatul Khirzi Temboro — Versi Lengkap 42 Halaman + Teks Digital */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages['ayatul-khirzi'] = (function () {
  let activeTab = 'mushaf'; // 'mushaf' | 'digital' | 'bookmarks'
  let digitalView = 'list'; // 'list' | 'read'
  let scrollTargetIdx = 0;
  let observer = null;

  function cleanup() {
    if (observer) {
      observer.disconnect();
      observer = null;
    }
  }

  function render(container, params = {}) {
    cleanup();
    if (params.tab) activeTab = params.tab;
    const data = DM.data.AYATUL_KHIRZI;
    const state = DM.store.get();
    const pageBms = state.ayatulKhirzi.pageBookmarks || [];
    const secBms = state.ayatulKhirzi.bookmarks || [];
    const totalBm = pageBms.length + secBms.length;

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>${DM.utils.escapeHtml(data.title)}</h2>
          <p>${DM.utils.escapeHtml(data.subtitle)}</p>
        </div>

        <div class="tabs">
          <button type="button" class="tab-btn ${activeTab === 'mushaf' ? 'active' : ''}" data-ak-tab="mushaf">Naskah 42 Hal.</button>
          <button type="button" class="tab-btn ${activeTab === 'digital' ? 'active' : ''}" data-ak-tab="digital">Teks Digital</button>
          <button type="button" class="tab-btn ${activeTab === 'bookmarks' ? 'active' : ''}" data-ak-tab="bookmarks">Bookmark (${totalBm})</button>
        </div>

        <div id="ak-body"></div>
      </div>
    `;

    container.querySelectorAll('[data-ak-tab]').forEach((btn) => {
      btn.addEventListener('click', () => {
        activeTab = btn.dataset.akTab;
        if (activeTab === 'digital') digitalView = 'list';
        render(container);
      });
    });

    const body = container.querySelector('#ak-body');
    if (activeTab === 'mushaf') {
      renderMushaf42Pages(body, data, params.page || null);
    } else if (activeTab === 'digital') {
      if (digitalView === 'read') renderDigitalContinuous(body, data, scrollTargetIdx);
      else renderDigitalOverview(body, data);
    } else {
      renderBookmarksTab(body, data);
    }
  }

  /* ---- TAB 1: Complete 42-Page Continuous Vertical Scroll ---- */
  function renderMushaf42Pages(body, data, jumpToPage = null) {
    const state = DM.store.get();
    const total = data.totalPages || 42;
    const lastPage = Math.min(Math.max(jumpToPage || state.ayatulKhirzi.lastPage || 1, 1), total);
    const pageBms = state.ayatulKhirzi.pageBookmarks || [];
    const nightOn = state.ayatulKhirzi.nightFilter ?? (state.colorMode === 'dark');

    DM.store.markWorshipActivity();

    let pagesHtml = '';
    for (let p = 1; p <= total; p++) {
      const padded = DM.utils.pad2(p);
      const isBm = pageBms.includes(p);
      pagesHtml += `
        <article class="ak-page-card" id="ak-page-${p}" data-ak-page="${p}">
          <div class="ak-page-head">
            <span class="badge">Halaman ${p} / ${total}</span>
            <button type="button" class="icon-btn" data-ak-page-bm="${p}" aria-label="Bookmark halaman ${p}"
              style="width:32px;height:32px;border-radius:10px;color:${isBm ? 'var(--gold)' : 'var(--text-secondary)'};background:${isBm ? 'var(--gold-bg)' : 'transparent'};">
              ${isBm ? DM.icons.bookmarkFill : DM.icons.bookmark}
            </button>
          </div>
          <img class="ak-page-img ${nightOn ? 'night-filter' : ''}"
               src="${data.pageImagePrefix}${padded}.jpg?v=2"
               alt="Ayatul Khirzi Temboro Halaman ${p}"
               loading="${p <= 3 || Math.abs(p - lastPage) <= 1 ? 'eager' : 'lazy'}"
               decoding="async"
               onerror="if(!this.dataset.retried){this.dataset.retried='1';this.src='${data.pageImagePrefix}${padded}.jpg?retry='+Date.now();}" />
        </article>
      `;
    }

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="card card-gold" style="font-size:0.79rem;line-height:1.5;padding:12px 14px;">
          <div style="font-weight:700;margin-bottom:3px;">${DM.utils.escapeHtml(data.tanbih)}</div>
          <div class="muted" style="font-size:0.74rem;">
            Sumber: <a href="${data.sourceUrl}" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;font-weight:600;">${DM.utils.escapeHtml(data.sourceLabel)}</a>
          </div>
        </div>

        <div class="ak-sticky-bar">
          <div style="display:flex;align-items:center;gap:8px;min-width:0;">
            <span class="badge" id="ak-page-indicator">Hal. ${lastPage} / ${total}</span>
            <select id="ak-jump-select" class="select" style="width:auto;padding:5px 8px;font-size:0.76rem;border-radius:10px;">
              ${Array.from({ length: total }, (_, i) => i + 1).map((n) => `
                <option value="${n}" ${n === lastPage ? 'selected' : ''}>Ke Hal. ${n}</option>
              `).join('')}
            </select>
          </div>
          <button type="button" class="btn ${nightOn ? 'btn-primary' : 'btn-soft'} btn-sm" id="ak-night-btn" style="padding:6px 10px;font-size:0.74rem;">
            ${nightOn ? DM.icons.sun : DM.icons.moon}<span>${nightOn ? 'Terang' : 'Malam'}</span>
          </button>
        </div>

        <div id="ak-pages-scroll" style="display:flex;flex-direction:column;gap:14px;">
          ${pagesHtml}
        </div>

        <div class="card card-soft" style="text-align:center;">
          <div style="font-weight:700;color:var(--sage-deep);margin-bottom:4px;">Akhir Naskah (Halaman ${total})</div>
          <p class="muted" style="margin:0 0 10px;">Alhamdulillah, seluruh 42 halaman Ayatul Khirzi Temboro telah ditampilkan.</p>
          <button type="button" class="btn btn-outline btn-sm" id="ak-scroll-top-btn">Kembali ke Halaman 1</button>
        </div>
      </div>
    `;

    const indicator = body.querySelector('#ak-page-indicator');
    const jumpSel = body.querySelector('#ak-jump-select');

    jumpSel.addEventListener('change', (e) => {
      const target = Number(e.target.value);
      const el = body.querySelector(`#ak-page-${target}`);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    });

    body.querySelector('#ak-night-btn').addEventListener('click', (e) => {
      const btn = e.currentTarget;
      const imgs = body.querySelectorAll('.ak-page-img');
      const currentlyNight = imgs[0]?.classList.contains('night-filter');
      const next = !currentlyNight;
      imgs.forEach((img) => img.classList.toggle('night-filter', next));
      DM.store.update((s) => { s.ayatulKhirzi.nightFilter = next; });
      btn.className = `btn ${next ? 'btn-primary' : 'btn-soft'} btn-sm`;
      btn.innerHTML = `${next ? DM.icons.sun : DM.icons.moon}<span>${next ? 'Terang' : 'Malam'}</span>`;
    });

    body.querySelector('#ak-scroll-top-btn').addEventListener('click', () => {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    });

    body.querySelectorAll('[data-ak-page-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const p = Number(btn.dataset.akPageBm);
        let added = false;
        DM.store.update((s) => {
          s.ayatulKhirzi.pageBookmarks = s.ayatulKhirzi.pageBookmarks || [];
          const idx = s.ayatulKhirzi.pageBookmarks.indexOf(p);
          if (idx >= 0) s.ayatulKhirzi.pageBookmarks.splice(idx, 1);
          else { added = true; s.ayatulKhirzi.pageBookmarks.push(p); s.ayatulKhirzi.pageBookmarks.sort((a, b) => a - b); }
        });
        btn.style.color = added ? 'var(--gold)' : 'var(--text-secondary)';
        btn.style.background = added ? 'var(--gold-bg)' : 'transparent';
        btn.innerHTML = added ? DM.icons.bookmarkFill : DM.icons.bookmark;
        btn.classList.remove('anim-pop');
        void btn.offsetWidth;
        btn.classList.add('anim-pop');
        DM.app.toast(added ? `Halaman ${p} ditambahkan ke Bookmark.` : `Bookmark halaman ${p} dihapus.`);
      });
    });

    // Save last-read page automatically as user scrolls
    if ('IntersectionObserver' in window) {
      observer = new IntersectionObserver((entries) => {
        const visible = entries.filter((en) => en.isIntersecting)
          .sort((a, b) => a.boundingClientRect.top - b.boundingClientRect.top);
        if (visible.length > 0) {
          const p = Number(visible[0].target.dataset.akPage);
          if (p >= 1 && p <= total) {
            DM.store.update((s) => {
              s.ayatulKhirzi.lastPage = p;
              s.ayatulKhirzi.updatedAt = Date.now();
            });
            if (indicator) indicator.textContent = `Hal. ${p} / ${total}`;
            if (jumpSel && Number(jumpSel.value) !== p) jumpSel.value = String(p);
          }
        }
      }, { rootMargin: '-120px 0px -55% 0px', threshold: 0 });
      body.querySelectorAll('.ak-page-card').forEach((card) => observer.observe(card));
    }

    // Jump straight to bookmarked/requested page
    if (jumpToPage && jumpToPage > 1) {
      setTimeout(() => {
        const el = body.querySelector(`#ak-page-${jumpToPage}`);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 80);
    }
  }

  /* ---- TAB 2: Digital Quran Text (EQuran.id) ---- */
  function renderDigitalOverview(body, data) {
    const state = DM.store.get();
    const completed = state.ayatulKhirzi.completed;
    const bookmarks = state.ayatulKhirzi.bookmarks;
    const lastIdx = Math.min(state.ayatulKhirzi.lastSectionIndex || 0, data.sections.length - 1);
    const pct = Math.round((completed.length / data.sections.length) * 100);

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        <div class="card card-soft">
          <div class="section-header" style="margin-bottom:8px;">
            <span class="section-title">Progres Teks Digital</span>
            <span class="badge">${completed.length}/${data.sections.length} bagian</span>
          </div>
          <div class="progress-track" style="margin-bottom:12px;">
            <div class="progress-fill" style="width:${pct}%"></div>
          </div>
          <div style="display:flex;gap:8px;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="ak-start-digital">
              ${DM.icons.play}<span>${completed.length > 0 ? `Lanjutkan (${lastIdx + 1}/${data.sections.length})` : 'Baca Teks Digital'}</span>
            </button>
            ${completed.length > 0 ? `<button type="button" class="btn btn-outline btn-sm" id="ak-reset-digital">Ulang</button>` : ''}
          </div>
        </div>

        <div class="card card-gold" style="font-size:0.78rem;line-height:1.5;">
          ${DM.utils.escapeHtml(data.verificationNote)}
        </div>

        <div style="display:flex;flex-direction:column;gap:8px;">
          ${data.sections.map((sec, idx) => {
            const isDone = completed.includes(sec.id);
            const isBm = bookmarks.includes(sec.id);
            return `
              <button type="button" class="list-card" data-ak-open="${idx}">
                <span class="list-num" style="${isDone ? 'background:var(--accent);color:#fff;' : ''}">${isDone ? DM.icons.check : idx + 1}</span>
                <div class="list-body">
                  <div class="list-title">${DM.utils.escapeHtml(sec.title)}</div>
                  <div class="list-sub">QS. ${sec.surah} · ${DM.utils.escapeHtml(sec.note)}</div>
                </div>
                ${isBm ? `<span style="color:var(--gold);display:inline-flex;">${DM.icons.bookmarkFill}</span>` : `<span class="muted">${DM.icons.next}</span>`}
              </button>
            `;
          }).join('')}
        </div>
      </div>
    `;

    body.querySelector('#ak-start-digital').addEventListener('click', () => {
      scrollTargetIdx = lastIdx;
      digitalView = 'read';
      renderDigitalContinuous(body, data, scrollTargetIdx);
    });

    const resetBtn = body.querySelector('#ak-reset-digital');
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        DM.store.update((s) => { s.ayatulKhirzi.completed = []; s.ayatulKhirzi.lastSectionIndex = 0; });
        renderDigitalOverview(body, data);
      });
    }

    body.querySelectorAll('[data-ak-open]').forEach((btn) => {
      btn.addEventListener('click', () => {
        scrollTargetIdx = Number(btn.dataset.akOpen);
        digitalView = 'read';
        renderDigitalContinuous(body, data, scrollTargetIdx);
      });
    });
  }

  function renderDigitalContinuous(body, data, targetIdx) {
    cleanup();
    const state = DM.store.get();
    const qari = state.settings.qari || '05';
    const pct = Math.round((state.ayatulKhirzi.completed.length / data.sections.length) * 100);

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div style="display:flex;align-items:center;justify-content:space-between;gap:8px;">
          <button type="button" class="btn btn-outline btn-sm" id="ak-dig-back">${DM.icons.back}<span>Daftar Bagian</span></button>
          <div style="display:flex;align-items:center;gap:6px;">
            <span class="badge" id="ak-progress-badge">${state.ayatulKhirzi.completed.length}/${data.sections.length} selesai</span>
            <button type="button" class="btn btn-soft btn-sm" id="ak-font-btn">Aa</button>
          </div>
        </div>

        <div class="progress-track"><div class="progress-fill" id="ak-progress-fill" style="width:${pct}%"></div></div>

        <div id="ak-continuous-list" style="display:flex;flex-direction:column;gap:20px;">
          ${data.sections.map((sec, idx) => {
            const isBm = state.ayatulKhirzi.bookmarks.includes(sec.id);
            const isDone = state.ayatulKhirzi.completed.includes(sec.id);
            return `
              <section id="ak-section-${idx}" style="display:flex;flex-direction:column;gap:10px;scroll-margin-top:80px;">
                <div class="card card-compact card-soft" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
                  <div style="min-width:0;">
                    <div style="font-size:0.88rem;font-weight:700;color:var(--sage-deep);">${idx + 1}. ${DM.utils.escapeHtml(sec.title)}</div>
                    <div class="muted" style="font-size:0.73rem;">QS. Nomor ${sec.surah} · ${DM.utils.escapeHtml(sec.note)}</div>
                  </div>
                  <div style="display:flex;align-items:center;gap:4px;flex-shrink:0;">
                    <button type="button" class="icon-btn" data-ak-done="${sec.id}" aria-label="Tandai selesai"
                      style="width:34px;height:34px;border-radius:10px;background:${isDone ? 'var(--accent)' : 'var(--surface)'};border:1px solid ${isDone ? 'var(--accent)' : 'var(--border)'};color:${isDone ? '#fff' : 'var(--text-secondary)'};">
                      ${DM.icons.check}
                    </button>
                    <button type="button" class="icon-btn ${isBm ? 'active' : ''}" data-ak-bm="${sec.id}" aria-label="Bookmark"
                      style="width:34px;height:34px;border-radius:10px;background:var(--surface);border:1px solid var(--border);color:${isBm ? 'var(--gold)' : 'var(--text)'};">
                      ${isBm ? DM.icons.bookmarkFill : DM.icons.bookmark}
                    </button>
                  </div>
                </div>
                <div id="ak-verses-${sec.id}" style="display:flex;flex-direction:column;gap:10px;">
                  <div class="card state-box" style="padding:18px;"><div class="spinner"></div><p>Memuat ${DM.utils.escapeHtml(sec.title)}...</p></div>
                </div>
              </section>
            `;
          }).join('')}
        </div>
      </div>
    `;

    body.querySelector('#ak-dig-back').addEventListener('click', () => {
      digitalView = 'list';
      renderDigitalOverview(body, data);
    });

    body.querySelector('#ak-font-btn').addEventListener('click', () => {
      const s = DM.store.get().settings;
      DM.app.openModal('Ukuran Teks Arab', `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <div class="font-control">
            <span class="muted">Kecil</span>
            <input id="ak-scale" class="range-input" type="range" min="0.8" max="1.5" step="0.05" value="${s.arabicScale}" />
            <span class="muted">Besar</span>
          </div>
          <button type="button" class="btn btn-primary btn-block" onclick="DM.app.closeModal()">Selesai</button>
        </div>
      `, (modal) => {
        modal.querySelector('#ak-scale').addEventListener('input', (e) => {
          const val = Number(e.target.value);
          DM.store.update((st) => { st.settings.arabicScale = val; });
          document.documentElement.style.setProperty('--arabic-scale', val);
        });
      });
    });

    body.querySelectorAll('[data-ak-bm]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.akBm;
        let added = false;
        DM.store.update((s) => {
          const pos = s.ayatulKhirzi.bookmarks.indexOf(secId);
          if (pos >= 0) s.ayatulKhirzi.bookmarks.splice(pos, 1);
          else { added = true; s.ayatulKhirzi.bookmarks.push(secId); }
        });
        btn.style.color = added ? 'var(--gold)' : 'var(--text)';
        btn.innerHTML = added ? DM.icons.bookmarkFill : DM.icons.bookmark;
      });
    });

    body.querySelectorAll('[data-ak-done]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const secId = btn.dataset.akDone;
        let nowDone = false;
        DM.store.update((s) => {
          const pos = s.ayatulKhirzi.completed.indexOf(secId);
          if (pos >= 0) s.ayatulKhirzi.completed.splice(pos, 1);
          else { nowDone = true; s.ayatulKhirzi.completed.push(secId); }
        });
        btn.style.background = nowDone ? 'var(--accent)' : 'var(--surface)';
        btn.style.borderColor = nowDone ? 'var(--accent)' : 'var(--border)';
        btn.style.color = nowDone ? '#fff' : 'var(--text-secondary)';
        const completed = DM.store.get().ayatulKhirzi.completed.length;
        const pctNow = Math.round((completed / data.sections.length) * 100);
        body.querySelector('#ak-progress-fill').style.width = `${pctNow}%`;
        body.querySelector('#ak-progress-badge').textContent = `${completed}/${data.sections.length} selesai`;
      });
    });

    const surahMap = new Map();
    const getOnce = (n) => {
      if (!surahMap.has(n)) surahMap.set(n, DM.api.getSurahDetail(n));
      return surahMap.get(n);
    };

    const prioritized = [...data.sections.slice(targetIdx), ...data.sections.slice(0, targetIdx)];
    if (targetIdx > 0) {
      setTimeout(() => {
        const el = body.querySelector(`#ak-section-${targetIdx}`);
        if (el) el.scrollIntoView({ behavior: 'auto', block: 'start' });
      }, 60);
    }

    (async () => {
      for (const sec of prioritized) {
        const box = body.querySelector(`#ak-verses-${sec.id}`);
        if (!box) return;
        try {
          const surah = await getOnce(sec.surah);
          if (!document.body.contains(box)) return;
          const st = DM.store.get();
          const isDone = st.ayatulKhirzi.completed.includes(sec.id);
          const verses = surah.ayat.filter((a) => a.nomorAyat >= sec.from && a.nomorAyat <= sec.to);
          box.innerHTML = verses.map((a) => {
            const audioUrl = a.audio?.[qari] || a.audio?.['05'];
            return `
              <article class="verse-card ${isDone ? 'done' : ''}">
                <div class="verse-head">
                  <span class="badge">${DM.utils.escapeHtml(surah.namaLatin)} : ${a.nomorAyat}</span>
                  ${audioUrl ? `<button type="button" class="icon-btn" data-ak-play="${DM.utils.escapeHtml(audioUrl)}" data-ak-title="QS. ${DM.utils.escapeHtml(surah.namaLatin)} : ${a.nomorAyat}">${DM.icons.play}</button>` : ''}
                </div>
                <div class="arabic">${a.teksArab}</div>
                ${st.settings.showLatin ? `<div class="latin-text">${DM.utils.escapeHtml(a.teksLatin)}</div>` : ''}
                ${st.settings.showTranslation ? `<div class="translation-text">${DM.utils.escapeHtml(a.teksIndonesia)}</div>` : ''}
              </article>
            `;
          }).join('');
          box.querySelectorAll('[data-ak-play]').forEach((b) => {
            b.addEventListener('click', () => DM.app.playAudio(b.dataset.akPlay, b.dataset.akTitle, DM.api.QARI_LIST[qari] || 'Qari'));
          });
        } catch (err) {
          if (!document.body.contains(box)) return;
          box.innerHTML = `<div class="card state-box" style="padding:16px;"><p>Gagal memuat ${DM.utils.escapeHtml(sec.title)}: ${DM.utils.escapeHtml(err.message)}</p></div>`;
        }
      }
    })();
  }

  /* ---- TAB 3: Bookmarks (Pages 1–42 & Digital Sections) ---- */
  function renderBookmarksTab(body, data) {
    const state = DM.store.get();
    const pageBms = state.ayatulKhirzi.pageBookmarks || [];
    const secBms = state.ayatulKhirzi.bookmarks || [];

    if (pageBms.length === 0 && secBms.length === 0) {
      body.innerHTML = `
        <div class="card state-box">
          ${DM.icons.bookmark}
          <h4>Belum Ada Bookmark</h4>
          <p>Ketuk ikon penanda pada halaman Naskah 42 Hal. atau bagian Teks Digital untuk menyimpannya di sini.</p>
        </div>
      `;
      return;
    }

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:12px;">
        ${pageBms.length > 0 ? `
          <div class="card">
            <h3 class="section-title" style="margin-bottom:10px;">Bookmark Halaman Naskah</h3>
            <div style="display:flex;flex-wrap:wrap;gap:8px;">
              ${pageBms.map((p) => `
                <button type="button" class="btn btn-soft btn-sm" data-open-page="${p}">Halaman ${p}</button>
              `).join('')}
            </div>
          </div>
        ` : ''}
        ${secBms.length > 0 ? `
          <div class="card">
            <h3 class="section-title" style="margin-bottom:10px;">Bookmark Teks Digital</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${secBms.map((id) => {
                const idx = data.sections.findIndex((x) => x.id === id);
                if (idx < 0) return '';
                const sec = data.sections[idx];
                return `
                  <button type="button" class="list-card" style="padding:10px 12px;" data-open-sec="${idx}">
                    <span class="list-num" style="width:32px;height:32px;">${idx + 1}</span>
                    <div class="list-body">
                      <div class="list-title" style="font-size:0.86rem;">${DM.utils.escapeHtml(sec.title)}</div>
                      <div class="list-sub">${DM.utils.escapeHtml(sec.note)}</div>
                    </div>
                  </button>
                `;
              }).join('')}
            </div>
          </div>
        ` : ''}
      </div>
    `;

    body.querySelectorAll('[data-open-page]').forEach((b) => {
      b.addEventListener('click', () => {
        activeTab = 'mushaf';
        render(body.closest('.page-view').parentElement, { tab: 'mushaf', page: Number(b.dataset.openPage) });
      });
    });

    body.querySelectorAll('[data-open-sec]').forEach((b) => {
      b.addEventListener('click', () => {
        activeTab = 'digital';
        digitalView = 'read';
        scrollTargetIdx = Number(b.dataset.openSec);
        render(body.closest('.page-view').parentElement);
      });
    });
  }

  return { render, cleanup, title: 'Ayatul Khirzi', subtitle: 'Versi lengkap 42 halaman' };
})();
