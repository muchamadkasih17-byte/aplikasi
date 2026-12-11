export interface FamilyContact {
  nama: string;
  telp: string;
}

export interface TreatmentPhoto {
  name: string;
  dataUrl?: string;
  driveUrl?: string;
  driveStatus: 'local' | 'uploading' | 'saved' | 'error';
}

export type KategoriTAT = 'Non TAT' | 'TAT' | 'TAT Medis';
export type JenisPerawatan = 'Rawat Inap' | 'Rawat Jalan';
export type KoneksiPJ = 'Belum' | 'Terhubung' | 'Terkendala';
export type StatusPendaftaran = 'BARU' | 'RAWAT ULANG';

export interface ClientRecord {
  id: string;
  ownerId?: string;
  no_2?: string;
  no_rm: string;
  kategori_tat: KategoriTAT;
  nomor_rekom?: string;
  jenis_perawatan: JenisPerawatan;
  tgl_masuk: string;
  bulan: string;
  asal_kedatangan: string;
  sumber_biaya?: string;
  nama_klien: string;
  pj_penjemputan: string;
  pj_penjemputan_2?: string;
  nama_konselor: string;
  asst_konselor: string;
  koneksi_pj: KoneksiPJ;
  tgl_pulang: string;
  lama_hari: number;
  foto_tindakan?: TreatmentPhoto[];
  ket_foto_tindakan?: string;
  nik: string;
  nama_ibu: string;
  nama_ayah: string;
  tempat_lahir: string;
  tgl_lahir: string;
  umur: number | '';
  gol_darah: string;
  jenis_kelamin: string;
  agama: string;
  suku: string;
  status_menikah: string;
  pendidikan: string;
  pekerjaan: string;
  kontak_keluarga?: FamilyContact[];
  keluarga_dihubungi: string;
  no_hp: string;
  alamat_lengkap: string;
  desa_kelurahan: string;
  kecamatan: string;
  kabupaten_kota: string;
  provinsi: string;
  usia_pertama_zat: number | '';
  riwayat_penyakit: string;
  zat_shabu: boolean;
  zat_ekstasi: boolean;
  zat_ganja: boolean;
  zat_heroin: boolean;
  zat_kokain: boolean;
  zat_lain: boolean;
  ket_zat_lain: string;
  riwayat_rawat_inap: string;
  tempat_rehab_inap: string;
  riwayat_rawat_jalan: string;
  tempat_rehab_jalan: string;
  status_pendaftaran: StatusPendaftaran;
  riwayat_lama_perawatan: string;
  riwayat_tempat_perawatan: string;
  keterangan_perawatan: string;
}

export interface StaffRoles {
  konselor: boolean;
  pj: boolean;
  asst: boolean;
}

export interface StaffMember {
  id: string;
  ownerId?: string;
  name: string;
  roles: StaffRoles;
}

export interface WorkspaceSettings {
  sheetUrl: string;
  sheetTab: string;
  webhookUrl: string;
  driveFolderUrl: string;
  lastSyncAt?: string;
}

export type MainView = 'kedatangan' | 'bulanan' | 'asal' | 'spreadsheet' | 'pengaturan';
export type StatusFilter = 'ALL' | 'DIRAWAT' | 'PULANG';

export interface ToastItem {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info';
}

export const NAMA_BULAN_INDO = [
  'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
  'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember',
];

export const BULAN_SINGKAT = [
  'Jan', 'Feb', 'Mar', 'Apr', 'Mei', 'Jun',
  'Jul', 'Agu', 'Sep', 'Okt', 'Nov', 'Des',
];

export const ASAL_KEDATANGAN_PRESET = [
  'Bnnk Malang', 'Bnn Kota Malang', 'Bnn Kota Batu', 'Bnnk Pasuruan', 'Bnnp Jatim',
  'Mandiri Malang', 'Mandiri Kota Malang', 'Mandiri Kota Batu', 'Mandiri Pasuruan',
  'Mandiri Surabaya', 'Mandiri/Volountry',
];

export const SUMBER_BIAYA_PRESET = [
  'Mandiri / Pribadi',
  'BNN / TAT',
  'Kemenkes',
  'Kemensos',
  'Subsidi Yayasan',
];

export const DEFAULT_STAFF_DATA: StaffMember[] = [
  { id: 'stf-1', name: 'Ach. Zamrony', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-2', name: 'Al Fajrin', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-3', name: 'Jakfar Sodik', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-4', name: 'Mizi Hasibuan', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-5', name: 'Reihan', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-6', name: 'Fikri', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-7', name: 'Eko Prasetyo', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-8', name: 'Ricki Amos', roles: { konselor: true, pj: true, asst: true } },
  { id: 'stf-9', name: 'Liansyah', roles: { konselor: true, pj: true, asst: true } },
];

export const DEFAULT_SAMPLE_DATA: ClientRecord[] = [
  {
    id: 'cl-1',
    no_2: '1',
    no_rm: 'NAI/L/0126/01',
    kategori_tat: 'Non TAT',
    nomor_rekom: '',
    jenis_perawatan: 'Rawat Inap',
    tgl_masuk: '2026-01-05',
    bulan: 'Januari',
    asal_kedatangan: 'Keluarga',
    sumber_biaya: 'Mandiri / Pribadi',
    nama_klien: 'Rizky Pratama',
    pj_penjemputan: 'Jakfar Sodik',
    pj_penjemputan_2: '',
    nama_konselor: 'Jakfar Sodik',
    asst_konselor: 'Al Fajrin',
    koneksi_pj: 'Terhubung',
    tgl_pulang: '2026-04-05',
    lama_hari: 90,
    nik: '3507120501980001',
    nama_ibu: 'Siti Aminah',
    nama_ayah: 'Bambang Sutrisno',
    tempat_lahir: 'Malang',
    tgl_lahir: '1998-01-05',
    umur: 28,
    gol_darah: 'O',
    jenis_kelamin: 'Laki-laki',
    agama: 'Islam',
    suku: 'Jawa',
    status_menikah: 'Belum Menikah',
    pendidikan: 'SMA/SMK',
    pekerjaan: 'Wiraswasta',
    alamat_lengkap: 'Jl. Soekarno Hatta No. 12',
    desa_kelurahan: 'Mojolangu',
    kecamatan: 'Lowokwaru',
    kabupaten_kota: 'Kota Malang',
    provinsi: 'Jawa Timur',
    no_hp: '081234567801',
    keluarga_dihubungi: 'Siti Aminah (Ibu)',
    kontak_keluarga: [{ nama: 'Siti Aminah (Ibu)', telp: '081234567801' }],
    usia_pertama_zat: 19,
    riwayat_penyakit: 'Tidak Ada',
    zat_shabu: true,
    zat_ekstasi: false,
    zat_ganja: true,
    zat_heroin: false,
    zat_kokain: false,
    zat_lain: false,
    ket_zat_lain: '',
    riwayat_rawat_inap: 'Tidak Pernah',
    tempat_rehab_inap: '-',
    riwayat_rawat_jalan: 'Tidak Pernah',
    tempat_rehab_jalan: '-',
    status_pendaftaran: 'BARU',
    riwayat_lama_perawatan: '-',
    riwayat_tempat_perawatan: '-',
    keterangan_perawatan: 'Menyelesaikan program 3 bulan dengan baik.',
  },
  {
    id: 'cl-2',
    no_2: '1',
    no_rm: 'NAI/L/0226/01',
    kategori_tat: 'TAT',
    nomor_rekom: 'R/14/II/KA/RH.00/2026/BNNK-MLG',
    jenis_perawatan: 'Rawat Inap',
    tgl_masuk: '2026-02-10',
    bulan: 'Februari',
    asal_kedatangan: 'Bnnk Malang',
    sumber_biaya: 'BNN / TAT',
    nama_klien: 'Dimas Saputra',
    pj_penjemputan: 'Ach. Zamrony',
    pj_penjemputan_2: '',
    nama_konselor: 'Ach. Zamrony',
    asst_konselor: 'Reihan',
    koneksi_pj: 'Terhubung',
    tgl_pulang: '',
    lama_hari: 0,
    nik: '3573011002950002',
    nama_ibu: 'Endang Sulastri',
    nama_ayah: 'Hendra Wijaya',
    tempat_lahir: 'Surabaya',
    tgl_lahir: '1995-02-10',
    umur: 31,
    gol_darah: 'A',
    jenis_kelamin: 'Laki-laki',
    agama: 'Islam',
    suku: 'Jawa',
    status_menikah: 'Menikah',
    pendidikan: 'S1',
    pekerjaan: 'Karyawan Swasta',
    alamat_lengkap: 'Jl. Melati No. 45',
    desa_kelurahan: 'Sawojajar',
    kecamatan: 'Kedungkandang',
    kabupaten_kota: 'Kota Malang',
    provinsi: 'Jawa Timur',
    no_hp: '081298765432',
    keluarga_dihubungi: 'Endang Sulastri (Ibu)',
    kontak_keluarga: [{ nama: 'Endang Sulastri (Ibu)', telp: '081298765432' }],
    usia_pertama_zat: 22,
    riwayat_penyakit: 'Maag',
    zat_shabu: true,
    zat_ekstasi: true,
    zat_ganja: false,
    zat_heroin: false,
    zat_kokain: false,
    zat_lain: false,
    ket_zat_lain: '',
    riwayat_rawat_inap: 'Tidak Pernah',
    tempat_rehab_inap: '-',
    riwayat_rawat_jalan: 'Pernah',
    tempat_rehab_jalan: 'Klinik Pratama BNN',
    status_pendaftaran: 'BARU',
    riwayat_lama_perawatan: '-',
    riwayat_tempat_perawatan: '-',
    keterangan_perawatan: 'Sedang menjalani tahap rehabilitasi primer.',
  },
  {
    id: 'cl-3',
    no_2: '1',
    no_rm: 'NAI/P/0326/01',
    kategori_tat: 'TAT Medis',
    nomor_rekom: 'R/22/III/KA/RH.00/2026/BNNP-JTM',
    jenis_perawatan: 'Rawat Inap',
    tgl_masuk: '2026-03-14',
    bulan: 'Maret',
    asal_kedatangan: 'Mandiri/Volountry',
    sumber_biaya: 'Mandiri / Pribadi',
    nama_klien: 'Nadia Putri',
    pj_penjemputan: 'Al Fajrin',
    pj_penjemputan_2: '',
    nama_konselor: 'Al Fajrin',
    asst_konselor: 'Mizi Hasibuan',
    koneksi_pj: 'Terkendala',
    tgl_pulang: '',
    lama_hari: 0,
    nik: '3507245403000003',
    nama_ibu: 'Ratna Dewi',
    nama_ayah: 'Agus Salim',
    tempat_lahir: 'Batu',
    tgl_lahir: '2000-03-14',
    umur: 26,
    gol_darah: 'B',
    jenis_kelamin: 'Perempuan',
    agama: 'Islam',
    suku: 'Jawa',
    status_menikah: 'Belum Menikah',
    pendidikan: 'SMA/SMK',
    pekerjaan: 'Mahasiswi',
    alamat_lengkap: 'Jl. Panglima Sudirman No. 8',
    desa_kelurahan: 'Sisir',
    kecamatan: 'Batu',
    kabupaten_kota: 'Kota Batu',
    provinsi: 'Jawa Timur',
    no_hp: '085611223344',
    keluarga_dihubungi: 'Ratna Dewi (Ibu)',
    kontak_keluarga: [{ nama: 'Ratna Dewi (Ibu)', telp: '085611223344' }],
    usia_pertama_zat: 20,
    riwayat_penyakit: 'Tidak Ada',
    zat_shabu: false,
    zat_ekstasi: false,
    zat_ganja: true,
    zat_heroin: false,
    zat_kokain: false,
    zat_lain: true,
    ket_zat_lain: 'Obat penenang',
    riwayat_rawat_inap: 'Pernah',
    tempat_rehab_inap: 'RSJ Radjiman Wediodiningrat',
    riwayat_rawat_jalan: 'Tidak Pernah',
    tempat_rehab_jalan: '-',
    status_pendaftaran: 'RAWAT ULANG',
    riwayat_lama_perawatan: '2 Bulan',
    riwayat_tempat_perawatan: 'RSJ Radjiman Wediodiningrat',
    keterangan_perawatan: 'Fase detoksifikasi & adaptasi lingkungan.',
  },
];
