import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Loader2, ShieldAlert, GraduationCap, Upload, Download, FileText } from 'lucide-react';
import Swal from 'sweetalert2';

interface Kelas {
  id: string;
  nama_kelas: string;
}

interface Siswa {
  id: string;
  nis: string;
  nama: string;
  kelas_id: string;
  kelas?: {
    nama_kelas: string;
  };
}

export default function Siswa() {
  const [siswa, setSiswa] = useState<Siswa[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [importLoading, setImportLoading] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nis: '', nama: '', kelas_id: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch Kelas for dropdown
      const { data: kelasData, error: kelasError } = await supabase.from('kelas').select('id, nama_kelas').order('nama_kelas');
      if (kelasError) throw kelasError;
      setKelasList(kelasData || []);

      // Fetch Siswa
      const { data: siswaData, error: siswaError } = await supabase
        .from('siswa')
        .select('*, kelas(nama_kelas)')
        .order('nama');
      if (siswaError) throw siswaError;
      setSiswa(siswaData || []);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (s?: Siswa) => {
    if (s) {
      setIsEditing(true);
      setCurrentId(s.id);
      setFormData({ nis: s.nis, nama: s.nama, kelas_id: s.kelas_id });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setFormData({ nis: '', nama: '', kelas_id: kelasList.length > 0 ? kelasList[0].id : '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (isEditing && currentId) {
        const { error } = await supabase.from('siswa').update(formData).eq('id', currentId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('siswa').insert([formData]);
        if (error) throw error;
      }
      
      setIsModalOpen(false);
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: string) => {
    const result = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: "Data yang dihapus tidak dapat dikembalikan!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('siswa').delete().eq('id', id);
        if (error) throw error;
        fetchData();
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const totalPages = Math.ceil(siswa.length / itemsPerPage);
  const paginatedData = siswa.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const currentPageIds = paginatedData.map(item => item.id);
  const isAllCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every(id => selectedIds.includes(id));

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [siswa.length, currentPage, totalPages]);

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      const newSelected = new Set([...selectedIds, ...currentPageIds]);
      setSelectedIds(Array.from(newSelected));
    } else {
      setSelectedIds(selectedIds.filter(id => !currentPageIds.includes(id)));
    }
  };

  const handleSelectOne = (e: React.ChangeEvent<HTMLInputElement>, id: string) => {
    if (e.target.checked) {
      setSelectedIds([...selectedIds, id]);
    } else {
      setSelectedIds(selectedIds.filter(selectedId => selectedId !== id));
    }
  };

  const handleMultiDelete = async () => {
    if (selectedIds.length === 0) return;

    const result = await Swal.fire({
      title: 'Apakah Anda yakin?',
      text: `Anda akan menghapus ${selectedIds.length} data siswa terpilih!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus semua!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('siswa').delete().in('id', selectedIds);
        if (error) throw error;
        setSelectedIds([]);
        fetchData();
        Swal.fire('Terhapus!', `${selectedIds.length} data berhasil dihapus.`, 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const downloadTemplate = () => {
    const csvContent = "data:text/csv;charset=utf-8,nis,nama,kelas\n12345,Budi Santoso,XII RPL 1\n12346,Siti Aminah,XII RPL 2";
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", "template_import_siswa.csv");
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setImportLoading(true);
    setError(null);

    try {
      const text = await file.text();
      const lines = text.split(/\r?\n/).filter(line => line.trim() !== '');
      
      if (lines.length < 2) {
        throw new Error('File CSV kosong atau tidak memiliki data.');
      }

      const headers = lines[0].split(',').map(h => h.trim().toLowerCase());
      const nisIdx = headers.indexOf('nis');
      const namaIdx = headers.indexOf('nama');
      const kelasIdx = headers.indexOf('kelas');

      if (nisIdx === -1 || namaIdx === -1 || kelasIdx === -1) {
        throw new Error('Format CSV tidak valid. Pastikan ada header: nis, nama, kelas (dipisahkan dengan koma).');
      }

      const insertData = [];
      const errorLogs = [];

      for (let i = 1; i < lines.length; i++) {
        // Simple split by comma, handling potential quotes
        const rawValues = lines[i].split(',');
        const cleanVal = (val: string) => val ? val.replace(/^"|"$/g, '').trim() : '';
        
        const nis = cleanVal(rawValues[nisIdx]);
        const nama = cleanVal(rawValues[namaIdx]);
        const kelasName = cleanVal(rawValues[kelasIdx]);

        if (!nis || !nama || !kelasName) {
          errorLogs.push(`Baris ${i + 1}: Data tidak lengkap.`);
          continue;
        }

        const kelasMatch = kelasList.find(k => k.nama_kelas.toLowerCase() === kelasName.toLowerCase());
        
        if (!kelasMatch) {
          errorLogs.push(`Baris ${i + 1}: Kelas '${kelasName}' tidak ditemukan di database.`);
          continue;
        }

        insertData.push({
          nis,
          nama,
          kelas_id: kelasMatch.id
        });
      }

      if (insertData.length > 0) {
        const { error: insertError } = await supabase.from('siswa').insert(insertData);
        if (insertError) {
          if (insertError.code === '23505') {
            throw new Error('Beberapa NIS sudah terdaftar di database. Pastikan NIS unik.');
          }
          throw insertError;
        }
      }

      if (errorLogs.length > 0) {
        setError(`Import selesai dengan catatan:\n${errorLogs.join('\n')}`);
      } else {
        setIsImportModalOpen(false);
      }
      
      fetchData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setImportLoading(false);
      if (e.target) e.target.value = '';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Data Siswa</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Kelola data master siswa dan penempatan kelas</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          {selectedIds.length > 0 && (
            <button
              onClick={handleMultiDelete}
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-red-500 text-white rounded-2xl hover:bg-red-600 transition-all shadow-lg shadow-red-500/30 text-sm font-bold"
            >
              <Trash2 size={18} />
              Hapus Terpilih ({selectedIds.length})
            </button>
          )}
          <button
            onClick={() => setIsImportModalOpen(true)}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 transition-all shadow-sm text-sm font-bold"
          >
            <Upload size={18} />
            Import CSV
          </button>
          <button
            onClick={() => handleOpenModal()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-2xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30 text-sm font-bold"
          >
            <Plus size={18} />
            Tambah Siswa
          </button>
        </div>
      </div>

      {error && (
        <div className="bg-red-50 text-red-600 p-4 rounded-2xl text-sm border border-red-100 flex items-start gap-3">
          <ShieldAlert size={18} className="mt-0.5 flex-shrink-0" />
          <span className="font-medium">{error}</span>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        {loading ? (
          <div className="p-12 flex justify-center">
            <Loader2 className="animate-spin text-primary-500" size={32} />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-widest">
                  <th className="px-6 py-5 w-10">
                    <input 
                      type="checkbox" 
                      className="w-4 h-4 text-primary-600 bg-slate-100 border-slate-300 rounded focus:ring-primary-500 cursor-pointer"
                      checked={isAllCurrentPageSelected}
                      onChange={handleSelectAll}
                    />
                  </th>
                  <th className="px-6 py-5">NIS</th>
                  <th className="px-6 py-5">Nama Siswa</th>
                  <th className="px-6 py-5">Kelas</th>
                  <th className="px-6 py-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {paginatedData.map((item) => (
                  <tr key={item.id} className={`hover:bg-slate-50/50 transition-colors group ${selectedIds.includes(item.id) ? 'bg-primary-50/50' : ''}`}>
                    <td className="px-6 py-4">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 text-primary-600 bg-slate-100 border-slate-300 rounded focus:ring-primary-500 cursor-pointer"
                        checked={selectedIds.includes(item.id)}
                        onChange={(e) => handleSelectOne(e, item.id)}
                      />
                    </td>
                    <td className="px-6 py-4 text-sm font-bold text-slate-500">{item.nis}</td>
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center">
                          <GraduationCap size={18} />
                        </div>
                        <span className="text-sm font-bold text-slate-800">{item.nama}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">
                      <span className="inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold bg-slate-100 text-slate-700 border border-slate-200">
                        {item.kelas?.nama_kelas || 'Tidak ada kelas'}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={() => handleOpenModal(item)}
                          className="p-2 text-slate-400 hover:text-blue-600 hover:bg-blue-50 rounded-xl transition-colors"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
                {siswa.length === 0 && (
                  <tr>
                    <td colSpan={5} className="px-6 py-12 text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
                        <GraduationCap size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-bold text-slate-600">Belum ada data siswa</p>
                      <p className="text-xs text-slate-400 mt-1">Klik tombol Tambah Siswa untuk memulai.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {siswa.length > 0 && (
              <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50">
                <span className="text-sm text-slate-500 font-medium">
                  Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, siswa.length)} dari {siswa.length} data
                </span>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                    disabled={currentPage === 1}
                    className="px-3 py-1.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Sebelumnya
                  </button>
                  <span className="text-sm font-bold text-slate-600 px-2">
                    Halaman {currentPage} dari {totalPages || 1}
                  </span>
                  <button
                    onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                    disabled={currentPage === totalPages || totalPages === 0}
                    className="px-3 py-1.5 text-sm font-bold text-slate-600 bg-white border border-slate-200 rounded-xl hover:bg-slate-50 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Selanjutnya
                  </button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Import Modal */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-extrabold text-slate-800">
                Import Data Siswa
              </h3>
              <button 
                onClick={() => setIsImportModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm"
              >
                &times;
              </button>
            </div>
            <div className="p-6 space-y-5">
              <div className="bg-blue-50 p-4 rounded-2xl border border-blue-100">
                <h4 className="text-sm font-bold text-blue-800 mb-2 flex items-center gap-2">
                  <FileText size={16} />
                  Format File CSV
                </h4>
                <p className="text-xs text-blue-600 mb-3 leading-relaxed">
                  Pastikan file Anda berformat <strong>.csv</strong> dan memiliki header kolom persis seperti berikut (dipisahkan dengan koma):
                  <br/><br/>
                  <code className="bg-white px-2 py-1 rounded border border-blue-200 font-mono text-blue-700">nis,nama,kelas</code>
                </p>
                <button
                  onClick={downloadTemplate}
                  className="inline-flex items-center gap-2 text-xs font-bold text-blue-700 hover:text-blue-800 bg-white px-3 py-1.5 rounded-lg border border-blue-200 shadow-sm transition-colors"
                >
                  <Download size={14} />
                  Download Template CSV
                </button>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-2">Pilih File CSV</label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileUpload}
                  disabled={importLoading}
                  className="block w-full text-sm text-slate-500 file:mr-4 file:py-2.5 file:px-4 file:rounded-xl file:border-0 file:text-sm file:font-bold file:bg-primary-50 file:text-primary-700 hover:file:bg-primary-100 transition-all cursor-pointer border border-slate-200 rounded-2xl p-1"
                />
              </div>

              {importLoading && (
                <div className="flex items-center justify-center gap-3 text-sm font-bold text-primary-600 bg-primary-50 p-3 rounded-xl">
                  <Loader2 size={18} className="animate-spin" />
                  Sedang memproses data...
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Modal Tambah/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-extrabold text-slate-800">
                {isEditing ? 'Edit Siswa' : 'Tambah Siswa Baru'}
              </h3>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 bg-white p-1.5 rounded-full shadow-sm"
              >
                &times;
              </button>
            </div>
            <form onSubmit={handleSubmit} className="p-6 space-y-5">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">NIS</label>
                <input
                  type="text"
                  required
                  value={formData.nis}
                  onChange={(e) => setFormData({...formData, nis: e.target.value})}
                  placeholder="Nomor Induk Siswa"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nama Lengkap</label>
                <input
                  type="text"
                  required
                  value={formData.nama}
                  onChange={(e) => setFormData({...formData, nama: e.target.value})}
                  placeholder="Nama lengkap siswa"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Kelas</label>
                <select
                  required
                  value={formData.kelas_id}
                  onChange={(e) => setFormData({...formData, kelas_id: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800 bg-white"
                >
                  <option value="" disabled>Pilih Kelas</option>
                  {kelasList.map(k => (
                    <option key={k.id} value={k.id}>{k.nama_kelas}</option>
                  ))}
                </select>
                {kelasList.length === 0 && (
                  <p className="text-xs text-amber-600 mt-2 font-medium">⚠️ Anda harus membuat data Kelas terlebih dahulu.</p>
                )}
              </div>
              <div className="pt-4 flex justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-5 py-2.5 text-sm font-bold text-slate-600 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting || kelasList.length === 0}
                  className="px-5 py-2.5 text-sm font-bold text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 rounded-xl transition-all shadow-md shadow-primary-500/20 disabled:opacity-70 flex items-center gap-2"
                >
                  {submitting && <Loader2 size={16} className="animate-spin" />}
                  Simpan
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
