/* Tasbih Digital */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.tasbih = (function () {
  const PRESETS = [33, 99, 100, 0]; // 0 = unlimited
  const DHIKR_TEXTS = [
    { label: 'Subhanallah', arabic: 'سُبْحَانَ اللَّهِ' },
    { label: 'Alhamdulillah', arabic: 'الْحَمْدُ لِلَّهِ' },
    { label: 'Allahu Akbar', arabic: 'اللَّهُ أَكْبَرُ' },
    { label: 'La ilaha illallah', arabic: 'لَا إِلَٰهَ إِلَّا اللَّهُ' },
    { label: 'Astaghfirullah', arabic: 'أَسْتَغْفِرُ اللَّهَ' },
    { label: 'Shalawat', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ' }
  ];
  const RING_CIRCUMFERENCE = 2 * Math.PI * 108;

  function render(container) {
    const state = DM.store.get();
    const t = state.tasbih;
    const selectedArabic = (DHIKR_TEXTS.find((d) => d.label === t.text) || {}).arabic || '';
    const ratio = t.target > 0 ? Math.min(1, t.count / t.target) : (t.count % 33) / 33;
    const dashOffset = RING_CIRCUMFERENCE * (1 - ratio);

    container.innerHTML = `
      <div class="page-view">
        <div class="card card-compact">
          <div class="chip-scroll" id="tasbih-dhikr-chips">
            ${DHIKR_TEXTS.map((d) => `
              <button type="button" class="chip ${t.text === d.label ? 'active' : ''}" data-dhikr="${DM.utils.escapeHtml(d.label)}">${d.label}</button>
            `).join('')}
          </div>
          <div style="text-align:center;margin-top:14px;">
            ${selectedArabic ? `<div class="arabic arabic-center arabic-lg" style="margin-bottom:4px;">${selectedArabic}</div>` : ''}
            <div style="font-size:0.9rem;font-weight:600;color:var(--sage-deep);" id="tasbih-current-label">${DM.utils.escapeHtml(t.text)}</div>
          </div>
        </div>

        <div class="tasbih-stage">
          <div class="tasbih-preset-row">
            ${PRESETS.map((p) => `
              <button type="button" class="chip ${t.target === p ? 'active' : ''}" data-target="${p}">
                ${p === 0 ? 'Bebas (∞)' : `Target ${p}`}
              </button>
            `).join('')}
          </div>

          <button type="button" class="tasbih-ring-btn" id="tasbih-tap-btn" aria-label="Tambah hitungan tasbih">
            <svg class="tasbih-ring-svg" viewBox="0 0 240 240">
              <circle class="tasbih-ring-track" cx="120" cy="120" r="108"></circle>
              <circle class="tasbih-ring-progress" id="tasbih-ring-progress" cx="120" cy="120" r="108"
                stroke-dasharray="${RING_CIRCUMFERENCE}" stroke-dashoffset="${dashOffset}"></circle>
            </svg>
            <div class="tasbih-count" id="tasbih-count">${t.count}</div>
            <div class="tasbih-target" id="tasbih-target-label">${t.target > 0 ? `dari ${t.target}` : 'Hitungan bebas'}</div>
            <div class="tasbih-hint">Ketuk untuk berdzikir</div>
          </button>

          <div style="display:flex;gap:10px;width:100%;max-width:320px;">
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="tasbih-custom-btn">
              Ubah Bacaan
            </button>
            <button type="button" class="btn btn-danger-soft btn-sm" style="flex:1;" id="tasbih-reset-btn">
              ${DM.icons.refresh}<span>Reset</span>
            </button>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">Hari Ini</div>
            <div class="stat-value" id="tasbih-today">${t.todayTotal}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Putaran Selesai</div>
            <div class="stat-value" id="tasbih-rounds">${t.rounds}</div>
          </div>
        </div>

        <div class="card">
          <div class="section-header" style="margin-bottom:10px;">
            <h3 class="section-title">Riwayat Terakhir</h3>
            <span class="muted">Total ${t.allTimeTotal}</span>
          </div>
          <div id="tasbih-history">
            ${t.history.length === 0 ? `<div class="muted">Belum ada riwayat putaran selesai.</div>` : t.history.slice(0, 6).map((h) => `
              <div class="setting-row">
                <div>
                  <div class="setting-label">${DM.utils.escapeHtml(h.text)}</div>
                  <div class="setting-desc">${DM.utils.escapeHtml(h.date)}</div>
                </div>
                <span class="badge">${h.count}×</span>
              </div>
            `).join('')}
          </div>
        </div>
      </div>
    `;

    const tapBtn = container.querySelector('#tasbih-tap-btn');
    const countEl = container.querySelector('#tasbih-count');
    const ringEl = container.querySelector('#tasbih-ring-progress');
    const todayEl = container.querySelector('#tasbih-today');
    const roundsEl = container.querySelector('#tasbih-rounds');

    tapBtn.addEventListener('click', () => {
      DM.store.markWorshipActivity();
      let completedNow = false;
      DM.store.update((s) => {
        s.tasbih.count += 1;
        s.tasbih.todayTotal += 1;
        s.tasbih.allTimeTotal += 1;
        if (s.tasbih.target > 0 && s.tasbih.count >= s.tasbih.target) {
          completedNow = true;
          s.tasbih.rounds += 1;
          s.tasbih.history.unshift({
            text: s.tasbih.text,
            count: s.tasbih.target,
            date: new Date().toLocaleString('id-ID', { timeZone: 'Asia/Jakarta', day: '2-digit', month: 'short', hour: '2-digit', minute: '2-digit' })
          });
          s.tasbih.history = s.tasbih.history.slice(0, 30);
        }
      });

      const cur = DM.store.get().tasbih;
      if (completedNow) {
        DM.utils.vibrate([40, 60, 40]);
        DM.utils.playChime('complete');
        DM.app.toast(`MasyaAllah, ${cur.target}× ${cur.text} selesai.`);
        setTimeout(() => {
          DM.store.update((s) => { s.tasbih.count = 0; });
          render(container);
        }, 420);
      } else {
        DM.utils.vibrate(14);
        DM.utils.playChime('tick');
      }

      countEl.textContent = cur.count;
      todayEl.textContent = cur.todayTotal;
      roundsEl.textContent = cur.rounds;
      const r = cur.target > 0 ? Math.min(1, cur.count / cur.target) : (cur.count % 33) / 33;
      ringEl.style.strokeDashoffset = RING_CIRCUMFERENCE * (1 - r);
      countEl.classList.remove('anim-pop');
      void countEl.offsetWidth;
      countEl.classList.add('anim-pop');
    });

    container.querySelectorAll('[data-dhikr]').forEach((btn) => {
      btn.addEventListener('click', () => {
        DM.store.update((s) => {
          s.tasbih.text = btn.dataset.dhikr;
          s.tasbih.count = 0;
        });
        render(container);
      });
    });

    container.querySelectorAll('[data-target]').forEach((btn) => {
      btn.addEventListener('click', () => {
        DM.store.update((s) => {
          s.tasbih.target = Number(btn.dataset.target);
          s.tasbih.count = 0;
        });
        render(container);
      });
    });

    container.querySelector('#tasbih-custom-btn').addEventListener('click', () => {
      const curText = DM.store.get().tasbih.text;
      DM.app.openModal('Ubah Bacaan Dzikir', `
        <div style="display:flex;flex-direction:column;gap:12px;">
          <input id="custom-dhikr-input" class="input" type="text" maxlength="60" value="${DM.utils.escapeHtml(curText)}" placeholder="Contoh: Subhanallah walhamdulillah" />
          <button type="button" class="btn btn-primary btn-block" id="save-custom-dhikr">Simpan Bacaan</button>
        </div>
      `, (modal) => {
        modal.querySelector('#save-custom-dhikr').addEventListener('click', () => {
          const val = modal.querySelector('#custom-dhikr-input').value.trim();
          if (!val) return;
          DM.store.update((s) => {
            s.tasbih.text = val;
            s.tasbih.count = 0;
          });
          DM.app.closeModal();
          render(container);
        });
      });
    });

    container.querySelector('#tasbih-reset-btn').addEventListener('click', () => {
      if (DM.store.get().tasbih.count === 0) return;
      DM.app.openModal('Reset Hitungan?', `
        <p class="muted" style="margin-top:0;">Hitungan saat ini akan dikembalikan ke 0. Total dzikir harian tidak akan dihapus.</p>
        <div style="display:flex;gap:10px;">
          <button type="button" class="btn btn-outline" style="flex:1;" id="cancel-reset">Batal</button>
          <button type="button" class="btn btn-primary" style="flex:1;" id="confirm-reset">Reset</button>
        </div>
      `, (modal) => {
        modal.querySelector('#cancel-reset').addEventListener('click', () => DM.app.closeModal());
        modal.querySelector('#confirm-reset').addEventListener('click', () => {
          DM.store.update((s) => { s.tasbih.count = 0; });
          DM.app.closeModal();
          render(container);
        });
      });
    });
  }

  return { render, title: 'Tasbih Digital', subtitle: 'Hitung dzikir dengan tenang' };
})();
