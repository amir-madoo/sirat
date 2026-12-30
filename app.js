(() => {
  "use strict";

  const STORAGE_KEY = "siratMuslim_v1_state";
  const BACKUP_KEY = "siratMuslim_v1_backup";
  const SCHEMA_VERSION = 3;
  const PLAN_START_ISO = "2026-12-31"; // Day 1 of 365
  const PLAN_TOTAL_DAYS = 365;
  const TOTAL_QURAN_AYAHS = 6236;
  const RETRO_WINDOW_DAYS = 3; // Strict hard 3-day backfill limit

  const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const DOW_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // [num, name, arabic, ayahs, juz, madaniPages] — weighted by Madani Mushaf pages for balanced daily load
  const SURAHS = [
    [1,"Al-Fatihah","الفاتحة",7,1,1],[2,"Al-Baqarah","البقرة",286,1,48],[3,"Ali 'Imran","آل عمران",200,3,27],[4,"An-Nisa","النساء",176,4,29.5],
    [5,"Al-Ma'idah","المائدة",120,6,22],[6,"Al-An'am","الأنعام",165,7,23],[7,"Al-A'raf","الأعراف",206,8,26],[8,"Al-Anfal","الأنفال",75,9,10],
    [9,"At-Tawbah","التوبة",129,10,20.5],[10,"Yunus","يونس",109,11,13.5],[11,"Hud","هود",123,11,14],[12,"Yusuf","يوسف",111,12,13.5],
    [13,"Ar-Ra'd","الرعد",43,13,6.5],[14,"Ibrahim","إبراهيم",52,13,6.5],[15,"Al-Hijr","الحجر",99,14,5.5],[16,"An-Nahl","النحل",128,14,14.5],
    [17,"Al-Isra","الإسراء",111,15,12],[18,"Al-Kahf","الكهف",110,15,11.5],[19,"Maryam","مريم",98,16,7.5],[20,"Ta-Ha","طه",135,16,10],
    [21,"Al-Anbiya","الأنبياء",112,17,9.5],[22,"Al-Hajj","الحج",78,17,10],[23,"Al-Mu'minun","المؤمنون",118,18,8],[24,"An-Nur","النور",64,18,9.5],
    [25,"Al-Furqan","الفرقان",77,18,7.5],[26,"Ash-Shu'ara","الشعراء",227,19,10.5],[27,"An-Naml","النمل",93,19,8.5],[28,"Al-Qasas","القصص",88,20,11],
    [29,"Al-'Ankabut","العنكبوت",69,20,8],[30,"Ar-Rum","الروم",60,21,6.5],[31,"Luqman","لقمان",34,21,4],[32,"As-Sajdah","السجدة",30,21,3],
    [33,"Al-Ahzab","الأحزاب",73,21,10],[34,"Saba","سبأ",54,22,6.5],[35,"Fatir","فاطر",45,22,6],[36,"Ya-Sin","يس",83,22,5.5],
    [37,"As-Saffat","الصافات",182,23,7],[38,"Sad","ص",88,23,5.5],[39,"Az-Zumar","الزمر",75,23,9],[40,"Ghafir","غافر",85,24,9.5],
    [41,"Fussilat","فصلت",54,24,6],[42,"Ash-Shura","الشورى",53,25,6.5],[43,"Az-Zukhruf","الزخرف",89,25,6.5],[44,"Ad-Dukhan","الدخان",59,25,3],
    [45,"Al-Jathiyah","الجاثية",37,25,3.5],[46,"Al-Ahqaf","الأحقاف",35,26,4.5],[47,"Muhammad","محمد",38,26,4.5],[48,"Al-Fath","الفتح",29,26,4.5],
    [49,"Al-Hujurat","الحجرات",18,26,2.5],[50,"Qaf","ق",45,26,3],[51,"Adh-Dhariyat","الذاريات",60,26,3],[52,"At-Tur","الطور",49,27,2.5],
    [53,"An-Najm","النجم",62,27,2.5],[54,"Al-Qamar","القمر",55,27,3],[55,"Ar-Rahman","الرحمن",78,27,3],[56,"Al-Waqi'ah","الواقعة",96,27,3.5],
    [57,"Al-Hadid","الحديد",29,27,4.5],[58,"Al-Mujadila","المجادلة",22,28,3.5],[59,"Al-Hashr","الحشر",24,28,3.5],[60,"Al-Mumtahanah","الممتحنة",13,28,2.5],
    [61,"As-Saf","الصف",14,28,1.5],[62,"Al-Jumu'ah","الجمعة",11,28,1.5],[63,"Al-Munafiqun","المنافقون",11,28,1.5],[64,"At-Taghabun","التغابن",18,28,2],
    [65,"At-Talaq","الطلاق",12,28,2],[66,"At-Tahrim","التحريم",12,28,2],[67,"Al-Mulk","الملك",30,29,2.5],[68,"Al-Qalam","القلم",52,29,2.5],
    [69,"Al-Haqqah","الحاقة",52,29,2],[70,"Al-Ma'arij","المعارج",44,29,2],[71,"Nuh","نوح",28,29,1.8],[72,"Al-Jinn","الجن",28,29,2],
    [73,"Al-Muzzammil","المزمل",20,29,1.5],[74,"Al-Muddaththir","المدثر",56,29,2],[75,"Al-Qiyamah","القيامة",40,29,1.3],[76,"Al-Insan","الإنسان",31,29,2],
    [77,"Al-Mursalat","المرسلات",50,29,1.7],[78,"An-Naba","النبأ",40,30,1.5],[79,"An-Nazi'at","النازعات",46,30,1.5],[80,"'Abasa","عبس",42,30,1.2],
    [81,"At-Takwir","التكوير",29,30,0.9],[82,"Al-Infitar","الانفطار",19,30,0.8],[83,"Al-Mutaffifin","المطففين",36,30,1.4],[84,"Al-Inshiqaq","الانشقاق",25,30,0.9],
    [85,"Al-Buruj","البروج",22,30,1],[86,"At-Tariq","الطارق",17,30,0.6],[87,"Al-A'la","الأعلى",19,30,0.7],[88,"Al-Ghashiyah","الغاشية",26,30,0.8],
    [89,"Al-Fajr","الفجر",30,30,1.2],[90,"Al-Balad","البلد",20,30,0.7],[91,"Ash-Shams","الشمس",15,30,0.6],[92,"Al-Layl","الليل",21,30,0.7],
    [93,"Ad-Duha","الضحى",11,30,0.45],[94,"Ash-Sharh","الشرح",8,30,0.3],[95,"At-Tin","التين",8,30,0.35],[96,"Al-'Alaq","العلق",19,30,0.65],
    [97,"Al-Qadr","القدر",5,30,0.25],[98,"Al-Bayyinah","البينة",8,30,0.7],[99,"Az-Zalzalah","الزلزلة",8,30,0.35],[100,"Al-'Adiyat","العاديات",11,30,0.4],
    [101,"Al-Qari'ah","القارعة",11,30,0.4],[102,"At-Takathur","التكاثر",8,30,0.3],[103,"Al-'Asr","العصر",3,30,0.18],[104,"Al-Humazah","الهمزة",9,30,0.35],
    [105,"Al-Fil","الفيل",5,30,0.25],[106,"Quraysh","قريش",4,30,0.22],[107,"Al-Ma'un","الماعون",7,30,0.28],[108,"Al-Kawthar","الكوثر",3,30,0.15],
    [109,"Al-Kafirun","الكافرون",6,30,0.28],[110,"An-Nasr","النصر",3,30,0.2],[111,"Al-Masad","المسد",5,30,0.22],[112,"Al-Ikhlas","الإخلاص",4,30,0.18],
    [113,"Al-Falaq","الفلق",5,30,0.2],[114,"An-Nas","الناس",6,30,0.22]
  ];

  // Authentic Daily Adhkar (Strictly Qur'an & Sahih Hadith)
  const ADHKAR = {
    morning: [
      { id: "m_wake", title: "Upon Waking Up", target: 1, ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ", tr: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.", en: "All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.", src: "Sahih al-Bukhari 6312, 6324; Sahih Muslim 2711" },
      { id: "m_kursi", title: "Ayat al-Kursi (Protection Until Evening)", target: 1, ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ", tr: "Allahu la ilaha illa Huwal-Hayyul-Qayyum...", en: "Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth...", src: "Qur'an — Al-Baqarah 2:255 · Sunan an-Nasa'i al-Kubra (Sahih)" },
      { id: "m_quls", title: "Al-Ikhlas, Al-Falaq & An-Nas (3× Each)", target: 3, ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ... / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ... / قُلْ أَعُوذُ بِرَبِّ النَّاسِ ...", tr: "Recite Surahs 112, 113, and 114 three times each.", en: "Recite them three times in the morning and evening; they will suffice you against everything.", src: "Qur'an 112–114 · Sunan Abi Dawud 5082; Jami' at-Tirmidhi 3575 (Hasan Sahih)" },
      { id: "m_sayyid", title: "Sayyidul Istighfar (Master Supplication for Forgiveness)", target: 1, ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ", tr: "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya wa abu'u bidhanbi, faghfir li fa innahu la yaghfirudh-dhunuba illa Anta.", en: "O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant... forgive me, for none forgives sins except You.", src: "Sahih al-Bukhari 6306" },
      { id: "m_bismillah", title: "Protection From All Harm (3×)", target: 3, ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", tr: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.", en: "In the Name of Allah, with whose Name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.", src: "Sunan Abi Dawud 5088; Jami' at-Tirmidhi 3388 (Sahih)" },
      { id: "m_raditu", title: "Contentment With Allah, Islam & the Prophet (ﷺ) (3×)", target: 3, ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", tr: "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (ﷺ) Nabiyyan.", en: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (ﷺ) as my Prophet.", src: "Sunan Abi Dawud 5072; Jami' at-Tirmidhi 3389" },
      { id: "m_fajr_dua", title: "After Fajr — Beneficial Knowledge & Provision", target: 1, ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا", tr: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.", en: "O Allah, I ask You for beneficial knowledge, pure provision, and accepted deeds.", src: "Sunan Ibn Majah 925 (Sahih)" },
      { id: "m_hayyu", title: "Seeking Allah's Mercy & Rectification", target: 1, ar: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ", tr: "Ya Hayyu Ya Qayyumu bi-rahmatika astaghith, aslih li sha'ni kullahu wa la takilni ila nafsi tarfata 'ayn.", en: "O Ever-Living, O Sustainer, in Your mercy I seek relief; set right all my affairs and do not leave me to myself even for the blink of an eye.", src: "Sunan an-Nasa'i al-Kubra 10405 (Hasan/Sahih)" },
      { id: "m_subhan", title: "Subhanallahi wa bihamdihi (100×)", target: 100, ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ", tr: "Subhanallahi wa bihamdihi.", en: "Glory be to Allah and praise be to Him. Sins are forgiven even if like the foam of the sea.", src: "Sahih al-Bukhari 6405; Sahih Muslim 2692" }
    ],
    salah: [
      { id: "s_istighfar", title: "Immediately After Salam (3×)", target: 3, ar: "أَسْتَغْفِرُ اللَّهَ (٣) — اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ", tr: "Astaghfirullah (3×). Allahumma Antas-Salam wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram.", en: "I seek Allah's forgiveness (3×). O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honor.", src: "Sahih Muslim 591" },
      { id: "s_tahlil", title: "Declaration of Allah's Sovereignty", target: 1, ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ", tr: "La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir. Allahumma la mani'a lima a'tayta, wa la mu'tiya lima mana'ta, wa la yanfa'u dhal-jaddi minkal-jadd.", en: "None has the right to be worshipped except Allah alone; to Him belongs dominion and praise and He is Able to do all things. None can withhold what You give, none can give what You withhold.", src: "Sahih al-Bukhari 844; Sahih Muslim 593" },
      { id: "s_subhan33", title: "Subhanallah (33×)", target: 33, ar: "سُبْحَانَ اللَّهِ", tr: "Subhanallah.", en: "Glory be to Allah (33× after every Fard prayer).", src: "Sahih Muslim 597" },
      { id: "s_hamd33", title: "Alhamdulillah (33×)", target: 33, ar: "الْحَمْدُ لِلَّهِ", tr: "Alhamdulillah.", en: "All praise is due to Allah (33× after every Fard prayer).", src: "Sahih Muslim 597" },
      { id: "s_akbar33", title: "Allahu Akbar (33×) + Complete 100", target: 33, ar: "اللَّهُ أَكْبَرُ (٣٣) — ثُمَّ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", tr: "Allahu Akbar (33×), then complete 100 with Tahlil.", en: "Completes 100 after every Fard prayer; sins are forgiven even if like the foam of the sea.", src: "Sahih Muslim 597" },
      { id: "s_kursi", title: "Ayat al-Kursi After Every Fard Salah", target: 1, ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...", tr: "Recite Al-Baqarah 2:255 once.", en: "Nothing prevents the one who recites it after every Fard prayer from entering Paradise except death.", src: "Sunan an-Nasa'i al-Kubra 9928 (Sahih)" },
      { id: "s_quls", title: "Al-Ikhlas, Al-Falaq & An-Nas", target: 1, ar: "قُلْ هُوَ اللَّهُ أَحَدٌ / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ / قُلْ أَعُوذُ بِرَبِّ النَّاسِ", tr: "Once after every Fard prayer (3× after Fajr & Maghrib).", en: "The Prophet (ﷺ) commanded reciting Al-Mu'awwidhat after every prayer.", src: "Sunan Abi Dawud 1523; Jami' at-Tirmidhi 2903 (Sahih)" }
    ],
    evening: [
      { id: "e_kursi", title: "Ayat al-Kursi (Protection Until Morning)", target: 1, ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...", tr: "Recite Al-Baqarah 2:255 in the evening.", en: "Whoever recites it in the evening is protected until morning.", src: "Qur'an 2:255 · Sunan an-Nasa'i al-Kubra (Sahih)" },
      { id: "e_quls", title: "Al-Ikhlas, Al-Falaq & An-Nas (3× Each)", target: 3, ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ... / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ... / قُلْ أَعُوذُ بِرَبِّ النَّاسِ ...", tr: "Recite Surahs 112, 113, and 114 three times each.", en: "They will suffice you against everything.", src: "Sunan Abi Dawud 5082; Jami' at-Tirmidhi 3575 (Hasan Sahih)" },
      { id: "e_sayyid", title: "Sayyidul Istighfar (Evening)", target: 1, ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ ...", tr: "Allahumma Anta Rabbi la ilaha illa Anta...", en: "Whoever recites it in the evening with firm conviction and dies before morning enters Paradise.", src: "Sahih al-Bukhari 6306" },
      { id: "e_amsayna", title: "Entering the Evening Upon Allah's Sovereignty", target: 1, ar: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ", tr: "Amsayna wa amsal-mulku lillahi wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.", en: "We have reached the evening and all sovereignty and praise belong to Allah alone.", src: "Sahih Muslim 2723" },
      { id: "e_bismillah", title: "Protection From All Harm (3×)", target: 3, ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ", tr: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.", en: "Nothing will harm him until morning.", src: "Sunan Abi Dawud 5088; Jami' at-Tirmidhi 3388 (Sahih)" },
      { id: "e_kalimat", title: "Seeking Refuge in Allah's Perfect Words (3×)", target: 3, ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ", tr: "A'udhu bikalimatillahit-tammati min sharri ma khalaq.", en: "I seek refuge in the perfect words of Allah from the evil of what He has created.", src: "Sahih Muslim 2709" },
      { id: "e_raditu", title: "Contentment With Allah, Islam & the Prophet (ﷺ) (3×)", target: 3, ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا", tr: "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (ﷺ) Nabiyyan.", en: "Allah will surely please him on the Day of Resurrection.", src: "Sunan Abi Dawud 5072; Jami' at-Tirmidhi 3389" }
    ],
    sleep: [
      { id: "sl_sunnah", title: "Prophetic Bedtime Actions", target: 1, ar: "الْوُضُوءُ قَبْلَ النَّوْمِ · نَفْضُ الْفِرَاشِ ثَلَاثًا · الِاضْطِجَاعُ عَلَى الشِّقِّ الْأَيْمَنِ", tr: "Make Wudu, dust bed 3×, lie on your right side, right hand under right cheek.", en: "Authentic bedtime Sunnah before sleeping.", src: "Sahih al-Bukhari 247, 6314, 6320; Sahih Muslim 2714" },
      { id: "sl_cup", title: "Cup Hands, Recite 3 Quls & Wipe Body (3×)", target: 3, ar: "قُلْ هُوَ اللَّهُ أَحَدٌ / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ / قُلْ أَعُوذُ بِرَبِّ النَّاسِ", tr: "Cup palms, blow lightly, recite Surahs 112–114, wipe over head, face, and body (3×).", en: "Nightly practice of the Prophet (ﷺ).", src: "Sahih al-Bukhari 5017" },
      { id: "sl_kursi", title: "Ayat al-Kursi Before Sleep", target: 1, ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...", tr: "Recite Al-Baqarah 2:255 once.", en: "A guardian from Allah stays over you and no devil comes near until morning.", src: "Sahih al-Bukhari 2311" },
      { id: "sl_baqarah_end", title: "Last Two Verses of Al-Baqarah (2:285–286)", target: 1, ar: "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ... (البقرة ٢٨٥-٢٨٦)", tr: "Recite Al-Baqarah verses 285 and 286.", en: "They will suffice him through the night.", src: "Sahih al-Bukhari 5009; Sahih Muslim 808" },
      { id: "sl_tasbih", title: "Bedtime Tasbih: 33 / 33 / 34", target: 100, ar: "سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٤)", tr: "Subhanallah (33×), Alhamdulillah (33×), Allahu Akbar (34×).", en: "Taught to Fatimah and Ali (RA) as better than a servant.", src: "Sahih al-Bukhari 3705; Sahih Muslim 2727" },
      { id: "sl_dua", title: "Final Sleeping Supplication", target: 1, ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا", tr: "Bismika Allahumma amutu wa ahya.", en: "In Your Name, O Allah, I die and I live.", src: "Sahih al-Bukhari 6314, 6324" }
    ]
  };

  const FAST_LABELS = {
    mon_thu: "Mon/Thu",
    white_day: "White Day",
    arafah: "Arafah",
    ashura: "Ashura",
    ramadan: "Ramadan",
    shawwal: "Shawwal",
    voluntary: "Voluntary"
  };

  // --- Safe Local Date Utilities (Never UTC ISO slicing) ---
  function toLocalISO(d) {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }
  function todayISO() { return toLocalISO(new Date()); }
  function parseLocalISO(iso) {
    const [y, m, d] = iso.split("-").map(Number);
    return new Date(y, (m || 1) - 1, d || 1, 12, 0, 0);
  }
  function addDaysISO(iso, delta) {
    const d = parseLocalISO(iso);
    d.setDate(d.getDate() + delta);
    return toLocalISO(d);
  }
  function diffDaysISO(fromISO, toISO) {
    return Math.round((parseLocalISO(toISO) - parseLocalISO(fromISO)) / 86400000);
  }
  function fmtShortDate(iso) {
    const d = parseLocalISO(iso);
    return `${MONTHS[d.getMonth()]} ${d.getDate()}`;
  }
  function toMinutes(hhmm) {
    if (!hhmm || !hhmm.includes(":")) return 0;
    const [h, m] = hhmm.split(":").map(Number);
    return (Number.isFinite(h) ? h : 0) * 60 + (Number.isFinite(m) ? m : 0);
  }
  function fmt12(hhmm) {
    if (!hhmm || !hhmm.includes(":")) return "--:--";
    let [h, m] = hhmm.split(":").map(Number);
    const ap = h >= 12 ? "PM" : "AM";
    h = h % 12 || 12;
    return `${h}:${String(m).padStart(2, "0")} ${ap}`;
  }
  function escHtml(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  function fmtMoney(n) {
    const curr = state.pillars.currency === "SAR" ? "SAR" : "INR";
    const sym = curr === "SAR" ? "﷼ " : "₹";
    const val = Math.max(0, Math.round(Number(n) || 0));
    return `${sym}${val.toLocaleString(curr === "INR" ? "en-IN" : "en-US")}`;
  }

  // --- Deterministic 313-Slot Sabaq Builder (Juz 30 -> Juz 1) ---
  // Every Friday is dynamically Revision-Only Consolidation, so shifting missed days NEVER skips a Sabaq slot!
  function buildSabaqSlots() {
    const units = [];
    let totalWeight = 0;
    for (let i = SURAHS.length - 1; i >= 0; i--) {
      const [num, name, ar, ayahs, juz, pages] = SURAHS[i];
      const w = pages / ayahs;
      for (let a = 1; a <= ayahs; a++) {
        totalWeight += w;
        units.push({ surah: num, name, ar, ayah: a, juz, cumW: totalWeight });
      }
    }

    // Count exact non-Friday days in the 365-day year starting PLAN_START_ISO (313 days)
    let totalSabaqDays = 0;
    for (let d = 0; d < PLAN_TOTAL_DAYS; d++) {
      if (parseLocalISO(addDaysISO(PLAN_START_ISO, d)).getDay() !== 5) totalSabaqDays++;
    }

    const slots = [];
    let cursor = 0;
    for (let s = 1; s <= totalSabaqDays; s++) {
      const targetW = (s / totalSabaqDays) * totalWeight;
      const start = cursor;
      let end = cursor;
      if (s === totalSabaqDays) {
        end = units.length - 1;
      } else {
        while (end < units.length - 1 && units[end].cumW < targetW) end++;
        const remaining = totalSabaqDays - s;
        const maxEnd = units.length - 1 - remaining;
        if (end > maxEnd) end = Math.max(start, maxEnd);
      }
      const slice = units.slice(start, end + 1);
      cursor = end + 1;

      const segments = [];
      for (const u of slice) {
        const last = segments[segments.length - 1];
        if (last && last.surah === u.surah) {
          last.to = u.ayah;
        } else {
          segments.push({ surah: u.surah, name: u.name, ar: u.ar, juz: u.juz, from: u.ayah, to: u.ayah });
        }
      }
      slots.push({ slotNum: s, segments, ayahCount: slice.length });
    }
    return slots;
  }

  const SABAQ_SLOTS = buildSabaqSlots();
  const TOTAL_SABAQ_SLOTS = SABAQ_SLOTS.length;

  // --- State & Backward-Compatible Schema v1/v2 -> v3 Migration ---
  function buildDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
      lastBackupISO: "",
      masjidName: "My Local Masjid",
      masjidTimes: {
        fajr:    { adhan: "05:40", jamaah: "06:00" },
        sunrise: { adhan: "07:08", jamaah: "07:08" },
        dhuhr:   { adhan: "12:35", jamaah: "13:15" },
        asr:     { adhan: "16:15", jamaah: "16:45" },
        maghrib: { adhan: "18:08", jamaah: "18:13" },
        isha:    { adhan: "19:30", jamaah: "20:00" },
        jumuah:  { adhan: "12:45", jamaah: "13:30" }
      },
      salahLog: {},
      adhkarDate: todayISO(),
      adhkarCounts: {},
      hifz: {
        order: "juz30_up",
        dailyAyahs: 20,
        surahProgress: {},
        recentLogs: [],
        manzilCursor: 0,
        lastManzilDate: ""
      },
      hifz365: {
        startDate: PLAN_START_ISO,
        sabaqCursor: 0,
        logs: {},
        recoveryDaysLeft: 0,
        recoveryReason: "",
        resolvedMissDates: [],
        reanchoredOn: ""
      },
      pillars: {
        currency: "INR",
        zakat: {
          nisabBasis: "silver",
          goldPricePerGram: 8500,
          silverPricePerGram: 100,
          cash: 0,
          goldGrams: 0,
          silverGrams: 0,
          investments: 0,
          businessStock: 0,
          receivables: 0,
          debtsDue: 0
        },
        fasting: {
          ramadanDays: 0,
          shawwalDays: 0,
          log: {}
        },
        hajj: {
          targetCost: 600000,
          currentSaved: 0,
          monthlySaving: 15000
        }
      }
    };
  }

  function sanitizeState(raw) {
    const base = buildDefaultState();
    if (!raw || typeof raw !== "object") return base;
    const clean = { ...base };

    if (typeof raw.lastBackupISO === "string") clean.lastBackupISO = raw.lastBackupISO;
    if (typeof raw.masjidName === "string" && raw.masjidName.trim()) clean.masjidName = raw.masjidName.trim();
    if (raw.masjidTimes && typeof raw.masjidTimes === "object") {
      Object.keys(base.masjidTimes).forEach((k) => {
        const e = raw.masjidTimes[k];
        if (e && typeof e.adhan === "string" && typeof e.jamaah === "string") {
          clean.masjidTimes[k] = { adhan: e.adhan, jamaah: e.jamaah };
        }
      });
    }
    if (raw.salahLog && typeof raw.salahLog === "object") clean.salahLog = raw.salahLog;
    if (typeof raw.adhkarDate === "string") clean.adhkarDate = raw.adhkarDate;
    if (raw.adhkarCounts && typeof raw.adhkarCounts === "object") clean.adhkarCounts = raw.adhkarCounts;

    if (raw.hifz && typeof raw.hifz === "object") {
      clean.hifz = {
        ...base.hifz,
        surahProgress: (raw.hifz.surahProgress && typeof raw.hifz.surahProgress === "object") ? raw.hifz.surahProgress : {},
        recentLogs: Array.isArray(raw.hifz.recentLogs) ? raw.hifz.recentLogs : [],
        manzilCursor: Number.isInteger(raw.hifz.manzilCursor) ? raw.hifz.manzilCursor : 0,
        lastManzilDate: typeof raw.hifz.lastManzilDate === "string" ? raw.hifz.lastManzilDate : ""
      };
    }

    if (raw.hifz365 && typeof raw.hifz365 === "object") {
      const migratedCursor = Number.isInteger(raw.hifz365.sabaqCursor)
        ? raw.hifz365.sabaqCursor
        : (Number(raw.hifz365.planDayCursor) || 0);
      clean.hifz365 = {
        startDate: typeof raw.hifz365.startDate === "string" ? raw.hifz365.startDate : PLAN_START_ISO,
        sabaqCursor: Math.max(0, Math.min(TOTAL_SABAQ_SLOTS, migratedCursor)),
        logs: (raw.hifz365.logs && typeof raw.hifz365.logs === "object") ? raw.hifz365.logs : {},
        recoveryDaysLeft: Math.max(0, Number(raw.hifz365.recoveryDaysLeft) || 0),
        recoveryReason: typeof raw.hifz365.recoveryReason === "string" ? raw.hifz365.recoveryReason : "",
        resolvedMissDates: Array.isArray(raw.hifz365.resolvedMissDates) ? raw.hifz365.resolvedMissDates : [],
        reanchoredOn: typeof raw.hifz365.reanchoredOn === "string" ? raw.hifz365.reanchoredOn : ""
      };
    }

    if (raw.pillars && typeof raw.pillars === "object") {
      clean.pillars.currency = raw.pillars.currency === "SAR" ? "SAR" : "INR";
      if (raw.pillars.zakat && typeof raw.pillars.zakat === "object") {
        clean.pillars.zakat = { ...base.pillars.zakat, ...raw.pillars.zakat };
      }
      if (raw.pillars.fasting && typeof raw.pillars.fasting === "object") {
        clean.pillars.fasting = {
          ramadanDays: Math.max(0, Math.min(30, Number(raw.pillars.fasting.ramadanDays) || 0)),
          shawwalDays: Math.max(0, Math.min(6, Number(raw.pillars.fasting.shawwalDays) || 0)),
          log: (raw.pillars.fasting.log && typeof raw.pillars.fasting.log === "object") ? raw.pillars.fasting.log : {}
        };
      }
      if (raw.pillars.hajj && typeof raw.pillars.hajj === "object") {
        clean.pillars.hajj = { ...base.pillars.hajj, ...raw.pillars.hajj };
      }
    }

    clean.schemaVersion = SCHEMA_VERSION;
    return clean;
  }

  let storageOk = true;
  function loadState() {
    try {
      const p = localStorage.getItem(STORAGE_KEY);
      if (p) return sanitizeState(JSON.parse(p));
      const b = localStorage.getItem(BACKUP_KEY);
      if (b) return sanitizeState(JSON.parse(b));
    } catch (_) {
      try {
        const b = localStorage.getItem(BACKUP_KEY);
        if (b) return sanitizeState(JSON.parse(b));
      } catch (__) {
        storageOk = false;
      }
    }
    return buildDefaultState();
  }

  function saveState() {
    if (!storageOk) return;
    try {
      const payload = JSON.stringify(state);
      localStorage.setItem(STORAGE_KEY, payload);
      if (localStorage.getItem(STORAGE_KEY) === payload) {
        localStorage.setItem(BACKUP_KEY, payload);
      }
    } catch (_) {
      storageOk = false;
      document.getElementById("storage-warning")?.classList.remove("hidden");
    }
  }

  let state = loadState();
  let activeAdhkarCat = null;
  let manualAdhkarSelected = false;
  let selectedHifzDate = todayISO();
  let toastTimer = null;

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2800);
  }

  function ensureFreshDay() {
    const t = todayISO();
    if (state.adhkarDate !== t) {
      state.adhkarDate = t;
      state.adhkarCounts = {};
      manualAdhkarSelected = false;
      saveState();
    }
    const diff = diffDaysISO(selectedHifzDate, t);
    if (diff < 0 || diff > RETRO_WINDOW_DAYS) selectedHifzDate = t;
  }

  function renderHeader() {
    const now = new Date();
    document.getElementById("header-day-name").textContent = DOW_FULL[now.getDay()];
    document.getElementById("header-date-str").textContent = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  }

  // =========================================================================
  // TAB 1: SALAH (UPCOMING + SUNNAH + FARD/TAHAJJUD) & AUTO-MATCHED ADHKAR
  // =========================================================================
  function getNowMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function detectAdhkarCategoryByTime() {
    const nowM = getNowMinutes();
    const mt = state.masjidTimes;
    if (nowM >= toMinutes(mt.fajr.adhan) && nowM < toMinutes(mt.dhuhr.adhan)) return "morning";
    if (nowM >= toMinutes(mt.dhuhr.adhan) && nowM < toMinutes(mt.asr.adhan)) return "salah";
    if (nowM >= toMinutes(mt.asr.adhan) && nowM < toMinutes(mt.isha.adhan)) return "evening";
    return "sleep";
  }

  function getPrayerContext() {
    const nowM = getNowMinutes();
    const mt = state.masjidTimes;
    const isFri = new Date().getDay() === 5;
    const fajrM = toMinutes(mt.fajr.adhan);
    const sunM = toMinutes(mt.sunrise.adhan);
    const duhaStart = sunM + 15;
    const dhuhrObj = isFri ? mt.jumuah : mt.dhuhr;
    const dhuhrM = toMinutes(dhuhrObj.adhan);
    const asrM = toMinutes(mt.asr.adhan);
    const maghribM = toMinutes(mt.maghrib.adhan);
    const ishaM = toMinutes(mt.isha.adhan);

    const extra = [];
    if (nowM < fajrM) {
      extra.push("<strong>Tahajjud Window Active:</strong> Pray in pairs of 2 rak'ahs in the last third of the night and make Du'a in Sujud. [Sahih al-Bukhari 1145; Sahih Muslim 758]");
      return {
        key: "fajr",
        pill: "UPCOMING · FAJR",
        name: "Fajr Prayer",
        times: `Adhan ${fmt12(mt.fajr.adhan)} · Jama'ah ${fmt12(mt.fajr.jamaah)}`,
        before: "2 Rak'ahs Sunnah",
        fard: "2 Rak'ahs",
        after: "None",
        note: "The two Sunnah rak'ahs before Fajr are better than the world and everything in it.",
        src: "Sahih Muslim 725, 728",
        extra
      };
    }
    if (nowM < sunM) {
      return {
        key: "fajr",
        pill: "ACTIVE WINDOW · FAJR",
        name: "Fajr Prayer",
        times: `Adhan ${fmt12(mt.fajr.adhan)} · Jama'ah ${fmt12(mt.fajr.jamaah)} · Sunrise ${fmt12(mt.sunrise.adhan)}`,
        before: "2 Rak'ahs Sunnah",
        fard: "2 Rak'ahs",
        after: "None",
        note: "Pray 2 Sunnah before Fajr, pray Fajr before sunrise, then recite Morning Adhkar below.",
        src: "Sahih Muslim 725; Sahih al-Bukhari 574",
        extra
      };
    }
    if (nowM < dhuhrM) {
      if (nowM >= duhaStart) {
        extra.push("<strong>Duha Window Active:</strong> Pray 2 to 8 rak'ahs of Duha between 15 min after sunrise and before Dhuhr. [Sahih Muslim 720; Sahih al-Bukhari 1178]");
      }
      return {
        key: "dhuhr",
        pill: isFri ? "UPCOMING · JUMU'AH" : "UPCOMING · DHUHR",
        name: isFri ? "Jumu'ah Prayer" : "Dhuhr Prayer",
        times: `Adhan ${fmt12(dhuhrObj.adhan)} · Jama'ah ${fmt12(dhuhrObj.jamaah)}`,
        before: isFri ? "Tahiyyatul Masjid (2)" : "4 Rak'ahs (2+2)",
        fard: isFri ? "2 Rak'ahs (Jama'ah)" : "4 Rak'ahs",
        after: isFri ? "4 Rak'ahs (2+2)" : "2 Rak'ahs",
        note: isFri
          ? "Arrive early for the Khutbah, pray 2 Fard in Jama'ah, then 4 Sunnah after Jumu'ah."
          : "Pray 4 Sunnah before Dhuhr (in pairs of 2) and 2 Sunnah after Dhuhr.",
        src: isFri ? "Qur'an 62:9; Sahih Muslim 881" : "Sahih Muslim 728; Sahih al-Bukhari 1180",
        extra
      };
    }
    if (nowM < asrM) {
      return {
        key: "asr",
        pill: "UPCOMING · ASR",
        name: "Asr Prayer",
        times: `Adhan ${fmt12(mt.asr.adhan)} · Jama'ah ${fmt12(mt.asr.jamaah)}`,
        before: "None (4 Optional)",
        fard: "4 Rak'ahs",
        after: "None",
        note: "Guard the middle prayer (Asr). No confirmed Rawatib before or after Asr; 4 optional before Asr carries a du'a of mercy.",
        src: "Qur'an 2:238; Sahih al-Bukhari 552; Sunan Abi Dawud 1271 (Hasan)",
        extra
      };
    }
    if (nowM < maghribM) {
      return {
        key: "maghrib",
        pill: "UPCOMING · MAGHRIB",
        name: "Maghrib Prayer",
        times: `Adhan ${fmt12(mt.maghrib.adhan)} · Jama'ah ${fmt12(mt.maghrib.jamaah)}`,
        before: "2 Optional",
        fard: "3 Rak'ahs",
        after: "2 Rak'ahs Sunnah",
        note: "Recite Evening Adhkar before sunset, pray Maghrib promptly, then 2 Sunnah Rawatib after.",
        src: "Sahih al-Bukhari 561, 1183; Sahih Muslim 728",
        extra
      };
    }
    if (nowM < ishaM) {
      return {
        key: "isha",
        pill: "UPCOMING · ISHA",
        name: "Isha Prayer",
        times: `Adhan ${fmt12(mt.isha.adhan)} · Jama'ah ${fmt12(mt.isha.jamaah)}`,
        before: "None",
        fard: "4 Rak'ahs",
        after: "2 Sunnah + Witr",
        note: "Pray Isha in Jama'ah, then 2 Sunnah Rawatib, and conclude your night with Witr (1 or 3 rak'ahs).",
        src: "Sahih Muslim 656, 728; Sahih al-Bukhari 998",
        extra
      };
    }
    extra.push("<strong>Witr &amp; Sleep Adhkar:</strong> Pray Witr (1 or 3 rak'ahs) before sleep if you fear missing Tahajjud, then complete Sleep Adhkar below. [Sahih Muslim 755; Sahih al-Bukhari 998]");
    return {
      key: "isha",
      pill: "NIGHT · NEXT FAJR",
      name: "Isha Complete → Next: Fajr",
      times: `Fajr Tomorrow: Adhan ${fmt12(mt.fajr.adhan)} · Jama'ah ${fmt12(mt.fajr.jamaah)}`,
      before: "2 Sunnah (Fajr)",
      fard: "2 Fard (Fajr)",
      after: "Witr Tonight",
      note: "Avoid idle talk after Isha so you rise fresh for Tahajjud and Fajr.",
      src: "Sahih al-Bukhari 568, 1145; Sahih Muslim 725",
      extra
    };
  }

  function renderSalahTab() {
    ensureFreshDay();
    renderHeader();
    const ctx = getPrayerContext();
    const mt = state.masjidTimes;
    const isFri = new Date().getDay() === 5;

    document.getElementById("salah-masjid-name").textContent = state.masjidName;
    document.getElementById("hero-status-pill").textContent = ctx.pill;
    document.getElementById("hero-prayer-name").textContent = ctx.name;
    document.getElementById("hero-prayer-times").textContent = ctx.times;
    document.getElementById("hero-before-sunnah").textContent = ctx.before;
    document.getElementById("hero-fard-rakahs").textContent = ctx.fard;
    document.getElementById("hero-after-sunnah").textContent = ctx.after;
    document.getElementById("hero-prayer-note").textContent = ctx.note;
    document.getElementById("hero-prayer-src").textContent = `Source: ${ctx.src}`;

    const extraEl = document.getElementById("extra-window-banner");
    if (ctx.extra.length) {
      extraEl.innerHTML = ctx.extra.join("<br>");
      extraEl.classList.remove("hidden");
    } else {
      extraEl.classList.add("hidden");
    }
    document.getElementById("friday-banner").classList.toggle("hidden", !isFri);

    // Quiet 6-item strip: Tahajjud + 5 Fard ONLY
    const today = todayISO();
    const prayed = state.salahLog[today] || {};
    const items = [
      { key: "tahajjud", name: "Tahajjud", time: `Before ${fmt12(mt.fajr.adhan)}` },
      { key: "fajr", name: "Fajr", time: fmt12(mt.fajr.jamaah) },
      { key: "dhuhr", name: isFri ? "Jumu'ah" : "Dhuhr", time: fmt12(isFri ? mt.jumuah.jamaah : mt.dhuhr.jamaah) },
      { key: "asr", name: "Asr", time: fmt12(mt.asr.jamaah) },
      { key: "maghrib", name: "Maghrib", time: fmt12(mt.maghrib.jamaah) },
      { key: "isha", name: "Isha", time: fmt12(mt.isha.jamaah) }
    ];

    document.getElementById("fard-strip").innerHTML = items.map((p) => {
      const done = Boolean(prayed[p.key]);
      const isCur = ctx.key === p.key;
      return `
        <button type="button" class="fard-btn ${done ? "is-prayed" : ""} ${isCur ? "is-current" : ""}" data-salah="${p.key}">
          <span class="fard-name">${p.name}</span>
          <span class="fard-time">${p.time}</span>
          <span class="fard-mark">${done ? "Prayed ✓" : "Tap"}</span>
        </button>
      `;
    }).join("");

    renderAdhkarSection();
  }

  function renderAdhkarSection() {
    const autoCat = detectAdhkarCategoryByTime();
    if (!manualAdhkarSelected || !activeAdhkarCat) activeAdhkarCat = autoCat;

    const labels = { morning: "Morning Window", salah: "Post-Salah Window", evening: "Evening Window", sleep: "Sleep Window" };
    document.getElementById("adhkar-window-hint").textContent = `Auto: ${labels[autoCat]}`;

    document.querySelectorAll(".seg-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.adhkar === activeAdhkarCat);
    });

    const items = ADHKAR[activeAdhkarCat] || ADHKAR.morning;
    document.getElementById("adhkar-list").innerHTML = items.map((item) => {
      const count = Number(state.adhkarCounts[item.id] || 0);
      const isDone = count >= item.target;
      return `
        <article class="dhikr-card ${isDone ? "done" : ""}" data-dhikr-id="${item.id}" data-target="${item.target}">
          <div class="dhikr-top">
            <span class="dhikr-title">${escHtml(item.title)}</span>
            <span class="count-badge">${count} / ${item.target}</span>
          </div>
          <p class="arabic-text">${escHtml(item.ar)}</p>
          <p class="translit">${escHtml(item.tr)}</p>
          <p class="translation">${escHtml(item.en)}</p>
          <p class="dhikr-source">${escHtml(item.src)}</p>
        </article>
      `;
    }).join("");
  }

  // =========================================================================
  // TAB 2: 365 HADITHS (RECURRING, DATE-DRIVEN)
  // =========================================================================
  function getHadithsBank() {
    return Array.isArray(window.SIRAT_HADITHS) && window.SIRAT_HADITHS.length ? window.SIRAT_HADITHS : [];
  }

  function renderHadithTab() {
    const bank = getHadithsBank();
    if (!bank.length) {
      document.getElementById("hadith-title").textContent = "hadiths.js not loaded";
      return;
    }

    const t = todayISO();
    const diff = diffDaysISO(PLAN_START_ISO, t);
    const startNote = document.getElementById("hadith-start-note");
    let dayNum;
    if (diff < 0) {
      dayNum = 1;
      startNote.textContent = `365-Day Schedule begins tomorrow (${fmtShortDate(PLAN_START_ISO)}). Previewing Day 1 below.`;
      startNote.classList.remove("hidden");
    } else {
      dayNum = (diff % PLAN_TOTAL_DAYS) + 1;
      startNote.classList.add("hidden");
    }

    const item = bank[(dayNum - 1) % bank.length];
    document.getElementById("hadith-day-pill").textContent = `DAY ${dayNum} / 365`;
    document.getElementById("hadith-cat-pill").textContent = item.cat;
    document.getElementById("hadith-title").textContent = item.title;
    document.getElementById("hadith-narrator").textContent = `Narrated by ${item.narrator}`;
    document.getElementById("hadith-text").textContent = `"${item.text}"`;
    document.getElementById("hadith-ref").textContent = `Source: ${item.ref}`;

    const qLink = document.getElementById("hadith-quran-link");
    if (item.quran) {
      qLink.href = item.quran;
      qLink.classList.remove("hidden");
    } else {
      qLink.classList.add("hidden");
    }

    document.getElementById("hadith-list-count").textContent = `${bank.length} / 365 verified Hadiths loaded (recurring daily cycle)`;

    const filterEl = document.getElementById("hadith-cat-filter");
    if (!filterEl.options.length) {
      const cats = ["All", ...Array.from(new Set(bank.map((h) => h.cat))).sort()];
      filterEl.innerHTML = cats.map((c) => `<option value="${escHtml(c)}">${escHtml(c)}</option>`).join("");
    }
    renderHadithBrowseList();
  }

  function renderHadithBrowseList() {
    const bank = getHadithsBank();
    const q = (document.getElementById("hadith-search")?.value || "").trim().toLowerCase();
    const cat = document.getElementById("hadith-cat-filter")?.value || "All";

    const filtered = bank.filter((h) => {
      if (cat !== "All" && h.cat !== cat) return false;
      if (!q) return true;
      return (
        h.title.toLowerCase().includes(q) ||
        h.text.toLowerCase().includes(q) ||
        h.narrator.toLowerCase().includes(q) ||
        h.ref.toLowerCase().includes(q) ||
        String(h.day) === q
      );
    });

    const el = document.getElementById("hadith-browse-list");
    if (!filtered.length) {
      el.innerHTML = `<p class="muted">No matching Hadiths found.</p>`;
      return;
    }
    el.innerHTML = filtered.map((h) => `
      <details class="learn-mod">
        <summary>Day ${h.day}: ${escHtml(h.title)} · ${escHtml(h.cat)}</summary>
        <div class="mod-body">
          <div class="proof-block">
            <p><strong>${escHtml(h.narrator)}</strong></p>
            <p>"${escHtml(h.text)}"</p>
            <p class="proof-ref">${escHtml(h.ref)}</p>
          </div>
          ${h.quran ? `<a class="btn btn-secondary" href="${escHtml(h.quran)}" target="_blank" rel="noopener noreferrer">Open Related Ayah on Quran.com</a>` : ""}
        </div>
      </details>
    `).join("");
  }

  // =========================================================================
  // TAB 3: HIFZ 365 (PROGRESSIVE + 3-DAY WINDOW + TIERED ADAPTIVE ENGINE)
  // =========================================================================
  function getUnloggedPendingDates() {
    const t = todayISO();
    const pending = [];
    for (let d = RETRO_WINDOW_DAYS; d >= 1; d--) {
      const iso = addDaysISO(t, -d);
      if (diffDaysISO(state.hifz365.startDate, iso) < 0) continue;
      if (!state.hifz365.logs[iso]) pending.push(iso);
    }
    return pending;
  }

  function applyMissedDatesAdaptation(missDates) {
    if (!missDates.length) return;
    const h = state.hifz365;
    missDates.sort();
    let newCount = 0;
    missDates.forEach((iso) => {
      if (!h.logs[iso]) {
        h.logs[iso] = { status: "missed", ts: Date.now() };
      }
      if (!h.resolvedMissDates.includes(iso)) {
        h.resolvedMissDates.push(iso);
        newCount++;
      }
    });
    if (newCount === 0) return;

    const newest = missDates[missDates.length - 1];
    let streak = 0;
    let probe = newest;
    while (h.logs[probe]?.status === "missed") {
      streak++;
      probe = addDaysISO(probe, -1);
    }

    if (streak === 1) {
      showToast("1 day missed — Hifz plan shifted smoothly by 1 day.");
    } else if (streak === 2) {
      h.recoveryDaysLeft = Math.max(h.recoveryDaysLeft, 1);
      h.recoveryReason = "2-day gap detected: Today is a Sabqi & Manzil Consolidation Lock (new Sabaq paused for 1 day to protect memory).";
    } else if (streak >= 3) {
      const recDays = streak >= 21 ? 5 : streak >= 14 ? 4 : streak >= 7 ? 3 : 2;
      h.recoveryDaysLeft = Math.max(h.recoveryDaysLeft, recDays);
      if (streak >= 21) {
        h.reanchoredOn = todayISO();
        h.recoveryReason = `Extended gap (${streak} days): Full Return Protocol active (${recDays} revision-only days) & remaining timeline re-anchored from today.`;
      } else {
        h.recoveryReason = `${streak}-day gap detected: Return Protocol active (${recDays} revision-only days to restore memorized Surahs before resuming Sabaq).`;
      }
    }
    saveState();
  }

  function evaluateExpiredHifzGaps() {
    const t = todayISO();
    const h = state.hifz365;
    if (diffDaysISO(h.startDate, t) <= RETRO_WINDOW_DAYS) return;

    const cutoff = addDaysISO(t, -(RETRO_WINDOW_DAYS + 1));
    let cursor = h.startDate;
    const minLookback = addDaysISO(t, -60);
    if (diffDaysISO(cursor, minLookback) > 0) cursor = minLookback;

    const newlyExpired = [];
    while (diffDaysISO(cursor, cutoff) >= 0) {
      if (!h.logs[cursor] && !h.resolvedMissDates.includes(cursor)) {
        newlyExpired.push(cursor);
      }
      cursor = addDaysISO(cursor, 1);
    }
    if (newlyExpired.length) {
      applyMissedDatesAdaptation(newlyExpired);
    }
  }

  function getUnmemorizedSegments(segments) {
    const out = [];
    for (const seg of segments) {
      const done = Number(state.hifz.surahProgress[seg.surah] || 0);
      if (done >= seg.to) continue;
      const effFrom = Math.max(seg.from, done + 1);
      out.push({ ...seg, from: effFrom });
    }
    return out;
  }

  function getEffectiveNextSabaqIndex() {
    let idx = state.hifz365.sabaqCursor;
    while (idx < TOTAL_SABAQ_SLOTS && getUnmemorizedSegments(SABAQ_SLOTS[idx].segments).length === 0) {
      idx++;
    }
    return idx;
  }

  function chunkSegments(segments, chunkSize = 4) {
    const chunks = [];
    for (const seg of segments) {
      for (let a = seg.from; a <= seg.to; a += chunkSize) {
        const b = Math.min(seg.to, a + chunkSize - 1);
        chunks.push({ surah: seg.surah, name: seg.name, ar: seg.ar, from: a, to: b });
      }
    }
    return chunks;
  }

  function formatSegmentsLabel(segments) {
    return segments.map((s) => `${s.name} (${s.surah}:${s.from}${s.to > s.from ? "–" + s.to : ""})`).join(" · ");
  }

  function getSpacedSabqiReviews(refISO) {
    const logs = state.hifz.recentLogs || [];
    if (!logs.length) return [];
    const targetOffsets = [1, 2, 4, 7];
    const picked = [];
    const usedIdx = new Set();

    targetOffsets.forEach((off) => {
      const targetDate = addDaysISO(refISO, -off);
      for (let i = logs.length - 1; i >= 0; i--) {
        if (!usedIdx.has(i) && logs[i].date === targetDate) {
          picked.push({ ...logs[i], label: `${off}d ago` });
          usedIdx.add(i);
          break;
        }
      }
    });

    for (let i = logs.length - 1; i >= 0 && picked.length < 4; i--) {
      if (usedIdx.has(i)) continue;
      const age = diffDaysISO(logs[i].date, refISO);
      if (age >= 1 && age <= 10) {
        picked.push({ ...logs[i], label: `${age}d ago` });
        usedIdx.add(i);
      }
    }
    return picked;
  }

  function getManzilBatch() {
    const memorized = [];
    for (let i = SURAHS.length - 1; i >= 0; i--) {
      const [num, name, ar, total, juz] = SURAHS[i];
      const done = Number(state.hifz.surahProgress[num] || 0);
      if (done >= total) memorized.push({ num, name, ar, total, juz });
    }
    if (!memorized.length) return { totalMemorized: 0, batch: [] };
    const batchSize = Math.min(memorized.length, Math.max(2, Math.ceil(memorized.length / 10)));
    const cur = state.hifz.manzilCursor % memorized.length;
    const batch = [];
    for (let i = 0; i < batchSize; i++) {
      batch.push(memorized[(cur + i) % memorized.length]);
    }
    return { totalMemorized: memorized.length, batch };
  }

  function renderHifzTab() {
    ensureFreshDay();
    evaluateExpiredHifzGaps();

    const t = todayISO();
    const h = state.hifz365;
    const effIdx = getEffectiveNextSabaqIndex();

    let memAyahs = 0;
    let completedSurahs = 0;
    SURAHS.forEach(([num, , , total]) => {
      const done = Math.min(total, Math.max(0, Number(state.hifz.surahProgress[num] || 0)));
      memAyahs += done;
      if (done >= total) completedSurahs++;
    });

    const pct = ((memAyahs / TOTAL_QURAN_AYAHS) * 100).toFixed(1);
    const remainingSabaq = Math.max(0, TOTAL_SABAQ_SLOTS - effIdx);
    const remainingCalDays = Math.ceil((remainingSabaq * 7) / 6) + h.recoveryDaysLeft;
    const baseFinishFrom = diffDaysISO(h.startDate, t) < 0 ? h.startDate : t;
    const projectedFinishISO = addDaysISO(baseFinishFrom, Math.max(0, remainingCalDays - 1));

    document.getElementById("hifz-progress-title").textContent = `${memAyahs.toLocaleString()} / 6,236 Ayahs (${pct}%)`;
    document.getElementById("hifz-progress-fill").style.width = `${Math.min(100, Number(pct))}%`;
    document.getElementById("hifz-stats-line").textContent = `${completedSurahs} / 114 Surahs · Sabaq ${Math.min(TOTAL_SABAQ_SLOTS, effIdx + 1)} of ${TOTAL_SABAQ_SLOTS} (Fridays = Revision)`;
    document.getElementById("hifz-eta").textContent = remainingSabaq === 0 && h.recoveryDaysLeft === 0
      ? "Alhamdulillah! Hafiz"
      : `Est. Finish: ${fmtShortDate(projectedFinishISO)}, ${projectedFinishISO.slice(0, 4)}`;

    const recBanner = document.getElementById("hifz-recovery-banner");
    if (h.recoveryDaysLeft > 0) {
      recBanner.innerHTML = `<strong>Adaptive Recovery (${h.recoveryDaysLeft} day${h.recoveryDaysLeft > 1 ? "s" : ""} left):</strong> ${escHtml(h.recoveryReason)}`;
      recBanner.classList.remove("hidden");
    } else {
      recBanner.classList.add("hidden");
    }

    const pending = getUnloggedPendingDates();
    const pendBanner = document.getElementById("hifz-pending-banner");
    if (pending.length) {
      pendBanner.innerHTML = `
        <strong>${pending.length} unlogged day${pending.length > 1 ? "s" : ""} in your 3-day backfill window:</strong>
        ${pending.map(fmtShortDate).join(", ")}. Tap a date pill below if you studied offline, or confirm missed to adapt your roadmap cleanly.
        <div class="banner-actions">
          <button id="btn-confirm-pending-missed" class="btn btn-danger" type="button" style="min-height:36px;padding:6px 12px;font-size:12.5px;">Confirm Missed &amp; Adapt Plan</button>
        </div>
      `;
      pendBanner.classList.remove("hidden");
    } else {
      pendBanner.classList.add("hidden");
    }

    const stripDates = [0, -1, -2, -3].map((off) => ({ off, iso: addDaysISO(t, off) }));
    document.getElementById("hifz-date-strip").innerHTML = stripDates.map(({ off, iso }) => {
      const log = h.logs[iso];
      const beforeStart = diffDaysISO(h.startDate, iso) < 0;
      const isSelected = iso === selectedHifzDate;
      let cls = isSelected ? "active" : "";
      let tag = `<span class="date-pill-tag tag-pend">Open</span>`;
      if (beforeStart) {
        tag = `<span class="date-pill-tag">Pre-Start</span>`;
      } else if (log?.status === "done" || log?.status === "recovery") {
        cls += " is-done";
        tag = `<span class="date-pill-tag tag-done">Logged ✓</span>`;
      } else if (log?.status === "missed") {
        cls += " is-missed";
        tag = `<span class="date-pill-tag tag-miss">Missed</span>`;
      }
      const label = off === 0 ? "Today" : `${off}d`;
      return `
        <button type="button" class="date-pill ${cls}" data-hifz-date="${iso}">
          <span class="date-pill-top">${label} · ${DOW_SHORT[parseLocalISO(iso).getDay()]}</span>
          <span class="date-pill-sub">${fmtShortDate(iso)}</span>
          ${tag}
        </button>
      `;
    }).join("");

    renderSelectedHifzDayCard(effIdx);
    renderHifzHistory();
    renderSurahList();
  }

  function renderSelectedHifzDayCard(effIdx) {
    const cardWrap = document.getElementById("hifz-day-card");
    const h = state.hifz365;
    const iso = selectedHifzDate;
    const beforeStart = diffDaysISO(h.startDate, iso) < 0;
    const existing = h.logs[iso];
    const isFridayDate = parseLocalISO(iso).getDay() === 5;
    const sabqi = getSpacedSabqiReviews(iso);
    const manzil = getManzilBatch();

    if (existing) {
      const label = existing.status === "done"
        ? (existing.mode === "consolidation"
            ? "Friday Consolidation & Manzil Completed"
            : `Completed Sabaq #${existing.slotNum || ""} — ${existing.summary || "Hifz session logged"}`)
        : existing.status === "recovery"
          ? "Recovery / Consolidation Session Completed"
          : "Marked Missed (Plan Adapted)";
      cardWrap.innerHTML = `
        <article class="card">
          <div class="card-head">
            <h3 class="card-title">${fmtShortDate(iso)} (${DOW_FULL[parseLocalISO(iso).getDay()]})</h3>
            <span class="pill ${existing.status === "missed" ? "pill-gold" : "pill-emerald"}">${existing.status.toUpperCase()}</span>
          </div>
          <p class="hero-desc">${escHtml(label)}</p>
          <p class="muted">Editable while inside the strict 3-day backfill window. Older entries lock permanently.</p>
          <button id="btn-undo-hifz-day" class="btn btn-ghost btn-block" type="button" data-undo-date="${iso}">Undo ${fmtShortDate(iso)} Entry</button>
        </article>
      `;
      return;
    }

    if (effIdx >= TOTAL_SABAQ_SLOTS && h.recoveryDaysLeft === 0) {
      cardWrap.innerHTML = `
        <article class="card">
          <h3 class="card-title">Alhamdulillah — All 114 Surahs Memorized</h3>
          <p class="hero-desc">Maintain daily Manzil revision across your memorized Surahs so the Qur'an remains firmly anchored.</p>
        </article>
      `;
      return;
    }

    if (h.recoveryDaysLeft > 0 && !beforeStart) {
      cardWrap.innerHTML = `
        <article class="card">
          <div class="card-head">
            <h3 class="card-title">${fmtShortDate(iso)} — Revision-Only Recovery</h3>
            <span class="pill pill-gold">NO NEW SABAQ</span>
          </div>
          <p class="muted">Protect what you already memorized before adding new verses.</p>

          <label class="check-row">
            <input type="checkbox" id="chk-sabqi" checked />
            <span class="check-row-body">
              <strong>1. Sabqi Recall (Recent Surahs)</strong>
              ${sabqi.length ? sabqi.map((l) => `${escHtml(l.label)}: ${escHtml(l.summary)}`).join("<br>") : "Recite your most recently memorized Surah from memory 2×."}
            </span>
          </label>

          <label class="check-row">
            <input type="checkbox" id="chk-manzil" checked />
            <span class="check-row-body">
              <strong>2. Manzil Rotation (${manzil.totalMemorized} Memorized Surahs)</strong>
              ${manzil.batch.length ? manzil.batch.map((b) => `${b.num}. ${escHtml(b.name)} (${b.total} Ayahs)`).join(" · ") : "Review your previously memorized Surahs from An-Nas upward."}
            </span>
          </label>

          <button id="btn-complete-recovery" class="btn btn-primary btn-block" type="button" data-log-date="${iso}">
            Complete Recovery Day (${h.recoveryDaysLeft} Left)
          </button>
        </article>
      `;
      return;
    }

    if (isFridayDate && !beforeStart) {
      cardWrap.innerHTML = `
        <article class="card">
          <div class="card-head">
            <h3 class="card-title">${fmtShortDate(iso)} — Friday Consolidation</h3>
            <span class="pill pill-gold">REVISION ONLY</span>
          </div>
          <p class="muted">Every Friday pauses new memorization so the past week locks into long-term memory without skipping any Sabaq.</p>

          <label class="check-row">
            <input type="checkbox" id="chk-sabqi" checked />
            <span class="check-row-body">
              <strong>1. Full Week Sabqi (One Continuous Sitting)</strong>
              ${sabqi.length ? sabqi.map((l) => `${escHtml(l.label)}: ${escHtml(l.summary)}`).join("<br>") : "Recite all ayahs memorized over the last 6 days back-to-back without looking."}
            </span>
          </label>

          <label class="check-row">
            <input type="checkbox" id="chk-manzil" checked />
            <span class="check-row-body">
              <strong>2. Manzil Rotation + Surah Al-Kahf</strong>
              ${manzil.batch.length ? `Revise: ${manzil.batch.map((b) => `${b.num}. ${escHtml(b.name)}`).join(" · ")}` : "Once you finish your first Surah, Manzil rotates here automatically."}
            </span>
          </label>

          <div class="btn-row">
            <button id="btn-complete-hifz-day" class="btn btn-primary" type="button" data-log-date="${iso}" data-mode="consolidation">Log Consolidation</button>
            <button id="btn-mark-hifz-missed" class="btn btn-danger" type="button" data-miss-date="${iso}">Mark Missed</button>
          </div>
        </article>
      `;
      return;
    }

    // Standard Sabaq Day
    const slot = SABAQ_SLOTS[effIdx];
    const activeSegs = getUnmemorizedSegments(slot.segments);
    const displaySegs = activeSegs.length ? activeSegs : slot.segments;
    const chunks = chunkSegments(displaySegs, 4);
    const firstSeg = displaySegs[0];
    const quranUrl = firstSeg ? `https://quran.com/${firstSeg.surah}/${firstSeg.from}-${firstSeg.to}` : "https://quran.com/114";
    const totalAyahsToday = displaySegs.reduce((acc, s) => acc + (s.to - s.from + 1), 0);

    cardWrap.innerHTML = `
      <article class="card">
        <div class="card-head">
          <h3 class="card-title">${beforeStart ? "Day 1 Preview · " : ""}${fmtShortDate(iso)} · Sabaq #${slot.slotNum}</h3>
          <span class="pill pill-emerald">${totalAyahsToday} Ayahs · Juz ${firstSeg?.juz || 30}</span>
        </div>

        <p class="hifz-focus">${escHtml(formatSegmentsLabel(displaySegs))}</p>
        <p class="muted"><strong>Protocol:</strong> For each 3–4 ayah block below: (1) Look &amp; read aloud 10× with audio, (2) Close Mushaf &amp; recall 5× linking end-to-start, (3) Recite today's Sabaq in your prayers.</p>

        <div class="chunk-list">
          ${chunks.map((c, idx) => `
            <div class="chunk-item">
              <strong>Block ${idx + 1}: ${escHtml(c.name)} (${c.surah}:${c.from}${c.to > c.from ? "–" + c.to : ""})</strong>
              <span>10× Look · 5× Recall</span>
            </div>
          `).join("")}
        </div>

        <a class="btn btn-secondary btn-block" href="${quranUrl}" target="_blank" rel="noopener noreferrer" style="margin-bottom:10px;">Open Today's Ayahs on Quran.com</a>

        <label class="check-row">
          <input type="checkbox" id="chk-sabaq" checked />
          <span class="check-row-body">
            <strong>1. Sabaq Completed (${totalAyahsToday} Ayahs)</strong>
            Recited cleanly from memory without prompts.
          </span>
        </label>

        <label class="check-row">
          <input type="checkbox" id="chk-sabqi" checked />
          <span class="check-row-body">
            <strong>2. Sabqi Spaced Recall (-1d / -2d / -4d / -7d)</strong>
            ${sabqi.length ? sabqi.map((l) => `${escHtml(l.label)}: ${escHtml(l.summary)}`).join("<br>") : "Starts automatically tomorrow once Day 1 is logged."}
          </span>
        </label>

        <label class="check-row">
          <input type="checkbox" id="chk-manzil" checked />
          <span class="check-row-body">
            <strong>3. Manzil Long-Term Rotation</strong>
            ${manzil.batch.length ? manzil.batch.map((b) => `${b.num}. ${escHtml(b.name)} (${b.total} Ayahs)`).join(" · ") : "Complete or mark a Surah below to activate Manzil rotation."}
          </span>
        </label>

        ${beforeStart
          ? `<p class="muted" style="margin-top:8px;">Logging unlocks tomorrow (${fmtShortDate(h.startDate)}).</p>`
          : `<div class="btn-row">
               <button id="btn-complete-hifz-day" class="btn btn-primary" type="button" data-log-date="${iso}" data-mode="sabaq" data-slot-idx="${effIdx}">Log Day Complete</button>
               <button id="btn-mark-hifz-missed" class="btn btn-danger" type="button" data-miss-date="${iso}">Mark Missed</button>
             </div>`
        }
      </article>
    `;
  }

  function renderHifzHistory() {
    const t = todayISO();
    const entries = Object.entries(state.hifz365.logs || {})
      .sort((a, b) => (a[0] < b[0] ? 1 : -1))
      .slice(0, 14);

    const el = document.getElementById("hifz-history-list");
    if (!entries.length) {
      el.innerHTML = `<p class="muted" style="margin:0;">No Hifz sessions logged yet. Day 1 starts ${fmtShortDate(PLAN_START_ISO)}.</p>`;
      return;
    }

    el.innerHTML = entries.map(([iso, log]) => {
      const age = diffDaysISO(iso, t);
      const locked = age > RETRO_WINDOW_DAYS;
      const badge = log.status === "missed"
        ? `<span class="tag-miss">Missed</span>`
        : log.status === "recovery"
          ? `<span class="tag-pend">Recovery ✓</span>`
          : log.mode === "consolidation"
            ? `<span class="tag-done">Fri Review ✓</span>`
            : `<span class="tag-done">Sabaq #${log.slotNum || ""} ✓</span>`;
      return `
        <div class="history-row">
          <div>
            <strong>${fmtShortDate(iso)}</strong>
            <div class="history-meta">${escHtml(log.summary || (log.status === "missed" ? "Adapted" : "Revision"))}</div>
          </div>
          <div style="text-align:right;">
            <div>${badge}</div>
            <div class="history-meta">${locked ? "Locked 🔒" : "Editable"}</div>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderSurahList() {
    const q = (document.getElementById("surah-search")?.value || "").trim().toLowerCase();
    const ordered = [...SURAHS].reverse().filter(([num, name, ar]) => {
      if (!q) return true;
      return String(num) === q || name.toLowerCase().includes(q) || ar.includes(q);
    });

    document.getElementById("surah-list").innerHTML = ordered.map(([num, name, ar, total, juz]) => {
      const done = Math.min(total, Math.max(0, Number(state.hifz.surahProgress[num] || 0)));
      const full = done >= total;
      return `
        <div class="surah-row ${full ? "memorized" : ""}">
          <div class="surah-left">
            <span class="surah-name">${num}. ${escHtml(name)}</span>
            <span class="surah-meta">Juz ${juz} · ${done} / ${total} Ayahs</span>
          </div>
          <div class="surah-right">
            <span class="surah-ar">${escHtml(ar)}</span>
            <button type="button" class="btn-mini" data-toggle-surah="${num}" data-total="${total}">
              ${full ? "Hafiz ✓" : "Mark Full"}
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  // =========================================================================
  // TAB 4: PILLARS (ZAKAT, FASTING & HAJJ SAVING SIMULATOR)
  // =========================================================================
  function renderPillarsTab() {
    const p = state.pillars;
    document.querySelectorAll(".curr-btn").forEach((b) => {
      b.classList.toggle("active", b.dataset.curr === p.currency);
    });

    const z = p.zakat;
    const setVal = (id, v) => {
      const el = document.getElementById(id);
      if (el && document.activeElement !== el) el.value = v;
    };
    setVal("z-nisab-basis", z.nisabBasis);
    setVal("z-gold-price", z.goldPricePerGram);
    setVal("z-silver-price", z.silverPricePerGram);
    setVal("z-cash", z.cash);
    setVal("z-gold-g", z.goldGrams);
    setVal("z-silver-g", z.silverGrams);
    setVal("z-invest", z.investments);
    setVal("z-stock", z.businessStock);
    setVal("z-recv", z.receivables);
    setVal("z-debt", z.debtsDue);

    computeZakatOutput();

    const f = p.fasting;
    document.getElementById("fast-ramadan-count").textContent = `${f.ramadanDays} / 30`;
    document.getElementById("fast-shawwal-count").textContent = `${f.shawwalDays} / 6`;
    const loggedDates = Object.entries(f.log || {}).sort((a, b) => (a[0] < b[0] ? 1 : -1));
    document.getElementById("fast-year-total").textContent = `${loggedDates.length} Fast${loggedDates.length === 1 ? "" : "s"} Logged`;

    const fastList = document.getElementById("fast-recent-list");
    fastList.innerHTML = loggedDates.slice(0, 14).map(([iso, type]) => `
      <span class="fast-chip">
        ${fmtShortDate(iso)} · ${escHtml(FAST_LABELS[type] || type)}
        <button type="button" data-del-fast="${iso}" aria-label="Remove fast">&times;</button>
      </span>
    `).join("");

    const hj = p.hajj;
    setVal("h-target", hj.targetCost);
    setVal("h-saved", hj.currentSaved);
    setVal("h-monthly", hj.monthlySaving);
    computeHajjOutput();
  }

  function computeZakatOutput() {
    const z = state.pillars.zakat;
    const goldVal = (Number(z.goldGrams) || 0) * (Number(z.goldPricePerGram) || 0);
    const silverVal = (Number(z.silverGrams) || 0) * (Number(z.silverPricePerGram) || 0);
    const totalAssets =
      (Number(z.cash) || 0) + goldVal + silverVal +
      (Number(z.investments) || 0) + (Number(z.businessStock) || 0) + (Number(z.receivables) || 0);
    const net = Math.max(0, totalAssets - (Number(z.debtsDue) || 0));
    const nisab = z.nisabBasis === "gold"
      ? 85 * (Number(z.goldPricePerGram) || 0)
      : 595 * (Number(z.silverPricePerGram) || 0);
    const due = nisab > 0 && net >= nisab ? net * 0.025 : 0;

    document.getElementById("z-out-net").textContent = fmtMoney(net);
    document.getElementById("z-out-nisab").textContent = fmtMoney(nisab);
    document.getElementById("z-out-status").textContent = nisab <= 0 ? "Set Gold/Silver Rate" : (net >= nisab ? "Zakat Due" : "Below Nisab");
    document.getElementById("z-out-due").textContent = fmtMoney(due);
  }

  function computeHajjOutput() {
    const hj = state.pillars.hajj;
    const target = Math.max(0, Number(hj.targetCost) || 0);
    const saved = Math.max(0, Number(hj.currentSaved) || 0);
    const monthly = Math.max(0, Number(hj.monthlySaving) || 0);
    const rem = Math.max(0, target - saved);
    const pct = target > 0 ? Math.min(100, (saved / target) * 100) : 0;

    document.getElementById("h-out-pct").textContent = `${pct.toFixed(1)}%`;
    document.getElementById("h-progress-fill").style.width = `${pct}%`;
    document.getElementById("h-out-rem").textContent = fmtMoney(rem);

    let eta = "Set monthly saving";
    if (target > 0 && rem === 0) {
      eta = "Goal Reached — Alhamdulillah!";
    } else if (monthly > 0 && rem > 0) {
      const months = Math.ceil(rem / monthly);
      const d = new Date();
      d.setMonth(d.getMonth() + months);
      eta = `${MONTHS[d.getMonth()]} ${d.getFullYear()} (${months} mo)`;
    }
    document.getElementById("h-out-eta").textContent = eta;
  }

  // =========================================================================
  // SETTINGS MODAL (MASJID TIMES + JSON BACKUP)
  // =========================================================================
  function renderSettingsModal() {
    document.getElementById("input-masjid-name").value = state.masjidName;
    const rows = [
      ["fajr", "Fajr"], ["sunrise", "Sunrise"], ["dhuhr", "Dhuhr"],
      ["asr", "Asr"], ["maghrib", "Maghrib"], ["isha", "Isha"], ["jumuah", "Jumu'ah"]
    ];
    document.getElementById("masjid-times-form").innerHTML = `
      <div class="masjid-head"><span>Prayer</span><span>Adhan</span><span>Jama'ah</span></div>
      ${rows.map(([key, label]) => `
        <div class="masjid-row">
          <span class="masjid-row-label">${label}</span>
          <input type="time" data-mkey="${key}" data-mtype="adhan" value="${escHtml(state.masjidTimes[key].adhan)}" />
          <input type="time" data-mkey="${key}" data-mtype="jamaah" value="${escHtml(state.masjidTimes[key].jamaah)}" ${key === "sunrise" ? "disabled" : ""} />
        </div>
      `).join("")}
    `;
    const meta = document.getElementById("backup-meta");
    meta.textContent = state.lastBackupISO
      ? `Last JSON backup: ${state.lastBackupISO}. Export regularly so a full year of Hifz logs is never lost.`
      : "No JSON backup exported yet. Export a copy periodically to restore on any device.";
  }

  // =========================================================================
  // NAVIGATION & EVENTS
  // =========================================================================
  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${tabName}`));
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function bindEvents() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    const modal = document.getElementById("settings-modal");
    document.getElementById("btn-open-settings").addEventListener("click", () => {
      renderSettingsModal();
      modal.classList.remove("hidden");
    });
    document.getElementById("btn-close-settings").addEventListener("click", () => modal.classList.add("hidden"));
    modal.addEventListener("click", (e) => { if (e.target === modal) modal.classList.add("hidden"); });

    // Tab 1: Fard + Tahajjud Strip
    document.getElementById("fard-strip").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-salah]");
      if (!btn) return;
      const key = btn.dataset.salah;
      const today = todayISO();
      if (!state.salahLog[today]) state.salahLog[today] = {};
      state.salahLog[today][key] = !state.salahLog[today][key];
      saveState();
      renderSalahTab();
      if (state.salahLog[today][key] && navigator.vibrate) navigator.vibrate(25);
    });

    // Tab 1: Adhkar Switcher & Counter
    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeAdhkarCat = btn.dataset.adhkar;
        manualAdhkarSelected = true;
        renderAdhkarSection();
      });
    });

    document.getElementById("adhkar-list").addEventListener("click", (e) => {
      const card = e.target.closest(".dhikr-card");
      if (!card) return;
      const id = card.dataset.dhikrId;
      const target = Number(card.dataset.target) || 1;
      const cur = Number(state.adhkarCounts[id] || 0);
      if (cur < target) {
        state.adhkarCounts[id] = cur + 1;
        saveState();
        renderAdhkarSection();
        if (navigator.vibrate) navigator.vibrate(cur + 1 === target ? [40, 40, 40] : 15);
      }
    });

    document.getElementById("btn-reset-adhkar-cat").addEventListener("click", () => {
      (ADHKAR[activeAdhkarCat] || []).forEach((it) => { state.adhkarCounts[it.id] = 0; });
      saveState();
      renderAdhkarSection();
      showToast("Counts reset for this section.");
    });

    // Tab 2: Hadith Drawer & Search
    document.getElementById("btn-toggle-hadith-drawer").addEventListener("click", (e) => {
      const dr = document.getElementById("hadith-drawer");
      const opening = dr.classList.contains("hidden");
      dr.classList.toggle("hidden", !opening);
      e.target.textContent = opening ? "Hide Library" : "Open Library";
    });
    document.getElementById("hadith-search").addEventListener("input", renderHadithBrowseList);
    document.getElementById("hadith-cat-filter").addEventListener("change", renderHadithBrowseList);

    // Tab 3: Hifz 3-Day Window Selector & Actions
    document.getElementById("hifz-date-strip").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-hifz-date]");
      if (!btn) return;
      selectedHifzDate = btn.dataset.hifzDate;
      renderHifzTab();
    });

    document.getElementById("hifz-pending-banner").addEventListener("click", (e) => {
      if (e.target.id !== "btn-confirm-pending-missed") return;
      const pending = getUnloggedPendingDates();
      applyMissedDatesAdaptation(pending);
      renderHifzTab();
    });

    document.getElementById("hifz-day-card").addEventListener("click", (e) => {
      const h = state.hifz365;
      const t = todayISO();

      if (e.target.id === "btn-complete-recovery") {
        const iso = e.target.dataset.logDate;
        if (diffDaysISO(iso, t) > RETRO_WINDOW_DAYS) return;
        h.logs[iso] = { status: "recovery", summary: "Sabqi + Manzil Recovery Completed", ts: Date.now() };
        h.recoveryDaysLeft = Math.max(0, h.recoveryDaysLeft - 1);
        if (h.recoveryDaysLeft === 0) h.recoveryReason = "";
        state.hifz.manzilCursor += 2;
        state.hifz.lastManzilDate = iso;
        saveState();
        renderHifzTab();
        showToast("Recovery revision logged — Alhamdulillah!");
        return;
      }

      if (e.target.id === "btn-complete-hifz-day") {
        const iso = e.target.dataset.logDate;
        const mode = e.target.dataset.mode;
        if (diffDaysISO(iso, t) > RETRO_WINDOW_DAYS) return;

        if (mode === "consolidation") {
          state.hifz.manzilCursor += 2;
          state.hifz.lastManzilDate = iso;
          h.logs[iso] = {
            status: "done",
            mode: "consolidation",
            summary: "Friday Consolidation & Manzil",
            ts: Date.now()
          };
          saveState();
          renderHifzTab();
          showToast("Alhamdulillah! Friday Consolidation logged.");
          return;
        }

        const slotIdx = Number(e.target.dataset.slotIdx);
        const slot = SABAQ_SLOTS[slotIdx];
        if (!slot) return;

        const segs = getUnmemorizedSegments(slot.segments);
        const appliedSegs = segs.length ? segs : slot.segments;
        const summary = formatSegmentsLabel(appliedSegs);
        const prevCursor = h.sabaqCursor;
        const prevSurahSnapshot = {};

        appliedSegs.forEach((seg) => {
          prevSurahSnapshot[seg.surah] = Number(state.hifz.surahProgress[seg.surah] || 0);
          state.hifz.surahProgress[seg.surah] = Math.max(prevSurahSnapshot[seg.surah], seg.to);
        });
        state.hifz.recentLogs.push({ date: iso, summary });
        if (state.hifz.recentLogs.length > 60) state.hifz.recentLogs = state.hifz.recentLogs.slice(-60);

        state.hifz.manzilCursor += 2;
        state.hifz.lastManzilDate = iso;
        h.logs[iso] = {
          status: "done",
          mode: "sabaq",
          slotNum: slot.slotNum,
          prevCursor,
          summary,
          prevSurahSnapshot,
          ts: Date.now()
        };
        h.sabaqCursor = Math.min(TOTAL_SABAQ_SLOTS, slotIdx + 1);
        saveState();
        renderHifzTab();
        showToast(`Alhamdulillah! Sabaq #${slot.slotNum} logged.`);
        return;
      }

      if (e.target.id === "btn-mark-hifz-missed") {
        const iso = e.target.dataset.missDate;
        if (diffDaysISO(iso, t) > RETRO_WINDOW_DAYS) return;
        applyMissedDatesAdaptation([iso]);
        renderHifzTab();
        return;
      }

      if (e.target.id === "btn-undo-hifz-day") {
        const iso = e.target.dataset.undoDate;
        if (diffDaysISO(iso, t) > RETRO_WINDOW_DAYS) return;
        const old = h.logs[iso];
        if (!old) return;
        if (old.status === "done" && old.mode === "sabaq") {
          h.sabaqCursor = Number.isInteger(old.prevCursor) ? old.prevCursor : Math.max(0, h.sabaqCursor - 1);
          if (old.prevSurahSnapshot) {
            Object.entries(old.prevSurahSnapshot).forEach(([sNum, prevVal]) => {
              state.hifz.surahProgress[sNum] = prevVal;
            });
          }
          state.hifz.recentLogs = state.hifz.recentLogs.filter((l) => l.date !== iso);
        } else if (old.status === "recovery") {
          h.recoveryDaysLeft += 1;
        }
        delete h.logs[iso];
        h.resolvedMissDates = h.resolvedMissDates.filter((d) => d !== iso);
        saveState();
        renderHifzTab();
        showToast(`Undid ${fmtShortDate(iso)} entry.`);
      }
    });

    document.getElementById("surah-search").addEventListener("input", renderSurahList);
    document.getElementById("surah-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-toggle-surah]");
      if (!btn) return;
      const num = Number(btn.dataset.toggleSurah);
      const total = Number(btn.dataset.total);
      const cur = Number(state.hifz.surahProgress[num] || 0);
      state.hifz.surahProgress[num] = cur >= total ? 0 : total;
      saveState();
      renderHifzTab();
    });

    // Tab 4: Pillars (Currency, Zakat, Fasting, Hajj)
    document.querySelectorAll(".curr-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        state.pillars.currency = btn.dataset.curr;
        saveState();
        renderPillarsTab();
      });
    });

    const zakatBindings = [
      ["z-nisab-basis", "nisabBasis", false],
      ["z-gold-price", "goldPricePerGram", true],
      ["z-silver-price", "silverPricePerGram", true],
      ["z-cash", "cash", true],
      ["z-gold-g", "goldGrams", true],
      ["z-silver-g", "silverGrams", true],
      ["z-invest", "investments", true],
      ["z-stock", "businessStock", true],
      ["z-recv", "receivables", true],
      ["z-debt", "debtsDue", true]
    ];
    zakatBindings.forEach(([id, key, isNum]) => {
      const el = document.getElementById(id);
      el.addEventListener(isNum ? "input" : "change", () => {
        state.pillars.zakat[key] = isNum ? (Number(el.value) || 0) : el.value;
        saveState();
        computeZakatOutput();
      });
    });

    document.getElementById("btn-ramadan-minus").addEventListener("click", () => {
      state.pillars.fasting.ramadanDays = Math.max(0, state.pillars.fasting.ramadanDays - 1);
      saveState(); renderPillarsTab();
    });
    document.getElementById("btn-ramadan-plus").addEventListener("click", () => {
      state.pillars.fasting.ramadanDays = Math.min(30, state.pillars.fasting.ramadanDays + 1);
      saveState(); renderPillarsTab();
    });
    document.getElementById("btn-shawwal-minus").addEventListener("click", () => {
      state.pillars.fasting.shawwalDays = Math.max(0, state.pillars.fasting.shawwalDays - 1);
      saveState(); renderPillarsTab();
    });
    document.getElementById("btn-shawwal-plus").addEventListener("click", () => {
      state.pillars.fasting.shawwalDays = Math.min(6, state.pillars.fasting.shawwalDays + 1);
      saveState(); renderPillarsTab();
    });

    document.getElementById("btn-log-fast-today").addEventListener("click", () => {
      const type = document.getElementById("fast-today-type").value;
      const t = todayISO();
      state.pillars.fasting.log[t] = type;
      if (type === "ramadan") state.pillars.fasting.ramadanDays = Math.min(30, state.pillars.fasting.ramadanDays + 1);
      if (type === "shawwal") state.pillars.fasting.shawwalDays = Math.min(6, state.pillars.fasting.shawwalDays + 1);
      saveState();
      renderPillarsTab();
      showToast(`Fast logged for ${fmtShortDate(t)} — Taqabbalallahu minna wa minkum.`);
    });

    document.getElementById("fast-recent-list").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-del-fast]");
      if (!btn) return;
      delete state.pillars.fasting.log[btn.dataset.delFast];
      saveState();
      renderPillarsTab();
    });

    [["h-target", "targetCost"], ["h-saved", "currentSaved"], ["h-monthly", "monthlySaving"]].forEach(([id, key]) => {
      const el = document.getElementById(id);
      el.addEventListener("input", () => {
        state.pillars.hajj[key] = Number(el.value) || 0;
        saveState();
        computeHajjOutput();
      });
    });

    document.getElementById("btn-hajj-add").addEventListener("click", () => {
      const inp = document.getElementById("h-add-amount");
      const add = Number(inp.value) || 0;
      if (add <= 0) return;
      state.pillars.hajj.currentSaved = (Number(state.pillars.hajj.currentSaved) || 0) + add;
      inp.value = "";
      saveState();
      renderPillarsTab();
      showToast(`Added ${fmtMoney(add)} to Hajj savings.`);
    });

    // Settings: Masjid Save & JSON Backup/Import
    document.getElementById("btn-save-masjid").addEventListener("click", () => {
      const nameVal = document.getElementById("input-masjid-name").value.trim();
      if (nameVal) state.masjidName = nameVal;
      document.querySelectorAll("#masjid-times-form input[data-mkey]").forEach((inp) => {
        const k = inp.dataset.mkey;
        const type = inp.dataset.mtype;
        if (inp.value && state.masjidTimes[k]) {
          state.masjidTimes[k][type] = inp.value;
          if (k === "sunrise") state.masjidTimes.sunrise.jamaah = inp.value;
        }
      });
      saveState();
      renderSalahTab();
      modal.classList.add("hidden");
      showToast("Masjid times saved.");
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      state.lastBackupISO = todayISO();
      saveState();
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sirat-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      renderSettingsModal();
      showToast("JSON backup downloaded.");
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && [1, 2, 3].includes(parsed.schemaVersion)) {
            state = sanitizeState(parsed);
            saveState();
            renderAll();
            modal.classList.add("hidden");
            showToast("Backup restored safely!");
          } else {
            showToast("Unrecognized Sirat backup file.");
          }
        } catch (_) {
          showToast("Invalid JSON file.");
        }
        e.target.value = "";
      };
      reader.readAsText(file);
    });

    document.addEventListener("visibilitychange", () => {
      if (!document.hidden) {
        renderSalahTab();
        renderHadithTab();
        renderHifzTab();
      }
    });
  }

  function renderAll() {
    renderSalahTab();
    renderHadithTab();
    renderHifzTab();
    renderPillarsTab();
  }

  bindEvents();
  renderAll();
  setInterval(renderSalahTab, 60000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
