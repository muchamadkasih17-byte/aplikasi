import { useState } from 'react';
import { BULAN_SINGKAT, ClientRecord, NAMA_BULAN_INDO } from '../types';
import { cleanOutAndNormalizeKonselor } from '../utils/clientHelpers';

interface MonthlySummaryViewProps {
  clients: ClientRecord[];
  konselorStaff: string[];
}

export function MonthlySummaryView({ clients, konselorStaff }: MonthlySummaryViewProps) {
  const [selectedYear, setSelectedYear] = useState('ALL');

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
    if (effectiveYear === 'ALL') return true;
    return String(c.tgl_masuk || '').startsWith(effectiveYear);
  });

  const konselorNames = Array.from(
    new Set([
      ...konselorStaff,
      ...filteredClients.map((c) => cleanOutAndNormalizeKonselor(c.nama_konselor)).filter(Boolean),
    ]),
  );

  const monthlyTotals = Array(12).fill(0) as number[];
  let totalActive = 0;

  const rows = konselorNames.map((konselor) => {
    const kClients = filteredClients.filter(
      (c) => cleanOutAndNormalizeKonselor(c.nama_konselor) === konselor,
    );
    const counts = Array(12).fill(0) as number[];
    let activeCount = 0;
    const asstSet = new Set<string>();

    kClients.forEach((c) => {
      let mIdx = -1;
      if (c.tgl_masuk && c.tgl_masuk.includes('-')) {
        mIdx = parseInt(c.tgl_masuk.split('-')[1], 10) - 1;
      } else if (c.bulan) {
        mIdx = NAMA_BULAN_INDO.findIndex(
          (b) => b.toLowerCase() === String(c.bulan).toLowerCase(),
        );
      }
      if (mIdx >= 0 && mIdx < 12) {
        counts[mIdx]++;
        monthlyTotals[mIdx]++;
      }
      if (!c.tgl_pulang) {
        activeCount++;
        totalActive++;
      }
      if (c.asst_konselor) {
        asstSet.add(cleanOutAndNormalizeKonselor(c.asst_konselor));
      }
    });

    return {
      konselor,
      counts,
      activeCount,
      asstList: Array.from(asstSet).join(', ') || '-',
    };
  });

  return (
    <div className="space-y-5">
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">
            Rekapitulasi Jumlah Klien per Bulan &amp; Konselor
          </h2>
          <p className="text-xs text-slate-500">
            Distribusi kedatangan klien tiap bulan, klien aktif saat ini, dan pendamping (Asst.
            Konselor)
          </p>
        </div>
        <div className="flex items-center gap-2 w-full sm:w-auto">
          <label
            htmlFor="filter-tahun-bulanan"
            className="text-xs font-semibold text-slate-600 whitespace-nowrap"
          >
            Filter Tahun:
          </label>
          <select
            id="filter-tahun-bulanan"
            value={effectiveYear}
            onChange={(e) => setSelectedYear(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500 flex-1 sm:flex-initial"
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

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 z-20 bg-slate-50 border-b border-slate-200">
              <tr className="text-xs font-semibold text-slate-600">
                <th className="py-3 px-4 sticky left-0 bg-slate-50 z-30">No</th>
                <th className="py-3 px-4 sticky left-12 bg-slate-50 z-30 shadow-[4px_0_6px_-2px_rgba(0,0,0,0.03)]">
                  Nama Konselor
                </th>
                {BULAN_SINGKAT.map((b) => (
                  <th key={b} className="py-3 px-2.5 text-center bg-slate-50">
                    {b}
                  </th>
                ))}
                <th className="py-3 px-4 text-center bg-amber-50 text-amber-800">
                  Jumlah Klien Aktif
                </th>
                <th className="py-3 px-4 bg-slate-50">Asst. Konselor</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-sm">
              {rows.map((row, idx) => (
                <tr key={row.konselor} className="hover:bg-slate-50 transition-colors">
                  <td className="py-3 px-4 sticky left-0 bg-white font-medium text-slate-500 tabular-nums">
                    {idx + 1}
                  </td>
                  <td className="py-3 px-4 sticky left-12 bg-white font-semibold text-slate-900 shadow-[4px_0_6px_-2px_rgba(0,0,0,0.03)]">
                    {row.konselor}
                  </td>
                  {row.counts.map((n, mIdx) => (
                    <td
                      key={mIdx}
                      className={`py-3 px-2.5 text-center tabular-nums ${
                        n > 0 ? 'font-bold text-nawasena-700 bg-nawasena-50/40' : 'text-slate-400'
                      }`}
                    >
                      {n}
                    </td>
                  ))}
                  <td className="py-3 px-4 text-center font-bold bg-amber-50/70 text-amber-800 tabular-nums">
                    {row.activeCount}
                  </td>
                  <td className="py-3 px-4 text-xs text-slate-600">{row.asstList}</td>
                </tr>
              ))}
            </tbody>
            <tfoot className="bg-slate-50 border-t-2 border-slate-200 text-xs font-bold text-slate-800">
              <tr>
                <td colSpan={2} className="py-3 px-4 sticky left-0 bg-slate-100 text-slate-900">
                  Total Keseluruhan
                </td>
                {monthlyTotals.map((t, i) => (
                  <td key={i} className="py-3 px-2.5 text-center bg-slate-100 tabular-nums">
                    {t}
                  </td>
                ))}
                <td className="py-3 px-4 text-center bg-amber-100 text-amber-900 tabular-nums">
                  {totalActive}
                </td>
                <td className="py-3 px-4 bg-slate-100 tabular-nums">
                  Total Masuk: {filteredClients.length}
                </td>
              </tr>
            </tfoot>
          </table>
        </div>
      </div>
    </div>
  );
}
