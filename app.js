(() => {
  "use strict";

  const STORAGE_KEY = "siratMuslim_v1_state";
  const BACKUP_KEY = "siratMuslim_v1_backup";
  const SCHEMA_VERSION = 2;
  const TOTAL_QURAN_AYAHS = 6236;
  const DOW_FULL = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

  // [num, name, arabic, ayahs, juz]
  const SURAHS = [[1, "Al-Fatihah", "الفاتحة", 7, 1], [2, "Al-Baqarah", "البقرة", 286, 1], [3, "Ali 'Imran", "آل عمران", 200, 3], [4, "An-Nisa", "النساء", 176, 4], [5, "Al-Ma'idah", "المائدة", 120, 6], [6, "Al-An'am", "الأنعام", 165, 7], [7, "Al-A'raf", "الأعراف", 206, 8], [8, "Al-Anfal", "الأنفال", 75, 9], [9, "At-Tawbah", "التوبة", 129, 10], [10, "Yunus", "يونس", 109, 11], [11, "Hud", "هود", 123, 11], [12, "Yusuf", "يوسف", 111, 12], [13, "Ar-Ra'd", "الرعد", 43, 13], [14, "Ibrahim", "إبراهيم", 52, 13], [15, "Al-Hijr", "الحجر", 99, 14], [16, "An-Nahl", "النحل", 128, 14], [17, "Al-Isra", "الإسراء", 111, 15], [18, "Al-Kahf", "الكهف", 110, 15], [19, "Maryam", "مريم", 98, 16], [20, "Ta-Ha", "طه", 135, 16], [21, "Al-Anbiya", "الأنبياء", 112, 17], [22, "Al-Hajj", "الحج", 78, 17], [23, "Al-Mu'minun", "المؤمنون", 118, 18], [24, "An-Nur", "النور", 64, 18], [25, "Al-Furqan", "الفرقان", 77, 18], [26, "Ash-Shu'ara", "الشعراء", 227, 19], [27, "An-Naml", "النمل", 93, 19], [28, "Al-Qasas", "القصص", 88, 20], [29, "Al-'Ankabut", "العنكبوت", 69, 20], [30, "Ar-Rum", "الروم", 60, 21], [31, "Luqman", "لقمان", 34, 21], [32, "As-Sajdah", "السجدة", 30, 21], [33, "Al-Ahzab", "الأحزاب", 73, 21], [34, "Saba", "سبأ", 54, 22], [35, "Fatir", "فاطر", 45, 22], [36, "Ya-Sin", "يس", 83, 22], [37, "As-Saffat", "الصافات", 182, 23], [38, "Sad", "ص", 88, 23], [39, "Az-Zumar", "الزمر", 75, 23], [40, "Ghafir", "غافر", 85, 24], [41, "Fussilat", "فصلت", 54, 24], [42, "Ash-Shura", "الشورى", 53, 25], [43, "Az-Zukhruf", "الزخرف", 89, 25], [44, "Ad-Dukhan", "الدخان", 59, 25], [45, "Al-Jathiyah", "الجاثية", 37, 25], [46, "Al-Ahqaf", "الأحقاف", 35, 26], [47, "Muhammad", "محمد", 38, 26], [48, "Al-Fath", "الفتح", 29, 26], [49, "Al-Hujurat", "الحجرات", 18, 26], [50, "Qaf", "ق", 45, 26], [51, "Adh-Dhariyat", "الذاريات", 60, 26], [52, "At-Tur", "الطور", 49, 27], [53, "An-Najm", "النجم", 62, 27], [54, "Al-Qamar", "القمر", 55, 27], [55, "Ar-Rahman", "الرحمن", 78, 27], [56, "Al-Waqi'ah", "الواقعة", 96, 27], [57, "Al-Hadid", "الحديد", 29, 27], [58, "Al-Mujadila", "المجادلة", 22, 28], [59, "Al-Hashr", "الحشر", 24, 28], [60, "Al-Mumtahanah", "الممتحنة", 13, 28], [61, "As-Saf", "الصف", 14, 28], [62, "Al-Jumu'ah", "الجمعة", 11, 28], [63, "Al-Munafiqun", "المنافقون", 11, 28], [64, "At-Taghabun", "التغابن", 18, 28], [65, "At-Talaq", "الطلاق", 12, 28], [66, "At-Tahrim", "التحريم", 12, 28], [67, "Al-Mulk", "الملك", 30, 29], [68, "Al-Qalam", "القلم", 52, 29], [69, "Al-Haqqah", "الحاقة", 52, 29], [70, "Al-Ma'arij", "المعارج", 44, 29], [71, "Nuh", "نوح", 28, 29], [72, "Al-Jinn", "الجن", 28, 29], [73, "Al-Muzzammil", "المزمل", 20, 29], [74, "Al-Muddaththir", "المدثر", 56, 29], [75, "Al-Qiyamah", "القيامة", 40, 29], [76, "Al-Insan", "الإنسان", 31, 29], [77, "Al-Mursalat", "المرسلات", 50, 29], [78, "An-Naba", "النبأ", 40, 30], [79, "An-Nazi'at", "النازعات", 46, 30], [80, "'Abasa", "عبس", 42, 30], [81, "At-Takwir", "التكوير", 29, 30], [82, "Al-Infitar", "الانفطار", 19, 30], [83, "Al-Mutaffifin", "المطففين", 36, 30], [84, "Al-Inshiqaq", "الانشقاق", 25, 30], [85, "Al-Buruj", "البروج", 22, 30], [86, "At-Tariq", "الطارق", 17, 30], [87, "Al-A'la", "الأعلى", 19, 30], [88, "Al-Ghashiyah", "الغاشية", 26, 30], [89, "Al-Fajr", "الفجر", 30, 30], [90, "Al-Balad", "البلد", 20, 30], [91, "Ash-Shams", "الشمس", 15, 30], [92, "Al-Layl", "الليل", 21, 30], [93, "Ad-Duha", "الضحى", 11, 30], [94, "Ash-Sharh", "الشرح", 8, 30], [95, "At-Tin", "التين", 8, 30], [96, "Al-'Alaq", "العلق", 19, 30], [97, "Al-Qadr", "القدر", 5, 30], [98, "Al-Bayyinah", "البينة", 8, 30], [99, "Az-Zalzalah", "الزلزلة", 8, 30], [100, "Al-'Adiyat", "العاديات", 11, 30], [101, "Al-Qari'ah", "القارعة", 11, 30], [102, "At-Takathur", "التكاثر", 8, 30], [103, "Al-'Asr", "العصر", 3, 30], [104, "Al-Humazah", "الهمزة", 9, 30], [105, "Al-Fil", "الفيل", 5, 30], [106, "Quraysh", "قريش", 4, 30], [107, "Al-Ma'un", "الماعون", 7, 30], [108, "Al-Kawthar", "الكوثر", 3, 30], [109, "Al-Kafirun", "الكافرون", 6, 30], [110, "An-Nasr", "النصر", 3, 30], [111, "Al-Masad", "المسد", 5, 30], [112, "Al-Ikhlas", "الإخلاص", 4, 30], [113, "Al-Falaq", "الفلق", 5, 30], [114, "An-Nas", "الناس", 6, 30]];

  // 30-Day Rolling Islamic Learning Curriculum (Strictly Qur'an & Authentic Hadith)
  const DAILY_LEARNING = [{"day": 1, "type": "Sahih Hadith · Foundation", "title": "Actions Are Judged Only by Intentions", "body": "Umar ibn al-Khattab (RA) narrated: I heard the Messenger of Allah (ﷺ) say, 'Actions are only by intentions, and every person will have only what they intended. So whoever emigrated for Allah and His Messenger, his emigration is for Allah and His Messenger; and whoever emigrated for worldly gain or to marry a woman, his emigration is for what he emigrated for.'", "action": "Before each prayer, work block, and meal today, pause for 3 seconds and renew your intention purely for Allah.", "ref": "Sahih al-Bukhari 1; Sahih Muslim 1907", "quranLink": ""}, {"day": 2, "type": "Qur'an Story · Prophet Adam (AS)", "title": "Creation of Adam (AS) & The First Repentance", "body": "Allah honored Adam (AS), taught him the names of all things, and commanded the angels to prostrate; Iblis refused out of arrogance. When Adam and Hawwa slipped and ate from the forbidden tree, they did not despair or blame Allah — they immediately turned back with the words Allah taught them: 'Our Lord, we have wronged ourselves, and if You do not forgive us and have mercy upon us, we will surely be among the losers.'", "action": "Read Surah Al-Baqarah 2:30–38 and memorize Adam's du'a of repentance in Al-A'raf 7:23.", "ref": "Qur'an — Al-Baqarah 2:30–38; Al-A'raf 7:11–25", "quranLink": "https://quran.com/2/30-38"}, {"day": 3, "type": "Aqidah · Knowing Allah", "title": "Pure Monotheism (Tawhid) & Ayat al-Kursi", "body": "Allah describes Himself in the greatest verse of the Qur'an as Al-Hayy (The Ever-Living) and Al-Qayyum (The Sustainer of all existence), whom neither drowsiness nor sleep overtakes, who knows what is before creation and behind it, and whose Kursi extends over the heavens and the earth. The Prophet (ﷺ) asked Ubayy ibn Ka'b which verse in the Book of Allah is greatest; when Ubayy answered Ayat al-Kursi, the Prophet (ﷺ) struck his chest and praised his knowledge.", "action": "Read Ayat al-Kursi (2:255) slowly with its meaning after every Fard prayer today.", "ref": "Qur'an — Al-Baqarah 2:255; Al-Ikhlas 112:1–4 · Sahih Muslim 810", "quranLink": "https://quran.com/2/255"}, {"day": 4, "type": "Authentic Story · Sahih Muslim", "title": "The Man Who Killed 99 Souls & Turned Back to Allah", "body": "The Prophet (ﷺ) told of a man who killed ninety-nine people, then a hundredth, yet still asked if repentance existed for him. He was told: 'Who can stand between you and repentance? Leave this land of evil and go to a land where people worship Allah.' He set out sincerely and died halfway there. The angels of mercy and punishment disputed over him; Allah ordered the land of goodness to draw closer and the land of evil to move away, and He forgave him.", "action": "Never think you are too far away to return. Change one habit or environment today that pulls you away from Allah.", "ref": "Sahih al-Bukhari 3470; Sahih Muslim 2766 · Qur'an Az-Zumar 39:53", "quranLink": "https://quran.com/39/53"}, {"day": 5, "type": "Qur'an Story · Prophet Nuh (AS)", "title": "950 Years of Patience & Calling to Allah", "body": "Nuh (AS) called his people night and day, publicly and privately, for 950 years. They put their fingers in their ears and mocked him while he built the Ark by Allah's command. When the flood rose like mountains, Allah saved Nuh and the believers aboard the ship, proving that truth is measured by obedience to Allah, not by the size of the crowd.", "action": "Read Surah Nuh (71) today — it is only 28 short verses and teaches patience and the power of Istighfar (71:10–12).", "ref": "Qur'an — Surah Nuh 71:1–28; Hud 11:25–49; Al-'Ankabut 29:14", "quranLink": "https://quran.com/71"}, {"day": 6, "type": "Sahih Hadith · The Heart of Salah", "title": "How Five Daily Prayers Wash Away Sins", "body": "Abu Hurairah (RA) narrated that the Prophet (ﷺ) asked: 'What do you think if there were a river by the door of one of you in which he bathes five times a day — would any dirt remain on him?' They said, 'No dirt would remain.' He said: 'That is the likeness of the five daily prayers; Allah wipes away sins through them.'", "action": "Guard every single Fard prayer on time today and slow down your Ruku' and Sujood so your limbs settle calmly.", "ref": "Sahih al-Bukhari 528; Sahih Muslim 667", "quranLink": ""}, {"day": 7, "type": "Qur'an Story · Prophet Ibrahim (AS)", "title": "Unshakable Trust in Allah & Building the Ka'bah", "body": "Ibrahim (AS) stood alone against idolatry, reasoned calmly with his father and people, and trusted Allah completely when thrown into the fire — and Allah commanded: 'O fire, be coolness and safety upon Ibrahim.' Later, together with his son Isma'il (AS), he raised the foundations of the Sacred House in Makkah while supplicating: 'Our Lord, accept this from us. Indeed, You are the Hearing, the Knowing.'", "action": "Read Al-Anbiya 21:51–70 and recite Ibrahim's du'a from Al-Baqarah 2:127–128.", "ref": "Qur'an — Al-Anbiya 21:51–70; Al-Baqarah 2:124–129; Ibrahim 14:40", "quranLink": "https://quran.com/21/51-70"}, {"day": 8, "type": "Authentic Story · Sahih al-Bukhari", "title": "The Three Men Trapped in the Cave", "body": "Three travelers took shelter in a cave when a massive boulder rolled down and sealed the entrance. Knowing only Allah could save them, each appealed to Allah through his most sincere deed done solely for His sake: one's extreme devotion to his elderly parents, one's restraint from sin out of fear of Allah when he had full power, and one's honesty in investing and returning a laborer's unpaid wage multiplied into livestock. With each sincere deed, the rock shifted until they walked out free.", "action": "Build a 'secret deed' between you and Allah alone — whether honoring your parents, lowering your gaze, or giving quiet charity.", "ref": "Sahih al-Bukhari 2272; Sahih Muslim 2743", "quranLink": ""}, {"day": 9, "type": "Seerah · Sahih al-Bukhari", "title": "The First Revelation in the Cave of Hira", "body": "Aisha (RA) narrated how revelation began for the Prophet Muhammad (ﷺ) through true dreams, then solitude in Cave Hira. Angel Jibril came to him and commanded: 'Read (Iqra).' He replied, 'I cannot read.' Jibril embraced him firmly three times and revealed the opening five verses of Surah Al-'Alaq: 'Read in the name of your Lord who created.' Trembling, he returned to Khadijah (RA), who comforted him by reminding him of his noble character: keeping family ties, helping the weak, honoring guests, and supporting truth.", "action": "Read Surah Al-'Alaq 96:1–5 and reflect on how Islam began with reading, knowledge, and noble character.", "ref": "Sahih al-Bukhari 3; Sahih Muslim 160 · Qur'an Al-'Alaq 96:1–5", "quranLink": "https://quran.com/96/1-5"}, {"day": 10, "type": "Qur'an Story · Prophet Yusuf (AS)", "title": "Betrayal, Temptation, Prison & Forgiveness", "body": "Thrown into a well by his brothers, sold into slavery, falsely accused after refusing sin with the words 'I seek refuge in Allah' (Ma'adhAllah), and imprisoned for years — Yusuf (AS) remained faithful and patient. Allah elevated him to leadership over Egypt, reunited him with his father Ya'qub (AS), and Yusuf forgave his brothers completely: 'No blame will there be upon you today. May Allah forgive you.'", "action": "Read the opening or closing pages of Surah Yusuf (12) — Allah calls it 'the best of stories' (12:3).", "ref": "Qur'an — Surah Yusuf 12:1–111", "quranLink": "https://quran.com/12"}, {"day": 11, "type": "Sahih Hadith · Protecting Character", "title": "The Seven Shaded Under Allah's Throne", "body": "The Prophet (ﷺ) said: 'Seven people will be shaded by Allah under His shade on the Day when there will be no shade except His: a just ruler; a youth who grew up in the worship of Allah; a man whose heart is attached to the Masjids; two men who love each other for Allah's sake; a man tempted by a woman of status and beauty who says, Indeed I fear Allah; a man who gives charity so secretly his left hand does not know what his right hand gave; and a man who remembers Allah in privacy and his eyes overflow with tears.'", "action": "You are in your youth right now — aim directly for the youth in worship, attachment to your Masjid, and private remembrance of Allah.", "ref": "Sahih al-Bukhari 660; Sahih Muslim 1031", "quranLink": ""}, {"day": 12, "type": "Qur'an Story · Prophet Musa (AS)", "title": "Facing Pharaoh & Parting the Sea", "body": "Protected by Allah as a baby in Pharaoh's own palace, Musa (AS) was later sent to the most arrogant tyrant on earth with the reassurance: 'Fear not. Indeed, I am with you both; I hear and I see.' When trapped between Pharaoh's army and the Red Sea, his people panicked, but Musa (AS) declared: 'No! Indeed, with me is my Lord; He will guide me.' Allah parted the sea and saved the believers.", "action": "Read Surah Ash-Shu'ara 26:52–68 and memorize Musa's short du'a from Al-Qasas 28:24: 'Rabbi inni lima anzalta ilayya min khayrin faqir.'", "ref": "Qur'an — Ta-Ha 20:9–79; Ash-Shu'ara 26:52–68; Al-Qasas 28:24", "quranLink": "https://quran.com/26/52-68"}, {"day": 13, "type": "Sahih Hadith · Mercy & Everyday Deeds", "title": "The Thirsty Dog & Never Belittling Small Good", "body": "The Prophet (ﷺ) narrated that a man walking on a scorching day climbed down a well to drink, then saw a dog panting and eating mud from extreme thirst. He climbed back down, filled his shoe with water, and gave the dog a drink — so Allah appreciated his deed and forgave him. When asked if there is reward in serving animals, the Prophet (ﷺ) replied: 'In every living creature with a moist liver there is reward.'", "action": "Show deliberate kindness to a person or creature today, and remember the Hadith: 'Do not belittle any good deed, even meeting your brother with a cheerful face.' (Muslim 2626)", "ref": "Sahih al-Bukhari 2363, 6009; Sahih Muslim 2244, 2626", "quranLink": ""}, {"day": 14, "type": "Qur'an Story · The People of the Cave (Al-Kahf)", "title": "Youths Who Protected Their Faith", "body": "A small group of young believers refused to worship idols alongside their society and sought refuge in a cave praying: 'Our Lord, grant us from Yourself mercy and prepare for us from our affair right guidance.' Allah placed them in sleep for 309 years and woke them as a clear sign that His promise of resurrection is true.", "action": "Read Surah Al-Kahf 18:9–26 (and make Surah Al-Kahf your weekly Friday habit).", "ref": "Qur'an — Al-Kahf 18:9–26 · Sahih Muslim 809", "quranLink": "https://quran.com/18/9-26"}, {"day": 15, "type": "Seerah · Sahih Muslim", "title": "Al-Isra wal-Mi'raj & The Gift of Five Prayers", "body": "In a single night, the Prophet (ﷺ) was taken from Masjid al-Haram in Makkah to Masjid al-Aqsa in Jerusalem, led the prophets in prayer, and ascended through the seven heavens where he met Adam, Isa, Yahya, Yusuf, Idris, Harun, Musa, and Ibrahim (peace be upon them all). Above the heavens, Allah directly enjoined the five daily prayers — fifty in reward, five in performance — making Salah the only pillar revealed directly above the heavens without an intermediary.", "action": "Read Surah Al-Isra 17:1 and approach your next prayer knowing it is your direct ascent to Allah.", "ref": "Qur'an — Al-Isra 17:1; An-Najm 53:1–18 · Sahih al-Bukhari 349; Sahih Muslim 162", "quranLink": "https://quran.com/17/1"}, {"day": 16, "type": "Qur'an Story · Prophet Ayyub (AS) & Yunus (AS)", "title": "Calling Upon Allah in Hardship & Distress", "body": "When Prophet Ayyub (AS) was tested with severe illness and loss, he called out with dignity: 'Indeed, adversity has touched me, and You are the Most Merciful of the merciful' — and Allah healed him and restored double. When Yunus (AS) was inside the darkness of the whale, he called out: 'La ilaha illa Anta, subhanaka, inni kuntu minaz-zalimin' — and Allah answered him and declared: 'Thus do We save the believers.'", "action": "Memorize the Du'a of Yunus (21:87) — the Prophet (ﷺ) said no Muslim supplicates with it for anything except that Allah answers him (Tirmidhi 3505, Sahih).", "ref": "Qur'an — Al-Anbiya 21:83–88 · Jami' at-Tirmidhi 3505 (Sahih)", "quranLink": "https://quran.com/21/83-88"}, {"day": 17, "type": "Sahih Hadith · Rights of Parents", "title": "Who Deserves Your Best Companionship?", "body": "A man came to the Messenger of Allah (ﷺ) and asked: 'Who among the people is most deserving of my good companionship?' He said, 'Your mother.' The man asked, 'Then who?' He said, 'Your mother.' The man asked, 'Then who?' He said, 'Your mother.' The man asked, 'Then who?' He said, 'Your father.' And in the Qur'an, Allah pairs serving Him directly with kindness and humility toward both parents.", "action": "Do one concrete act of service or speak warmly to both your mother and father today, and pray: 'Rabbir-hamhuma kama rabbayani saghira' (17:24).", "ref": "Sahih al-Bukhari 5971; Sahih Muslim 2548 · Qur'an Al-Isra 17:23–24", "quranLink": "https://quran.com/17/23-24"}, {"day": 18, "type": "Qur'an Story · Prophet Sulayman (AS) & Dawud (AS)", "title": "Gratitude in Power & Remembering Allah", "body": "Allah granted Dawud (AS) wisdom, iron softened in his hands, and mountains singing Allah's praise with him; and granted Sulayman (AS) command over the wind, jinn, and speech of birds and ants. Yet when Sulayman smiled at the tiny ant warning its colony, he did not boast — he immediately turned in humility: 'My Lord, enable me to be grateful for Your favor which You have bestowed upon me and upon my parents.'", "action": "Read An-Naml 27:15–19 and say Alhamdulillah for 3 specific blessings Allah gave you today.", "ref": "Qur'an — An-Naml 27:15–44; Saba 34:10–13", "quranLink": "https://quran.com/27/15-19"}, {"day": 19, "type": "Sahih Hadith · Controlling Anger & Speech", "title": "True Strength & Guarding the Tongue", "body": "The Prophet (ﷺ) said: 'The strong person is not the one who overcomes people by physical strength; rather, the strong person is the one who controls himself when angry.' And when a man asked him for brief counsel, he repeated three times: 'Do not become angry.' He also guaranteed Paradise for the one who guards what is between his jaws (his tongue) and what is between his legs (chastity).", "action": "Catch yourself before speaking in irritation or gossip today. Choose silence or a kind word.", "ref": "Sahih al-Bukhari 6114, 6116, 6474; Sahih Muslim 2609", "quranLink": ""}, {"day": 20, "type": "Qur'an Story · Maryam (AS) & Prophet Isa (AS)", "title": "Devotion, Miraculous Birth & True Message of Isa (AS)", "body": "Maryam (AS) was chosen and purified by Allah above the women of the worlds. When Allah decreed the miraculous birth of Isa (AS) without a father, Isa spoke from the cradle by Allah's permission: 'Indeed, I am the servant of Allah. He has given me the Scripture and made me a prophet, and made me blessed wherever I am, and enjoined upon me prayer and zakah as long as I remain alive, and dutiful to my mother.'", "action": "Read Surah Maryam 19:16–36 today to witness the beauty and clarity of Allah's revelation.", "ref": "Qur'an — Maryam 19:16–36; Ali 'Imran 3:42–55", "quranLink": "https://quran.com/19/16-36"}, {"day": 21, "type": "Seerah · Sahih al-Bukhari", "title": "The Hijrah & 'Do Not Grieve; Allah Is With Us'", "body": "When Quraysh plotted to kill the Prophet (ﷺ), he migrated from Makkah to Madinah with Abu Bakr (RA). Hiding inside Cave Thawr while trackers stood right above the entrance, Abu Bakr whispered that if one of them looked down at his feet he would see them. The Prophet (ﷺ) replied calmly: 'O Abu Bakr, what do you think of two when Allah is the third with them?' Allah recorded that moment forever in the Qur'an.", "action": "Read At-Tawbah 9:40 and place full reliance (Tawakkul) in Allah over whatever stresses you today.", "ref": "Qur'an — At-Tawbah 9:40 · Sahih al-Bukhari 3653, 3905; Sahih Muslim 2381", "quranLink": "https://quran.com/9/40"}, {"day": 22, "type": "Qur'an Wisdom · Surah Luqman", "title": "Luqman's Timeless Advice to His Son", "body": "Allah preserved Luqman's advice as a complete blueprint for a Muslim's character: never associate partners with Allah; honor your parents; know that Allah sees even a mustard seed hidden inside a rock; establish prayer; enjoin good and forbid wrong; be patient over whatever befalls you; never walk proudly or turn your cheek in arrogance; walk moderately and lower your voice.", "action": "Read Surah Luqman 31:12–19 today — 8 verses covering creed, worship, patience, and humility.", "ref": "Qur'an — Luqman 31:12–19", "quranLink": "https://quran.com/31/12-19"}, {"day": 23, "type": "Sahih Hadith · Qadr & Resilience", "title": "The Amazing Affair of the Believer", "body": "The Prophet (ﷺ) said: 'Wondrous is the affair of the believer, for all of his affair is good — and that is for no one except the believer. If something joyful happens to him, he is grateful (Shukr), and that is good for him; and if hardship strikes him, he is patient (Sabr), and that is good for him.' And in another narration: 'The strong believer is better and more beloved to Allah than the weak believer, while there is good in both. Strive for what benefits you, seek help from Allah, and do not feel helpless.'", "action": "When a setback hits, say 'Qaddarallahu wa ma sha'a fa'al' (Allah decreed and what He willed He did — Muslim 2664) instead of 'If only...'", "ref": "Sahih Muslim 2999, 2664", "quranLink": ""}, {"day": 24, "type": "Qur'an Story · The Boy & The King (Al-Buruj)", "title": "Courage & Unwavering Faith in Sahih Muslim", "body": "The Prophet (ﷺ) narrated the full story behind Surah Al-Buruj: a young boy learned pure Tawhid, healed the blind and sick by Allah's leave, and stood firm before a tyrannical king. When the king tried throwing him from a mountain and drowning him at sea, Allah saved him each time. Even when martyred in front of the crowd after saying 'In the Name of Allah, Lord of the boy,' the entire nation declared faith in Allah.", "action": "Read Surah Al-Buruj (85:1–11) and remember that courage in truth outlives every tyrant.", "ref": "Sahih Muslim 3005 · Qur'an Al-Buruj 85:1–11", "quranLink": "https://quran.com/85/1-11"}, {"day": 25, "type": "Fiqh · Fasting & Charity (Zakah / Sadaqah)", "title": "How Charity Increases Wealth & Fasting Shields the Soul", "body": "The Prophet (ﷺ) swore three truths: 'Charity never decreases wealth; Allah only increases a servant in honor when he forgives; and no one humbles himself for Allah except that Allah raises him.' And regarding fasting, Allah says in Hadith Qudsi: 'Every deed of the son of Adam is for him except fasting; it is for Me and I shall reward for it.' Fasting Mondays and Thursdays or the 3 white days (13th, 14th, 15th of the lunar month) is a beloved prophetic Sunnah.", "action": "Give even a small sincere Sadaqah today, or plan to fast next Monday or Thursday if able.", "ref": "Sahih Muslim 2588, 1151; Sahih al-Bukhari 1894, 1981; Jami' at-Tirmidhi 747", "quranLink": ""}, {"day": 26, "type": "Seerah · Sahih al-Bukhari", "title": "The Conquest of Makkah & Prophetic Mercy", "body": "Eight years after being driven out of his homeland, the Prophet (ﷺ) entered Makkah victorious with 10,000 companions — not with pride, but with his head bowed so low in humility toward Allah that his beard nearly touched his saddle. He cleared the 360 idols around the Ka'bah reciting 'Truth has come and falsehood has vanished' (17:81), prayed inside the Ka'bah, and granted broad amnesty to the very city that persecuted him.", "action": "Read Surah An-Nasr (110) — when Allah gives you success, respond with praise and Istighfar, never arrogance.", "ref": "Qur'an — Al-Isra 17:81; An-Nasr 110:1–3 · Sahih al-Bukhari 4287, 4288; Sahih Muslim 1780", "quranLink": "https://quran.com/110"}, {"day": 27, "type": "Aqidah · The Hereafter", "title": "The Day of Judgment, The Scales & Crossing the Sirat", "body": "Allah reminds us that every atom's weight of good and every atom's weight of evil will be seen (Az-Zalzalah 99:7–8). The Prophet (ﷺ) taught that two phrases are light on the tongue, heavy on the Scales (Mizan), and beloved to the Most Merciful: 'Subhanallahi wa bihamdihi, Subhanallahil-'Azim.' And the heaviest thing placed on a believer's Scale on the Day of Resurrection is good character.", "action": "Read Surah Az-Zalzalah (99) and repeat 'Subhanallahi wa bihamdihi, Subhanallahil-'Azim' throughout your commute or walk today.", "ref": "Qur'an — Az-Zalzalah 99:1–8 · Sahih al-Bukhari 6406, 7563; Sunan Abi Dawud 4799 (Sahih)", "quranLink": "https://quran.com/99"}, {"day": 28, "type": "Qur'an · Qualities of Servants of the Most Merciful", "title": "How 'Ibadur-Rahman Walk, Speak & Live", "body": "In Surah Al-Furqan (25:63–77), Allah lists the exact profile of His beloved servants: they walk upon the earth humbly; when addressed harshly they answer with peace; they spend part of the night in prostration and standing; they are balanced in spending (neither wasteful nor stingy); they stay away from shirk, harm, and zina; they do not witness falsehood; and they pray for righteous families.", "action": "Read Surah Al-Furqan 25:63–77 slowly today as a personal self-audit.", "ref": "Qur'an — Al-Furqan 25:63–77", "quranLink": "https://quran.com/25/63-77"}, {"day": 29, "type": "Sahih Hadith · Jannah (Paradise)", "title": "What No Eye Has Seen & Seeing the Face of Allah", "body": "Allah says in Hadith Qudsi: 'I have prepared for My righteous servants what no eye has seen, no ear has heard, and no human heart has ever imagined.' And the greatest blessing of Paradise is when Allah lifts the veil and the people of Jannah look upon the Face of their Lord — nothing given to them will be more beloved than gazing upon Him.", "action": "Ask Allah for Al-Firdaws al-A'la (the highest level of Paradise) in your Sujood today (Sahih al-Bukhari 2790).", "ref": "Qur'an — As-Sajdah 32:17; Yunus 10:26 · Sahih al-Bukhari 3244, 2790; Sahih Muslim 181, 2824", "quranLink": "https://quran.com/32/17"}, {"day": 30, "type": "Seerah · Farewell Sermon & Staying Steadfast", "title": "Holding Fast to the Qur'an & Sunnah", "body": "During the Farewell Pilgrimage at Arafah, Allah completed the religion (Al-Ma'idah 5:3). The Prophet (ﷺ) affirmed the sacredness of every Muslim's life, property, and honor, the equality of all humanity except by Taqwa (piety), kindness to women and family, and left behind clear guidance: 'I have left among you the Book of Allah — if you hold firmly to it, you will never go astray.' And in his counsel to Sufyan ibn Abdullah: 'Say: I believe in Allah — then remain steadfast (Istaqim).'", "action": "Renew your commitment to daily Salah, Adhkar, and Hifz — when you complete Day 30, the cycle gently loops back so every core truth stays alive in your heart.", "ref": "Qur'an — Al-Ma'idah 5:3 · Sahih Muslim 1218, 38; Sahih al-Bukhari 1739", "quranLink": "https://quran.com/5/3"}];

  // Authentic Daily Adhkar (Strictly Qur'an & Sahih Hadith)
  const ADHKAR = {
    morning: [
      {
        id: "m_wake",
        title: "Upon Waking Up",
        target: 1,
        ar: "الْحَمْدُ لِلَّهِ الَّذِي أَحْيَانَا بَعْدَ مَا أَمَاتَنَا وَإِلَيْهِ النُّشُورُ",
        tr: "Alhamdu lillahil-ladhi ahyana ba'da ma amatana wa ilayhin-nushur.",
        en: "All praise is for Allah who gave us life after having taken it from us, and unto Him is the resurrection.",
        src: "Sahih al-Bukhari 6312, 6324; Sahih Muslim 2711"
      },
      {
        id: "m_kursi",
        title: "Ayat al-Kursi (Protection Until Evening)",
        target: 1,
        ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ۚ لَا تَأْخُذُهُ سِنَةٌ وَلَا نَوْمٌ ۚ لَّهُ مَا فِي السَّمَاوَاتِ وَمَا فِي الْأَرْضِ ۗ مَن ذَا الَّذِي يَشْفَعُ عِندَهُ إِلَّا بِإِذْنِهِ ۚ يَعْلَمُ مَا بَيْنَ أَيْدِيهِمْ وَمَا خَلْفَهُمْ ۖ وَلَا يُحِيطُونَ بِشَيْءٍ مِّنْ عِلْمِهِ إِلَّا بِمَا شَاءَ ۚ وَسِعَ كُرْسِيُّهُ السَّمَاوَاتِ وَالْأَرْضَ ۖ وَلَا يَئُودُهُ حِفْظُهُمَا ۚ وَهُوَ الْعَلِيُّ الْعَظِيمُ",
        tr: "Allahu la ilaha illa Huwal-Hayyul-Qayyum...",
        en: "Allah — there is no deity except Him, the Ever-Living, the Sustainer of all existence. Neither drowsiness overtakes Him nor sleep. To Him belongs whatever is in the heavens and whatever is on the earth...",
        src: "Qur'an — Al-Baqarah 2:255 · Narrated by Ubayy ibn Ka'b (Sunan an-Nasa'i al-Kubra / Mustadrak al-Hakim, Sahih)"
      },
      {
        id: "m_quls",
        title: "Al-Ikhlas, Al-Falaq & An-Nas (3× Each)",
        target: 3,
        ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ... / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ... / قُلْ أَعُوذُ بِرَبِّ النَّاسِ ...",
        tr: "Recite Surah Al-Ikhlas (112), Al-Falaq (113), and An-Nas (114) three times each.",
        en: "The Prophet (ﷺ) said: Recite Qul Huwa Allahu Ahad and the two chapters of refuge three times in the morning and evening; they will suffice you against everything.",
        src: "Qur'an 112, 113, 114 · Sunan Abi Dawud 5082; Jami' at-Tirmidhi 3575 (Hasan Sahih)"
      },
      {
        id: "m_sayyid",
        title: "Sayyidul Istighfar (Master Supplication for Forgiveness)",
        target: 1,
        ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ وَأَنَا عَلَى عَهْدِكَ وَوَعْدِكَ مَا اسْتَطَعْتُ أَعُوذُ بِكَ مِنْ شَرِّ مَا صَنَعْتُ أَبُوءُ لَكَ بِنِعْمَتِكَ عَلَيَّ وَأَبُوءُ بِذَنْبِي فَاغْفِرْ لِي فَإِنَّهُ لَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ",
        tr: "Allahumma Anta Rabbi la ilaha illa Anta, khalaqtani wa ana 'abduka, wa ana 'ala 'ahdika wa wa'dika mastata'tu, a'udhu bika min sharri ma sana'tu, abu'u laka bini'matika 'alayya wa abu'u bidhanbi, faghfir li fa innahu la yaghfirudh-dhunuba illa Anta.",
        en: "O Allah, You are my Lord, none has the right to be worshipped except You. You created me and I am Your servant, and I abide by Your covenant and promise as best I can. I seek refuge in You from the evil of what I have done. I acknowledge Your favor upon me and I acknowledge my sin, so forgive me, for none forgives sins except You.",
        src: "Sahih al-Bukhari 6306"
      },
      {
        id: "m_bismillah",
        title: "Protection From All Harm (3×)",
        target: 3,
        ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
        tr: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.",
        en: "In the Name of Allah, with whose Name nothing on earth or in the heavens can cause harm, and He is the All-Hearing, All-Knowing.",
        src: "Sunan Abi Dawud 5088; Jami' at-Tirmidhi 3388 (Sahih)"
      },
      {
        id: "m_raditu",
        title: "Contentment With Allah, Islam & the Prophet (ﷺ) (3×)",
        target: 3,
        ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
        tr: "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (ﷺ) Nabiyyan.",
        en: "I am pleased with Allah as my Lord, with Islam as my religion, and with Muhammad (ﷺ) as my Prophet.",
        src: "Sunan Abi Dawud 5072; Jami' at-Tirmidhi 3389"
      },
      {
        id: "m_fajr_dua",
        title: "After Fajr Prayer — Beneficial Knowledge & Provision",
        target: 1,
        ar: "اللَّهُمَّ إِنِّي أَسْأَلُكَ عِلْمًا نَافِعًا، وَرِزْقًا طَيِّبًا، وَعَمَلًا مُتَقَبَّلًا",
        tr: "Allahumma inni as'aluka 'ilman nafi'an, wa rizqan tayyiban, wa 'amalan mutaqabbalan.",
        en: "O Allah, I ask You for beneficial knowledge, pure provision, and deeds that are accepted.",
        src: "Sunan Ibn Majah 925 (Sahih)"
      },
      {
        id: "m_hayyu",
        title: "Seeking Allah's Mercy & Rectification",
        target: 1,
        ar: "يَا حَيُّ يَا قَيُّومُ بِرَحْمَتِكَ أَسْتَغِيثُ أَصْلِحْ لِي شَأْنِي كُلَّهُ وَلَا تَكِلْنِي إِلَى نَفْسِي طَرْفَةَ عَيْنٍ",
        tr: "Ya Hayyu Ya Qayyumu bi-rahmatika astaghith, aslih li sha'ni kullahu wa la takilni ila nafsi tarfata 'ayn.",
        en: "O Ever-Living, O Sustainer, in Your mercy I seek relief; set right all my affairs and do not leave me to myself even for the blink of an eye.",
        src: "Sunan an-Nasa'i al-Kubra 10405 (Hasan/Sahih)"
      },
      {
        id: "m_subhan",
        title: "Subhanallahi wa bihamdihi (100×)",
        target: 100,
        ar: "سُبْحَانَ اللَّهِ وَبِحَمْدِهِ",
        tr: "Subhanallahi wa bihamdihi.",
        en: "Glory be to Allah and praise be to Him. Whoever says this 100 times in a day, his sins will be forgiven even if they are like the foam of the sea.",
        src: "Sahih al-Bukhari 6405; Sahih Muslim 2692"
      }
    ],
    salah: [
      {
        id: "s_istighfar",
        title: "Immediately After Salam",
        target: 3,
        ar: "أَسْتَغْفِرُ اللَّهَ (٣) — اللَّهُمَّ أَنْتَ السَّلَامُ وَمِنْكَ السَّلَامُ، تَبَارَكْتَ يَا ذَا الْجَلَالِ وَالْإِكْرَامِ",
        tr: "Astaghfirullah (3×). Allahumma Antas-Salam wa minkas-salam, tabarakta ya Dhal-Jalali wal-Ikram.",
        en: "I seek the forgiveness of Allah (3×). O Allah, You are Peace and from You comes peace. Blessed are You, O Owner of majesty and honor.",
        src: "Sahih Muslim 591"
      },
      {
        id: "s_tahlil",
        title: "Declaration of Allah's Sovereignty",
        target: 1,
        ar: "لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ، اللَّهُمَّ لَا مَانِعَ لِمَا أَعْطَيْتَ، وَلَا مُعْطِيَ لِمَا مَنَعْتَ، وَلَا يَنْفَعُ ذَا الْجَدِّ مِنْكَ الْجَدُّ",
        tr: "La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir. Allahumma la mani'a lima a'tayta, wa la mu'tiya lima mana'ta, wa la yanfa'u dhal-jaddi minkal-jadd.",
        en: "None has the right to be worshipped except Allah alone without partner; to Him belongs dominion and praise and He is Able to do all things. O Allah, none can withhold what You give, none can give what You withhold, and the wealth of the wealthy cannot avail him against You.",
        src: "Sahih al-Bukhari 844; Sahih Muslim 593"
      },
      {
        id: "s_subhan33",
        title: "Subhanallah (33×)",
        target: 33,
        ar: "سُبْحَانَ اللَّهِ",
        tr: "Subhanallah.",
        en: "Glory be to Allah (33 times after every obligatory prayer).",
        src: "Sahih Muslim 597"
      },
      {
        id: "s_hamd33",
        title: "Alhamdulillah (33×)",
        target: 33,
        ar: "الْحَمْدُ لِلَّهِ",
        tr: "Alhamdulillah.",
        en: "All praise is due to Allah (33 times after every obligatory prayer).",
        src: "Sahih Muslim 597"
      },
      {
        id: "s_akbar33",
        title: "Allahu Akbar (33×) + Complete 100",
        target: 33,
        ar: "اللَّهُ أَكْبَرُ (٣٣) — ثُمَّ: لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
        tr: "Allahu Akbar (33×), then complete the hundredth with: La ilaha illallahu wahdahu la sharika lahu, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.",
        en: "Whoever says these 99 times and completes 100 with Tahlil after every prayer, his sins are forgiven even if like the foam of the sea.",
        src: "Sahih Muslim 597"
      },
      {
        id: "s_kursi",
        title: "Ayat al-Kursi After Every Fard Salah",
        target: 1,
        ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...",
        tr: "Recite Ayat al-Kursi (Al-Baqarah 2:255) once.",
        en: "Whoever recites Ayat al-Kursi after every obligatory prayer, nothing prevents him from entering Paradise except death.",
        src: "Sunan an-Nasa'i al-Kubra 9928 (Sahih)"
      },
      {
        id: "s_quls",
        title: "Al-Ikhlas, Al-Falaq & An-Nas",
        target: 1,
        ar: "قُلْ هُوَ اللَّهُ أَحَدٌ / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ / قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
        tr: "Recite the three Quls once after every Fard prayer (3× after Fajr and Maghrib).",
        en: "Uqbah ibn Amir reported: The Messenger of Allah (ﷺ) commanded me to recite Al-Mu'awwidhat after every prayer.",
        src: "Sunan Abi Dawud 1523; Jami' at-Tirmidhi 2903 (Sahih)"
      }
    ],
    evening: [
      {
        id: "e_kursi",
        title: "Ayat al-Kursi (Protection Until Morning)",
        target: 1,
        ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...",
        tr: "Recite Ayat al-Kursi (Al-Baqarah 2:255) between Asr and Maghrib.",
        en: "Whoever recites it in the evening will be protected until the morning.",
        src: "Qur'an 2:255 · Sunan an-Nasa'i al-Kubra (Sahih)"
      },
      {
        id: "e_quls",
        title: "Al-Ikhlas, Al-Falaq & An-Nas (3× Each)",
        target: 3,
        ar: "قُلْ هُوَ اللَّهُ أَحَدٌ ... / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ ... / قُلْ أَعُوذُ بِرَبِّ النَّاسِ ...",
        tr: "Recite Surahs 112, 113, and 114 three times each in the evening.",
        en: "They will suffice you against everything.",
        src: "Sunan Abi Dawud 5082; Jami' at-Tirmidhi 3575 (Hasan Sahih)"
      },
      {
        id: "e_sayyid",
        title: "Sayyidul Istighfar (Evening)",
        target: 1,
        ar: "اللَّهُمَّ أَنْتَ رَبِّي لَا إِلَهَ إِلَّا أَنْتَ خَلَقْتَنِي وَأَنَا عَبْدُكَ ...",
        tr: "Allahumma Anta Rabbi la ilaha illa Anta...",
        en: "Whoever recites it in the evening with firm conviction and dies before morning enters Paradise.",
        src: "Sahih al-Bukhari 6306"
      },
      {
        id: "e_amsayna",
        title: "Entering the Evening Upon Allah's Sovereignty",
        target: 1,
        ar: "أَمْسَيْنَا وَأَمْسَى الْمُلْكُ لِلَّهِ، وَالْحَمْدُ لِلَّهِ، لَا إِلَهَ إِلَّا اللَّهُ وَحْدَهُ لَا شَرِيكَ لَهُ، لَهُ الْمُلْكُ وَلَهُ الْحَمْدُ وَهُوَ عَلَى كُلِّ شَيْءٍ قَدِيرٌ",
        tr: "Amsayna wa amsal-mulku lillahi wal-hamdu lillah, la ilaha illallahu wahdahu la sharika lah, lahul-mulku wa lahul-hamdu wa Huwa 'ala kulli shay'in Qadir.",
        en: "We have reached the evening and at this very time all sovereignty belongs to Allah, and all praise is for Allah. None has the right to be worshipped except Allah alone without partner...",
        src: "Sahih Muslim 2723"
      },
      {
        id: "e_bismillah",
        title: "Protection From All Harm (3×)",
        target: 3,
        ar: "بِسْمِ اللَّهِ الَّذِي لَا يَضُرُّ مَعَ اسْمِهِ شَيْءٌ فِي الْأَرْضِ وَلَا فِي السَّمَاءِ وَهُوَ السَّمِيعُ الْعَلِيمُ",
        tr: "Bismillahil-ladhi la yadurru ma'as-mihi shay'un fil-ardi wa la fis-sama'i wa Huwas-Sami'ul-'Alim.",
        en: "Nothing will harm him until morning.",
        src: "Sunan Abi Dawud 5088; Jami' at-Tirmidhi 3388 (Sahih)"
      },
      {
        id: "e_kalimat",
        title: "Seeking Refuge in Allah's Perfect Words (3×)",
        target: 3,
        ar: "أَعُوذُ بِكَلِمَاتِ اللَّهِ التَّامَّاتِ مِنْ شَرِّ مَا خَلَقَ",
        tr: "A'udhu bikalimatillahit-tammati min sharri ma khalaq.",
        en: "I seek refuge in the perfect words of Allah from the evil of what He has created.",
        src: "Sahih Muslim 2709"
      },
      {
        id: "e_raditu",
        title: "Contentment With Allah, Islam & the Prophet (ﷺ) (3×)",
        target: 3,
        ar: "رَضِيتُ بِاللَّهِ رَبًّا، وَبِالْإِسْلَامِ دِينًا، وَبِمُحَمَّدٍ صَلَّى اللَّهُ عَلَيْهِ وَسَلَّمَ نَبِيًّا",
        tr: "Raditu billahi Rabban, wa bil-Islami dinan, wa bi-Muhammadin (ﷺ) Nabiyyan.",
        en: "Allah will surely please him on the Day of Resurrection.",
        src: "Sunan Abi Dawud 5072; Jami' at-Tirmidhi 3389"
      }
    ],
    sleep: [
      {
        id: "sl_sunnah",
        title: "Prophetic Bedtime Actions",
        target: 1,
        ar: "الْوُضُوءُ قَبْلَ النَّوْمِ · نَفْضُ الْفِرَاشِ ثَلَاثًا · الِاضْطِجَاعُ عَلَى الشِّقِّ الْأَيْمَنِ",
        tr: "Make Wudu as for prayer, dust off your bed 3 times, lie on your right side, and place your right hand under your right cheek.",
        en: "Authentic bedtime Sunnah before closing your eyes.",
        src: "Sahih al-Bukhari 247, 6314, 6320; Sahih Muslim 2714"
      },
      {
        id: "sl_cup",
        title: "Cup Hands, Recite 3 Quls & Wipe Body (3×)",
        target: 3,
        ar: "قُلْ هُوَ اللَّهُ أَحَدٌ / قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ / قُلْ أَعُوذُ بِرَبِّ النَّاسِ",
        tr: "Cup palms together, blow lightly into them, recite Surahs 112, 113, and 114, and wipe over head, face, and as much of the body as possible. Repeat 3 times.",
        en: "Reported by Aisha (RA) as the nightly practice of the Prophet (ﷺ).",
        src: "Sahih al-Bukhari 5017"
      },
      {
        id: "sl_kursi",
        title: "Ayat al-Kursi Before Sleep",
        target: 1,
        ar: "اللَّهُ لَا إِلَٰهَ إِلَّا هُوَ الْحَيُّ الْقَيُّومُ ...",
        tr: "Recite Al-Baqarah 2:255 once.",
        en: "A guardian from Allah will remain over you and no devil will come near you until morning.",
        src: "Sahih al-Bukhari 2311"
      },
      {
        id: "sl_baqarah_end",
        title: "Last Two Verses of Surah Al-Baqarah (2:285–286)",
        target: 1,
        ar: "آمَنَ الرَّسُولُ بِمَا أُنزِلَ إِلَيْهِ مِن رَّبِّهِ وَالْمُؤْمِنُونَ ... (البقرة ٢٨٥-٢٨٦)",
        tr: "Recite Al-Baqarah verses 285 and 286.",
        en: "Whoever recites the last two verses of Surah Al-Baqarah at night, they will suffice him.",
        src: "Sahih al-Bukhari 5009; Sahih Muslim 808"
      },
      {
        id: "sl_tasbih",
        title: "Bedtime Tasbih: 33 / 33 / 34",
        target: 100,
        ar: "سُبْحَانَ اللَّهِ (٣٣) · الْحَمْدُ لِلَّهِ (٣٣) · اللَّهُ أَكْبَرُ (٣٤)",
        tr: "Subhanallah (33×), Alhamdulillah (33×), Allahu Akbar (34×).",
        en: "Taught by the Prophet (ﷺ) to Fatimah and Ali (RA) as better for them than a servant.",
        src: "Sahih al-Bukhari 3705; Sahih Muslim 2727"
      },
      {
        id: "sl_dua",
        title: "Final Sleeping Supplication",
        target: 1,
        ar: "بِاسْمِكَ اللَّهُمَّ أَمُوتُ وَأَحْيَا",
        tr: "Bismika Allahumma amutu wa ahya.",
        en: "In Your Name, O Allah, I die and I live.",
        src: "Sahih al-Bukhari 6314, 6324"
      }
    ]
  };

  // Essential Primary-Text Reference Modules
  const LEARN_MODULES = [
    {
      title: "1. Islam, Iman & Ihsan (The Hadith of Jibril)",
      proofs: [
        { text: "Islam is to testify that there is no deity worthy of worship except Allah and that Muhammad is the Messenger of Allah, to establish prayer, to pay Zakah, to fast Ramadan, and to perform Hajj to the House if you are able to find a way.", ref: "Sahih Muslim 8" },
        { text: "Iman (Faith) is to believe in Allah, His angels, His revealed Books, His messengers, the Last Day, and to believe in Divine Decree (Al-Qadr), both its good and its evil.", ref: "Sahih Muslim 8 · Qur'an Al-Baqarah 2:285" },
        { text: "Ihsan (Excellence) is to worship Allah as though you see Him, and if you cannot see Him, then indeed He sees you.", ref: "Sahih Muslim 8" }
      ]
    },
    {
      title: "2. Purification (Wudu & Ghusl)",
      proofs: [
        { text: "O you who have believed, when you rise to [perform] prayer, wash your faces and your forearms to the elbows and wipe over your heads and wash your feet to the ankles. And if you are in a state of janabah, then purify yourselves (Ghusl).", ref: "Qur'an — Al-Ma'idah 5:6" },
        { text: "Method of the Prophet's Wudu: Wash hands 3×, rinse mouth and nose 3×, wash face 3×, wash right then left arm to elbows 3×, wipe head once (front to back and back to front) and ears, wash right then left foot to ankles 3×.", ref: "Sahih al-Bukhari 159; Sahih Muslim 226" }
      ]
    },
    {
      title: "3. How to Pray Salah & Daily Sunnah Prayers",
      proofs: [
        { text: "Stand and say Allahu Akbar, recite Al-Fatihah and what is easy of the Qur'an, bow (Ruku') until completely at ease, rise straight until at ease, prostrate (Sujud) until at ease, sit between prostrations until at ease, prostrate again until at ease — throughout the entire prayer.", ref: "Sahih al-Bukhari 757; Sahih Muslim 397" },
        { text: "12 Daily Sunnah Rawatib: 2 before Fajr, 4 before Dhuhr, 2 after Dhuhr (4 after Jumu'ah), 2 after Maghrib, and 2 after Isha. Whoever maintains them, Allah builds a house for him in Paradise.", ref: "Sahih Muslim 728; Jami' at-Tirmidhi 415" },
        { text: "Duha (2–8 rak'ahs after sunrise) · Witr (1 or 3 rak'ahs before sleep) · Tahajjud (2×2 in the last third of the night).", ref: "Sahih Muslim 720, 755; Sahih al-Bukhari 998, 1145" }
      ]
    },
    {
      title: "4. Returning to Allah (Tawbah) & Consistency",
      proofs: [
        { text: "Say, O My servants who have transgressed against themselves [by sinning], do not despair of the mercy of Allah. Indeed, Allah forgives all sins.", ref: "Qur'an — Az-Zumar 39:53" },
        { text: "The most beloved deeds to Allah are those that are most consistent, even if they are small.", ref: "Sahih al-Bukhari 6464; Sahih Muslim 782" }
      ]
    },
    {
      title: "5. Daily Prophetic Manners",
      proofs: [
        { text: "Eating: Say Bismillah, eat with your right hand, and eat from what is nearest to you.", ref: "Sahih al-Bukhari 5376; Sahih Muslim 2022" },
        { text: "Entering Home: Mention Allah's Name upon entering and eating so Shaytan has no lodging or meal in your home.", ref: "Sahih Muslim 2018" },
        { text: "Speech: Whoever believes in Allah and the Last Day should speak what is good or remain silent.", ref: "Sahih al-Bukhari 6018; Sahih Muslim 47" }
      ]
    }
  ];

  // Time Helpers
  function todayISO() {
    const d = new Date();
    const y = d.getFullYear();
    const m = String(d.getMonth() + 1).padStart(2, "0");
    const day = String(d.getDate()).padStart(2, "0");
    return `${y}-${m}-${day}`;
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

  function buildDefaultState() {
    return {
      schemaVersion: SCHEMA_VERSION,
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
      learnCursor: 0,
      learnCompletedDays: [],
      hifz: {
        order: "juz30_up",
        dailyAyahs: 5,
        surahProgress: {},
        recentLogs: [],
        manzilCursor: 0,
        lastManzilDate: ""
      }
    };
  }

  function sanitizeState(raw) {
    const base = buildDefaultState();
    if (!raw || typeof raw !== "object") return base;
    const clean = { ...base };
    if (typeof raw.masjidName === "string" && raw.masjidName.trim()) clean.masjidName = raw.masjidName.trim();
    if (raw.masjidTimes && typeof raw.masjidTimes === "object") {
      Object.keys(base.masjidTimes).forEach((k) => {
        const entry = raw.masjidTimes[k];
        if (entry && typeof entry.adhan === "string" && typeof entry.jamaah === "string") {
          clean.masjidTimes[k] = { adhan: entry.adhan, jamaah: entry.jamaah };
        }
      });
    }
    if (raw.salahLog && typeof raw.salahLog === "object") clean.salahLog = raw.salahLog;
    if (typeof raw.adhkarDate === "string") clean.adhkarDate = raw.adhkarDate;
    if (raw.adhkarCounts && typeof raw.adhkarCounts === "object") clean.adhkarCounts = raw.adhkarCounts;
    if (Number.isInteger(raw.learnCursor) && raw.learnCursor >= 0) {
      clean.learnCursor = raw.learnCursor % DAILY_LEARNING.length;
    }
    if (Array.isArray(raw.learnCompletedDays)) {
      clean.learnCompletedDays = raw.learnCompletedDays.filter((n) => Number.isInteger(n) && n >= 1 && n <= DAILY_LEARNING.length);
    }
    if (raw.hifz && typeof raw.hifz === "object") {
      clean.hifz = {
        order: ["juz30_up", "surah1_up"].includes(raw.hifz.order) ? raw.hifz.order : "juz30_up",
        dailyAyahs: Number(raw.hifz.dailyAyahs) || 5,
        surahProgress: (raw.hifz.surahProgress && typeof raw.hifz.surahProgress === "object") ? raw.hifz.surahProgress : {},
        recentLogs: Array.isArray(raw.hifz.recentLogs) ? raw.hifz.recentLogs : [],
        manzilCursor: Number.isInteger(raw.hifz.manzilCursor) ? raw.hifz.manzilCursor : 0,
        lastManzilDate: typeof raw.hifz.lastManzilDate === "string" ? raw.hifz.lastManzilDate : ""
      };
    }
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
  let toastTimer = null;

  function ensureFreshDay() {
    const t = todayISO();
    if (state.adhkarDate !== t) {
      state.adhkarDate = t;
      state.adhkarCounts = {};
      saveState();
    }
  }

  function showToast(msg) {
    const el = document.getElementById("toast");
    if (!el) return;
    el.textContent = msg;
    el.classList.remove("hidden");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.add("hidden"), 2600);
  }

  function buildDayPhases() {
    const mt = state.masjidTimes;
    const isFri = new Date().getDay() === 5;
    const fajrM = toMinutes(mt.fajr.adhan);
    const sunM = toMinutes(mt.sunrise.adhan);
    const dhuhrM = toMinutes(isFri ? mt.jumuah.adhan : mt.dhuhr.adhan);
    const asrM = toMinutes(mt.asr.adhan);
    const maghribM = toMinutes(mt.maghrib.adhan);
    const ishaM = toMinutes(mt.isha.adhan);
    const nightStart = ishaM + 45;

    return [
      {
        id: "tahajjud",
        start: 0, end: fajrM,
        timeLabel: `Before ${fmt12(mt.fajr.adhan)}`,
        title: "Last Third of the Night — Tahajjud & Istighfar",
        guide: "Wake calmly before Fajr, brush teeth / use Miswak, make Wudu, pray Tahajjud in pairs of 2 rak'ahs, and make sincere Du'a in Sujood.",
        src: "Sahih al-Bukhari 1145; Sahih Muslim 758"
      },
      {
        id: "fajr",
        start: fajrM, end: sunM,
        timeLabel: `${fmt12(mt.fajr.adhan)} – ${fmt12(mt.sunrise.adhan)} · Jama'ah ${fmt12(mt.fajr.jamaah)}`,
        title: "Fajr, Morning Adhkar & Prime Hifz Window",
        guide: "Pray 2 Sunnah before Fajr (better than the world and all it contains), pray Fajr in Jama'ah, recite Post-Salah & Morning Adhkar, and complete today's new Qur'an Sabaq.",
        src: "Sahih Muslim 725; Sahih al-Bukhari 574; Qur'an Al-Isra 17:78"
      },
      {
        id: "duha",
        start: sunM, end: dhuhrM,
        timeLabel: `${fmt12(mt.sunrise.adhan)} – ${fmt12(isFri ? mt.jumuah.adhan : mt.dhuhr.adhan)}`,
        title: "Forenoon — Duha Prayer & Honest Work",
        guide: "Starting 15 minutes after sunrise until before Dhuhr, pray 2 to 8 rak'ahs of Duha. Work or study with Bismillah, honesty, and excellence.",
        src: "Sahih Muslim 720; Sahih al-Bukhari 1178; Qur'an Al-Mulk 67:15"
      },
      {
        id: "dhuhr",
        start: dhuhrM, end: asrM,
        timeLabel: isFri ? `Jumu'ah ${fmt12(mt.jumuah.adhan)} · Jama'ah ${fmt12(mt.jumuah.jamaah)}` : `${fmt12(mt.dhuhr.adhan)} · Jama'ah ${fmt12(mt.dhuhr.jamaah)}`,
        title: isFri ? "Jumu'ah Congregational Prayer & Surah Al-Kahf" : "Dhuhr Prayer, Sunnah Rawatib & Sabqi Review",
        guide: isFri
          ? "Arrive early for the Khutbah, listen attentively, pray 2 Fard in Jama'ah + 4 Sunnah after, recite Surah Al-Kahf, and read today's learning suggestion."
          : "Pray 4 Sunnah before Dhuhr, Dhuhr Fard in Jama'ah, Post-Salah Adhkar, and 2 Sunnah after. Review your 7-day Sabqi Hifz and read today's learning lesson.",
        src: isFri ? "Qur'an Al-Jumu'ah 62:9; Sahih al-Bukhari 881; Sahih Muslim 881" : "Sahih Muslim 728; Sahih al-Bukhari 540"
      },
      {
        id: "asr",
        start: asrM, end: maghribM,
        timeLabel: `${fmt12(mt.asr.adhan)} – ${fmt12(mt.maghrib.adhan)} · Jama'ah ${fmt12(mt.asr.jamaah)}`,
        title: "Asr Prayer, Evening Adhkar & Manzil Revision",
        guide: "Guard the middle prayer (Asr) on time. After Asr, recite your Evening Adhkar before sunset and complete your rotating Manzil Qur'an revision.",
        src: "Qur'an Al-Baqarah 2:238; Sahih al-Bukhari 552, 574; Qur'an Qaf 50:39"
      },
      {
        id: "maghrib",
        start: maghribM, end: ishaM,
        timeLabel: `${fmt12(mt.maghrib.adhan)} – ${fmt12(mt.isha.adhan)} · Jama'ah ${fmt12(mt.maghrib.jamaah)}`,
        title: "Maghrib Prayer, Family & Dinner",
        guide: "Pray Maghrib promptly, recite Post-Salah Adhkar and 2 Sunnah after. Eat dinner with Bismillah and spend warm, kind time with your parents and family.",
        src: "Sahih al-Bukhari 561, 5376; Sahih Muslim 728; Qur'an Al-Isra 17:23"
      },
      {
        id: "isha",
        start: ishaM, end: nightStart,
        timeLabel: `${fmt12(mt.isha.adhan)} · Jama'ah ${fmt12(mt.isha.jamaah)}`,
        title: "Isha Prayer & Rawatib",
        guide: "Pray Isha in Jama'ah (like standing half the night in prayer), recite Post-Salah Adhkar and 2 Sunnah after. Avoid useless late-night chatter after Isha.",
        src: "Sahih Muslim 656; Sahih al-Bukhari 568"
      },
      {
        id: "sleep",
        start: nightStart, end: 1440,
        timeLabel: "Before Sleeping",
        title: "Witr Prayer, Sleep Adhkar & Early Rest",
        guide: "Pray Witr (1 or 3 rak'ahs) as your last night prayer if you fear missing Tahajjud. Make Wudu, recite Sleep Adhkar (3 Quls, Ayat al-Kursi, Al-Baqarah 2:285–286, Tasbih 33/33/34), and sleep on your right side early.",
        src: "Sahih al-Bukhari 998, 2311, 5009, 5017, 6314; Sahih Muslim 755"
      }
    ];
  }

  function getNowMinutes() {
    const d = new Date();
    return d.getHours() * 60 + d.getMinutes();
  }

  function detectAdhkarCategoryByTime() {
    const nowM = getNowMinutes();
    const mt = state.masjidTimes;
    if (nowM >= toMinutes(mt.fajr.adhan) && nowM < toMinutes(mt.dhuhr.adhan)) return "morning";
    if (nowM >= toMinutes(mt.asr.adhan) && nowM < toMinutes(mt.isha.adhan)) return "evening";
    if (nowM >= toMinutes(mt.isha.adhan) || nowM < toMinutes(mt.fajr.adhan)) return "sleep";
    return "salah";
  }

  function renderHeader() {
    const now = new Date();
    document.getElementById("header-day-name").textContent = DOW_FULL[now.getDay()];
    document.getElementById("header-date-str").textContent = `${MONTHS[now.getMonth()]} ${now.getDate()}, ${now.getFullYear()}`;
  }

  function renderDailyLearningCard() {
    const idx = state.learnCursor % DAILY_LEARNING.length;
    const lesson = DAILY_LEARNING[idx];
    document.getElementById("daily-learn-badge").textContent = `DAY ${lesson.day} · ${lesson.type}`;
    document.getElementById("daily-learn-progress").textContent = `${state.learnCompletedDays.length} / ${DAILY_LEARNING.length} read`;
    document.getElementById("daily-learn-title").textContent = lesson.title;
    document.getElementById("daily-learn-body").textContent = lesson.body;
    document.getElementById("daily-learn-action").textContent = `Practice today: ${lesson.action}`;
    document.getElementById("daily-learn-ref").textContent = `Source: ${lesson.ref}`;

    const qBtn = document.getElementById("link-lesson-quran");
    if (lesson.quranLink) {
      qBtn.href = lesson.quranLink;
      qBtn.classList.remove("hidden");
    } else {
      qBtn.classList.add("hidden");
    }
  }

  function renderDayTab() {
    ensureFreshDay();
    renderHeader();
    const nowM = getNowMinutes();
    const phases = buildDayPhases();
    const active = phases.find((p) => nowM >= p.start && nowM < p.end) || phases[0];

    document.getElementById("masjid-label-top").textContent = state.masjidName;
    document.getElementById("phase-badge").textContent = "CURRENT WINDOW";
    document.getElementById("current-phase-title").textContent = active.title;
    document.getElementById("current-phase-guide").textContent = active.guide;
    document.getElementById("current-phase-source").textContent = `Source: ${active.src}`;

    const isFri = new Date().getDay() === 5;
    document.getElementById("friday-banner").classList.toggle("hidden", !isFri);

    renderDailyLearningCard();

    const today = todayISO();
    const prayed = state.salahLog[today] || {};
    const mt = state.masjidTimes;
    const prayers = [
      { key: "fajr", name: "Fajr", adhan: mt.fajr.adhan, jamaah: mt.fajr.jamaah },
      { key: "dhuhr", name: isFri ? "Jumu'ah" : "Dhuhr", adhan: isFri ? mt.jumuah.adhan : mt.dhuhr.adhan, jamaah: isFri ? mt.jumuah.jamaah : mt.dhuhr.jamaah },
      { key: "asr", name: "Asr", adhan: mt.asr.adhan, jamaah: mt.asr.jamaah },
      { key: "maghrib", name: "Maghrib", adhan: mt.maghrib.adhan, jamaah: mt.maghrib.jamaah },
      { key: "isha", name: "Isha", adhan: mt.isha.adhan, jamaah: mt.isha.jamaah }
    ];

    document.getElementById("salah-strip").innerHTML = prayers.map((p) => {
      const isDone = Boolean(prayed[p.key]);
      const isCurrent = active.id === p.key;
      return `
        <button type="button" class="salah-box ${isDone ? "is-prayed" : ""} ${isCurrent ? "is-current" : ""}" data-salah="${p.key}">
          <span class="salah-name">${p.name}</span>
          <span class="salah-time">${p.jamaah}</span>
          <span class="salah-adhan">A: ${p.adhan}</span>
          <span class="salah-mark">${isDone ? "Prayed" : "Tap"}</span>
        </button>
      `;
    }).join("");

    document.getElementById("day-timeline").innerHTML = phases.map((p) => `
      <div class="tl-item ${p.id === active.id ? "is-active" : ""}">
        <div class="tl-top">
          <span class="tl-title">${p.title}</span>
          <span class="tl-time">${p.timeLabel}</span>
        </div>
        <p class="tl-body">${p.guide}</p>
        <div class="tl-src">${p.src}</div>
      </div>
    `).join("");
  }

  function renderAdhkarTab() {
    ensureFreshDay();
    if (!activeAdhkarCat) activeAdhkarCat = detectAdhkarCategoryByTime();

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
            <span class="dhikr-title">${item.title}</span>
            <span class="count-badge">${count} / ${item.target}</span>
          </div>
          <p class="arabic-text">${item.ar}</p>
          <p class="translit">${item.tr}</p>
          <p class="translation">${item.en}</p>
          <p class="dhikr-source">${item.src}</p>
        </article>
      `;
    }).join("");
  }

  function getOrderedSurahs() {
    return state.hifz.order === "surah1_up" ? [...SURAHS] : [...SURAHS].reverse();
  }

  function getNextSabaq() {
    const ordered = getOrderedSurahs();
    for (const s of ordered) {
      const [num, name, ar, total, juz] = s;
      const done = Number(state.hifz.surahProgress[num] || 0);
      if (done < total) {
        const from = done + 1;
        const to = Math.min(total, done + state.hifz.dailyAyahs);
        return { num, name, ar, total, juz, from, to };
      }
    }
    return null;
  }

  function renderHifzTab() {
    let memAyahs = 0;
    let completedSurahs = 0;
    const memorizedSurahList = [];

    SURAHS.forEach(([num, name, ar, total, juz]) => {
      const done = Math.min(total, Math.max(0, Number(state.hifz.surahProgress[num] || 0)));
      memAyahs += done;
      if (done >= total) {
        completedSurahs += 1;
        memorizedSurahList.push({ num, name, ar, total, juz });
      }
    });

    const pct = ((memAyahs / TOTAL_QURAN_AYAHS) * 100).toFixed(1);
    const remAyahs = Math.max(0, TOTAL_QURAN_AYAHS - memAyahs);
    const monthsLeft = (Math.ceil(remAyahs / Math.max(1, state.hifz.dailyAyahs)) / 30.4).toFixed(1);

    document.getElementById("hifz-progress-title").textContent = `${memAyahs.toLocaleString()} / 6,236 Ayahs (${pct}%)`;
    document.getElementById("hifz-progress-fill").style.width = `${Math.min(100, Number(pct))}%`;
    document.getElementById("hifz-stats-line").textContent = `${completedSurahs} / 114 Surahs memorized · Pace: ${state.hifz.dailyAyahs} Ayahs/day`;
    document.getElementById("hifz-eta").textContent = remAyahs === 0 ? "Alhamdulillah! Complete" : `~${monthsLeft} mo at pace`;

    const sabaq = getNextSabaq();
    const sabaqEl = document.getElementById("sabaq-assignment");
    const qLink = document.getElementById("link-open-quran");
    const sabaqBtn = document.getElementById("btn-complete-sabaq");
    if (sabaq) {
      sabaqEl.textContent = `Surah ${sabaq.num}. ${sabaq.name} (${sabaq.ar}) — Ayahs ${sabaq.from} to ${sabaq.to} (Juz ${sabaq.juz})`;
      qLink.href = `https://quran.com/${sabaq.num}/${sabaq.from}-${sabaq.to}`;
      sabaqBtn.disabled = false;
      sabaqBtn.textContent = `Log Ayahs ${sabaq.from}–${sabaq.to} Memorized`;
    } else {
      sabaqEl.textContent = "Masha'Allah! All 114 Surahs marked complete. Focus daily on Manzil revision.";
      qLink.href = "https://quran.com/1";
      sabaqBtn.disabled = true;
      sabaqBtn.textContent = "All Surahs Completed";
    }

    const todayMs = Date.now();
    const last7 = state.hifz.recentLogs.filter((l) => (todayMs - new Date(l.date + "T12:00:00").getTime()) <= 7 * 86400000);
    const sabqiBox = document.getElementById("sabqi-box");
    if (last7.length === 0) {
      sabqiBox.innerHTML = `<p>No recent Sabaq logged in the last 7 days yet. Once you log today's Ayahs, they appear here automatically for 7-day consolidation.</p>`;
    } else {
      sabqiBox.innerHTML = last7.slice(-7).reverse().map((l) => {
        const s = SURAHS[l.surah - 1];
        return `<p><strong>${s[1]} (${s[0]}:${l.from}–${l.to})</strong> — logged ${l.date}. Recite from memory after Dhuhr or Asr.</p>`;
      }).join("");
    }

    const manzilBox = document.getElementById("manzil-box");
    const manzilBtn = document.getElementById("btn-done-manzil");
    if (memorizedSurahList.length === 0) {
      manzilBtn.classList.add("hidden");
      manzilBox.innerHTML = `<p>Complete your first Surah (or tap Surahs you already know in the 114-Surah list below) to activate automatic rotating Manzil revision.</p>`;
    } else {
      manzilBtn.classList.remove("hidden");
      const cursor = state.hifz.manzilCursor % memorizedSurahList.length;
      const batchSize = Math.min(3, memorizedSurahList.length);
      const batch = [];
      for (let i = 0; i < batchSize; i++) batch.push(memorizedSurahList[(cursor + i) % memorizedSurahList.length]);
      const reviewedToday = state.hifz.lastManzilDate === todayISO();
      manzilBox.innerHTML = `
        <p><strong>${reviewedToday ? "Reviewed today — up next:" : "Due for Manzil revision today:"}</strong> ${batch.map((b) => `${b.num}. ${b.name} (${b.total} Ayahs)`).join(" · ")}</p>
        <p class="muted">Rotates automatically across your ${memorizedSurahList.length} memorized Surah(s).</p>
      `;
    }

    document.getElementById("select-hifz-order").value = state.hifz.order;
    document.getElementById("select-daily-ayahs").value = String(state.hifz.dailyAyahs);
    renderSurahList();
  }

  function renderSurahList() {
    const q = (document.getElementById("surah-search")?.value || "").trim().toLowerCase();
    const ordered = getOrderedSurahs().filter(([num, name, ar]) => {
      if (!q) return true;
      return String(num) === q || name.toLowerCase().includes(q) || ar.includes(q);
    });

    document.getElementById("surah-list").innerHTML = ordered.map(([num, name, ar, total, juz]) => {
      const done = Math.min(total, Math.max(0, Number(state.hifz.surahProgress[num] || 0)));
      const full = done >= total;
      return `
        <div class="surah-row ${full ? "memorized" : ""}">
          <div class="surah-left">
            <span class="surah-name">${num}. ${name}</span>
            <span class="surah-meta">Juz ${juz} · ${done} / ${total} Ayahs</span>
          </div>
          <div class="surah-right">
            <span class="surah-ar">${ar}</span>
            <button type="button" class="btn-mini" data-toggle-surah="${num}" data-total="${total}">
              ${full ? "Hafiz ✓" : "Mark Full"}
            </button>
          </div>
        </div>
      `;
    }).join("");
  }

  function renderLearnTab() {
    const currentIdx = state.learnCursor % DAILY_LEARNING.length;
    document.getElementById("curriculum-list").innerHTML = DAILY_LEARNING.map((item, idx) => {
      const isRead = state.learnCompletedDays.includes(item.day);
      const isCur = idx === currentIdx;
      const statusTag = isCur ? " · Today" : (isRead ? " · ✓" : "");
      return `
        <details class="learn-mod ${isCur ? "is-current-lesson" : ""} ${isRead ? "is-read-lesson" : ""}" ${isCur ? "open" : ""}>
          <summary>Day ${item.day}: ${item.title}${statusTag}</summary>
          <div class="mod-body">
            <div class="proof-block">
              <p><strong>${item.type}</strong></p>
              <p>${item.body}</p>
              <p style="color:#a7f3d0;">Practice: ${item.action}</p>
              <p class="proof-ref">${item.ref}</p>
            </div>
            ${item.quranLink ? `<a class="btn btn-secondary" href="${item.quranLink}" target="_blank" rel="noopener noreferrer">Open Passage on Quran.com</a>` : ""}
          </div>
        </details>
      `;
    }).join("");

    document.getElementById("learn-modules").innerHTML = LEARN_MODULES.map((m) => `
      <details class="learn-mod">
        <summary>${m.title}</summary>
        <div class="mod-body">
          ${m.proofs.map((p) => `
            <div class="proof-block">
              <p>${p.text}</p>
              <p class="proof-ref">${p.ref}</p>
            </div>
          `).join("")}
        </div>
      </details>
    `).join("");

    document.getElementById("input-masjid-name").value = state.masjidName;
    const rows = [
      ["fajr", "Fajr"],
      ["sunrise", "Sunrise"],
      ["dhuhr", "Dhuhr"],
      ["asr", "Asr"],
      ["maghrib", "Maghrib"],
      ["isha", "Isha"],
      ["jumuah", "Jumu'ah"]
    ];
    document.getElementById("masjid-times-form").innerHTML = `
      <div class="masjid-head"><span>Prayer</span><span>Adhan</span><span>Jama'ah</span></div>
      ${rows.map(([key, label]) => `
        <div class="masjid-row">
          <span class="masjid-row-label">${label}</span>
          <input type="time" data-mkey="${key}" data-mtype="adhan" value="${state.masjidTimes[key].adhan}" />
          <input type="time" data-mkey="${key}" data-mtype="jamaah" value="${state.masjidTimes[key].jamaah}" ${key === "sunrise" ? "disabled" : ""} />
        </div>
      `).join("")}
    `;
  }

  function switchTab(tabName) {
    document.querySelectorAll(".nav-btn").forEach((b) => b.classList.toggle("active", b.dataset.tab === tabName));
    document.querySelectorAll(".view").forEach((v) => v.classList.toggle("active", v.id === `view-${tabName}`));
    window.scrollTo({ top: 0, behavior: "instant" });
  }

  function bindEvents() {
    document.querySelectorAll(".nav-btn").forEach((btn) => {
      btn.addEventListener("click", () => switchTab(btn.dataset.tab));
    });

    document.getElementById("btn-jump-masjid").addEventListener("click", () => {
      switchTab("learn");
      setTimeout(() => document.getElementById("masjid-settings-card")?.scrollIntoView({ behavior: "smooth" }), 60);
    });

    // Advance daily learning rolling queue
    document.getElementById("btn-next-lesson").addEventListener("click", () => {
      const curLesson = DAILY_LEARNING[state.learnCursor % DAILY_LEARNING.length];
      if (!state.learnCompletedDays.includes(curLesson.day)) {
        state.learnCompletedDays.push(curLesson.day);
      }
      state.learnCursor = (state.learnCursor + 1) % DAILY_LEARNING.length;
      saveState();
      renderDailyLearningCard();
      renderLearnTab();
      showToast(`Day ${curLesson.day} logged — Day ${DAILY_LEARNING[state.learnCursor].day} queued next.`);
    });

    document.getElementById("salah-strip").addEventListener("click", (e) => {
      const btn = e.target.closest("[data-salah]");
      if (!btn) return;
      const key = btn.dataset.salah;
      const today = todayISO();
      if (!state.salahLog[today]) state.salahLog[today] = {};
      state.salahLog[today][key] = !state.salahLog[today][key];
      saveState();
      renderDayTab();
      if (state.salahLog[today][key] && navigator.vibrate) navigator.vibrate(25);
    });

    document.querySelectorAll(".seg-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        activeAdhkarCat = btn.dataset.adhkar;
        renderAdhkarTab();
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
        renderAdhkarTab();
        if (navigator.vibrate) navigator.vibrate(cur + 1 === target ? [40, 40, 40] : 15);
      }
    });

    document.getElementById("btn-reset-adhkar-cat").addEventListener("click", () => {
      const items = ADHKAR[activeAdhkarCat] || [];
      items.forEach((it) => { state.adhkarCounts[it.id] = 0; });
      saveState();
      renderAdhkarTab();
      showToast("Counts reset for this section.");
    });

    document.getElementById("btn-complete-sabaq").addEventListener("click", () => {
      const sabaq = getNextSabaq();
      if (!sabaq) return;
      state.hifz.surahProgress[sabaq.num] = sabaq.to;
      state.hifz.recentLogs.push({ date: todayISO(), surah: sabaq.num, from: sabaq.from, to: sabaq.to });
      if (state.hifz.recentLogs.length > 60) state.hifz.recentLogs = state.hifz.recentLogs.slice(-60);
      saveState();
      renderHifzTab();
      showToast(`Alhamdulillah! Logged ${sabaq.name} (${sabaq.from}–${sabaq.to}).`);
    });

    document.getElementById("btn-done-manzil").addEventListener("click", () => {
      state.hifz.manzilCursor += 3;
      state.hifz.lastManzilDate = todayISO();
      saveState();
      renderHifzTab();
      showToast("Manzil revision logged — queue advanced.");
    });

    document.getElementById("select-hifz-order").addEventListener("change", (e) => {
      state.hifz.order = e.target.value;
      saveState();
      renderHifzTab();
    });
    document.getElementById("select-daily-ayahs").addEventListener("change", (e) => {
      state.hifz.dailyAyahs = Number(e.target.value) || 5;
      saveState();
      renderHifzTab();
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

    document.getElementById("btn-save-masjid").addEventListener("click", () => {
      const nameVal = document.getElementById("input-masjid-name").value.trim();
      if (nameVal) state.masjidName = nameVal;
      document.querySelectorAll("#masjid-times-form input[data-mkey]").forEach((inp) => {
        const k = inp.dataset.mkey;
        const t = inp.dataset.mtype;
        if (inp.value && state.masjidTimes[k]) {
          state.masjidTimes[k][t] = inp.value;
          if (k === "sunrise") state.masjidTimes.sunrise.jamaah = inp.value;
        }
      });
      saveState();
      renderDayTab();
      showToast("Local Masjid times saved & Daily Map updated!");
    });

    document.getElementById("btn-export-json").addEventListener("click", () => {
      const blob = new Blob([JSON.stringify(state, null, 2)], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `sirat-backup-${todayISO()}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 1000);
      showToast("JSON backup downloaded.");
    });

    document.getElementById("input-import-json").addEventListener("change", (e) => {
      const file = e.target.files?.[0];
      if (!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const parsed = JSON.parse(String(reader.result));
          if (parsed && (parsed.schemaVersion === 1 || parsed.schemaVersion === SCHEMA_VERSION)) {
            state = sanitizeState(parsed);
            saveState();
            renderAll();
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
      if (!document.hidden) renderDayTab();
    });
  }

  function renderAll() {
    renderDayTab();
    renderAdhkarTab();
    renderHifzTab();
    renderLearnTab();
  }

  bindEvents();
  renderAll();
  setInterval(renderDayTab, 60000);

  if ("serviceWorker" in navigator) {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./sw.js").catch(() => {});
    });
  }
})();
