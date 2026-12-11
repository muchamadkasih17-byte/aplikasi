import React, { useState } from 'react';
import { Edit2, RotateCcw, Trash2, UserPlus, UsersRound } from 'lucide-react';
import { StaffMember, StaffRoles } from '../types';
import { cleanOutText } from '../utils/clientHelpers';

interface StaffSettingsViewProps {
  staffMembers: StaffMember[];
  onSaveStaff: (member: StaffMember, isEdit: boolean) => void;
  onToggleRole: (id: string, roleKey: keyof StaffRoles, checked: boolean) => void;
  onRequestDeleteStaff: (member: StaffMember) => void;
  onResetDefault: () => void;
  onNotify: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function StaffSettingsView({
  staffMembers,
  onSaveStaff,
  onToggleRole,
  onRequestDeleteStaff,
  onResetDefault,
  onNotify,
}: StaffSettingsViewProps) {
  const [editId, setEditId] = useState('');
  const [name, setName] = useState('');
  const [roleKonselor, setRoleKonselor] = useState(true);
  const [rolePj, setRolePj] = useState(true);
  const [roleAsst, setRoleAsst] = useState(true);
  const [roleFilter, setRoleFilter] = useState<'ALL' | keyof StaffRoles>('ALL');

  const resetForm = () => {
    setEditId('');
    setName('');
    setRoleKonselor(true);
    setRolePj(true);
    setRoleAsst(true);
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = cleanOutText(name);
    if (!cleaned) {
      onNotify('Nama karyawan wajib diisi.', 'error');
      return;
    }
    if (!roleKonselor && !rolePj && !roleAsst) {
      onNotify('Pilih minimal satu peran untuk karyawan.', 'error');
      return;
    }

    if (editId) {
      const existing = staffMembers.find((s) => s.id === editId);
      onSaveStaff(
        {
          id: editId,
          ownerId: existing?.ownerId,
          name: cleaned,
          roles: { konselor: roleKonselor, pj: rolePj, asst: roleAsst },
        },
        true,
      );
    } else {
      const duplicate = staffMembers.find(
        (s) => s.name.toLowerCase() === cleaned.toLowerCase(),
      );
      if (duplicate) {
        onSaveStaff(
          {
            ...duplicate,
            roles: {
              konselor: duplicate.roles.konselor || roleKonselor,
              pj: duplicate.roles.pj || rolePj,
              asst: duplicate.roles.asst || roleAsst,
            },
          },
          true,
        );
      } else {
        onSaveStaff(
          {
            id: `stf-${Date.now()}`,
            name: cleaned,
            roles: { konselor: roleKonselor, pj: rolePj, asst: roleAsst },
          },
          false,
        );
      }
    }
    resetForm();
  };

  const handleStartEdit = (member: StaffMember) => {
    setEditId(member.id);
    setName(member.name);
    setRoleKonselor(Boolean(member.roles?.konselor));
    setRolePj(Boolean(member.roles?.pj));
    setRoleAsst(Boolean(member.roles?.asst));
  };

  const filtered = staffMembers.filter((s) => {
    if (roleFilter === 'ALL') return true;
    return Boolean(s.roles && s.roles[roleFilter]);
  });

  return (
    <div className="space-y-5">
      <div className="bg-white p-5 rounded-xl border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-lg bg-nawasena-50 text-nawasena-600 flex items-center justify-center shrink-0">
            <UsersRound className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-bold text-slate-900">
              Pengaturan Data Karyawan &amp; Tim Rehabilitasi
            </h2>
            <p className="text-xs text-slate-500">
              Kelola daftar nama karyawan yang berperan sebagai <b>Konselor</b>,{' '}
              <b>PJ Penjemput</b>, maupun <b>Asisten Konselor</b> di dalam sistem.
            </p>
          </div>
        </div>
        <button
          type="button"
          onClick={() => {
            onResetDefault();
            resetForm();
          }}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          <span>Reset Daftar Default</span>
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Form */}
        <div className="bg-white p-5 rounded-xl border border-slate-200 space-y-4 h-fit">
          <div className="border-b border-slate-100 pb-3">
            <h3 className="text-sm font-bold text-slate-900">
              {editId ? `Edit Karyawan: ${name}` : 'Tambah Karyawan Baru'}
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Karyawan yang ditambahkan akan langsung muncul di formulir kedatangan &amp; filter.
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-1">
                Nama Lengkap Karyawan *
              </label>
              <input
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Contoh: Ahmad Hidayat"
                className="w-full px-3.5 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-nawasena-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Peran / Jabatan dalam Sistem *
              </label>
              <div className="space-y-2">
                <label className="flex items-center gap-2.5 p-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={roleKonselor}
                    onChange={(e) => setRoleKonselor(e.target.checked)}
                    className="w-4 h-4 accent-nawasena-600 rounded"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-slate-800">Konselor</span>
                    <span className="block text-[11px] text-slate-500">
                      Muncul di pilihan Nama Konselor &amp; rekap bulanan
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={rolePj}
                    onChange={(e) => setRolePj(e.target.checked)}
                    className="w-4 h-4 accent-nawasena-600 rounded"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-slate-800">
                      PJ Penjemput
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Muncul di pilihan PJ Penjemputan 1 &amp; 2
                    </span>
                  </div>
                </label>

                <label className="flex items-center gap-2.5 p-2.5 border border-slate-200 rounded-lg cursor-pointer hover:bg-slate-50">
                  <input
                    type="checkbox"
                    checked={roleAsst}
                    onChange={(e) => setRoleAsst(e.target.checked)}
                    className="w-4 h-4 accent-nawasena-600 rounded"
                  />
                  <div>
                    <span className="block text-xs font-semibold text-slate-800">
                      Asisten Konselor
                    </span>
                    <span className="block text-[11px] text-slate-500">
                      Muncul di pilihan Asst. Konselor pendamping
                    </span>
                  </div>
                </label>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                type="submit"
                className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 text-xs font-semibold text-white bg-nawasena-600 hover:bg-nawasena-700 rounded-lg transition-colors whitespace-nowrap"
              >
                <UserPlus className="w-4 h-4" />
                <span>{editId ? 'Simpan Perubahan' : 'Simpan Karyawan'}</span>
              </button>
              {editId && (
                <button
                  type="button"
                  onClick={resetForm}
                  className="px-3.5 py-2.5 text-xs font-medium text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors"
                >
                  Batal
                </button>
              )}
            </div>
          </form>
        </div>

        {/* Table */}
        <div className="lg:col-span-2 bg-white rounded-xl border border-slate-200 overflow-hidden">
          <div className="px-5 py-4 border-b border-slate-100 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
            <div>
              <h3 className="text-sm font-bold text-slate-900">Daftar Karyawan Terdaftar</h3>
              <p className="text-xs text-slate-500 tabular-nums">
                Menampilkan {filtered.length} dari {staffMembers.length} karyawan terdaftar
              </p>
            </div>
            <select
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value as 'ALL' | keyof StaffRoles)}
              className="text-xs border border-slate-300 rounded-lg px-3 py-2 bg-white focus:outline-none focus:ring-2 focus:ring-nawasena-500"
            >
              <option value="ALL">Semua Peran</option>
              <option value="konselor">Peran: Konselor</option>
              <option value="pj">Peran: PJ Penjemput</option>
              <option value="asst">Peran: Asisten Konselor</option>
            </select>
          </div>

          <div className="overflow-x-auto max-h-[60vh] overflow-y-auto">
            <table className="w-full text-left border-collapse whitespace-nowrap text-xs">
              <thead className="sticky top-0 z-10 bg-slate-50 border-b border-slate-200 text-[11px] font-semibold text-slate-600">
                <tr>
                  <th className="py-3 px-4 text-center w-12">No</th>
                  <th className="py-3 px-4">Nama Karyawan</th>
                  <th className="py-3 px-4 text-center">Konselor</th>
                  <th className="py-3 px-4 text-center">PJ Penjemput</th>
                  <th className="py-3 px-4 text-center">Asisten Konselor</th>
                  <th className="py-3 px-4 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filtered.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-slate-500">
                      Belum ada karyawan pada kategori peran ini.
                    </td>
                  </tr>
                ) : (
                  filtered.map((s, idx) => (
                    <tr key={s.id} className="hover:bg-slate-50 transition-colors">
                      <td className="py-2.5 px-4 text-center font-medium text-slate-500 tabular-nums">
                        {idx + 1}
                      </td>
                      <td className="py-2.5 px-4 font-semibold text-slate-900">{s.name}</td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(s.roles?.konselor)}
                          onChange={(e) => onToggleRole(s.id, 'konselor', e.target.checked)}
                          className="w-4 h-4 accent-nawasena-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(s.roles?.pj)}
                          onChange={(e) => onToggleRole(s.id, 'pj', e.target.checked)}
                          className="w-4 h-4 accent-nawasena-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-center">
                        <input
                          type="checkbox"
                          checked={Boolean(s.roles?.asst)}
                          onChange={(e) => onToggleRole(s.id, 'asst', e.target.checked)}
                          className="w-4 h-4 accent-nawasena-600 rounded cursor-pointer"
                        />
                      </td>
                      <td className="py-2.5 px-4 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() => handleStartEdit(s)}
                            title="Edit Karyawan"
                            className="p-1.5 text-slate-500 hover:text-amber-600 hover:bg-amber-50 rounded-md transition-colors"
                          >
                            <Edit2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => onRequestDeleteStaff(s)}
                            title="Hapus Karyawan"
                            className="p-1.5 text-slate-500 hover:text-rose-600 hover:bg-rose-50 rounded-md transition-colors"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
