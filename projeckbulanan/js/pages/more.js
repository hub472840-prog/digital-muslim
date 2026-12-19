/* Menu Lainnya (More Hub) — per Bottom Navigation spec */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.more = (function () {
  const ITEMS = [
    { route: 'qibla', icon: 'compass', title: 'Arah Kiblat', desc: 'Kompas kiblat berbasis lokasi GPS' },
    { route: 'prayer', icon: 'mosque', title: 'Jadwal Sholat', desc: 'Jadwal resmi berdasarkan kota (WIB)' },
    { route: 'asmaul-husna', icon: 'sparkles', title: 'Asmaul Husna', desc: '99 nama Allah beserta arti & audio', gold: true },
    { route: 'calendar', icon: 'calendar', title: 'Kalender Hijriyah', desc: 'Padanan Masehi, Hijriyah & hari besar' },
    { route: 'ayatul-khirzi', icon: 'scroll', title: 'Ayatul Khirzi Temboro', desc: 'Bacaan wirid harian terverifikasi', gold: true },
    { route: 'progress', icon: 'chart', title: 'Progres Ibadah', desc: 'Ringkasan dzikir, tasbih & bookmark' },
    { route: 'settings', icon: 'settings', title: 'Pengaturan', desc: 'Tema, notifikasi, qari & data lokal' }
  ];

  function render(container) {
    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Lainnya</h2>
          <p>Seluruh fitur tambahan Digital Muslim V2.0.</p>
        </div>

        <div style="display:flex;flex-direction:column;gap:9px;">
          ${ITEMS.map((item) => `
            <button type="button" class="list-card" data-go="${item.route}">
              <span class="menu-icon ${item.gold ? 'gold' : ''}" style="flex-shrink:0;">${DM.icons[item.icon]}</span>
              <div class="list-body">
                <div class="list-title">${item.title}</div>
                <div class="list-sub">${item.desc}</div>
              </div>
              <span class="muted">${DM.icons.next}</span>
            </button>
          `).join('')}
        </div>

        <div class="card card-soft" style="text-align:center;">
          <div style="font-size:0.86rem;font-weight:700;color:var(--sage-deep);">Digital Muslim V2.0</div>
          <div class="muted" style="margin-top:2px;">Sage Green & Cream · Mobile-first · Zona Waktu WIB</div>
        </div>
      </div>
    `;

    container.querySelectorAll('[data-go]').forEach((btn) => {
      btn.addEventListener('click', () => DM.app.navigate(btn.dataset.go));
    });
  }

  return { render, title: 'Menu Lainnya', subtitle: 'Fitur Islami V2.0' };
})();
