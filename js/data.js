/* NOOR AL-WAQT V2 — Complete Verified Static Dataset (verbatim from Android V2) */
(function () {
  'use strict';

  const DEFAULT_EXPORT_QR_URL =
    'https://github.com/mbidark/noor-al-waqt/releases/download/letest/NOOR-AL-WAQT.apk';

  const WATERMARK = '✿\u3164"Mʙɪ\u3164Dᴀʀᴋ"';

  const DISTRICTS = [
    // Dhaka Division (13)
    { name: 'Dhaka', banglaName: 'ঢাকা', division: 'Dhaka', latitude: 23.8103, longitude: 90.4125 },
    { name: 'Faridpur', banglaName: 'ফরিদপুর', division: 'Dhaka', latitude: 23.6071, longitude: 89.8429 },
    { name: 'Gazipur', banglaName: 'গাজীপুর', division: 'Dhaka', latitude: 24.0023, longitude: 90.4264 },
    { name: 'Gopalganj', banglaName: 'গোপালগঞ্জ', division: 'Dhaka', latitude: 23.0051, longitude: 89.8266 },
    { name: 'Kishoreganj', banglaName: 'কিশোরগঞ্জ', division: 'Dhaka', latitude: 24.4449, longitude: 90.7766 },
    { name: 'Madaripur', banglaName: 'মাদারীপুর', division: 'Dhaka', latitude: 23.1641, longitude: 90.1897 },
    { name: 'Manikganj', banglaName: 'মানিকগঞ্জ', division: 'Dhaka', latitude: 23.8617, longitude: 90.0003 },
    { name: 'Munshiganj', banglaName: 'মুন্সীগঞ্জ', division: 'Dhaka', latitude: 23.5422, longitude: 90.5305 },
    { name: 'Narayanganj', banglaName: 'নারায়ণগঞ্জ', division: 'Dhaka', latitude: 23.6238, longitude: 90.5000 },
    { name: 'Narsingdi', banglaName: 'নরসিংদী', division: 'Dhaka', latitude: 23.9322, longitude: 90.7154 },
    { name: 'Rajbari', banglaName: 'রাজবাড়ী', division: 'Dhaka', latitude: 23.7574, longitude: 89.6445 },
    { name: 'Shariatpur', banglaName: 'শরীয়তপুর', division: 'Dhaka', latitude: 23.2423, longitude: 90.4348 },
    { name: 'Tangail', banglaName: 'টাঙ্গাইল', division: 'Dhaka', latitude: 24.2513, longitude: 89.9167 },
    // Chattogram Division (11)
    { name: 'Bandarban', banglaName: 'বান্দরবান', division: 'Chattogram', latitude: 22.1953, longitude: 92.2184 },
    { name: 'Brahmanbaria', banglaName: 'ব্রাহ্মণবাড়িয়া', division: 'Chattogram', latitude: 23.9571, longitude: 91.1119 },
    { name: 'Chandpur', banglaName: 'চাঁদপুর', division: 'Chattogram', latitude: 23.2333, longitude: 90.6713 },
    { name: 'Chittagong', banglaName: 'চট্টগ্রাম', division: 'Chattogram', latitude: 22.3569, longitude: 91.7832 },
    { name: 'Comilla', banglaName: 'কুমিল্লা', division: 'Chattogram', latitude: 23.4607, longitude: 91.1809 },
    { name: "Cox's Bazar", banglaName: 'কক্সবাজার', division: 'Chattogram', latitude: 21.4272, longitude: 92.0058 },
    { name: 'Feni', banglaName: 'ফেনী', division: 'Chattogram', latitude: 23.0159, longitude: 91.3976 },
    { name: 'Khagrachhari', banglaName: 'খাগড়াছড়ি', division: 'Chattogram', latitude: 23.1193, longitude: 91.9847 },
    { name: 'Lakshmipur', banglaName: 'লক্ষ্মীপুর', division: 'Chattogram', latitude: 22.9425, longitude: 90.8412 },
    { name: 'Noakhali', banglaName: 'নোয়াখালী', division: 'Chattogram', latitude: 22.8696, longitude: 91.0994 },
    { name: 'Rangamati', banglaName: 'রাঙ্গামাটি', division: 'Chattogram', latitude: 22.6533, longitude: 92.1789 },
    // Rajshahi Division (8)
    { name: 'Bogura', banglaName: 'বগুড়া', division: 'Rajshahi', latitude: 24.8465, longitude: 89.3773 },
    { name: 'Chapainawabganj', banglaName: 'চাঁপাইনবাবগঞ্জ', division: 'Rajshahi', latitude: 24.5965, longitude: 88.2775 },
    { name: 'Joypurhat', banglaName: 'জয়পুরহাট', division: 'Rajshahi', latitude: 25.0968, longitude: 89.0227 },
    { name: 'Naogaon', banglaName: 'নওগাঁ', division: 'Rajshahi', latitude: 24.7936, longitude: 88.9318 },
    { name: 'Natore', banglaName: 'নাটোর', division: 'Rajshahi', latitude: 24.4206, longitude: 89.0006 },
    { name: 'Pabna', banglaName: 'পাবনা', division: 'Rajshahi', latitude: 24.0064, longitude: 89.2372 },
    { name: 'Rajshahi', banglaName: 'রাজশাহী', division: 'Rajshahi', latitude: 24.3745, longitude: 88.6042 },
    { name: 'Sirajganj', banglaName: 'সিরাজগঞ্জ', division: 'Rajshahi', latitude: 24.4534, longitude: 89.7007 },
    // Khulna Division (10)
    { name: 'Bagerhat', banglaName: 'বাগেরহাট', division: 'Khulna', latitude: 22.6516, longitude: 89.7859 },
    { name: 'Chuadanga', banglaName: 'চুয়াডাঙ্গা', division: 'Khulna', latitude: 23.6402, longitude: 88.8418 },
    { name: 'Jessore', banglaName: 'যশোর', division: 'Khulna', latitude: 23.1634, longitude: 89.2182 },
    { name: 'Jhenaidah', banglaName: 'ঝিনাইদহ', division: 'Khulna', latitude: 23.5450, longitude: 89.1726 },
    { name: 'Khulna', banglaName: 'খুলনা', division: 'Khulna', latitude: 22.8456, longitude: 89.5403 },
    { name: 'Kushtia', banglaName: 'কুষ্টিয়া', division: 'Khulna', latitude: 23.9013, longitude: 89.1205 },
    { name: 'Magura', banglaName: 'মাগুরা', division: 'Khulna', latitude: 23.4873, longitude: 89.4199 },
    { name: 'Meherpur', banglaName: 'মেহেরপুর', division: 'Khulna', latitude: 23.7622, longitude: 88.6318 },
    { name: 'Narail', banglaName: 'নড়াইল', division: 'Khulna', latitude: 23.1725, longitude: 89.5127 },
    { name: 'Satkhira', banglaName: 'সাতক্ষীরা', division: 'Khulna', latitude: 22.7185, longitude: 89.0705 },
    // Barishal Division (6)
    { name: 'Barguna', banglaName: 'বরগুনা', division: 'Barishal', latitude: 22.1592, longitude: 90.1256 },
    { name: 'Barisal', banglaName: 'বরিশাল', division: 'Barishal', latitude: 22.7010, longitude: 90.3535 },
    { name: 'Bhola', banglaName: 'ভোলা', division: 'Barishal', latitude: 22.6859, longitude: 90.6482 },
    { name: 'Jhalokati', banglaName: 'ঝালকাঠি', division: 'Barishal', latitude: 22.6406, longitude: 90.1987 },
    { name: 'Patuakhali', banglaName: 'পটুয়াখালী', division: 'Barishal', latitude: 22.3596, longitude: 90.3299 },
    { name: 'Pirojpur', banglaName: 'পিরোজপুর', division: 'Barishal', latitude: 22.5841, longitude: 89.9720 },
    // Sylhet Division (4)
    { name: 'Habiganj', banglaName: 'হবিগঞ্জ', division: 'Sylhet', latitude: 24.3749, longitude: 91.4155 },
    { name: 'Moulvibazar', banglaName: 'মৌলভীবাজার', division: 'Sylhet', latitude: 24.4829, longitude: 91.7774 },
    { name: 'Sunamganj', banglaName: 'সুনামগঞ্জ', division: 'Sylhet', latitude: 25.0658, longitude: 91.3950 },
    { name: 'Sylhet', banglaName: 'সিলেট', division: 'Sylhet', latitude: 24.8949, longitude: 91.8687 },
    // Rangpur Division (8)
    { name: 'Dinajpur', banglaName: 'দিনাজপুর', division: 'Rangpur', latitude: 25.6217, longitude: 88.6355 },
    { name: 'Gaibandha', banglaName: 'গাইবান্ধা', division: 'Rangpur', latitude: 25.3288, longitude: 89.5281 },
    { name: 'Kurigram', banglaName: 'কুড়িগ্রাম', division: 'Rangpur', latitude: 25.8054, longitude: 89.6362 },
    { name: 'Lalmonirhat', banglaName: 'লালমনিরহাট', division: 'Rangpur', latitude: 25.9923, longitude: 89.2847 },
    { name: 'Nilphamari', banglaName: 'নীলফামারী', division: 'Rangpur', latitude: 25.9318, longitude: 88.8560 },
    { name: 'Panchagarh', banglaName: 'পঞ্চগড়', division: 'Rangpur', latitude: 26.3411, longitude: 88.5542 },
    { name: 'Rangpur', banglaName: 'রংপুর', division: 'Rangpur', latitude: 25.7439, longitude: 89.2752 },
    { name: 'Thakurgaon', banglaName: 'ঠাকুরগাঁও', division: 'Rangpur', latitude: 26.0337, longitude: 88.4617 },
    // Mymensingh Division (4)
    { name: 'Jamalpur', banglaName: 'জামালপুর', division: 'Mymensingh', latitude: 24.9375, longitude: 89.9378 },
    { name: 'Mymensingh', banglaName: 'ময়মনসিংহ', division: 'Mymensingh', latitude: 24.7471, longitude: 90.4203 },
    { name: 'Netrokona', banglaName: 'নেত্রকোনা', division: 'Mymensingh', latitude: 24.8710, longitude: 90.7279 },
    { name: 'Sherpur', banglaName: 'শেরপুর', division: 'Mymensingh', latitude: 25.0205, longitude: 90.0153 }
  ];

  const DISTRICT_ALIASES = {
    chattogram: 'Chittagong',
    cumilla: 'Comilla',
    bogra: 'Bogura',
    jashore: 'Jessore',
    barishal: 'Barisal',
    nawabganj: 'Chapainawabganj',
    'coxs bazar': "Cox's Bazar",
    coxsbazar: "Cox's Bazar"
  };

  function findDistrict(name) {
    const cleaned = String(name || '').trim();
    const exact = DISTRICTS.find(
      (d) => d.name.toLowerCase() === cleaned.toLowerCase() || d.banglaName === cleaned
    );
    if (exact) return exact;
    const key = cleaned.toLowerCase().replace(/[^a-z ]/g, '');
    const alias = DISTRICT_ALIASES[key];
    if (alias) {
      const mapped = DISTRICTS.find((d) => d.name === alias);
      if (mapped) return mapped;
    }
    return DISTRICTS[0];
  }

  const CALCULATION_METHODS = [
    { id: 1, label: 'Karachi (IFB Default)' },
    { id: 3, label: 'Muslim World League' },
    { id: 2, label: 'ISNA (North America)' },
    { id: 4, label: 'Umm al-Qura (Makkah)' },
    { id: 5, label: 'Egyptian General Authority' },
    { id: 7, label: 'Tehran' }
  ];

  const PRAYER_KEYS = [
    { key: 'fajr', name: 'Fajr', bn: 'ফজর' },
    { key: 'sunrise', name: 'Sunrise', bn: 'সূর্যোদয়' },
    { key: 'dhuhr', name: 'Dhuhr', bn: 'যোহর' },
    { key: 'asr', name: 'Asr', bn: 'আসর' },
    { key: 'maghrib', name: 'Maghrib', bn: 'মাগরিব' },
    { key: 'isha', name: 'Isha', bn: 'এশা' }
  ];

  const RADIO_STREAMS = [
    { url: 'https://qurango.net/radio/mix', label: 'Stream 1 · Quran Mix Live' },
    { url: 'https://backup.qurango.net/radio/mix', label: 'Stream 2 · Quran Mix (Backup)' },
    { url: 'https://qurango.net/radio/tarateel', label: 'Stream 3 · Short Recitations (Tarateel)' },
    { url: 'https://qurango.net/radio/abdulbasit_abdulsamad_mojawwad', label: 'Stream 4 · Abdul Basit (Mujawwad)' }
  ];

  const QUOTES = [
    { arabic: 'لَا تَقْنَطُوا مِن رَّحْمَةِ ٱللَّهِ', bangla: 'আল্লাহর রহমত থেকে নিরাশ হয়ো না।' },
    { arabic: 'إِنَّ ٱللَّهَ غَفُورٌ رَّحِيمٌ', bangla: 'নিশ্চয়ই আল্লাহ ক্ষমাশীল, পরম দয়ালু।' },
    { arabic: 'ٱسْتَعِينُوا بِٱلصَّبْرِ وَٱلصَّلَاةِ', bangla: 'ধৈর্য ও নামাজের মাধ্যমে সাহায্য চাও।' },
    { arabic: 'إِنَّ مَعَ ٱلصَّبْرِ نَصْرًا', bangla: 'নিশ্চয়ই ধৈর্যের সাথে রয়েছে সাহায্য।' },
    { arabic: 'وَهُوَ عَلَىٰ كُلِّ شَيْءٍ قَدِيرٌ', bangla: 'তিনি সব কিছুর উপর ক্ষমতাবান।' },
    { arabic: 'وَٱللَّهُ خَيْرُ ٱلرَّازِقِينَ', bangla: 'আল্লাহই সর্বোত্তম রিযিকদাতা।' },
    { arabic: 'إِنَّ ٱللَّهَ يُحِبُّ ٱلْمُحْسِنِينَ', bangla: 'নিশ্চয়ই আল্লাহ সৎকর্মশীলদের ভালোবাসেন।' },
    { arabic: 'وَتَوَكَّلْ عَلَى ٱللَّهِ', bangla: 'আর আল্লাহর উপর ভরসা করো।' },
    { arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ', bangla: 'আল্লাহই আমাদের জন্য যথেষ্ট, তিনিই উত্তম কর্মবিধায়ক।' },
    { arabic: 'ٱلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', bangla: 'নিশ্চয়ই আল্লাহর স্মরণে অন্তর প্রশান্ত হয়।' },
    { arabic: 'رَبَّنَا تَقَبَّلْ مِنَّا', bangla: 'হে আমাদের রব, আমাদের থেকে কবুল করুন।' },
    { arabic: 'رَبِّ ٱغْفِرْ لِي', bangla: 'হে আমার রব, আমাকে ক্ষমা করুন।' },
    { arabic: 'إِنَّ رَبِّي قَرِيبٌ مُّجِيبٌ', bangla: 'নিশ্চয়ই আমার রব নিকটবর্তী ও দোয়া কবুলকারী।' },
    { arabic: 'وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُ مَخْرَجًا', bangla: 'যে আল্লাহকে ভয় করে, তিনি তার জন্য উত্তরণের পথ করে দেন।' },
    { arabic: 'وَيَرْزُقْهُ مِنْ حَيْثُ لَا يَحْتَسِبُ', bangla: 'এবং তাকে এমন স্থান থেকে রিযিক দেন যা সে কল্পনাও করে না।' },
    { arabic: 'إِنَّ ٱللَّهَ لَا يُضِيعُ أَجْرَ ٱلْمُحْسِنِينَ', bangla: 'নিশ্চয়ই আল্লাহ সৎকর্মশীলদের প্রতিদান নষ্ট করেন না।' },
    { arabic: 'وَٱصْبِرْ وَمَا صَبْرُكَ إِلَّا بِٱللَّهِ', bangla: 'ধৈর্য ধারণ করো, আর তোমার ধৈর্য কেবল আল্লাহর সাহায্যে।' },
    { arabic: 'وَٱللَّهُ سَمِيعٌ عَلِيمٌ', bangla: 'আল্লাহ সর্বশ্রোতা, সর্বজ্ঞ।' },
    { arabic: 'إِنَّ ٱللَّهَ يُحِبُّ ٱلتَّوَّابِينَ', bangla: 'নিশ্চয়ই আল্লাহ তওবাকারীদের ভালোবাসেন।' },
    { arabic: 'إِنَّ ٱللَّهَ مَعَ ٱلْمُتَّقِينَ', bangla: 'নিশ্চয়ই আল্লাহ মুত্তাকীদের সাথে আছেন।' },
    { arabic: 'فَٱذْكُرُونِي أَذْكُرْكُمْ', bangla: 'তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব।' },
    { arabic: 'وَلَا تَهِنُوا وَلَا تَحْزَنُوا', bangla: 'তোমরা দুর্বল হয়ো না এবং দুঃখ করো না।' },
    { arabic: 'إِنَّ ٱللَّهَ بِكُلِّ شَيْءٍ عَلِيمٌ', bangla: 'নিশ্চয়ই আল্লাহ সব বিষয়ে অবগত।' },
    { arabic: 'إِنَّ ٱللَّهَ عَلَىٰ كُلِّ شَيْءٍ شَهِيدٌ', bangla: 'নিশ্চয়ই আল্লাহ সব কিছুর উপর সাক্ষী।' },
    { arabic: 'وَٱللَّهُ خَيْرُ ٱلْحَافِظِينَ', bangla: 'আল্লাহই সর্বোত্তম রক্ষক।' },
    { arabic: 'رَبَّنَا ٱغْفِرْ لَنَا ذُنُوبَنَا', bangla: 'হে আমাদের রব, আমাদের গুনাহ ক্ষমা করুন।' },
    { arabic: 'وَٱللَّهُ وَلِيُّ ٱلْمُؤْمِنِينَ', bangla: 'আল্লাহ মুমিনদের অভিভাবক।' },
    { arabic: 'إِنَّ رَحْمَتَ ٱللَّهِ قَرِيبٌ مِّنَ ٱلْمُحْسِنِينَ', bangla: 'নিশ্চয়ই আল্লাহর রহমত সৎকর্মশীলদের নিকটবর্তী।' },
    { arabic: 'إِنَّ ٱللَّهَ يُحِبُّ ٱلْمُتَوَكِّلِينَ', bangla: 'নিশ্চয়ই আল্লাহ ভরসাকারীদের ভালোবাসেন।' },
    { arabic: 'وَمَا ٱللَّهُ بِغَافِلٍ عَمَّا تَعْمَلُونَ', bangla: 'তোমরা যা করো, আল্লাহ সে সম্পর্কে উদাসীন নন।' },
    { arabic: 'رَبِّ ٱشْرَحْ لِي صَدْرِي', bangla: 'হে আমার রব, আমার অন্তর প্রশস্ত করুন।' },
    { arabic: 'وَيَسِّرْ لِي أَمْرِي', bangla: 'আর আমার কাজ সহজ করে দিন।' },
    { arabic: 'رَبَّنَا لَا تُزِغْ قُلُوبَنَا', bangla: 'হে আমাদের রব, আমাদের অন্তরকে বিচ্যুত করবেন না।' },
    { arabic: 'إِنَّ ٱللَّهَ سَرِيعُ ٱلْحِسَابِ', bangla: 'নিশ্চয়ই আল্লাহ দ্রুত হিসাবগ্রহণকারী।' },
    { arabic: 'وَكَفَىٰ بِٱللَّهِ وَكِيلًا', bangla: 'কার্যনির্বাহে আল্লাহই যথেষ্ট।' },
    { arabic: 'إِنَّ ٱللَّهَ لَطِيفٌ خَبِيرٌ', bangla: 'নিশ্চয়ই আল্লাহ সূক্ষ্মদর্শী, সর্বজ্ঞ।' },
    { arabic: 'وَٱللَّهُ غَنِيٌّ حَمِيدٌ', bangla: 'আল্লাহ অমুখাপেক্ষী, প্রশংসিত।' },
    { arabic: 'إِنَّ ٱللَّهَ عَزِيزٌ حَكِيمٌ', bangla: 'নিশ্চয়ই আল্লাহ পরাক্রমশালী, প্রজ্ঞাময়।' },
    { arabic: 'إِنَّ ٱللَّهَ سَمِيعٌ بَصِيرٌ', bangla: 'নিশ্চয়ই আল্লাহ সর্বশ্রোতা, সর্বদ্রষ্টা।' },
    { arabic: 'وَمَا تَشَاءُونَ إِلَّا أَن يَشَاءَ ٱللَّهُ', bangla: 'তোমরা কিছুই ইচ্ছা করতে পারো না, যদি না আল্লাহ চান।' },
    { arabic: 'إِنَّ ٱللَّهَ يَعْفُو عَن كَثِيرٍ', bangla: 'নিশ্চয়ই আল্লাহ অনেক কিছু ক্ষমা করে দেন।' },
    { arabic: 'وَٱللَّهُ ذُو ٱلْفَضْلِ ٱلْعَظِيمِ', bangla: 'আল্লাহ মহা অনুগ্রহশীল।' },
    { arabic: 'إِنَّ ٱللَّهَ رَءُوفٌ رَّحِيمٌ', bangla: 'নিশ্চয়ই আল্লাহ অতিশয় দয়ালু, পরম করুণাময়।' },
    { arabic: 'إِنَّ ٱللَّهَ نِعِمَّا يَعِظُكُم بِهِ', bangla: 'নিশ্চয়ই আল্লাহ তোমাদের উত্তম উপদেশ দেন।' },
    { arabic: 'إِنَّ ٱللَّهَ كَانَ عَلَيْكُمْ رَقِيبًا', bangla: 'নিশ্চয়ই আল্লাহ তোমাদের উপর পর্যবেক্ষক।' }
  ];

  const QURANIC_AYATS = [
    { surah: 'Surah Al-Baqarah · Ayat 152', arabic: 'فَٱذْكُرُونِىٓ أَذْكُرْكُمْ', pronounce: 'ফাযকুরুনি আযকুরকুম', meaning: 'তোমরা আমাকে স্মরণ করো, আমিও তোমাদের স্মরণ করব' },
    { surah: 'Surah Al-Baqarah · Ayat 186', arabic: 'فَإِنِّى قَرِيبٌ ۖ أُجِيبُ دَعْوَةَ ٱلدَّاعِ إِذَا دَعَانِ', pronounce: "ফাইন্নি কারিব। উজিবু দাওয়াতাদ্দায়ি ইযা দা'আনি", meaning: 'নিশ্চয়ই আমি নিকটবর্তী। কেউ আমাকে ডাকলে আমি তার ডাকে সাড়া দিই' },
    { surah: 'Surah Al-Baqarah · Ayat 216', arabic: 'وَعَسَىٰٓ أَن تَكْرَهُوا۟ شَيْـًٔا وَهُوَ خَيْرٌۭ لَّكُمْ', pronounce: 'ওয়া আসা আন তাকরাহু শাইয়ান ওয়া হুয়া খাইরুল্লাকুম', meaning: 'হতে পারে, তোমরা কোনো বিষয়কে অপছন্দ করছ, অথচ তা তোমাদের জন্য কল্যাণকর' },
    { surah: 'Surah Al-Baqarah · Ayat 286', arabic: 'لَا يُكَلِّفُ ٱللَّهُ نَفْسًا إِلَّا وُسْعَهَا', pronounce: 'লা ইউকাল্লিফুল্লাহু নাফসান ইল্লা উসআহা', meaning: 'আল্লাহ কাউকে তার সাধ্যের বাইরে কোনো বোঝা দেন না' },
    { surah: 'Surah Al-Imran · Ayat 139', arabic: 'وَلَا تَهِنُوا۟ وَلَا تَحْزَنُوا۟ وَأَنتُمُ ٱلْأَعْلَوْنَ', pronounce: "ওয়ালা তাহিনু ওয়ালা তাহযানু ওয়া আনতুমুল আ'লাওনা", meaning: 'তোমরা দুর্বল হয়ো না এবং দুঃখ করো না' },
    { surah: 'Surah Al-Imran · Ayat 160', arabic: 'إِن يَنصُرْكُمُ ٱللَّهُ فَلَا غَالِبَ لَكُمْ', pronounce: 'ইয়ানসুরকুমুল্লাহু ফালা গালিবা লাকুম', meaning: 'আল্লাহ যদি তোমাদের সাহায্য করেন, তবে কেউ তোমাদের পরাজিত করতে পারবে না' },
    { surah: 'Surah Al-Imran · Ayat 173', arabic: 'حَسْبُنَا ٱللَّهُ وَنِعْمَ ٱلْوَكِيلُ', pronounce: "হাসবুনাল্লাহু ওয়া নি'মাল ওয়াকিল", meaning: 'আমাদের জন্য আল্লাহই যথেষ্ট এবং তিনিই সর্বোত্তম কর্মবিধায়ক' },
    { surah: 'Surah An-Nisa · Ayat 147', arabic: 'مَا يَفْعَلُ ٱللَّهُ بِعَذَابِكُمْ إِن شَكَرْتُمْ وَءَامَنتُمْ', pronounce: 'মা ইয়াফআলুল্লাহু বিআযাবিকুম ইন শাকারতুম ওয়া আমান্তুম', meaning: 'তোমরা কৃতজ্ঞ ও বিশ্বাসী হলে আল্লাহ তোমাদের শাস্তি দিয়ে কী করবেন?' },
    { surah: "Surah Al-An'am · Ayat 17", arabic: 'وَإِن يَمْسَسْكَ ٱللَّهُ بِضُرٍّ فَلَا كَاشِفَ لَهُۥٓ إِلَّا هُوَ', pronounce: 'ওয়া ইয়ামসাসকাল্লাহু বিদুররিন ফালা কাশিফা লাহু ইল্লা হুয়া', meaning: 'আল্লাহ যদি তোমাকে কোনো কষ্ট দেন, তিনি ছাড়া তা দূর করার কেউ নেই' },
    { surah: "Surah Al-An'am · Ayat 54", arabic: 'كَتَبَ رَبُّكُمْ عَلَىٰ نَفْسِهِ ٱلرَّحْمَةَ', pronounce: 'কাতাবা রাব্বুকুম আলা নাফসিহির রাহমাহ', meaning: 'তোমাদের রব তাঁর নিজের উপর রহমতকে অবধারিত করে নিয়েছেন' },
    { surah: "Surah Al-A'raf · Ayat 56", arabic: 'إِنَّ رَحْمَتَ ٱللَّهِ قَرِيبٌۭ مِّنَ ٱلْمُحْسِنِينَ', pronounce: 'ইন্না রাহমাতাল্লাহি কারিবুম মিনাল মুহসিনিন', meaning: 'নিশ্চয়ই আল্লাহর রহমত সৎকর্মশীলদের নিকটবর্তী' },
    { surah: 'Surah At-Tawbah · Ayat 40', arabic: 'لَا تَحْزَنْ إِنَّ ٱللَّهَ مَعَنَا', pronounce: "লা তাহযান ইন্নাল্লাহা মা'আনা", meaning: 'দুঃখ করো না, নিশ্চয়ই আল্লাহ আমাদের সাথে আছেন' },
    { surah: 'Surah Yunus · Ayat 57', arabic: 'وَشِفَآءٌۭ لِّمَا فِى ٱلصُّدُورِ', pronounce: 'ওয়া শিফাউন লিমা ফিস সুদুর', meaning: 'আর অন্তরে যা আছে তার জন্য রয়েছে আরোগ্য' },
    { surah: 'Surah Hud · Ayat 6', arabic: 'وَمَا مِن دَآبَّةٍۢ فِى ٱلْأَرْضِ إِلَّا عَلَى ٱللَّهِ رِزْقُهَا', pronounce: 'ওয়া মা মিন দাব্বাতিন ফিল আরদি ইল্লা আলাল্লাহি রিযকুহা', meaning: 'পৃথিবীতে এমন কোনো প্রাণী নেই যার রিযিকের দায়িত্ব আল্লাহর উপর নয়' },
    { surah: 'Surah Yusuf · Ayat 64', arabic: 'فَٱللَّهُ خَيْرٌ حَٰفِظًۭا وَهُوَ أَرْحَمُ ٱلرَّٰحِمِينَ', pronounce: 'ফাল্লাহু খাইরুন হাফিযান ওয়া হুয়া আরহামুর রাহিমিন', meaning: 'আল্লাহই সর্বোত্তম রক্ষক এবং তিনি সর্বাধিক দয়ালু' },
    { surah: 'Surah Yusuf · Ayat 87', arabic: 'لَا تَا۟يْـَٔسُوا۟ مِن رَّوْحِ ٱللَّهِ', pronounce: 'লা তাইয়াসু মির রাওহিল্লাহ', meaning: 'তোমরা আল্লাহর রহমত ও সাহায্য থেকে নিরাশ হয়ো না' },
    { surah: 'Surah Yusuf · Ayat 90', arabic: 'إِنَّهُۥ مَن يَتَّقِ وَيَصْبِرْ فَإِنَّ ٱللَّهَ لَا يُضِيعُ أَجْرَ ٱلْمُحْسِنِينَ', pronounce: 'ইন্নাহু মাই ইয়াত্তাকি ওয়া ইয়াসবির ফাইন্নাল্লাহা লা ইউদিইউ আজরাল মুহসিনিন', meaning: 'যে তাকওয়া অবলম্বন করে এবং ধৈর্য ধরে, আল্লাহ তার সৎকর্মের প্রতিদান নষ্ট করেন না' },
    { surah: "Surah Ar-Ra'd · Ayat 11", arabic: 'إِنَّ ٱللَّهَ لَا يُغَيِّرُ مَا بِقَوْمٍ حَتَّىٰ يُغَيِّرُوا۟ مَا بِأَنفُسِهِمْ', pronounce: 'ইন্নাল্লাহা লা ইউগাইয়িরু মা বিকাওমিন হাত্তা ইউগাইয়িরু মা বিআনফুসিহিম', meaning: 'আল্লাহ কোনো জাতির অবস্থা পরিবর্তন করেন না, যতক্ষণ না তারা নিজেদের পরিবর্তন করে' },
    { surah: "Surah Ar-Ra'd · Ayat 28", arabic: 'أَلَا بِذِكْرِ ٱللَّهِ تَطْمَئِنُّ ٱلْقُلُوبُ', pronounce: 'আলা বিযিকরিল্লাহি তাতমাইন্নুল কুলুব', meaning: 'জেনে রাখো, আল্লাহর স্মরণেই অন্তর প্রশান্ত হয়' },
    { surah: 'Surah Ibrahim · Ayat 7', arabic: 'لَئِن شَكَرْتُمْ لَأَزِيدَنَّكُمْ', pronounce: 'লাইইন শাকারতুম লাআযিদান্নাকুম', meaning: 'তোমরা কৃতজ্ঞ হলে আমি অবশ্যই তোমাদের আরও বৃদ্ধি করে দেব' },
    { surah: 'Surah Al-Hijr · Ayat 56', arabic: 'وَمَن يَقْنَطُ مِن رَّحْمَةِ رَبِّهِۦٓ إِلَّا ٱلضَّآلُّونَ', pronounce: 'ওয়া মাই ইয়াকনাতু মির রাহমাতি রাব্বিহি ইল্লাদ্দল্লুন', meaning: 'পথভ্রষ্টরা ছাড়া কে তার রবের রহমত থেকে নিরাশ হয়?' },
    { surah: 'Surah Al-Isra · Ayat 70', arabic: 'وَلَقَدْ كَرَّمْنَا بَنِىٓ ءَادَمَ', pronounce: 'ওয়ালাকাদ কাররামনা বানি আদাম', meaning: 'নিশ্চয়ই আমি আদমসন্তানকে মর্যাদা দান করেছি' },
    { surah: 'Surah Maryam · Ayat 4', arabic: 'وَلَمْ أَكُنۢ بِدُعَآئِكَ رَبِّ شَقِيًّۭا', pronounce: 'ওয়ালাম আকুম বিদুআইকা রাব্বি শাকিয়্যা', meaning: 'হে আমার রব! আপনার কাছে দোয়া করে আমি কখনো ব্যর্থ হইনি' },
    { surah: 'Surah Maryam · Ayat 76', arabic: 'وَيَزِيدُ ٱللَّهُ ٱلَّذِينَ ٱهْتَدَوْا۟ هُدًۭى', pronounce: 'ওয়া ইয়াযিদুল্লাহুল্লাযিনাহতাদাও হুদা', meaning: 'যারা সৎপথে রয়েছে, আল্লাহ তাদের হিদায়াত আরও বৃদ্ধি করেন' },
    { surah: 'Surah Ta-Ha · Ayat 46', arabic: 'لَا تَخَافَآ إِنَّنِى مَعَكُمَآ أَسْمَعُ وَأَرَىٰ', pronounce: "লা তাখাফা ইন্নানি মা'আকুমা আসমাউ ওয়া আরা", meaning: 'ভয় করো না, নিশ্চয়ই আমি তোমাদের সাথে আছি; আমি শুনি এবং দেখি' },
    { surah: 'Surah Ta-Ha · Ayat 114', arabic: 'وَقُل رَّبِّ زِدْنِى عِلْمًۭا', pronounce: 'ওয়া কুল রাব্বি যিদনি ইলমা', meaning: 'আর বলো, হে আমার রব! আমার জ্ঞান বৃদ্ধি করুন' },
    { surah: 'Surah Al-Anbiya · Ayat 35', arabic: 'كُلُّ نَفْسٍۢ ذَآئِقَةُ ٱلْمَوْتِ', pronounce: 'কুল্লু নাফসিন যাইকাতুল মাওত', meaning: 'প্রত্যেক প্রাণীকেই মৃত্যুর স্বাদ গ্রহণ করতে হবে' },
    { surah: 'Surah Al-Anbiya · Ayat 87', arabic: 'لَّآ إِلَٰهَ إِلَّآ أَنتَ سُبْحَٰنَكَ إِنِّى كُنتُ مِنَ ٱلظَّٰلِمِينَ', pronounce: 'লা ইলাহা ইল্লা আন্তা সুবহানাকা ইন্নি কুনতু মিনাজ্জালিমিন', meaning: 'আপনি ছাড়া কোনো ইলাহ নেই। আপনি পবিত্র। নিশ্চয়ই আমি ভুলকারীদের অন্তর্ভুক্ত ছিলাম' },
    { surah: 'Surah Al-Anbiya · Ayat 89', arabic: 'رَبِّ لَا تَذَرْنِى فَرْدًۭا وَأَنتَ خَيْرُ ٱلْوَٰرِثِينَ', pronounce: 'রাব্বি লা তাযারনি ফারদান ওয়া আন্তা খাইরুল ওয়ারিসিন', meaning: 'হে আমার রব! আমাকে একা রেখো না, আপনিই সর্বোত্তম উত্তরাধিকারী' },
    { surah: 'Surah Al-Hajj · Ayat 78', arabic: 'وَمَا جَعَلَ عَلَيْكُمْ فِى ٱلدِّينِ مِنْ حَرَجٍۢ', pronounce: "ওয়া মা জা'আলা আলাইকুম ফিদ্দিনি মিন হারাজ", meaning: 'তিনি দ্বীনের ব্যাপারে তোমাদের উপর কোনো কঠোরতা আরোপ করেননি' },
    { surah: "Surah Al-Mu'minun · Ayat 60", arabic: 'وَٱلَّذِينَ يُؤْتُونَ مَآ ءَاتَوا۟ وَّقُلُوبُهُمْ وَجِلَةٌ', pronounce: 'ওয়াল্লাযিনা ইউতুনা মা আতাও ওয়া কুলুবুহুম ওয়াজিলাহ', meaning: 'যারা দান করে, অথচ তাদের অন্তর ভয়ে কাঁপতে থাকে' },
    { surah: 'Surah Al-Furqan · Ayat 70', arabic: 'فَأُو۟لَٰٓئِكَ يُبَدِّلُ ٱللَّهُ سَيِّـَٔاتِهِمْ حَسَنَٰتٍۢ', pronounce: 'ফাউলাইকা ইউবাদ্দিলুল্লাহু সাইয়িআতিহিম হাসানাত', meaning: 'আল্লাহ তাদের পাপগুলোকে নেকিতে পরিবর্তন করে দেবেন' },
    { surah: "Surah Ash-Shu'ara · Ayat 80", arabic: 'وَإِذَا مَرِضْتُ فَهُوَ يَشْفِينِ', pronounce: 'ওয়া ইযা মারিদতু ফাহুয়া ইয়াশফিন', meaning: 'আমি অসুস্থ হলে তিনিই আমাকে সুস্থ করেন' },
    { surah: 'Surah Al-Qasas · Ayat 24', arabic: 'رَبِّ إِنِّى لِمَآ أَنزَلْتَ إِلَىَّ مِنْ خَيْرٍۢ فَقِيرٌۭ', pronounce: 'রাব্বি ইন্নি লিমা আনযালতা ইলাইয়া মিন খাইরিন ফাকির', meaning: 'হে আমার রব! আপনি আমার জন্য যে কল্যাণ পাঠাবেন, আমি তার মুখাপেক্ষী' },
    { surah: 'Surah Al-Ankabut · Ayat 2', arabic: 'أَحَسِبَ ٱلنَّاسُ أَن يُتْرَكُوٓا۟ أَن يَقُولُوٓا۟ ءَامَنَّا وَهُمْ لَا يُفْتَنُونَ', pronounce: 'আহাসিবান্নাসু আই ইউতরাকু আই ইয়াকুলু আমান্না ওয়া হুম লা ইউফতানুন', meaning: 'মানুষ কি মনে করে যে, শুধু আমরা ঈমান এনেছি বললেই তাদের পরীক্ষা করা হবে না?' },
    { surah: 'Surah Al-Ankabut · Ayat 56', arabic: 'يَٰعِبَادِىَ ٱلَّذِينَ ءَامَنُوٓا۟ إِنَّ أَرْضِى وَٰسِعَةٌۭ', pronounce: 'ইয়া ইবাদিয়াল্লাযিনা আমানু ইন্না আরদি ওয়াসিয়াহ', meaning: 'হে আমার ঈমানদার বান্দারা! নিশ্চয়ই আমার পৃথিবী প্রশস্ত' },
    { surah: 'Surah Al-Ankabut · Ayat 69', arabic: 'وَٱلَّذِينَ جَٰهَدُوا۟ فِينَا لَنَهْدِيَنَّهُمْ سُبُلَنَا', pronounce: 'ওয়াল্লাযিনা জাহাদু ফিনা লানাহদিয়ান্নাহুম সুবুলানা', meaning: 'যারা আমার পথে চেষ্টা করে, আমি অবশ্যই তাদের আমার পথ দেখাব' },
    { surah: 'Surah Ar-Rum · Ayat 60', arabic: 'فَٱصْبِرْ إِنَّ وَعْدَ ٱللَّهِ حَقٌّۭ', pronounce: 'ফাসবির ইন্না ওয়াদাল্লাহি হাক্ক', meaning: 'ধৈর্য ধরো, নিশ্চয়ই আল্লাহর প্রতিশ্রুতি সত্য' },
    { surah: 'Surah Luqman · Ayat 22', arabic: 'وَمَن يُسْلِمْ وَجْهَهُۥٓ إِلَى ٱللَّهِ وَهُوَ مُحْسِنٌۭ', pronounce: 'ওয়া মাই ইউসলিম ওয়াজহাহু ইলাল্লাহি ওয়া হুয়া মুহসিন', meaning: 'যে নিজেকে আল্লাহর কাছে সমর্পণ করে এবং সৎকর্মশীল হয়' },
    { surah: 'Surah Al-Ahzab · Ayat 3', arabic: 'وَتَوَكَّلْ عَلَى ٱللَّهِ ۚ وَكَفَىٰ بِٱللَّهِ وَكِيلًۭا', pronounce: 'ওয়া তাওয়াক্কাল আলাল্লাহি ওয়া কাফা বিল্লাহি ওয়াকিলা', meaning: 'আল্লাহর উপর ভরসা করো, কর্মবিধায়ক হিসেবে আল্লাহই যথেষ্ট' },
    { surah: 'Surah Al-Ahzab · Ayat 41', arabic: 'يَٰٓأَيُّهَا ٱلَّذِينَ ءَامَنُوا۟ ٱذْكُرُوا۟ ٱللَّهَ ذِكْرًۭا كَثِيرًۭا', pronounce: 'ইয়া আইয়ুহাল্লাযিনা আমানুযকুরুল্লাহা যিকরান কাছিরা', meaning: 'হে ঈমানদারগণ! তোমরা আল্লাহকে অধিক পরিমাণে স্মরণ করো' },
    { surah: 'Surah Az-Zumar · Ayat 10', arabic: 'إِنَّمَا يُوَفَّى ٱلصَّٰبِرُونَ أَجْرَهُم بِغَيْرِ حِسَابٍۢ', pronounce: 'ইন্নামা ইউওয়াফফাস সাবিরুনা আজরাহুম বিগাইরি হিসাব', meaning: 'ধৈর্যশীলদের প্রতিদান হিসাব ছাড়াই পূর্ণভাবে দেওয়া হবে' },
    { surah: 'Surah Az-Zumar · Ayat 53', arabic: 'لَا تَقْنَطُوا۟ مِن رَّحْمَةِ ٱللَّهِ', pronounce: 'লা তাকনাতু মির রাহমাতিল্লাহ', meaning: 'তোমরা আল্লাহর রহমত থেকে নিরাশ হয়ো না' },
    { surah: 'Surah Ghafir · Ayat 60', arabic: 'ٱدْعُونِىٓ أَسْتَجِبْ لَكُمْ', pronounce: 'উদউনি আসতাজিব লাকুম', meaning: 'তোমরা আমাকে ডাকো, আমি তোমাদের ডাকে সাড়া দেব' },
    { surah: 'Surah Fussilat · Ayat 30', arabic: 'أَلَّا تَخَافُوا۟ وَلَا تَحْزَنُوا۟', pronounce: 'আল্লা তাখাফু ওয়ালা তাহযানু', meaning: 'তোমরা ভয় করো না এবং দুঃখও করো না' },
    { surah: 'Surah Ash-Shura · Ayat 43', arabic: 'وَلَمَن صَبَرَ وَغَفَرَ إِنَّ ذَٰلِكَ لَمِنْ عَزْمِ ٱلْأُمُورِ', pronounce: 'ওয়ালামান সাবারা ওয়া গাফারা ইন্না যালিকা লামিন আযমিল উমুর', meaning: 'যে ধৈর্য ধরে এবং ক্ষমা করে, নিশ্চয়ই এটি দৃঢ়সংকল্পের কাজ' },
    { surah: 'Surah Ad-Dukhan · Ayat 59', arabic: 'فَٱرْتَقِبْ إِنَّهُم مُّرْتَقِبُونَ', pronounce: 'ফারতাকিব ইন্নাহুম মুরতাকিবুন', meaning: 'তুমি অপেক্ষা করো, তারাও অপেক্ষা করছে' },
    { surah: 'Surah Al-Qamar · Ayat 17', arabic: 'وَلَقَدْ يَسَّرْنَا ٱلْقُرْءَانَ لِلذِّكْرِ فَهَلْ مِن مُّدَّكِرٍۢ', pronounce: 'ওয়ালাকাদ ইয়াসসারনাল কুরআনা লিযযিকরি ফাহাল মিন মুদ্দাকির', meaning: 'আমি অবশ্যই কুরআনকে উপদেশ গ্রহণের জন্য সহজ করেছি, অতএব উপদেশ গ্রহণকারী কেউ আছে কি?' },
    { surah: 'Surah Ar-Rahman · Ayat 13', arabic: 'فَبِأَىِّ ءَالَآءِ رَبِّكُمَا تُكَذِّبَانِ', pronounce: 'ফাবিআইয়ি আলা-ই রাব্বিকুমা তুকাযযিবান', meaning: 'তোমরা তোমাদের রবের কোন কোন অনুগ্রহকে অস্বীকার করবে?' },
    { surah: 'Surah Al-Hadid · Ayat 4', arabic: 'وَهُوَ مَعَكُمْ أَيْنَ مَا كُنتُمْ', pronounce: "ওয়া হুয়া মা'আকুম আইনা মা কুনতুম", meaning: 'তোমরা যেখানেই থাকো, তিনি তোমাদের সাথেই আছেন' },
    { surah: 'Surah Al-Hashr · Ayat 18', arabic: 'وَلْتَنظُرْ نَفْسٌۭ مَّا قَدَّمَتْ لِغَدٍۢ', pronounce: 'ওয়ালতানযুর নাফসুম মা কাদ্দামাত লিগাদ', meaning: 'প্রত্যেক মানুষের উচিত সে আগামী দিনের জন্য কী পাঠিয়েছে তা চিন্তা করা' },
    { surah: 'Surah Al-Mumtahanah · Ayat 4', arabic: 'عَلَيْهِ تَوَكَّلْنَا وَإِلَيْهِ أَنَبْنَا', pronounce: 'আলাইহি তাওয়াক্কালনা ওয়া ইলাইহি আনাবনা', meaning: 'আমরা তাঁরই উপর ভরসা করেছি এবং তাঁরই দিকে ফিরে এসেছি' },
    { surah: 'Surah At-Taghabun · Ayat 11', arabic: 'وَمَن يُؤْمِنۢ بِٱللَّهِ يَهْدِ قَلْبَهُۥ', pronounce: 'ওয়া মাই ইউমিন বিল্লাহি ইয়াহদি কালবাহ', meaning: 'যে আল্লাহর প্রতি ঈমান আনে, তিনি তার অন্তরকে সৎপথে পরিচালিত করেন' },
    { surah: 'Surah At-Talaq · Ayat 2', arabic: 'وَمَن يَتَّقِ ٱللَّهَ يَجْعَل لَّهُۥ مَخْرَجًۭا', pronounce: 'ওয়া মাই ইয়াত্তাকিল্লাহা ইয়াজআল্লাহু মাখরাজা', meaning: 'যে আল্লাহকে ভয় করে, আল্লাহ তার জন্য উত্তরণের পথ তৈরি করে দেন' },
    { surah: 'Surah At-Talaq · Ayat 3', arabic: 'وَمَن يَتَوَكَّلْ عَلَى ٱللَّهِ فَهُوَ حَسْبُهُ', pronounce: 'ওয়া মাই ইয়াতাওয়াক্কাল আলাল্লাহি ফাহুয়া হাসবুহ', meaning: 'যে আল্লাহর উপর ভরসা করে, আল্লাহই তার জন্য যথেষ্ট' },
    { surah: 'Surah Al-Mulk · Ayat 2', arabic: 'ٱلَّذِى خَلَقَ ٱلْمَوْتَ وَٱلْحَيَوٰةَ لِيَبْلُوَكُمْ', pronounce: 'আল্লাযি খালাকাল মাওতা ওয়াল হায়াতা লিয়াবলুওয়াকুম', meaning: 'তিনি মৃত্যু ও জীবন সৃষ্টি করেছেন তোমাদের পরীক্ষা করার জন্য' },
    { surah: 'Surah Al-Qalam · Ayat 48', arabic: 'فَٱصْبِرْ لِحُكْمِ رَبِّكَ', pronounce: 'ফাসবির লিহুকমি রাব্বিকা', meaning: 'তোমার রবের ফয়সালার জন্য ধৈর্য ধরো' },
    { surah: 'Surah Al-Fajr · Ayat 27-28', arabic: 'يَٰٓأَيَّتُهَا ٱلنَّفْسُ ٱلْمُطْمَئِنَّةُ ۝ ٱرْجِعِىٓ إِلَىٰ رَبِّكِ رَاضِيَةًۭ مَّرْضِيَّةًۭ', pronounce: 'ইয়া আইয়াতুহান নাফসুল মুতমাইন্নাহ। ইরজিঈ ইলা রাব্বিকি রাদিয়াতাম মারদিয়্যাহ', meaning: 'হে প্রশান্ত আত্মা! তুমি তোমার রবের দিকে ফিরে এসো, তুমি সন্তুষ্ট এবং তিনি তোমার প্রতি সন্তুষ্ট' },
    { surah: 'Surah Ash-Shams · Ayat 9', arabic: 'قَدْ أَفْلَحَ مَن زَكَّىٰهَا', pronounce: 'কাদ আফলাহা মান যাক্কাহা', meaning: 'সফল হয়েছে সে, যে নিজের আত্মাকে পরিশুদ্ধ করেছে' },
    { surah: 'Surah Ash-Sharh · Ayat 5-6', arabic: 'فَإِنَّ مَعَ ٱلْعُسْرِ يُسْرًا ۝ إِنَّ مَعَ ٱلْعُسْرِ يُسْرًا', pronounce: "ফাইন্না মা'আল উসরি ইউসরা। ইন্না মা'আল উসরি ইউসরা", meaning: 'নিশ্চয়ই কষ্টের সাথেই আছে স্বস্তি। নিশ্চয়ই কষ্টের সাথেই আছে স্বস্তি' },
    { surah: 'Surah Ad-Duha · Ayat 3', arabic: 'مَا وَدَّعَكَ رَبُّكَ وَمَا قَلَىٰ', pronounce: "মা ওয়াদ্দা'আকা রাব্বুকা ওয়া মা কালা", meaning: 'তোমার রব তোমাকে ত্যাগ করেননি এবং তোমার প্রতি বিরূপও হননি' },
    { surah: 'Surah Ad-Duha · Ayat 5', arabic: 'وَلَسَوْفَ يُعْطِيكَ رَبُّكَ فَتَرْضَىٰ', pronounce: "ওয়ালাসাওফা ইউ'তিক রাব্বুকা ফাতারদা", meaning: 'তোমার রব অবশ্যই তোমাকে এত দান করবেন যে তুমি সন্তুষ্ট হয়ে যাবে' },
    { surah: 'Surah Ad-Duha · Ayat 7', arabic: 'وَوَجَدَكَ ضَآلًّۭا فَهَدَىٰ', pronounce: 'ওয়া ওয়াজাদাকা দাল্লান ফাহাদা', meaning: 'তিনি তোমাকে পথের সন্ধান দিয়ে সৎপথে পরিচালিত করেছেন' },
    { surah: 'Surah Ad-Duha · Ayat 11', arabic: 'وَأَمَّا بِنِعْمَةِ رَبِّكَ فَحَدِّثْ', pronounce: "ওয়া আম্মা বিনি'মাতি রাব্বিকা ফাহাদ্দিস", meaning: 'আর তোমার রবের অনুগ্রহের কথা প্রকাশ করো' },
    { surah: 'Surah At-Tin · Ayat 4', arabic: 'لَقَدْ خَلَقْنَا ٱلْإِنسَٰنَ فِىٓ أَحْسَنِ تَقْوِيمٍۢ', pronounce: 'লাকাদ খালাকনাল ইনসানা ফি আহসানি তাকউইম', meaning: 'নিশ্চয়ই আমি মানুষকে সর্বোত্তম গঠনে সৃষ্টি করেছি' },
    { surah: 'Surah Al-Inshiqaq · Ayat 6', arabic: 'إِنَّكَ كَادِحٌ إِلَىٰ رَبِّكَ كَدْحًۭا فَمُلَٰقِيهِ', pronounce: 'ইন্নাকা কাদিহুন ইলা রাব্বিকা কাদহান ফামুলাকিহ', meaning: 'হে মানুষ! তুমি তোমার রবের দিকে কঠোর পরিশ্রম করে এগিয়ে যাচ্ছ, অতঃপর অবশ্যই তাঁর সাক্ষাৎ লাভ করবে' }
  ];

  const RAKAT_DETAILS = [
    {
      titleEn: 'Fajr', titleBn: 'ফজর', totalSummaryEn: '4 Rakats', totalSummaryBn: '৪ রাকাত',
      compactBreakdown: '2 Sunnah (M) · 2 Fard',
      segments: ['২ সুন্নাত মুয়াক্কাদাহ', '২ ফরজ'],
      schoolNoteBn: 'চার মাযহাবেই ২ ফরজের পূর্বে ২ রাকাত সুন্নাত মুয়াক্কাদাহ প্রমাণিত।'
    },
    {
      titleEn: 'Dhuhr', titleBn: 'যোহর', totalSummaryEn: '10 Rakats (+2 Nafl)', totalSummaryBn: '১০ রাকাত (+২ নফল)',
      compactBreakdown: '4 Sunnah (M) · 4 Fard · 2 Sunnah (M)',
      segments: ['৪ সুন্নাত মুয়াক্কাদাহ', '৪ ফরজ', '২ সুন্নাত মুয়াক্কাদাহ', '২ নফল (ঐচ্ছিক)'],
      schoolNoteBn: 'হানাফি মতে ফরজের পূর্বে ৪ সুন্নাত একসাথে, শাফেঈ ও হাম্বলি মতে ২+২ রাকাত করে পড়া উত্তম।'
    },
    {
      titleEn: 'Asr', titleBn: 'আসর', totalSummaryEn: '8 Rakats (4 Fard)', totalSummaryBn: '৮ রাকাত (৪ ফরজ)',
      compactBreakdown: '4 Sunnah (GM) · 4 Fard',
      segments: ['৪ সুন্নাত গাইরে মুয়াক্কাদাহ', '৪ ফরজ'],
      schoolNoteBn: 'আসরের পূর্বের ৪ রাকাত সুন্নাত গাইরে মুয়াক্কাদাহ — পড়া উত্তম, না পড়লে গুনাহ নেই।'
    },
    {
      titleEn: 'Maghrib', titleBn: 'মাগরিব', totalSummaryEn: '5 Rakats (+2 Nafl)', totalSummaryBn: '৫ রাকাত (+২ নফল)',
      compactBreakdown: '3 Fard · 2 Sunnah (M)',
      segments: ['৩ ফরজ', '২ সুন্নাত মুয়াক্কাদাহ', '২ নফল (ঐচ্ছিক)'],
      schoolNoteBn: 'সকল মাযহাবেই ৩ ফরজ এবং তার পরে ২ রাকাত সুন্নাত মুয়াক্কাদাহ সুনির্দিষ্ট।'
    },
    {
      titleEn: 'Isha', titleBn: 'এশা', totalSummaryEn: '13–17 Rakats (incl. Witr)', totalSummaryBn: '১৩–১৭ রাকাত (বিতরসহ)',
      compactBreakdown: '4 Sunnah (GM) · 4 Fard · 2 Sunnah (M) · 3 Witr',
      segments: ['৪ সুন্নাত গাইরে মুয়াক্কাদাহ', '৪ ফরজ', '২ সুন্নাত মুয়াক্কাদাহ', '২ নফল (ঐচ্ছিক)', '৩ বিতর', '২ নফল (বসে/দাঁড়িয়ে)'],
      schoolNoteBn: 'হানাফি মতে ৩ রাকাত বিতর ওয়াজিব ও এক সালামে আদায় করা হয়। শাফেঈ/মালিকি/হাম্বলি মতে বিতর সুন্নাত মুয়াক্কাদাহ এবং ২+১ বা বিজোড় সংখ্যায় পড়া যায়।'
    },
    {
      titleEn: 'Jumma (Friday)', titleBn: 'জুম্মা', totalSummaryEn: '14 Rakats (incl. 2 Fard)', totalSummaryBn: '১৪ রাকাত (২ ফরজ)',
      compactBreakdown: '4 Sunnah (M) · 2 Fard · 4 Sunnah (M) · 2 Sunnah (M)',
      segments: ['৪ সুন্নাত (পূর্বে)', '২ ফরজ (জামাতসহ)', '৪ সুন্নাত (পরে)', '২ সুন্নাত মুয়াক্কাদাহ', '২ নফল (ঐচ্ছিক)'],
      schoolNoteBn: 'খুতবার পর ২ রাকাত ফরজ সর্বসম্মত। হানাফি মতে পূর্বে ৪ ও পরে ৪+২ সুন্নাত প্রচলিত; অন্যান্য মাযহাবে পরে ২ বা ৪ সুন্নাতের কথা এসেছে।'
    }
  ];

  const IMPORTANT_ISLAMIC_DATES = [
    { month: 'Muḥarram', day: 1, titleEn: 'Islamic New Year', titleBn: 'হিজরী নববর্ষ' },
    { month: 'Muḥarram', day: 10, titleEn: 'Day of Ashura', titleBn: 'পবিত্র আশুরা' },
    { month: 'Rabīʿ al-awwal', day: 12, titleEn: 'Eid-e-Milad-un-Nabi', titleBn: 'ঈদে মিলাদুন্নবী' },
    { month: 'Rajab', day: 27, titleEn: 'Shab-e-Miraj', titleBn: 'শবে মেরাজ' },
    { month: 'Shaʿbān', day: 15, titleEn: 'Shab-e-Barat', titleBn: 'শবে বরাত' },
    { month: 'Ramaḍān', day: 1, titleEn: 'Start of Ramadan', titleBn: 'রমজান শুরু' },
    { month: 'Ramaḍān', day: 27, titleEn: 'Laylatul Qadr', titleBn: 'শবে কদর (সম্ভাব্য)' },
    { month: 'Shawwāl', day: 1, titleEn: 'Eid al-Fitr', titleBn: 'ঈদুল ফিতর' },
    { month: 'Dhū al-Ḥijjah', day: 9, titleEn: 'Day of Arafah', titleBn: 'আরাফার দিন' },
    { month: 'Dhū al-Ḥijjah', day: 10, titleEn: 'Eid al-Adha', titleBn: 'ঈদুল আজহা' }
  ];

  const RECITATIONS = [
    { id: 'sana', titleEn: 'Sana (Opening Supplication)', titleBn: 'সানা (নামাজের শুরুতে)', category: 'Opening', arabic: 'سُبْحَانَكَ اللَّهُمَّ وَبِحَمْدِكَ، وَتَبَارَكَ اسْمُكَ، وَتَعَالَى جَدُّكَ، وَلَا إِلَٰهَ غَيْرُكَ', pronunciationBn: "সুবহানাকা আল্লাহুম্মা ওয়া বিহামদিকা, ওয়া তাবারাকাসমুকা, ওয়া তা'আলা জাদ্দুকা, ওয়া লা ইলাহা গাইরুক।", meaningBn: 'হে আল্লাহ! আপনি পবিত্র ও প্রশংসাময়। আপনার নাম বরকতময়, আপনার মর্যাদা সুউচ্চ এবং আপনি ব্যতীত কোনো উপাস্য নেই।', whenWhereBn: '১ম রাকাতে তাকবীরে তাহরিমার পর হাত বেঁধে নীরবে পড়া হয়।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: "শাফেঈ মতে এই দোয়ার পরিবর্তে 'ওয়াজ্জাহতু ওয়াজহিয়া...' (ইসতিফতাহ) দোয়াও পড়া সুন্নাত।" },
    { id: 'taawwudh', titleEn: "Ta'awwudh (Seeking Refuge)", titleBn: "তা'আউয (আউযুবিল্লাহ)", category: 'Opening', arabic: 'أَعُوذُ بِاللَّهِ مِنَ الشَّيْطَانِ الرَّجِيمِ', pronunciationBn: 'আউযু বিল্লাহি মিনাশ শাইতানির রাজীম।', meaningBn: 'আমি বিতাড়িত শয়তান থেকে আল্লাহর নিকট আশ্রয় প্রার্থনা করছি।', whenWhereBn: '১ম রাকাতে সানার পর সূরা ফাতিহা শুরুর আগে নীরবে পড়া হয়।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'হানাফি মতে শুধু ১ম রাকাতে; শাফেঈ মতে প্রতিটি রাকাতে ফাতিহার পূর্বে পড়া সুন্নাত।' },
    { id: 'tasmiyah', titleEn: 'Tasmiyah (Bismillah)', titleBn: 'তাসমিয়াহ (বিসমিল্লাহ)', category: 'Opening', arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', pronunciationBn: 'বিসমিল্লাহির রাহমানির রাহীম।', meaningBn: 'পরম করুণাময় অসীম দয়ালু আল্লাহর নামে শুরু করছি।', whenWhereBn: 'প্রতিটি রাকাতে সূরা ফাতিহার পূর্বে পড়া হয়।', hanafi: 'SUNNAH', shafi: 'FARD', note: 'হানাফি মতে বিসমিল্লাহ ফাতিহার অংশ নয়, তাই নীরবে পড়া সুন্নাত। শাফেঈ মতে এটি সূরা ফাতিহার ১ম আয়াত।' },
    { id: 'fatihah', titleEn: 'Surah Al-Fatihah (Complete 7 Ayahs)', titleBn: 'সূরা আল-ফাতিহা (সম্পূর্ণ ৭ আয়াত)', category: 'Surah', arabic: 'بِسْمِ ٱللَّهِ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ﴿١﴾ ٱلْحَمْدُ لِلَّهِ رَبِّ ٱلْعَٰلَمِينَ ﴿٢﴾ ٱلرَّحْمَٰنِ ٱلرَّحِيمِ ﴿٣﴾ مَٰلِكِ يَوْمِ ٱلدِّينِ ﴿٤﴾ إِيَّاكَ نَعْبُدُ وَإِيَّاكَ نَسْتَعِينُ ﴿٥﴾ ٱهْدِنَا ٱلصِّرَٰطَ ٱلْمُسْتَقِيمَ ﴿٦﴾ صِرَٰطَ ٱلَّذِينَ أَنْعَمْتَ عَلَيْهِمْ غَيْرِ ٱلْمَغْضُوبِ عَلَيْهِمْ وَلَا ٱلضَّآلِّينَ ﴿٧﴾', pronunciationBn: "১. বিসমিল্লাহির রাহমানির রাহীম। ২. আলহামদু লিল্লাহি রাব্বিল আলামীন। ৩. আর-রাহমানির রাহীম। ৪. মালিকি ইয়াওমিদ্দীন। ৫. ইয়্যাকা না'বুদু ওয়া ইয়্যাকা নাসতাঈন। ৬. ইহদিনাস সিরাতাল মুস্তাকীম। ৭. সিরাতাল্লাযীনা আন'আমতা আলাইহিম, গাইরিল মাগদূবি আলাইহিম ওয়া লাদ-দাল্লীন। (আমীন)", meaningBn: '১. পরম করুণাময় অসীম দয়ালু আল্লাহর নামে। ২. সকল প্রশংসা বিশ্বজগতের প্রতিপালক আল্লাহর জন্য। ৩. যিনি পরম করুণাময়, দয়ালু। ৪. বিচার দিনের মালিক। ৫. আমরা কেবল আপনারই ইবাদত করি এবং আপনারই সাহায্য চাই। ৬. আমাদের সরল পথ দেখান। ৭. তাদের পথ, যাদের আপনি অনুগ্রহ করেছেন; তাদের নয় যারা ক্রোধগ্রস্ত ও পথভ্রষ্ট।', whenWhereBn: 'প্রত্যেক রাকাতে কিয়ামে দাঁড়ানো অবস্থায় পড়া হয়।', hanafi: 'WAJIB', shafi: 'FARD', note: 'জামাতে ইমামের পেছনে: হানাফি মতে মুক্তাদী চুপ থাকবেন ও ইমামের কিরাত শুনবেন। শাফেঈ মতে মুক্তাদীও নীরবে ফাতিহা পড়বেন।' },
    { id: 'ikhlas', titleEn: 'Surah Al-Ikhlas (112)', titleBn: 'সূরা আল-ইখলাস (কুল হুওয়াল্লাহু)', category: 'Surah', arabic: 'قُلْ هُوَ ٱللَّهُ أَحَدٌ ﴿١﴾ ٱللَّهُ ٱلصَّمَدُ ﴿٢﴾ لَمْ يَلِدْ وَلَمْ يُولَدْ ﴿٣﴾ وَلَمْ يَكُن لَّهُۥ كُفُوًا أَحَدٌۢ ﴿٤﴾', pronunciationBn: '১. কুল হুওয়াল্লাহু আহাদ। ২. আল্লাহুস সামাদ। ৩. লাম ইয়ালিদ ওয়া লাম ইউলাদ। ৪. ওয়া লাম ইয়াকুল্লাহু কুফুওয়ান আহাদ।', meaningBn: 'বলুন, তিনি আল্লাহ এক ও অদ্বিতীয়। আল্লাহ অমুখাপেক্ষী। তিনি কাউকে জন্ম দেননি এবং তাঁকেও জন্ম দেওয়া হয়নি। তাঁর সমতুল্য কেউ নেই।', whenWhereBn: '১ম ও ২য় রাকাতে সূরা ফাতিহার পর অতিরিক্ত সূরা হিসেবে।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'অতিরিক্ত সূরা বা ৩ ছোট আয়াত মেলানো হানাফি মতে ওয়াজিব এবং শাফেঈ মতে সুন্নাত।' },
    { id: 'kawthar', titleEn: 'Surah Al-Kawthar (108)', titleBn: 'সূরা আল-কাওসার', category: 'Surah', arabic: 'إِنَّآ أَعْطَيْنَٰكَ ٱلْكَوْثَرَ ﴿١﴾ فَصَلِّ لِرَبِّكَ وَٱنْحَرْ ﴿٢﴾ إِنَّ شَانِئَكَ هُوَ ٱلْأَبْتَرُ ﴿٣﴾', pronunciationBn: "১. ইন্না আ'তাইনাকাল কাওসার। ২. ফাসাল্লি লিরাব্বিকা ওয়ানহার। ৩. ইন্না শানিয়াকা হুওয়াল আবতার।", meaningBn: 'নিশ্চয়ই আমি আপনাকে কাওসার দান করেছি। অতএব আপনার প্রতিপালকের উদ্দেশ্যে নামাজ পড়ুন ও কুরবানি করুন। নিশ্চয়ই আপনার শত্রুই নির্বংশ।', whenWhereBn: 'সূরা ফাতিহার পর সংক্ষিপ্ত সূরা হিসেবে অত্যন্ত সহজ ও বহুল পঠিত।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'অতিরিক্ত সূরা হিসেবে ৩ আয়াতের এই সূরা যথেষ্ট।' },
    { id: 'asr', titleEn: 'Surah Al-Asr (103)', titleBn: 'সূরা আল-আসর', category: 'Surah', arabic: 'وَٱلْعَصْرِ ﴿١﴾ إِنَّ ٱلْإِنسَٰنَ لَفِى خُسْرٍ ﴿٢﴾ إِلَّا ٱلَّذِينَ ءَامَنُوا۟ وَعَمِلُوا۟ ٱلصَّٰلِحَٰتِ وَتَوَاصَوْا۟ بِٱلْحَقِّ وَتَوَاصَوْا۟ بِٱلصَّبْرِ ﴿٣﴾', pronunciationBn: '১. ওয়াল আসর। ২. ইন্নাল ইনসানা লাফী খুসর। ৩. ইল্লাল্লাযীনা আমানু ওয়া আমিলুস সালিহাতি ওয়া তাওয়াসাও বিল-হাক্কি ওয়া তাওয়াসাও বিস-সাবর।', meaningBn: 'সময়ের শপথ! নিশ্চয়ই মানুষ ক্ষতির মধ্যে রয়েছে। তবে তারা নয় যারা ঈমান এনেছে, সৎকর্ম করেছে এবং পরস্পরকে সত্য ও ধৈর্যের উপদেশ দিয়েছে।', whenWhereBn: 'সূরা ফাতিহার পর ১ম বা ২য় রাকাতে পাঠ করা যায়।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'একা ও জামাত উভয় নামাজে অতিরিক্ত সূরা হিসেবে পড়া যায়।' },
    { id: 'falaq', titleEn: 'Surah Al-Falaq (113)', titleBn: 'সূরা আল-ফালাক', category: 'Surah', arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلْفَلَقِ ﴿١﴾ مِن شَرِّ مَا خَلَقَ ﴿٢﴾ وَمِن شَرِّ غَاسِقٍ إِذَا وَقَبَ ﴿٣﴾ وَمِن شَرِّ ٱلنَّفَّٰثَٰتِ فِى ٱلْعُقَدِ ﴿٤﴾ وَمِن شَرِّ حَاسِدٍ إِذَا حَسَدَ ﴿٥﴾', pronunciationBn: '১. কুল আউযু বিরাব্বিল ফালাক। ২. মিন শাররি মা খালাক। ৩. ওয়া মিন শাররি গাসিকিন ইযা ওয়াকাব। ৪. ওয়া মিন শাররিন নাফফাসাতি ফিল উকাদ। ৫. ওয়া মিন শাররি হাসিদিন ইযা হাসাদ।', meaningBn: 'বলুন, আমি আশ্রয় চাই ভোরের প্রতিপালকের, তাঁর সৃষ্ট সকল অনিষ্ট থেকে...', whenWhereBn: 'সূরা ফাতিহার পর ১ম বা ২য় রাকাতে পড়া যায়।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'ফজর, মাগরিব ও বিতর নামাজে বিশেষভাবে পাঠ করা উত্তম।' },
    { id: 'nas', titleEn: 'Surah An-Nas (114)', titleBn: 'সূরা আন-নাস', category: 'Surah', arabic: 'قُلْ أَعُوذُ بِرَبِّ ٱلنَّاسِ ﴿١﴾ مَلِكِ ٱلنَّاسِ ﴿٢﴾ إِلَٰهِ ٱلنَّاسِ ﴿٣﴾ مِن شَرِّ ٱلْوَسْوَاسِ ٱلْخَنَّاسِ ﴿٤﴾ ٱلَّذِى يُوَسْوِسُ فِى صُدُورِ ٱلنَّاسِ ﴿٥﴾ مِنَ ٱلْجِنَّةِ وَٱلنَّاسِ ﴿٦﴾', pronunciationBn: '১. কুল আউযু বিরাব্বিন-নাস। ২. মালিকিন-নাস। ৩. ইলাহিন-নাস। ৪. মিন শাররিল ওয়াসওয়াসিল খান্নাস। ৫. আল্লাযী ইউওয়াসভিসু ফী সুদূরিন-নাস। ৬. মিনাল জিন্নাতি ওয়ান-নাস।', meaningBn: 'বলুন, আমি আশ্রয় চাই মানুষের প্রতিপালকের, মানুষের অধিপতির, মানুষের উপাস্যের...', whenWhereBn: 'সাধারণত ২য় রাকাতে সূরা ফালাকের পর বা ফাতিহার পর পড়া হয়।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'কুরআনের শেষ সূরা; নামাজের তারতীব বজায় রাখা উত্তম।' },
    { id: 'ruku', titleEn: 'Ruku Tasbih', titleBn: 'রুকুর তাসবিহ', category: 'Posture', arabic: 'سُبْحَانَ رَبِّيَ الْعَظِيمِ', pronunciationBn: 'সুবহানা রাব্বিয়াল আজীম। (৩, ৫ বা ৭ বার)', meaningBn: 'আমি আমার মহান প্রতিপালকের পবিত্রতা ঘোষণা করছি।', whenWhereBn: 'রুকুতে পিঠ সোজা রেখে উভয় হাঁটু ধরে কমপক্ষে ৩ বার।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'রুকু ফরজ ও স্থির থাকা হানাফি মতে ওয়াজিব, শাফেঈ মতে ফরজ।' },
    { id: 'qawmah', titleEn: 'Qawmah (Rising from Ruku)', titleBn: 'কওমা (রুকু থেকে ওঠা)', category: 'Posture', arabic: 'سَمِعَ اللَّهُ لِمَنْ حَمِدَهُ ۝ رَبَّنَا وَلَكَ الْحَمْدُ', pronunciationBn: 'সামিআল্লাহু লিমান হামিদাহ। রাব্বানা ওয়া লাকাল হামদ।', meaningBn: 'আল্লাহ তার কথা শোনেন যে তাঁর প্রশংসা করে। হে আমাদের রব! সকল প্রশংসা আপনারই জন্য।', whenWhereBn: 'রুকু থেকে ওঠার সময় ও সোজা দাঁড়িয়ে।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'জামাতে ইমাম প্রথম অংশ ও মুক্তাদী দ্বিতীয় অংশ পড়েন; একা পড়লে দুটোই।' },
    { id: 'sajdah', titleEn: 'Sajdah Tasbih', titleBn: 'সিজদার তাসবিহ', category: 'Posture', arabic: 'سُبْحَانَ رَبِّيَ الْأَعْلَى', pronunciationBn: "সুবহানা রাব্বিয়াল আ'লা। (৩, ৫ বা ৭ বার)", meaningBn: 'আমি আমার সুউচ্চ প্রতিপালকের পবিত্রতা ঘোষণা করছি।', whenWhereBn: 'প্রতিটি সিজদায় কমপক্ষে ৩ বার পড়া হয়।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'উভয় সিজদা ফরজ; কনুই জমিন থেকে উঁচু রাখা সুন্নাত।' },
    { id: 'jalsah', titleEn: 'Jalsah (Between Two Sajdahs)', titleBn: 'জালসার দোয়া (দুই সিজদার মাঝে)', category: 'Posture', arabic: 'رَبِّ اغْفِرْ لِي، وَارْحَمْنِي، وَاهْدِنِي، وَاجْبُرْنِي، وَعَافِنِي، وَارْزُقْنِي', pronunciationBn: 'রাব্বিগফিরলী, ওয়ারহামনী, ওয়াহদিনী, ওয়াজবুরনী, ওয়া আফিনী, ওয়ারযুকনী।', meaningBn: 'হে আমার রব! আমাকে ক্ষমা করুন, রহম করুন, হেদায়াত দিন, অভাব পূরণ করুন, নিরাপত্তা ও রিযিক দিন।', whenWhereBn: 'প্রথম ও দ্বিতীয় সিজদার মধ্যবর্তী বৈঠকে।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: "সংক্ষেপে 'রাব্বিগফিরলী' দুইবার পড়াও হাদিস দ্বারা প্রমাণিত।" },
    { id: 'tashahhud', titleEn: 'Tashahhud (Attahiyyat)', titleBn: 'তাশাহ্হুদ (আত্তাহিয়্যাতু)', category: 'Sitting', arabic: 'التَّحِيَّاتُ لِلَّهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللَّهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلَى عِبَادِ اللَّهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلَٰهَ إِلَّا اللَّهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ', pronunciationBn: 'আত্তাহিয়্যাতু লিল্লাহি ওয়াস-সালাওয়াতু ওয়াত-তাইয়্যিবাতু। আসসালামু আলাইকা আইয়্যুহান-নাবিয়্যু ওয়া রাহমাতুল্লাহি ওয়া বারাকাতুহু। আসসালামু আলাইনা ওয়া আলা ইবাদিল্লাহিস-সালিহীন। আশহাদু আল্লা ইলাহা ইল্লাল্লাহু ওয়া আশহাদু আন্না মুহাম্মাদান আবদুহু ওয়া রাসূলুহু।', meaningBn: 'সকল মৌখিক, শারীরিক ও আর্থিক ইবাদত আল্লাহর জন্য...', whenWhereBn: '২য় রাকাতের বৈঠক ও শেষ বৈঠকে পড়া হয়।', hanafi: 'WAJIB', shafi: 'FARD', note: "'লা ইলাহা' বলার সময় ডান হাতের শাহাদাত আঙুল উঁচু করা সুন্নাত।" },
    { id: 'durood', titleEn: 'Durood Ibrahim (Complete)', titleBn: 'দুরূদ ইব্রাহীম (সম্পূর্ণ)', category: 'Sitting', arabic: 'اللَّهُمَّ صَلِّ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا صَلَّيْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ. اللَّهُمَّ بَارِكْ عَلَى مُحَمَّدٍ وَعَلَى آلِ مُحَمَّدٍ، كَمَا بَارَكْتَ عَلَى إِبْرَاهِيمَ وَعَلَى آلِ إِبْرَاهِيمَ، إِنَّكَ حَمِيدٌ مَجِيدٌ', pronunciationBn: 'আল্লাহুম্মা সাল্লি আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা সাল্লাইতা আলা ইব্রাহীমা ওয়া আলা আলি ইব্রাহীম, ইন্নাকা হামীদুম মাজীদ। আল্লাহুম্মা বারিক আলা মুহাম্মাদিউ ওয়া আলা আলি মুহাম্মাদ, কামা বারাকতা আলা ইব্রাহীমা ওয়া আলা আলি ইব্রাহীম, ইন্নাকা হামীদুম মাজীদ।', meaningBn: 'হে আল্লাহ! আপনি মুহাম্মদ (সা.) ও তাঁর বংশধরের উপর রহমত ও বরকত বর্ষণ করুন...', whenWhereBn: 'শেষ বৈঠকে তাশাহ্হুদের পর।', hanafi: 'SUNNAH', shafi: 'FARD', note: 'হানাফি মতে সুন্নাত মুয়াক্কাদাহ; শাফেঈ মতে ফরজ রুকন।' },
    { id: 'dua_masura', titleEn: 'Dua Masura', titleBn: 'দোয়া মাসুরা', category: 'Sitting', arabic: 'اللَّهُمَّ إِنِّي ظَلَمْتُ نَفْسِي ظُلْمًا كَثِيرًا، وَلَا يَغْفِرُ الذُّنُوبَ إِلَّا أَنْتَ، فَاغْفِرْ لِي مَغْفِرَةً مِنْ عِنْدِكَ وَارْحَمْنِي، إِنَّكَ أَنْتَ الْغَفُورُ الرَّحِيمُ', pronunciationBn: 'আল্লাহুম্মা ইন্নী যালামতু নাফসী যুলমান কাসীরা, ওয়া লা ইয়াগফিরুয-যুনূবা ইল্লা আন্তা, ফাগফিরলী মাগফিরাতাম মিন ইন্দিকা ওয়ারহামনী, ইন্নাকা আন্তাল গাফূরুর রাহীম।', meaningBn: 'হে আল্লাহ! আমি নিজের উপর অনেক জুলুম করেছি, আপনি ব্যতীত গুনাহ ক্ষমা করার আর কেউ নেই...', whenWhereBn: 'শেষ বৈঠকে দুরূদের পর সালাম ফেরানোর আগে।', hanafi: 'SUNNAH', shafi: 'SUNNAH', note: "পাশাপাশি 'রাব্বানা আতিনা...' বা কুরআন-সুন্নাহর যেকোনো দোয়াও পড়া যায়।" },
    { id: 'salam', titleEn: 'Final Salam (Taslim)', titleBn: 'সালাম (নামাজ সমাপ্তি)', category: 'Sitting', arabic: 'السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللَّهِ', pronunciationBn: 'আসসালামু আলাইকুম ওয়া রাহমাতুল্লাহ।', meaningBn: 'আপনাদের উপর শান্তি ও আল্লাহর রহমত বর্ষিত হোক।', whenWhereBn: 'প্রথমে ডান, পরে বাম কাঁধে মুখ ফিরিয়ে।', hanafi: 'WAJIB', shafi: 'FARD', note: 'হানাফি মতে ওয়াজিব; শাফেঈ মতে প্রথম সালাম ফরজ।' },
    { id: 'qunoot', titleEn: 'Dua Qunoot (Witr Prayer)', titleBn: 'দোয়া কুনূত (বিতর নামাজ)', category: 'Witr', arabic: 'اللَّهُمَّ إِنَّا نَسْتَعِينُكَ وَنَسْتَغْفِرُكَ وَنُؤْمِنُ بِكَ وَنَتَوَكَّلُ عَلَيْكَ وَنُثْنِي عَلَيْكَ الْخَيْرَ، وَنَشْكُرُكَ وَلَا نَكْفُرُكَ، وَنَخْلَعُ وَنَتْرُكُ مَنْ يَفْجُرُكَ. اللَّهُمَّ إِيَّاكَ نَعْبُدُ وَلَكَ نُصَلِّي وَنَسْجُدُ، وَإِلَيْكَ نَسْعَى وَنَحْفِدُ، وَنَرْجُو رَحْمَتَكَ وَنَخْشَى عَذَابَكَ، إِنَّ عَذَابَكَ بِالْكُفَّارِ مُلْحِقٌ', pronunciationBn: "আল্লাহুম্মা ইন্না নাসতাঈনুকা ওয়া নাসতাগফিরুকা, ওয়া নু'মিনু বিকা ওয়া নাতাওয়াক্কালু আলাইকা, ওয়া নুছনী আলাইকাল খাইর, ওয়া নাশকুরুকা ওয়া লা নাকফুরুকা, ওয়া নাখলাউ ওয়া নাতরুকু মাইঁ-ইয়াফজুরুক। আল্লাহুম্মা ইয়্যাকা না'বুদু ওয়া লাকা নুসাল্লী ওয়া নাসজুদ, ওয়া ইলাইকা নাস'আ ওয়া নাহফিদ, ওয়া নারজু রাহমাতাকা ওয়া নাখশা আযাবাকা, ইন্না আযাবাকা বিল-কুফফারি মুলহিক।", meaningBn: 'হে আল্লাহ! আমরা আপনার সাহায্য ও ক্ষমা চাই, আপনার প্রতি ঈমান রাখি ও ভরসা করি...', whenWhereBn: 'বিতরের ৩য় রাকাতে রুকুর পূর্বে (হানাফি)।', hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'হানাফি মতে ওয়াজিব ও রুকুর আগে। শাফেঈ/হাম্বলি মতে রুকুর পরে সুন্নাত।' }
  ];

  const REC_BY_ID = Object.fromEntries(RECITATIONS.map((r) => [r.id, r]));

  const PREPARATIONS = [
    { order: 1, titleEn: 'Conditions of Salah', titleBn: 'নামাজের শর্তাবলি (আহকাম)', summaryBn: 'নামাজ শুরু করার আগে ৭টি পূর্বশর্ত পূরণ করা আবশ্যক।', detailsBn: ['১. শরীর পবিত্র থাকা (ওযু বা গোসল)।', '২. কাপড় পবিত্র থাকা।', '৩. নামাজের স্থান পবিত্র থাকা।', '৪. সতর ঢাকা।', '৫. কিবলামুখী হয়ে দাঁড়ানো।', '৬. নামাজের ওয়াক্ত হওয়া।', '৭. অন্তরে নির্দিষ্ট নামাজের নিয়ত করা।'] },
    { order: 2, titleEn: 'Cleanliness & Purity (Taharah)', titleBn: 'পবিত্রতা ও তাহারাত', summaryBn: 'হাদাস ও নাজাসাত থেকে পবিত্র থাকা।', detailsBn: ['পানি দ্বারা উত্তমরূপে ইস্তিনজা করা।', 'কাপড়ে বা শরীরে নাপাকি লাগলে ধুয়ে পবিত্র করা।', 'ফরজ গোসলের অবস্থা থাকলে গোসল সম্পন্ন করা।', 'মেসওয়াক করা সুন্নাত।'] },
    { order: 3, titleEn: 'Wudu (Ablution) Step-by-Step', titleBn: 'ওযু করার সঠিক নিয়ম', summaryBn: '৪টি ফরজ ও সুন্নাতসহ ধারাবাহিক ওযুর পূর্ণ পদ্ধতি।', detailsBn: ["১. নিয়ত ও 'বিসমিল্লাহ' বলা।", '২. কব্জি পর্যন্ত হাত ৩ বার ধোয়া।', '৩. ৩ বার কুলি করা ও নাকে পানি দেওয়া।', '৪. [ফরজ] পুরো মুখমণ্ডল ৩ বার ধোয়া।', '৫. [ফরজ] কনুইসহ উভয় হাত ৩ বার ধোয়া।', '৬. [ফরজ] মাথা মাসেহ করা।', '৭. [ফরজ] টাখনুসহ উভয় পা ৩ বার ধোয়া।'] },
    { order: 4, titleEn: 'Clothing & Covering Awrah', titleBn: 'পোশাক ও সতর ঢাকা', summaryBn: 'পবিত্র, শালীন ও সতর আবৃতকারী পোশাক পরিধান করা।', detailsBn: ['পুরুষদের সতর: নাভি থেকে হাঁটুর নিচ পর্যন্ত।', 'নারীদের সতর: মুখমণ্ডল, হাতের কব্জি ও পায়ের পাতা ব্যতীত সমগ্র শরীর।', 'পোশাক পাতলা বা অতি আঁটসাঁট হওয়া উচিত নয়।', 'পুরুষের জন্য টাখনুর উপরে পোশাক রাখা সুন্নাত।'] },
    { order: 5, titleEn: 'Facing the Qibla', titleBn: 'কিবলামুখী হওয়া', summaryBn: 'মক্কার পবিত্র কাবা শরীফের দিকে মুখ করে দাঁড়ানো।', detailsBn: ['বাংলাদেশ থেকে কিবলার দিক পশ্চিম (প্রায় ২৭৭°–২৭৮°)।', 'Home ট্যাবের লাইভ কম্পাস ব্যবহার করে দিক যাচাই করুন।', 'দৃষ্টি সিজদার স্থানে স্থির রাখুন।'] },
    { order: 6, titleEn: 'Prayer Time (Waqt)', titleBn: 'নামাজের সঠিক ওয়াক্ত', summaryBn: 'নির্ধারিত ওয়াক্ত শুরু হওয়ার আগে নামাজ সহিহ হয় না।', detailsBn: ['ফজর: সুবহে সাদিক থেকে সূর্যোদয় পর্যন্ত।', 'যোহর: সূর্য ঢলে যাওয়া থেকে আসর পর্যন্ত।', 'আসর: হানাফি ছায়া দ্বিগুণ; শাফেঈ ছায়া একগুণ।', 'মাগরিব: সূর্যাস্ত থেকে শফক অস্ত যাওয়া পর্যন্ত।', 'এশা: মাগরিবের পর থেকে সুবহে সাদিক পর্যন্ত।', 'নিষিদ্ধ সময়: সূর্যোদয়, ঠিক দ্বিপ্রহর ও সূর্যাস্ত।'] },
    { order: 7, titleEn: 'Niyyah (Sincere Intention)', titleBn: 'নিয়ত (অন্তরের সংকল্প)', summaryBn: 'অন্তরে নির্দিষ্ট নামাজ আদায়ের দৃঢ় সংকল্প করাই মূল নিয়ত।', detailsBn: ['ওয়াক্ত, রাকাত ও প্রকার মনে মনে স্থির করাই মূল নিয়ত।', 'মৌখিক উচ্চারণ বাধ্যতামূলক নয়।', 'জামাতে পড়লে ইমামের অনুসরণের নিয়ত করবেন।'] },
    { order: 8, titleEn: "Congregational Prayer (Jama'ah)", titleBn: 'জামাতে নামাজের নিয়মাবলি', summaryBn: 'ইমামের অনুসরণ, কাতার সোজা করা ও মাসবুক নিয়ম।', detailsBn: ['কাতার সোজা ও কাঁধ-পা মিলিয়ে দাঁড়ানো সুন্নাত।', 'ইমামের আগে কোনো রুকন করা যাবে না।', 'ইমাম রুকুতে থাকলে শরিক হলে সেই রাকাত পাবেন।', 'মাসবুক: ইমামের সালামের পর ছুটে যাওয়া রাকাত আদায় করবেন।'] }
  ];

  const STEPS_17 = [
    { step: 1, titleEn: 'Standing & Niyyah', titleBn: 'দাঁড়ানো ও নিয়ত', arabic: 'نَوَيْتُ أَنْ أُصَلِّيَ لِلَّهِ تَعَالَى', pron: "নাওয়াইতু আন উসাল্লিয়া লিল্লাহি তা'আলা (অন্তরে সংকল্প করাই মূল নিয়ত)", meaning: "আমি আল্লাহ তা'আলার সন্তুষ্টির জন্য নামাজ আদায়ের সংকল্প করছি।", hanafi: 'FARD', shafi: 'FARD', note: 'শুধু নামাজের শুরুতে একবার।' },
    { step: 2, titleEn: 'Takbir-e-Tahrimah', titleBn: 'তাকবীরে তাহরিমা', arabic: 'اللَّهُ أَكْبَرُ', pron: 'আল্লাহু আকবার।', meaning: 'আল্লাহ সর্বশ্রেষ্ঠ।', hanafi: 'FARD', shafi: 'FARD', note: 'হানাফি: পুরুষরা কানের লতি ও নারীরা কাঁধ পর্যন্ত হাত তোলেন।' },
    { step: 3, titleEn: 'Qiyam (Standing Posture)', titleBn: 'কিয়াম (হাত বেঁধে দাঁড়ানো)', arabic: 'الْقِيَامُ', pron: 'নীরবে স্থিরভাবে দাঁড়িয়ে সিজদার স্থানে দৃষ্টি রাখা।', meaning: 'আল্লাহর সামনে বিনয়ী হয়ে দাঁড়ানো।', hanafi: 'FARD', shafi: 'FARD', note: 'হানাফি: নাভির নিচে; শাফেঈ: নাভির উপরে বুকের নিচে হাত বাঁধা।' },
    { step: 4, titleEn: 'Sana', titleBn: 'সানা পড়া', arabic: REC_BY_ID.sana.arabic, pron: REC_BY_ID.sana.pronunciationBn, meaning: REC_BY_ID.sana.meaningBn, hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'শুধু ১ম রাকাতে নীরবে।' },
    { step: 5, titleEn: "Ta'awwudh & Tasmiyah", titleBn: "তা'আউয ও তাসমিয়াহ", arabic: `${REC_BY_ID.taawwudh.arabic}\n${REC_BY_ID.tasmiyah.arabic}`, pron: 'আউযু বিল্লাহি মিনাশ শাইতানির রাজীম। বিসমিল্লাহির রাহমানির রাহীম।', meaning: 'বিতাড়িত শয়তান থেকে আল্লাহর আশ্রয় চাই। পরম করুণাময় আল্লাহর নামে।', hanafi: 'SUNNAH', shafi: 'FARD', note: 'আউযুবিল্লাহ ১ম রাকাতে; বিসমিল্লাহ প্রতি রাকাতে।' },
    { step: 6, titleEn: 'Surah Al-Fatihah', titleBn: 'সূরা আল-ফাতিহা (সম্পূর্ণ)', arabic: REC_BY_ID.fatihah.arabic, pron: REC_BY_ID.fatihah.pronunciationBn, meaning: REC_BY_ID.fatihah.meaningBn, hanafi: 'WAJIB', shafi: 'FARD', note: 'সব নামাজের সব রাকাতেই ফাতিহা পড়া হয়।' },
    { step: 7, titleEn: 'Additional Surah / Verses', titleBn: 'অতিরিক্ত সূরা বা আয়াত মেলানো', arabic: REC_BY_ID.ikhlas.arabic, pron: `উদাহরণ: ${REC_BY_ID.ikhlas.pronunciationBn}`, meaning: REC_BY_ID.ikhlas.meaningBn, hanafi: 'WAJIB', shafi: 'SUNNAH', note: 'ফরজ: ১ম ও ২য় রাকাতে; সুন্নাত/নফল/বিতর: সব রাকাতে।' },
    { step: 8, titleEn: 'Ruku (Bowing)', titleBn: 'রুকু', arabic: REC_BY_ID.ruku.arabic, pron: REC_BY_ID.ruku.pronunciationBn, meaning: REC_BY_ID.ruku.meaningBn, hanafi: 'FARD', shafi: 'FARD', note: 'পিঠ ও মাথা এক সমান্তরালে রাখুন।' },
    { step: 9, titleEn: 'Qawmah (Rising Upright)', titleBn: 'কওমা (রুকু থেকে সোজা হওয়া)', arabic: REC_BY_ID.qawmah.arabic, pron: REC_BY_ID.qawmah.pronunciationBn, meaning: REC_BY_ID.qawmah.meaningBn, hanafi: 'WAJIB', shafi: 'FARD', note: 'সম্পূর্ণ সোজা ও স্থির হয়ে দাঁড়ানো জরুরি।' },
    { step: 10, titleEn: 'First Sajdah', titleBn: 'প্রথম সিজদা', arabic: REC_BY_ID.sajdah.arabic, pron: REC_BY_ID.sajdah.pronunciationBn, meaning: REC_BY_ID.sajdah.meaningBn, hanafi: 'FARD', shafi: 'FARD', note: '৭টি অঙ্গ জমিনে রেখে স্থিরভাবে তাসবিহ।' },
    { step: 11, titleEn: 'Jalsah (Between Sajdahs)', titleBn: 'জালসা (দুই সিজদার মাঝে বসা)', arabic: REC_BY_ID.jalsah.arabic, pron: REC_BY_ID.jalsah.pronunciationBn, meaning: REC_BY_ID.jalsah.meaningBn, hanafi: 'WAJIB', shafi: 'FARD', note: 'স্থির হয়ে ক্ষমার দোয়া পড়ুন।' },
    { step: 12, titleEn: 'Second Sajdah', titleBn: 'দ্বিতীয় সিজদা', arabic: REC_BY_ID.sajdah.arabic, pron: REC_BY_ID.sajdah.pronunciationBn, meaning: REC_BY_ID.sajdah.meaningBn, hanafi: 'FARD', shafi: 'FARD', note: '২য় সিজদা শেষে ১ম রাকাত পূর্ণ হয়।' },
    { step: 13, titleEn: 'Standing for Next Rakat', titleBn: 'পরবর্তী রাকাতের জন্য দাঁড়ানো', arabic: 'اللَّهُ أَكْبَرُ ۝ بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ', pron: 'আল্লাহু আকবার বলে উঠে দাঁড়িয়ে বিসমিল্লাহ ও সূরা ফাতিহা শুরু করুন।', meaning: 'আল্লাহ সর্বশ্রেষ্ঠ। পরম করুণাময় আল্লাহর নামে।', hanafi: 'FARD', shafi: 'FARD', note: '২য় রাকাতে সানা নেই; ফরজের ৩য়/৪র্থ রাকাতে শুধু ফাতিহা।' },
    { step: 14, titleEn: 'Tashahhud (Attahiyyat)', titleBn: 'তাশাহ্হুদ (আত্তাহিয়্যাতু)', arabic: REC_BY_ID.tashahhud.arabic, pron: REC_BY_ID.tashahhud.pronunciationBn, meaning: REC_BY_ID.tashahhud.meaningBn, hanafi: 'WAJIB', shafi: 'FARD', note: '২য় রাকাতের বৈঠকে শুধু আত্তাহিয়্যাতু।' },
    { step: 15, titleEn: 'Durood Ibrahim', titleBn: 'দুরূদ ইব্রাহীম', arabic: REC_BY_ID.durood.arabic, pron: REC_BY_ID.durood.pronunciationBn, meaning: REC_BY_ID.durood.meaningBn, hanafi: 'SUNNAH', shafi: 'FARD', note: 'শুধু সর্বশেষ বৈঠকে (কাদাহ আখিরাহ)।' },
    { step: 16, titleEn: 'Dua Masura', titleBn: 'দুরূদের পর দোয়া মাসুরা', arabic: REC_BY_ID.dua_masura.arabic, pron: REC_BY_ID.dua_masura.pronunciationBn, meaning: REC_BY_ID.dua_masura.meaningBn, hanafi: 'SUNNAH', shafi: 'SUNNAH', note: 'সালাম ফেরানোর ঠিক আগে।' },
    { step: 17, titleEn: 'Final Salam (Taslim)', titleBn: 'সালাম ফিরিয়ে নামাজ শেষ করা', arabic: REC_BY_ID.salam.arabic, pron: REC_BY_ID.salam.pronunciationBn, meaning: REC_BY_ID.salam.meaningBn, hanafi: 'WAJIB', shafi: 'FARD', note: 'ডান ও বাম কাঁধে মুখ ফিরিয়ে সালাম বলুন।' }
  ];

  const PRAYER_SEQUENCES = [
    {
      titleEn: 'Fajr (2-Rakat Prayer)', titleBn: 'ফজর (২ সুন্নাত + ২ ফরজ)',
      overviewBn: '২ রাকাত সুন্নাত মুয়াক্কাদাহ আগে, এরপর ২ রাকাত ফরজ।',
      recitationStyleBn: 'জাহরি (ইমাম ২ ফরজেই সশব্দে পড়বেন)।',
      rows: [
        ['১ম রাকাত', 'সানা + আউযুবিল্লাহ + বিসমিল্লাহ + ফাতিহা + সূরা (সশব্দে)', 'সানা + ফাতিহা + ছোট সূরা (নীরবে)'],
        ['২য় রাকাত', 'বিসমিল্লাহ + ফাতিহা + সূরা + শেষ বৈঠক + সালাম', 'ফাতিহা + সূরা + শেষ বৈঠক + সালাম']
      ],
      note: 'ফজরের ২ রাকাত সুন্নাত অত্যন্ত গুরুত্বপূর্ণ (সর্বসম্মতভাবে সুন্নাত মুয়াক্কাদাহ)।'
    },
    {
      titleEn: 'Dhuhr (4-Rakat Prayer)', titleBn: 'যোহর (৪ সুন্নাত + ৪ ফরজ + ২ সুন্নাত)',
      overviewBn: 'ফরজের আগে ৪ সুন্নাত (M), মাঝে ৪ ফরজ, পরে ২ সুন্নাত (M)।',
      recitationStyleBn: 'সিররি (সব রাকাতেই নীরবে কিরাত)।',
      rows: [
        ['১ম রাকাত', 'সানা + ফাতিহা + সূরা', 'সানা + ফাতিহা + সূরা'],
        ['২য় রাকাত', 'ফাতিহা + সূরা + বৈঠক (শুধু আত্তাহিয়্যাতু)', 'ফাতিহা + সূরা + বৈঠক (শুধু আত্তাহিয়্যাতু)'],
        ['৩য় রাকাত', 'শুধু সূরা ফাতিহা (সূরা নেই)', 'ফাতিহা + অতিরিক্ত সূরা (আবশ্যক)'],
        ['৪র্থ রাকাত', 'শুধু সূরা ফাতিহা + শেষ বৈঠক + সালাম', 'ফাতিহা + সূরা + শেষ বৈঠক + সালাম']
      ],
      note: 'হানাফি মতে পূর্বের ৪ সুন্নাত এক সালামে; শাফেঈ/হাম্বলি মতে ২+২ রাকাত করে পড়া উত্তম।'
    },
    {
      titleEn: 'Asr (4-Rakat Prayer)', titleBn: 'আসর (৪ সুন্নাত GM + ৪ ফরজ)',
      overviewBn: 'ফরজের আগে ৪ সুন্নাত গাইরে মুয়াক্কাদাহ, তারপর ৪ ফরজ।',
      recitationStyleBn: 'সিররি (সব রাকাতেই নীরবে কিরাত)।',
      rows: [
        ['১ম রাকাত', 'সানা + ফাতিহা + সূরা', 'সানা + ফাতিহা + সূরা'],
        ['২য় রাকাত', 'ফাতিহা + সূরা + বৈঠক (শুধু আত্তাহিয়্যাতু)', 'ফাতিহা + সূরা + আত্তাহিয়্যাতু + (হানাফি: দুরূদ মুস্তাহাব)'],
        ['৩য় রাকাত', 'শুধু সূরা ফাতিহা', 'সানা (মুস্তাহাব) + ফাতিহা + সূরা'],
        ['৪র্থ রাকাত', 'শুধু সূরা ফাতিহা + শেষ বৈঠক + সালাম', 'ফাতিহা + সূরা + শেষ বৈঠক + সালাম']
      ],
      note: 'আসরের সময়ের সূচনা: হানাফি (ছায়া দ্বিগুণ) বনাম শাফেঈ (ছায়া একগুণ)।'
    },
    {
      titleEn: 'Maghrib (3-Rakat Prayer)', titleBn: 'মাগরিব (৩ ফরজ + ২ সুন্নাত)',
      overviewBn: '৩ রাকাত ফরজ, এরপর ২ রাকাত সুন্নাত মুয়াক্কাদাহ।',
      recitationStyleBn: 'জাহরি (১ম ও ২য় রাকাতে সশব্দে, ৩য় রাকাতে নীরবে)।',
      rows: [
        ['১ম রাকাত', 'সানা + ফাতিহা + সূরা (সশব্দে)', '২ সুন্নাত: সানা + ফাতিহা + সূরা'],
        ['২য় রাকাত', 'ফাতিহা + সূরা (সশব্দে) + বৈঠক (আত্তাহিয়্যাতু)', 'ফাতিহা + সূরা + শেষ বৈঠক + সালাম'],
        ['৩য় রাকাত', 'শুধু ফাতিহা (নীরবে) + শেষ বৈঠক + সালাম', '—']
      ],
      note: 'মাগরিবের ৩ ফরজ ও পরবর্তী ২ সুন্নাত মুয়াক্কাদাহ সকল মাযহাবেই অভিন্ন।'
    },
    {
      titleEn: 'Isha & Witr', titleBn: 'এশা ও বিতর (৪+৪+২+বিতর)',
      overviewBn: '৪ সুন্নাত (GM) · ৪ ফরজ · ২ সুন্নাত (M) · ৩ বিতর।',
      recitationStyleBn: 'ফরজের ১ম ২ রাকাত জাহরি, ৩য় ও ৪র্থ রাকাত সিররি।',
      rows: [
        ['১ম রাকাত', 'সানা + ফাতিহা + সূরা (সশব্দে)', "বিতর: সানা + ফাতিহা + সূরা (আ'লা)"],
        ['২য় রাকাত', 'ফাতিহা + সূরা + আত্তাহিয়্যাতু', 'বিতর: ফাতিহা + সূরা (কাফিরুন) + আত্তাহিয়্যাতু'],
        ['৩য় রাকাত', 'শুধু ফাতিহা (নীরবে)', 'বিতর: ফাতিহা + ইখলাস + তাকবীর ও দোয়া কুনূত + শেষ বৈঠক + সালাম'],
        ['৪র্থ রাকাত', 'শুধু ফাতিহা + শেষ বৈঠক + সালাম', '—']
      ],
      note: 'বিতর: হানাফি মতে ৩ রাকাত ওয়াজিব (দোয়া কুনূত রুকুর আগে)। শাফেঈ/মালিকি/হাম্বলি মতে সুন্নাত (২+১ সালামে, কুনূত রুকুর পরে)।'
    }
  ];

  window.NOOR_DATA = {
    DEFAULT_EXPORT_QR_URL,
    WATERMARK,
    DISTRICTS,
    findDistrict,
    CALCULATION_METHODS,
    PRAYER_KEYS,
    RADIO_STREAMS,
    QUOTES,
    QURANIC_AYATS,
    RAKAT_DETAILS,
    IMPORTANT_ISLAMIC_DATES,
    RECITATIONS,
    PREPARATIONS,
    STEPS_17,
    PRAYER_SEQUENCES
  };
})();
