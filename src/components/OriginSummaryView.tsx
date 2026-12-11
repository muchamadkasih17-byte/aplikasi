import { useState } from 'react';
import { Search, Users } from 'lucide-react';
import { ASAL_KEDATANGAN_PRESET, ClientRecord } from '../types';
import {
  cleanOutAndNormalizeKonselor,
  cleanOutText,
  formatDateIndo,
} from '../utils/clientHelpers';

interface OriginSummaryViewProps {
  clients: ClientRecord[];
  onOpenDetail: (id: string) => void;
}

export function OriginSummaryView({ clients, onOpenDetail }: OriginSummaryViewProps) {
  const [searchAsal, setSearchAsal] = useState('');
  const [selectedYear, setSelectedYear] = useState('ALL');
  const [selectedAsalName, setSelectedAsalName] = useState('');

  const years = Array.from(
    new Set(
      clients
        .map((c) => (c.tgl_masuk || '').slice(0, 4))
        .filter((y) => /^\d{4}$/.test(y)),
    ),
  )
    .sort()
    .reverse();

  const effectiveYear =
    selectedYear === 'ALL' || years.includes(selectedYear) ? selectedYear : 'ALL';

  const filteredClients = clients.filter((c) => {
    if (effectiveYear !== 'ALL' && !String(c.tgl_masuk || '').startsWith(effectiveYear)) {
      return false;
    }
    return true;
  });

  const groupedMap = new Map<string, ClientRecord[]>();
  ASAL_KEDATANGAN_PRESET.forEach((preset) => groupedMap.set(preset, []));

  filteredClients.forEach((c) => {
    const rawAsal = cleanOutText(c.asal_kedatangan) || 'Tidak Diketahui';
    const matchedPreset = ASAL_KEDATANGAN_PRESET.find(
      (p) => p.toLowerCase() === rawAsal.toLowerCase(),
    );
    const key = matchedPreset || rawAsal;
    const list = groupedMap.get(key) || [];
    list.push(c);
    groupedMap.set(key, list);
  });

  const q = searchAsal.toLowerCase().trim();
  const rowsData = Array.from(groupedMap.entries())
    .map(([asalName, list]) => {
      const total = list.length;
      const pulang = list.filter((c) => Boolean(c.tgl_pulang)).length;
      const dirawat = total - pulang;
      const rawatInap = list.filter(
        (c) => (c.jenis_perawatan || 'Rawat Inap') === 'Rawat Inap',
      ).length;
      const rawatJalan = list.filter((c) => c.jenis_perawatan === 'Rawat Jalan').length;
      const tatCount = list.filter(
        (c) => c.kategori_tat === 'TAT' || c.kategori_tat === 'TAT Medis',
      ).length;
      const nonTatCount = total - tatCount;
      return { asalName, list, total, dirawat, pulang, rawatInap, rawatJalan, tatCount, nonTatCount };
    })
    .filter((row) => !q || row.asalName.toLowerCase().includes(q))
    .sort((a, b) => b.total - a.total || a.asalName.localeCompare(b.asalName));

  const activeSources = rowsData.filter((r) => r.total > 0).length;
  const bnnTotal = filteredClients.filter((c) =>
    /^bnn/i.test(cleanOutText(c.asal_kedatangan)),
  ).length;
  const mandiriTotal = filteredClients.filter((c) =>
    /^mandiri/i.test(cleanOutText(c.asal_kedatangan)),
  ).length;
  const lainnyaTotal = filteredClients.length - bnnTotal - mandiriTotal;
  const topSource =
    rowsData[0] && rowsData[0].total > 0 ? `${rowsData[0].asalName} (${rowsData[0].total})` : '-';

  const sumTotal = rowsData.reduce((s, r) => s + r.total, 0);
  const sumDirawat = rowsData.reduce((s, r) => s + r.dirawat, 0);
  const sumPulang = rowsData.reduce((s, r) => s + r.pulang, 0);
  const sumInap = rowsData.reduce((s, r) => s + r.rawatInap, 0);
  const sumJalan = rowsData.reduce((s, r) => s + r.rawatJalan, 0);
  const sumTat = rowsData.reduce((s, r) => s + r.tatCount, 0);
  const sumNonTat = rowsData.reduce((s, r) => s + r.nonTatCount, 0);

  const selectedDetailList = selectedAsalName
    ? filteredClients.filter((c) => {
        const rawAsal = cleanOutText(c.asal_kedatangan) || 'Tidak Diketahui';
        const matchedPreset = ASAL_KEDATANGAN_PRESET.find(
          (p) => p.toLowerCase() === rawAsal.toLowerCase(),
        );
        const key = matchedPreset || rawAsal;
        return key.toLowerCase() === selectedAsalName.toLowerCase();
      })
    : [];

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col md:flex-row justify-between items-start md:items-center gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Rekapitulasi Asal Kedatangan Klien
          </h2>
          <p className="text-xs text-slate-500">
            Distribusi jumlah klien berdasarkan instansi pengirim (BNNK/BNNP) maupun jalur
            Mandiri/Volountry
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
          <div className="relative flex-1 sm:w-56">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchAsal}
              onChange={(e) => setSearchAsal(e.target.value)}
              placeholder="Cari asal kedatangan..."
              className="w-full pl-8 pr-3 py-2 text-xs border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nawasena-500"
            />
          </div>
          <select
            value={effectiveYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500"
          >
            <option value="ALL">Semua Tahun</option>
            {years.map((y) => (
              <option key={y} value={y}>
                {y}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Rujukan BNNK / BNNP</p>
          <p className="text-2xl font-bold text-teal-700 mt-1 tabular-nums">{bnnTotal}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            BNNK Malang, Batu, Pasuruan, BNNP Jatim
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Jalur Mandiri / Volountry</p>
          <p className="text-2xl font-bold text-sky-700 mt-1 tabular-nums">{mandiriTotal}</p>
          <p className="text-[11px] text-slate-400 mt-1">
            Mandiri Malang, Batu, Pasuruan, Surabaya
          </p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Asal Kedatangan Lainnya</p>
          <p className="text-2xl font-bold text-amber-600 mt-1 tabular-nums">{lainnyaTotal}</p>
          <p className="text-[11px] text-slate-400 mt-1">Keluarga / rujukan instansi lain</p>
        </div>
        <div className="bg-white p-4 rounded-xl border border-slate-200">
          <p className="text-xs font-medium text-slate-500">Asal Kedatangan Terbanyak</p>
          <p className="text-base font-bold text-slate-900 mt-1.5 truncate tabular-nums">
            {topSource}
          </p>
          <p className="text-[11px] text-slate-400 mt-1">Berdasarkan filter tahun aktif</p>
        </div>
      </div>

      {/* Origin Breakdown Table */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
          <h3 className="text-sm font-bold text-slate-900">
            Rincian Jumlah Klien Berdasarkan Asal Kedatangan
          </h3>
          <span className="text-xs font-medium text-nawasena-700 tabular-nums">
            {activeSources} Sumber Aktif dari {rowsData.length} Kategori
          </span>
        </div>

        <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap text-xs">
            <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
              <tr>
                <th className="py-3 px-4 text-center w-12">No</th>
                <th className="py-3 px-4">Asal Kedatangan</th>
                <th className="py-3 px-4 text-center">Total Klien</th>
                <th className="py-3 px-4 text-center text-amber-700 bg-amber-50/60">
                  Sedang Dirawat
                </th>
                <th className="py-3 px-4 text-center text-emerald-700 bg-emerald-50/60">
                  Sudah Pulang
                </th>
                <th className="py-3 px-4 text-center">Rawat Inap</th>
                <th className="py-3 px-4 text-center">Rawat Jalan</th>
                <th className="py-3 px-4 text-center">TAT / TAT Medis</th>
                <th className="py-3 px-4 text-center">Non TAT</th>
                <th className="py-3 px-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rowsData.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 px-4 text-center text-slate-500">
                    Tidak ada asal kedatangan yang cocok dengan pencarian.
                  </td>
                </tr>
              ) : (
                rowsData.map((r, idx) => (
                  <tr
                    key={r.asalName}
                    className={`hover:bg-slate-50 transition-colors ${
                      selectedAsalName === r.asalName ? 'bg-nawasena-50/50' : ''
                    }`}
                  >
                    <td className="py-3 px-4 text-center font-medium text-slate-500 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-900">{r.asalName}</td>
                    <td className="py-3 px-4 text-center font-bold tabular-nums">
                      <span
                        className={r.total > 0 ? 'text-nawasena-800' : 'text-slate-400'}
                      >
                        {r.total}
                      </span>
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-amber-700 bg-amber-50/40 tabular-nums">
                      {r.dirawat}
                    </td>
                    <td className="py-3 px-4 text-center font-semibold text-emerald-700 bg-emerald-50/40 tabular-nums">
                      {r.pulang}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 tabular-nums">
                      {r.rawatInap}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 tabular-nums">
                      {r.rawatJalan}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 tabular-nums">
                      {r.tatCount}
                    </td>
                    <td className="py-3 px-4 text-center text-slate-700 tabular-nums">
                      {r.nonTatCount}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <button
                        type="button"
                        disabled={r.total === 0}
                        onClick={() => setSelectedAsalName(r.asalName)}
                        className={`px-3 py-1.5 text-[11px] font-semibold rounded-lg transition-colors tabular-nums ${
                          r.total > 0
                            ? 'text-nawasena-700 bg-nawasena-50 hover:bg-nawasena-100'
                            : 'text-slate-300 bg-slate-50 cursor-not-allowed'
                        }`}
                      >
                        Lihat Klien ({r.total})
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
            <tfoot className="bg-slate-50 border-t-2 border-slate-200 font-bold text-slate-800">
              <tr>
                <td colSpan={2} className="py-3 px-4 bg-slate-100 text-slate-900">
                  Total Keseluruhan
                </td>
                <td className="py-3 px-4 text-center bg-slate-100 tabular-nums">{sumTotal}</td>
                <td className="py-3 px-4 text-center bg-amber-100 text-amber-900 tabular-nums">
                  {sumDirawat}
                </td>
                <td className="py-3 px-4 text-center bg-emerald-100 text-emerald-900 tabular-nums">
                  {sumPulang}
                </td>
                <td className="py-3 px-4 text-center bg-slate-100 tabular-nums">{sumInap}</td>
                <td className="py-3 px-4 text-center bg-slate-100 tabular-nums">{sumJalan}</td>
                <td className="py-3 px-4 text-center bg-slate-100 tabular-nums">{sumTat}</td>
                <td className="py-3 px-4 text-center bg-slate-100 tabular-nums">{sumNonTat}</td>
                <td className="py-3 px-4 bg-slate-100" />
              </tr>
            </tfoot>
          </table>
        </div>
      </div>

      {/* Drill-down Panel */}
      {selectedAsalName && (
        <div className="bg-white rounded-xl border border-nawasena-200 overflow-hidden">
          <div className="px-5 py-3.5 bg-nawasena-50 border-b border-nawasena-100 flex justify-between items-center gap-2">
            <div className="flex items-center gap-2">
              <Users className="w-4 h-4 text-nawasena-700" />
              <h4 className="text-sm font-bold text-nawasena-900 tabular-nums">
                Daftar Klien Asal Kedatangan: {selectedAsalName} ({selectedDetailList.length}{' '}
                Klien)
              </h4>
            </div>
            <button
              type="button"
              onClick={() => setSelectedAsalName('')}
              className="text-xs font-semibold text-slate-600 hover:text-slate-900 px-2.5 py-1 rounded-lg hover:bg-white/70 transition-colors"
            >
              Tutup Daftar
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="py-2.5 px-4 text-center w-10">No</th>
                  <th className="py-2.5 px-4">No. RM</th>
                  <th className="py-2.5 px-4">Nama Klien</th>
                  <th className="py-2.5 px-4">Tgl Masuk</th>
                  <th className="py-2.5 px-4">Kategori TAT</th>
                  <th className="py-2.5 px-4">Jenis Perawatan</th>
                  <th className="py-2.5 px-4">Konselor</th>
                  <th className="py-2.5 px-4">Status</th>
                  <th className="py-2.5 px-4 text-right">Detail</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {selectedDetailList.length === 0 ? (
                  <tr>
                    <td colSpan={9} className="py-6 px-4 text-center text-slate-500">
                      Tidak ada data klien pada asal kedatangan ini.
                    </td>
                  </tr>
                ) : (
                  selectedDetailList.map((c, idx) => (
                    <tr key={c.id} className="hover:bg-slate-50">
                      <td className="py-2.5 px-4 text-center text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-mono font-semibold text-slate-800 tabular-nums">
                        {c.no_rm || '-'}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">
                        {c.nama_klien || '-'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700 tabular-nums">
                        {formatDateIndo(c.tgl_masuk)}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">{c.kategori_tat || 'Non TAT'}</td>
                      <td className="py-2.5 px-4 text-slate-700">
                        {c.jenis_perawatan || 'Rawat Inap'}
                      </td>
                      <td className="py-2.5 px-4 text-slate-700">
                        {cleanOutAndNormalizeKonselor(c.nama_konselor) || '-'}
                      </td>
                      <td className="py-2.5 px-4">
                        {c.tgl_pulang ? (
                          <span className="font-medium text-emerald-700 tabular-nums">
                            Pulang ({formatDateIndo(c.tgl_pulang)})
                          </span>
                        ) : (
                          <span className="font-medium text-amber-700">Sedang Dirawat</span>
                        )}
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(c.id)}
                          className="px-2.5 py-1 text-[11px] font-semibold text-nawasena-700 bg-nawasena-50 hover:bg-nawasena-100 rounded-lg transition-colors"
                        >
                          Buka Detail
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
