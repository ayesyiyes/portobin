export interface ProjectItem {
  id: string;
  title: string;
  shortTitle: string;
  category: 'ML' | 'UI/UX' | 'Product';
  date: string;
  summary: string;
  highlights: string[];
  tags: string[];
  accentBg: string;
  accentColor: string;
  previewType: 'ml' | 'food' | 'batik';
  statusNote: string;
}

export interface SkillItem {
  name: string;
  level: 'Intermediate' | 'Basic';
  group: 'Data & AI' | 'UI/UX' | 'Database' | 'Soft Skills';
}

export interface CertificationItem {
  id: string;
  title: string;
  issuer: string;
  date: string;
  category: 'Sertifikasi' | 'Prestasi' | 'Organisasi';
  description: string;
}

export interface ExperienceItem {
  id: string;
  period: string;
  shortPeriod: string;
  role: string;
  organization: string;
  location: string;
  cardBg: string;
  badgeText: string;
  badgeBg: string;
  about: string;
  details: string[];
  tags: string[];
  usePortraitPhoto?: boolean;
  showcaseCaption: string;
  showcaseSubcaption: string;
}

export const AYSKA_PROFILE = {
  firstName: 'ayska',
  lastName: 'eveline',
  fullName: 'Ayska Eveline Ikbar',
  shortName: 'Ayska',
  role: 'Junior Data Scientist & UI/UX Designer',
  school: 'SMK Telkom Sidoarjo',
  major: 'Sistem Informasi Jaringan Aplikasi (SIJA)',
  track: 'AI Specialist Track',
  languages: 'Indonesia & English',
  location: 'Taman Sidorejo Blok M26, Krian, Sidoarjo',
  city: 'Krian, Sidoarjo',
  email: 'aiskaku@gmail.com',
  phoneDisplay: '0851-4389-8545',
  phoneRaw: '085143898545',
  whatsappUrl: 'https://wa.me/6285143898545',
  linkedinUrl: 'https://bit.ly/LinkedIn-Ayska',
  photoUrl: '/ayska.jpg',
  aboutBio:
    'Saya merupakan siswi SMK Telkom Sidoarjo jurusan Sistem Informasi (SIJA) dengan peminatan AI Specialist yang memiliki minat di bidang Data Science, Artificial Intelligence, serta UI/UX Design. Memiliki pemahaman dasar Machine Learning dan Deep Learning, serta kemampuan dalam UI Design (Figma) dan UX Research untuk merancang produk digital yang terukur dan nyaman digunakan. Saya juga terbiasa berkomunikasi, bekerja dalam tim, dan percaya diri dalam public speaking.',
};

export const PROJECTS: ProjectItem[] = [
  {
    id: 'fish-prediction',
    title: 'Fish Quality & Price Prediction',
    shortTitle: 'Fish Quality & Price',
    category: 'ML',
    date: 'Desember 2025',
    summary:
      'Membangun model Machine Learning untuk klasifikasi kualitas dan prediksi harga ikan, meliputi data preprocessing, exploratory data analysis (EDA), evaluasi model, dan pembuatan prototipe prediksi.',
    highlights: [
      'Pembersihan data, penanganan missing value, dan rekayasa fitur menggunakan Python.',
      'Visualisasi distribusi kualitas serta korelasi harga ikan melalui tahapan EDA.',
      'Pelatihan, evaluasi akurasi model klasifikasi & regresi, lalu dikemas menjadi prototipe prediksi.',
    ],
    tags: ['Python', 'Machine Learning', 'Data Science', 'EDA'],
    accentBg: '#fdf2f8',
    accentColor: '#c82882',
    previewType: 'ml',
    statusNote: 'Link repository dan demo segera tersedia',
  },
  {
    id: 'scheduled-food-order',
    title: 'Website Pemesanan Makanan Terjadwal',
    shortTitle: 'Pemesanan Makanan',
    category: 'UI/UX',
    date: 'Juni 2025',
    summary:
      'Proyek UKL: perancangan website pemesanan makanan terjadwal dengan pendekatan Design Thinking, mencakup UX research, UI design di Figma, flowchart sistem, ERD, dan desain database.',
    highlights: [
      'Riset pengguna dan pemetaan user journey menggunakan tahapan Design Thinking.',
      'Pembuatan wireframe hingga high-fidelity UI prototype di Figma.',
      'Penyusunan flowchart alur pemesanan, Entity Relationship Diagram (ERD), dan struktur MySQL.',
    ],
    tags: ['UI/UX Design', 'Figma', 'Design Thinking', 'ERD & MySQL'],
    accentBg: '#fce7f3',
    accentColor: '#c82882',
    previewType: 'food',
    statusNote: 'Link prototype Figma segera tersedia',
  },
  {
    id: 'tjapkoe-batik',
    title: 'Tjapkoe: Aplikasi Kustomisasi Batik',
    shortTitle: 'Tjapkoe Batik App',
    category: 'Product',
    date: 'Oktober 2025',
    summary:
      'Konsep aplikasi kustomisasi batik yang meraih Juara 1 Nasional Business Plan Competition pada ajang Insys Fest 5.0. Berperan sebagai UI Designer dalam tim.',
    highlights: [
      'Merancang antarmuka pemilihan motif, warna, dan pratinjau kain batik yang mudah dipahami.',
      'Menyelaraskan tampilan visual produk dengan strategi model bisnis tim saat presentasi nasional.',
      'Meraih peringkat Juara 1 Nasional Business Plan Competition Insys Fest 5.0.',
    ],
    tags: ['UI Design', 'Figma', 'Business Plan', 'Juara 1 Nasional'],
    accentBg: '#fae8ff',
    accentColor: '#a21caf',
    previewType: 'batik',
    statusNote: 'Dokumentasi studi kasus segera ditambahkan',
  },
];

export const SKILLS: SkillItem[] = [
  { name: 'Python (Data Analysis & ML)', level: 'Intermediate', group: 'Data & AI' },
  { name: 'Data Preprocessing & Visualization', level: 'Intermediate', group: 'Data & AI' },
  { name: 'Machine Learning', level: 'Intermediate', group: 'Data & AI' },
  { name: 'Deep Learning', level: 'Basic', group: 'Data & AI' },
  { name: 'UI Design (Figma)', level: 'Intermediate', group: 'UI/UX' },
  { name: 'UX Research', level: 'Intermediate', group: 'UI/UX' },
  { name: 'MySQL', level: 'Intermediate', group: 'Database' },
  { name: 'Problem Solving & Analytical Thinking', level: 'Intermediate', group: 'Soft Skills' },
  { name: 'Communication & Public Speaking', level: 'Intermediate', group: 'Soft Skills' },
  { name: 'Teamwork & Collaboration', level: 'Intermediate', group: 'Soft Skills' },
];

export const CERTIFICATIONS: CertificationItem[] = [
  {
    id: 'telkom-digiup',
    title: 'Python Data Science Certification',
    issuer: 'Telkom DigiUp',
    date: 'Desember 2025',
    category: 'Sertifikasi',
    description:
      'Mempelajari data preprocessing, analisis data, EDA, visualisasi data, serta implementasi algoritma Machine Learning dasar menggunakan Python untuk studi kasus klasifikasi.',
  },
  {
    id: 'insys-fest',
    title: 'Juara 1 Nasional Business Plan Competition',
    issuer: 'Insys Fest 5.0',
    date: 'Oktober 2025',
    category: 'Prestasi',
    description:
      'Meraih Juara 1 Nasional dengan ide bisnis aplikasi kustomisasi batik (Tjapkoe), berperan sebagai UI Designer dalam tim.',
  },
  {
    id: 'azure-ai-900',
    title: 'Preparation Course for Azure AI Fundamentals (AI-900)',
    issuer: 'Microsoft Azure AI Track',
    date: 'September 2025',
    category: 'Sertifikasi',
    description:
      'Menyelesaikan pelatihan persiapan Azure AI Fundamentals yang mencakup konsep dasar kecerdasan buatan, machine learning, dan solusi berbasis cloud di Microsoft Azure.',
  },
  {
    id: 'ketua-osis',
    title: 'Ketua OSIS SMK Telkom Sidoarjo',
    issuer: 'SMK Telkom Sidoarjo',
    date: '2026',
    category: 'Organisasi',
    description:
      'Memimpin pelaksanaan program kerja OSIS, mengoordinasikan anggota, serta mengembangkan kegiatan sekolah yang mendorong kepemimpinan dan kolaborasi.',
  },
  {
    id: 'dewan-ambalan',
    title: 'Dewan Ambalan (Giat Operasional)',
    issuer: 'Pramuka SMK Telkom Sidoarjo',
    date: '2026',
    category: 'Organisasi',
    description:
      'Berperan dalam perencanaan dan pelaksanaan kegiatan kepramukaan serta mendukung operasional acara organisasi.',
  },
  {
    id: 'saka-bakti-husada',
    title: 'Anggota Saka Bakti Husada',
    issuer: 'Kwarran Sidoarjo',
    date: '2025 - Sekarang',
    category: 'Organisasi',
    description:
      'Berpartisipasi aktif dalam kegiatan edukasi kesehatan dan pengabdian masyarakat di bidang kesehatan.',
  },
];

export const EXPERIENCES: ExperienceItem[] = [
  {
    id: 'smk-telkom-sija',
    period: '2024 - SEKARANG',
    shortPeriod: '2024 - PRES',
    role: 'Siswi SIJA (AI Specialist)',
    organization: 'SMK Telkom Sidoarjo',
    location: 'Sidoarjo, Jawa Timur',
    cardBg: '#f9a8d4',
    badgeText: 'TS',
    badgeBg: '#ec4899',
    about:
      'Menempuh pendidikan jurusan Sistem Informasi Jaringan Aplikasi (SIJA) dengan peminatan AI Specialist. Fokus pada Data Science, Machine Learning, basis data MySQL, serta perancangan antarmuka UI/UX.',
    details: [
      'Mempelajari Python untuk analisis data, data preprocessing, visualisasi, dan Machine Learning.',
      'Mengerjakan proyek UKL Website Pemesanan Makanan Terjadwal dengan pendekatan Design Thinking.',
      'Aktif memimpin organisasi siswa serta mewakili sekolah dalam kompetisi nasional.',
    ],
    tags: ['SIJA', 'AI Specialist', 'Data Science', 'UI/UX'],
    usePortraitPhoto: true,
    showcaseCaption: 'Ayska Eveline Ikbar',
    showcaseSubcaption: 'SMK Telkom Sidoarjo',
  },
  {
    id: 'ketua-osis-2026',
    period: '2026',
    shortPeriod: '2026',
    role: 'Ketua OSIS',
    organization: 'SMK Telkom Sidoarjo',
    location: 'Sidoarjo, Jawa Timur',
    cardBg: '#f472b6',
    badgeText: 'OS',
    badgeBg: '#c82882',
    about:
      'Memimpin jalannya program kerja OSIS SMK Telkom Sidoarjo, mengoordinasikan seluruh pengurus dan divisi, serta menghadirkan kegiatan sekolah yang mendukung kepemimpinan dan kolaborasi.',
    details: [
      'Menyusun arah dan prioritas program kerja OSIS periode 2026.',
      'Mengelola koordinasi lintas divisi, guru pembina, dan perwakilan kelas.',
      'Mengasah komunikasi strategis, problem solving, dan public speaking di depan warga sekolah.',
    ],
    tags: ['Leadership', 'Public Speaking', 'Event Ops'],
    showcaseCaption: 'Ketua OSIS 2026',
    showcaseSubcaption: 'SMK Telkom Sidoarjo',
  },
  {
    id: 'dewan-ambalan-2026',
    period: '2026',
    shortPeriod: '2026',
    role: 'Dewan Ambalan (Giat Operasional)',
    organization: 'SMK Telkom Sidoarjo',
    location: 'Sidoarjo, Jawa Timur',
    cardBg: '#f5d0fe',
    badgeText: 'DA',
    badgeBg: '#c026d3',
    about:
      'Berperan dalam perencanaan dan pelaksanaan kegiatan kepramukaan serta mendukung operasional acara organisasi secara tertib dan kolaboratif.',
    details: [
      'Menyiapkan jadwal teknis, alur kegiatan, dan kebutuhan operasional lapangan.',
      'Berkoordinasi dengan anggota ambalan untuk kelancaran kegiatan rutin dan perkemahan.',
    ],
    tags: ['Operasional', 'Perencanaan', 'Teamwork'],
    showcaseCaption: 'Giat Operasional',
    showcaseSubcaption: 'Dewan Ambalan 2026',
  },
  {
    id: 'telkom-digiup-2025',
    period: 'DESEMBER 2025',
    shortPeriod: 'DES 2025',
    role: 'Python Data Science Certification',
    organization: 'Telkom DigiUp',
    location: 'Sertifikasi Nasional',
    cardBg: '#fbcfe8',
    badgeText: 'DU',
    badgeBg: '#ec4899',
    about:
      'Menyelesaikan program sertifikasi Python Data Science: mempelajari data preprocessing, exploratory data analysis (EDA), visualisasi data, dan algoritma Machine Learning dasar untuk klasifikasi.',
    details: [
      'Mengolah dataset mentah menjadi fitur siap latih menggunakan ekosistem Python.',
      'Menerapkan algoritma klasifikasi dasar dan mengevaluasi performa model secara terukur.',
      'Menjadi fondasi langsung bagi proyek Fish Quality & Price Prediction.',
    ],
    tags: ['Python', 'EDA', 'Machine Learning'],
    showcaseCaption: 'Telkom DigiUp',
    showcaseSubcaption: 'Python Data Science',
  },
  {
    id: 'insys-fest-2025',
    period: 'OKTOBER 2025',
    shortPeriod: 'OKT 2025',
    role: 'Juara 1 Nasional Business Plan',
    organization: 'Insys Fest 5.0 (Tim Tjapkoe)',
    location: 'Kompetisi Nasional',
    cardBg: '#f9a8d4',
    badgeText: '#1',
    badgeBg: '#c82882',
    about:
      'Meraih Juara 1 Nasional Business Plan Competition pada Insys Fest 5.0 lewat ide bisnis aplikasi kustomisasi batik (Tjapkoe), berperan langsung sebagai UI Designer dalam tim.',
    details: [
      'Mendesain prototipe antarmuka aplikasi kustomisasi batik Tjapkoe di Figma.',
      'Menerjemahkan proposisi nilai bisnis ke alur pengguna yang jelas untuk juri.',
    ],
    tags: ['Juara 1 Nasional', 'UI Designer', 'Tjapkoe'],
    showcaseCaption: 'Insys Fest 5.0',
    showcaseSubcaption: 'Juara 1 Nasional',
  },
  {
    id: 'azure-ai-2025',
    period: 'SEPTEMBER 2025',
    shortPeriod: 'SEP 2025',
    role: 'Azure AI Fundamentals (AI-900)',
    organization: 'Preparation Course',
    location: 'Cloud & AI Track',
    cardBg: '#f0abfc',
    badgeText: 'AI',
    badgeBg: '#a21caf',
    about:
      'Menyelesaikan pelatihan persiapan Azure AI Fundamentals (AI-900) yang membahas konsep inti kecerdasan buatan, workload machine learning, serta layanan AI berbasis cloud di Microsoft Azure.',
    details: [
      'Memahami workload AI modern: machine learning, computer vision, dan pemrosesan bahasa.',
      'Mempelajari prinsip Responsible AI dan penerapannya pada layanan cloud.',
    ],
    tags: ['Azure AI-900', 'Cloud AI', 'ML Basics'],
    showcaseCaption: 'Azure AI-900',
    showcaseSubcaption: 'Preparation Course',
  },
  {
    id: 'saka-bakti-husada',
    period: '2025 - SEKARANG',
    shortPeriod: '2025 - PRES',
    role: 'Anggota Saka Bakti Husada',
    organization: 'Kwarran Sidoarjo',
    location: 'Sidoarjo, Jawa Timur',
    cardBg: '#fce7f3',
    badgeText: 'SBH',
    badgeBg: '#ec4899',
    about:
      'Berpartisipasi aktif dalam kegiatan edukasi kesehatan dan pengabdian masyarakat di bidang kesehatan bersama Kwarran Sidoarjo.',
    details: [
      'Terlibat dalam kegiatan sosialisasi hidup sehat dan pelayanan masyarakat lokal.',
      'Memperkuat kepedulian sosial dan kerja sama lintas sekolah.',
    ],
    tags: ['Pengabdian', 'Edukasi Kesehatan', 'Komunitas'],
    showcaseCaption: 'Saka Bakti Husada',
    showcaseSubcaption: 'Kwarran Sidoarjo',
  },
  {
    id: 'smpn-3-krian',
    period: '2021 - 2024',
    shortPeriod: '2021 - 2024',
    role: 'Alumni',
    organization: 'SMPN 3 Krian',
    location: 'Krian, Sidoarjo',
    cardBg: '#f5d0fe',
    badgeText: 'S3K',
    badgeBg: '#c026d3',
    about:
      'Menyelesaikan pendidikan menengah pertama di SMPN 3 Krian sebelum melanjutkan jurusan Sistem Informasi Jaringan Aplikasi (SIJA) di SMK Telkom Sidoarjo.',
    details: [
      'Lulus tahun 2024 dan melanjutkan minat ke bidang teknologi informasi dan kecerdasan buatan.',
    ],
    tags: ['Pendidikan', 'Sidoarjo'],
    showcaseCaption: 'SMPN 3 Krian',
    showcaseSubcaption: '2021 - 2024',
  },
];
