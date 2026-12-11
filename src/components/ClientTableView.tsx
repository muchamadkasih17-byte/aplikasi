import {
  Activity,
  CheckSquare,
  Download,
  Edit2,
  Eye,
  FolderOpen,
  Home,
  Image as ImageIcon,
  Search,
  Trash2,
  Users,
} from 'lucide-react';
import {
  ClientRecord,
  JenisPerawatan,
  KategoriTAT,
  KoneksiPJ,
  StatusFilter,
} from '../types';
import {
  calculate23DaysDate,
  calculateStayDays,
  cleanOutAndNormalizeKonselor,
  formatDateIndo,
  formatPjDisplay,
  get23DaysStatus,
} from '../utils/clientHelpers';

interface ClientTableViewProps {
  clients: ClientRecord[];
  filteredClients: ClientRecord[];
  konselorOptions: string[];
  filterStatus: StatusFilter;
  onChangeFilterStatus: (status: StatusFilter) => void;
  searchQuery: string;
  onChangeSearch: (value: string) => void;
  filterKonselor: string;
  onChangeFilterKonselor: (value: string) => void;
  filterTat: string;
  onChangeFilterTat: (value: string) => void;
  filterPerawatan: string;
  onChangeFilterPerawatan: (value: string) => void;
  filterPj: string;
  onChangeFilterPj: (value: string) => void;
  selectedIds: Set<string>;
  onToggleRow: (id: string, checked: boolean) => void;
  onToggleSelectAllVisible: () => void;
  onClearSelection: () => void;
  onUpdateInlineField: (
    id: string,
    field: 'kategori_tat' | 'jenis_perawatan' | 'koneksi_pj',
    value: KategoriTAT | JenisPerawatan | KoneksiPJ,
  ) => void;
  onOpenDetail: (id: string) => void;
  onOpenEdit: (id: string) => void;
  onOpenNewClient: () => void;
  onRequestDeleteClient: (client: ClientRecord) => void;
  onRequestBulkDelete: () => void;
  onExportSelected: () => void;
}

export function ClientTableView({
  clients,
  filteredClients,
  konselorOptions,
  filterStatus,
  onChangeFilterStatus,
  searchQuery,
  onChangeSearch,
  filterKonselor,
  onChangeFilterKonselor,
  filterTat,
  onChangeFilterTat,
  filterPerawatan,
  onChangeFilterPerawatan,
  filterPj,
  onChangeFilterPj,
  selectedIds,
  onToggleRow,
  onToggleSelectAllVisible,
  onClearSelection,
  onUpdateInlineField,
  onOpenDetail,
  onOpenEdit,
  onOpenNewClient,
  onRequestDeleteClient,
  onRequestBulkDelete,
  onExportSelected,
}: ClientTableViewProps) {
  const totalCount = clients.length;
  const pulangCount = clients.filter((c) => Boolean(c.tgl_pulang)).length;
  const dirawatCount = totalCount - pulangCount;

  const allVisibleSelected =
    filteredClients.length > 0 && filteredClients.every((c) => selectedIds.has(c.id));

  const filterStatusLabel =
    filterStatus === 'DIRAWAT'
      ? 'Sedang Dirawat'
      : filterStatus === 'PULANG'
        ? 'Klien Pulang'
        : 'Semua Klien';

  return (
    <div className="space-y-5">
      {/* Dashboard Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <button
          type="button"
          onClick={() => onChangeFilterStatus('ALL')}
          className={`text-left bg-white p-5 rounded-xl transition-all flex items-center justify-between group ${
            filterStatus === 'ALL'
              ? 'border-2 border-nawasena-600'
              : 'border border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Jumlah Klien Keseluruhan</p>
            <p className="text-3xl font-bold text-slate-900 mt-1 tabular-nums">{totalCount}</p>
            <p className="mt-2 text-xs font-medium text-nawasena-700">
              Menampilkan seluruh catatan klien
            </p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-nawasena-50 text-nawasena-600 flex items-center justify-center shrink-0">
            <Users className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeFilterStatus('DIRAWAT')}
          className={`text-left bg-white p-5 rounded-xl transition-all flex items-center justify-between group ${
            filterStatus === 'DIRAWAT'
              ? 'border-2 border-nawasena-600'
              : 'border border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Jumlah Klien Dirawat</p>
            <p className="text-3xl font-bold text-amber-600 mt-1 tabular-nums">{dirawatCount}</p>
            <p className="mt-2 text-xs font-medium text-amber-700">
              Aktif dalam program rehabilitasi
            </p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-amber-50 text-amber-600 flex items-center justify-center shrink-0">
            <Activity className="w-5 h-5" />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onChangeFilterStatus('PULANG')}
          className={`text-left bg-white p-5 rounded-xl transition-all flex items-center justify-between group ${
            filterStatus === 'PULANG'
              ? 'border-2 border-nawasena-600'
              : 'border border-slate-200 hover:border-slate-300'
          }`}
        >
          <div>
            <p className="text-xs font-medium text-slate-500">Jumlah Klien Pulang</p>
            <p className="text-3xl font-bold text-emerald-600 mt-1 tabular-nums">{pulangCount}</p>
            <p className="mt-2 text-xs font-medium text-emerald-700">
              Selesai / telah kembali ke keluarga
            </p>
          </div>
          <div className="w-11 h-11 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
            <Home className="w-5 h-5" />
          </div>
        </button>
      </div>

      {/* Search & Filter Toolbar */}
      <div className="bg-white p-4 rounded-xl border border-slate-200 flex flex-col lg:flex-row gap-3 justify-between items-stretch lg:items-center">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onChangeSearch(e.target.value)}
            placeholder="Cari No. RM, Nama Klien, TAT/Non TAT, Konselor..."
            className="w-full pl-10 pr-4 py-2 text-sm border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-nawasena-500 focus:border-nawasena-500"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={filterTat}
            onChange={(e) => onChangeFilterTat(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500 flex-1 sm:flex-initial"
          >
            <option value="">Semua Kategori TAT</option>
            <option value="TAT">TAT</option>
            <option value="Non TAT">Non TAT</option>
            <option value="TAT Medis">TAT Medis</option>
          </select>

          <select
            value={filterKonselor}
            onChange={(e) => onChangeFilterKonselor(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500 flex-1 sm:flex-initial"
          >
            <option value="">Semua Konselor</option>
            {konselorOptions.map((name) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </select>

          <select
            value={filterPerawatan}
            onChange={(e) => onChangeFilterPerawatan(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500 flex-1 sm:flex-initial"
          >
            <option value="">Semua Jenis Perawatan</option>
            <option value="Rawat Inap">Rawat Inap</option>
            <option value="Rawat Jalan">Rawat Jalan</option>
          </select>

          <select
            value={filterPj}
            onChange={(e) => onChangeFilterPj(e.target.value)}
            className="text-sm border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500 flex-1 sm:flex-initial"
          >
            <option value="">Semua Status PJ</option>
            <option value="Terhubung">PJ: Terhubung</option>
            <option value="Terkendala">PJ: Terkendala</option>
            <option value="Belum">PJ: Belum</option>
          </select>
        </div>
      </div>

      {/* Main Table Section */}
      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {selectedIds.size > 0 && (
          <div className="px-5 py-3 bg-nawasena-50 border-b border-nawasena-100 flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold text-nawasena-900 tabular-nums">
              <CheckSquare className="w-4 h-4 text-nawasena-600" />
              <span>{selectedIds.size} data terpilih</span>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={onExportSelected}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-nawasena-700 bg-white border border-nawasena-500/30 rounded-lg hover:bg-nawasena-50 transition-colors whitespace-nowrap shrink-0"
              >
                <Download className="w-3.5 h-3.5" />
                <span>Unduh CSV Terpilih</span>
              </button>
              <button
                type="button"
                onClick={onRequestBulkDelete}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-white bg-rose-600 hover:bg-rose-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Trash2 className="w-3.5 h-3.5" />
                <span>Hapus Terpilih</span>
              </button>
              <button
                type="button"
                onClick={onClearSelection}
                className="px-3 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-200/70 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                Batal Pilih
              </button>
            </div>
          </div>
        )}

        <div className="px-5 py-3.5 border-b border-slate-100 flex flex-wrap justify-between items-center gap-2">
          <div className="flex items-center gap-2 text-sm">
            <h2 className="font-semibold text-slate-900">Daftar Catatan Kedatangan Klien</h2>
            <span className="text-slate-300" aria-hidden="true">
              ·
            </span>
            <span className="text-xs font-medium text-slate-500">{filterStatusLabel}</span>
          </div>
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onToggleSelectAllVisible}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <CheckSquare className="w-3.5 h-3.5 text-nawasena-600" />
              <span>{allVisibleSelected ? 'Batal Pilih Semua' : 'Pilih Semua'}</span>
            </button>
            <span className="text-xs text-slate-500 font-medium tabular-nums">
              Menampilkan {filteredClients.length} dari {totalCount} data
            </span>
          </div>
        </div>

        <div className="overflow-x-auto max-h-[68vh] overflow-y-auto">
          <table className="w-full text-left border-collapse whitespace-nowrap">
            <thead className="sticky top-0 z-20 bg-slate-50 border-b border-slate-200">
              <tr className="text-[11px] font-semibold text-slate-600 tracking-tight">
                <th className="py-2.5 px-2.5 w-9 bg-slate-50 border-r border-slate-200/70 text-center">
                  <input
                    type="checkbox"
                    checked={allVisibleSelected}
                    onChange={onToggleSelectAllVisible}
                    title="Pilih semua data yang tampil"
                    className="w-3.5 h-3.5 accent-nawasena-600 rounded border-slate-300 cursor-pointer"
                  />
                </th>
                <th className="py-2.5 px-2.5 bg-slate-50 border-r border-slate-200/70 text-center">
                  No
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  No. Administrasi (RM)
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Kategori TAT
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Jenis Perawatan
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Tgl Masuk
                </th>
                <th className="py-2.5 px-2.5 bg-slate-50 border-r border-slate-200/70">
                  Bulan
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Asal Kedatangan
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Nama Lengkap Klien
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  PJ Penjemputan
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Nama Konselor
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Koneksi dengan PJ
                </th>
                <th className="py-2.5 px-3 bg-slate-50 border-r border-slate-200/70">
                  Tgl Kepulangan
                </th>
                <th className="py-2.5 px-2.5 text-center bg-slate-50 border-r border-slate-200/70">
                  23 Hari
                </th>
                <th className="py-2.5 px-2.5 text-center bg-slate-50 border-r border-slate-200/70">
                  Lama Hari
                </th>
                <th className="py-2.5 px-3 text-right sticky right-0 z-30 bg-slate-50 shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.03)]">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-xs">
              {filteredClients.map((c, idx) => {
                const isSelected = selectedIds.has(c.id);
                const lamaHari = c.tgl_pulang
                  ? c.lama_hari || calculateStayDays(c.tgl_masuk, c.tgl_pulang)
                  : calculateStayDays(c.tgl_masuk, '');
                const status23 = get23DaysStatus(lamaHari);
                const fotoCount = Array.isArray(c.foto_tindakan) ? c.foto_tindakan.length : 0;

                return (
                  <tr
                    key={c.id}
                    className={`hover:bg-slate-50 transition-colors ${
                      isSelected ? 'bg-nawasena-50/40' : 'bg-white'
                    }`}
                  >
                    <td className="py-2.5 px-2.5 text-center border-r border-slate-100">
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={(e) => onToggleRow(c.id, e.target.checked)}
                        className="w-3.5 h-3.5 accent-nawasena-600 rounded border-slate-300 cursor-pointer"
                      />
                    </td>
                    <td className="py-2.5 px-2.5 text-center font-medium text-slate-500 border-r border-slate-100 tabular-nums">
                      {idx + 1}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-semibold text-slate-800 border-r border-slate-100 tabular-nums">
                      {c.no_rm || '-'}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-100">
                      <select
                        value={c.kategori_tat || 'Non TAT'}
                        onChange={(e) =>
                          onUpdateInlineField(c.id, 'kategori_tat', e.target.value as KategoriTAT)
                        }
                        className="text-[11px] font-semibold px-2 py-1 rounded-md border border-slate-200 bg-white focus:ring-1 focus:ring-nawasena-500"
                      >
                        <option value="Non TAT">Non TAT</option>
                        <option value="TAT">TAT</option>
                        <option value="TAT Medis">TAT Medis</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-100">
                      <select
                        value={c.jenis_perawatan || 'Rawat Inap'}
                        onChange={(e) =>
                          onUpdateInlineField(
                            c.id,
                            'jenis_perawatan',
                            e.target.value as JenisPerawatan,
                          )
                        }
                        className={`text-[11px] font-semibold px-2 py-1 rounded-md border focus:ring-1 focus:ring-nawasena-500 ${
                          c.jenis_perawatan === 'Rawat Jalan'
                            ? 'border-sky-200 bg-sky-50 text-sky-800'
                            : 'border-teal-200 bg-teal-50 text-teal-800'
                        }`}
                      >
                        <option value="Rawat Inap">Rawat Inap</option>
                        <option value="Rawat Jalan">Rawat Jalan</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 border-r border-slate-100 tabular-nums">
                      {formatDateIndo(c.tgl_masuk)}
                    </td>
                    <td className="py-2.5 px-2.5 text-slate-600 border-r border-slate-100">
                      {c.bulan || '-'}
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 border-r border-slate-100">
                      {c.asal_kedatangan || '-'}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-100">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(c.id)}
                          className="font-semibold text-slate-900 hover:text-nawasena-700 text-left"
                        >
                          {c.nama_klien || '-'}
                        </button>
                        {c.status_pendaftaran === 'RAWAT ULANG' && (
                          <span className="text-[11px] font-semibold text-amber-700">
                            · Ulang
                          </span>
                        )}
                        {fotoCount > 0 && (
                          <span
                            title={`${fotoCount} Foto Tindakan`}
                            className="inline-flex items-center gap-0.5 text-[11px] font-medium text-sky-700 tabular-nums"
                          >
                            <ImageIcon className="w-3 h-3" />
                            {fotoCount}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="py-2.5 px-3 text-slate-700 border-r border-slate-100">
                      {formatPjDisplay(c)}
                    </td>
                    <td className="py-2.5 px-3 font-medium text-slate-800 border-r border-slate-100">
                      {cleanOutAndNormalizeKonselor(c.nama_konselor) || '-'}
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-100">
                      <select
                        value={c.koneksi_pj || 'Belum'}
                        onChange={(e) =>
                          onUpdateInlineField(c.id, 'koneksi_pj', e.target.value as KoneksiPJ)
                        }
                        className={`text-[11px] font-semibold px-2 py-1 rounded-md border ${
                          c.koneksi_pj === 'Terhubung'
                            ? 'border-emerald-200 bg-emerald-50 text-emerald-700'
                            : c.koneksi_pj === 'Terkendala'
                              ? 'border-amber-200 bg-amber-50 text-amber-700'
                              : 'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        <option value="Belum">Belum</option>
                        <option value="Terhubung">Terhubung</option>
                        <option value="Terkendala">Terkendala</option>
                      </select>
                    </td>
                    <td className="py-2.5 px-3 border-r border-slate-100 tabular-nums">
                      {c.tgl_pulang ? (
                        <span className="font-medium text-emerald-700">
                          {formatDateIndo(c.tgl_pulang)}
                        </span>
                      ) : (
                        <span className="font-medium text-amber-700">Masih Dirawat</span>
                      )}
                    </td>
                    <td
                      className="py-2.5 px-2.5 text-center border-r border-slate-100 tabular-nums"
                      title={`Target tanggal 23 hari: ${calculate23DaysDate(c.tgl_masuk)} (Sudah ${lamaHari} hari)`}
                    >
                      <span
                        className={`font-semibold ${
                          status23.isMet ? 'text-emerald-700' : 'text-amber-700'
                        }`}
                      >
                        {status23.text}
                      </span>
                    </td>
                    <td className="py-2.5 px-2.5 text-center font-mono font-semibold text-slate-700 border-r border-slate-100 tabular-nums">
                      {lamaHari} hr
                    </td>
                    <td className="py-2.5 px-3 text-right sticky right-0 bg-white shadow-[-4px_0_6px_-2px_rgba(0,0,0,0.03)]">
                      <div className="inline-flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => onOpenDetail(c.id)}
                          title="Lihat Detail Lengkap"
                          className="p-1.5 text-slate-500 hover:text-nawasena-600 hover:bg-nawasena-50 rounded-md transition-colors"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onOpenEdit(c.id)}
                          title="Edit Data"
                          className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => onRequestDeleteClient(c)}
                          title="Hapus Data"
                          className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {filteredClients.length === 0 && (
          <div className="py-12 px-4 text-center">
            <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto mb-3">
              <FolderOpen className="w-7 h-7" />
            </div>
            <h3 className="text-sm font-semibold text-slate-800">
              {clients.length === 0 ? 'Belum ada data klien' : 'Tidak ada data yang cocok'}
            </h3>
            <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
              {clients.length === 0
                ? 'Tambahkan catatan kedatangan klien baru atau impor dari Google Spreadsheet.'
                : 'Coba ubah kata kunci pencarian atau atur ulang filter di atas.'}
            </p>
            {clients.length === 0 && (
              <button
                type="button"
                onClick={onOpenNewClient}
                className="mt-4 px-4 py-2 text-xs font-semibold text-white bg-nawasena-600 hover:bg-nawasena-700 rounded-lg transition-colors"
              >
                Tambah Catatan Pertama
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
