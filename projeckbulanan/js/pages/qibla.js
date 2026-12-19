/* Fitur 1: Arah Kiblat Digital (Real GPS + True/Magnetic North + DeviceOrientation) */
window.DM = window.DM || {};
DM.pages = DM.pages || {};

DM.pages.qibla = (function () {
  let coords = null; // { lat, lon, label, accuracy }
  let qiblaTrue = null; // bearing from True North
  let declination = 0; // degrees East positive
  let distanceKm = null;
  let heading = null; // smoothed true heading from sensor
  let rawHeading = null;
  let sensorActive = false;
  let sensorSupported = false;
  let orientationHandler = null;
  let rafId = null;
  let locStatus = 'idle'; // 'idle' | 'loading' | 'ready' | 'error'
  let locError = '';

  function buildDialTicks() {
    let ticks = '';
    for (let deg = 0; deg < 360; deg += 15) {
      const major = deg % 90 === 0;
      const mid = deg % 45 === 0 && !major;
      const len = major ? 12 : (mid ? 8 : 5);
      const sw = major ? 2 : 1.2;
      const col = deg === 0 ? '#829488' : 'currentColor';
      const op = major ? 0.85 : 0.28;
      ticks += `<line x1="124" y1="8" x2="124" y2="${8 + len}" stroke="${col}" stroke-width="${sw}" stroke-opacity="${op}" transform="rotate(${deg} 124 124)" />`;
    }
    return ticks;
  }

  function render(container) {
    cleanup();
    const state = DM.store.get();

    // Reuse saved GPS coordinates if previously granted
    if (!coords && state.location.lat != null && state.location.lon != null) {
      setCoords(state.location.lat, state.location.lon, state.location.cityName, null);
      locStatus = 'ready';
    }

    container.innerHTML = `
      <div class="page-view">
        <div class="page-hero">
          <h2>Arah Kiblat</h2>
          <p>Menunjuk arah Ka'bah berdasarkan koordinat GPS asli dan utara sejati.</p>
        </div>

        <div class="card card-compact" style="display:flex;align-items:center;justify-content:space-between;gap:10px;">
          <div style="display:flex;align-items:center;gap:10px;min-width:0;">
            <span class="resume-icon" style="width:36px;height:36px;">${DM.icons.pin}</span>
            <div style="min-width:0;">
              <div style="font-size:0.86rem;font-weight:700;white-space:nowrap;overflow:hidden;text-overflow:ellipsis;" id="qibla-loc-name">
                ${coords ? DM.utils.escapeHtml(coords.label) : 'Lokasi belum dideteksi'}
              </div>
              <div class="muted" style="font-size:0.72rem;" id="qibla-loc-coords">
                ${coords ? `${coords.lat.toFixed(4)}°, ${coords.lon.toFixed(4)}°` : 'Izinkan GPS untuk menghitung arah kiblat akurat'}
              </div>
            </div>
          </div>
          <button type="button" class="btn btn-soft btn-sm" id="qibla-refresh-btn">
            ${DM.icons.refresh}<span>${coords ? 'Perbarui' : 'Deteksi'}</span>
          </button>
        </div>

        ${locStatus === 'error' ? `
          <div class="card card-gold" style="font-size:0.82rem;">
            <strong>Tidak dapat mendeteksi lokasi:</strong> ${DM.utils.escapeHtml(locError)}
          </div>
        ` : ''}

        <div class="card compass-wrap">
          <div id="qibla-align-badge" class="badge ${sensorActive ? '' : 'badge-gold'}">
            ${coords ? (sensorActive ? 'Menyelaraskan sensor kompas...' : 'Mode Sudut Statis (tanpa sensor aktif)') : 'Menunggu lokasi pengguna'}
          </div>

          <div class="compass-dial-outer" id="qibla-dial-outer">
            <div class="compass-top-marker"></div>

            <!-- Rotating compass rose (True North = 0 deg) -->
            <div class="compass-ring-rotator" id="qibla-ring">
              <svg viewBox="0 0 248 248" width="248" height="248" style="color:var(--text);">
                ${buildDialTicks()}
                <text x="124" y="34" text-anchor="middle" font-size="13" font-weight="700" fill="#829488">U</text>
                <text x="216" y="129" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" opacity="0.6">T</text>
                <text x="124" y="224" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" opacity="0.6">S</text>
                <text x="32" y="129" text-anchor="middle" font-size="12" font-weight="600" fill="currentColor" opacity="0.6">B</text>
              </svg>

              <!-- Qibla Bearing Arm inside North-oriented ring -->
              <div class="compass-qibla-arm" id="qibla-arm" style="transform:rotate(${qiblaTrue ?? 0}deg);${qiblaTrue == null ? 'opacity:0.25;' : ''}">
                <div style="position:absolute;top:24px;bottom:50%;left:50%;width:2.5px;margin-left:-1.25px;background:var(--accent);border-radius:2px;"></div>
                <div class="compass-kaaba-marker" title="Arah Ka'bah">${DM.icons.kaaba}</div>
              </div>
            </div>

            <div class="compass-center-hub">
              <div class="compass-degree" id="qibla-deg-display">${qiblaTrue != null ? `${qiblaTrue.toFixed(1)}°` : '--°'}</div>
              <div class="compass-degree-label">dari Utara Sejati</div>
            </div>
          </div>

          <div style="display:flex;gap:8px;width:100%;">
            <button type="button" class="btn btn-primary btn-sm" style="flex:1;" id="qibla-sensor-btn">
              ${DM.icons.compass}<span>${sensorActive ? 'Sensor Aktif' : 'Aktifkan Kompas'}</span>
            </button>
            <button type="button" class="btn btn-outline btn-sm" style="flex:1;" id="qibla-calib-btn">
              ${DM.icons.info}<span>Kalibrasi</span>
            </button>
          </div>
        </div>

        <div class="stat-grid">
          <div class="stat-card">
            <div class="stat-label">Sudut Kiblat (Utara Sejati)</div>
            <div class="stat-value" id="qibla-stat-true">${qiblaTrue != null ? `${qiblaTrue.toFixed(2)}°` : '--'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Jarak ke Ka'bah</div>
            <div class="stat-value" id="qibla-stat-dist">${distanceKm != null ? `${Math.round(distanceKm).toLocaleString('id-ID')} km` : '--'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Deklinasi Magnetik (Est.)</div>
            <div class="stat-value" id="qibla-stat-dec">${coords ? `${declination >= 0 ? '+' : ''}${declination.toFixed(1)}°` : '--'}</div>
          </div>
          <div class="stat-card">
            <div class="stat-label">Sudut Kompas Magnetik</div>
            <div class="stat-value" id="qibla-stat-mag">${qiblaTrue != null ? `${((qiblaTrue - declination + 360) % 360).toFixed(1)}°` : '--'}</div>
          </div>
        </div>

        <div class="card card-soft" style="font-size:0.8rem;line-height:1.55;">
          <div style="font-weight:700;color:var(--sage-deep);margin-bottom:4px;">Utara Sejati vs Utara Magnetik</div>
          <p class="muted" style="margin:0 0 8px;">
            Perhitungan arah kiblat menggunakan rumus lingkaran besar (<em>great-circle</em>) terhadap <strong>Utara Sejati</strong>. Jika menggunakan kompas magnetik biasa, selisih deklinasi magnetik di wilayah Indonesia umumnya berkisar 0° hingga ±2° sehingga sudut magnetik ikut ditampilkan di atas.
          </p>
          <p class="muted" style="margin:0;">
            Jika perangkat tidak memiliki sensor kompas (seperti PC/laptop), gunakan sudut derajat di atas atau rujukan peta resmi Kementerian Agama:
            <a href="https://bimasislam.kemenag.go.id/arah-kiblat" target="_blank" rel="noopener noreferrer" style="font-weight:600;text-decoration:underline;">bimasislam.kemenag.go.id/arah-kiblat</a>.
          </p>
        </div>

        ${coords ? `
          <a class="btn btn-outline btn-block btn-sm" href="https://www.google.com/maps/dir/?api=1&origin=${coords.lat},${coords.lon}&destination=21.422487,39.826206" target="_blank" rel="noopener noreferrer">
            ${DM.icons.pin}<span>Buka Rute Garis Arah ke Ka'bah di Peta</span>
          </a>
        ` : ''}
      </div>
    `;

    container.querySelector('#qibla-refresh-btn').addEventListener('click', () => requestGpsLocation(container));
    container.querySelector('#qibla-sensor-btn').addEventListener('click', () => enableCompassSensor(container));
    container.querySelector('#qibla-calib-btn').addEventListener('click', showCalibrationModal);

    if (coords) {
      updateVisualLoop(container);
    }
  }

  function setCoords(lat, lon, label, accuracy) {
    coords = { lat, lon, label: label || 'Lokasi GPS Anda', accuracy };
    qiblaTrue = DM.utils.calculateQiblaBearing(lat, lon);
    declination = DM.utils.estimateMagneticDeclination(lat, lon);
    distanceKm = DM.utils.calculateDistanceKm(lat, lon);
  }

  function requestGpsLocation(container) {
    if (!navigator.geolocation) {
      locStatus = 'error';
      locError = 'Browser ini tidak mendukung fitur lokasi GPS.';
      render(container);
      return;
    }
    locStatus = 'loading';
    locError = '';
    const btn = container.querySelector('#qibla-refresh-btn');
    if (btn) btn.disabled = true;
    const locEl = container.querySelector('#qibla-loc-name');
    if (locEl) locEl.textContent = 'Mendeteksi koordinat GPS...';

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const lat = pos.coords.latitude;
        const lon = pos.coords.longitude;
        let label = 'Lokasi GPS Anda';
        const geo = await DM.api.reverseGeocode(lat, lon);
        if (geo?.city) label = geo.city;
        setCoords(lat, lon, label, pos.coords.accuracy);
        locStatus = 'ready';
        DM.store.update((s) => {
          s.location.lat = lat;
          s.location.lon = lon;
          if (geo?.city) s.location.cityName = geo.city.toUpperCase();
          s.location.updatedAt = Date.now();
        });
        DM.app.toast('Lokasi kiblat diperbarui.');
        render(container);
      },
      (err) => {
        locStatus = 'error';
        locError = err.code === 1
          ? 'Izin lokasi ditolak. Aktifkan izin lokasi pada pengaturan browser.'
          : 'Sinyal GPS belum tersedia. Coba di tempat terbuka lalu tekan Perbarui.';
        render(container);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  }

  async function enableCompassSensor(container) {
    if (!coords) {
      DM.app.toast('Deteksi lokasi GPS terlebih dahulu agar arah kiblat akurat.');
      return;
    }
    if (!('DeviceOrientationEvent' in window)) {
      DM.app.toast('Perangkat ini tidak memiliki sensor kompas. Gunakan sudut kiblat atau peta.');
      return;
    }

    // iOS 13+ requires explicit user gesture permission request
    if (typeof DeviceOrientationEvent.requestPermission === 'function') {
      try {
        const res = await DeviceOrientationEvent.requestPermission();
        if (res !== 'granted') {
          DM.app.toast('Izin sensor kompas ditolak.');
          return;
        }
      } catch {
        DM.app.toast('Gagal meminta izin sensor kompas.');
        return;
      }
    }

    let gotEvent = false;
    orientationHandler = (event) => {
      let h = null;
      if (typeof event.webkitCompassHeading === 'number' && !isNaN(event.webkitCompassHeading)) {
        // iOS Safari reports magnetic heading clockwise from North
        h = (event.webkitCompassHeading + declination + 360) % 360;
      } else if (typeof event.alpha === 'number' && event.alpha !== null) {
        // Standard DeviceOrientation alpha (counter-clockwise from North when absolute)
        const base = (360 - event.alpha) % 360;
        h = event.absolute ? base : (base + declination + 360) % 360;
      }
      if (h !== null) {
        gotEvent = true;
        sensorSupported = true;
        sensorActive = true;
        rawHeading = h;
      }
    };

    const eventName = 'ondeviceorientationabsolute' in window ? 'deviceorientationabsolute' : 'deviceorientation';
    window.addEventListener(eventName, orientationHandler, true);
    sensorActive = true;
    const btn = container.querySelector('#qibla-sensor-btn');
    if (btn) btn.innerHTML = `${DM.icons.compass}<span>Menunggu Sensor...</span>`;

    // Honest timeout check if no real hardware sensor responds (e.g. desktop PC)
    setTimeout(() => {
      if (!gotEvent && document.body.contains(container)) {
        sensorActive = false;
        sensorSupported = false;
        const badge = container.querySelector('#qibla-align-badge');
        if (badge) badge.textContent = 'Sensor kompas tidak terdeteksi pada perangkat ini';
        if (btn) btn.innerHTML = `${DM.icons.compass}<span>Aktifkan Kompas</span>`;
        DM.app.toast('Sensor kompas tidak tersedia. Gunakan sudut derajat kiblat atau tautan peta.');
      }
    }, 1800);

    updateVisualLoop(container);
  }

  function updateVisualLoop(container) {
    if (rafId) cancelAnimationFrame(rafId);
    const ringEl = container.querySelector('#qibla-ring');
    const dialOuter = container.querySelector('#qibla-dial-outer');
    const badgeEl = container.querySelector('#qibla-align-badge');

    const step = () => {
      if (!document.body.contains(container)) return;
      if (sensorActive && sensorSupported && rawHeading !== null && qiblaTrue !== null) {
        // Low-pass angular smoothing (prevents jitter and 0/360 jump)
        if (heading === null) {
          heading = rawHeading;
        } else {
          const delta = DM.utils.formatAngleDiff(rawHeading, heading);
          heading = (heading + delta * 0.14 + 360) % 360;
        }
        if (ringEl) {
          ringEl.style.transform = `rotate(${-heading}deg)`;
        }
        const diff = Math.abs(DM.utils.formatAngleDiff(qiblaTrue, heading));
        const aligned = diff <= 5;
        if (dialOuter) dialOuter.classList.toggle('aligned', aligned);
        if (badgeEl) {
          badgeEl.className = 'badge';
          badgeEl.textContent = aligned
            ? 'Tepat Menghadap Arah Kiblat'
            : `Putar ${DM.utils.formatAngleDiff(qiblaTrue, heading) > 0 ? 'ke kanan' : 'ke kiri'} ${Math.round(diff)}°`;
        }
      }
      rafId = requestAnimationFrame(step);
    };
    rafId = requestAnimationFrame(step);
  }

  function showCalibrationModal() {
    DM.app.openModal('Panduan Kalibrasi Kompas', `
      <div style="display:flex;flex-direction:column;gap:12px;font-size:0.86rem;">
        <p class="muted" style="margin:0;">Lakukan langkah berikut agar pembacaan sensor magnetik ponsel lebih akurat:</p>
        <div class="card card-soft" style="padding:12px 14px;">
          <strong>1. Gerakkan Membentuk Angka 8</strong><br />
          <span class="muted">Pegang ponsel datar lalu ayunkan perlahan membentuk pola angka 8 sebanyak 3–5 kali.</span>
        </div>
        <div class="card card-soft" style="padding:12px 14px;">
          <strong>2. Jauhkan dari Gangguan Magnet</strong><br />
          <span class="muted">Hindari casing magnetik, laptop, speaker, atau benda logam besar saat menentukan arah kiblat.</span>
        </div>
        <div class="card card-soft" style="padding:12px 14px;">
          <strong>3. Posisikan Datar & Sejajar</strong><br />
          <span class="muted">Letakkan perangkat mendatar (sejajar tanah) dan arahkan bagian atas ponsel hingga ikon Ka'bah berada di penanda atas.</span>
        </div>
        <button type="button" class="btn btn-primary btn-block" onclick="DM.app.closeModal()">Mengerti</button>
      </div>
    `);
  }

  function cleanup() {
    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = null;
    }
    if (orientationHandler) {
      window.removeEventListener('deviceorientationabsolute', orientationHandler, true);
      window.removeEventListener('deviceorientation', orientationHandler, true);
      orientationHandler = null;
    }
    sensorActive = false;
  }

  return { render, cleanup, title: 'Arah Kiblat', subtitle: 'Kompas digital GPS' };
})();
