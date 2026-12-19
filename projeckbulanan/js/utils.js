/* Core Utilities: Dates, WIB Conversion, Qibla Math, Audio Chime, Helpers */
window.DM = window.DM || {};

DM.utils = {
  KAABA: { lat: 21.422487, lon: 39.826206 },

  INDO_MONTHS: [
    'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
    'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
  ],
  INDO_DAYS: ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'],
  HIJRI_MONTHS_ID: [
    'Muharram', 'Safar', 'Rabiul Awal', 'Rabiul Akhir',
    'Jumadil Awal', 'Jumadil Akhir', 'Rajab', 'Syaban',
    'Ramadan', 'Syawal', 'Dzulqadah', 'Dzulhijjah'
  ],

  pad2(n) {
    return String(n).padStart(2, '0');
  },

  escapeHtml(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  todayKey(date = new Date()) {
    const parts = this.getWibParts(date);
    return `${parts.year}-${this.pad2(parts.month)}-${this.pad2(parts.day)}`;
  },

  /* Always extract date/time in Asia/Jakarta (WIB, UTC+7) */
  getWibParts(date = new Date()) {
    const dtf = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Jakarta',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      weekday: 'short',
      hour12: false
    });
    const parts = Object.fromEntries(dtf.formatToParts(date).map((p) => [p.type, p.value]));
    const hour = parts.hour === '24' ? 0 : Number(parts.hour);
    return {
      year: Number(parts.year),
      month: Number(parts.month),
      day: Number(parts.day),
      hour,
      minute: Number(parts.minute),
      second: Number(parts.second),
      weekdayShort: parts.weekday
    };
  },

  formatGregorianID(date = new Date()) {
    try {
      return new Intl.DateTimeFormat('id-ID', {
        timeZone: 'Asia/Jakarta',
        weekday: 'long',
        day: 'numeric',
        month: 'long',
        year: 'numeric'
      }).format(date);
    } catch {
      return `${date.getDate()} ${this.INDO_MONTHS[date.getMonth()]} ${date.getFullYear()}`;
    }
  },

  getGreetingWIB(date = new Date()) {
    const { hour } = this.getWibParts(date);
    if (hour >= 3 && hour < 11) return 'Selamat pagi';
    if (hour >= 11 && hour < 15) return 'Selamat siang';
    if (hour >= 15 && hour < 18) return 'Selamat sore';
    return 'Selamat malam';
  },

  /* Offline-safe Hijri conversion using Intl Umm al-Qura calendar */
  getLocalHijri(date = new Date()) {
    try {
      const fmt = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura', {
        timeZone: 'Asia/Jakarta',
        day: 'numeric',
        month: 'numeric',
        year: 'numeric'
      });
      const parts = Object.fromEntries(fmt.formatToParts(date).map((p) => [p.type, p.value]));
      const day = Number(parts.day);
      const month = Number(parts.month);
      const year = Number(parts.year);
      if (day && month >= 1 && month <= 12 && year) {
        return {
          day,
          month,
          monthName: this.HIJRI_MONTHS_ID[month - 1],
          year,
          formatted: `${day} ${this.HIJRI_MONTHS_ID[month - 1]} ${year} H`,
          source: 'Estimasi lokal (Umm al-Qura)'
        };
      }
    } catch {
      // Fallback tabular Islamic calendar algorithm
    }
    return this.tabularGregorianToHijri(date);
  },

  /* Kuwaity/tabular fallback if Intl islamic calendar unsupported */
  tabularGregorianToHijri(date) {
    const g = this.getWibParts(date);
    const jd = Math.floor((1461 * (g.year + 4800 + Math.floor((g.month - 14) / 12))) / 4)
      + Math.floor((367 * (g.month - 2 - 12 * Math.floor((g.month - 14) / 12))) / 12)
      - Math.floor((3 * Math.floor((g.year + 4900 + Math.floor((g.month - 14) / 12)) / 100)) / 4)
      + g.day - 32075;
    let l = jd - 1948440 + 10632;
    const n = Math.floor((l - 1) / 10631);
    l = l - 10631 * n + 354;
    const j = Math.floor((10985 - l) / 5316) * Math.floor((50 * l) / 17719)
      + Math.floor(l / 5670) * Math.floor((43 * l) / 15238);
    l = l - Math.floor((30 - j) / 15) * Math.floor((17719 * j) / 50)
      - Math.floor(j / 16) * Math.floor((15238 * j) / 43) + 29;
    const month = Math.floor((24 * l) / 709);
    const day = l - Math.floor((709 * month) / 24);
    const year = 30 * n + j - 30;
    return {
      day,
      month,
      monthName: this.HIJRI_MONTHS_ID[Math.max(0, Math.min(11, month - 1))],
      year,
      formatted: `${day} ${this.HIJRI_MONTHS_ID[Math.max(0, Math.min(11, month - 1))]} ${year} H`,
      source: 'Perhitungan hisab lokal'
    };
  },

  /* Detect Indonesian timezone region offset relative to WIB (UTC+7) by city/province name */
  detectCityOffsetFromWib(cityName = '') {
    const s = cityName.toUpperCase();
    const witKeywords = [
      'JAYAPURA', 'MERAUKE', 'TIMIKA', 'MIMIKA', 'BIAK', 'SORONG', 'MANOKWARI',
      'PAPUA', 'MALUKU', 'AMBON', 'TERNATE', 'TIDORE', 'TUAL', 'SERAM', 'BURU',
      'HALMAHERA', 'NABIRE', 'WAMENA', 'FAKFAK', 'KAIMANA', 'RAJA AMPAT'
    ];
    const witaKeywords = [
      'BALI', 'DENPASAR', 'BADUNG', 'GIANYAR', 'TABANAN', 'SINGARAJA', 'BULELENG',
      'MATARAM', 'LOMBOK', 'SUMBAWA', 'BIMA', 'DOMPU', 'KUPANG', 'FLORES', 'ENDE',
      'MAUMERE', 'SUMBA', 'NTT', 'NTB', 'MAKASSAR', 'GOWA', 'BONE', 'PARE',
      'PALOPO', 'MANADO', 'BITUNG', 'TOMOHON', 'MINAHASA', 'GORONTALO', 'PALU',
      'POSO', 'DONGGALA', 'KENDARI', 'BAUBAU', 'MAMUJU', 'BALIKPAPAN', 'SAMARINDA',
      'BONTANG', 'KUTAI', 'BANJARMASIN', 'BANJARBARU', 'TARAKAN', 'NUNUKAN',
      'BULUNGAN', 'KALIMANTAN TIMUR', 'KALIMANTAN SELATAN', 'KALIMANTAN UTARA',
      'SULAWESI'
    ];
    if (witKeywords.some((k) => s.includes(k))) return { hours: 2, label: 'WIT (UTC+9)' };
    if (witaKeywords.some((k) => s.includes(k))) return { hours: 1, label: 'WITA (UTC+8)' };
    return { hours: 0, label: 'WIB (UTC+7)' };
  },

  /* Convert HH:MM from local region time to WIB */
  shiftTimeStr(hhmm, deltaHours) {
    if (!hhmm || !/^\d{1,2}:\d{2}$/.test(hhmm)) return '--:--';
    const [h, m] = hhmm.split(':').map(Number);
    const total = ((h + deltaHours) % 24 + 24) % 24;
    return `${this.pad2(total)}:${this.pad2(m)}`;
  },

  /* Great-circle initial bearing from (lat, lon) to Ka'bah (True North, degrees 0..360) */
  calculateQiblaBearing(lat, lon) {
    const toRad = (deg) => (deg * Math.PI) / 180;
    const toDeg = (rad) => (rad * 180) / Math.PI;
    const phi1 = toRad(lat);
    const phi2 = toRad(this.KAABA.lat);
    const dLon = toRad(this.KAABA.lon - lon);
    const y = Math.sin(dLon) * Math.cos(phi2);
    const x = Math.cos(phi1) * Math.sin(phi2) - Math.sin(phi1) * Math.cos(phi2) * Math.cos(dLon);
    return (toDeg(Math.atan2(y, x)) + 360) % 360;
  },

  /* Haversine distance in km to Ka'bah */
  calculateDistanceKm(lat1, lon1, lat2 = this.KAABA.lat, lon2 = this.KAABA.lon) {
    const R = 6371;
    const toRad = (deg) => (deg * Math.PI) / 180;
    const dLat = toRad(lat2 - lat1);
    const dLon = toRad(lon2 - lon1);
    const a = Math.sin(dLat / 2) ** 2
      + Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) ** 2;
    return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  /* Lightweight tilted geomagnetic dipole declination approximation (degrees East positive).
     Useful to show the difference between True North and Magnetic North transparently. */
  estimateMagneticDeclination(lat, lon) {
    const toRad = (d) => (d * Math.PI) / 180;
    const toDeg = (r) => (r * 180) / Math.PI;
    // Approximate North Geomagnetic Pole (2025/2026 epoch ~ 80.7°N, -72.7°W)
    const pLat = toRad(80.7);
    const pLon = toRad(-72.7);
    const uLat = toRad(lat);
    const dLon = pLon - toRad(lon);
    const y = Math.sin(dLon) * Math.cos(pLat);
    const x = Math.cos(uLat) * Math.sin(pLat) - Math.sin(uLat) * Math.cos(pLat) * Math.cos(dLon);
    let dec = toDeg(Math.atan2(y, x));
    if (dec > 180) dec -= 360;
    if (dec < -180) dec += 360;
    return dec;
  },

  formatAngleDiff(a, b) {
    let diff = ((a - b + 540) % 360) - 180;
    return diff;
  },

  debounce(fn, delay = 220) {
    let timer;
    return (...args) => {
      clearTimeout(timer);
      timer = setTimeout(() => fn(...args), delay);
    };
  },

  /* Soft tactile vibration */
  vibrate(pattern = 14) {
    try {
      if (DM.store?.get()?.settings?.vibration && navigator.vibrate) {
        navigator.vibrate(pattern);
      }
    } catch {
      // ignore unsupported
    }
  },

  /* Gentle Web Audio tone (no external mp3 required) */
  playChime(type = 'tick') {
    try {
      const s = DM.store?.get()?.settings;
      if (s && !s.sound) return;
      const AudioCtx = window.AudioContext || window.webkitAudioContext;
      if (!AudioCtx) return;
      const ctx = this._audioCtx || (this._audioCtx = new AudioCtx());
      if (ctx.state === 'suspended') ctx.resume();
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      if (type === 'tick') {
        osc.type = 'sine';
        osc.frequency.setValueAtTime(520, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.05);
        gain.gain.setValueAtTime(0.06, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.06);
        osc.connect(gain).connect(ctx.destination);
        osc.start(now);
        osc.stop(now + 0.07);
      } else if (type === 'complete') {
        [523.25, 659.25, 783.99].forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'sine';
          o.frequency.setValueAtTime(freq, now + i * 0.11);
          g.gain.setValueAtTime(0.07, now + i * 0.11);
          g.gain.exponentialRampToValueAtTime(0.001, now + i * 0.11 + 0.45);
          o.connect(g).connect(ctx.destination);
          o.start(now + i * 0.11);
          o.stop(now + i * 0.11 + 0.48);
        });
      } else if (type === 'adzan') {
        // Gentle serene reminder chord
        [392.0, 493.88, 587.33].forEach((freq, i) => {
          const o = ctx.createOscillator();
          const g = ctx.createGain();
          o.type = 'triangle';
          o.frequency.setValueAtTime(freq, now + i * 0.25);
          g.gain.setValueAtTime(0.08, now + i * 0.25);
          g.gain.exponentialRampToValueAtTime(0.0008, now + i * 0.25 + 1.1);
          o.connect(g).connect(ctx.destination);
          o.start(now + i * 0.25);
          o.stop(now + i * 0.25 + 1.15);
        });
      }
    } catch {
      // ignore audio restrictions
    }
  }
};
