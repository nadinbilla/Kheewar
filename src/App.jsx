import { useEffect, useMemo, useRef, useState } from 'react';
import { joinDestinationRoom } from './lib/roomRealtime.js';
import {
  ArrowLeft, ArrowRight, BookOpen, Castle, Check, ChevronDown, Coffee,
  Compass, DoorOpen, Glasses, Globe2, Heart, LockKeyhole, LogOut, Mail,
  Map, MapPin, MessageCircle, Mic, Pencil, Send, ShieldCheck, Shirt, Sparkles,
  Store, UserRound, Users, Waves, X,
} from 'lucide-react';

const PROFILE_KEY = 'kheewar-demo-profile-v1';

const places = [
  { id: 'home', name: 'Home', subtitle: 'Salam, keluarga & perkenalan', type: 'Beginner friendly', count: 8, x: 19, y: 16, icon: '🏡', color: 'rose', level: 'A1–A2', detail: 'Mulai dari rumah: berkenalan, menyebut anggota keluarga, dan bercerita tentang kegiatan sehari-hari.' },
  { id: 'library', name: 'Perpustakaan', subtitle: 'Buku, cerita & pengetahuan', type: 'Quiet conversation', count: 6, x: 76, y: 16, icon: '📚', color: 'blue', level: 'A1–B2', detail: 'Bicarakan buku favorit, kegiatan membaca, pelajaran, dan pengetahuan baru.' },
  { id: 'cafe', name: 'Café', subtitle: 'Pesan makanan & minuman', type: 'Daily conversation', count: 7, x: 19, y: 39, icon: '☕', color: 'peach', level: 'A1–B1', detail: 'Latihan memesan minuman, membaca menu, dan mengobrol santai dengan teman.' },
  { id: 'lounge', name: 'Lounge', subtitle: 'Santai & bertukar cerita', type: 'Social hangout', count: 5, x: 78, y: 39, icon: '🛋️', color: 'purple', level: 'A2–B2', detail: 'Duduk santai, bertukar cerita, membahas hobi, dan mengenal teman baru.' },
  { id: 'plaza', name: 'Plaza', subtitle: 'Bertemu komunitas', type: 'Open conversation', count: 9, x: 50, y: 51, icon: '⛲', color: 'mint', level: 'A1–B2', detail: 'Tempat berkumpul untuk menyapa banyak orang dan mengikuti obrolan komunitas.' },
  { id: 'souq', name: 'Souq / Market', subtitle: 'Belanja & tawar-menawar', type: 'Roleplay room', count: 4, x: 17, y: 63, icon: '🛍️', color: 'gold', level: 'A2–B2', detail: 'Simulasikan percakapan di pasar: bertanya harga, memilih barang, dan menawar.' },
  { id: 'garden', name: 'Garden', subtitle: 'Alam, tanaman & suasana', type: 'Relaxed conversation', count: 6, x: 78, y: 64, icon: '🌳', color: 'green', level: 'A1–B1', detail: 'Ngobrol santai tentang alam, cuaca, tanaman, dan aktivitas di luar ruangan.' },
  { id: 'study', name: 'Study Hall', subtitle: 'Belajar & diskusi kelompok', type: 'Learning room', count: 3, x: 70, y: 82, icon: '🎓', color: 'indigo', level: 'B1–B2', detail: 'Latihan diskusi, bertanya, menjelaskan ide, dan menyampaikan pendapat.' },
];

const destinationWalkPositions = {
  home:    { x: 23, y: 39, scale: 0.76 },
  library: { x: 42, y: 38, scale: 0.76 },
  cafe:    { x: 65, y: 40, scale: 0.76 },
  lounge:  { x: 85, y: 40, scale: 0.76 },
  plaza:   { x: 51, y: 55, scale: 0.86 },
  souq:    { x: 19, y: 66, scale: 0.91 },
  garden:  { x: 35, y: 70, scale: 0.93 },
  study:   { x: 82, y: 68, scale: 0.91 },
};

const destinationRoutes = {
  home: {
    points: [{ x: 53.8, y: 87.5 }, { x: 49, y: 82 }, { x: 44, y: 75 }, { x: 38, y: 67 }, { x: 32, y: 58 }, { x: 27, y: 49 }, { x: 23, y: 39 }],
    steps: ['Mulai dari plaza dan ambil jalur kiri.', 'Ikuti jalan setapak melewati taman kecil.', 'Belok ke arah rumah beratap merah.'],
  },
  library: {
    points: [{ x: 53.8, y: 87.5 }, { x: 52, y: 81 }, { x: 50, y: 73 }, { x: 48, y: 64 }, { x: 46, y: 55 }, { x: 44, y: 46 }, { x: 42, y: 38 }],
    steps: ['Berjalan ke jalur tengah dari plaza.', 'Ikuti jalan menuju bangunan berkubah biru.', 'Naiki jalan depan dan tiba di perpustakaan.'],
  },
  cafe: {
    points: [{ x: 53.8, y: 87.5 }, { x: 56, y: 81 }, { x: 58, y: 74 }, { x: 60, y: 66 }, { x: 62, y: 58 }, { x: 64, y: 49 }, { x: 65, y: 40 }],
    steps: ['Ambil jalan setapak ke sisi kanan plaza.', 'Ikuti jalur di tepi sungai menuju café.', 'Belok ke depan kedai bercat merah.'],
  },
  lounge: {
    points: [{ x: 53.8, y: 87.5 }, { x: 59, y: 82 }, { x: 65, y: 76 }, { x: 71, y: 69 }, { x: 76, y: 61 }, { x: 81, y: 51 }, { x: 85, y: 40 }],
    steps: ['Berjalan ke arah jembatan kayu.', 'Seberangi jalur di sisi air terjun.', 'Ikuti jalan naik menuju lounge.'],
  },
  plaza: {
    points: [{ x: 53.8, y: 87.5 }, { x: 53, y: 80 }, { x: 52, y: 72 }, { x: 52, y: 64 }, { x: 51, y: 55 }],
    steps: ['Ikuti jalan utama dari titik awal.', 'Lurus melewati bangku dan bendera.', 'Tiba di plaza dan air mancur.'],
  },
  souq: {
    points: [{ x: 53.8, y: 87.5 }, { x: 48, y: 84 }, { x: 42, y: 81 }, { x: 36, y: 77 }, { x: 30, y: 73 }, { x: 24, y: 69 }, { x: 19, y: 66 }],
    steps: ['Ambil jalur kiri bawah dari plaza.', 'Ikuti jalan melewati taman bunga.', 'Belok ke area kios dan tiba di souq.'],
  },
  garden: {
    points: [{ x: 53.8, y: 87.5 }, { x: 50, y: 84 }, { x: 46, y: 81 }, { x: 42, y: 78 }, { x: 39, y: 74 }, { x: 35, y: 70 }],
    steps: ['Berjalan ke sisi kiri jalur utama.', 'Ikuti jalan kecil menuju gerbang bunga.', 'Masuk ke taman dan tiba di gazebo.'],
  },
  study: {
    points: [{ x: 53.8, y: 87.5 }, { x: 59, y: 84 }, { x: 65, y: 81 }, { x: 70, y: 78 }, { x: 75, y: 75 }, { x: 79, y: 71 }, { x: 82, y: 68 }],
    steps: ['Ambil jalur kanan menuju jembatan.', 'Ikuti jalan di tepi sungai.', 'Naik ke bangunan ruang belajar.'],
  },
};

const roomThemes = {
  home:    { sky: '#f9d9c8', horizon: '#f4c5a5', floor: '#9eaa78', roof: '#b66b4e', accent: '#f2c37b', title: 'Rumah hangat' },
  library: { sky: '#b9d5ed', horizon: '#d6e6ed', floor: '#a8a18c', roof: '#47698d', accent: '#e7c47b', title: 'Perpustakaan klasik' },
  cafe:    { sky: '#f8d7c4', horizon: '#f2bca1', floor: '#bd9676', roof: '#c76e59', accent: '#f5d18a', title: 'Café taman' },
  lounge:  { sky: '#d9c9ed', horizon: '#e9d9ef', floor: '#9d8b9f', roof: '#75618c', accent: '#f2c1d2', title: 'Lounge nyaman' },
  plaza:   { sky: '#b9dfd1', horizon: '#d7e9c9', floor: '#c9b78e', roof: '#7b9c84', accent: '#83cfc0', title: 'Plaza komunitas' },
  souq:    { sky: '#f3d39b', horizon: '#f6e0b7', floor: '#c49b65', roof: '#b86a43', accent: '#e6ad54', title: 'Pasar tradisional' },
  garden:  { sky: '#bfe3c7', horizon: '#d9ecc8', floor: '#91b27c', roof: '#54876a', accent: '#f0b2c9', title: 'Taman bunga' },
  study:   { sky: '#c6d9eb', horizon: '#e5e8d8', floor: '#b8a98c', roof: '#657e9c', accent: '#e8c77f', title: 'Ruang belajar' },
};

const roomObjects = {
  home: [
    { id: 'door', label: 'Pintu rumah', icon: '🚪', x: 21, y: 57, arabic: 'هَذَا بَابُ الْبَيْتِ', meaning: 'Ini pintu rumah.' },
    { id: 'sofa', label: 'Ruang keluarga', icon: '🛋️', x: 50, y: 69, arabic: 'هَذِهِ غُرْفَةُ الْجُلُوسِ', meaning: 'Ini ruang keluarga.' },
    { id: 'plant', label: 'Tanaman', icon: '🪴', x: 79, y: 56, arabic: 'هَذِهِ نَبَاتَةٌ جَمِيلَةٌ', meaning: 'Ini tanaman yang indah.' },
  ],
  library: [
    { id: 'books', label: 'Rak buku', icon: '📚', x: 20, y: 55, arabic: 'هَذِهِ مَكْتَبَةٌ', meaning: 'Ini rak buku.' },
    { id: 'table', label: 'Meja baca', icon: '📖', x: 50, y: 69, arabic: 'أَقْرَأُ الْكِتَابَ عَلَى الْمَكْتَبِ', meaning: 'Saya membaca buku di meja.' },
    { id: 'globe', label: 'Globe', icon: '🌍', x: 80, y: 55, arabic: 'أُحِبُّ الْجُغْرَافِيَا', meaning: 'Saya suka geografi.' },
  ],
  cafe: [
    { id: 'menu', label: 'Menu café', icon: '📋', x: 20, y: 55, arabic: 'مِنْ فَضْلِكَ، أُرِيدُ قَائِمَةَ الطَّعَامِ', meaning: 'Tolong, saya ingin daftar menu.' },
    { id: 'coffee', label: 'Kopi', icon: '☕', x: 50, y: 68, arabic: 'أُرِيدُ فِنْجَانًا مِنَ الْقَهْوَةِ', meaning: 'Saya ingin secangkir kopi.' },
    { id: 'cake', label: 'Kue', icon: '🍰', x: 80, y: 55, arabic: 'هَلْ عِنْدَكُمْ كَعْكٌ؟', meaning: 'Apakah kalian punya kue?' },
  ],
  lounge: [
    { id: 'sofa', label: 'Sofa', icon: '🛋️', x: 20, y: 57, arabic: 'هَذَا أَرِيْكَةٌ مُرِيحَةٌ', meaning: 'Ini sofa yang nyaman.' },
    { id: 'lamp', label: 'Lampu', icon: '💡', x: 50, y: 68, arabic: 'الْمَصْبَاحُ جَمِيلٌ', meaning: 'Lampunya indah.' },
    { id: 'tea', label: 'Teh hangat', icon: '🫖', x: 80, y: 56, arabic: 'هَلْ تُرِيدُ شَايًا؟', meaning: 'Apakah kamu ingin teh?' },
  ],
  plaza: [
    { id: 'fountain', label: 'Air mancur', icon: '⛲', x: 50, y: 53, arabic: 'الْبِرْكَةُ فِي وَسَطِ السَّاحَةِ', meaning: 'Air mancur berada di tengah plaza.' },
    { id: 'bench', label: 'Bangku taman', icon: '🪑', x: 22, y: 68, arabic: 'هَيَّا نَجْلِسُ هُنَا', meaning: 'Ayo kita duduk di sini.' },
    { id: 'flag', label: 'Bendera', icon: '🚩', x: 78, y: 65, arabic: 'مِنْ أَيْنَ أَنْتَ؟', meaning: 'Kamu berasal dari mana?' },
  ],
  souq: [
    { id: 'fruit', label: 'Buah-buahan', icon: '🍎', x: 20, y: 56, arabic: 'بِكَمْ هَذِهِ التُّفَّاحَةُ؟', meaning: 'Berapa harga apel ini?' },
    { id: 'basket', label: 'Keranjang', icon: '🧺', x: 50, y: 68, arabic: 'أُرِيدُ سَلَّةً مِنَ الْفَوَاكِهِ', meaning: 'Saya ingin sekeranjang buah.' },
    { id: 'spices', label: 'Rempah-rempah', icon: '🫙', x: 80, y: 56, arabic: 'هَلْ يُمْكِنُ أَنْ تُخَفِّضَ السِّعْرَ؟', meaning: 'Bisakah harganya dikurangi?' },
  ],
  garden: [
    { id: 'flowers', label: 'Bunga', icon: '🌷', x: 20, y: 56, arabic: 'هَذِهِ الْأَزْهَارُ جَمِيلَةٌ', meaning: 'Bunga-bunga ini indah.' },
    { id: 'tree', label: 'Pohon', icon: '🌳', x: 50, y: 68, arabic: 'هَذِهِ شَجَرَةٌ كَبِيرَةٌ', meaning: 'Ini pohon yang besar.' },
    { id: 'bench', label: 'Bangku', icon: '🪑', x: 80, y: 56, arabic: 'الْجَوُّ لَطِيفٌ الْيَوْمَ', meaning: 'Cuacanya menyenangkan hari ini.' },
  ],
  study: [
    { id: 'board', label: 'Papan tulis', icon: '🧑‍🏫', x: 50, y: 28, arabic: 'اُكْتُبْ عَلَى السَّبُّورَةِ كَلِمَةَ هُدُوءٍ', meaning: 'Tulislah kata tenang di papan tulis.' },
    { id: 'clock', label: 'Jam dinding', icon: '🕒', x: 50, y: 11, arabic: 'السَّاعَةُ فَوْقَ السَّبُّورَةِ وَصَوْتُهَا وَاضِحٌ', meaning: 'Jam berada di atas papan dan bunyi detaknya terdengar jelas.' },
    { id: 'teacherDesk', label: 'Meja guru', icon: '👩‍🏫', x: 50, y: 44, arabic: 'هَذَا مَكْتَبُ الْمُعَلِّمِ', meaning: 'Ini meja guru.' },
    { id: 'studentDesk', label: 'Meja dan kursi', icon: '🪑', x: 48, y: 68, arabic: 'الطَّاوِلَاتُ وَالْكَرَاسِيُّ مُرَتَّبَةٌ فِي صُفُوفٍ', meaning: 'Meja dan kursi tersusun rapi dalam barisan.' },
    { id: 'books', label: 'Tumpukan buku', icon: '📚', x: 77, y: 60, arabic: 'هَذِهِ كُتُبٌ سَمِيكَةٌ لِلدِّرَاسَةِ', meaning: 'Ini tumpukan buku pelajaran yang tebal.' },
    { id: 'notes', label: 'Kertas catatan', icon: '📝', x: 33, y: 70, arabic: 'هَذِهِ وُرَيْقَةٌ صَغِيرَةٌ لِلْمُلَاحَظَاتِ', meaning: 'Ini catatan kecil untuk menulis poin penting.' },
    { id: 'paperPlane', label: 'Pesawat kertas', icon: '🛩️', x: 64, y: 69, arabic: 'لَا تَرْمِ الطَّائِرَةَ الْوَرَقِيَّةَ فِي الْفَصْلِ', meaning: 'Jangan melempar pesawat kertas di kelas.' },
    { id: 'stationery', label: 'Pensil & penggaris', icon: '✏️', x: 19, y: 82, arabic: 'عِنْدِي قَلَمٌ وَمِسْطَرَةٌ عَلَى الْمَكْتَبِ', meaning: 'Saya punya pensil dan penggaris di atas meja.' },
    { id: 'bag', label: 'Tas ransel', icon: '🎒', x: 82, y: 82, arabic: 'الْحَقِيبَةُ تَحْتَ الْكُرْسِيِّ', meaning: 'Tas ransel berada di bawah kursi.' },
    { id: 'bookshelf', label: 'Rak buku', icon: '🗃️', x: 91, y: 45, arabic: 'تَوْجَدُ خِزَانَةُ الْكُتُبِ فِي جَانِبِ الْغُرْفَةِ', meaning: 'Rak buku berada di sisi ruangan.' },
    { id: 'window', label: 'Jendela besar', icon: '🪟', x: 9, y: 36, arabic: 'أَنْظُرُ إِلَى خَارِجِ النَّافِذَةِ وَأَشْرُدُ قَلِيلًا', meaning: 'Aku melihat ke luar jendela dan sedikit melamun.' },
  ],
};


const practiceScenarios = {
  study: {
    title: 'Latihan di Study Hall',
    samples: [
      { arabic: 'السَّلَامُ عَلَيْكُمْ، هَلْ تُرِيدُ أَنْ نَدْرُسَ مَعًا؟', meaning: 'Assalamualaikum, mau belajar bersama?' },
      { arabic: 'نَعَمْ، مَا الْمَادَّةُ الَّتِي تُحِبُّهَا؟', meaning: 'Ya, pelajaran apa yang kamu suka?' },
      { arabic: 'أُحِبُّ اللُّغَةَ الْعَرَبِيَّةَ، وَلَكِنِّي أَحْتَاجُ إِلَى مُسَاعَدَةٍ.', meaning: 'Saya suka bahasa Arab, tetapi saya butuh bantuan.' },
      { arabic: 'لَا بَأْسَ، سَأُسَاعِدُكَ فِي الْمُفْرَدَاتِ وَالْمُحَادَثَةِ.', meaning: 'Tidak apa-apa, saya akan membantumu dalam kosakata dan percakapan.' },
    ],
    prompts: [
      'السَّلَامُ عَلَيْكُمْ، هَلْ نُرَاجِعُ الدَّرْسَ الْيَوْمَ؟',
      'أَيْنَ دَفْتَرُكَ؟ أُرِيدُ أَنْ أَرَى الْوَاجِبَ.',
      'هَلْ يُمْكِنُنِي أَنْ أَجْلِسَ بِجَانِبِ النَّافِذَةِ؟',
      'مَنْ يُمْكِنُهُ مُسَاعَدَتِي فِي هَذَا السُّؤَالِ؟',
    ],
  },
};



const outfits = [
  { id: 'rose', name: 'Rose pink', desc: 'Lembut & ceria', color: '#ed8fb4', light: '#ffd0e1', dark: '#bd5d86', swatch: '#ed8fb4' },
  { id: 'sand', name: 'Butter cream', desc: 'Hangat & natural', color: '#d7b47c', light: '#f3ddb4', dark: '#a67e4d', swatch: '#d7b47c' },
  { id: 'mint', name: 'Mint green', desc: 'Segar & tenang', color: '#83bca5', light: '#c4e8d7', dark: '#4f8f79', swatch: '#83bca5' },
  { id: 'ocean', name: 'Ocean blue', desc: 'Sejuk & berani', color: '#79a8d6', light: '#c5def5', dark: '#4e77a8', swatch: '#79a8d6' },
  { id: 'lavender', name: 'Lavender day', desc: 'Lembut & manis', color: '#ad94d2', light: '#ded0f4', dark: '#8066a9', swatch: '#ad94d2' },
  { id: 'peach', name: 'Peach cream', desc: 'Hangat & ceria', color: '#e9a17f', light: '#ffd7c2', dark: '#b96d51', swatch: '#e9a17f' },
  { id: 'sage', name: 'Sage garden', desc: 'Natural & kalem', color: '#9aa982', light: '#d7e0c5', dark: '#687b59', swatch: '#9aa982' },
  { id: 'berry', name: 'Berry red', desc: 'Manis & ekspresif', color: '#c96d91', light: '#f0b9ce', dark: '#95425f', swatch: '#c96d91' },
];

const hijabColors = [
  { id: 'navy', name: 'Navy', color: '#263b5b' },
  { id: 'rose', name: 'Rose', color: '#c87998' },
  { id: 'lilac', name: 'Lilac', color: '#9d8bbd' },
  { id: 'sage', name: 'Sage', color: '#809b87' },
  { id: 'sand', name: 'Sand', color: '#b69a75' },
  { id: 'charcoal', name: 'Charcoal', color: '#44424c' },
];

const pantsColors = [
  { id: 'denim', name: 'Denim blue', color: '#617b9a', light: '#91a8c2', dark: '#354b68' },
  { id: 'charcoal', name: 'Charcoal', color: '#5b5964', light: '#8b8793', dark: '#393741' },
  { id: 'sand', name: 'Sand beige', color: '#b99d78', light: '#dfc9a8', dark: '#8c704f' },
  { id: 'sage', name: 'Sage green', color: '#7f9d8b', light: '#b8d0bd', dark: '#526e60' },
  { id: 'plum', name: 'Soft plum', color: '#887493', light: '#b9a4c4', dark: '#5c4a68' },
  { id: 'rose', name: 'Dusty rose', color: '#bd8198', light: '#e3b8c8', dark: '#8c5369' },
];

const hairStyles = [
  { id: 'classic', name: 'Poni lembut', desc: 'Rambut depan natural', icon: '〰️' },
  { id: 'side', name: 'Belah samping', desc: 'Samping rapi', icon: '↗️' },
  { id: 'curly', name: 'Keriting', desc: 'Ikal natural', icon: '🌀' },
  { id: 'short', name: 'Short crop', desc: 'Pendek modern', icon: '✂️' },
];

const accessoryColors = [
  { id: 'pink', name: 'Pink', color: '#e95d91' },
  { id: 'blue', name: 'Biru', color: '#6d9fcf' },
  { id: 'lilac', name: 'Lilac', color: '#a58acb' },
  { id: 'gold', name: 'Emas', color: '#c99a50' },
  { id: 'mint', name: 'Mint', color: '#65a990' },
];

const accessories = [
  { id: 'none', name: 'Tanpa aksesori', icon: '—' },
  { id: 'glasses', name: 'Kacamata', icon: '👓' },
  { id: 'cap', name: 'Topi', icon: '🧢' },
  { id: 'bag', name: 'Tas kecil', icon: '🎒' },
  { id: 'flower', name: 'Bunga', icon: '🌸' },
  { id: 'headphones', name: 'Headphone', icon: '🎧' },
];

function getInitialProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_KEY);
    if (!raw) return null;
    const saved = JSON.parse(raw);
    const validOutfit = outfits.some((item) => item.id === saved.outfit);
    const validPantsColor = pantsColors.some((item) => item.color === saved.pantsColor);
    const validHairStyle = hairStyles.some((item) => item.id === saved.hairStyle);
    return {
      ...saved,
      outfit: validOutfit ? saved.outfit : 'rose',
      pantsColor: validPantsColor ? saved.pantsColor : pantsColors[0].color,
      hairStyle: validHairStyle ? saved.hairStyle : 'classic',
      accessoryColor: saved.accessoryColor || '#e95d91',
      hijabColor: saved.hijabColor || '#263b5b',
    };
  } catch {
    return null;
  }
}

function Avatar({
  type = 'akhwat',
  outfit = 'rose',
  accessory = 'none',
  accessoryColor = '#e95d91',
  hijabColor = '#263b5b',
  pantsColor = '#617b9a',
  hairStyle = 'classic',
  size = 'normal',
  showName = false,
  name = '',
  className = '',
}) {
  const selectedOutfit = outfits.find((item) => item.id === outfit) || outfits[0];
  const selectedPants = pantsColors.find((item) => item.color === pantsColor) || pantsColors[0];
  const compact = size === 'tiny' || size === 'map-avatar';
  const profileCrop = size === 'profile-avatar';
  const shirtGradient = `shirt-${type}-${selectedOutfit.id}`;
  const skinGradient = `skin-${type}`;
  const hairGradient = `hair-${type}`;
  const pantsGradient = `pants-${type}-${selectedPants.id}`;
  const shirtFill = `url(#${shirtGradient})`;
  const skinFill = `url(#${skinGradient})`;
  const hairFill = `url(#${hairGradient})`;
  const pantsFill = `url(#${pantsGradient})`;

  return (
    <div className={`avatar-wrap ${size} ${className}`.trim()}>
      <div className={`avatar-art ${type}`}>
        <svg
          className="avatar-svg"
          viewBox={profileCrop ? "34 0 192 220" : compact ? "34 0 192 184" : "0 0 260 360"}
          role="img"
          aria-label={type === 'ikhwan' ? 'Avatar chibi laki-laki' : 'Avatar chibi perempuan berhijab'}
        >
          <defs>
            <linearGradient id={shirtGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={selectedOutfit.light} />
              <stop offset="55%" stopColor={selectedOutfit.color} />
              <stop offset="100%" stopColor={selectedOutfit.dark} />
            </linearGradient>
            <linearGradient id={skinGradient} x1="0" y1="0" x2="0.9" y2="1">
              <stop offset="0%" stopColor="#ffd9bd" />
              <stop offset="100%" stopColor="#f3a987" />
            </linearGradient>
            <linearGradient id={hairGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#333039" />
              <stop offset="100%" stopColor="#09090d" />
            </linearGradient>
            <linearGradient id={pantsGradient} x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor={selectedPants.light} />
              <stop offset="55%" stopColor={selectedPants.color} />
              <stop offset="100%" stopColor={selectedPants.dark} />
            </linearGradient>
          </defs>

          {/* Shoes and trousers */}
          <path d="M91 276 L132 276 L130 333 Q112 344 84 337 L82 302Z" fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          <path d="M132 276 L171 276 L179 302 L176 337 Q151 344 132 333Z" fill={pantsFill} stroke="#34465c" strokeWidth="2" />
          <path d="M83 330 Q105 339 130 331 L131 342 Q111 352 82 344Z" fill="#202b3c" />
          <path d="M133 331 Q153 339 177 330 L180 344 Q153 352 132 342Z" fill="#202b3c" />
          <path d="M79 342 Q103 350 131 342 Q136 354 120 358 L83 357 Q72 354 79 342Z" fill="#272832" />
          <path d="M132 342 Q156 350 181 342 Q187 354 170 358 L139 357 Q127 354 132 342Z" fill="#272832" />
          <path d="M87 345 L119 349 M140 349 L172 345" stroke="#d9e3ee" strokeWidth="3" strokeLinecap="round" />

          {type === 'ikhwan' ? (
            <>
              {/* Arms, shirt and jacket */}
              <path d="M87 198 Q68 207 64 238 L69 282 Q74 296 87 286 L101 239Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M174 198 Q194 207 198 238 L192 282 Q187 296 174 286 L160 239Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M88 193 Q130 180 173 193 L181 286 Q158 302 101 286Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M111 196 Q130 190 149 196 L151 282 L109 282Z" fill="#fff8f0" />
              <path d="M91 197 L117 188 L130 207 L111 225 L96 216Z" fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="1.5" />
              <path d="M169 197 L144 188 L130 207 L149 225 L164 216Z" fill={selectedOutfit.light} stroke={selectedOutfit.dark} strokeWidth="1.5" />
              <path d="M75 276 Q81 286 91 280 L94 290 Q82 299 72 288Z" fill={skinFill} />
              <path d="M180 280 Q190 286 195 276 L198 288 Q188 300 177 290Z" fill={skinFill} />
              <path d="M129 211 L129 278" stroke={selectedOutfit.dark} strokeWidth="1.5" opacity=".35" />
            </>
          ) : (
            <>
              {/* Modest blouse with long sleeves */}
              <path d="M89 198 Q69 206 64 238 L70 285 Q76 296 88 284 L105 236Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M171 198 Q192 206 197 238 L190 285 Q184 296 172 284 L155 236Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M88 192 Q130 181 172 192 L180 291 Q153 303 101 291Z" fill={shirtFill} stroke={selectedOutfit.dark} strokeWidth="2" />
              <path d="M108 194 Q130 203 152 194 L148 218 Q130 230 112 218Z" fill={selectedOutfit.light} opacity=".9" />
              <path d="M130 218 L130 287" stroke="#fff7f4" strokeWidth="3" opacity=".75" />
              <path d="M114 228 L114 283 M146 228 L146 283" stroke={selectedOutfit.dark} strokeWidth="1" opacity=".3" />
              <path d="M70 275 Q78 287 91 279 L94 290 Q82 300 72 289Z" fill={skinFill} />
              <path d="M177 279 Q190 287 192 275 L195 289 Q184 300 174 290Z" fill={skinFill} />
              <path d="M105 199 Q130 211 155 199" fill="none" stroke="#fff8f5" strokeWidth="4" opacity=".8" />
            </>
          )}

          {type === 'ikhwan' ? (
            <>
              {/* Ears and face */}
              <ellipse cx="58" cy="119" rx="15" ry="23" fill={skinFill} />
              <ellipse cx="202" cy="119" rx="15" ry="23" fill={skinFill} />
              <ellipse cx="130" cy="111" rx="82" ry="91" fill={skinFill} />
              <ellipse cx="94" cy="142" rx="13" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="166" cy="142" rx="13" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="97" cy="119" rx="18" ry="12" fill="#fffaf4" />
              <ellipse cx="163" cy="119" rx="18" ry="12" fill="#fffaf4" />
              <ellipse cx="101" cy="120" rx="12" ry="13" fill="#111116" />
              <ellipse cx="159" cy="120" rx="12" ry="13" fill="#111116" />
              <circle cx="96" cy="115" r="3.5" fill="#fff" />
              <circle cx="154" cy="115" r="3.5" fill="#fff" />
              <ellipse cx="130" cy="145" rx="6" ry="4" fill="#e99b83" opacity=".7" />
              <path d="M119 160 Q130 173 141 160" fill="none" stroke="#bd7774" strokeWidth="2.8" strokeLinecap="round" />
              {/* Hair sits above the eyes so the character's expression stays visible. */}
              {hairStyle === 'side' ? (
                <>
                  <path d="M49 111 Q40 67 67 39 Q88 17 116 23 Q132 9 151 23 Q180 15 196 42 Q217 68 211 111 Q198 105 187 96 Q174 106 160 96 Q146 107 132 96 Q117 107 101 96 Q82 107 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M69 67 Q104 31 153 43 Q126 49 105 82 Q94 94 82 96" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".16" />
                </>
              ) : hairStyle === 'curly' ? (
                <path d="M49 111 Q37 98 44 80 Q34 61 52 49 Q47 29 71 31 Q82 12 105 24 Q119 8 137 22 Q154 9 170 25 Q194 19 202 42 Q220 54 214 78 Q219 96 211 111 Q198 104 188 96 Q176 108 163 96 Q150 108 137 96 Q124 108 111 96 Q96 108 82 96 Q67 108 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
              ) : hairStyle === 'short' ? (
                <>
                  <path d="M49 111 Q44 70 71 43 Q96 20 130 23 Q165 18 190 43 Q214 66 211 111 Q198 104 185 97 Q170 105 155 96 Q141 105 127 96 Q111 105 96 96 Q78 105 58 104Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M71 57 Q105 26 148 34" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".13" />
                </>
              ) : (
                <>
                  <path d="M49 111 Q39 68 66 39 Q84 17 112 23 Q127 10 144 22 Q166 11 184 30 Q219 55 211 111 Q199 104 189 95 Q178 106 165 96 Q151 107 138 96 Q125 107 111 95 Q96 107 82 95 Q67 107 58 103Z" fill={hairFill} stroke="#17151a" strokeWidth="2" />
                  <path d="M68 66 Q93 35 124 35 M143 34 Q173 31 194 65" fill="none" stroke="#6a6269" strokeWidth="5" strokeLinecap="round" opacity=".12" />
                </>
              )}
            </>
          ) : (
            <>
              {/* Hijab back, face opening and draped front */}
              <path d="M53 126 Q38 53 91 23 Q130 -2 177 22 Q224 50 211 126 Q203 164 225 219 Q212 241 181 231 L77 232 Q48 209 47 166Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <ellipse cx="130" cy="116" rx="69" ry="79" fill={skinFill} />
              <ellipse cx="97" cy="139" rx="12" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="163" cy="139" rx="12" ry="7" fill="#ee8f91" opacity=".18" />
              <ellipse cx="99" cy="115" rx="17" ry="11" fill="#fffaf4" />
              <ellipse cx="161" cy="115" rx="17" ry="11" fill="#fffaf4" />
              <ellipse cx="103" cy="116" rx="12" ry="12" fill="#111116" />
              <ellipse cx="157" cy="116" rx="12" ry="12" fill="#111116" />
              <circle cx="98" cy="111" r="3.5" fill="#fff" />
              <circle cx="152" cy="111" r="3.5" fill="#fff" />
              <ellipse cx="130" cy="141" rx="6" ry="4" fill="#e99b83" opacity=".7" />
              <path d="M118 158 Q130 171 142 158" fill="none" stroke="#bd7774" strokeWidth="2.8" strokeLinecap="round" />
              <path d="M61 112 Q60 37 130 25 Q201 35 202 113 Q193 83 178 76 Q154 61 130 63 Q103 61 82 78 Q68 88 61 112Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <path d="M58 130 Q59 179 84 206 Q112 233 167 226 Q204 222 221 202 Q210 236 177 245 Q112 258 74 225 Q48 198 58 130Z" fill={hijabColor} stroke="#1e3049" strokeWidth="2" />
              <path d="M73 84 Q83 53 111 43" fill="none" stroke="#ffffff" strokeWidth="5" opacity=".1" strokeLinecap="round" />
            </>
          )}

          {/* Accessory overlays are drawn as real avatar details, not floating stickers */}
          {accessory === 'glasses' && (
            <g fill="none" stroke={accessoryColor} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round">
              {/* The Ikhwan frames sit slightly lower; the Akhwat position is kept unchanged. */}
              <rect x="77" y={type === 'ikhwan' ? 109 : 102} width="43" height="28" rx="10" />
              <rect x="140" y={type === 'ikhwan' ? 109 : 102} width="43" height="28" rx="10" />
              <path d={type === 'ikhwan' ? 'M120 120 Q130 115 140 120' : 'M120 113 Q130 108 140 113'} />
              <path d={type === 'ikhwan' ? 'M77 118 L68 113 M183 118 L192 113' : 'M77 111 L68 106 M183 111 L192 106'} strokeWidth="3" />
            </g>
          )}
          {accessory === 'cap' && (
            <g>
              {/* A wider cap crown and brim are scaled to fit both head silhouettes. */}
              <path d="M42 69 Q49 10 130 8 Q211 10 218 69 Q130 51 42 69Z" fill={accessoryColor} stroke="#7f4c69" strokeWidth="2.5" />
              <path d="M37 69 Q130 49 223 72 Q211 90 130 88 Q49 86 37 69Z" fill={selectedOutfit.light} stroke={accessoryColor} strokeWidth="2.5" />
              <path d="M130 14 L130 49" stroke="#fff" strokeWidth="3.5" opacity=".5" />
            </g>
          )}
          {accessory === 'bag' && (
            <g>
              <path d="M178 203 Q199 225 195 280" fill="none" stroke="#684c40" strokeWidth="6" strokeLinecap="round" />
              <path d="M178 254 Q193 247 205 258 L208 293 Q195 303 178 293Z" fill={accessoryColor} stroke="#805a62" strokeWidth="2" />
              <path d="M184 259 Q193 254 201 260" fill="none" stroke="#fff" strokeWidth="2" opacity=".6" />
            </g>
          )}
          {accessory === 'flower' && (
            <g transform="translate(190 70)">
              {[0, 72, 144, 216, 288].map((angle) => (
                <ellipse key={angle} cx="0" cy="-10" rx="6" ry="10" fill={accessoryColor} transform={`rotate(${angle})`} />
              ))}
              <circle r="6" fill="#f7d27d" />
            </g>
          )}
          {accessory === 'headphones' && (
            <g fill="none" stroke={accessoryColor} strokeWidth="7" strokeLinecap="round">
              {type === 'ikhwan' ? (
                <>
                  {/* Larger band and ear cups follow the wider Ikhwan head. */}
                  <path d="M47 113 Q37 9 130 8 Q223 9 213 113" />
                  <path d="M47 93 L47 134 M213 93 L213 134" strokeWidth="14" />
                </>
              ) : (
                <>
                  {/* Keep the Akhwat headphone size and placement as in the approved version. */}
                  <path d="M65 111 Q57 32 130 29 Q203 32 195 111" />
                  <path d="M64 99 L64 131 M196 99 L196 131" strokeWidth="12" />
                </>
              )}
            </g>
          )}
        </svg>
      </div>
      {showName && <span className="avatar-name">{name || 'Pengunjung'}</span>}
    </div>
  );
}

function WorldAvatar({ profile, size = 'world-avatar', className = '' }) {
  const selected = profile || {};
  return (
    <Avatar
      type={selected.avatar || 'akhwat'}
      outfit={selected.outfit || 'rose'}
      accessory={selected.accessory || 'none'}
      accessoryColor={selected.accessoryColor || '#e95d91'}
      hijabColor={selected.hijabColor || '#263b5b'}
      pantsColor={selected.pantsColor || pantsColors[0].color}
      hairStyle={selected.hairStyle || 'classic'}
      size={size}
      className={className}
    />
  );
}

function Brand({ onClick }) {
  return (
    <button className="brand-lockup" onClick={onClick} aria-label="Kembali ke beranda">
      <img className="brand-logo-3d" src="/images/kheewar-logo-3d.svg" alt="Kheewar" />
    </button>
  );
}

function WelcomeScreen({ onContinue }) {
  const [mode, setMode] = useState('signup');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');

  function submit(event) {
    event.preventDefault();
    setError('');
    const normalizedEmail = email.trim().toLowerCase();
    if (!/^\S+@gmail\.com$/i.test(normalizedEmail)) {
      setError('Gunakan alamat Gmail yang valid (contoh: nama@gmail.com).');
      return;
    }
    if (password.length < 8) {
      setError('Kata sandi minimal 8 karakter.');
      return;
    }
    if (mode === 'signup') {
      if (!name.trim()) { setError('Nama panggilan harus diisi.'); return; }
      if (password !== confirm) { setError('Konfirmasi kata sandi belum sama.'); return; }
      onContinue({ name: name.trim(), email: normalizedEmail, avatar: 'akhwat', outfit: 'rose', pantsColor: pantsColors[0].color, hairStyle: 'classic', accessory: 'none', accessoryColor: '#e95d91', hijabColor: '#263b5b' });
      return;
    }
    const existing = getInitialProfile();
    if (!existing || existing.email !== normalizedEmail) {
      setError('Akun demo belum ditemukan di perangkat ini. Silakan buat akun terlebih dahulu.');
      return;
    }
    onContinue(existing);
  }

  return (
    <main className="welcome-page">
      <div className="welcome-nav">
        <Brand onClick={() => setMode('signup')} />
        <div className="nav-caption"><span className="nav-world-icon" aria-hidden="true">🌍</span><span className="status-dot" /> Dunia percakapan bahasa Arab</div>
      </div>
      <section className="welcome-hero">
        <div className="welcome-copy">
          <div className="eyebrow"><Sparkles size={14} /> YOUR WORLD. YOUR AVATAR. YOUR CONVERSATION.</div>
          <h1>Bahasa Arab jadi lebih seru saat <em>bertemu teman baru.</em></h1>
          <p>Jelajahi dunia virtual, temukan teman dari berbagai negara, dan latih percakapan bahasa Arab tanpa perlu menampilkan wajah asli.</p>
          <div className="welcome-benefits">
            <div className="welcome-benefit"><span className="benefit-icon benefit-shield" aria-hidden="true">🛡️</span><span>Identitas lewat avatar</span></div>
            <div className="welcome-benefit"><span className="benefit-icon benefit-globe" aria-hidden="true">🌍</span><span>Teman lintas negara</span></div>
            <div className="welcome-benefit"><span className="benefit-icon benefit-chat" aria-hidden="true">💬</span><span>Praktik percakapan nyata</span></div>
          </div>
          <div className="welcome-art-note"><span className="note-stars">✦ ✧</span><span>اِفْتَحْ عَالَمَكَ وَتَحَدَّثْ بِالْعَرَبِيَّةِ</span></div>
        </div>
        <div className="auth-card">
          <div className="auth-card-top">
            <div className="auth-icon"><span className="auth-icon-3d" aria-hidden="true">🌐</span><i aria-hidden="true" /></div>
            <div><h2>{mode === 'signup' ? 'Mulai petualanganmu' : 'Selamat datang kembali'}</h2><p>{mode === 'signup' ? 'Buat akun Kheewar untuk masuk ke dunia virtual.' : 'Masuk ke akun demo Kheewar milikmu.'}</p></div>
          </div>
          <div className="auth-tabs"><button className={mode === 'signup' ? 'active' : ''} onClick={() => { setMode('signup'); setError(''); }}>Daftar</button><button className={mode === 'login' ? 'active' : ''} onClick={() => { setMode('login'); setError(''); }}>Masuk</button></div>
          <form onSubmit={submit} className="auth-form">
            {mode === 'signup' && <label><span>Nama panggilan</span><div className="input-wrap"><span className="input-icon-3d"><UserRound size={15} /></span><input value={name} onChange={(e) => setName(e.target.value)} placeholder="Contoh: Aisyah" autoComplete="name" /></div></label>}
            <label><span>Alamat Gmail</span><div className="input-wrap"><span className="input-icon-3d"><Mail size={15} /></span><input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="nama@gmail.com" autoComplete="email" /></div></label>
            <label><span>Kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Minimal 8 karakter" autoComplete={mode === 'signup' ? 'new-password' : 'current-password'} /></div></label>
            {mode === 'signup' && <label><span>Ulangi kata sandi</span><div className="input-wrap"><span className="input-icon-3d"><LockKeyhole size={15} /></span><input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="Masukkan ulang kata sandi" autoComplete="new-password" /></div></label>}
            {error && <div className="form-error">{error}</div>}
            <button className="primary-button auth-submit" type="submit">{mode === 'signup' ? 'Buat akun & pilih avatar' : 'Masuk ke Kheewar'} <ArrowRight size={17} /></button>
          </form>
          <div className="privacy-note"><span className="privacy-icon-3d"><ShieldCheck size={14} /></span><span>Prototype: profil disimpan di browser ini. Kata sandi tidak disimpan atau dikirim. Autentikasi akun sungguhan akan dihubungkan ke backend pada tahap berikutnya.</span></div>
        </div>
      </section>
      <div className="welcome-bottom"><span>© 2026 Kheewar Virtual World</span><span>تعَلَّمْ · تَحَدَّثْ · تَعَارَفْ</span></div>
    </main>
  );
}

function AvatarSetup({ profile, onSave, onBack }) {
  const [type, setType] = useState(profile.avatar || 'akhwat');
  const [outfit, setOutfit] = useState(outfits.some((item) => item.id === profile.outfit) ? profile.outfit : 'rose');
  const [accessory, setAccessory] = useState(profile.accessory || 'none');
  const [hijabColor, setHijabColor] = useState(profile.hijabColor || '#263b5b');
  const [pantsColor, setPantsColor] = useState(profile.pantsColor || pantsColors[0].color);
  const [hairStyle, setHairStyle] = useState(profile.hairStyle || 'classic');
  const [accessoryColor, setAccessoryColor] = useState(profile.accessoryColor || '#e95d91');
  const chosenOutfit = outfits.find((item) => item.id === outfit);
  const chosenHijab = hijabColors.find((item) => item.color === hijabColor) || hijabColors[0];
  const chosenPants = pantsColors.find((item) => item.color === pantsColor) || pantsColors[0];
  const chosenHair = hairStyles.find((item) => item.id === hairStyle) || hairStyles[0];
  const chosenAccessoryColor = accessoryColors.find((item) => item.color === accessoryColor) || accessoryColors[0];
  return (
    <main className="setup-page">
      <header className="simple-header"><Brand onClick={onBack} /><button className="text-back" onClick={onBack}><ArrowLeft size={16} /> Kembali</button></header>
      <div className="setup-heading"><div className="eyebrow"><Sparkles size={14} /> AVATAR STUDIO</div><h1>Kenalan dulu dengan avatarmu!</h1><p>Pilih karakter, pakaian, dan aksesori yang mewakili dirimu di dunia Kheewar.</p></div>
      <section className="avatar-studio">
        <div className="avatar-preview-panel">
          <div className="preview-label"><span>PREVIEW AVATAR</span><span className="preview-live"><i /> LIVE PREVIEW</span></div>
          <div className="avatar-preview-stage">
            <div className="preview-orbit orbit-a" /><div className="preview-orbit orbit-b" />
            <Avatar type={type} outfit={outfit} accessory={accessory} accessoryColor={accessoryColor} hijabColor={hijabColor} pantsColor={pantsColor} hairStyle={hairStyle} size="hero-avatar" />
            <div className="preview-spark spark-a">✦</div><div className="preview-spark spark-b">✧</div>
          </div>
          <div className="preview-user"><div><b>{profile.name}</b><span>{profile.email}</span></div><span className="ready-pill"><Check size={13} /> Siap menjelajah</span></div>
          <p className="preview-footnote">Kamu akan tampil sebagai avatar, bukan menggunakan foto wajah asli.</p>
        </div>
        <div className="customize-panel">
          <div className="customize-section"><div className="section-title"><span>01</span><div><b>Pilih karakter</b><small>Pilih avatar yang ingin kamu gunakan</small></div></div>
            <div className="character-choices">
              <button className={type === 'ikhwan' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('ikhwan')}><Avatar type="ikhwan" outfit={outfit} pantsColor={pantsColor} hairStyle={hairStyle} size="choice-avatar" /><span><b>Ikhwan</b><small>Karakter laki-laki</small></span>{type === 'ikhwan' && <Check size={17} />}</button>
              <button className={type === 'akhwat' ? 'character-choice selected' : 'character-choice'} onClick={() => setType('akhwat')}><Avatar type="akhwat" outfit={outfit} hijabColor={hijabColor} pantsColor={pantsColor} hairStyle={hairStyle} size="choice-avatar" /><span><b>Akhwat</b><small>Karakter perempuan</small></span>{type === 'akhwat' && <Check size={17} />}</button>
            </div>
          </div>
          <div className="customize-section"><div className="section-title"><span>02</span><div><b>Pilih pakaian</b><small>Gaya yang cocok untuk petualanganmu</small></div></div>
            <div className="outfit-choices">{outfits.map((item) => <button key={item.id} className={outfit === item.id ? 'outfit-choice selected' : 'outfit-choice'} onClick={() => setOutfit(item.id)}><i style={{ background: item.swatch }} /><span><b>{item.name}</b><small>{item.desc}</small></span>{outfit === item.id && <Check size={15} />}</button>)}</div>
            <div className="outfit-selected-note"><span className="color-dot" style={{ background: chosenOutfit?.color }} /> Warna pilihan: <b>{chosenOutfit?.name}</b></div>
          </div>
          <div className="customize-section"><div className="section-title"><span>03</span><div><b>Warna celana</b><small>Pilih warna celana avatarmu</small></div></div>
            <div className="color-swatch-row">{pantsColors.map((item) => <button key={item.id} className={pantsColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setPantsColor(item.color)} title={item.name} aria-label={`Warna celana ${item.name}`}><i style={{ background: item.color }} />{pantsColor === item.color && <Check size={12} />}</button>)}</div>
            <div className="outfit-selected-note"><span className="color-dot" style={{ background: chosenPants.color }} /> Warna celana: <b>{chosenPants.name}</b></div>
          </div>
          {type === 'akhwat' ? (
            <div className="customize-section"><div className="section-title"><span>04</span><div><b>Warna kerudung</b><small>Pilih warna hijab yang kamu suka</small></div></div>
              <div className="color-swatch-row">{hijabColors.map((item) => <button key={item.id} className={hijabColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setHijabColor(item.color)} title={item.name} aria-label={`Warna kerudung ${item.name}`}><i style={{ background: item.color }} />{hijabColor === item.color && <Check size={12} />}</button>)}</div>
              <div className="outfit-selected-note"><span className="color-dot" style={{ background: hijabColor }} /> Warna kerudung: <b>{chosenHijab.name}</b></div>
            </div>
          ) : (
            <div className="customize-section"><div className="section-title"><span>04</span><div><b>Style rambut</b><small>Pilih model rambut karakter laki-laki</small></div></div>
              <div className="hair-style-choices">{hairStyles.map((item) => <button key={item.id} className={hairStyle === item.id ? 'hair-style-choice selected' : 'hair-style-choice'} onClick={() => setHairStyle(item.id)}><span>{item.icon}</span><b>{item.name}</b><small>{item.desc}</small>{hairStyle === item.id && <Check size={13} />}</button>)}</div>
              <div className="outfit-selected-note"><span className="color-dot" style={{ background: '#29262d' }} /> Model rambut: <b>{chosenHair.name}</b></div>
            </div>
          )}
          <div className="customize-section"><div className="section-title"><span>05</span><div><b>Pilih aksesori</b><small>Tambahkan detail pada avatarmu</small></div></div>
            <div className="accessory-choices">{accessories.map((item) => <button key={item.id} className={accessory === item.id ? 'accessory-choice selected' : 'accessory-choice'} onClick={() => setAccessory(item.id)}><span>{item.icon}</span><small>{item.name}</small></button>)}</div>
            {accessory !== 'none' && <><div className="accessory-color-title">Warna aksesori</div><div className="color-swatch-row">{accessoryColors.map((item) => <button key={item.id} className={accessoryColor === item.color ? 'color-swatch selected' : 'color-swatch'} onClick={() => setAccessoryColor(item.color)} title={item.name} aria-label={`Warna aksesori ${item.name}`}><i style={{ background: item.color }} />{accessoryColor === item.color && <Check size={12} />}</button>)}</div><div className="outfit-selected-note"><span className="color-dot" style={{ background: accessoryColor }} /> Warna aksesori: <b>{chosenAccessoryColor.name}</b></div></>}
          </div>
          <button className="primary-button save-avatar-button" onClick={() => onSave({ ...profile, avatar: type, outfit, pantsColor, hairStyle, accessory, accessoryColor, hijabColor })}>Simpan avatar & masuk dunia <ArrowRight size={17} /></button>
        </div>
      </section>
    </main>
  );
}

function MapScreen({ profile, onOpenRoom, onCustomize, onLogout }) {
  const [showDestinations, setShowDestinations] = useState(false);
  const [activePanel, setActivePanel] = useState(null);
  const [toast, setToast] = useState('');
  const [walkingTo, setWalkingTo] = useState(null);
  const [playerPosition, setPlayerPosition] = useState({ x: 53.8, y: 87.5, scale: 0.92 });
  const [routeProgress, setRouteProgress] = useState(0);
  const [currentStep, setCurrentStep] = useState(0);
  const [journeyArrived, setJourneyArrived] = useState(false);

  const showToast = (message) => {
    setToast(message);
    window.setTimeout(() => setToast(''), 2600);
  };

  const walkToDestination = (place) => {
    if (!place || walkingTo) return;
    setShowDestinations(false);
    setActivePanel(null);
    setPlayerPosition({ x: 53.8, y: 87.5, scale: 0.92 });
    setRouteProgress(0);
    setCurrentStep(0);
    setJourneyArrived(false);
    setWalkingTo(place);
    showToast(`Rute menuju ${place.name} sudah disiapkan.`);
  };

  useEffect(() => {
    if (!walkingTo) return undefined;
    const route = destinationRoutes[walkingTo.id] || destinationRoutes.plaza;
    const destination = walkingTo;
    const target = destinationWalkPositions[destination.id] || destinationWalkPositions.plaza;
    const duration = 4800;
    const startedAt = Date.now();
    let finishTimer;
    const timer = window.setInterval(() => {
      const progress = Math.min((Date.now() - startedAt) / duration, 1);
      const segmentCount = route.points.length - 1;
      const segmentPosition = progress * segmentCount;
      const segmentIndex = Math.min(Math.floor(segmentPosition), segmentCount - 1);
      const localProgress = progress >= 1 ? 1 : segmentPosition - segmentIndex;
      const eased = localProgress * localProgress * (3 - 2 * localProgress);
      const from = route.points[segmentIndex];
      const to = route.points[Math.min(segmentIndex + 1, route.points.length - 1)];
      const x = from.x + (to.x - from.x) * eased;
      const y = from.y + (to.y - from.y) * eased;
      const scale = 0.92 + ((target.scale || 0.82) - 0.92) * progress;

      setPlayerPosition({ x: progress >= 1 ? target.x : x, y: progress >= 1 ? target.y : y, scale });
      setRouteProgress(progress);
      setCurrentStep(Math.min(route.steps.length - 1, Math.floor(progress * route.steps.length)));

      if (progress >= 1) {
        window.clearInterval(timer);
        setJourneyArrived(true);
        finishTimer = window.setTimeout(() => {
          setWalkingTo(null);
          onOpenRoom(destination);
        }, 950);
      }
    }, 40);

    return () => {
      window.clearInterval(timer);
      if (finishTimer) window.clearTimeout(finishTimer);
    };
  }, [walkingTo, onOpenRoom]);

  const menuItems = [
    { id: 'home', label: 'Beranda', emoji: '🏠' },
    { id: 'missions', label: 'Misi', emoji: '📘' },
    { id: 'store', label: 'Toko', emoji: '🏪' },
    { id: 'ranking', label: 'Peringkat', emoji: '🏆' },
    { id: 'inventory', label: 'Inventori', emoji: '🎒' },
  ];

  const panelContent = {
    missions: {
      eyebrow: 'PETUALANGAN HARI INI', title: 'Misi Kheewar', description: 'Selesaikan misi kecil sambil berlatih bahasa Arab.',
      items: [
        ['👋', 'Sapa teman baru', 'Ucapkan السَّلَامُ عَلَيْكُمْ kepada satu teman.', '0/1'],
        ['☕', 'Pesan minuman di café', 'Gunakan أُرِيدُ قَهْوَةً مِنْ فَضْلِكَ.', '0/1'],
        ['📚', 'Temukan kosakata baru', 'Pelajari lima kata dari perpustakaan.', '0/5'],
      ],
    },
    store: {
      eyebrow: 'KEEWARD & AKSESORI', title: 'Toko Kheewar', description: 'Koleksi demo untuk mempercantik avatarmu.',
      items: [['🧢', 'Topi petualang', 'Aksesori avatar', '120 koin'], ['🎧', 'Headphone pastel', 'Aksesori avatar', '180 koin'], ['🎒', 'Tas penjelajah', 'Aksesori avatar', '150 koin']],
    },
    ranking: {
      eyebrow: 'KOMUNITAS KHEEWAR', title: 'Peringkat petualang', description: 'Papan peringkat contoh untuk aktivitas belajar.',
      items: [['🥇', 'Layla', 'Level 8 · 1.240 XP', '#1'], ['🥈', 'Omar', 'Level 6 · 980 XP', '#2'], ['🥉', profile.name, 'Level 3 · 420 XP', '#3']],
    },
    inventory: {
      eyebrow: 'KOLEKSI AVATARMU', title: 'Inventori', description: 'Atur penampilan karakter sebelum memasuki dunia.',
      items: [['👕', 'Pakaian', 'Warna dan gaya pakaian', 'Tersedia'], ['👖', 'Celana', 'Warna celana avatar', 'Tersedia'], ['✨', 'Aksesori', 'Topi, kacamata, tas, dan headphone', 'Tersedia']],
    },
    notifications: {
      eyebrow: 'PEMBERITAHUAN', title: 'Kabar dari Kheewar', description: 'Aktivitas terbaru di dunia belajar.',
      items: [['🌸', 'Selamat datang!', 'Dunia Kheewar siap kamu jelajahi.', 'Baru'], ['🗺️', 'Destinasi tersedia', 'Delapan tempat latihan sudah dibuka.', 'Hari ini']],
    },
    settings: {
      eyebrow: 'PENGATURAN AKUN', title: 'Pengaturan', description: 'Kelola profil dan sesi Kheewar.',
      items: [['👤', 'Profil & avatar', 'Ubah karakter dan penampilanmu.', 'Edit'], ['🔒', 'Privasi', 'Kamu tampil menggunakan avatar, bukan wajah asli.', 'Aktif']],
    },
  };

  const handleMenu = (id) => {
    if (id === 'home') {
      setActivePanel(null);
      setShowDestinations(false);
      showToast('Kamu sedang berada di Beranda Kheewar.');
      return;
    }
    setActivePanel(id);
  };

  const selectedWorldOutfit = outfits.find((item) => item.id === profile.outfit) || outfits[0];
  const worldThemeStyle = {
    '--avatar-world-color': selectedWorldOutfit.color,
    '--avatar-world-secondary': profile.avatar === 'akhwat'
      ? (profile.hijabColor || '#263b5b')
      : (profile.pantsColor || '#617b9a'),
  };
  const activeRoute = walkingTo ? (destinationRoutes[walkingTo.id] || destinationRoutes.plaza) : null;
  const routeMarkerPoints = activeRoute
    ? activeRoute.steps.map((step, index) => activeRoute.points[Math.min(
        activeRoute.points.length - 1,
        Math.ceil(((index + 1) / activeRoute.steps.length) * (activeRoute.points.length - 1)),
      )])
    : [];

  return (
    <main className="immersive-world">
      <div className="immersive-scene" style={worldThemeStyle}>
        <img
          className="immersive-map-art"
          src="/images/kheewar-magical-learning-hub.webp"
          alt="Peta dunia Kheewar bergaya game 3D dengan home, perpustakaan, café, lounge, plaza, souq, taman, dan ruang belajar"
        />
        <div className="immersive-map-shade" />
        <div className="immersive-avatar-atmosphere" aria-hidden="true" />

        {activeRoute && (
          <svg className="journey-route-svg" viewBox="0 0 100 100" preserveAspectRatio="none" aria-label={`Jalur perjalanan menuju ${walkingTo.name}`}>
            <polyline
              className="journey-route-line"
              points={activeRoute.points.map((point) => `${point.x},${point.y}`).join(' ')}
            />
            {routeMarkerPoints.map((point, index) => (
              <g
                key={`${walkingTo.id}-step-${index}`}
                className={`journey-route-marker ${journeyArrived || index <= currentStep ? 'is-reached' : ''}`}
                transform={`translate(${point.x} ${point.y})`}
              >
                <circle r="2.35" />
                <text y=".15">{index + 1}</text>
              </g>
            ))}
          </svg>
        )}

        {/* One live avatar uses the exact appearance selected in Avatar Studio. */}
        <div
          className={`world-avatar-runner ${walkingTo ? 'is-walking' : ''}`}
          style={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%`, '--runner-scale': playerPosition.scale }}
          aria-label={`${profile.name} sedang ${walkingTo ? `berjalan ke ${walkingTo.name}` : 'berada di dunia Kheewar'}`}
        >
          <span className="world-avatar-ground-shadow" />
          <WorldAvatar profile={profile} size="world-avatar" className="world-avatar-sprite" />
        </div>

        {walkingTo && activeRoute && (
          <section className={`journey-guide ${journeyArrived ? 'is-arrived' : ''}`} aria-live="polite" aria-label={`Panduan perjalanan menuju ${walkingTo.name}`}>
            <div className="journey-guide-heading">
              <span className="journey-guide-compass">🧭</span>
              <div className="journey-guide-title">
                <b>{journeyArrived ? `Tiba di ${walkingTo.name}` : `Menuju ${walkingTo.name}`}</b>
                <small>{journeyArrived ? 'Perjalanan selesai' : `Langkah ${currentStep + 1} dari ${activeRoute.steps.length}`}</small>
              </div>
              <strong>{Math.round(routeProgress * 100)}%</strong>
            </div>
            <div className="journey-guide-progress"><i style={{ width: `${routeProgress * 100}%` }} /></div>
            <ol className="journey-step-list">
              {activeRoute.steps.map((step, index) => (
                <li key={`${walkingTo.id}-instruction-${index}`} className={journeyArrived || index < currentStep ? 'is-complete' : index === currentStep ? 'is-current' : ''}>
                  <span className="journey-step-number">{journeyArrived || index < currentStep ? '✓' : index + 1}</span>
                  <span className="journey-step-copy"><b>Langkah {index + 1}</b><small>{step}</small></span>
                </li>
              ))}
            </ol>
          </section>
        )}

        <div className={`world-walking-status ${walkingTo ? 'is-active' : 'is-idle'}`} role="status" aria-live="polite">
          <span className="walking-status-icon">{walkingTo ? '✦' : '⌖'}</span>
          {walkingTo ? (journeyArrived ? `Tiba di ${walkingTo.name}` : `Menuju ${walkingTo.name}...`) : 'Pilih bangunan untuk mulai menjelajah'}
        </div>

        {/* Native profile card replaces the fixed sample profile baked into the map artwork. */}
        <section className="game-profile-card" aria-label={`Profil ${profile.name}`}>
          <button className="game-profile-avatar" onClick={onCustomize} aria-label="Ubah avatar">
            <WorldAvatar profile={profile} size="profile-avatar" className="profile-world-avatar" />
          </button>
          <div className="game-profile-copy">
            <b>{profile.name}</b>
            <div className="game-profile-level"><span>Level 3</span><small>420 XP</small></div>
            <div className="game-profile-xp" aria-label="Progress pengalaman"><i /></div>
          </div>
          <button className="game-profile-edit" onClick={onCustomize} aria-label="Edit profil dan avatar" title="Edit avatar"><Pencil size={17} strokeWidth={2.8} /></button>
        </section>

        {/* The destination plaques are part of the map artwork; these transparent hit areas make each one interactive. */}
        <div className="destination-hotspots" aria-label="Destinasi dunia Kheewar">
          <button className="immersive-hotspot hotspot-home" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'home'))} aria-label="Masuk ke Home" title="Home" />
          <button className="immersive-hotspot hotspot-library" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'library'))} aria-label="Masuk ke Perpustakaan" title="Perpustakaan" />
          <button className="immersive-hotspot hotspot-cafe" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'cafe'))} aria-label="Masuk ke Café" title="Café" />
          <button className="immersive-hotspot hotspot-lounge" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'lounge'))} aria-label="Masuk ke Lounge" title="Lounge" />
          <button className="immersive-hotspot hotspot-plaza" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'plaza'))} aria-label="Masuk ke Plaza" title="Plaza" />
          <button className="immersive-hotspot hotspot-souq" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'souq'))} aria-label="Masuk ke Souq" title="Souq" />
          <button className="immersive-hotspot hotspot-garden" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'garden'))} aria-label="Masuk ke Taman" title="Taman" />
          <button className="immersive-hotspot hotspot-study" disabled={Boolean(walkingTo)} onClick={() => walkToDestination(places.find(p => p.id === 'study'))} aria-label="Masuk ke Ruang Belajar" title="Ruang Belajar" />
        </div>

        <nav className="immersive-sidebar" aria-label="Menu utama">
          {menuItems.map(item => (
            <button key={item.id} className={`immersive-hotspot side-${item.id}`} onClick={() => handleMenu(item.id)} aria-label={item.label} title={item.label} />
          ))}
        </nav>

        <button className="immersive-hotspot coins-hotspot" onClick={() => setActivePanel('store')} aria-label="Tambah koin" title="Toko koin" />
        <button className="immersive-hotspot gems-hotspot" onClick={() => setActivePanel('store')} aria-label="Tambah diamond" title="Toko diamond" />
        <button className="immersive-hotspot notifications-hotspot" onClick={() => setActivePanel('notifications')} aria-label="Notifikasi" title="Notifikasi" />
        <button className="immersive-hotspot settings-hotspot" onClick={() => setActivePanel('settings')} aria-label="Pengaturan" title="Pengaturan" />
        <button className="immersive-hotspot choose-destination-hotspot" disabled={Boolean(walkingTo)} onClick={() => setShowDestinations(true)} aria-label="Pilih destinasi" title="Pilih Destinasi" />

        {!walkingTo && <div className="immersive-accessibility-hint">Pilih bangunan untuk masuk · Semua destinasi bisa diklik</div>}
      </div>

      {showDestinations && (
        <div className="game-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setShowDestinations(false); }}>
          <section className="game-dialog destination-dialog" role="dialog" aria-modal="true" aria-labelledby="destination-dialog-title">
            <button className="game-dialog-close" onClick={() => setShowDestinations(false)} aria-label="Tutup"><X size={19} /></button>
            <span className="game-dialog-eyebrow">WORLD 01 · KHEEWAR</span>
            <h2 id="destination-dialog-title">Mau pergi ke mana?</h2>
            <p>Pilih tempat untuk memulai percakapan bahasa Arab.</p>
            <div className="destination-dialog-grid">
              {places.map(place => (
                <button key={place.id} className="destination-dialog-place" onClick={() => walkToDestination(place)}>
                  <span>{place.icon}</span><b>{place.name}</b><small>{place.subtitle}</small><em>{place.level}</em><ArrowRight size={15} />
                </button>
              ))}
            </div>
          </section>
        </div>
      )}

      {activePanel && panelContent[activePanel] && (
        <div className="game-overlay" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setActivePanel(null); }}>
          <section className="game-dialog" role="dialog" aria-modal="true" aria-labelledby="game-dialog-title">
            <button className="game-dialog-close" onClick={() => setActivePanel(null)} aria-label="Tutup"><X size={19} /></button>
            <span className="game-dialog-eyebrow">{panelContent[activePanel].eyebrow}</span>
            <h2 id="game-dialog-title">{panelContent[activePanel].title}</h2>
            <p>{panelContent[activePanel].description}</p>
            <div className="game-dialog-list">
              {panelContent[activePanel].items.map((item, index) => (
                <div className="game-dialog-row" key={`${activePanel}-${index}`}>
                  <span className="game-dialog-emoji">{item[0]}</span>
                  <span className="game-dialog-copy"><b>{item[1]}</b><small>{item[2]}</small></span>
                  <em>{item[3]}</em>
                </div>
              ))}
            </div>
            <div className="game-dialog-actions">
              {(activePanel === 'inventory' || activePanel === 'settings') && <button className="game-secondary-action" onClick={() => { setActivePanel(null); onCustomize(); }}>Edit avatar</button>}
              {activePanel === 'settings' && <button className="game-logout-action" onClick={onLogout}>Keluar akun</button>}
              <button className="game-primary-action" onClick={() => setActivePanel(null)}>Selesai <ArrowRight size={15} /></button>
            </div>
          </section>
        </div>
      )}
      {toast && <div className="immersive-toast">✦ {toast}</div>}
    </main>
  );
}


const studyGuestSlots = [
  { x: 31, y: 73 },
  { x: 67, y: 71 },
  { x: 80, y: 63 },
];

function RoomScreen({ profile, place, onBack, onCustomize }) {
  const scenario = practiceScenarios[place.id] || practiceScenarios.study;
  const [messages, setMessages] = useState([
    { id: 1, sender: 'Kheewar Guide', text: `أَهْلًا وَسَهْلًا! Selamat datang di ${place.name}. Pilih objek untuk mempelajari kosakata, lalu ajak teman yang sedang berada di ruangan ini untuk bercakap-cakap.`, system: true },
  ]);
  const [draft, setDraft] = useState('');
  const [activeObject, setActiveObject] = useState(null);
  const [members, setMembers] = useState([]);
  const [roomUserId, setRoomUserId] = useState('');
  const [connectionStatus, setConnectionStatus] = useState('connecting');
  const [connectionMessage, setConnectionMessage] = useState('Menghubungkan ke ruang bersama...');
  const [voiceState, setVoiceState] = useState('idle');
  const [voicePeerName, setVoicePeerName] = useState('');
  const [incomingCall, setIncomingCall] = useState(null);
  const [muted, setMuted] = useState(false);
  const [remoteStream, setRemoteStream] = useState(null);
  const [micHint, setMicHint] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [toast, setToast] = useState('');
  const theme = roomThemes[place.id] || roomThemes.plaza;
  const objects = roomObjects[place.id] || roomObjects.plaza;
  const recognitionRef = useRef(null);
  const roomConnectionRef = useRef(null);
  const signalHandlerRef = useRef(null);
  const roomUserIdRef = useRef('');
  const peerConnectionRef = useRef(null);
  const localStreamRef = useRef(null);
  const remoteAudioRef = useRef(null);
  const voiceCallRef = useRef(null);
  const pendingIceRef = useRef([]);
  const isStudyHall = place.id === 'study';
  const [playerPosition, setPlayerPosition] = useState({ x: 50, y: 84, facing: 'front' });

  roomUserIdRef.current = roomUserId;

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) return undefined;
    const recognition = new SpeechRecognition();
    recognition.lang = 'ar-SA';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript?.trim();
      if (transcript) setDraft((old) => old ? `${old} ${transcript}` : transcript);
      setIsListening(false);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognitionRef.current = recognition;
    return () => {
      try { recognition.stop(); } catch {}
    };
  }, []);

  useEffect(() => {
    if (remoteAudioRef.current && remoteStream) {
      remoteAudioRef.current.srcObject = remoteStream;
      remoteAudioRef.current.play?.().catch(() => {});
    }
  }, [remoteStream]);

  useEffect(() => {
    setPlayerPosition({ x: 50, y: 84, facing: 'front' });
  }, [place.id]);

  function movePlayer(direction) {
    setPlayerPosition((current) => {
      const stepX = 3.2;
      const stepY = 2.8;
      let nextX = current.x;
      let nextY = current.y;
      let facing = current.facing;
      if (direction === 'left') { nextX -= stepX; facing = 'left'; }
      if (direction === 'right') { nextX += stepX; facing = 'right'; }
      if (direction === 'up') { nextY -= stepY; facing = 'back'; }
      if (direction === 'down') { nextY += stepY; facing = 'front'; }
      const bounds = { minX: 14, maxX: 87, minY: 55, maxY: 88 };
      return {
        x: Math.min(bounds.maxX, Math.max(bounds.minX, nextX)),
        y: Math.min(bounds.maxY, Math.max(bounds.minY, nextY)),
        facing,
      };
    });
  }

  useEffect(() => {
    const handler = (event) => {
      const tag = event.target?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA') return;
      const key = event.key.toLowerCase();
      const map = { arrowleft: 'left', a: 'left', arrowright: 'right', d: 'right', arrowup: 'up', w: 'up', arrowdown: 'down', s: 'down' };
      const direction = map[key];
      if (!direction) return;
      event.preventDefault();
      movePlayer(direction);
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [place.id]);

  function sendVoiceSignal(payload) {
    const connection = roomConnectionRef.current;
    if (!connection?.connected) return Promise.resolve(false);
    return connection.sendSignal({
      ...payload,
      from: roomUserIdRef.current,
      roomId: place.id,
    });
  }

  function closeVoiceCall(notifyPeer = false) {
    const currentCall = voiceCallRef.current;
    if (notifyPeer && currentCall) {
      sendVoiceSignal({ type: 'call-end', to: currentCall.peerId, callId: currentCall.callId }).catch(() => {});
    }
    if (peerConnectionRef.current) {
      peerConnectionRef.current.onicecandidate = null;
      peerConnectionRef.current.ontrack = null;
      peerConnectionRef.current.close();
      peerConnectionRef.current = null;
    }
    if (localStreamRef.current) {
      localStreamRef.current.getTracks().forEach((track) => track.stop());
      localStreamRef.current = null;
    }
    if (remoteAudioRef.current) remoteAudioRef.current.srcObject = null;
    setRemoteStream(null);
    setIncomingCall(null);
    setVoiceState('idle');
    setVoicePeerName('');
    setMuted(false);
    voiceCallRef.current = null;
    pendingIceRef.current = [];
  }

  async function createPeerConnection(peerId, callId) {
    if (!navigator.mediaDevices?.getUserMedia) {
      throw new Error('Browser ini belum mendukung akses mikrofon. Gunakan Chrome atau Edge melalui HTTPS.');
    }
    const stream = await navigator.mediaDevices.getUserMedia({
      audio: { echoCancellation: true, noiseSuppression: true, autoGainControl: true },
      video: false,
    });
    localStreamRef.current = stream;
    const pc = new RTCPeerConnection({
      iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
    });
    peerConnectionRef.current = pc;
    stream.getTracks().forEach((track) => pc.addTrack(track, stream));
    pc.onicecandidate = (event) => {
      if (!event.candidate || voiceCallRef.current?.callId !== callId) return;
      sendVoiceSignal({
        type: 'ice',
        to: peerId,
        callId,
        candidate: event.candidate.toJSON(),
      }).catch(() => {});
    };
    pc.ontrack = (event) => {
      const streamFromPeer = event.streams?.[0];
      if (streamFromPeer) {
        setRemoteStream(streamFromPeer);
        setVoiceState('active');
      }
    };
    pc.onconnectionstatechange = () => {
      if (pc.connectionState === 'connected') setVoiceState('active');
      if (pc.connectionState === 'failed') {
        setToast('Koneksi suara gagal. Coba panggil ulang.');
        closeVoiceCall(false);
      }
    };
    return pc;
  }

  async function flushPendingIce(pc) {
    if (!pc?.remoteDescription) return;
    const pending = [...pendingIceRef.current];
    pendingIceRef.current = [];
    for (const candidate of pending) {
      try { await pc.addIceCandidate(candidate); } catch {}
    }
  }

  async function handleVoiceSignal(payload) {
    if (!payload || payload.to !== roomUserIdRef.current) return;
    try {
      if (payload.type === 'call-invite') {
        if (voiceCallRef.current || incomingCall) {
          sendVoiceSignal({ type: 'call-reject', to: payload.from, callId: payload.callId, reason: 'busy' }).catch(() => {});
          return;
        }
        setIncomingCall(payload);
        return;
      }

      if (payload.type === 'call-accept') {
        if (voiceCallRef.current?.callId !== payload.callId || voiceCallRef.current.role !== 'caller') return;
        setVoiceState('connecting');
        const pc = await createPeerConnection(payload.from, payload.callId);
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        await sendVoiceSignal({ type: 'offer', to: payload.from, callId: payload.callId, sdp: pc.localDescription });
        return;
      }

      if (payload.type === 'offer') {
        if (voiceCallRef.current?.callId !== payload.callId || voiceCallRef.current.role !== 'callee') return;
        const pc = peerConnectionRef.current;
        if (!pc) return;
        await pc.setRemoteDescription(payload.sdp);
        await flushPendingIce(pc);
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        await sendVoiceSignal({ type: 'answer', to: payload.from, callId: payload.callId, sdp: pc.localDescription });
        return;
      }

      if (payload.type === 'answer') {
        if (voiceCallRef.current?.callId !== payload.callId) return;
        const pc = peerConnectionRef.current;
        if (!pc) return;
        await pc.setRemoteDescription(payload.sdp);
        await flushPendingIce(pc);
        setVoiceState('active');
        return;
      }

      if (payload.type === 'ice') {
        if (voiceCallRef.current?.callId !== payload.callId) return;
        const pc = peerConnectionRef.current;
        if (!pc || !payload.candidate) return;
        if (pc.remoteDescription) await pc.addIceCandidate(payload.candidate);
        else pendingIceRef.current.push(payload.candidate);
        return;
      }

      if (payload.type === 'call-reject') {
        setToast('Panggilan ditolak atau pengguna sedang sibuk.');
        closeVoiceCall(false);
        return;
      }

      if (payload.type === 'call-end') {
        setToast('Panggilan telah berakhir.');
        closeVoiceCall(false);
      }
    } catch (error) {
      setToast(error?.message || 'Terjadi masalah saat menghubungkan panggilan.');
      closeVoiceCall(false);
    }
  }

  signalHandlerRef.current = handleVoiceSignal;

  useEffect(() => {
    let active = true;
    setConnectionStatus('connecting');
    setConnectionMessage('Menghubungkan ke ruang bersama...');
    setMembers([]);
    setRoomUserId('');
    setMessages([{ id: 1, sender: 'Kheewar Guide', text: `أَهْلًا وَسَهْلًا! Selamat datang di ${place.name}. Percakapan di sini hanya ditujukan kepada anggota yang sedang berada di destinasi ini.`, system: true }]);

    joinDestinationRoom({
      placeId: place.id,
      profile,
      onMembers: (nextMembers) => { if (active) setMembers(nextMembers); },
      onMessage: (payload) => {
        if (!active) return;
        setMessages((old) => [...old, {
          id: payload.id || `${payload.userId}-${Date.now()}`,
          sender: payload.sender || 'Pengguna Kheewar',
          text: payload.text || '',
          own: false,
        }]);
      },
      onSignal: (payload) => signalHandlerRef.current?.(payload),
    }).then((connection) => {
      if (!active) { connection.leave(); return; }
      roomConnectionRef.current = connection;
      setRoomUserId(connection.userId);
      if (connection.connected) {
        setConnectionStatus('connected');
        setConnectionMessage('Kamu terhubung dengan anggota di destinasi ini.');
      } else {
        setConnectionStatus('offline');
        setConnectionMessage('Mode pratinjau. Hubungkan Supabase untuk melihat pengguna lain secara langsung.');
      }
    }).catch((error) => {
      if (!active) return;
      setConnectionStatus('error');
      setConnectionMessage(error?.message || 'Koneksi ruang belum berhasil. Periksa konfigurasi Supabase.');
    });

    return () => {
      active = false;
      closeVoiceCall(true);
      if (roomConnectionRef.current) {
        roomConnectionRef.current.leave();
        roomConnectionRef.current = null;
      }
    };
  }, [place.id]);

  useEffect(() => {
    if (!activeObject) return;
    setMessages((old) => {
      if (old.some((item) => item.objectId === activeObject.id)) return old;
      return [...old, {
        id: `${activeObject.id}-${Date.now()}`,
        sender: 'Kheewar Guide',
        text: `${activeObject.arabic}\n${activeObject.meaning}`,
        system: true,
        objectId: activeObject.id,
      }];
    });
  }, [activeObject]);

  async function send() {
    const text = draft.trim();
    if (!text) return;
    const message = {
      id: `${roomUserId || 'local'}-${Date.now()}`,
      userId: roomUserId,
      sender: profile.name,
      text,
      createdAt: new Date().toISOString(),
    };
    setMessages((old) => [...old, { ...message, own: true }]);
    setDraft('');
    if (roomConnectionRef.current?.connected) {
      try { await roomConnectionRef.current.sendMessage(message); }
      catch { setToast('Pesan belum terkirim. Periksa koneksi internet.'); }
    } else {
      setToast('Pesan tersimpan di pratinjau perangkat ini. Hubungkan Supabase untuk chat bersama.');
    }
  }

  function toggleMic() {
    if (!recognitionRef.current) {
      setMicHint(true);
      setToast('Browser belum mendukung pengenalan suara Arab.');
      return;
    }
    if (isListening) {
      try { recognitionRef.current.stop(); } catch {}
      setIsListening(false);
      return;
    }
    setMicHint(true);
    setIsListening(true);
    try { recognitionRef.current.start(); }
    catch { setIsListening(false); }
  }

  async function callMember(member) {
    if (!roomConnectionRef.current?.connected) {
      setToast('Hubungkan Supabase terlebih dahulu untuk menelepon anggota ruangan.');
      return;
    }
    if (voiceCallRef.current || incomingCall) {
      setToast('Selesaikan panggilan yang sedang berlangsung terlebih dahulu.');
      return;
    }
    const callId = `${roomUserIdRef.current}-${Date.now()}`;
    voiceCallRef.current = { callId, peerId: member.userId, role: 'caller' };
    setVoicePeerName(member.name || 'Teman Kheewar');
    setVoiceState('calling');
    try {
      await sendVoiceSignal({ type: 'call-invite', to: member.userId, callId, fromName: profile.name });
    } catch {
      closeVoiceCall(false);
      setToast('Undangan panggilan gagal dikirim.');
    }
  }

  async function acceptCall() {
    if (!incomingCall) return;
    const invite = incomingCall;
    voiceCallRef.current = { callId: invite.callId, peerId: invite.from, role: 'callee' };
    setVoicePeerName(invite.fromName || 'Teman Kheewar');
    setVoiceState('connecting');
    setIncomingCall(null);
    try {
      await createPeerConnection(invite.from, invite.callId);
      await sendVoiceSignal({ type: 'call-accept', to: invite.from, callId: invite.callId });
    } catch (error) {
      sendVoiceSignal({ type: 'call-reject', to: invite.from, callId: invite.callId, reason: 'microphone-unavailable' }).catch(() => {});
      closeVoiceCall(false);
      setToast(error?.message || 'Mikrofon tidak dapat diakses.');
    }
  }

  function rejectCall() {
    if (!incomingCall) return;
    sendVoiceSignal({ type: 'call-reject', to: incomingCall.from, callId: incomingCall.callId }).catch(() => {});
    setIncomingCall(null);
  }

  function hangUp() {
    closeVoiceCall(true);
  }

  function toggleMute() {
    const nextMuted = !muted;
    localStreamRef.current?.getAudioTracks().forEach((track) => { track.enabled = !nextMuted; });
    setMuted(nextMuted);
  }

  const otherMembers = members.filter((member) => member.userId && member.userId !== roomUserId);
  const roomStatusLabel = connectionStatus === 'connected' ? 'LIVE' : connectionStatus === 'connecting' ? 'MENGHUBUNGKAN' : connectionStatus === 'error' ? 'KONEKSI GAGAL' : 'PRATINJAU';
  const playerScale = (0.82 + ((playerPosition.y - 55) / (88 - 55)) * 0.38).toFixed(3);

  return (
    <main className="room-page">
      <header className="room-header">
        <button className="back-map-button" onClick={onBack}><ArrowLeft size={17} /> Kembali ke peta</button>
        <div className="room-heading-center"><span>{place.icon}</span><div><b>{place.name}</b><small><i /> Dunia interaktif · {place.level}</small></div></div>
        <button className="room-profile" onClick={onCustomize}><WorldAvatar profile={profile} size="tiny" className="room-profile-world-avatar" /><span>{profile.name}</span></button>
      </header>

      <section className="room-layout game-room-layout multiplayer-room-layout">
        <div className={`room-world-stage game-room-stage scene-${place.id} study-hall-stage destination-immersive-stage`} style={{ '--scene-sky': theme.sky, '--scene-horizon': theme.horizon, '--scene-floor': theme.floor, '--scene-roof': theme.roof, '--scene-accent': theme.accent }}>
          {isStudyHall ? (
            <img className="study-hall-backdrop" src="/images/study-hall-3d.png" alt="Interior 3D Study Hall Kheewar" />
          ) : (
            <div className={`destination-interior-backdrop destination-interior-${place.id}`} aria-hidden="true">
              <div className="destination-interior-wall" />
              <div className="destination-interior-window destination-window-left"><span /></div>
              <div className="destination-interior-window destination-window-right"><span /></div>
              <div className="destination-interior-arch"><span>{place.icon}</span><b>{theme.title}</b></div>
              <div className="destination-interior-furniture destination-furniture-left"><i /></div>
              <div className="destination-interior-furniture destination-furniture-center"><i /></div>
              <div className="destination-interior-furniture destination-furniture-right"><i /></div>
              <div className="destination-interior-floor" />
            </div>
          )}

          <div className="scene-scene-title study-scene-title"><span className="scene-live-dot" /> DESTINASI 3D <b>{place.name}</b><em className={`room-live-pill ${connectionStatus}`}>{roomStatusLabel}</em></div>
          <div className="scene-objects-hint study-scene-hint">✦ Klik benda untuk belajar kosakata dan kalimat Arab</div>

          {objects.map((object) => (
            <button key={object.id} className={`study-hotspot ${activeObject?.id === object.id ? 'active' : ''}`} style={{ left: `${object.x}%`, top: `${object.y}%` }} onClick={() => setActiveObject(object)} aria-label={`Interaksi ${object.label}`} title={object.label}>
              <span className="object-label">{object.label}</span>
            </button>
          ))}

          <div className="study-players-layer">
            <div
              className={`study-person current-person facing-${playerPosition.facing}`}
              style={{ left: `${playerPosition.x}%`, top: `${playerPosition.y}%`, '--player-scale': playerScale, zIndex: Math.round(playerPosition.y * 10) }}
            >
              <div className="study-person-meta"><b>{profile.name}</b><small><i /> Online</small></div>
              <WorldAvatar profile={profile} size="room-avatar" className="room-world-avatar" />
            </div>
            {otherMembers.slice(0, 3).map((member, index) => {
              const slot = studyGuestSlots[index] || studyGuestSlots[studyGuestSlots.length - 1];
              const guestScale = (0.82 + ((slot.y - 55) / (88 - 55)) * 0.38).toFixed(3);
              return (
                <div className={`study-person guest-person guest-${index + 1}`} key={member.userId} style={{ left: `${slot.x}%`, top: `${slot.y}%`, '--player-scale': guestScale, zIndex: Math.round(slot.y * 10) }}>
                  <div className="study-person-meta"><b>{member.name || 'Teman Kheewar'}</b><small><i /> Online</small></div>
                  <WorldAvatar profile={member} size="room-avatar" className="room-world-avatar" />
                </div>
              );
            })}
          </div>
          <div className="study-move-pad" aria-label="Kontrol gerak avatar">
            <button onClick={() => movePlayer('up')} aria-label="Maju">↑</button>
            <div>
              <button onClick={() => movePlayer('left')} aria-label="Kiri">←</button>
              <button onClick={() => movePlayer('down')} aria-label="Mundur">↓</button>
              <button onClick={() => movePlayer('right')} aria-label="Kanan">→</button>
            </div>
            <small>Gerak: tombol panah / WASD</small>
          </div>

          {activeObject && <div className="scene-object-detail study-object-detail"><button className="object-detail-close" onClick={() => setActiveObject(null)} aria-label="Tutup"><X size={14} /></button><span>{activeObject.icon}</span><div><b>{activeObject.label}</b><strong dir="rtl">{activeObject.arabic}</strong><small>{activeObject.meaning}</small></div><button className="object-use-button" onClick={() => setDraft(activeObject.arabic)}>Gunakan kalimat</button></div>}

          <div className="room-stage-bottom study-stage-bottom"><span><Users size={15} /> {members.length || 1} orang di ruangan</span><span><ShieldCheck size={15} /> Ruang {place.name}</span><span>✦ Interaksi bahasa Arab</span></div>
        </div>

        <aside className="room-chat-panel multiplayer-chat-panel">
          <div className="room-chat-head"><div><span className="panel-kicker">DESTINASI · {place.name.toUpperCase()}</span><h2>Teman satu ruangan</h2></div><span className={`room-count ${connectionStatus}`}><i /> {members.length || 1} orang</span></div>
          <div className="room-safety-note"><ShieldCheck size={15} /><span>Chat dan panggilan hanya dikirim melalui kanal destinasi {place.name}. Saat keluar, koneksi ruangan terputus.</span></div>

          <section className="room-members-card">
            <div className="room-members-heading"><b><Users size={14} /> Anggota sedang online</b><span>{members.length || 1}/8</span></div>
            <div className="room-member-row self-member"><WorldAvatar profile={profile} size="tiny" /><div className="room-member-copy"><b>{profile.name} <small>• Kamu</small></b><span>Sedang berada di {place.name}</span></div><span className="member-online-dot" /></div>
            {otherMembers.map((member) => (
              <div className="room-member-row" key={member.userId}>
                <WorldAvatar profile={member} size="tiny" />
                <div className="room-member-copy"><b>{member.name || 'Teman Kheewar'}</b><span>Anggota {place.name}</span></div>
                <button className="member-call-button" onClick={() => callMember(member)} disabled={voiceState !== 'idle' || connectionStatus !== 'connected'} title={`Panggil ${member.name}`}> <Mic size={13} /> Panggil</button>
              </div>
            ))}
            {otherMembers.length === 0 && <p className="room-empty-members">Belum ada teman lain di sini. Saat pengguna lain masuk ke {place.name}, namanya akan muncul otomatis.</p>}
            {connectionStatus !== 'connected' && <p className="room-connection-note">{connectionMessage}</p>}
          </section>

          {incomingCall && <div className="incoming-call-card"><span>📞 Panggilan masuk</span><b>{incomingCall.fromName || 'Teman Kheewar'} ingin berbicara</b><div><button onClick={acceptCall}>Terima</button><button onClick={rejectCall}>Tolak</button></div></div>}
          {voiceState !== 'idle' && <div className="active-call-card"><div><span className="call-wave">●</span><b>{voiceState === 'calling' ? 'Memanggil' : voiceState === 'connecting' ? 'Menghubungkan suara' : 'Sedang berbicara'}</b><small>{voicePeerName}</small></div><div className="active-call-actions"><button onClick={toggleMute} className={muted ? 'muted' : ''}>{muted ? 'Buka mic' : 'Mute'}</button><button onClick={hangUp} className="hangup-button">Akhiri</button></div></div>}
          <audio ref={remoteAudioRef} autoPlay playsInline className="remote-audio-element" />

          <div className="scenario-card multiplayer-scenario-card">
            <span>CONTOH PERCAKAPAN · LATIHAN PEMBUKA</span>
            <div className="scenario-samples">
              {scenario.samples.slice(0, 3).map((item, index) => (
                <button key={`${item.arabic}-${index}`} className="scenario-chip" onClick={() => setDraft(item.arabic)}><b dir="rtl">{item.arabic}</b><small>{item.meaning}</small></button>
              ))}
            </div>
          </div>

          <div className="room-messages">
            {messages.map((message) => <div key={message.id} className={message.own ? 'room-message own' : message.system ? 'room-message system' : 'room-message'}>{!message.own && <span className="message-avatar">{message.system ? '✦' : '👤'}</span>}<div><b>{message.sender}</b><p dir="auto">{message.text}</p><small>{message.system ? 'Panduan ruang' : message.own ? 'Kamu' : 'Anggota ruangan'}</small></div></div>)}
          </div>
          {activeObject && <div className="room-object-prompt"><span>OBJEK DIPILIH · {activeObject.label}</span><b dir="rtl">{activeObject.arabic}</b><small>{activeObject.meaning}</small></div>}
          <div className="room-prompt"><span>IDE KALIMAT</span>{scenario.prompts.slice(0, 3).map((prompt) => <button key={prompt} onClick={() => setDraft(prompt)}>{prompt}</button>)}</div>
          <div className="room-composer"><button className={isListening ? 'room-mic active' : 'room-mic'} onClick={toggleMic} title="Dikte bahasa Arab"><Mic size={18} /></button><input value={draft} onChange={(e) => setDraft(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter') send(); }} placeholder="Tulis pesan untuk teman di ruangan ini..." /><button className="room-send" onClick={send} disabled={!draft.trim()}><Send size={17} /></button></div>
          {micHint && <div className="mic-placeholder-note">Gunakan mikrofon untuk mendikte kalimat bahasa Arab. Panggilan suara langsung tersedia melalui tombol Panggil pada anggota ruangan.</div>}
          <div className="room-prototype-warning">{connectionStatus === 'connected' ? `Kamu terhubung ke kanal ${place.id}. Pesan dan sinyal panggilan hanya diteruskan ke anggota kanal ini.` : 'Mode pratinjau lokal. Tambahkan konfigurasi Supabase untuk mengaktifkan anggota online, chat realtime, dan panggilan suara antarpengguna.'}</div>
        </aside>
      </section>
      {toast && <div className="toast"><Check size={16} />{toast}<button onClick={() => setToast('')} aria-label="Tutup notifikasi"><X size={13} /></button></div>}
    </main>
  );
}

export default function App() {
  const [profile, setProfile] = useState(() => getInitialProfile());
  const [screen, setScreen] = useState(() => getInitialProfile() ? 'world' : 'welcome');
  const [activePlace, setActivePlace] = useState(places[0]);
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (profile) localStorage.setItem(PROFILE_KEY, JSON.stringify(profile));
  }, [profile]);

  function continueFromAuth(nextProfile) {
    const identity = nextProfile.id || (typeof crypto !== 'undefined' && crypto.randomUUID ? crypto.randomUUID() : `kh-${Date.now()}-${Math.random().toString(36).slice(2)}`);
    const profileWithIdentity = { ...nextProfile, id: identity };
    setProfile(profileWithIdentity);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(profileWithIdentity));
    setScreen('customize');
  }

  function saveAvatar(nextProfile) {
    setProfile(nextProfile);
    localStorage.setItem(PROFILE_KEY, JSON.stringify(nextProfile));
    setScreen('world');
    setNotice('Avatar berhasil disimpan. Selamat menjelajahi Kheewar!');
    window.setTimeout(() => setNotice(''), 3200);
  }

  function logout() {
    localStorage.removeItem(PROFILE_KEY);
    setProfile(null);
    setScreen('welcome');
  }

  return <>
    {screen === 'welcome' && <WelcomeScreen onContinue={continueFromAuth} />}
    {screen === 'customize' && profile && <AvatarSetup profile={profile} onSave={saveAvatar} onBack={() => setScreen('welcome')} />}
    {screen === 'world' && profile && <MapScreen profile={profile} onOpenRoom={(place) => { setActivePlace(place); setScreen('room'); }} onCustomize={() => setScreen('customize')} onLogout={logout} />}
    {screen === 'room' && profile && <RoomScreen profile={profile} place={activePlace} onBack={() => setScreen('world')} onCustomize={() => setScreen('customize')} />}
    {notice && <div className="toast"><Check size={16} />{notice}</div>}
  </>;
}
