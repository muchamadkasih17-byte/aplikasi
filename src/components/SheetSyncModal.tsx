import React, { useEffect, useState } from 'react';
import { FileSpreadsheet, RefreshCw, X } from 'lucide-react';
import { ClientRecord, WorkspaceSettings } from '../types';
import {
  buildSpreadsheetRowsMatrix,
  parseDelimitedText,
  parseSheetRowsToClients,
} from '../utils/clientHelpers';

const APPS_SCRIPT_TEMPLATE = `var DEFAULT_DRIVE_FOLDER_ID = '';

function doGet(e) {
  return ContentService
    .createTextOutput(JSON.stringify({ status: 'ok', message: 'Apps Script Nawasena aktif.' }))
    .setMimeType(ContentService.MimeType.JSON);
}

function getTargetDriveFolder_(customFolderId) {
  var candidateId = (customFolderId || DEFAULT_DRIVE_FOLDER_ID || '').toString().trim();
  if (candidateId) {
    try {
      return DriveApp.getFolderById(candidateId);
    } catch (folderErr) {}
  }
  return DriveApp.getRootFolder();
}

function getTargetSheet_() {
  var ss = null;
  try {
    ss = SpreadsheetApp.getActiveSpreadsheet();
  } catch (ssErr) {
    ss = null;
  }
  if (!ss) {
    throw new Error('Spreadsheet aktif tidak ditemukan. Buka Apps Script dari menu Ekstensi Google Spreadsheet.');
  }
  var sheets = ss.getSheets();
  if (!sheets || sheets.length === 0) {
    return ss.insertSheet('Data Klien');
  }
  return sheets[0];
}

function doPost(e) {
  try {
    if (!e || !e.postData || !e.postData.contents) {
      return ContentService
        .createTextOutput(JSON.stringify({ status: 'ok', message: 'Tidak ada payload postData.' }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var data = JSON.parse(e.postData.contents);

    if (data.action === 'upload_photo') {
      var rawDataUrl = (data.dataUrl || '').toString();
      if (rawDataUrl.indexOf(',') === -1) {
        throw new Error('Data gambar tidak valid.');
      }
      var parts = rawDataUrl.split(',');
      var base64Data = parts[1];
      var headerPart = parts[0];
      var mimeMatch = headerPart.match(/data:([^;]+);base64/i);
      var contentType = mimeMatch ? mimeMatch[1] : 'image/jpeg';

      var folder = getTargetDriveFolder_(data.folderId);
      var safeFileName = (data.fileName || ('Foto_' + Date.now() + '.jpg')).toString().replace(/[\\\\/:*?"<>|]/g, '_');
      var decodedBytes = Utilities.base64Decode(base64Data);
      var blob = Utilities.newBlob(decodedBytes, contentType, safeFileName);
      var file = folder.createFile(blob);

      try {
        file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW);
      } catch (shareErr) {}

      var fileId = file.getId();
      return ContentService
        .createTextOutput(JSON.stringify({
          status: 'ok',
          fileId: fileId,
          fileUrl: file.getUrl(),
          viewUrl: 'https://drive.google.com/uc?export=view&id=' + fileId
        }))
        .setMimeType(ContentService.MimeType.JSON);
    }

    var sheet = getTargetSheet_();
    var rows = Array.isArray(data.rows) ? data.rows : [];

    if (data.action === 'sync_all') {
      sheet.clearContents();
      if (rows.length > 0) {
        var maxCols = rows.reduce(function(acc, r) {
          return Math.max(acc, Array.isArray(r) ? r.length : 0);
        }, 1);
        var normalizedRows = rows.map(function(r) {
          var arr = Array.isArray(r) ? r.slice() : [r];
          while (arr.length < maxCols) arr.push('');
          return arr;
        });
        sheet.getRange(1, 1, normalizedRows.length, maxCols).setValues(normalizedRows);
      }
    } else if (rows.length > 0) {
      rows.forEach(function(r) {
        if (Array.isArray(r) && r.length > 0) {
          sheet.appendRow(r);
        }
      });
    }

    return ContentService
      .createTextOutput(JSON.stringify({ status: 'ok' }))
      .setMimeType(ContentService.MimeType.JSON);
  } catch (err) {
    return ContentService
      .createTextOutput(JSON.stringify({
        status: 'error',
        message: err && err.message ? err.message : String(err)
      }))
      .setMimeType(ContentService.MimeType.JSON);
  }
}`;

interface SheetSyncModalProps {
  open: boolean;
  clients: ClientRecord[];
  settings: WorkspaceSettings;
  onClose: () => void;
  onSaveSettings: (next: WorkspaceSettings) => void;
  onApplyImport: (imported: ClientRecord[], mode: 'replace' | 'append') => void;
  onNotify: (message: string, type: 'success' | 'error' | 'info') => void;
}

export function SheetSyncModal({
  open,
  clients,
  settings,
  onClose,
  onSaveSettings,
  onApplyImport,
  onNotify,
}: SheetSyncModalProps) {
  const [sheetUrl, setSheetUrl] = useState(settings.sheetUrl || '');
  const [sheetTab, setSheetTab] = useState(settings.sheetTab || '');
  const [webhookUrl, setWebhookUrl] = useState(settings.webhookUrl || '');
  const [driveFolderUrl, setDriveFolderUrl] = useState(settings.driveFolderUrl || '');
  const [syncMode, setSyncMode] = useState<'replace' | 'append'>('replace');
  const [pasteText, setPasteText] = useState('');
  const [showGuide, setShowGuide] = useState(false);
  const [isFetching, setIsFetching] = useState(false);

  useEffect(() => {
    if (!open) return;
    setSheetUrl(settings.sheetUrl || '');
    setSheetTab(settings.sheetTab || '');
    setWebhookUrl(settings.webhookUrl || '');
    setDriveFolderUrl(settings.driveFolderUrl || '');
  }, [open, settings]);

  if (!open) return null;

  const handleFetchGoogleSheet = async () => {
    const rawUrl = sheetUrl.trim();
    const tabName = sheetTab.trim();
    if (!rawUrl) {
      onNotify('Masukkan link Google Spreadsheet terlebih dahulu.', 'error');
      return;
    }

    const match = rawUrl.match(/\/d\/([a-zA-Z0-9-_]+)/);
    if (!match) {
      onNotify('Format link Google Spreadsheet tidak valid.', 'error');
      return;
    }

    onSaveSettings({
      ...settings,
      sheetUrl: rawUrl,
      sheetTab: tabName,
      webhookUrl: webhookUrl.trim(),
      driveFolderUrl: driveFolderUrl.trim(),
    });

    const sheetId = match[1];
    const queryParam = tabName ? `&sheet=${encodeURIComponent(tabName)}` : '';
    const exportCsvUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/gviz/tq?tqx=out:csv${queryParam}`;

    setIsFetching(true);
    try {
      const resp = await fetch(exportCsvUrl);
      if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
      const csvText = await resp.text();
      const matrix = parseDelimitedText(csvText, ',');
      const parsed = parseSheetRowsToClients(matrix);
      onApplyImport(parsed, syncMode);
    } catch {
      onNotify(
        'Tidak dapat menarik langsung (pastikan akses publik/Viewer atau gunakan upload CSV).',
        'error',
      );
    } finally {
      setIsFetching(false);
    }
  };

  const handleSaveWebhook = () => {
    onSaveSettings({
      ...settings,
      sheetUrl: sheetUrl.trim(),
      sheetTab: sheetTab.trim(),
      webhookUrl: webhookUrl.trim(),
      driveFolderUrl: driveFolderUrl.trim(),
    });
    onNotify(
      webhookUrl.trim()
        ? 'Koneksi Google Drive & Spreadsheet berhasil disimpan.'
        : 'Konfigurasi koneksi dihapus.',
      'success',
    );
  };

  const handlePushAll = async () => {
    const targetUrl = webhookUrl.trim();
    if (!targetUrl) {
      onNotify('Masukkan URL Web App Google Apps Script terlebih dahulu.', 'error');
      return;
    }
    try {
      const rows = buildSpreadsheetRowsMatrix(clients);
      await fetch(targetUrl, {
        method: 'POST',
        mode: 'no-cors',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'sync_all', rows }),
      });
      onNotify('Seluruh data berhasil dikirim ke Google Spreadsheet.', 'success');
    } catch {
      onNotify('Gagal mengirim data ke Google Spreadsheet.', 'error');
    }
  };

  const handleCsvUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      const text = String(ev.target?.result || '');
      const delimiter = text.includes('\t') && !text.includes(',') ? '\t' : ',';
      const matrix = parseDelimitedText(text, delimiter);
      const parsed = parseSheetRowsToClients(matrix);
      onApplyImport(parsed, syncMode);
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  const handlePasteImport = () => {
    if (!pasteText.trim()) {
      onNotify('Tempelkan data tabel terlebih dahulu.', 'error');
      return;
    }
    const delimiter = pasteText.includes('\t') ? '\t' : ',';
    const matrix = parseDelimitedText(pasteText, delimiter);
    const parsed = parseSheetRowsToClients(matrix);
    onApplyImport(parsed, syncMode);
    setPasteText('');
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(APPS_SCRIPT_TEMPLATE);
      onNotify('Kode Apps Script berhasil disalin.', 'success');
    } catch {
      onNotify('Gagal menyalin otomatis. Silakan salin manual dari kotak kode.', 'info');
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-sm overflow-y-auto">
      <div className="min-h-screen px-4 py-6 flex items-center justify-center">
        <div className="bg-white w-full max-w-2xl rounded-xl shadow-2xl border border-slate-200 overflow-hidden my-auto">
          <div className="px-6 py-4 bg-emerald-800 text-white flex justify-between items-center gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-10 h-10 rounded-lg bg-white/15 flex items-center justify-center shrink-0">
                <FileSpreadsheet className="w-5 h-5" />
              </div>
              <div className="min-w-0">
                <h3 className="text-base font-bold">Hubungkan Google Spreadsheet</h3>
                <p className="text-xs text-emerald-100 truncate">
                  Tarik data langsung dari link Google Sheet atau unggah file CSV
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={onClose}
              className="p-1.5 text-white/80 hover:text-white rounded-lg hover:bg-white/10 transition-colors"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-5 text-sm max-h-[75vh] overflow-y-auto">
            {/* Option 1: Sheet URL */}
            <div className="space-y-2.5">
              <label className="block text-xs font-bold text-slate-700">
                1. Link Google Spreadsheet (Tarik Data Otomatis)
              </label>
              <p className="text-xs text-slate-500">
                Pastikan akses Google Spreadsheet diatur ke{' '}
                <b>&quot;Siapa saja yang memiliki link dapat melihat (Viewer)&quot;</b>.
              </p>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="url"
                  value={sheetUrl}
                  onChange={(e) => setSheetUrl(e.target.value)}
                  placeholder="https://docs.google.com/spreadsheets/d/..."
                  className="flex-1 px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  value={sheetTab}
                  onChange={(e) => setSheetTab(e.target.value)}
                  placeholder="Nama Tab (Opsional)"
                  className="w-full sm:w-40 px-3 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
                <button
                  type="button"
                  disabled={isFetching}
                  onClick={handleFetchGoogleSheet}
                  className="px-4 py-2 text-xs font-semibold text-white bg-emerald-600 hover:bg-emerald-700 disabled:opacity-60 rounded-lg transition-colors flex items-center justify-center gap-1.5 shrink-0 whitespace-nowrap"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${isFetching ? 'animate-spin' : ''}`} />
                  <span>Tarik Data Sheet</span>
                </button>
              </div>
              <div className="flex items-center gap-4 pt-1 text-xs">
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="sync-mode"
                    checked={syncMode === 'replace'}
                    onChange={() => setSyncMode('replace')}
                    className="accent-emerald-600"
                  />
                  <span className="text-slate-700 font-medium">Ganti seluruh data saat ini</span>
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    name="sync-mode"
                    checked={syncMode === 'append'}
                    onChange={() => setSyncMode('append')}
                    className="accent-emerald-600"
                  />
                  <span className="text-slate-700 font-medium">Tambahkan ke data yang ada</span>
                </label>
              </div>
            </div>

            {/* Option 2: Apps Script & Drive */}
            <div className="border-t border-slate-200 pt-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-slate-700">
                  2. Simpan Otomatis ke Google Spreadsheet &amp; Google Drive
                </label>
                <button
                  type="button"
                  onClick={() => setShowGuide((v) => !v)}
                  className="text-[11px] font-semibold text-emerald-700 hover:underline"
                >
                  {showGuide ? 'Sembunyikan Panduan' : 'Lihat Panduan & Kode Script'}
                </button>
              </div>
              <p className="text-xs text-slate-500">
                Tempel URL <b>Web App Google Apps Script</b> dan{' '}
                <b>Link / ID Folder Google Drive</b> agar data maupun foto tindakan otomatis
                tersimpan ke Google Drive &amp; Spreadsheet.
              </p>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                <input
                  type="url"
                  value={webhookUrl}
                  onChange={(e) => setWebhookUrl(e.target.value)}
                  placeholder="URL Web App: https://script.google.com/macros/s/.../exec"
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
                <input
                  type="text"
                  value={driveFolderUrl}
                  onChange={(e) => setDriveFolderUrl(e.target.value)}
                  placeholder="Link / ID Folder Google Drive tujuan foto..."
                  className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleSaveWebhook}
                  className="px-4 py-2 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg transition-colors"
                >
                  Simpan Koneksi Drive &amp; Sheet
                </button>
                <button
                  type="button"
                  onClick={handlePushAll}
                  className="px-4 py-2 text-xs font-semibold text-white bg-nawasena-600 hover:bg-nawasena-700 rounded-lg transition-colors"
                >
                  Kirim Semua Data ke Sheet
                </button>
              </div>

              {showGuide && (
                <div className="p-3.5 bg-slate-50 border border-slate-200 rounded-lg space-y-2 text-xs">
                  <p className="font-semibold text-slate-800">
                    Cara Mengaktifkan Simpan Otomatis Foto ke Google Drive &amp; Spreadsheet:
                  </p>
                  <ol className="list-decimal list-inside space-y-1 text-slate-600">
                    <li>
                      Buat folder di <b>Google Drive</b> untuk menyimpan foto tindakan klien, lalu
                      salin link folder tersebut ke kolom di atas.
                    </li>
                    <li>
                      Buka Google Spreadsheet Anda &rarr; klik menu{' '}
                      <b>Ekstensi (Extensions) &rarr; Apps Script</b>.
                    </li>
                    <li>
                      Tempel kode di bawah ini, lalu klik <b>Deploy &rarr; New deployment &rarr; Web app</b>{' '}
                      (pilih akses: <i>Anyone / Siapa saja</i>).
                    </li>
                    <li>Salin URL Web App yang muncul ke kolom URL Web App di atas.</li>
                  </ol>
                  <pre className="p-2.5 bg-slate-900 text-emerald-300 rounded-lg text-[11px] overflow-x-auto font-mono max-h-48">
                    {APPS_SCRIPT_TEMPLATE}
                  </pre>
                  <button
                    type="button"
                    onClick={handleCopyCode}
                    className="px-3 py-1.5 text-[11px] font-semibold bg-white border border-slate-300 text-slate-700 hover:bg-slate-100 rounded-lg transition-colors"
                  >
                    Salin Kode Apps Script (Drive + Sheet)
                  </button>
                </div>
              )}
            </div>

            {/* Option 3: CSV / Paste */}
            <div className="border-t border-slate-200 pt-4 space-y-2.5">
              <label className="block text-xs font-bold text-slate-700">
                3. Alternatif: Unggah File CSV / Paste Data dari Spreadsheet
              </label>
              <p className="text-xs text-slate-500">
                Pilih <b>File &rarr; Download &rarr; Comma Separated Values (.csv)</b> di Google
                Sheet lalu unggah di sini, atau salin-tempel baris tabelnya. Mendukung header
                2 baris otomatis (seperti kolom bertingkat <i>RINCIAN ALAMAT</i>).
              </p>
              <input
                type="file"
                accept=".csv,.tsv,.txt"
                onChange={handleCsvUpload}
                className="w-full text-xs text-slate-600 file:mr-3 file:py-2 file:px-3.5 file:rounded-lg file:border-0 file:text-xs file:font-semibold file:bg-slate-100 file:text-slate-700 hover:file:bg-slate-200 border border-slate-200 rounded-lg p-1"
              />
              <textarea
                rows={3}
                value={pasteText}
                onChange={(e) => setPasteText(e.target.value)}
                placeholder="Atau tempel (Ctrl+V) baris data yang disalin langsung dari Google Spreadsheet di sini..."
                className="w-full px-3.5 py-2 text-xs border border-slate-300 rounded-lg focus:ring-2 focus:ring-emerald-500"
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handlePasteImport}
                  className="px-4 py-2 text-xs font-semibold text-nawasena-700 bg-nawasena-50 hover:bg-nawasena-100 border border-nawasena-500/20 rounded-lg transition-colors"
                >
                  Proses Data Tempel (Paste)
                </button>
              </div>
            </div>
          </div>

          <div className="px-6 py-3.5 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
            <span className="text-[11px] text-slate-500 tabular-nums">
              {settings.lastSyncAt
                ? `Terakhir disinkronkan: ${settings.lastSyncAt}`
                : 'Belum pernah disinkronkan'}
            </span>
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2 text-xs font-medium bg-slate-200 hover:bg-slate-300 text-slate-800 rounded-lg transition-colors"
            >
              Tutup
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
