import { useCallback, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, User } from 'firebase/auth';
import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import {
  BarChart3,
  ClipboardList,
  Cloud,
  Download,
  FileSpreadsheet,
  HeartHandshake,
  LogIn,
  LogOut,
  MapPin,
  Settings,
  Table as TableIcon,
  UserPlus,
} from 'lucide-react';
import {
  ADMIN_EMAIL,
  auth,
  db,
  handleFirestoreError,
  OperationType,
  signInWithGoogle,
  signOutGoogle,
} from './firebase';
import {
  ClientRecord,
  DEFAULT_SAMPLE_DATA,
  DEFAULT_STAFF_DATA,
  JenisPerawatan,
  KategoriTAT,
  KoneksiPJ,
  MainView,
  StaffMember,
  StaffRoles,
  StatusFilter,
  ToastItem,
  WorkspaceSettings,
} from './types';
import {
  buildSpreadsheetRowsMatrix,
  cleanOutAndNormalizeKonselor,
  downloadMatrixAsCSV,
  parseDelimitedText,
  parseSheetRowsToClients,
  sanitizeClientForFirestore,
  sanitizeStaffForFirestore,
} from './utils/clientHelpers';
import { ClientTableView } from './components/ClientTableView';
import { MonthlySummaryView } from './components/MonthlySummaryView';
import { OriginSummaryView } from './components/OriginSummaryView';
import { SpreadsheetView } from './components/SpreadsheetView';
import { StaffSettingsView } from './components/StaffSettingsView';
import { ClientFormModal } from './components/ClientFormModal';
import { ClientDetailModal } from './components/ClientDetailModal';
import { DeleteConfirmModal } from './components/DeleteConfirmModal';
import { SheetSyncModal } from './components/SheetSyncModal';
import { ToastContainer } from './components/ToastContainer';

const STORAGE_KEY = 'nawasena_rehab_clients_v1';
const STAFF_STORAGE_KEY = 'nawasena_rehab_staff_v1';
const SETTINGS_STORAGE_KEY = 'nawasena_rehab_settings_v1';

const DEFAULT_SETTINGS: WorkspaceSettings = {
  sheetUrl: '',
  sheetTab: '',
  webhookUrl: '',
  driveFolderUrl: '',
  lastSyncAt: '',
};

type DeleteTarget =
  | { kind: 'client'; client: ClientRecord }
  | { kind: 'bulk'; ids: string[] }
  | { kind: 'staff'; staff: StaffMember }
  | null;

function loadLocalClients(): ClientRecord[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to sample data
  }
  return DEFAULT_SAMPLE_DATA;
}

function loadLocalStaff(): StaffMember[] {
  try {
    const raw = localStorage.getItem(STAFF_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) return parsed;
    }
  } catch {
    // Fallback to default staff
  }
  return DEFAULT_STAFF_DATA;
}

function loadLocalSettings(): WorkspaceSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return { ...DEFAULT_SETTINGS, ...parsed };
      }
    }
  } catch {
    // Ignore
  }
  return DEFAULT_SETTINGS;
}

export default function App() {
  const [authReady, setAuthReady] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [isLoadingCloud, setIsLoadingCloud] = useState(false);

  const [clients, setClients] = useState<ClientRecord[]>(() => loadLocalClients());
  const [staffMembers, setStaffMembers] = useState<StaffMember[]>(() => loadLocalStaff());
  const [settings, setSettings] = useState<WorkspaceSettings>(() => loadLocalSettings());

  const [activeView, setActiveView] = useState<MainView>('kedatangan');
  const [filterStatus, setFilterStatus] = useState<StatusFilter>('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [filterKonselor, setFilterKonselor] = useState('');
  const [filterTat, setFilterTat] = useState('');
  const [filterPerawatan, setFilterPerawatan] = useState('');
  const [filterPj, setFilterPj] = useState('');
  const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());

  const [formOpen, setFormOpen] = useState(false);
  const [editingClient, setEditingClient] = useState<ClientRecord | null>(null);
  const [detailClientId, setDetailClientId] = useState<string | null>(null);
  const [sheetSyncOpen, setSheetSyncOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<DeleteTarget>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const isCloudActive = Boolean(authReady && user && user.emailVerified);
  const isAdminUser = Boolean(
    user?.emailVerified && user?.email?.toLowerCase() === ADMIN_EMAIL.toLowerCase(),
  );

  const notify = useCallback((message: string, type: ToastItem['type'] = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3400);
  }, []);

  // Persist local mirror when not signed in
  useEffect(() => {
    if (!isCloudActive) {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(clients));
      } catch {
        // Ignore storage quota errors
      }
    }
  }, [clients, isCloudActive]);

  useEffect(() => {
    if (!isCloudActive) {
      try {
        localStorage.setItem(STAFF_STORAGE_KEY, JSON.stringify(staffMembers));
      } catch {
        // Ignore
      }
    }
  }, [staffMembers, isCloudActive]);

  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore
    }
  }, [settings]);

  // Auth listener
  useEffect(() => {
    const unsub = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
      setAuthReady(true);
    });
    return unsub;
  }, []);

  // Load Firestore data once authenticated
  useEffect(() => {
    if (!authReady || !user || !user.emailVerified) return;

    let cancelled = false;
    const loadCloudWorkspace = async () => {
      setIsLoadingCloud(true);
      try {
        const clientsQuery = isAdminUser
          ? query(collection(db, 'clients'), limit(500))
          : query(collection(db, 'clients'), where('ownerId', '==', user.uid), limit(500));

        const staffQuery = isAdminUser
          ? query(collection(db, 'staff_members'), limit(200))
          : query(collection(db, 'staff_members'), where('ownerId', '==', user.uid), limit(200));

        const [clientsSnap, staffSnap, settingsSnap] = await Promise.all([
          getDocs(clientsQuery).catch((err) => handleFirestoreError(err, OperationType.LIST, 'clients')),
          getDocs(staffQuery).catch((err) =>
            handleFirestoreError(err, OperationType.LIST, 'staff_members'),
          ),
          getDoc(doc(db, 'workspace_settings', user.uid)).catch((err) =>
            handleFirestoreError(err, OperationType.GET, `workspace_settings/${user.uid}`),
          ),
        ]);

        if (cancelled) return;

        const cloudClients: ClientRecord[] = clientsSnap.docs.map((d) => ({
          ...(d.data() as Omit<ClientRecord, 'id'>),
          id: d.id,
        }));
        const cloudStaff: StaffMember[] = staffSnap.docs.map((d) => ({
          ...(d.data() as Omit<StaffMember, 'id'>),
          id: d.id,
        }));

        setClients(cloudClients);
        if (cloudStaff.length > 0) {
          setStaffMembers(cloudStaff);
        } else {
          setStaffMembers(DEFAULT_STAFF_DATA);
        }

        if (settingsSnap.exists()) {
          const data = settingsSnap.data() as Partial<WorkspaceSettings>;
          setSettings((prev) => ({
            ...prev,
            sheetUrl: data.sheetUrl || '',
            sheetTab: data.sheetTab || '',
            webhookUrl: data.webhookUrl || '',
            driveFolderUrl: data.driveFolderUrl || '',
            lastSyncAt: data.lastSyncAt || '',
          }));
        }
      } catch (err) {
        if (!cancelled) {
          notify(
            err instanceof Error ? err.message : 'Gagal memuat data dari Firestore.',
            'error',
          );
        }
      } finally {
        if (!cancelled) setIsLoadingCloud(false);
      }
    };

    void loadCloudWorkspace();
    return () => {
      cancelled = true;
    };
  }, [authReady, user, isAdminUser, notify]);

  const konselorOptions = useMemo(
    () => staffMembers.filter((s) => s.roles?.konselor).map((s) => s.name),
    [staffMembers],
  );
  const pjOptions = useMemo(
    () => staffMembers.filter((s) => s.roles?.pj).map((s) => s.name),
    [staffMembers],
  );
  const asstOptions = useMemo(
    () => staffMembers.filter((s) => s.roles?.asst).map((s) => s.name),
    [staffMembers],
  );

  const filteredClients = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return clients.filter((c) => {
      const isPulang = Boolean(c.tgl_pulang);
      if (filterStatus === 'DIRAWAT' && isPulang) return false;
      if (filterStatus === 'PULANG' && !isPulang) return false;

      if (filterKonselor && cleanOutAndNormalizeKonselor(c.nama_konselor) !== filterKonselor) {
        return false;
      }
      if (filterTat && (c.kategori_tat || 'Non TAT') !== filterTat) {
        return false;
      }
      if (filterPerawatan && (c.jenis_perawatan || 'Rawat Inap') !== filterPerawatan) {
        return false;
      }
      if (filterPj && (c.koneksi_pj || 'Belum') !== filterPj) return false;

      if (q) {
        const tatLower = String(c.kategori_tat || 'Non TAT').toLowerCase();
        if (q === 'tat' || q === 'non tat' || q === 'tat medis') {
          if (tatLower === q) return true;
        }
        const haystack = [
          c.no_2,
          c.no_rm,
          q === 'tat' ? '' : c.kategori_tat,
          c.nomor_rekom,
          c.jenis_perawatan,
          c.nama_klien,
          c.nama_konselor,
          c.asst_konselor,
          c.asal_kedatangan,
          c.sumber_biaya,
          c.pj_penjemputan,
          c.pj_penjemputan_2,
          c.nik,
          c.no_hp,
          c.kabupaten_kota,
        ]
          .map((v) => String(v || '').toLowerCase())
          .join(' ');
        if (!haystack.includes(q)) return false;
      }
      return true;
    });
  }, [clients, filterStatus, filterKonselor, filterTat, filterPerawatan, filterPj, searchQuery]);

  const detailClient = useMemo(
    () => clients.find((c) => c.id === detailClientId) || null,
    [clients, detailClientId],
  );

  const handleSignIn = async () => {
    try {
      await signInWithGoogle();
      notify('Berhasil masuk dengan akun Google.', 'success');
    } catch {
      notify('Login Google dibatalkan atau gagal.', 'error');
    }
  };

  const handleSignOut = async () => {
    try {
      await signOutGoogle();
      setClients(loadLocalClients());
      setStaffMembers(loadLocalStaff());
      notify('Berhasil keluar dari akun Google.', 'info');
    } catch {
      notify('Gagal keluar dari akun.', 'error');
    }
  };

  const handleLoadSampleToCloud = async () => {
    if (!isCloudActive || !user) return;
    try {
      const batch = writeBatch(db);
      DEFAULT_SAMPLE_DATA.forEach((c) => {
        const docRef = doc(db, 'clients', `${c.id}-${user.uid.slice(0, 6)}`);
        batch.set(docRef, {
          ...sanitizeClientForFirestore(c, user.uid),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      DEFAULT_STAFF_DATA.forEach((s) => {
        const docRef = doc(db, 'staff_members', `${s.id}-${user.uid.slice(0, 6)}`);
        batch.set(docRef, {
          ...sanitizeStaffForFirestore(s, user.uid),
          createdAt: serverTimestamp(),
          updatedAt: serverTimestamp(),
        });
      });
      await batch.commit().catch((err) =>
        handleFirestoreError(err, OperationType.WRITE, 'clients/seed'),
      );

      setClients(
        DEFAULT_SAMPLE_DATA.map((c) => ({
          ...c,
          id: `${c.id}-${user.uid.slice(0, 6)}`,
          ownerId: user.uid,
        })),
      );
      setStaffMembers(
        DEFAULT_STAFF_DATA.map((s) => ({
          ...s,
          id: `${s.id}-${user.uid.slice(0, 6)}`,
          ownerId: user.uid,
        })),
      );
      notify('Data contoh berhasil dimuat ke database cloud.', 'success');
    } catch (err) {
      notify(err instanceof Error ? err.message : 'Gagal memuat data contoh.', 'error');
    }
  };

  const autoPushClientRowIfConfigured = async (client: ClientRecord) => {
    const webhookUrl = settings.webhookUrl.trim();
    if (!webhookUrl) return;
    try {
      const matrix = buildSpreadsheetRowsMatrix([client]);
      await fetch(webhookUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'append', rows: [matrix[1]] }),
      });
    } catch {
      // Ignore silent background webhook failure
    }
  };

  const handleSaveClient = async (record: ClientRecord, isEdit: boolean) => {
    const existsInCloud = Boolean(record.ownerId);
    const savedRecord: ClientRecord = {
      ...record,
      ownerId: record.ownerId || user?.uid,
    };

    if (isCloudActive && user) {
      const targetOwnerId = record.ownerId || user.uid;
      const docId = record.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      const payload = sanitizeClientForFirestore(record, targetOwnerId);

      try {
        if (isEdit && existsInCloud) {
          const updatePayload = { ...payload };
          delete updatePayload.ownerId;
          await updateDoc(doc(db, 'clients', docId), {
            ...updatePayload,
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `clients/${docId}`));
        } else {
          await setDoc(doc(db, 'clients', docId), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) => handleFirestoreError(err, OperationType.CREATE, `clients/${docId}`));
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal menyimpan ke database.', 'error');
        return;
      }
    }

    setClients((prev) => {
      if (isEdit) {
        return prev.map((item) => (item.id === record.id ? savedRecord : item));
      }
      return [...prev, savedRecord];
    });

    setFormOpen(false);
    setEditingClient(null);
    notify(
      isEdit
        ? `Data klien "${record.nama_klien}" berhasil diperbarui.`
        : `Catatan kedatangan "${record.nama_klien}" berhasil disimpan.`,
      'success',
    );
    void autoPushClientRowIfConfigured(savedRecord);
  };

  const handleInlineFieldUpdate = async (
    id: string,
    field: 'kategori_tat' | 'jenis_perawatan' | 'koneksi_pj',
    value: KategoriTAT | JenisPerawatan | KoneksiPJ,
  ) => {
    if (isCloudActive && user) {
      try {
        await updateDoc(doc(db, 'clients', id), {
          [field]: value,
          updatedAt: serverTimestamp(),
        }).catch((err) => handleFirestoreError(err, OperationType.UPDATE, `clients/${id}`));
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal memperbarui kolom.', 'error');
        return;
      }
    }

    setClients((prev) => prev.map((c) => (c.id === id ? { ...c, [field]: value } : c)));
    notify('Perubahan berhasil disimpan.', 'success');
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;

    if (deleteTarget.kind === 'client') {
      const targetId = deleteTarget.client.id;
      if (isCloudActive && user) {
        try {
          await deleteDoc(doc(db, 'clients', targetId)).catch((err) =>
            handleFirestoreError(err, OperationType.DELETE, `clients/${targetId}`),
          );
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Gagal menghapus data.', 'error');
          return;
        }
      }
      setClients((prev) => prev.filter((c) => c.id !== targetId));
      setSelectedIds((prev) => {
        const next = new Set(prev);
        next.delete(targetId);
        return next;
      });
      notify('Data klien berhasil dihapus.', 'success');
    } else if (deleteTarget.kind === 'bulk') {
      const idsToDelete = deleteTarget.ids;
      if (isCloudActive && user) {
        try {
          const batch = writeBatch(db);
          idsToDelete.forEach((id) => batch.delete(doc(db, 'clients', id)));
          await batch.commit().catch((err) =>
            handleFirestoreError(err, OperationType.DELETE, 'clients/bulk'),
          );
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Gagal menghapus data terpilih.', 'error');
          return;
        }
      }
      const idSet = new Set(idsToDelete);
      setClients((prev) => prev.filter((c) => !idSet.has(c.id)));
      setSelectedIds(new Set());
      notify(`${idsToDelete.length} data klien berhasil dihapus.`, 'success');
    } else if (deleteTarget.kind === 'staff') {
      const staffId = deleteTarget.staff.id;
      if (isCloudActive && user && deleteTarget.staff.ownerId) {
        try {
          await deleteDoc(doc(db, 'staff_members', staffId)).catch((err) =>
            handleFirestoreError(err, OperationType.DELETE, `staff_members/${staffId}`),
          );
        } catch (err) {
          notify(err instanceof Error ? err.message : 'Gagal menghapus karyawan.', 'error');
          return;
        }
      }
      setStaffMembers((prev) => prev.filter((s) => s.id !== staffId));
      notify(`Karyawan "${deleteTarget.staff.name}" berhasil dihapus.`, 'success');
    }

    setDeleteTarget(null);
  };

  const handleSaveStaff = async (member: StaffMember, isEdit: boolean) => {
    const existsInCloud = Boolean(member.ownerId);
    const savedMember: StaffMember = {
      ...member,
      ownerId: member.ownerId || user?.uid,
    };

    if (isCloudActive && user) {
      const targetOwnerId = member.ownerId || user.uid;
      const staffId = member.id.replace(/[^a-zA-Z0-9_-]/g, '-');
      const payload = sanitizeStaffForFirestore(member, targetOwnerId);

      try {
        if (isEdit && existsInCloud) {
          await updateDoc(doc(db, 'staff_members', staffId), {
            name: payload.name,
            roles: payload.roles,
            updatedAt: serverTimestamp(),
          }).catch((err) =>
            handleFirestoreError(err, OperationType.UPDATE, `staff_members/${staffId}`),
          );
        } else {
          await setDoc(doc(db, 'staff_members', staffId), {
            ...payload,
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) =>
            handleFirestoreError(err, OperationType.CREATE, `staff_members/${staffId}`),
          );
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal menyimpan karyawan.', 'error');
        return;
      }
    }

    setStaffMembers((prev) => {
      const exists = prev.some((s) => s.id === member.id);
      if (exists) return prev.map((s) => (s.id === member.id ? savedMember : s));
      return [...prev, savedMember];
    });
    notify(
      isEdit
        ? `Data karyawan "${member.name}" berhasil diperbarui.`
        : `Karyawan "${member.name}" berhasil ditambahkan ke sistem.`,
      'success',
    );
  };

  const handleToggleStaffRole = async (
    id: string,
    roleKey: keyof StaffRoles,
    checked: boolean,
  ) => {
    const target = staffMembers.find((s) => s.id === id);
    if (!target) return;
    const updatedRoles = { ...target.roles, [roleKey]: checked };
    const existsInCloud = Boolean(target.ownerId);

    if (isCloudActive && user) {
      try {
        if (existsInCloud) {
          await updateDoc(doc(db, 'staff_members', id), {
            roles: {
              konselor: Boolean(updatedRoles.konselor),
              pj: Boolean(updatedRoles.pj),
              asst: Boolean(updatedRoles.asst),
            },
            updatedAt: serverTimestamp(),
          }).catch((err) =>
            handleFirestoreError(err, OperationType.UPDATE, `staff_members/${id}`),
          );
        } else {
          await setDoc(doc(db, 'staff_members', id), {
            ...sanitizeStaffForFirestore({ ...target, roles: updatedRoles }, user.uid),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          }).catch((err) =>
            handleFirestoreError(err, OperationType.CREATE, `staff_members/${id}`),
          );
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal memperbarui peran.', 'error');
        return;
      }
    }

    setStaffMembers((prev) =>
      prev.map((s) =>
        s.id === id ? { ...s, roles: updatedRoles, ownerId: s.ownerId || user?.uid } : s,
      ),
    );
    notify(`Peran ${roleKey.toUpperCase()} untuk "${target.name}" diperbarui.`, 'success');
  };

  const handleResetDefaultStaff = async () => {
    if (isCloudActive && user) {
      try {
        const batch = writeBatch(db);
        staffMembers
          .filter((s) => Boolean(s.ownerId))
          .forEach((s) => batch.delete(doc(db, 'staff_members', s.id)));
        DEFAULT_STAFF_DATA.forEach((s) => {
          const docId = `${s.id}-${user.uid.slice(0, 6)}`;
          batch.set(doc(db, 'staff_members', docId), {
            ...sanitizeStaffForFirestore(s, user.uid),
            createdAt: serverTimestamp(),
            updatedAt: serverTimestamp(),
          });
        });
        await batch.commit().catch((err) =>
          handleFirestoreError(err, OperationType.WRITE, 'staff_members/reset'),
        );
        setStaffMembers(
          DEFAULT_STAFF_DATA.map((s) => ({
            ...s,
            id: `${s.id}-${user.uid.slice(0, 6)}`,
            ownerId: user.uid,
          })),
        );
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal reset daftar karyawan.', 'error');
        return;
      }
    } else {
      setStaffMembers(DEFAULT_STAFF_DATA);
    }
    notify('Daftar karyawan dikembalikan ke pengaturan awal.', 'success');
  };

  const handleSaveSettings = async (next: WorkspaceSettings) => {
    setSettings(next);
    if (isCloudActive && user) {
      try {
        await setDoc(doc(db, 'workspace_settings', user.uid), {
          ownerId: user.uid,
          sheetUrl: next.sheetUrl.slice(0, 500),
          sheetTab: next.sheetTab.slice(0, 120),
          webhookUrl: next.webhookUrl.slice(0, 500),
          driveFolderUrl: next.driveFolderUrl.slice(0, 500),
          lastSyncAt: (next.lastSyncAt || '').slice(0, 64),
          updatedAt: serverTimestamp(),
        }).catch((err) =>
          handleFirestoreError(err, OperationType.WRITE, `workspace_settings/${user.uid}`),
        );
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal menyimpan pengaturan.', 'error');
      }
    }
  };

  const handleApplyImport = async (
    importedList: ClientRecord[],
    mode: 'replace' | 'append',
  ) => {
    if (!importedList || importedList.length === 0) {
      notify('Tidak ditemukan baris data valid untuk diimpor.', 'error');
      return;
    }

    const syncTime = new Date().toLocaleTimeString('id-ID');

    if (isCloudActive && user) {
      try {
        const chunks: ClientRecord[][] = [];
        for (let i = 0; i < importedList.length; i += 250) {
          chunks.push(importedList.slice(i, i + 250));
        }

        if (mode === 'replace' && clients.length > 0) {
          for (let i = 0; i < clients.length; i += 400) {
            const delBatch = writeBatch(db);
            clients.slice(i, i + 400).forEach((c) => delBatch.delete(doc(db, 'clients', c.id)));
            await delBatch.commit().catch((err) =>
              handleFirestoreError(err, OperationType.DELETE, 'clients/import-replace'),
            );
          }
        }

        for (const chunk of chunks) {
          const addBatch = writeBatch(db);
          chunk.forEach((c) => {
            const docId = c.id.replace(/[^a-zA-Z0-9_-]/g, '-');
            addBatch.set(doc(db, 'clients', docId), {
              ...sanitizeClientForFirestore(c, user.uid),
              createdAt: serverTimestamp(),
              updatedAt: serverTimestamp(),
            });
          });
          await addBatch.commit().catch((err) =>
            handleFirestoreError(err, OperationType.WRITE, 'clients/import'),
          );
        }
      } catch (err) {
        notify(err instanceof Error ? err.message : 'Gagal menyimpan hasil impor.', 'error');
        return;
      }
    }

    setClients((prev) => (mode === 'append' ? [...prev, ...importedList] : importedList));
    void handleSaveSettings({ ...settings, lastSyncAt: syncTime });
    notify(`Berhasil memuat ${importedList.length} data klien.`, 'success');
  };

  const handleQuickReloadSheet = async () => {
    const rawUrl = settings.sheetUrl.trim();
    if (!rawUrl) {
      setSheetSyncOpen(true);
      return;
    }
    const match = rawUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      notify('Format link Google Spreadsheet tidak valid.', 'error');
      return;
    }
    const queryParam = settings.sheetTab
      ? `&sheet=${encodeURIComponent(settings.sheetTab)}`
      : '';
    const exportCsvUrl = `https://docs.google.com/spreadsheets/d/${match[1]}/gviz/tq?tqx=out:csv${queryParam}`;
    try {
      const resp = await fetch(exportCsvUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const csvText = await resp.text();
      const parsed = parseSheetRowsToClients(parseDelimitedText(csvText, ','));
      await handleApplyImport(parsed, 'replace');
    } catch {
      notify(
        'Tidak dapat menarik langsung (pastikan akses publik/Viewer atau gunakan upload CSV).',
        'error',
      );
    }
  };

  const handleExportAll = () => {
    const matrix = buildSpreadsheetRowsMatrix(clients);
    downloadMatrixAsCSV(
      matrix,
      `Data_Klien_Nawasena_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    notify('File CSV berhasil diunduh.', 'success');
  };

  const handleExportSelected = () => {
    const selectedList = clients.filter((c) => selectedIds.has(c.id));
    if (selectedList.length === 0) return;
    const matrix = buildSpreadsheetRowsMatrix(selectedList);
    downloadMatrixAsCSV(
      matrix,
      `Data_Klien_Terpilih_${new Date().toISOString().slice(0, 10)}.csv`,
    );
    notify(`${selectedList.length} data terpilih berhasil diunduh.`, 'success');
  };

  const deleteModalText =
    deleteTarget?.kind === 'client'
      ? `Hapus catatan klien "${deleteTarget.client.nama_klien}" (${deleteTarget.client.no_rm})? Data yang dihapus tidak dapat dikembalikan.`
      : deleteTarget?.kind === 'bulk'
        ? `Hapus ${deleteTarget.ids.length} data klien yang dipilih secara permanen?`
        : deleteTarget?.kind === 'staff'
          ? `Hapus karyawan "${deleteTarget.staff.name}" dari daftar sistem?`
          : '';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-800">
      <ToastContainer toasts={toasts} />

      {/* Top Navigation Bar */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
          {/* Zone 1: Brand Title */}
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-nawasena-700 flex items-center justify-center text-white shrink-0">
              <HeartHandshake className="w-5 h-5" />
            </div>
            <h1 className="text-sm sm:text-base font-bold text-slate-900 truncate">
              Yayasan Rehabilitasi Nawasena Arsa Indonesia
            </h1>
          </div>

          {/* Zone 2 & 3: Actions */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setSheetSyncOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-emerald-700 bg-emerald-50 border border-emerald-200 rounded-lg hover:bg-emerald-100 transition-colors whitespace-nowrap shrink-0"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
              <span className="hidden md:inline">Sinkron Spreadsheet</span>
            </button>

            <button
              type="button"
              onClick={handleExportAll}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-white border border-slate-300 rounded-lg hover:bg-slate-50 transition-colors whitespace-nowrap shrink-0"
            >
              <Download className="w-4 h-4 text-slate-500" />
              <span className="hidden lg:inline">Unduh Excel (CSV)</span>
            </button>

            {isCloudActive && user ? (
              <button
                type="button"
                onClick={handleSignOut}
                title={`Masuk sebagai ${user.email || 'Pengguna'} — Klik untuk keluar`}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-lg transition-colors whitespace-nowrap shrink-0"
              >
                <Cloud className="w-3.5 h-3.5 text-nawasena-600" />
                <span className="hidden sm:inline max-w-[140px] truncate">
                  {user.displayName || user.email}
                </span>
                <LogOut className="w-3.5 h-3.5 text-slate-500" />
              </button>
            ) : (
              <button
                type="button"
                onClick={handleSignIn}
                className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-semibold text-nawasena-700 bg-nawasena-50 border border-nawasena-500/30 rounded-lg hover:bg-nawasena-100 transition-colors whitespace-nowrap shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Masuk Google</span>
              </button>
            )}

            <button
              type="button"
              onClick={() => {
                setEditingClient(null);
                setFormOpen(true);
              }}
              className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 text-xs sm:text-sm font-semibold text-white bg-nawasena-600 rounded-lg hover:bg-nawasena-700 transition-colors whitespace-nowrap shrink-0"
            >
              <UserPlus className="w-4 h-4" />
              <span>Catatan Kedatangan</span>
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        {/* Cloud / Local Workspace Info Banner */}
        {!isCloudActive && authReady && (
          <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="text-slate-600">
              <span className="font-semibold text-slate-800">Mode Penyimpanan Lokal Aktif</span>
              <span className="mx-2 text-slate-300">·</span>
              <span>
                Masuk dengan akun Google untuk menyimpan dan menyinkronkan data rekam medis ke
                database cloud.
              </span>
            </div>
            <button
              type="button"
              onClick={handleSignIn}
              className="px-3 py-1.5 text-xs font-semibold text-white bg-nawasena-600 hover:bg-nawasena-700 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Masuk dengan Google
            </button>
          </div>
        )}

        {isCloudActive && !isLoadingCloud && clients.length === 0 && (
          <div className="bg-white px-4 py-3 rounded-xl border border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 text-xs">
            <div className="text-slate-600">
              Database cloud Anda masih kosong. Anda dapat langsung menambahkan klien baru, menarik
              data dari Google Sheet, atau memuat data contoh.
            </div>
            <button
              type="button"
              onClick={handleLoadSampleToCloud}
              className="px-3 py-1.5 text-xs font-semibold text-nawasena-700 bg-nawasena-50 hover:bg-nawasena-100 rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              Muat 3 Data Contoh
            </button>
          </div>
        )}

        {/* Navigation Toolbar */}
        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3">
          <div className="bg-white p-1 rounded-xl border border-slate-200 inline-flex flex-wrap gap-1">
            {(
              [
                ['kedatangan', 'Data Klien & Kedatangan', ClipboardList],
                ['bulanan', 'Jumlah Klien per Bulan', BarChart3],
                ['asal', 'Asal Kedatangan', MapPin],
                ['spreadsheet', 'Tampilan Tabel Spreadsheet', TableIcon],
                ['pengaturan', 'Pengaturan', Settings],
              ] as const
            ).map(([key, label, Icon]) => (
              <button
                key={key}
                type="button"
                onClick={() => setActiveView(key)}
                className={`flex-1 sm:flex-initial inline-flex items-center justify-center gap-2 px-3.5 py-2 text-xs sm:text-sm rounded-lg transition-colors whitespace-nowrap shrink-0 ${
                  activeView === key
                    ? 'bg-nawasena-600 text-white font-semibold'
                    : 'text-slate-600 font-medium hover:bg-slate-100'
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </div>

          <div className="flex items-center gap-3 text-xs text-slate-600 bg-white px-3.5 py-2 rounded-xl border border-slate-200 justify-between lg:justify-start whitespace-nowrap shrink-0">
            <span>
              {settings.sheetUrl
                ? 'Link Google Sheet tersimpan'
                : isCloudActive
                  ? 'Database Cloud Terhubung'
                  : 'Penyimpanan Lokal'}
            </span>
            <button
              type="button"
              onClick={handleQuickReloadSheet}
              className="text-emerald-700 font-semibold hover:underline"
            >
              Muat Ulang Sheet
            </button>
          </div>
        </div>

        {/* Loading State */}
        {isLoadingCloud ? (
          <div className="bg-white rounded-xl border border-slate-200 p-8 space-y-4">
            <div className="h-5 w-48 bg-slate-200 rounded animate-pulse" />
            <div className="space-y-2.5">
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
              <div className="h-10 bg-slate-100 rounded animate-pulse" />
            </div>
          </div>
        ) : (
          <>
            {activeView === 'kedatangan' && (
              <ClientTableView
                clients={clients}
                filteredClients={filteredClients}
                konselorOptions={konselorOptions}
                filterStatus={filterStatus}
                onChangeFilterStatus={setFilterStatus}
                searchQuery={searchQuery}
                onChangeSearch={setSearchQuery}
                filterKonselor={filterKonselor}
                onChangeFilterKonselor={setFilterKonselor}
                filterTat={filterTat}
                onChangeFilterTat={setFilterTat}
                filterPerawatan={filterPerawatan}
                onChangeFilterPerawatan={setFilterPerawatan}
                filterPj={filterPj}
                onChangeFilterPj={setFilterPj}
                selectedIds={selectedIds}
                onToggleRow={(id, checked) =>
                  setSelectedIds((prev) => {
                    const next = new Set(prev);
                    if (checked) next.add(id);
                    else next.delete(id);
                    return next;
                  })
                }
                onToggleSelectAllVisible={() => {
                  const allSelected =
                    filteredClients.length > 0 &&
                    filteredClients.every((c) => selectedIds.has(c.id));
                  setSelectedIds((prev) => {
                    const next = new Set(prev);
                    if (allSelected) {
                      filteredClients.forEach((c) => next.delete(c.id));
                    } else {
                      filteredClients.forEach((c) => next.add(c.id));
                    }
                    return next;
                  });
                }}
                onClearSelection={() => setSelectedIds(new Set())}
                onUpdateInlineField={handleInlineFieldUpdate}
                onOpenDetail={(id) => setDetailClientId(id)}
                onOpenEdit={(id) => {
                  const target = clients.find((c) => c.id === id) || null;
                  setEditingClient(target);
                  setFormOpen(true);
                }}
                onOpenNewClient={() => {
                  setEditingClient(null);
                  setFormOpen(true);
                }}
                onRequestDeleteClient={(client) => setDeleteTarget({ kind: 'client', client })}
                onRequestBulkDelete={() =>
                  setDeleteTarget({ kind: 'bulk', ids: Array.from(selectedIds) })
                }
                onExportSelected={handleExportSelected}
              />
            )}

            {activeView === 'bulanan' && (
              <MonthlySummaryView clients={clients} konselorStaff={konselorOptions} />
            )}

            {activeView === 'asal' && (
              <OriginSummaryView
                clients={clients}
                onOpenDetail={(id) => setDetailClientId(id)}
              />
            )}

            {activeView === 'spreadsheet' && (
              <SpreadsheetView
                clients={clients}
                onOpenSheetSync={() => setSheetSyncOpen(true)}
              />
            )}

            {activeView === 'pengaturan' && (
              <StaffSettingsView
                staffMembers={staffMembers}
                onSaveStaff={handleSaveStaff}
                onToggleRole={handleToggleStaffRole}
                onRequestDeleteStaff={(staff) => setDeleteTarget({ kind: 'staff', staff })}
                onResetDefault={handleResetDefaultStaff}
                onNotify={notify}
              />
            )}
          </>
        )}
      </main>

      {/* Modals */}
      <ClientFormModal
        open={formOpen}
        editingClient={editingClient}
        clients={clients}
        konselorOptions={konselorOptions}
        asstOptions={asstOptions}
        pjOptions={pjOptions}
        webhookUrl={settings.webhookUrl}
        driveFolderUrl={settings.driveFolderUrl}
        onClose={() => {
          setFormOpen(false);
          setEditingClient(null);
        }}
        onSave={handleSaveClient}
        onNotify={notify}
      />

      <ClientDetailModal
        client={detailClient}
        onClose={() => setDetailClientId(null)}
        onEdit={(id) => {
          const target = clients.find((c) => c.id === id) || null;
          setEditingClient(target);
          setFormOpen(true);
        }}
      />

      <DeleteConfirmModal
        open={Boolean(deleteTarget)}
        title={deleteTarget?.kind === 'staff' ? 'Hapus Karyawan?' : 'Hapus Data Klien?'}
        description={deleteModalText}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={handleConfirmDelete}
      />

      <SheetSyncModal
        open={sheetSyncOpen}
        clients={clients}
        settings={settings}
        onClose={() => setSheetSyncOpen(false)}
        onSaveSettings={handleSaveSettings}
        onApplyImport={handleApplyImport}
        onNotify={notify}
      />
    </div>
  );
}
