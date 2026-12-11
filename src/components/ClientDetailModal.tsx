import { Edit3, FileText, X } from 'lucide-react';
import { ClientRecord } from '../types';
import {
  cleanOutAndNormalizeKonselor,
  cleanOutText,
  formatDateIndo,
  formatPjDisplay,
  normalizeKontakKeluargaList,
} from '../utils/clientHelpers';

interface ClientDetailModalProps {
  client: ClientRecord | null;
  onClose: () => void;
  onEdit: (id: string) => void;
}

export function ClientDetailModal({ client, onClose, onEdit }: ClientDetailModalProps) {
  if (!client) return null;

  const zats: string[] = [];
  if (client.zat_shabu) zats.push('Shabu');
  if (client.zat_ekstasi) zats.push('Ekstasi');
  if (client.zat_ganja) zats.push('Ganja');
  if (client.zat_heroin) zats.push('Heroin');
  if (client.zat_kokain) zats.push('Kokain');
  if (client.ket_zat_lain && client.ket_zat_lain.trim()) {
    zats.push(`Lain-lain (${client.ket_zat_lain.trim()})`);
  } else if (client.zat_lain) {
    zats.push('Lain-lain');
  }
  const zatList = zats.length > 0 ? zats.join(', ') : '-';

  const kontakList = normalizeKontakKeluargaList(client);
  const fotoList = Array.isArray(client.foto_tindakan) ? client.foto_tindakan : [];

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="min-h-screen px-4 py-6 flex items-center justify-center">
        <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-auto">
          <div className="px-6 py-4 bg-nawasena-800 text-white flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate">{client.nama_klien || '-'}</h3>
                <p className="text-xs text-teal-100 truncate font-mono tabular-nums">
                  No. RM: {client.no_rm || '-'} · {client.kategori_tat || 'Non TAT'} ·{' '}
                  {client.jenis_perawatan || 'Rawat Inap'}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onEdit(client.id);
                }}
                className="px-3 py-1.5 text-xs font-semibold bg-white/15 hover:bg-white/25 text-white rounded-lg transition-colors flex items-center gap-1.5 whitespace-nowrap"
              >
                <Edit3 className="w-3.5 h-3.5" />
                <span>Edit Data</span>
              </button>
              <button
                type="button"
                onClick={onClose}
                className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="p-6 max-h-[75vh] overflow-y-auto space-y-5 text-sm">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-nawasena-700">
                  Informasi Kedatangan &amp; Layanan
                </h4>
                <p>
                  <span className="text-slate-500">No. RM / No. 2:</span>{' '}
                  <b className="font-mono tabular-nums">{client.no_rm || '-'}</b>
                  {client.no_2 ? <span className="text-slate-500"> · No. 2: <b>{client.no_2}</b></span> : null}
                </p>
                <p>
                  <span className="text-slate-500">TAT / Nomor Rekom:</span>{' '}
                  <b>{client.kategori_tat || 'Non TAT'}</b>
                  {client.nomor_rekom ? (
                    <span className="font-mono text-xs text-slate-700"> ({client.nomor_rekom})</span>
                  ) : null}
                </p>
                <p>
                  <span className="text-slate-500">Jenis Perawatan:</span>{' '}
                  <b>{client.jenis_perawatan || 'Rawat Inap'}</b>
                </p>
                <p>
                  <span className="text-slate-500">Tanggal Kedatangan:</span>{' '}
                  <b className="tabular-nums">
                    {formatDateIndo(client.tgl_masuk)} ({client.bulan || '-'})
                  </b>
                </p>
                <p>
                  <span className="text-slate-500">Sumber Pasien / Asal:</span>{' '}
                  <b>{client.asal_kedatangan || '-'}</b>
                </p>
                <p>
                  <span className="text-slate-500">Sumber Biaya:</span>{' '}
                  <b>{client.sumber_biaya || '-'}</b>
                </p>
                <p>
                  <span className="text-slate-500">Konselor / Asst:</span>{' '}
                  <b>{cleanOutAndNormalizeKonselor(client.nama_konselor) || '-'}</b> /{' '}
                  <b>{cleanOutAndNormalizeKonselor(client.asst_konselor) || '-'}</b>
                </p>
                <p>
                  <span className="text-slate-500">PJ Penjemputan:</span>{' '}
                  <b>{formatPjDisplay(client)}</b> (Koneksi:{' '}
                  <b>{client.koneksi_pj || 'Belum'}</b>)
                </p>
                <p>
                  <span className="text-slate-500">Tanggal Kepulangan:</span>{' '}
                  <b className="tabular-nums">
                    {client.tgl_pulang ? formatDateIndo(client.tgl_pulang) : 'Masih Dirawat'}
                  </b>
                </p>
              </div>

              <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
                <h4 className="text-xs font-bold text-nawasena-700">
                  Biodata &amp; Kontak Keluarga
                </h4>
                <p>
                  <span className="text-slate-500">NIK:</span>{' '}
                  <b className="font-mono tabular-nums">{client.nik || '-'}</b>
                </p>
                <p>
                  <span className="text-slate-500">TTL / Umur:</span>{' '}
                  <b className="tabular-nums">
                    {client.tempat_lahir || '-'}, {formatDateIndo(client.tgl_lahir)} (
                    {client.umur || '-'} thn)
                  </b>
                </p>
                <p>
                  <span className="text-slate-500">Jenis Kelamin / Gol. Darah:</span>{' '}
                  <b>
                    {client.jenis_kelamin || '-'} / {client.gol_darah || '-'}
                  </b>
                </p>
                <p>
                  <span className="text-slate-500">Agama / Suku / Status:</span>{' '}
                  <b>
                    {client.agama || '-'} / {client.suku || '-'} /{' '}
                    {client.status_menikah || '-'}
                  </b>
                </p>
                <p>
                  <span className="text-slate-500">Pendidikan / Pekerjaan:</span>{' '}
                  <b>
                    {client.pendidikan || '-'} / {client.pekerjaan || '-'}
                  </b>
                </p>
                <p>
                  <span className="text-slate-500">Orang Tua:</span> Ibu:{' '}
                  <b>{client.nama_ibu || '-'}</b> · Ayah: <b>{client.nama_ayah || '-'}</b>
                </p>
                <div>
                  <span className="text-slate-500">Kontak Keluarga:</span>
                  {kontakList.length > 0 ? (
                    <ul className="list-disc list-inside space-y-0.5 mt-1">
                      {kontakList.map((k, idx) => (
                        <li key={idx}>
                          <b>{k.nama || 'Keluarga'}</b> —{' '}
                          <span className="font-mono tabular-nums">{k.telp || '-'}</span>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <b className="ml-1">-</b>
                  )}
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-1.5">
              <h4 className="text-xs font-bold text-nawasena-700">Alamat Domisili</h4>
              <p>
                <b>{client.alamat_lengkap || '-'}</b>, Desa/Kel.{' '}
                <b>{client.desa_kelurahan || '-'}</b>, Kec. <b>{client.kecamatan || '-'}</b>,{' '}
                <b>{client.kabupaten_kota || '-'}</b>, Prov. <b>{client.provinsi || '-'}</b>
              </p>
            </div>

            <div className="p-4 bg-slate-50 rounded-lg border border-slate-200 space-y-2">
              <h4 className="text-xs font-bold text-nawasena-700">Riwayat Zat &amp; Medis</h4>
              <p>
                <span className="text-slate-500">Jenis Zat:</span> <b>{zatList}</b> (Usia
                pertama: {client.usia_pertama_zat || '-'} thn)
              </p>
              <p>
                <span className="text-slate-500">Riwayat Penyakit:</span>{' '}
                <b>{client.riwayat_penyakit || '-'}</b>
              </p>
              <p>
                <span className="text-slate-500">Riwayat Rawat Inap:</span>{' '}
                <b>{client.riwayat_rawat_inap || 'Tidak Pernah'}</b>
                {client.tempat_rehab_inap && client.tempat_rehab_inap !== '-'
                  ? ` (${client.tempat_rehab_inap})`
                  : ''}
                {' · '}
                <span className="text-slate-500">Rawat Jalan:</span>{' '}
                <b>{client.riwayat_rawat_jalan || 'Tidak Pernah'}</b>
                {client.tempat_rehab_jalan && client.tempat_rehab_jalan !== '-'
                  ? ` (${client.tempat_rehab_jalan})`
                  : ''}
              </p>
              <p>
                <span className="text-slate-500">Status Pendaftaran:</span>{' '}
                <b>{client.status_pendaftaran || 'BARU'}</b>
              </p>
              {client.status_pendaftaran === 'RAWAT ULANG' && (
                <div className="p-3 rounded-lg bg-amber-50 border border-amber-200 grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <p>
                    <span className="text-amber-800">Lama Perawatan Sebelumnya:</span>{' '}
                    <b>{client.riwayat_lama_perawatan || '-'}</b>
                  </p>
                  <p>
                    <span className="text-amber-800">Tempat Perawatan Sebelumnya:</span>{' '}
                    <b>{client.riwayat_tempat_perawatan || '-'}</b>
                  </p>
                </div>
              )}
              <p>
                <span className="text-slate-500">Keterangan Perawatan:</span>{' '}
                <b>{cleanOutText(client.keterangan_perawatan) || '-'}</b>
              </p>
            </div>

            {fotoList.length > 0 && (
              <div className="p-4 bg-sky-50/70 rounded-lg border border-sky-200 space-y-2.5">
                <h4 className="text-xs font-bold text-sky-900">
                  Dokumentasi Foto Tindakan ({fotoList.length} Foto)
                </h4>
                {client.ket_foto_tindakan && (
                  <p className="text-xs text-slate-700">
                    <span className="text-slate-500">Keterangan Tindakan:</span>{' '}
                    <b>{client.ket_foto_tindakan}</b>
                  </p>
                )}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {fotoList.map((f, idx) => {
                    const targetHref = f.driveUrl || f.dataUrl || '#';
                    return (
                      <div
                        key={idx}
                        className="rounded-lg overflow-hidden border border-sky-200 bg-white flex flex-col"
                      >
                        {f.dataUrl ? (
                          <a
                            href={targetHref}
                            target="_blank"
                            rel="noreferrer"
                            className="block aspect-square overflow-hidden hover:opacity-90 transition-opacity"
                          >
                            <img
                              src={f.dataUrl}
                              alt={f.name || 'Foto Tindakan'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          </a>
                        ) : (
                          <div className="aspect-square bg-slate-100 flex flex-col items-center justify-center p-2 text-center text-[11px] text-slate-600">
                            <span className="font-semibold truncate w-full">
                              {f.name || `Foto ${idx + 1}`}
                            </span>
                          </div>
                        )}
                        {f.driveUrl ? (
                          <a
                            href={f.driveUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="px-2 py-1.5 text-[11px] font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 text-center border-t border-sky-100"
                          >
                            Buka di Google Drive &nearr;
                          </a>
                        ) : (
                          <span className="px-2 py-1 text-[10px] text-slate-500 bg-slate-50 text-center border-t border-sky-100">
                            Tersimpan Lokal
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <span className="text-xs text-slate-500">
              Yayasan Rehabilitasi Nawasena Arsa Indonesia
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
