/* Dzikir Pagi & Dzikir Petang — Ringkasan Bacaan Sunnah
   Ayat Al-Qur'an (Al-Fatihah, Ayat Kursi, Al-Ikhlas, Al-Falaq, An-Nas)
   dimuat langsung dari API resmi EQuran.id / Kemenag RI melalui quranRef. */
window.DM = window.DM || {};
DM.data = DM.data || {};

DM.data.DZIKIR = {
  pagi: [
    {
      id: 'p-1',
      title: 'Ayat Kursi',
      count: 1,
      source: 'QS. Al-Baqarah: 255',
      quranRef: { surah: 2, from: 255, to: 255 }
    },
    {
      id: 'p-2',
      title: 'Surah Al-Ikhlas',
      count: 3,
      source: 'QS. Al-Ikhlas: 1–4',
      quranRef: { surah: 112, from: 1, to: 4 }
    },
    {
      id: 'p-3',
      title: 'Surah Al-Falaq',
      count: 3,
      source: 'QS. Al-Falaq: 1–5',
      quranRef: { surah: 113, from: 1, to: 5 }
    },
    {
      id: 'p-4',
      title: 'Surah An-Nas',
      count: 3,
      source: 'QS. An-Nas: 1–6',
      quranRef: { surah: 114, from: 1, to: 6 }
    },
    {
      id: 'p-5',
      title: 'Doa Pagi Hari',
      count: 1,
      source: 'HR. Muslim',
      arabic: 'أَصْبَحْنَا وَأَصْبَحَ الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
      latin: 'Ashbahna wa ashbahal-mulku lillah, walhamdulillah, la ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli syai\'in qadir.',
      translation: 'Kami memasuki waktu pagi dan kerajaan semesta milik Allah. Segala puji bagi Allah. Tidak ada tuhan selain Allah Yang Maha Esa tanpa sekutu. Milik-Nya segala kekuasaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.'
    },
    {
      id: 'p-6',
      title: 'Sayyidul Istighfar',
      count: 1,
      source: 'HR. Bukhari',
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      latin: 'Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana \'abduka, wa ana \'ala \'ahdika wa wa\'dika mastatha\'tu, a\'udzu bika min syarri ma shana\'tu, abu\'u laka bini\'matika \'alayya wa abu\'u bidzanbi faghfirli fa innahu la yaghfirudz-dzunuba illa anta.',
      translation: 'Ya Allah, Engkau Rabb-ku, tiada tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku berusaha menepati janji-Mu semampuku. Aku berlindung dari keburukan perbuatanku, mengakui nikmat-Mu dan dosaku, maka ampunilah aku.'
    },
    {
      id: 'p-7',
      title: 'Ridha kepada Allah',
      count: 3,
      source: 'HR. Abu Dawud & Tirmidzi',
      arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      latin: 'Radhitu billahi rabba, wa bil-islami dina, wa bi Muhammadin shallallahu \'alaihi wa sallama nabiyya.',
      translation: 'Aku rela Allah sebagai Rabb-ku, Islam sebagai agamaku, dan Muhammad SAW sebagai nabiku.'
    },
    {
      id: 'p-8',
      title: 'Doa Perlindungan',
      count: 3,
      source: 'HR. Abu Dawud & Tirmidzi',
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      latin: 'Bismillahil-ladzi la yadhurru ma\'asmihi syai\'un fil-ardhi wa la fis-sama\'i wa huwas-sami\'ul-\'alim.',
      translation: 'Dengan nama Allah, yang bersama nama-Nya tiada sesuatu pun di bumi dan di langit yang dapat membahayakan, dan Dialah Yang Maha Mendengar lagi Maha Mengetahui.'
    },
    {
      id: 'p-9',
      title: 'Hasbunallah',
      count: 7,
      source: 'HR. Abu Dawud',
      arabic: 'حَسْبِيَ اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ عَلَيْهِ تَوَكَّلْتُ وَهُوَ رَبُّ الْعَرْشِ الْعَظِيمِ',
      latin: 'Hasbiyallahu la ilaha illa huwa \'alaihi tawakkaltu wa huwa rabbul-\'arsyil-\'azhim.',
      translation: 'Cukuplah Allah bagiku, tiada tuhan selain Dia. Kepada-Nya aku bertawakal, dan Dialah Pemilik \'Arsy yang agung.'
    },
    {
      id: 'p-10',
      title: 'Tasbih & Tahmid',
      count: 100,
      source: 'HR. Muslim',
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      latin: 'Subhanallahi wa bihamdihi.',
      translation: 'Maha Suci Allah dan segala puji bagi-Nya.'
    },
    {
      id: 'p-11',
      title: 'Istighfar',
      count: 100,
      source: 'HR. Muslim',
      arabic: 'أَسْتَغْفِرُ اللَّهَ وَأَتُوبُ إِلَيْهِ',
      latin: 'Astaghfirullaha wa atubu ilaihi.',
      translation: 'Aku memohon ampun kepada Allah dan bertobat kepada-Nya.'
    }
  ],
  petang: [
    {
      id: 'e-1',
      title: 'Ayat Kursi',
      count: 1,
      source: 'QS. Al-Baqarah: 255',
      quranRef: { surah: 2, from: 255, to: 255 }
    },
    {
      id: 'e-2',
      title: 'Surah Al-Ikhlas',
      count: 3,
      source: 'QS. Al-Ikhlas: 1–4',
      quranRef: { surah: 112, from: 1, to: 4 }
    },
    {
      id: 'e-3',
      title: 'Surah Al-Falaq',
      count: 3,
      source: 'QS. Al-Falaq: 1–5',
      quranRef: { surah: 113, from: 1, to: 5 }
    },
    {
      id: 'e-4',
      title: 'Surah An-Nas',
      count: 3,
      source: 'QS. An-Nas: 1–6',
      quranRef: { surah: 114, from: 1, to: 6 }
    },
    {
      id: 'e-5',
      title: 'Doa Petang Hari',
      count: 1,
      source: 'HR. Muslim',
      arabic: 'أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَٰهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ',
      latin: 'Amsaina wa amsal-mulku lillah, walhamdulillah, la ilaha illallahu wahdahu la syarika lah, lahul-mulku wa lahul-hamdu wa huwa \'ala kulli syai\'in qadir.',
      translation: 'Kami memasuki waktu petang dan kerajaan semesta milik Allah. Segala puji bagi Allah. Tidak ada tuhan selain Allah Yang Maha Esa tanpa sekutu. Milik-Nya segala kekuasaan dan pujian, dan Dia Maha Kuasa atas segala sesuatu.'
    },
    {
      id: 'e-6',
      title: 'Sayyidul Istighfar',
      count: 1,
      source: 'HR. Bukhari',
      arabic: 'اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَٰهَ إِلَّا أَنْتَ، خَلَقْتَنِي وَأَنَا عَبْدُكَ، وَأَنَا عَلَىٰ عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ، أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ، أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ، وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ',
      latin: 'Allahumma anta rabbi la ilaha illa anta, khalaqtani wa ana \'abduka, wa ana \'ala \'ahdika wa wa\'dika mastatha\'tu, a\'udzu bika min syarri ma shana\'tu, abu\'u laka bini\'matika \'alayya wa abu\'u bidzanbi faghfirli fa innahu la yaghfirudz-dzunuba illa anta.',
      translation: 'Ya Allah, Engkau Rabb-ku, tiada tuhan selain Engkau. Engkau menciptakanku dan aku adalah hamba-Mu. Aku berusaha menepati janji-Mu semampuku. Aku berlindung dari keburukan perbuatanku, mengakui nikmat-Mu dan dosaku, maka ampunilah aku.'
    },
    {
      id: 'e-7',
      title: 'Ridha kepada Allah',
      count: 3,
      source: 'HR. Abu Dawud & Tirmidzi',
      arabic: 'رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا',
      latin: 'Radhitu billahi rabba, wa bil-islami dina, wa bi Muhammadin shallallahu \'alaihi wa sallama nabiyya.',
      translation: 'Aku rela Allah sebagai Rabb-ku, Islam sebagai agamaku, dan Muhammad SAW sebagai nabiku.'
    },
    {
      id: 'e-8',
      title: 'Doa Perlindungan',
      count: 3,
      source: 'HR. Abu Dawud & Tirmidzi',
      arabic: 'بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ',
      latin: 'Bismillahil-ladzi la yadhurru ma\'asmihi syai\'un fil-ardhi wa la fis-sama\'i wa huwas-sami\'ul-\'alim.',
      translation: 'Dengan nama Allah, yang bersama nama-Nya tiada sesuatu pun di bumi dan di langit yang dapat membahayakan, dan Dialah Yang Maha Mendengar lagi Maha Mengetahui.'
    },
    {
      id: 'e-9',
      title: 'Perlindungan Malam',
      count: 3,
      source: 'HR. Muslim',
      arabic: 'أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ',
      latin: 'A\'udzu bikalimatillahit-tammati min syarri ma khalaq.',
      translation: 'Aku berlindung dengan kalimat-kalimat Allah yang sempurna dari keburukan makhluk yang diciptakan-Nya.'
    },
    {
      id: 'e-10',
      title: 'Tasbih & Tahmid',
      count: 100,
      source: 'HR. Muslim',
      arabic: 'سُبْحَانَ اللَّهِ وَبِحَمْدِهِ',
      latin: 'Subhanallahi wa bihamdihi.',
      translation: 'Maha Suci Allah dan segala puji bagi-Nya.'
    }
  ]
};
