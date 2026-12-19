/* Persistent Local Storage Manager — DIGITAL MUSLIM V2.0 */
window.DM = window.DM || {};

DM.store = (function () {
  const STORAGE_KEY = 'digital_muslim_v2_state';

  function defaultState() {
    return {
      appName: 'Digital Muslim',
      version: '2.0',
      language: 'id',
      timezone: 'Asia/Jakarta',
      theme: 'sage-green',
      colorMode: 'light', // 'light' | 'dark'
      features: {
        tasbih: true,
        dzikirPagi: true,
        dzikirPetang: true,
        quran30Juz: true,
        arahKiblat: true,
        jadwalSholat: true,
        asmaulHusna: true,
        kalenderHijriyah: true,
        ayatulKhirziTemboro: true
      },
      settings: {
        animations: true,
        notifications: false,
        reminderMinutes: 10, // 5, 10, or 15
        sound: true,
        vibration: true,
        autoSave: true,
        arabicScale: 1.0,
        showLatin: true,
        showTranslation: true,
        qari: '05', // 05 = Misyari Rasyid Al-Afasi (equran.id v2)
        manualDeclination: null // optional override degrees
      },
      location: {
        cityId: '1301',
        cityName: 'KOTA JAKARTA',
        lat: null,
        lon: null,
        source: 'default', // 'default' | 'manual' | 'gps'
        updatedAt: null
      },
      tasbih: {
        count: 0,
        target: 33,
        text: 'Subhanallah',
        todayDate: DM.utils.todayKey(),
        todayTotal: 0,
        allTimeTotal: 0,
        rounds: 0,
        history: []
      },
      dzikir: {
        date: DM.utils.todayKey(),
        pagi: {},
        petang: {}
      },
      quran: {
        bookmarks: [], // [{ surah, surahName, ayat, teksArab, teksIndonesia, savedAt }]
        lastRead: null // { surah, surahName, ayat, updatedAt }
      },
      asmaulHusna: {
        bookmarks: [] // [number 1..99]
      },
      ayatulKhirzi: {
        bookmarks: [], // [sectionId] for digital text sections
        pageBookmarks: [], // [pageNumber 1..42] for scanned 42-page edition
        completed: [], // [sectionId]
        lastSectionIndex: 0,
        lastPage: 1,
        nightFilter: false,
        updatedAt: null
      },
      streak: {
        days: 0,
        lastActiveDate: null
      },
      notifiedKeys: {} // prevent duplicate prayer notifications per day
    };
  }

  let state = load();

  function deepMerge(target, source) {
    const out = Array.isArray(target) ? [...target] : { ...target };
    if (!source || typeof source !== 'object') return out;
    Object.keys(source).forEach((key) => {
      if (
        source[key]
        && typeof source[key] === 'object'
        && !Array.isArray(source[key])
        && target[key]
        && typeof target[key] === 'object'
        && !Array.isArray(target[key])
      ) {
        out[key] = deepMerge(target[key], source[key]);
      } else {
        out[key] = source[key];
      }
    });
    return out;
  }

  function load() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return defaultState();
      const parsed = JSON.parse(raw);
      return deepMerge(defaultState(), parsed);
    } catch {
      return defaultState();
    }
  }

  function save() {
    try {
      if (!state.settings.autoSave) return;
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage quota or restricted mode
    }
  }

  function forceSave() {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // ignore
    }
  }

  function rollDailyStateIfNeeded() {
    const today = DM.utils.todayKey();
    let changed = false;
    if (state.tasbih.todayDate !== today) {
      state.tasbih.todayDate = today;
      state.tasbih.todayTotal = 0;
      changed = true;
    }
    if (state.dzikir.date !== today) {
      state.dzikir.date = today;
      state.dzikir.pagi = {};
      state.dzikir.petang = {};
      changed = true;
    }
    if (changed) save();
  }

  function markWorshipActivity() {
    const today = DM.utils.todayKey();
    if (state.streak.lastActiveDate === today) return;
    const yesterdayDate = new Date(Date.now() - 86400000);
    const yesterday = DM.utils.todayKey(yesterdayDate);
    if (state.streak.lastActiveDate === yesterday) {
      state.streak.days += 1;
    } else {
      state.streak.days = 1;
    }
    state.streak.lastActiveDate = today;
    save();
  }

  rollDailyStateIfNeeded();

  return {
    get() {
      rollDailyStateIfNeeded();
      return state;
    },
    update(mutator) {
      rollDailyStateIfNeeded();
      mutator(state);
      save();
      return state;
    },
    save: forceSave,
    markWorshipActivity,
    reset() {
      state = defaultState();
      forceSave();
      return state;
    },
    importJson(obj) {
      state = deepMerge(defaultState(), obj);
      forceSave();
      return state;
    },
    getConfigSpec() {
      return {
        appName: state.appName,
        version: state.version,
        language: state.language,
        timezone: state.timezone,
        theme: state.theme,
        features: state.features,
        settings: {
          animations: state.settings.animations,
          notifications: state.settings.notifications,
          autoSave: state.settings.autoSave
        }
      };
    }
  };
})();
