/* External Public Islamic APIs with Transparent Caching & Honest Error Handling */
window.DM = window.DM || {};

DM.api = (function () {
  const CACHE_PREFIX = 'dm_cache_';
  const QARI_LIST = {
    '01': 'Abdullah Al-Juhany',
    '02': 'Abdul Muhsin Al-Qasim',
    '03': 'Abdurrahman As-Sudais',
    '04': 'Ibrahim Al-Dossari',
    '05': 'Misyari Rasyid Al-Afasi',
    '06': 'Yasser Al-Dosari'
  };

  function readCache(key, maxAgeMs) {
    try {
      const raw = localStorage.getItem(CACHE_PREFIX + key);
      if (!raw) return null;
      const entry = JSON.parse(raw);
      if (maxAgeMs && Date.now() - entry.ts > maxAgeMs) return null;
      return entry.data;
    } catch {
      return null;
    }
  }

  function writeCache(key, data) {
    try {
      localStorage.setItem(CACHE_PREFIX + key, JSON.stringify({ ts: Date.now(), data }));
    } catch {
      // Silently ignore quota errors on very large surah caches
    }
  }

  async function fetchJson(url, timeoutMs = 12000) {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), timeoutMs);
    try {
      const res = await fetch(url, { signal: controller.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return await res.json();
    } finally {
      clearTimeout(timer);
    }
  }

  /* ---- Al-Qur'an (EQuran.id v2 — Kemenag RI Translation + Latin + Audio) ---- */
  async function getSurahList() {
    const cached = readCache('quran_surah_list', 1000 * 60 * 60 * 24 * 30);
    if (cached) return cached;
    const json = await fetchJson('https://equran.id/api/v2/surat');
    if (json?.code !== 200 || !Array.isArray(json.data)) {
      throw new Error('Gagal memuat daftar surah Al-Qur\'an.');
    }
    writeCache('quran_surah_list', json.data);
    return json.data;
  }

  async function getSurahDetail(surahNumber) {
    const key = `quran_surah_${surahNumber}`;
    const cached = readCache(key, 1000 * 60 * 60 * 24 * 30);
    if (cached) return cached;
    const json = await fetchJson(`https://equran.id/api/v2/surat/${surahNumber}`);
    if (json?.code !== 200 || !json.data) {
      throw new Error(`Gagal memuat Surah ke-${surahNumber}.`);
    }
    writeCache(key, json.data);
    return json.data;
  }

  /* ---- Jadwal Sholat (MyQuran v2 — mirroring Kemenag Bimas Islam) ---- */
  async function getCities() {
    const cached = readCache('prayer_cities', 1000 * 60 * 60 * 24 * 30);
    if (cached) return cached;
    const json = await fetchJson('https://api.myquran.com/v2/sholat/kota/semua');
    if (!json?.status || !Array.isArray(json.data)) {
      throw new Error('Gagal memuat daftar kota.');
    }
    writeCache('prayer_cities', json.data);
    return json.data;
  }

  async function searchCities(keyword) {
    const q = keyword.trim().toLowerCase();
    if (!q) return [];
    try {
      const all = await getCities();
      return all.filter((c) => c.lokasi.toLowerCase().includes(q)).slice(0, 30);
    } catch {
      const json = await fetchJson(`https://api.myquran.com/v2/sholat/kota/cari/${encodeURIComponent(q)}`);
      if (!json?.status || !Array.isArray(json.data)) return [];
      return json.data;
    }
  }

  async function getDailyPrayer(cityId, dateStr) {
    // dateStr: YYYY-MM-DD
    const key = `prayer_day_${cityId}_${dateStr}`;
    const cached = readCache(key, 1000 * 60 * 60 * 12);
    if (cached) return cached;
    const json = await fetchJson(`https://api.myquran.com/v2/sholat/jadwal/${cityId}/${dateStr}`);
    if (!json?.status || !json?.data?.jadwal) {
      throw new Error('Jadwal sholat tidak tersedia untuk lokasi/tanggal ini.');
    }
    writeCache(key, json.data);
    return json.data;
  }

  async function getMonthlyPrayer(cityId, year, month) {
    const mm = DM.utils.pad2(month);
    const key = `prayer_month_${cityId}_${year}_${mm}`;
    const cached = readCache(key, 1000 * 60 * 60 * 24 * 5);
    if (cached) return cached;
    const json = await fetchJson(`https://api.myquran.com/v2/sholat/jadwal/${cityId}/${year}/${mm}`);
    if (!json?.status || !Array.isArray(json?.data?.jadwal)) {
      throw new Error('Jadwal bulanan tidak tersedia.');
    }
    writeCache(key, json.data);
    return json.data;
  }

  /* Reverse geocoding (BigDataCloud client-side free endpoint) for city name from GPS */
  async function reverseGeocode(lat, lon) {
    try {
      const url = `https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=id`;
      const json = await fetchJson(url, 8000);
      const city = json.city || json.locality || json.principalSubdivision || '';
      const region = json.principalSubdivision || '';
      return { city, region, raw: json };
    } catch {
      return null;
    }
  }

  /* ---- Kalender Hijriyah (AlAdhan gToHCalendar with Umm al-Qura method) ---- */
  async function getHijriMonthCalendar(month, year) {
    const key = `hijri_cal_${year}_${DM.utils.pad2(month)}`;
    const cached = readCache(key, 1000 * 60 * 60 * 24 * 30);
    if (cached) return cached;
    const json = await fetchJson(`https://api.aladhan.com/v1/gToHCalendar/${month}/${year}?calendarMethod=UAQ`);
    if (json?.code !== 200 || !Array.isArray(json.data)) {
      throw new Error('Gagal memuat kalender Hijriyah.');
    }
    writeCache(key, json.data);
    return json.data;
  }

  async function convertGregorianToHijri(day, month, year) {
    const dateStr = `${DM.utils.pad2(day)}-${DM.utils.pad2(month)}-${year}`;
    const json = await fetchJson(`https://api.aladhan.com/v1/gToH/${dateStr}?calendarMethod=UAQ`);
    if (json?.code !== 200 || !json?.data?.hijri) throw new Error('Konversi gagal.');
    return json.data.hijri;
  }

  async function convertHijriToGregorian(day, month, year) {
    const dateStr = `${DM.utils.pad2(day)}-${DM.utils.pad2(month)}-${year}`;
    const json = await fetchJson(`https://api.aladhan.com/v1/hToG/${dateStr}?calendarMethod=UAQ`);
    if (json?.code !== 200 || !json?.data?.gregorian) throw new Error('Konversi gagal.');
    return json.data.gregorian;
  }

  return {
    QARI_LIST,
    getSurahList,
    getSurahDetail,
    getCities,
    searchCities,
    getDailyPrayer,
    getMonthlyPrayer,
    reverseGeocode,
    getHijriMonthCalendar,
    convertGregorianToHijri,
    convertHijriToGregorian
  };
})();
