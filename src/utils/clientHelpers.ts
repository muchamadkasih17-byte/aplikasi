import {
  BULAN_SINGKAT,
  ClientRecord,
  FamilyContact,
  JenisPerawatan,
  KategoriTAT,
  KoneksiPJ,
  NAMA_BULAN_INDO,
  StaffMember,
  StatusPendaftaran,
} from '../types';

const URUTAN_KONSELOR_MANUAL = [
  'Jakfar Sodik', 'Ach. Zamrony', 'Al Fajrin', 'Jakfar Sodik', 'Jakfar Sodik',
  'Ach. Zamrony', 'Al Fajrin', 'Mizi Hasibuan', 'Mizi Hasibuan', 'Ach. Zamrony',
  'Ach. Zamrony', 'Mizi Hasibuan', 'Jakfar Sodik', 'Mizi Hasibuan', 'Ach. Zamrony',
  'Mizi Hasibuan', 'Mizi Hasibuan', 'Al Fajrin', 'Al Fajrin', 'Jakfar Sodik',
  'Jakfar Sodik', 'Mizi Hasibuan', 'Ach. Zamrony', 'Mizi Hasibuan', 'Ach. Zamrony',
  'Mizi Hasibuan', 'Ach. Zamrony', 'Jakfar Sodik', 'Al Fajrin', 'Jakfar Sodik',
  'Al Fajrin', 'Jakfar Sodik', 'Al Fajrin', 'Al Fajrin', 'Jakfar Sodik',
  'Mizi Hasibuan', 'Jakfar Sodik', 'Al Fajrin', 'Mizi Hasibuan', 'Al Fajrin',
  'Al Fajrin', 'Ach. Zamrony', 'Mizi Hasibuan', 'Jakfar Sodik', 'Mizi Hasibuan',
  'Al Fajrin', 'Al Fajrin', 'Ach. Zamrony', 'Ach. Zamrony', 'Al Fajrin',
  'Al Fajrin', 'Mizi Hasibuan', 'Mizi Hasibuan', 'Jakfar Sodik', 'Ach. Zamrony',
  'Jakfar Sodik', 'Al Fajrin', 'Mizi Hasibuan', 'Ach. Zamrony', 'Al Fajrin',
  'Ach. Zamrony', 'Jakfar Sodik', 'Ach. Zamrony', 'Jakfar Sodik', 'Jakfar Sodik',
  'Al Fajrin', 'Jakfar Sodik', 'Al Fajrin', 'Jakfar Sodik', 'Jakfar Sodik',
  'Mizi Hasibuan', 'Al Fajrin', 'Ach. Zamrony', 'Mizi Hasibuan', 'Jakfar Sodik',
  'Mizi Hasibuan', 'Jakfar Sodik', 'Jakfar Sodik', 'Al Fajrin', 'Jakfar Sodik',
  'Mizi Hasibuan', 'Jakfar Sodik', 'Ach. Zamrony', 'Mizi Hasibuan', 'Jakfar Sodik',
  'Mizi Hasibuan', 'Al Fajrin', 'Jakfar Sodik', 'Ach. Zamrony', 'Ach. Zamrony',
  'Al Fajrin', 'Jakfar Sodik', 'Mizi Hasibuan', 'Mizi Hasibuan', 'Jakfar Sodik',
  'Jakfar Sodik', 'Mizi Hasibuan', 'Ach. Zamrony', 'Jakfar Sodik', 'Ach. Zamrony',
  'Ach. Zamrony', 'Jakfar Sodik', 'Al Fajrin',
];

export function cleanOutText(val: unknown): string {
  if (val === null || val === undefined) return '';
  return String(val)
    .replace(/\(\s*out\s*\)/gi, '')
    .replace(/\[\s*out\s*\]/gi, '')
    .replace(/-\s*out\b/gi, '')
    .replace(/\bout\b/gi, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function cleanOutAndNormalizeKonselor(rawName: unknown): string {
  const cleaned = cleanOutText(rawName);
  if (!cleaned) return '';
  const lower = cleaned.toLowerCase();
  if (lower === 'jakfar sodik') return 'Jakfar Sodik';
  if (lower === 'ach. zamrony' || lower === 'achmad zamrony') return 'Ach. Zamrony';
  if (lower === 'al fajrin') return 'Al Fajrin';
  if (lower === 'mizi hasibuan') return 'Mizi Hasibuan';
  if (lower === 'reihan' || lower === 'muhammad reihan') return 'Reihan';
  if (lower === 'fikri' || lower === 'muhammad fikri') return 'Fikri';
  if (lower === 'eko prasetyo') return 'Eko Prasetyo';
  if (lower === 'ricki amos') return 'Ricki Amos';
  if (lower === 'liansyah') return 'Liansyah';
  return cleaned;
}

export function getKonselorByIndex(index: number, fallback = ''): string {
  if (index >= 0 && index < URUTAN_KONSELOR_MANUAL.length) {
    return URUTAN_KONSELOR_MANUAL[index];
  }
  return cleanOutAndNormalizeKonselor(fallback);
}

export function splitPjNames(rawPj: unknown): { pj1: string; pj2: string } {
  const cleaned = cleanOutText(rawPj);
  if (!cleaned) return { pj1: '', pj2: '' };
  const parts = cleaned
    .split(/\s*(?:&|,|\/|\bdan\b)\s*/i)
    .map((p) => cleanOutAndNormalizeKonselor(p))
    .filter(Boolean);
  return {
    pj1: parts[0] || '',
    pj2: parts[1] || '',
  };
}

export function formatPjDisplay(client: Partial<ClientRecord> | null | undefined): string {
  const pj1 = cleanOutAndNormalizeKonselor(client?.pj_penjemputan);
  const pj2 = cleanOutAndNormalizeKonselor(client?.pj_penjemputan_2);
  const list = [pj1, pj2].filter(Boolean);
  return list.length > 0 ? list.join(' & ') : '-';
}

export function formatDateIndo(dateStr: string | undefined | null): string {
  if (!dateStr) return '-';
  const cleanStr = String(dateStr).trim().split('T')[0];
  const parts = cleanStr.split('-');
  if (parts.length !== 3) return String(dateStr);
  const [y, m, d] = parts;
  const monthIdx = parseInt(m, 10) - 1;
  return `${d.padStart(2, '0')} ${BULAN_SINGKAT[monthIdx] || m} ${y}`;
}

export function normalizeDateToISO(dateStr: string | undefined | null): string {
  if (!dateStr) return '';
  const raw = String(dateStr).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(raw)) return raw;
  const slashMatch = raw.match(/^(\d{1,2})[\/\-](\d{1,2})[\/\-](\d{4})$/);
  if (slashMatch) {
    const d = slashMatch[1].padStart(2, '0');
    const m = slashMatch[2].padStart(2, '0');
    const y = slashMatch[3];
    return `${y}-${m}-${d}`;
  }
  return raw;
}

export function calculate23DaysDate(tglMasuk: string): string {
  if (!tglMasuk) return '-';
  const dt = new Date(`${tglMasuk}T00:00:00`);
  if (Number.isNaN(dt.getTime())) return '-';
  dt.setDate(dt.getDate() + 23);
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  return formatDateIndo(`${y}-${m}-${d}`);
}

export function get23DaysStatus(lamaHari: number): { isMet: boolean; text: string } {
  const hari = Math.max(0, parseInt(String(lamaHari), 10) || 0);
  if (hari < 23) {
    return { isMet: false, text: `Kurang ${23 - hari} hari` };
  }
  return { isMet: true, text: 'Tercukupi' };
}

export function calculateStayDays(tglMasuk: string, tglPulang: string): number {
  if (!tglMasuk) return 0;
  const start = new Date(`${tglMasuk}T00:00:00`);
  const end = tglPulang ? new Date(`${tglPulang}T00:00:00`) : new Date();
  if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) return 0;
  const diff = Math.floor((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24));
  return diff >= 0 ? diff : 0;
}

export function normalizeKontakKeluargaList(client: Partial<ClientRecord> | null | undefined): FamilyContact[] {
  if (Array.isArray(client?.kontak_keluarga) && client.kontak_keluarga.length > 0) {
    return client.kontak_keluarga
      .map((k) => ({ nama: cleanOutText(k?.nama), telp: cleanOutText(k?.telp) }))
      .filter((k) => k.nama || k.telp);
  }
  const nama = cleanOutText(client?.keluarga_dihubungi);
  const telp = cleanOutText(client?.no_hp);
  if (!nama && !telp) return [];
  const namaParts = nama.split(/\s*;\s*/);
  const telpParts = telp.split(/\s*;\s*/);
  const maxLen = Math.max(namaParts.length, telpParts.length);
  const list: FamilyContact[] = [];
  for (let i = 0; i < maxLen; i++) {
    const n = (namaParts[i] || '').trim();
    const t = (telpParts[i] || '').trim();
    if (n || t) list.push({ nama: n, telp: t });
  }
  return list;
}

export function formatKontakKeluargaDisplay(client: Partial<ClientRecord> | null | undefined): string {
  const list = normalizeKontakKeluargaList(client);
  if (list.length === 0) return '-';
  return list
    .map((k) => {
      if (k.nama && k.telp) return `${k.nama} (${k.telp})`;
      return k.nama || k.telp;
    })
    .join(' | ');
}

export function generateAutoRMNumber(
  clients: ClientRecord[],
  tglMasuk: string,
  gender: string,
  excludeId = '',
): string {
  const dt = tglMasuk ? new Date(`${tglMasuk}T00:00:00`) : new Date();
  const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
  const mm = String(safeDt.getMonth() + 1).padStart(2, '0');
  const yy = String(safeDt.getFullYear()).slice(-2);
  const gCode = gender === 'Perempuan' ? 'P' : 'L';
  const ymPrefix = `${safeDt.getFullYear()}-${mm}`;

  const sameMonthClients = clients.filter((c) => {
    if (excludeId && c.id === excludeId) return false;
    return String(c.tgl_masuk || '').startsWith(ymPrefix);
  });
  const seq = String(sameMonthClients.length + 1).padStart(2, '0');
  return `NAI/${gCode}/${mm}${yy}/${seq}`;
}

function getClientMonthKey(tglMasuk: string | undefined, bulan?: string): string {
  const rawDate = String(tglMasuk || '').trim();
  if (/^\d{4}-\d{2}/.test(rawDate)) {
    return rawDate.slice(0, 7);
  }
  const cleanBulan = String(bulan || '').trim().toLowerCase();
  if (cleanBulan) return `bulan:${cleanBulan}`;
  return new Date().toISOString().slice(0, 7);
}

export function generateAutoNo2(
  clients: ClientRecord[],
  tglMasuk: string,
  excludeId = '',
): string {
  const dt = tglMasuk ? new Date(`${tglMasuk}T00:00:00`) : new Date();
  const safeDt = Number.isNaN(dt.getTime()) ? new Date() : dt;
  const mm = String(safeDt.getMonth() + 1).padStart(2, '0');
  const ymPrefix = `${safeDt.getFullYear()}-${mm}`;

  const sameMonthClients = clients.filter((c) => {
    if (excludeId && c.id === excludeId) return false;
    return String(c.tgl_masuk || '').startsWith(ymPrefix);
  });

  const maxExisting = sameMonthClients.reduce((max, c) => {
    const parsed = parseInt(String(c.no_2 || '').trim(), 10);
    return Number.isFinite(parsed) && parsed > max ? parsed : max;
  }, 0);

  return String(Math.max(sameMonthClients.length, maxExisting) + 1);
}

export function resolveMonthlyNo2List(clients: ClientRecord[]): string[] {
  const monthCounters: Record<string, number> = {};
  return clients.map((c) => {
    const key = getClientMonthKey(c.tgl_masuk, c.bulan);
    const currentCount = (monthCounters[key] || 0) + 1;
    const saved = String(c.no_2 || '').trim();
    if (saved) {
      const parsed = parseInt(saved, 10);
      monthCounters[key] =
        Number.isFinite(parsed) && parsed > currentCount ? parsed : currentCount;
      return saved;
    }
    monthCounters[key] = currentCount;
    return String(currentCount);
  });
}

export function extractGoogleDriveFolderId(raw: string): string {
  if (!raw) return '';
  const matchFolder = raw.match(/\/folders\/([a-zA-Z0-9_-]+)/);
  if (matchFolder) return matchFolder[1];
  const matchIdParam = raw.match(/[?&]id=([a-zA-Z0-9_-]+)/);
  if (matchIdParam) return matchIdParam[1];
  return raw.trim();
}

export function compressImageFile(file: File, maxWidth = 900, quality = 0.72): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          reject(new Error('Canvas context unavailable'));
          return;
        }
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = reject;
      img.src = String(e.target?.result || '');
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function buildSpreadsheetRowsMatrix(list: ClientRecord[]): (string | number)[][] {
  const headers = [
    'NO',
    'NO. 2',
    'NO REKAM MEDIS',
    'TANGGAL KEDATANGAN',
    'BULAN',
    'SUMBER PASIEN',
    'SUMBER BIAYA',
    'TAT / TAT MEDIS',
    'NOMOR REKOM',
    'JENIS PERAWATAN',
    'NAMA LENGKAP',
    'NIK',
    'NAMA IBU',
    'NAMA AYAH',
    'TEMPAT LAHIR',
    'TANGGAL LAHIR',
    'UMUR',
    'PJ PENJEMPUTAN',
    'NAMA KONSELOR',
    'ASST. KONSELOR',
    'KONEKSI DENGAN PJ',
    'TANGGAL KEPULANGAN',
    '23 HARI',
    'GOL. DARAH',
    'JENIS KELAMIN',
    'AGAMA',
    'SUKU',
    'STATUS MENIKAH',
    'PENDIDIKAN TERAKHIR',
    'PEKERJAAN',
    'JL/DESA - RT/RW',
    'DESA/KELURAHAN',
    'KECAMATAN',
    'KABUPATEN',
    'PROVINSI',
    'NO TELEPON/ HP',
    'NAMA KELUARGA (BS DIHUB)',
    'USIA PERTAMA KALI MENGGUNAKAN',
    'RIWAYAT KESEHATAN PENYAKIT',
    'SHABU',
    'EKSTASI',
    'GANJA',
    'HEROIN',
    'KOKAIN',
    'LAIN-LAIN',
    'RAWAT INAP',
    'TEMPAT REHABILITASI (INAP)',
    'RAWAT JALAN',
    'TEMPAT REHABILITASI (JALAN)',
    'LAMA PERAWATAN',
    'JML PULANG',
    'KETERANGAN ZAT LAIN-LAIN',
    'BARU',
    'RAWAT ULANG',
    'KETERANGAN PERAWATAN',
    'FOTO DOKUMENTASI',
    'LAMA PERAWATAN SEBELUMNYA',
    'NAMA TEMPAT PERAWATAN SEBELUMNYA',
  ];

  const monthlyNo2List = resolveMonthlyNo2List(list);

  const rows = list.map((c, idx) => {
    const lamaHari = c.tgl_pulang
      ? c.lama_hari || calculateStayDays(c.tgl_masuk, c.tgl_pulang)
      : calculateStayDays(c.tgl_masuk, '');
    const contacts = normalizeKontakKeluargaList(c);
    const noHpMerged =
      c.no_hp || contacts.map((k) => k.telp).filter(Boolean).join('; ');
    const keluargaMerged =
      c.keluarga_dihubungi || contacts.map((k) => k.nama).filter(Boolean).join('; ');
    const driveLinks = Array.isArray(c.foto_tindakan)
      ? c.foto_tindakan.map((f) => f.driveUrl).filter(Boolean).join(' | ')
      : '';
    return [
      idx + 1,
      monthlyNo2List[idx] || '',
      c.no_rm || '',
      c.tgl_masuk || '',
      c.bulan || '',
      c.asal_kedatangan || '',
      c.sumber_biaya || '',
      c.kategori_tat || 'Non TAT',
      c.nomor_rekom || '',
      c.jenis_perawatan || 'Rawat Inap',
      c.nama_klien || '',
      c.nik || '',
      c.nama_ibu || '',
      c.nama_ayah || '',
      c.tempat_lahir || '',
      c.tgl_lahir || '',
      c.umur || '',
      formatPjDisplay(c) === '-' ? '' : formatPjDisplay(c),
      cleanOutAndNormalizeKonselor(c.nama_konselor) || '',
      cleanOutAndNormalizeKonselor(c.asst_konselor) || '',
      c.koneksi_pj || 'Belum',
      c.tgl_pulang || '',
      get23DaysStatus(lamaHari).text,
      c.gol_darah || '',
      c.jenis_kelamin || '',
      c.agama || '',
      c.suku || '',
      c.status_menikah || '',
      c.pendidikan || '',
      c.pekerjaan || '',
      c.alamat_lengkap || '',
      c.desa_kelurahan || '',
      c.kecamatan || '',
      c.kabupaten_kota || '',
      c.provinsi || '',
      noHpMerged,
      keluargaMerged,
      c.usia_pertama_zat || '',
      c.riwayat_penyakit || '',
      c.zat_shabu ? 'Ya' : '',
      c.zat_ekstasi ? 'Ya' : '',
      c.zat_ganja ? 'Ya' : '',
      c.zat_heroin ? 'Ya' : '',
      c.zat_kokain ? 'Ya' : '',
      c.zat_lain ? 'Ya' : '',
      c.riwayat_rawat_inap || '',
      c.tempat_rehab_inap || '',
      c.riwayat_rawat_jalan || '',
      c.tempat_rehab_jalan || '',
      lamaHari,
      c.tgl_pulang ? 1 : 0,
      c.ket_zat_lain || '',
      c.status_pendaftaran === 'RAWAT ULANG' ? '' : 'Ya',
      c.status_pendaftaran === 'RAWAT ULANG' ? 'Ya' : '',
      cleanOutText(c.keterangan_perawatan) || '',
      driveLinks,
      c.riwayat_lama_perawatan || '',
      c.riwayat_tempat_perawatan || '',
    ];
  });

  return [headers, ...rows];
}

export function downloadMatrixAsCSV(matrix: (string | number)[][], filename: string): void {
  const csvString = matrix
    .map((row) => row.map((cell) => `"${String(cell ?? '').replace(/"/g, '""')}"`).join(','))
    .join('\r\n');
  const blob = new Blob(['\uFEFF' + csvString], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export function parseDelimitedText(text: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let currentRow: string[] = [];
  let currentCell = '';
  let inQuotes = false;

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    const next = text[i + 1];
    if (ch === '"') {
      if (inQuotes && next === '"') {
        currentCell += '"';
        i++;
      } else {
        inQuotes = !inQuotes;
      }
    } else if (ch === delimiter && !inQuotes) {
      currentRow.push(currentCell.trim());
      currentCell = '';
    } else if ((ch === '\n' || ch === '\r') && !inQuotes) {
      if (ch === '\r' && next === '\n') i++;
      currentRow.push(currentCell.trim());
      if (currentRow.some((cell) => cell !== '')) rows.push(currentRow);
      currentRow = [];
      currentCell = '';
    } else {
      currentCell += ch;
    }
  }
  if (currentCell !== '' || currentRow.length > 0) {
    currentRow.push(currentCell.trim());
    if (currentRow.some((cell) => cell !== '')) rows.push(currentRow);
  }
  return rows;
}

export function parseSheetRowsToClients(matrix: string[][]): ClientRecord[] {
  if (!Array.isArray(matrix) || matrix.length < 2) return [];

  // Scan top rows to locate the primary header row (handles leading empty rows/cols & 2-row merged headers)
  let headerRowIdx = 0;
  const maxScan = Math.min(matrix.length, 10);
  for (let r = 0; r < maxScan; r++) {
    const joined = (matrix[r] || []).map((c) => String(c || '').toLowerCase()).join(' | ');
    const markerHits = [
      'no rekam medis',
      'nomor administrasi',
      'nama lengkap',
      'tanggal kedatangan',
      'tanggal masuk',
      'nama konselor',
      'sumber pasien',
    ].filter((m) => joined.includes(m)).length;
    if (markerHits >= 2) {
      headerRowIdx = r;
      break;
    }
  }

  const mainRow = (matrix[headerRowIdx] || []).map((h) => String(h || '').toLowerCase().trim());
  const nextRow = (matrix[headerRowIdx + 1] || []).map((h) => String(h || '').toLowerCase().trim());
  const nextJoined = nextRow.join(' | ');
  const hasSubHeader =
    nextJoined.includes('jl/desa') ||
    nextJoined.includes('desa/kelurahan') ||
    nextJoined.includes('kecamatan') ||
    nextJoined.includes('kabupaten') ||
    nextJoined.includes('provinsi');

  const colCount = Math.max(mainRow.length, hasSubHeader ? nextRow.length : 0);
  const headerRow: string[] = [];
  for (let c = 0; c < colCount; c++) {
    const subVal = hasSubHeader ? nextRow[c] || '' : '';
    const mainVal = mainRow[c] || '';
    headerRow.push(subVal || mainVal);
  }

  const dataRows = matrix.slice(headerRowIdx + (hasSubHeader ? 2 : 1));
  if (dataRows.length === 0) return [];

  const findCol = (...keywords: string[]) =>
    headerRow.findIndex((h) => keywords.some((k) => h.includes(k)));
  const findColExact = (...keywords: string[]) =>
    headerRow.findIndex((h) => keywords.some((k) => h === k));
  const findColAfter = (startAfter: number, ...keywords: string[]) => {
    for (let idx = Math.max(0, startAfter + 1); idx < headerRow.length; idx++) {
      if (keywords.some((k) => headerRow[idx].includes(k))) return idx;
    }
    return -1;
  };

  const idxNo2 = findColExact('no. 2', 'no 2');
  const idxRm = findCol('no rekam medis', 'nomor administrasi', 'rekam medis', 'no. rm', 'no rm');
  const idxTat = findCol('tat / tat medis', 'kategori tat', 'tat');
  const idxNoRekom = findCol('nomor rekom', 'no rekom');
  const idxPerawatan = findCol('jenis perawatan');
  const idxTglMasuk = findCol('tanggal kedatangan', 'tanggal masuk', 'tgl masuk');
  const idxBulan = findColExact('bulan');
  const idxAsal = findCol('sumber pasien', 'asal kedatangan', 'asal');
  const idxSumberBiaya = findCol('sumber biaya');
  const idxNama = headerRow.findIndex(
    (h) =>
      h.includes('nama lengkap') ||
      h.includes('nama klien') ||
      (h === 'nama' && !h.includes('keluarga') && !h.includes('konselor')),
  );
  const idxPj = findCol('pj penjemputan', 'penjemputan');
  const idxKonselor = findCol('nama konselor', 'konselor');
  const idxAsst = findCol('asst. konselor', 'asisten');
  const idxKoneksi = findCol('koneksi dengan pj', 'koneksi');
  const idxTglPulang = findCol('tanggal kepulangan', 'tgl pulang', 'tgl keluar');
  const idxJmlPulang = findCol('jml pulang');
  const idxNik = findColExact('nik') !== -1 ? findColExact('nik') : findCol('nik');
  const idxIbu = findCol('nama ibu');
  const idxAyah = findCol('nama ayah');
  const idxTmpLahir = findCol('tempat lahir');
  const idxTglLahir = findCol('tanggal lahir');
  const idxUmur = findColExact('umur') !== -1 ? findColExact('umur') : findCol('umur');
  const idxGolDarah = findCol('gol. darah', 'golongan darah');
  const idxJk = findCol('jenis kelamin');
  const idxAgama = findCol('agama');
  const idxSuku = findCol('suku');
  const idxNikah = findCol('status menikah');
  const idxPend = findCol('pendidikan terakhir', 'pendidikan');
  const idxKerja = findCol('pekerjaan');
  const idxAlamat = findCol('jl/desa', 'rt/rw', 'alamat lengkap', 'rincian alamat');
  const idxDesa = findCol('desa/kelurahan', 'kelurahan');
  const idxKec = findCol('kecamatan');
  const idxKab = findCol('kabupaten', 'kota');
  const idxProv = findCol('provinsi');
  const idxNoHp = findCol('no telepon', 'no. hp', 'no hp');
  const idxKeluarga = findCol('nama keluarga', 'keluarga dihubungi');
  const idxKontakCombined = findCol('keluarga dihubungi & no. telepon');
  const idxUsiaZat = findCol('usia pertama', 'usia zat');
  const idxPenyakit = findCol('riwayat kesehatan penyakit', 'riwayat penyakit');
  const idxShabu = findCol('shabu');
  const idxEkstasi = findCol('ekstasi');
  const idxGanja = findCol('ganja');
  const idxHeroin = findCol('heroin');
  const idxKokain = findCol('kokain');
  const idxKetZatLain = findCol('keterangan zat lain', 'ket. zat lain');
  const idxZatLain = headerRow.findIndex(
    (h) => h === 'lain-lain' || (h.includes('lain-lain') && !h.includes('keterangan') && !h.includes('ket.')),
  );
  const idxRawatInap = findCol('rawat inap');
  const idxTempatInap =
    findCol('tempat rehabilitasi (inap)', 'tempat rehab (inap)') !== -1
      ? findCol('tempat rehabilitasi (inap)', 'tempat rehab (inap)')
      : findColAfter(idxRawatInap, 'tempat rehabilitasi', 'tempat rehab');
  const idxRawatJalan = findCol('rawat jalan', 'riwayat jalan');
  const idxTempatJalan =
    findCol('tempat rehabilitasi (jalan)', 'tempat rehab (jalan)') !== -1
      ? findCol('tempat rehabilitasi (jalan)', 'tempat rehab (jalan)')
      : findColAfter(idxRawatJalan, 'tempat rehabilitasi', 'tempat rehab');
  const idxLamaPerawatan = findCol('lama perawatan');
  const idxLamaPerawatanSebelumnya = findCol('lama perawatan sebelumnya');
  const idxTempatPerawatanSebelumnya = findCol(
    'nama tempat perawatan sebelumnya',
    'tempat perawatan sebelumnya',
  );
  const idxStatusCombined = findCol('baru / rawat ulang');
  const idxBaru = findColExact('baru');
  const idxRawatUlang = findColExact('rawat ulang');
  const idxKetPerawatan = findCol('keterangan perawatan');
  const idxFoto = findCol('foto dokumentasi', 'link foto');

  const isTruthyCell = (v: unknown) =>
    ['ya', 'yes', 'true', '1', 'v', '✓', '✔', 'x'].includes(String(v || '').toLowerCase().trim());

  const normalizeTat = (val: string): KategoriTAT => {
    const lower = val.toLowerCase();
    if (lower.includes('medis')) return 'TAT Medis';
    if (lower === 'tat' || (lower.includes('tat') && !lower.includes('non'))) return 'TAT';
    return 'Non TAT';
  };
  const normalizePerawatan = (val: string): JenisPerawatan =>
    val.toLowerCase().includes('jalan') ? 'Rawat Jalan' : 'Rawat Inap';
  const normalizeKoneksi = (val: string): KoneksiPJ => {
    if (val === 'Terhubung' || val === 'Terkendala') return val;
    return 'Belum';
  };
  const normalizeStatus = (val: string): StatusPendaftaran =>
    val.toUpperCase().includes('ULANG') ? 'RAWAT ULANG' : 'BARU';

  return dataRows
    .filter((r) => (idxNama !== -1 && r[idxNama]) || (idxRm !== -1 && r[idxRm]))
    .map((r, i) => {
      const pjSplit = splitPjNames(idxPj !== -1 ? r[idxPj] : '');
      const rawKeluarga = cleanOutText(
        idxKeluarga !== -1 ? r[idxKeluarga] : idxKontakCombined !== -1 ? r[idxKontakCombined] : '',
      );
      const rawNoHp = cleanOutText(idxNoHp !== -1 ? r[idxNoHp] : '');
      const normalizedTglMasuk = normalizeDateToISO(
        cleanOutText(idxTglMasuk !== -1 ? r[idxTglMasuk] : ''),
      );
      const rawTglPulang = cleanOutText(idxTglPulang !== -1 ? r[idxTglPulang] : '');
      const rawJmlPulang = cleanOutText(idxJmlPulang !== -1 ? r[idxJmlPulang] : '');
      const normalizedTglPulang = normalizeDateToISO(
        rawTglPulang || (/^\d{1,4}[\/\-]\d{1,2}[\/\-]\d{1,4}$/.test(rawJmlPulang) ? rawJmlPulang : ''),
      );
      const normalizedTglLahir = normalizeDateToISO(
        cleanOutText(idxTglLahir !== -1 ? r[idxTglLahir] : ''),
      );
      const derivedBulan =
        (idxBulan !== -1 ? cleanOutText(r[idxBulan]) : '') ||
        (() => {
          const m = normalizedTglMasuk.match(/^\d{4}-(\d{2})-\d{2}$/);
          if (!m) return '';
          const idxB = parseInt(m[1], 10) - 1;
          return NAMA_BULAN_INDO[idxB] || '';
        })();
      const parsedLamaCell =
        idxLamaPerawatan !== -1 ? parseInt(cleanOutText(r[idxLamaPerawatan]), 10) : NaN;
      const computedLamaHari = normalizedTglPulang
        ? calculateStayDays(normalizedTglMasuk, normalizedTglPulang)
        : Number.isFinite(parsedLamaCell) && parsedLamaCell > 0
          ? parsedLamaCell
          : calculateStayDays(normalizedTglMasuk, '');
      const parsedUmur = idxUmur !== -1 ? parseInt(cleanOutText(r[idxUmur]), 10) : NaN;
      const parsedUsiaZat = idxUsiaZat !== -1 ? parseInt(cleanOutText(r[idxUsiaZat]), 10) : NaN;

      const rawKonselor = idxKonselor !== -1 ? cleanOutAndNormalizeKonselor(r[idxKonselor]) : '';

      let statusDaftar: StatusPendaftaran = 'BARU';
      if (idxRawatUlang !== -1) {
        const valRu = cleanOutText(r[idxRawatUlang]);
        if (isTruthyCell(valRu) || valRu.toLowerCase().includes('ulang')) {
          statusDaftar = 'RAWAT ULANG';
        }
      } else if (idxStatusCombined !== -1) {
        statusDaftar = normalizeStatus(cleanOutText(r[idxStatusCombined]));
      } else if (idxBaru !== -1 && cleanOutText(r[idxBaru]).toLowerCase().includes('ulang')) {
        statusDaftar = 'RAWAT ULANG';
      }

      const rawFotoCell = idxFoto !== -1 ? String(r[idxFoto] || '').trim() : '';
      const fotoUrls = rawFotoCell.match(/https?:\/\/[^\s,|]+/g) || [];
      const fotoList = fotoUrls.map((url, fIdx) => ({
        name: `Foto Drive ${fIdx + 1}`,
        driveUrl: url,
        driveStatus: 'saved' as const,
      }));

      const kontakList = normalizeKontakKeluargaList({
        keluarga_dihubungi: rawKeluarga,
        no_hp: rawNoHp,
      });

      return {
        id: `cl-imp-${Date.now()}-${i}`,
        no_2: idxNo2 !== -1 ? cleanOutText(r[idxNo2]) : '',
        no_rm:
          cleanOutText(idxRm !== -1 ? r[idxRm] : '') ||
          `NAI/L/0126/${String(i + 1).padStart(2, '0')}`,
        kategori_tat: normalizeTat(cleanOutText(idxTat !== -1 ? r[idxTat] : 'Non TAT')),
        nomor_rekom: idxNoRekom !== -1 ? cleanOutText(r[idxNoRekom]) : '',
        jenis_perawatan: normalizePerawatan(
          cleanOutText(idxPerawatan !== -1 ? r[idxPerawatan] : 'Rawat Inap'),
        ),
        tgl_masuk: normalizedTglMasuk,
        bulan: derivedBulan,
        asal_kedatangan: cleanOutText(idxAsal !== -1 ? r[idxAsal] : ''),
        sumber_biaya: idxSumberBiaya !== -1 ? cleanOutText(r[idxSumberBiaya]) : '',
        nama_klien: cleanOutText(idxNama !== -1 ? r[idxNama] : '') || 'Tanpa Nama',
        pj_penjemputan: pjSplit.pj1,
        pj_penjemputan_2: pjSplit.pj2,
        nama_konselor: rawKonselor || getKonselorByIndex(i, ''),
        asst_konselor: cleanOutAndNormalizeKonselor(idxAsst !== -1 ? r[idxAsst] : ''),
        koneksi_pj: normalizeKoneksi(cleanOutText(idxKoneksi !== -1 ? r[idxKoneksi] : 'Belum')),
        tgl_pulang: normalizedTglPulang,
        lama_hari: computedLamaHari,
        foto_tindakan: fotoList,
        nik: cleanOutText(idxNik !== -1 ? r[idxNik] : ''),
        nama_ibu: cleanOutText(idxIbu !== -1 ? r[idxIbu] : ''),
        nama_ayah: cleanOutText(idxAyah !== -1 ? r[idxAyah] : ''),
        tempat_lahir: cleanOutText(idxTmpLahir !== -1 ? r[idxTmpLahir] : ''),
        tgl_lahir: normalizedTglLahir,
        umur: Number.isNaN(parsedUmur) ? '' : parsedUmur,
        gol_darah: cleanOutText(idxGolDarah !== -1 ? r[idxGolDarah] : '-') || '-',
        jenis_kelamin: cleanOutText(idxJk !== -1 ? r[idxJk] : 'Laki-laki') || 'Laki-laki',
        agama: cleanOutText(idxAgama !== -1 ? r[idxAgama] : 'Islam') || 'Islam',
        suku: cleanOutText(idxSuku !== -1 ? r[idxSuku] : ''),
        status_menikah: cleanOutText(idxNikah !== -1 ? r[idxNikah] : 'Belum Menikah') || 'Belum Menikah',
        pendidikan: cleanOutText(idxPend !== -1 ? r[idxPend] : 'SMA/SMK') || 'SMA/SMK',
        pekerjaan: cleanOutText(idxKerja !== -1 ? r[idxKerja] : ''),
        kontak_keluarga: kontakList,
        keluarga_dihubungi: rawKeluarga,
        no_hp: rawNoHp,
        alamat_lengkap: cleanOutText(idxAlamat !== -1 ? r[idxAlamat] : ''),
        desa_kelurahan: cleanOutText(idxDesa !== -1 ? r[idxDesa] : ''),
        kecamatan: cleanOutText(idxKec !== -1 ? r[idxKec] : ''),
        kabupaten_kota: cleanOutText(idxKab !== -1 ? r[idxKab] : ''),
        provinsi: cleanOutText(idxProv !== -1 ? r[idxProv] : ''),
        usia_pertama_zat: Number.isNaN(parsedUsiaZat) ? '' : parsedUsiaZat,
        riwayat_penyakit: cleanOutText(idxPenyakit !== -1 ? r[idxPenyakit] : ''),
        zat_shabu: idxShabu !== -1 ? isTruthyCell(r[idxShabu]) : false,
        zat_ekstasi: idxEkstasi !== -1 ? isTruthyCell(r[idxEkstasi]) : false,
        zat_ganja: idxGanja !== -1 ? isTruthyCell(r[idxGanja]) : false,
        zat_heroin: idxHeroin !== -1 ? isTruthyCell(r[idxHeroin]) : false,
        zat_kokain: idxKokain !== -1 ? isTruthyCell(r[idxKokain]) : false,
        zat_lain: idxZatLain !== -1 ? isTruthyCell(r[idxZatLain]) : false,
        ket_zat_lain: cleanOutText(idxKetZatLain !== -1 ? r[idxKetZatLain] : ''),
        riwayat_rawat_inap: cleanOutText(idxRawatInap !== -1 ? r[idxRawatInap] : 'Tidak Pernah') || 'Tidak Pernah',
        tempat_rehab_inap: cleanOutText(idxTempatInap !== -1 ? r[idxTempatInap] : '') || '-',
        riwayat_rawat_jalan: cleanOutText(idxRawatJalan !== -1 ? r[idxRawatJalan] : 'Tidak Pernah') || 'Tidak Pernah',
        tempat_rehab_jalan: cleanOutText(idxTempatJalan !== -1 ? r[idxTempatJalan] : '') || '-',
        riwayat_lama_perawatan: cleanOutText(
          idxLamaPerawatanSebelumnya !== -1
            ? r[idxLamaPerawatanSebelumnya]
            : idxLamaPerawatan !== -1 && Number.isNaN(parsedLamaCell)
              ? r[idxLamaPerawatan]
              : '',
        ),
        riwayat_tempat_perawatan: cleanOutText(
          idxTempatPerawatanSebelumnya !== -1 ? r[idxTempatPerawatanSebelumnya] : '',
        ),
        status_pendaftaran: statusDaftar,
        keterangan_perawatan: cleanOutText(idxKetPerawatan !== -1 ? r[idxKetPerawatan] : ''),
      };
    });
}

function truncateStr(val: unknown, maxLen: number): string {
  return String(val ?? '').slice(0, maxLen);
}

/**
 * Sanitizes a ClientRecord to match firebase-blueprint.json & firestore.rules bounds.
 * Strips base64 dataUrl blobs from foto_tindakan so documents remain compact (<1MB).
 */
export function sanitizeClientForFirestore(
  client: ClientRecord,
  ownerId: string,
): Record<string, unknown> {
  const payload: Record<string, unknown> = {
    ownerId: truncateStr(ownerId, 128),
    no_2: truncateStr(client.no_2 || '', 64),
    no_rm: truncateStr(client.no_rm.trim() || 'NAI/RM/01', 64),
    kategori_tat: ['Non TAT', 'TAT', 'TAT Medis'].includes(client.kategori_tat)
      ? client.kategori_tat
      : 'Non TAT',
    nomor_rekom: truncateStr(client.nomor_rekom || '', 120),
    jenis_perawatan: ['Rawat Inap', 'Rawat Jalan'].includes(client.jenis_perawatan)
      ? client.jenis_perawatan
      : 'Rawat Inap',
    tgl_masuk: truncateStr(client.tgl_masuk, 32),
    bulan: truncateStr(client.bulan, 32),
    asal_kedatangan: truncateStr(client.asal_kedatangan, 120),
    sumber_biaya: truncateStr(client.sumber_biaya || '', 120),
    nama_klien: truncateStr(client.nama_klien.trim() || 'Klien', 200),
    pj_penjemputan: truncateStr(client.pj_penjemputan, 120),
    pj_penjemputan_2: truncateStr(client.pj_penjemputan_2 || '', 120),
    nama_konselor: truncateStr(client.nama_konselor, 120),
    asst_konselor: truncateStr(client.asst_konselor, 120),
    koneksi_pj: ['Belum', 'Terhubung', 'Terkendala'].includes(client.koneksi_pj)
      ? client.koneksi_pj
      : 'Belum',
    tgl_pulang: truncateStr(client.tgl_pulang, 32),
    lama_hari: Number.isFinite(Number(client.lama_hari)) ? Number(client.lama_hari) : 0,
    ket_foto_tindakan: truncateStr(client.ket_foto_tindakan || '', 500),
    foto_tindakan: Array.isArray(client.foto_tindakan)
      ? client.foto_tindakan.slice(0, 20).map((f) => ({
          name: truncateStr(f.name || 'Foto', 160),
          driveUrl: truncateStr(f.driveUrl || '', 500),
          driveStatus: f.driveStatus || 'local',
        }))
      : [],
    nik: truncateStr(client.nik, 32),
    nama_ibu: truncateStr(client.nama_ibu, 200),
    nama_ayah: truncateStr(client.nama_ayah, 200),
    tempat_lahir: truncateStr(client.tempat_lahir, 120),
    tgl_lahir: truncateStr(client.tgl_lahir, 32),
    gol_darah: truncateStr(client.gol_darah, 16),
    jenis_kelamin: truncateStr(client.jenis_kelamin, 32),
    agama: truncateStr(client.agama, 40),
    suku: truncateStr(client.suku, 64),
    status_menikah: truncateStr(client.status_menikah, 40),
    pendidikan: truncateStr(client.pendidikan, 64),
    pekerjaan: truncateStr(client.pekerjaan, 120),
    kontak_keluarga: Array.isArray(client.kontak_keluarga)
      ? client.kontak_keluarga.slice(0, 10).map((k) => ({
          nama: truncateStr(k.nama, 150),
          telp: truncateStr(k.telp, 60),
        }))
      : [],
    keluarga_dihubungi: truncateStr(client.keluarga_dihubungi, 400),
    no_hp: truncateStr(client.no_hp, 200),
    alamat_lengkap: truncateStr(client.alamat_lengkap, 500),
    desa_kelurahan: truncateStr(client.desa_kelurahan, 120),
    kecamatan: truncateStr(client.kecamatan, 120),
    kabupaten_kota: truncateStr(client.kabupaten_kota, 120),
    provinsi: truncateStr(client.provinsi, 120),
    riwayat_penyakit: truncateStr(client.riwayat_penyakit, 500),
    zat_shabu: Boolean(client.zat_shabu),
    zat_ekstasi: Boolean(client.zat_ekstasi),
    zat_ganja: Boolean(client.zat_ganja),
    zat_heroin: Boolean(client.zat_heroin),
    zat_kokain: Boolean(client.zat_kokain),
    zat_lain: Boolean(client.zat_lain),
    ket_zat_lain: truncateStr(client.ket_zat_lain, 300),
    riwayat_rawat_inap: truncateStr(client.riwayat_rawat_inap, 64),
    tempat_rehab_inap: truncateStr(client.tempat_rehab_inap, 200),
    riwayat_rawat_jalan: truncateStr(client.riwayat_rawat_jalan, 64),
    tempat_rehab_jalan: truncateStr(client.tempat_rehab_jalan, 200),
    status_pendaftaran: client.status_pendaftaran === 'RAWAT ULANG' ? 'RAWAT ULANG' : 'BARU',
    riwayat_lama_perawatan: truncateStr(client.riwayat_lama_perawatan, 120),
    riwayat_tempat_perawatan: truncateStr(client.riwayat_tempat_perawatan, 200),
    keterangan_perawatan: truncateStr(client.keterangan_perawatan, 2000),
  };

  if (typeof client.umur === 'number' && Number.isFinite(client.umur)) {
    payload.umur = client.umur;
  }
  if (typeof client.usia_pertama_zat === 'number' && Number.isFinite(client.usia_pertama_zat)) {
    payload.usia_pertama_zat = client.usia_pertama_zat;
  }

  return payload;
}

export function sanitizeStaffForFirestore(
  staff: StaffMember,
  ownerId: string,
): Record<string, unknown> {
  return {
    ownerId: truncateStr(ownerId, 128),
    name: truncateStr(staff.name.trim() || 'Karyawan', 120),
    roles: {
      konselor: Boolean(staff.roles?.konselor),
      pj: Boolean(staff.roles?.pj),
      asst: Boolean(staff.roles?.asst),
    },
  };
}
