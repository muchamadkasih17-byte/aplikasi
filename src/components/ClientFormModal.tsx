import React, { useEffect, useRef, useState } from 'react';
import { Plus, Save, Trash2, UserPlus, X } from 'lucide-react';
import {
  ASAL_KEDATANGAN_PRESET,
  ClientRecord,
  FamilyContact,
  JenisPerawatan,
  KategoriTAT,
  KoneksiPJ,
  NAMA_BULAN_INDO,
  StatusPendaftaran,
  SUMBER_BIAYA_PRESET,
  TreatmentPhoto,
} from '../types';
import {
  calculateStayDays,
  cleanOutAndNormalizeKonselor,
  cleanOutText,
  compressImageFile,
  extractGoogleDriveFolderId,
  generateAutoNo2,
  generateAutoRMNumber,
  normalizeKontakKeluargaList,
} from '../utils/clientHelpers';

interface ClientFormModalProps {
  open: boolean;
  editingClient: ClientRecord | null;
  clients: ClientRecord[];
  konselorOptions: string[];
  asstOptions: string[];
  pjOptions: string[];
  webhookUrl: string;
  driveFolderUrl: string;
  onClose: () => void;
  onSave: (client: ClientRecord, isEdit: boolean) => void;
  onNotify: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function ClientFormModal({
  open,
  editingClient,
  clients,
  konselorOptions,
  asstOptions,
  pjOptions,
  webhookUrl,
  driveFolderUrl,
  onClose,
  onSave,
  onNotify,
}: ClientFormModalProps) {
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [autoRmEnabled, setAutoRmEnabled] = useState(true);
  const [autoNo2Enabled, setAutoNo2Enabled] = useState(true);

  const [no2, setNo2] = useState('');
  const [noRm, setNoRm] = useState('');
  const [kategoriTat, setKategoriTat] = useState<KategoriTAT>('Non TAT');
  const [nomorRekom, setNomorRekom] = useState('');
  const [jenisPerawatan, setJenisPerawatan] = useState<JenisPerawatan>('Rawat Inap');
  const [statusPendaftaran, setStatusPendaftaran] = useState<StatusPendaftaran>('BARU');
  const [riwayatLamaPerawatan, setRiwayatLamaPerawatan] = useState('');
  const [riwayatTempatPerawatan, setRiwayatTempatPerawatan] = useState('');
  const [jenisKelamin, setJenisKelamin] = useState('Laki-laki');
  const [tglMasuk, setTglMasuk] = useState('');
  const [bulan, setBulan] = useState('');
  const [asalSelect, setAsalSelect] = useState('');
  const [asalCustom, setAsalCustom] = useState('');
  const [sumberBiaya, setSumberBiaya] = useState('');
  const [namaKlien, setNamaKlien] = useState('');
  const [namaKonselor, setNamaKonselor] = useState('');
  const [asstKonselor, setAsstKonselor] = useState('');
  const [koneksiPj, setKoneksiPj] = useState<KoneksiPJ>('Belum');
  const [tglPulang, setTglPulang] = useState('');
  const [lamaHari, setLamaHari] = useState<number>(0);
  const [pj1, setPj1] = useState('');
  const [pj2, setPj2] = useState('');
  const [ketFotoTindakan, setKetFotoTindakan] = useState('');
  const [fotoList, setFotoList] = useState<TreatmentPhoto[]>([]);

  // Step 2
  const [nik, setNik] = useState('');
  const [namaIbu, setNamaIbu] = useState('');
  const [namaAyah, setNamaAyah] = useState('');
  const [tempatLahir, setTempatLahir] = useState('');
  const [tglLahir, setTglLahir] = useState('');
  const [umur, setUmur] = useState<string>('');
  const [golDarah, setGolDarah] = useState('-');
  const [agama, setAgama] = useState('Islam');
  const [suku, setSuku] = useState('');
  const [statusMenikah, setStatusMenikah] = useState('Belum Menikah');
  const [pendidikan, setPendidikan] = useState('SMA/SMK');
  const [pekerjaan, setPekerjaan] = useState('');
  const [kontakKeluarga, setKontakKeluarga] = useState<FamilyContact[]>([{ nama: '', telp: '' }]);
  const [alamatLengkap, setAlamatLengkap] = useState('');
  const [desaKelurahan, setDesaKelurahan] = useState('');
  const [kecamatan, setKecamatan] = useState('');
  const [kabupatenKota, setKabupatenKota] = useState('');
  const [provinsi, setProvinsi] = useState('');

  // Step 3
  const [usiaPertamaZat, setUsiaPertamaZat] = useState<string>('');
  const [riwayatPenyakit, setRiwayatPenyakit] = useState('');
  const [zatShabu, setZatShabu] = useState(false);
  const [zatEkstasi, setZatEkstasi] = useState(false);
  const [zatGanja, setZatGanja] = useState(false);
  const [zatHeroin, setZatHeroin] = useState(false);
  const [zatKokain, setZatKokain] = useState(false);
  const [ketZatLain, setKetZatLain] = useState('');
  const [riwayatRawatInap, setRiwayatRawatInap] = useState('Tidak Pernah');
  const [tempatRehabInap, setTempatRehabInap] = useState('-');
  const [riwayatRawatJalan, setRiwayatRawatJalan] = useState('Tidak Pernah');
  const [tempatRehabJalan, setTempatRehabJalan] = useState('-');
  const [keteranganPerawatan, setKeteranganPerawatan] = useState('');

  const clientsRef = useRef(clients);
  clientsRef.current = clients;

  useEffect(() => {
    if (!open) return;
    setStep(1);

    if (editingClient) {
      setAutoRmEnabled(false);
      setAutoNo2Enabled(false);
      setNo2(editingClient.no_2 || '');
      setNoRm(editingClient.no_rm || '');
      setKategoriTat(editingClient.kategori_tat || 'Non TAT');
      setNomorRekom(editingClient.nomor_rekom || '');
      setJenisPerawatan(editingClient.jenis_perawatan || 'Rawat Inap');
      setStatusPendaftaran(editingClient.status_pendaftaran || 'BARU');
      setRiwayatLamaPerawatan(
        editingClient.status_pendaftaran === 'RAWAT ULANG' &&
          editingClient.riwayat_lama_perawatan !== '-'
          ? editingClient.riwayat_lama_perawatan
          : '',
      );
      setRiwayatTempatPerawatan(
        editingClient.status_pendaftaran === 'RAWAT ULANG' &&
          editingClient.riwayat_tempat_perawatan !== '-'
          ? editingClient.riwayat_tempat_perawatan
          : '',
      );
      setJenisKelamin(editingClient.jenis_kelamin || 'Laki-laki');
      setTglMasuk(editingClient.tgl_masuk || '');
      setBulan(editingClient.bulan || '');

      const cleanAsal = cleanOutText(editingClient.asal_kedatangan);
      const presetMatch = ASAL_KEDATANGAN_PRESET.find(
        (p) => p.toLowerCase() === cleanAsal.toLowerCase(),
      );
      if (!cleanAsal) {
        setAsalSelect('');
        setAsalCustom('');
      } else if (presetMatch) {
        setAsalSelect(presetMatch);
        setAsalCustom(presetMatch);
      } else {
        setAsalSelect('LAINNYA');
        setAsalCustom(cleanAsal);
      }
      setSumberBiaya(editingClient.sumber_biaya || '');

      setNamaKlien(editingClient.nama_klien || '');
      setNamaKonselor(cleanOutAndNormalizeKonselor(editingClient.nama_konselor));
      setAsstKonselor(cleanOutAndNormalizeKonselor(editingClient.asst_konselor));
      setKoneksiPj(editingClient.koneksi_pj || 'Belum');
      setTglPulang(editingClient.tgl_pulang || '');
      setLamaHari(editingClient.lama_hari || 0);
      setPj1(cleanOutAndNormalizeKonselor(editingClient.pj_penjemputan));
      setPj2(cleanOutAndNormalizeKonselor(editingClient.pj_penjemputan_2));
      setKetFotoTindakan(editingClient.ket_foto_tindakan || '');
      setFotoList(
        Array.isArray(editingClient.foto_tindakan)
          ? editingClient.foto_tindakan.map((f) => ({ ...f }))
          : [],
      );

      setNik(editingClient.nik || '');
      setNamaIbu(editingClient.nama_ibu || '');
      setNamaAyah(editingClient.nama_ayah || '');
      setTempatLahir(editingClient.tempat_lahir || '');
      setTglLahir(editingClient.tgl_lahir || '');
      setUmur(editingClient.umur !== '' && editingClient.umur !== undefined ? String(editingClient.umur) : '');
      setGolDarah(editingClient.gol_darah || '-');
      setAgama(editingClient.agama || 'Islam');
      setSuku(editingClient.suku || '');
      setStatusMenikah(editingClient.status_menikah || 'Belum Menikah');
      setPendidikan(editingClient.pendidikan || 'SMA/SMK');
      setPekerjaan(editingClient.pekerjaan || '');

      const contacts = normalizeKontakKeluargaList(editingClient);
      setKontakKeluarga(contacts.length > 0 ? contacts : [{ nama: '', telp: '' }]);

      setAlamatLengkap(editingClient.alamat_lengkap || '');
      setDesaKelurahan(editingClient.desa_kelurahan || '');
      setKecamatan(editingClient.kecamatan || '');
      setKabupatenKota(editingClient.kabupaten_kota || '');
      setProvinsi(editingClient.provinsi || '');

      setUsiaPertamaZat(
        editingClient.usia_pertama_zat !== '' && editingClient.usia_pertama_zat !== undefined
          ? String(editingClient.usia_pertama_zat)
          : '',
      );
      setRiwayatPenyakit(editingClient.riwayat_penyakit || '');
      setZatShabu(Boolean(editingClient.zat_shabu));
      setZatEkstasi(Boolean(editingClient.zat_ekstasi));
      setZatGanja(Boolean(editingClient.zat_ganja));
      setZatHeroin(Boolean(editingClient.zat_heroin));
      setZatKokain(Boolean(editingClient.zat_kokain));
      setKetZatLain(editingClient.ket_zat_lain || '');
      setRiwayatRawatInap(editingClient.riwayat_rawat_inap || 'Tidak Pernah');
      setTempatRehabInap(editingClient.tempat_rehab_inap || '-');
      setRiwayatRawatJalan(editingClient.riwayat_rawat_jalan || 'Tidak Pernah');
      setTempatRehabJalan(editingClient.tempat_rehab_jalan || '-');
      setKeteranganPerawatan(editingClient.keterangan_perawatan || '');
    } else {
      const todayStr = new Date().toISOString().slice(0, 10);
      const mIdx = parseInt(todayStr.split('-')[1], 10) - 1;
      setAutoRmEnabled(true);
      setAutoNo2Enabled(true);
      setNo2(generateAutoNo2(clientsRef.current, todayStr));
      setNoRm(generateAutoRMNumber(clientsRef.current, todayStr, 'Laki-laki'));
      setKategoriTat('Non TAT');
      setNomorRekom('');
      setJenisPerawatan('Rawat Inap');
      setStatusPendaftaran('BARU');
      setRiwayatLamaPerawatan('');
      setRiwayatTempatPerawatan('');
      setJenisKelamin('Laki-laki');
      setTglMasuk(todayStr);
      setBulan(NAMA_BULAN_INDO[mIdx] || '');
      setAsalSelect('');
      setAsalCustom('');
      setSumberBiaya('Mandiri / Pribadi');
      setNamaKlien('');
      setNamaKonselor('');
      setAsstKonselor('');
      setKoneksiPj('Belum');
      setTglPulang('');
      setLamaHari(0);
      setPj1('');
      setPj2('');
      setKetFotoTindakan('');
      setFotoList([]);

      setNik('');
      setNamaIbu('');
      setNamaAyah('');
      setTempatLahir('');
      setTglLahir('');
      setUmur('');
      setGolDarah('-');
      setAgama('Islam');
      setSuku('');
      setStatusMenikah('Belum Menikah');
      setPendidikan('SMA/SMK');
      setPekerjaan('');
      setKontakKeluarga([{ nama: '', telp: '' }]);
      setAlamatLengkap('');
      setDesaKelurahan('');
      setKecamatan('');
      setKabupatenKota('');
      setProvinsi('');

      setUsiaPertamaZat('');
      setRiwayatPenyakit('');
      setZatShabu(false);
      setZatEkstasi(false);
      setZatGanja(false);
      setZatHeroin(false);
      setZatKokain(false);
      setKetZatLain('');
      setRiwayatRawatInap('Tidak Pernah');
      setTempatRehabInap('-');
      setRiwayatRawatJalan('Tidak Pernah');
      setTempatRehabJalan('-');
      setKeteranganPerawatan('');
    }
  }, [open, editingClient]);

  if (!open) return null;

  const handleTglMasukChange = (newDate: string) => {
    setTglMasuk(newDate);
    if (newDate) {
      const mIdx = parseInt(newDate.split('-')[1], 10) - 1;
      if (mIdx >= 0 && mIdx < 12) setBulan(NAMA_BULAN_INDO[mIdx]);
      setLamaHari(tglPulang ? calculateStayDays(newDate, tglPulang) : 0);
    }
    if (autoRmEnabled && !editingClient) {
      setNoRm(generateAutoRMNumber(clientsRef.current, newDate, jenisKelamin));
    }
    if (autoNo2Enabled && !editingClient) {
      setNo2(generateAutoNo2(clientsRef.current, newDate));
    }
  };

  const handleTglPulangChange = (newDate: string) => {
    setTglPulang(newDate);
    if (tglMasuk) {
      setLamaHari(newDate ? calculateStayDays(tglMasuk, newDate) : 0);
    }
  };

  const handleGenderChange = (newGender: string) => {
    setJenisKelamin(newGender);
    if (autoRmEnabled && !editingClient) {
      setNoRm(generateAutoRMNumber(clients, tglMasuk, newGender));
    }
  };

  const handleTglLahirChange = (dobStr: string) => {
    setTglLahir(dobStr);
    if (!dobStr) return;
    const dob = new Date(`${dobStr}T00:00:00`);
    if (Number.isNaN(dob.getTime())) return;
    const today = new Date();
    let age = today.getFullYear() - dob.getFullYear();
    const m = today.getMonth() - dob.getMonth();
    if (m < 0 || (m === 0 && today.getDate() < dob.getDate())) age--;
    setUmur(String(age >= 0 ? age : 0));
  };

  const handleFotoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const folderId = extractGoogleDriveFolderId(driveFolderUrl);
    const clientNameSlug = (namaKlien || 'Klien').trim().replace(/\s+/g, '_');
    const rmCodeSlug = (noRm || 'RM').trim().replace(/[\/\\]/g, '-');

    const startIdx = fotoList.length;
    for (let fileIdx = 0; fileIdx < files.length; fileIdx++) {
      const file = files[fileIdx];
      const targetIdx = startIdx + fileIdx;
      try {
        const dataUrl = await compressImageFile(file);
        const fotoObj: TreatmentPhoto = {
          name: file.name,
          dataUrl,
          driveUrl: '',
          driveStatus: webhookUrl ? 'uploading' : 'local',
        };
        setFotoList((prev) => [...prev, fotoObj]);

        if (webhookUrl) {
          void uploadPhotoToDrive(
            targetIdx,
            fotoObj,
            webhookUrl,
            folderId,
            `${rmCodeSlug}_${clientNameSlug}_${file.name}`,
          );
        }
      } catch {
        onNotify(`Gagal memproses file foto "${file.name}".`, 'error');
      }
    }

    if (!webhookUrl) {
      onNotify(
        'Foto ditambahkan. Hubungkan Web App Apps Script di "Sinkron Spreadsheet" agar foto otomatis tersimpan ke Google Drive.',
        'info',
      );
    }
    e.target.value = '';
  };

  const uploadPhotoToDrive = async (
    targetIndex: number,
    fotoObj: TreatmentPhoto,
    url: string,
    folderId: string,
    customFileName: string,
  ) => {
    try {
      const resp = await fetch(url, {
        method: 'POST',
        headers: { 'Content-Type': 'text/plain;charset=utf-8' },
        body: JSON.stringify({
          action: 'upload_photo',
          folderId: folderId || '',
          fileName: customFileName,
          dataUrl: fotoObj.dataUrl,
        }),
      });
      const rawText = await resp.text();
      let result: { status?: string; fileUrl?: string; message?: string } | null = null;
      try {
        result = JSON.parse(rawText);
      } catch {
        throw new Error(
          'Respon Apps Script bukan JSON. Pastikan akses Web App diatur ke "Anyone".',
        );
      }
      if (result?.status === 'ok' && result.fileUrl) {
        setFotoList((prev) =>
          prev.map((item, idx) =>
            idx === targetIndex
              ? { ...item, driveUrl: result!.fileUrl, driveStatus: 'saved' }
              : item,
          ),
        );
        onNotify(`Foto "${fotoObj.name}" berhasil tersimpan ke Google Drive.`, 'success');
      } else {
        throw new Error(result?.message || 'Respon tidak valid');
      }
    } catch (err) {
      setFotoList((prev) =>
        prev.map((item, idx) =>
          idx === targetIndex
            ? { ...item, driveStatus: 'error' }
            : item,
        ),
      );
      onNotify(
        `Gagal mengunggah "${fotoObj.name}" ke Google Drive: ${
          err instanceof Error ? err.message : 'Error'
        }`,
        'error',
      );
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const asalFinal = asalSelect === 'LAINNYA' ? asalCustom.trim() : asalSelect;
    if (!noRm.trim() || !namaKlien.trim() || !tglMasuk || !asalFinal || !namaKonselor) {
      setStep(1);
      onNotify('Lengkapi No. RM, Nama Klien, Tanggal Masuk, Asal, dan Konselor.', 'error');
      return;
    }
    if (
      statusPendaftaran === 'RAWAT ULANG' &&
      (!riwayatLamaPerawatan.trim() || !riwayatTempatPerawatan.trim())
    ) {
      setStep(1);
      onNotify('Isi lama dan tempat perawatan sebelumnya untuk klien Rawat Ulang.', 'error');
      return;
    }

    const validKontak = kontakKeluarga
      .map((k) => ({ nama: cleanOutText(k.nama), telp: cleanOutText(k.telp) }))
      .filter((k) => k.nama || k.telp);

    const parsedUmur = parseInt(umur, 10);
    const parsedUsiaZat = parseInt(usiaPertamaZat, 10);
    const computedLamaHari =
      lamaHari || (tglPulang ? calculateStayDays(tglMasuk, tglPulang) : 0);

    const record: ClientRecord = {
      id: editingClient?.id || `cl-${Date.now()}`,
      ownerId: editingClient?.ownerId,
      no_2: no2.trim(),
      no_rm: noRm.trim(),
      kategori_tat: kategoriTat,
      nomor_rekom: nomorRekom.trim(),
      jenis_perawatan: jenisPerawatan,
      tgl_masuk: tglMasuk,
      bulan,
      asal_kedatangan: asalFinal,
      sumber_biaya: sumberBiaya.trim(),
      nama_klien: namaKlien.trim(),
      pj_penjemputan: pj1,
      pj_penjemputan_2: pj2,
      nama_konselor: namaKonselor,
      asst_konselor: asstKonselor,
      koneksi_pj: koneksiPj,
      tgl_pulang: tglPulang,
      lama_hari: computedLamaHari,
      foto_tindakan: fotoList,
      ket_foto_tindakan: ketFotoTindakan.trim(),
      nik: nik.trim(),
      nama_ibu: namaIbu.trim(),
      nama_ayah: namaAyah.trim(),
      tempat_lahir: tempatLahir.trim(),
      tgl_lahir: tglLahir,
      umur: Number.isNaN(parsedUmur) ? '' : parsedUmur,
      gol_darah: golDarah,
      jenis_kelamin: jenisKelamin,
      agama,
      suku: suku.trim(),
      status_menikah: statusMenikah,
      pendidikan,
      pekerjaan: pekerjaan.trim(),
      kontak_keluarga: validKontak,
      keluarga_dihubungi: validKontak.map((k) => k.nama).filter(Boolean).join('; '),
      no_hp: validKontak.map((k) => k.telp).filter(Boolean).join('; '),
      alamat_lengkap: alamatLengkap.trim(),
      desa_kelurahan: desaKelurahan.trim(),
      kecamatan: kecamatan.trim(),
      kabupaten_kota: kabupatenKota.trim(),
      provinsi: provinsi.trim(),
      usia_pertama_zat: Number.isNaN(parsedUsiaZat) ? '' : parsedUsiaZat,
      riwayat_penyakit: riwayatPenyakit.trim(),
      zat_shabu: zatShabu,
      zat_ekstasi: zatEkstasi,
      zat_ganja: zatGanja,
      zat_heroin: zatHeroin,
      zat_kokain: zatKokain,
      zat_lain: Boolean(ketZatLain.trim()),
      ket_zat_lain: ketZatLain.trim(),
      riwayat_rawat_inap: riwayatRawatInap || 'Tidak Pernah',
      tempat_rehab_inap: riwayatRawatInap === 'Pernah' ? tempatRehabInap.trim() || '-' : '-',
      riwayat_rawat_jalan: riwayatRawatJalan || 'Tidak Pernah',
      tempat_rehab_jalan: riwayatRawatJalan === 'Pernah' ? tempatRehabJalan.trim() || '-' : '-',
      status_pendaftaran: statusPendaftaran,
      riwayat_lama_perawatan:
        statusPendaftaran === 'RAWAT ULANG' ? riwayatLamaPerawatan.trim() : '-',
      riwayat_tempat_perawatan:
        statusPendaftaran === 'RAWAT ULANG' ? riwayatTempatPerawatan.trim() : '-',
      keterangan_perawatan: cleanOutText(keteranganPerawatan),
    };

    onSave(record, Boolean(editingClient));
  };

  const konselorList = Array.from(
    new Set([...konselorOptions, ...(namaKonselor ? [namaKonselor] : [])]),
  );
  const asstList = Array.from(new Set([...asstOptions, ...(asstKonselor ? [asstKonselor] : [])]));
  const pjList = Array.from(
    new Set([...pjOptions, ...(pj1 ? [pj1] : []), ...(pj2 ? [pj2] : [])]),
  );

  const validPreviewContacts = kontakKeluarga.filter((k) => k.nama.trim() || k.telp.trim());

  return (
    <div className="fixed inset-0 z-40 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="min-h-screen px-4 py-6 flex items-center justify-center">
        <div className="bg-white w-full max-w-4xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-auto">
          <div className="px-6 py-4 bg-nawasena-800 text-white flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <UserPlus className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold truncate">
                  {editingClient
                    ? `Edit Data Klien: ${editingClient.nama_klien}`
                    : 'Tambah Catatan Kedatangan Klien'}
                </h3>
                <p className="text-xs text-teal-100 truncate">
                  Isi data kedatangan awal, biodata kependudukan, dan riwayat medis klien
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="grid grid-cols-3 border-b border-slate-200 bg-slate-50 text-xs font-semibold">
            {(
              [
                [1, 'Data Kedatangan'],
                [2, 'Identitas & Alamat'],
                [3, 'Riwayat Zat & Medis'],
              ] as const
            ).map(([tabNum, label]) => (
              <button
                key={tabNum}
                type="button"
                onClick={() => setStep(tabNum)}
                className={`py-3 px-4 border-b-2 flex items-center justify-center gap-2 transition-colors whitespace-nowrap ${
                  step === tabNum
                    ? 'border-nawasena-600 text-nawasena-700 bg-nawasena-50/50'
                    : 'border-transparent text-slate-500 hover:text-slate-700'
                }`}
              >
                <span
                  className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center tabular-nums ${
                    step === tabNum
                      ? 'bg-nawasena-600 text-white'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {tabNum}
                </span>
                <span>{label}</span>
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} className="p-6 max-h-[75vh] overflow-y-auto space-y-5">
            {step === 1 && (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    No. Rekam Medis (RM) *
                  </label>
                  <input
                    type="text"
                    required
                    value={noRm}
                    onChange={(e) => {
                      setAutoRmEnabled(false);
                      setNoRm(e.target.value);
                    }}
                    placeholder="NAI/L/0126/01"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    NO. 2 <span className="text-slate-400 font-normal">(Reset tiap bulan)</span>
                  </label>
                  <input
                    type="text"
                    value={no2}
                    onChange={(e) => {
                      setAutoNo2Enabled(false);
                      setNo2(e.target.value);
                    }}
                    placeholder="Otomatis mulai 1 per bulan"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    TAT / TAT Medis *
                  </label>
                  <select
                    required
                    value={kategoriTat}
                    onChange={(e) => setKategoriTat(e.target.value as KategoriTAT)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="Non TAT">Non TAT</option>
                    <option value="TAT">TAT</option>
                    <option value="TAT Medis">TAT Medis</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nomor Rekom
                  </label>
                  <input
                    type="text"
                    value={nomorRekom}
                    onChange={(e) => setNomorRekom(e.target.value)}
                    placeholder="Contoh: R/14/II/KA/RH.00/2026"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Perawatan *
                  </label>
                  <select
                    required
                    value={jenisPerawatan}
                    onChange={(e) => setJenisPerawatan(e.target.value as JenisPerawatan)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="Rawat Inap">Rawat Inap</option>
                    <option value="Rawat Jalan">Rawat Jalan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Pendaftaran *
                  </label>
                  <select
                    required
                    value={statusPendaftaran}
                    onChange={(e) =>
                      setStatusPendaftaran(e.target.value as StatusPendaftaran)
                    }
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="BARU">BARU</option>
                    <option value="RAWAT ULANG">RAWAT ULANG</option>
                  </select>
                </div>

                {statusPendaftaran === 'RAWAT ULANG' && (
                  <div className="sm:col-span-2 grid grid-cols-1 sm:grid-cols-2 gap-3 p-3 bg-amber-50/70 border border-amber-200 rounded-lg">
                    <div>
                      <label className="block text-xs font-semibold text-amber-800 mb-1">
                        Lama Perawatan Sebelumnya *
                      </label>
                      <input
                        type="text"
                        required
                        value={riwayatLamaPerawatan}
                        onChange={(e) => setRiwayatLamaPerawatan(e.target.value)}
                        placeholder="Contoh: 3 Bulan / 45 Hari"
                        className="w-full px-3.5 py-2 text-sm border border-amber-300 bg-white rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-amber-800 mb-1">
                        Nama Tempat Perawatan Sebelumnya *
                      </label>
                      <input
                        type="text"
                        required
                        value={riwayatTempatPerawatan}
                        onChange={(e) => setRiwayatTempatPerawatan(e.target.value)}
                        placeholder="Contoh: Yayasan Nawasena / BNNK / RSJ"
                        className="w-full px-3.5 py-2 text-sm border border-amber-300 bg-white rounded-lg focus:ring-2 focus:ring-amber-500"
                      />
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Jenis Kelamin
                  </label>
                  <select
                    value={jenisKelamin}
                    onChange={(e) => handleGenderChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="Laki-laki">Laki-laki</option>
                    <option value="Perempuan">Perempuan</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Masuk *
                  </label>
                  <input
                    type="date"
                    required
                    value={tglMasuk}
                    onChange={(e) => handleTglMasukChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Bulan Kedatangan
                  </label>
                  <select
                    value={bulan}
                    onChange={(e) => setBulan(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Pilih Bulan --</option>
                    {NAMA_BULAN_INDO.map((b) => (
                      <option key={b} value={b}>
                        {b}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sumber Pasien / Asal Kedatangan *
                  </label>
                  <select
                    required
                    value={asalSelect}
                    onChange={(e) => {
                      setAsalSelect(e.target.value);
                      if (e.target.value !== 'LAINNYA') setAsalCustom(e.target.value);
                    }}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Pilih Sumber Pasien --</option>
                    {ASAL_KEDATANGAN_PRESET.map((item) => (
                      <option key={item} value={item}>
                        {item}
                      </option>
                    ))}
                    <option value="LAINNYA">Lainnya (Tulis Sendiri)...</option>
                  </select>
                  {asalSelect === 'LAINNYA' && (
                    <input
                      type="text"
                      required
                      value={asalCustom}
                      onChange={(e) => setAsalCustom(e.target.value)}
                      placeholder="Tuliskan asal kedatangan lainnya..."
                      className="mt-2 w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                    />
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Sumber Biaya
                  </label>
                  <input
                    type="text"
                    list="sumber-biaya-list"
                    value={sumberBiaya}
                    onChange={(e) => setSumberBiaya(e.target.value)}
                    placeholder="Contoh: Mandiri / BNN / Kemenkes"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                  />
                  <datalist id="sumber-biaya-list">
                    {SUMBER_BIAYA_PRESET.map((opt) => (
                      <option key={opt} value={opt} />
                    ))}
                  </datalist>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Lengkap Klien *
                  </label>
                  <input
                    type="text"
                    required
                    value={namaKlien}
                    onChange={(e) => setNamaKlien(e.target.value)}
                    placeholder="Nama lengkap sesuai KTP"
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Nama Konselor *
                  </label>
                  <select
                    required
                    value={namaKonselor}
                    onChange={(e) => setNamaKonselor(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Pilih Konselor --</option>
                    {konselorList.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Asst. Konselor
                  </label>
                  <select
                    value={asstKonselor}
                    onChange={(e) => setAsstKonselor(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Pilih Asst. Konselor --</option>
                    {asstList.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Koneksi dengan PJ
                  </label>
                  <select
                    value={koneksiPj}
                    onChange={(e) => setKoneksiPj(e.target.value as KoneksiPJ)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="Belum">Belum</option>
                    <option value="Terhubung">Terhubung</option>
                    <option value="Terkendala">Terkendala</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Tanggal Kepulangan
                  </label>
                  <input
                    type="date"
                    value={tglPulang}
                    onChange={(e) => handleTglPulangChange(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div className="sm:col-span-2 lg:col-span-3 p-3.5 bg-sky-50/60 border border-sky-200 rounded-lg space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <label className="block text-xs font-bold text-sky-900">
                      Upload Foto Tindakan / Dokumentasi Layanan{' '}
                      <span className="text-slate-500 font-normal">
                        (Bisa pilih lebih dari 1 foto dari file)
                      </span>
                    </label>
                    {fotoList.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setFotoList([])}
                        className="text-[11px] font-semibold text-rose-600 hover:underline"
                      >
                        Hapus Semua Foto Tindakan
                      </button>
                    )}
                  </div>
                  <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2.5">
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleFotoUpload}
                      className="block w-full sm:w-auto flex-1 text-xs text-slate-600 file:mr-2.5 file:py-1.5 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-sky-600 file:text-white hover:file:bg-sky-700 bg-white border border-slate-300 rounded-lg p-1 cursor-pointer"
                    />
                    <input
                      type="text"
                      value={ketFotoTindakan}
                      onChange={(e) => setKetFotoTindakan(e.target.value)}
                      placeholder="Keterangan singkat tindakan..."
                      className="w-full sm:w-80 px-3 py-2 text-xs border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-sky-500"
                    />
                  </div>
                  {fotoList.length > 0 && (
                    <div className="grid grid-cols-3 sm:grid-cols-6 gap-2.5 pt-1">
                      {fotoList.map((foto, idx) => (
                        <div
                          key={idx}
                          className="relative group rounded-lg overflow-hidden border border-sky-200 bg-white aspect-square"
                        >
                          {foto.dataUrl ? (
                            <img
                              src={foto.dataUrl}
                              alt={foto.name || 'Foto Tindakan'}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full bg-slate-100 flex items-center justify-center p-2 text-[10px] text-center text-slate-600">
                              {foto.name}
                            </div>
                          )}
                          <button
                            type="button"
                            onClick={() =>
                              setFotoList((prev) => prev.filter((_, i) => i !== idx))
                            }
                            title="Hapus foto ini"
                            className="absolute top-1 right-1 p-1 rounded-full bg-rose-600 text-white opacity-90 hover:opacity-100 shadow"
                          >
                            <X className="w-3 h-3" />
                          </button>
                          {foto.driveStatus === 'saved' && foto.driveUrl ? (
                            <a
                              href={foto.driveUrl}
                              target="_blank"
                              rel="noreferrer"
                              className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-emerald-600/95 text-white text-[10px] font-semibold text-center truncate"
                            >
                              Tersimpan di Drive
                            </a>
                          ) : foto.driveStatus === 'uploading' ? (
                            <span className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-amber-600/95 text-white text-[10px] font-semibold text-center truncate">
                              Mengunggah...
                            </span>
                          ) : foto.driveStatus === 'error' ? (
                            <span className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-rose-600/95 text-white text-[10px] font-semibold text-center truncate">
                              Gagal ke Drive
                            </span>
                          ) : (
                            <span className="absolute bottom-1 left-1 right-1 px-1.5 py-0.5 rounded bg-slate-800/80 text-white text-[10px] text-center truncate">
                              Lokal
                            </span>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lama Hari Perawatan
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={lamaHari}
                    onChange={(e) => setLamaHari(parseInt(e.target.value, 10) || 0)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-mono tabular-nums focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PJ Penjemputan 1
                  </label>
                  <select
                    value={pj1}
                    onChange={(e) => setPj1(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Belum / Tidak Ada --</option>
                    {pjList.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    PJ Penjemputan 2{' '}
                    <span className="text-slate-400 font-normal">(Opsional)</span>
                  </label>
                  <select
                    value={pj2}
                    onChange={(e) => setPj2(e.target.value)}
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                  >
                    <option value="">-- Tidak Ada / 1 Orang Saja --</option>
                    {pjList.map((n) => (
                      <option key={n} value={n}>
                        {n}
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-nawasena-700 mb-3 border-b border-slate-100 pb-1.5">
                    Biodata Pribadi &amp; Keluarga
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        NIK (16 Digit)
                      </label>
                      <input
                        type="text"
                        maxLength={16}
                        value={nik}
                        onChange={(e) => setNik(e.target.value)}
                        placeholder="Nomor Induk Kependudukan"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Ibu Kandung
                      </label>
                      <input
                        type="text"
                        value={namaIbu}
                        onChange={(e) => setNamaIbu(e.target.value)}
                        placeholder="Nama lengkap ibu"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Nama Ayah Kandung
                      </label>
                      <input
                        type="text"
                        value={namaAyah}
                        onChange={(e) => setNamaAyah(e.target.value)}
                        placeholder="Nama lengkap ayah"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tempat Lahir
                      </label>
                      <input
                        type="text"
                        value={tempatLahir}
                        onChange={(e) => setTempatLahir(e.target.value)}
                        placeholder="Kota/Kabupaten lahir"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tanggal Lahir
                      </label>
                      <input
                        type="date"
                        value={tglLahir}
                        onChange={(e) => handleTglLahirChange(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Umur (Tahun)
                      </label>
                      <input
                        type="number"
                        value={umur}
                        onChange={(e) => setUmur(e.target.value)}
                        placeholder="Otomatis dari tgl lahir"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-slate-50 font-mono tabular-nums focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Golongan Darah
                      </label>
                      <select
                        value={golDarah}
                        onChange={(e) => setGolDarah(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="-">Tidak Tahu (-)</option>
                        <option value="A">A</option>
                        <option value="B">B</option>
                        <option value="AB">AB</option>
                        <option value="O">O</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Jenis Kelamin
                      </label>
                      <select
                        value={jenisKelamin}
                        onChange={(e) => handleGenderChange(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="Laki-laki">L (Laki-laki)</option>
                        <option value="Perempuan">P (Perempuan)</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Agama
                      </label>
                      <select
                        value={agama}
                        onChange={(e) => setAgama(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="Islam">Islam</option>
                        <option value="Kristen Protestan">Kristen Protestan</option>
                        <option value="Katolik">Katolik</option>
                        <option value="Hindu">Hindu</option>
                        <option value="Buddha">Buddha</option>
                        <option value="Konghucu">Konghucu</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Suku
                      </label>
                      <input
                        type="text"
                        value={suku}
                        onChange={(e) => setSuku(e.target.value)}
                        placeholder="Contoh: Jawa / Madura / Melayu"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Status Menikah
                      </label>
                      <select
                        value={statusMenikah}
                        onChange={(e) => setStatusMenikah(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="Belum Menikah">Belum Menikah</option>
                        <option value="Menikah">Menikah</option>
                        <option value="Cerai Hidup">Cerai Hidup</option>
                        <option value="Cerai Mati">Cerai Mati</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pendidikan Terakhir
                      </label>
                      <select
                        value={pendidikan}
                        onChange={(e) => setPendidikan(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="SD">SD / Sederajat</option>
                        <option value="SMP">SMP / Sederajat</option>
                        <option value="SMA/SMK">SMA / SMK / Sederajat</option>
                        <option value="D3">Diploma (D1-D3)</option>
                        <option value="S1">Sarjana (S1)</option>
                        <option value="S2/S3">Pascasarjana (S2/S3)</option>
                        <option value="Tidak Sekolah">Tidak Sekolah</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Pekerjaan
                      </label>
                      <input
                        type="text"
                        value={pekerjaan}
                        onChange={(e) => setPekerjaan(e.target.value)}
                        placeholder="Contoh: Wiraswasta / Pelajar"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3 p-4 bg-teal-50/70 border border-teal-200 rounded-lg space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <label className="block text-xs font-bold text-teal-900">
                            Kontak Keluarga yang Bisa Dihubungi &amp; No. Telepon
                          </label>
                          <p className="text-[11px] text-teal-700">
                            Setiap nama keluarga terhubung langsung dengan nomor teleponnya.
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() =>
                            setKontakKeluarga((prev) =>
                              prev.length < 10 ? [...prev, { nama: '', telp: '' }] : prev,
                            )
                          }
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-teal-600 hover:bg-teal-700 rounded-lg transition-colors whitespace-nowrap"
                        >
                          <Plus className="w-3.5 h-3.5" />
                          <span>Tambah Kontak</span>
                        </button>
                      </div>

                      <div className="space-y-2.5">
                        {kontakKeluarga.map((item, idx) => (
                          <div
                            key={idx}
                            className="grid grid-cols-1 sm:grid-cols-12 gap-2.5 items-end bg-white p-3 rounded-lg border border-teal-200/80"
                          >
                            <div className="sm:col-span-6">
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                Kontak {idx + 1}: Nama Keluarga &amp; Hubungan
                              </label>
                              <input
                                type="text"
                                value={item.nama}
                                onChange={(e) =>
                                  setKontakKeluarga((prev) =>
                                    prev.map((row, i) =>
                                      i === idx ? { ...row, nama: e.target.value } : row,
                                    ),
                                  )
                                }
                                placeholder="Contoh: Siti Aminah (Ibu Kandung)"
                                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-teal-500"
                              />
                            </div>
                            <div className="sm:col-span-5">
                              <label className="block text-[11px] font-semibold text-slate-700 mb-1">
                                No. Telepon / HP {item.nama ? `(${item.nama})` : ''}
                              </label>
                              <input
                                type="tel"
                                value={item.telp}
                                onChange={(e) =>
                                  setKontakKeluarga((prev) =>
                                    prev.map((row, i) =>
                                      i === idx ? { ...row, telp: e.target.value } : row,
                                    ),
                                  )
                                }
                                placeholder="0812xxxxxxxx"
                                className="w-full px-3 py-2 text-xs border border-slate-300 rounded-lg font-mono focus:ring-2 focus:ring-teal-500"
                              />
                            </div>
                            <div className="sm:col-span-1 flex justify-end">
                              <button
                                type="button"
                                onClick={() =>
                                  setKontakKeluarga((prev) =>
                                    prev.length <= 1
                                      ? [{ nama: '', telp: '' }]
                                      : prev.filter((_, i) => i !== idx),
                                  )
                                }
                                title="Hapus Kontak"
                                className="p-2 text-rose-500 hover:bg-rose-50 rounded-lg transition-colors"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            </div>
                          </div>
                        ))}
                      </div>

                      {validPreviewContacts.length > 0 && (
                        <div className="px-3 py-2 rounded-lg bg-white border border-teal-200 text-xs text-teal-900 font-medium space-y-1">
                          <div className="text-[11px] font-bold text-teal-800">
                            Kontak Terhubung:
                          </div>
                          {validPreviewContacts.map((k, i) => (
                            <div key={i}>
                              {i + 1}. <b>{k.nama || 'Tanpa Nama'}</b> —{' '}
                              <span className="font-mono tabular-nums">
                                {k.telp || 'Belum ada nomor'}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-nawasena-700 mb-3 border-b border-slate-100 pb-1.5">
                    Alamat Domisili Lengkap
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="sm:col-span-2">
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Alamat Rumah (Jalan, RT/RW, No. Rumah)
                      </label>
                      <input
                        type="text"
                        value={alamatLengkap}
                        onChange={(e) => setAlamatLengkap(e.target.value)}
                        placeholder="Jl. Contoh No. 123, RT 01 / RW 02"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Desa / Kelurahan
                      </label>
                      <input
                        type="text"
                        value={desaKelurahan}
                        onChange={(e) => setDesaKelurahan(e.target.value)}
                        placeholder="Nama Desa / Kelurahan"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kecamatan
                      </label>
                      <input
                        type="text"
                        value={kecamatan}
                        onChange={(e) => setKecamatan(e.target.value)}
                        placeholder="Nama Kecamatan"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Kabupaten / Kota
                      </label>
                      <input
                        type="text"
                        value={kabupatenKota}
                        onChange={(e) => setKabupatenKota(e.target.value)}
                        placeholder="Nama Kabupaten / Kota"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Provinsi
                      </label>
                      <input
                        type="text"
                        value={provinsi}
                        onChange={(e) => setProvinsi(e.target.value)}
                        placeholder="Nama Provinsi"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                  </div>
                </div>
              </div>
            )}

            {step === 3 && (
              <div className="space-y-5">
                <div>
                  <h4 className="text-xs font-bold text-nawasena-700 mb-3 border-b border-slate-100 pb-1.5">
                    Riwayat Penggunaan Zat
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Usia Pertama Kali Menggunakan Zat (Tahun)
                      </label>
                      <input
                        type="number"
                        min={5}
                        max={99}
                        value={usiaPertamaZat}
                        onChange={(e) => setUsiaPertamaZat(e.target.value)}
                        placeholder="Contoh: 17"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg font-mono tabular-nums focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Riwayat Kesehatan / Penyakit Penyerta
                      </label>
                      <input
                        type="text"
                        value={riwayatPenyakit}
                        onChange={(e) => setRiwayatPenyakit(e.target.value)}
                        placeholder="Contoh: Asma / Maag / Tidak Ada"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                  </div>

                  <label className="block text-xs font-semibold text-slate-700 mb-2">
                    Jenis Zat yang Digunakan:
                  </label>
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-2.5">
                    {[
                      { label: 'SHABU', val: zatShabu, setter: setZatShabu },
                      { label: 'EKSTASI', val: zatEkstasi, setter: setZatEkstasi },
                      { label: 'GANJA', val: zatGanja, setter: setZatGanja },
                      { label: 'HEROIN', val: zatHeroin, setter: setZatHeroin },
                      { label: 'KOKAIN', val: zatKokain, setter: setZatKokain },
                    ].map((z) => (
                      <label
                        key={z.label}
                        className="flex items-center gap-2 p-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50"
                      >
                        <input
                          type="checkbox"
                          checked={z.val}
                          onChange={(e) => z.setter(e.target.checked)}
                          className="w-4 h-4 accent-nawasena-600 rounded"
                        />
                        <span className="text-xs font-medium text-slate-700">{z.label}</span>
                      </label>
                    ))}
                  </div>

                  <div className="mt-3">
                    <label className="block text-xs font-semibold text-slate-700 mb-1">
                      Keterangan Zat Lain-Lain (Jika ada)
                    </label>
                    <input
                      type="text"
                      value={ketZatLain}
                      onChange={(e) => setKetZatLain(e.target.value)}
                      placeholder="Contoh: Alkohol, Obat-obatan daftar G, Lem, dll."
                      className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                    />
                  </div>
                </div>

                <div>
                  <h4 className="text-xs font-bold text-nawasena-700 mb-3 border-b border-slate-100 pb-1.5">
                    Riwayat Rehabilitasi Sebelumnya
                  </h4>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Riwayat Rawat Inap
                      </label>
                      <select
                        value={riwayatRawatInap}
                        onChange={(e) => setRiwayatRawatInap(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="Tidak Pernah">Tidak Pernah</option>
                        <option value="Pernah">Pernah</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tempat Rehabilitasi (Rawat Inap)
                      </label>
                      <input
                        type="text"
                        value={tempatRehabInap}
                        onChange={(e) => setTempatRehabInap(e.target.value)}
                        placeholder="Nama tempat rehabilitasi sebelumnya"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Riwayat Rawat Jalan
                      </label>
                      <select
                        value={riwayatRawatJalan}
                        onChange={(e) => setRiwayatRawatJalan(e.target.value)}
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg bg-white focus:ring-2 focus:ring-nawasena-500"
                      >
                        <option value="Tidak Pernah">Tidak Pernah</option>
                        <option value="Pernah">Pernah</option>
                      </select>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-slate-700 mb-1">
                        Tempat Rehabilitasi (Rawat Jalan)
                      </label>
                      <input
                        type="text"
                        value={tempatRehabJalan}
                        onChange={(e) => setTempatRehabJalan(e.target.value)}
                        placeholder="Nama klinik / tempat rawat jalan"
                        className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                      />
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Catatan Klinis / Keterangan Perawatan
                  </label>
                  <textarea
                    rows={3}
                    value={keteranganPerawatan}
                    onChange={(e) => setKeteranganPerawatan(e.target.value)}
                    placeholder="Catatan singkat kondisi klien atau rencana perawatan..."
                    className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
                  />
                </div>
              </div>
            )}

            <div className="pt-4 border-t border-slate-200 flex flex-wrap justify-between items-center gap-3">
              <div className="flex gap-2">
                {step > 1 && (
                  <button
                    type="button"
                    onClick={() => setStep((step - 1) as 1 | 2)}
                    className="px-4 py-2 text-sm font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap"
                  >
                    &larr; Sebelumnya
                  </button>
                )}
                {step < 3 && (
                  <button
                    type="button"
                    onClick={() => setStep((step + 1) as 2 | 3)}
                    className="px-4 py-2 text-sm font-medium text-nawasena-700 bg-nawasena-50 hover:bg-nawasena-100 rounded-lg transition-colors whitespace-nowrap"
                  >
                    Lanjut Isi Data Lengkap &rarr;
                  </button>
                )}
              </div>

              <div className="flex items-center gap-2 ml-auto">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-sm font-semibold text-white bg-nawasena-600 hover:bg-nawasena-700 rounded-lg transition-colors flex items-center gap-2 whitespace-nowrap"
                >
                  <Save className="w-4 h-4" />
                  <span>Simpan Data Klien</span>
                </button>
              </div>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
