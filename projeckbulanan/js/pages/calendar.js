/* Fitur 4: Kalender Hijriyah (Padanan Masehi & Hijriyah, Hari Besar, Konversi) */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.calendar = (function () {
  const initWib = DM.utils.getWibParts();
  let viewYear = initWib.year;
  let viewMonth = initWib.month; // 1..12
  let selectedDay = initWib.day;
  let slideDir = '';

  function getHolidayFor(hMonth, hDay) {
    return DM.data.ISLAMIC_HOLIDAYS.filter((h) => h.month === hMonth && h.day === hDay);
  }

  function buildLocalMonth(year, month) {
    const daysInMonth = new Date(year, month, 0).getDate();
    const out = [];
    for (let d = 1; d <= daysInMonth; d++) {
      // Noon WIB to avoid DST/midnight drift
      const dt = new Date(`${year}-${DM.utils.pad2(month)}-${DM.utils.pad2(d)}T12:00:00+07:00`);
      const h = DM.utils.getLocalHijri(dt);
      out.push({
        gDay: d,
        gMonth: month,
        gYear: year,
        hDay: h.day,
        hMonth: h.month,
        hMonthName: h.monthName,
        hYear: h.year
      });
    }
    return { days: out, source: 'Estimasi Umm al-Qura lokal' };
  }

  async function render(container) {
    const now = new Date();
    const todayWib = DM.utils.getWibParts(now);
    const todayHijri = DM.utils.getLocalHijri(now);

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Kalender Hijriyah</h2>
          <p>"Temani setiap perjalanan ibadahmu."</p>
        </div>

        <div class="card card-soft" style="display:flex;align-items:center;justify-content:space-between;gap:12px;">
          <div>
            <div class="muted" style="font-size:0.72rem;font-weight:600;color:var(--sage-deep);">Hari Ini</div>
            <div style="font-size:1.08rem;font-weight:700;">${todayHijri.formatted}</div>
            <div class="muted" style="font-size:0.8rem;">${DM.utils.formatGregorianID(now)}</div>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="cal-today-btn">Hari Ini</button>
        </div>

        <div class="card" id="cal-card">
          <div class="cal-head">
            <button type="button" class="icon-btn" id="cal-prev-btn" aria-label="Bulan sebelumnya">${DM.icons.back}</button>
            <div class="cal-month-title">
              <h3>${DM.utils.INDO_MONTHS[viewMonth - 1]} ${viewYear}</h3>
              <p id="cal-hijri-range">Memuat bulan Hijriyah...</p>
            </div>
            <button type="button" class="icon-btn" id="cal-next-btn" aria-label="Bulan berikutnya">${DM.icons.next}</button>
          </div>

          <div class="cal-weekdays">
            <span>Sen</span><span>Sel</span><span>Rab</span><span>Kam</span><span>Jum</span><span>Sab</span><span>Min</span>
          </div>
          <div class="cal-grid ${slideDir === 'next' ? 'anim-slide-left' : slideDir === 'prev' ? 'anim-slide-right' : ''}" id="cal-grid"></div>
          <div id="cal-source-note" class="muted" style="font-size:0.7rem;margin-top:10px;text-align:center;"></div>
        </div>

        <div id="cal-selected-box"></div>

        <div class="card">
          <div class="section-header" style="margin-bottom:10px;">
            <h3 class="section-title">Hari Besar Islam</h3>
            <span class="badge badge-gold" id="cal-hol-badge">Bulan Ini</span>
          </div>
          <div id="cal-holidays-list"></div>
          <p class="muted" style="font-size:0.73rem;margin:12px 0 0;padding-top:10px;border-top:1px solid var(--border);">
            Catatan: Penetapan awal Ramadan, Idulfitri, dan Iduladha di Indonesia mengikuti hasil resmi <strong>Sidang Isbat Kementerian Agama RI</strong>. Rujukan kalender:
            <a href="https://sihat.kemenag.go.id/" target="_blank" rel="noopener noreferrer" style="text-decoration:underline;">sihat.kemenag.go.id</a>.
          </p>
        </div>

        <div class="card">
          <h3 class="section-title" style="margin-bottom:10px;">Konversi Tanggal Masehi ↔ Hijriyah</h3>
          <div class="tabs" style="margin-bottom:12px;">
            <button type="button" class="tab-btn active" data-conv="g2h">Masehi → Hijriyah</button>
            <button type="button" class="tab-btn" data-conv="h2g">Hijriyah → Masehi</button>
          </div>
          <div id="conv-form"></div>
          <div id="conv-result" style="margin-top:10px;"></div>
        </div>
      </div>
    `;

    slideDir = '';
    container.querySelector('#cal-prev-btn').addEventListener('click', () => {
      slideDir = 'prev';
      if (viewMonth === 1) { viewMonth = 12; viewYear -= 1; }
      else viewMonth -= 1;
      selectedDay = 1;
      render(container);
    });
    container.querySelector('#cal-next-btn').addEventListener('click', () => {
      slideDir = 'next';
      if (viewMonth === 12) { viewMonth = 1; viewYear += 1; }
      else viewMonth += 1;
      selectedDay = 1;
      render(container);
    });
    container.querySelector('#cal-today-btn').addEventListener('click', () => {
      viewYear = todayWib.year;
      viewMonth = todayWib.month;
      selectedDay = todayWib.day;
      render(container);
    });

    setupConverter(container);

    // Fetch API calendar, gracefully fall back to local Umm al-Qura if offline
    let monthData = buildLocalMonth(viewYear, viewMonth);
    try {
      const apiDays = await DM.api.getHijriMonthCalendar(viewMonth, viewYear);
      monthData = {
        days: apiDays.map((entry) => {
          const hm = Number(entry.hijri.month.number);
          return {
            gDay: Number(entry.gregorian.day),
            gMonth: viewMonth,
            gYear: viewYear,
            hDay: Number(entry.hijri.day),
            hMonth: hm,
            hMonthName: DM.utils.HIJRI_MONTHS_ID[hm - 1] || entry.hijri.month.en,
            hYear: Number(entry.hijri.year)
          };
        }),
        source: 'AlAdhan API (Metode Umm al-Qura)'
      };
    } catch {
      // Keep local Umm al-Qura fallback clearly labeled
    }
    if (!document.body.contains(container.querySelector('#cal-grid'))) return;
    paintCalendarGrid(container, monthData, todayWib);
  }

  function paintCalendarGrid(container, monthData, todayWib) {
    const days = monthData.days;
    const first = days[0];
    const last = days[days.length - 1];
    const rangeText = first.hMonth === last.hMonth
      ? `${first.hMonthName} ${first.hYear} H`
      : `${first.hMonthName} – ${last.hMonthName} ${last.hYear} H`;

    container.querySelector('#cal-hijri-range').textContent = rangeText;
    container.querySelector('#cal-source-note').textContent = `Sumber: ${monthData.source}`;

    // Convert JS getDay() (0=Sun..6=Sat) to Monday-first index (0=Mon..6=Sun)
    const firstWeekday = (new Date(viewYear, viewMonth - 1, 1).getDay() + 6) % 7;
    const grid = container.querySelector('#cal-grid');
    let html = '';
    for (let i = 0; i < firstWeekday; i++) {
      html += `<div class="cal-cell empty"></div>`;
    }
    const monthHolidays = [];
    days.forEach((d) => {
      const isToday = d.gYear === todayWib.year && d.gMonth === todayWib.month && d.gDay === todayWib.day;
      const isSel = d.gDay === selectedDay;
      const hols = getHolidayFor(d.hMonth, d.hDay);
      if (hols.length > 0) {
        hols.forEach((h) => monthHolidays.push({ ...h, gDay: d.gDay, hDay: d.hDay, hMonthName: d.hMonthName }));
      }
      html += `
        <button type="button" class="cal-cell ${isToday ? 'today' : ''} ${isSel ? 'selected' : ''} ${hols.length ? 'has-holiday' : ''}" data-day="${d.gDay}">
          <span class="g-day">${d.gDay}</span>
          <span class="h-day">${d.hDay}</span>
        </button>
      `;
    });
    grid.innerHTML = html;

    const showSelected = () => {
      const sel = days.find((x) => x.gDay === selectedDay) || days[0];
      const hols = getHolidayFor(sel.hMonth, sel.hDay);
      const box = container.querySelector('#cal-selected-box');
      if (!box) return;
      box.innerHTML = `
        <div class="card card-compact">
          <div class="muted" style="font-size:0.72rem;">Tanggal Dipilih</div>
          <div style="font-size:0.96rem;font-weight:700;">${sel.hDay} ${sel.hMonthName} ${sel.hYear} H</div>
          <div class="muted">${sel.gDay} ${DM.utils.INDO_MONTHS[viewMonth - 1]} ${viewYear}</div>
          ${hols.map((h) => `
            <div style="margin-top:8px;padding:8px 10px;border-radius:12px;background:var(--gold-bg);font-size:0.8rem;">
              <strong>${DM.utils.escapeHtml(h.name)}</strong>
              ${h.isbat ? `<span class="badge badge-warning" style="margin-left:6px;">Menunggu Isbat</span>` : ''}
              <div class="muted" style="font-size:0.74rem;margin-top:2px;">${DM.utils.escapeHtml(h.note)}</div>
            </div>
          `).join('')}
        </div>
      `;
    };
    showSelected();

    grid.querySelectorAll('[data-day]').forEach((btn) => {
      btn.addEventListener('click', () => {
        selectedDay = Number(btn.dataset.day);
        grid.querySelectorAll('.cal-cell').forEach((c) => c.classList.remove('selected'));
        btn.classList.add('selected');
        showSelected();
      });
    });

    const holListEl = container.querySelector('#cal-holidays-list');
    const holBadge = container.querySelector('#cal-hol-badge');
    if (monthHolidays.length > 0) {
      holBadge.textContent = `${monthHolidays.length} Peristiwa`;
      holListEl.innerHTML = monthHolidays.map((h) => `
        <div class="setting-row">
          <div>
            <div class="setting-label">${DM.utils.escapeHtml(h.name)}</div>
            <div class="setting-desc">${h.gDay} ${DM.utils.INDO_MONTHS[viewMonth - 1]} · ${h.hDay} ${h.hMonthName}</div>
          </div>
          ${h.isbat ? `<span class="badge badge-warning">Sidang Isbat</span>` : `<span class="badge">Islam</span>`}
        </div>
      `).join('');
    } else {
      holBadge.textContent = 'Tahunan';
      const highlights = DM.data.ISLAMIC_HOLIDAYS.filter((h) => [1, 9, 10, 12].includes(h.month) && [1, 10].includes(h.day));
      holListEl.innerHTML = `
        <div class="muted" style="margin-bottom:8px;">Tidak ada hari besar utama di bulan ${DM.utils.INDO_MONTHS[viewMonth - 1]}. Berikut rujukan hari besar tahunan:</div>
        ${highlights.map((h) => `
          <div class="setting-row">
            <div>
              <div class="setting-label">${DM.utils.escapeHtml(h.name)}</div>
              <div class="setting-desc">${h.day} ${DM.utils.HIJRI_MONTHS_ID[h.month - 1]}</div>
            </div>
            ${h.isbat ? `<span class="badge badge-warning">Sidang Isbat</span>` : `<span class="badge">Islam</span>`}
          </div>
        `).join('')}
      `;
    }
  }

  function setupConverter(container) {
    let mode = 'g2h';
    const formEl = container.querySelector('#conv-form');
    const resEl = container.querySelector('#conv-result');

    const drawForm = () => {
      resEl.innerHTML = '';
      if (mode === 'g2h') {
        const t = DM.utils.todayKey();
        formEl.innerHTML = `
          <div style="display:flex;gap:8px;">
            <input type="date" id="conv-g-date" class="input" value="${t}" />
            <button type="button" class="btn btn-primary btn-sm" id="conv-go">Konversi</button>
          </div>
        `;
        formEl.querySelector('#conv-go').addEventListener('click', () => {
          const val = formEl.querySelector('#conv-g-date').value;
          if (!val) return;
          const [y, m, d] = val.split('-').map(Number);
          const dt = new Date(`${y}-${DM.utils.pad2(m)}-${DM.utils.pad2(d)}T12:00:00+07:00`);
          const h = DM.utils.getLocalHijri(dt);
          resEl.innerHTML = `<div class="card card-soft" style="padding:12px 14px;"><strong>${h.formatted}</strong><div class="muted" style="font-size:0.74rem;">${h.source} (dapat berbeda ±1 hari dari penetapan resmi)</div></div>`;
        });
      } else {
        const hNow = DM.utils.getLocalHijri();
        formEl.innerHTML = `
          <div style="display:grid;grid-template-columns:70px 1fr 84px;gap:6px;margin-bottom:8px;">
            <input type="number" id="conv-h-day" class="input" min="1" max="30" value="${hNow.day}" placeholder="Tgl" />
            <select id="conv-h-month" class="select">
              ${DM.utils.HIJRI_MONTHS_ID.map((n, i) => `<option value="${i + 1}" ${hNow.month === i + 1 ? 'selected' : ''}>${n}</option>`).join('')}
            </select>
            <input type="number" id="conv-h-year" class="input" min="1300" max="1600" value="${hNow.year}" placeholder="Thn" />
          </div>
          <button type="button" class="btn btn-primary btn-sm btn-block" id="conv-h-go">Konversi ke Masehi</button>
        `;
        formEl.querySelector('#conv-h-go').addEventListener('click', async () => {
          const d = Number(formEl.querySelector('#conv-h-day').value);
          const m = Number(formEl.querySelector('#conv-h-month').value);
          const y = Number(formEl.querySelector('#conv-h-year').value);
          if (!d || !m || !y) return;
          resEl.innerHTML = `<div class="muted">Mengonversi...</div>`;
          try {
            const g = await DM.api.convertHijriToGregorian(d, m, y);
            resEl.innerHTML = `<div class="card card-soft" style="padding:12px 14px;"><strong>${Number(g.day)} ${DM.utils.INDO_MONTHS[Number(g.month.number) - 1]} ${g.year}</strong><div class="muted" style="font-size:0.74rem;">AlAdhan API (Umm al-Qura)</div></div>`;
          } catch {
            resEl.innerHTML = `<div class="muted">Konversi Hijriyah ke Masehi membutuhkan koneksi internet.</div>`;
          }
        });
      }
    };

    container.querySelectorAll('[data-conv]').forEach((b) => {
      b.addEventListener('click', () => {
        container.querySelectorAll('[data-conv]').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        mode = b.dataset.conv;
        drawForm();
      });
    });

    drawForm();
  }

  return { render, title: 'Kalender Hijriyah', subtitle: 'Padanan Masehi & Hijriyah' };
})();
