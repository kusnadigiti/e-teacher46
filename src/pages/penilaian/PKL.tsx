import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Loader2, ShieldAlert, Briefcase } from 'lucide-react';
import Swal from 'sweetalert2';

interface Siswa {
  id: string;
  nama: string;
  nis: string;
  kelas?: {
    nama_kelas: string;
  };
}

interface TempatPKL {
  id: string;
  nama_tempat: string;
}

interface NilaiPKL {
  id: string;
  siswa_id: string;
  pkl_id: string;
  nilai: number;
  keterangan: string;
  siswa?: Siswa;
  pkl?: TempatPKL;
}

export default function PenilaianPKL() {
  const [nilaiPKL, setNilaiPKL] = useState<NilaiPKL[]>([]);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [pklList, setPklList] = useState<TempatPKL[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ siswa_id: '', pkl_id: '', nilai: '', keterangan: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch Siswa for dropdown
      const { data: siswaData, error: siswaError } = await supabase
        .from('siswa')
        .select('id, nama, nis, kelas(nama_kelas)')
        .order('nama');
      if (siswaError) throw siswaError;
      setSiswaList(siswaData || []);

      // Fetch Tempat PKL for dropdown
      const { data: pklData, error: pklError } = await supabase
        .from('pkl')
        .select('id, nama_tempat')
        .order('nama_tempat');
      if (pklError) throw pklError;
      setPklList(pklData || []);

      // Fetch Nilai PKL
      const { data: nilaiData, error: nilaiError } = await supabase
        .from('nilai_pkl')
        .select('*, siswa(id, nama, nis, kelas(nama_kelas)), pkl(id, nama_tempat)')
        .order('created_at', { ascending: false });
      if (nilaiError) throw nilaiError;
      setNilaiPKL(nilaiData || []);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (n?: NilaiPKL) => {
    if (n) {
      setIsEditing(true);
      setCurrentId(n.id);
      setFormData({ 
        siswa_id: n.siswa_id, 
        pkl_id: n.pkl_id, 
        nilai: n.nilai.toString(),
        keterangan: n.keterangan || ''
      });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setFormData({ 
        siswa_id: siswaList.length > 0 ? siswaList[0].id : '', 
        pkl_id: pklList.length > 0 ? pklList[0].id : '', 
        nilai: '',
        keterangan: ''
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const payload = {
        ...formData,
        nilai: parseFloat(formData.nilai)
      };

      if (isEditing && currentId) {
        const { error } = await supabase.from('nilai_pkl').update(payload).eq('id', currentId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('nilai_pkl').insert([payload]);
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
        const { error } = await supabase.from('nilai_pkl').delete().eq('id', id);
        if (error) throw error;
        fetchData();
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const totalPages = Math.ceil(nilaiPKL.length / itemsPerPage);
  const paginatedData = nilaiPKL.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const currentPageIds = paginatedData.map(item => item.id);
  const isAllCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every(id => selectedIds.includes(id));

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [nilaiPKL.length, currentPage, totalPages]);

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
      text: `Anda akan menghapus ${selectedIds.length} data nilai terpilih!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus semua!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('nilai_pkl').delete().in('id', selectedIds);
        if (error) throw error;
        setSelectedIds([]);
        fetchData();
        Swal.fire('Terhapus!', 'Data terpilih berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Penilaian PKL</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Kelola data nilai Praktik Kerja Lapangan siswa</p>
        </div>
        <button 
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition-all shadow-sm hover:shadow text-sm font-bold"
        >
          <Plus size={18} />
          Tambah Nilai
        </button>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
          <ShieldAlert className="text-red-500 mt-0.5" size={20} />
          <div>
            <h3 className="text-sm font-bold text-red-800">Terjadi Kesalahan</h3>
            <p className="text-sm text-red-600 mt-1">{error}</p>
            {error.includes('nilai_pkl') && (
              <p className="text-sm text-red-600 mt-2 font-medium">
                Tabel "nilai_pkl" belum ada di database Supabase Anda. Silakan jalankan SQL script yang telah disediakan.
              </p>
            )}
          </div>
        </div>
      )}

      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        {selectedIds.length > 0 && (
          <div className="bg-primary-50 px-6 py-3 border-b border-primary-100 flex items-center justify-between">
            <span className="text-sm font-bold text-primary-700">
              {selectedIds.length} data terpilih
            </span>
            <button
              onClick={handleMultiDelete}
              className="inline-flex items-center gap-2 px-3 py-1.5 bg-red-100 text-red-700 rounded-lg hover:bg-red-200 transition-colors text-sm font-bold"
            >
              <Trash2 size={16} />
              Hapus Terpilih
            </button>
          </div>
        )}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-slate-200">
                <th className="p-4 w-12 text-center">
                  <input 
                    type="checkbox" 
                    className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-colors cursor-pointer"
                    checked={isAllCurrentPageSelected}
                    onChange={handleSelectAll}
                  />
                </th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Siswa</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Tempat PKL</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Nilai</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Keterangan</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center">
                    <Loader2 className="animate-spin mx-auto text-primary-500 mb-3" size={32} />
                    <p className="text-slate-500 text-sm font-medium">Memuat data...</p>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-12 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <Briefcase className="text-slate-400" size={24} />
                    </div>
                    <p className="text-slate-600 font-bold">Belum ada data nilai</p>
                    <p className="text-slate-400 text-sm mt-1">Mulai tambahkan nilai PKL siswa</p>
                  </td>
                </tr>
              ) : (
                paginatedData.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="p-4 text-center">
                      <input 
                        type="checkbox" 
                        className="w-4 h-4 rounded border-slate-300 text-primary-600 focus:ring-primary-500 transition-colors cursor-pointer"
                        checked={selectedIds.includes(item.id)}
                        onChange={(e) => handleSelectOne(e, item.id)}
                      />
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-800">{item.siswa?.nama}</div>
                      <div className="text-xs text-slate-500 font-medium mt-0.5">
                        NIS: {item.siswa?.nis} • Kelas: {item.siswa?.kelas?.nama_kelas}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 text-xs font-bold border border-emerald-100">
                        <Briefcase size={12} />
                        {item.pkl?.nama_tempat}
                      </div>
                    </td>
                    <td className="p-4">
                      <div className="font-bold text-slate-800 text-lg">{item.nilai}</div>
                    </td>
                    <td className="p-4">
                      <div className="text-sm text-slate-600">{item.keterangan || '-'}</div>
                    </td>
                    <td className="p-4">
                      <div className="flex items-center justify-end gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                        <button 
                          onClick={() => handleOpenModal(item)}
                          className="p-2 text-slate-400 hover:text-primary-600 hover:bg-primary-50 rounded-xl transition-colors"
                          title="Edit"
                        >
                          <Edit2 size={16} />
                        </button>
                        <button 
                          onClick={() => handleDelete(item.id)}
                          className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-xl transition-colors"
                          title="Hapus"
                        >
                          <Trash2 size={16} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {!loading && totalPages > 1 && (
          <div className="p-4 border-t border-slate-100 flex items-center justify-between bg-slate-50/50">
            <span className="text-sm text-slate-500 font-medium">
              Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, nilaiPKL.length)} dari {nilaiPKL.length} data
            </span>
            <div className="flex gap-1">
              {Array.from({ length: totalPages }, (_, i) => i + 1).map(page => (
                <button
                  key={page}
                  onClick={() => setCurrentPage(page)}
                  className={`w-8 h-8 flex items-center justify-center rounded-lg text-sm font-bold transition-colors ${
                    currentPage === page 
                      ? 'bg-primary-600 text-white shadow-sm' 
                      : 'text-slate-600 hover:bg-slate-200'
                  }`}
                >
                  {page}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Modal Form */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-xl w-full max-w-md overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/50">
              <h2 className="text-lg font-extrabold text-slate-800">
                {isEditing ? 'Edit Nilai PKL' : 'Tambah Nilai PKL'}
              </h2>
              <button 
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 transition-colors"
              >
                &times;
              </button>
            </div>
            
            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Siswa</label>
                <select 
                  required
                  value={formData.siswa_id}
                  onChange={(e) => setFormData({...formData, siswa_id: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                >
                  {siswaList.map(s => (
                    <option key={s.id} value={s.id}>{s.nama} ({s.nis})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Tempat PKL</label>
                <select 
                  required
                  value={formData.pkl_id}
                  onChange={(e) => setFormData({...formData, pkl_id: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                >
                  {pklList.map(p => (
                    <option key={p.id} value={p.id}>{p.nama_tempat}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nilai (0-100)</label>
                <input 
                  type="number" 
                  required
                  min="0"
                  max="100"
                  step="0.01"
                  value={formData.nilai}
                  onChange={(e) => setFormData({...formData, nilai: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                  placeholder="Masukkan nilai"
                />
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Keterangan</label>
                <textarea 
                  value={formData.keterangan}
                  onChange={(e) => setFormData({...formData, keterangan: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium min-h-[100px]"
                  placeholder="Catatan atau keterangan nilai (opsional)"
                />
              </div>

              <div className="pt-4 flex gap-3">
                <button 
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="flex-1 px-4 py-2.5 border border-slate-200 text-slate-600 rounded-xl hover:bg-slate-50 transition-colors text-sm font-bold"
                >
                  Batal
                </button>
                <button 
                  type="submit"
                  disabled={submitting}
                  className="flex-1 px-4 py-2.5 bg-primary-600 text-white rounded-xl hover:bg-primary-700 transition-colors flex items-center justify-center gap-2 text-sm font-bold disabled:opacity-70"
                >
                  {submitting ? <Loader2 className="animate-spin" size={18} /> : 'Simpan'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
