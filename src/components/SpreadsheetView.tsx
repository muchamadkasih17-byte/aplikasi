import { ClientRecord } from '../types';
import {
  calculateStayDays,
  cleanOutAndNormalizeKonselor,
  cleanOutText,
  formatDateIndo,
  formatKontakKeluargaDisplay,
  formatPjDisplay,
  get23DaysStatus,
  normalizeKontakKeluargaList,
  resolveMonthlyNo2List,
} from '../utils/clientHelpers';

interface SpreadsheetViewProps {
  clients: ClientRecord[];
  onOpenSheetSync: () => void;
}

const LEFT_HEADERS = [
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
];

const ADDRESS_SUBHEADERS = [
  'JL/DESA - RT/RW',
  'DESA/KELURAHAN',
  'KECAMATAN',
  'KABUPATEN',
  'PROVINSI',
];

const RIGHT_HEADERS = [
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

const TOTAL_COLUMNS = LEFT_HEADERS.length + ADDRESS_SUBHEADERS.length + RIGHT_HEADERS.length;

export function SpreadsheetView({ clients, onOpenSheetSync }: SpreadsheetViewProps) {
  return (
    <div className="space-y-4">
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Tampilan Lengkap Sesuai Kolom Google Spreadsheet
          </h2>
          <p className="text-xs text-slate-500">
            Menampilkan seluruh kolom template Data Klien (Sumber Pasien, Sumber Biaya, Nomor
            Rekom, Rincian Alamat, Riwayat Zat, Perawatan, hingga Foto Dokumentasi) dalam satu tabel
            horizontal.
          </p>
        </div>
        <button
          type="button"
          onClick={onOpenSheetSync}
          className="px-3.5 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          Sinkronisasi Ulang Sheet
        </button>
      </div>

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto max-h-[70vh]">
          <table className="w-full text-left border-collapse whitespace-nowrap text-xs">
            <thead className="sticky top-0 z-10 bg-slate-100 border-b border-slate-300 text-[11px] font-bold text-slate-700">
              <tr>
                {LEFT_HEADERS.map((col) => (
                  <th
                    key={col}
                    rowSpan={2}
                    className="py-2.5 px-3 border-r border-slate-200 align-middle bg-slate-100"
                  >
                    {col}
                  </th>
                ))}
                <th
                  colSpan={ADDRESS_SUBHEADERS.length}
                  className="py-2 px-3 border-r border-b border-slate-200 text-center bg-slate-200/70"
                >
                  RINCIAN ALAMAT
                </th>
                {RIGHT_HEADERS.map((col, idx) => (
                  <th
                    key={col}
                    rowSpan={2}
                    className={`py-2.5 px-3 align-middle bg-slate-100 ${
                      idx < RIGHT_HEADERS.length - 1 ? 'border-r border-slate-200' : ''
                    }`}
                  >
                    {col}
                  </th>
                ))}
              </tr>
              <tr>
                {ADDRESS_SUBHEADERS.map((sub) => (
                  <th
                    key={sub}
                    className="py-2 px-3 border-r border-slate-200 bg-slate-100 text-[10px] font-semibold"
                  >
                    {sub}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200">
              {clients.length === 0 ? (
                <tr>
                  <td colSpan={TOTAL_COLUMNS} className="py-8 px-4 text-center text-slate-500">
                    Belum ada data klien untuk ditampilkan.
                  </td>
                </tr>
              ) : (
                (() => {
                  const monthlyNo2List = resolveMonthlyNo2List(clients);
                  return clients.map((c, idx) => {
                    const lamaHari = c.tgl_pulang
                      ? c.lama_hari || calculateStayDays(c.tgl_masuk, c.tgl_pulang)
                      : calculateStayDays(c.tgl_masuk, '');
                    const status23 = get23DaysStatus(lamaHari);
                    const hasLainZat = Boolean(
                      c.zat_lain || (c.ket_zat_lain && String(c.ket_zat_lain).trim()),
                    );
                    const contacts = normalizeKontakKeluargaList(c);
                    const noHpDisplay =
                      c.no_hp || contacts.map((k) => k.telp).filter(Boolean).join('; ') || '-';
                    const keluargaDisplay =
                      c.keluarga_dihubungi ||
                      contacts.map((k) => k.nama).filter(Boolean).join('; ') ||
                      formatKontakKeluargaDisplay(c);
                    const driveLinks = Array.isArray(c.foto_tindakan)
                      ? c.foto_tindakan.map((f) => f.driveUrl).filter((u): u is string => Boolean(u))
                      : [];
                    const isRawatUlang = c.status_pendaftaran === 'RAWAT ULANG';

                    return (
                      <tr key={c.id} className="hover:bg-slate-50">
                        <td className="py-2 px-3 border-r border-slate-200 text-center tabular-nums">
                          {idx + 1}
                        </td>
                        <td className="py-2 px-3 border-r border-slate-200 text-center font-mono tabular-nums">
                          {monthlyNo2List[idx] || '-'}
                        </td>
                      <td className="py-2 px-3 border-r border-slate-200 font-mono font-semibold tabular-nums">
                        {c.no_rm || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 tabular-nums">
                        {formatDateIndo(c.tgl_masuk)}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.bulan || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.asal_kedatangan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.sumber_biaya || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.kategori_tat || 'Non TAT'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 font-mono">
                        {c.nomor_rekom || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.jenis_perawatan || 'Rawat Inap'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 font-semibold text-slate-900">
                        {c.nama_klien || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 font-mono tabular-nums">
                        {c.nik || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.nama_ibu || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.nama_ayah || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.tempat_lahir || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 tabular-nums">
                        {formatDateIndo(c.tgl_lahir)}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center tabular-nums">
                        {c.umur || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {formatPjDisplay(c)}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {cleanOutAndNormalizeKonselor(c.nama_konselor) || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {cleanOutAndNormalizeKonselor(c.asst_konselor) || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.koneksi_pj || 'Belum'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 tabular-nums">
                        {c.tgl_pulang ? formatDateIndo(c.tgl_pulang) : '-'}
                      </td>
                      <td
                        className={`py-2 px-3 border-r border-slate-200 text-center font-semibold tabular-nums ${
                          status23.isMet ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {status23.text}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.gol_darah || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.jenis_kelamin || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.agama || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.suku || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.status_menikah || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.pendidikan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.pekerjaan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.alamat_lengkap || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.desa_kelurahan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.kecamatan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.kabupaten_kota || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">{c.provinsi || '-'}</td>
                      <td className="py-2 px-3 border-r border-slate-200 font-mono tabular-nums">
                        {noHpDisplay}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">{keluargaDisplay}</td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center tabular-nums">
                        {c.usia_pertama_zat || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.riwayat_penyakit || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.zat_shabu ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.zat_ekstasi ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.zat_ganja ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.zat_heroin ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {c.zat_kokain ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center">
                        {hasLainZat ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.riwayat_rawat_inap || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.tempat_rehab_inap || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.riwayat_rawat_jalan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.tempat_rehab_jalan || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center font-mono tabular-nums">
                        {lamaHari}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center font-mono tabular-nums">
                        {c.tgl_pulang ? 1 : 0}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.ket_zat_lain || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center font-semibold">
                        {!isRawatUlang ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200 text-center font-semibold">
                        {isRawatUlang ? 'Ya' : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {cleanOutText(c.keterangan_perawatan) || '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {driveLinks.length > 0
                          ? driveLinks.map((url, i) => (
                              <span key={i}>
                                {i > 0 && ', '}
                                <a
                                  href={url}
                                  target="_blank"
                                  rel="noreferrer"
                                  className="text-emerald-700 font-semibold hover:underline"
                                >
                                  Foto {i + 1} &nearr;
                                </a>
                              </span>
                            ))
                          : '-'}
                      </td>
                      <td className="py-2 px-3 border-r border-slate-200">
                        {c.riwayat_lama_perawatan || '-'}
                      </td>
                      <td className="py-2 px-3">{c.riwayat_tempat_perawatan || '-'}</td>
                    </tr>
                  );
                });
                })()
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
