import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Loader2, ShieldAlert, Briefcase } from 'lucide-react';
import Swal from 'sweetalert2';

interface PKL {
  id: string;
  nama_tempat: string;
  alamat: string;
  pembimbing_perusahaan: string;
  pembimbing_sekolah: string;
  nomor_hp: string;
}

export default function PKL() {
  const [pkl, setPkl] = useState<PKL[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ nama_tempat: '', alamat: '', pembimbing_perusahaan: '', pembimbing_sekolah: '', nomor_hp: '' });
  const [submitting, setSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;

  const fetchPKL = async () => {
    try {
      setLoading(true);
      const { data, error } = await supabase.from('pkl').select('*').order('nama_tempat');
      if (error) throw error;
      setPkl(data || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPKL();
  }, []);

  const handleOpenModal = (p?: PKL) => {
    if (p) {
      setIsEditing(true);
      setCurrentId(p.id);
      setFormData({ 
        nama_tempat: p.nama_tempat, 
        alamat: p.alamat, 
        pembimbing_perusahaan: p.pembimbing_perusahaan || '',
        pembimbing_sekolah: p.pembimbing_sekolah || '',
        nomor_hp: p.nomor_hp || ''
      });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setFormData({ nama_tempat: '', alamat: '', pembimbing_perusahaan: '', pembimbing_sekolah: '', nomor_hp: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (isEditing && currentId) {
        const { error } = await supabase.from('pkl').update(formData).eq('id', currentId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('pkl').insert([formData]);
        if (error) throw error;
      }
      
      setIsModalOpen(false);
      fetchPKL();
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
        const { error } = await supabase.from('pkl').delete().eq('id', id);
        if (error) throw error;
        fetchPKL();
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const totalPages = Math.ceil(pkl.length / itemsPerPage);
  const paginatedData = pkl.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const currentPageIds = paginatedData.map(item => item.id);
  const isAllCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every(id => selectedIds.includes(id));

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [pkl.length, currentPage, totalPages]);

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
      text: `Anda akan menghapus ${selectedIds.length} data PKL terpilih!`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#ef4444',
      cancelButtonColor: '#64748b',
      confirmButtonText: 'Ya, hapus semua!',
      cancelButtonText: 'Batal'
    });

    if (result.isConfirmed) {
      try {
        const { error } = await supabase.from('pkl').delete().in('id', selectedIds);
        if (error) throw error;
        setSelectedIds([]);
        fetchPKL();
        Swal.fire('Terhapus!', `${selectedIds.length} data berhasil dihapus.`, 'success');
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
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Data PKL</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Kelola data tempat Praktek Kerja Lapangan dan pembimbing</p>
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
            onClick={() => handleOpenModal()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-2xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30 text-sm font-bold"
          >
            <Plus size={18} />
            Tambah Data PKL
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
                  <th className="px-6 py-5">Nama Tempat PKL</th>
                  <th className="px-6 py-5">Alamat</th>
                  <th className="px-6 py-5">No. HP</th>
                  <th className="px-6 py-5">Pembimbing Perusahaan</th>
                  <th className="px-6 py-5">Pembimbing Sekolah</th>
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
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center">
                          <Briefcase size={18} />
                        </div>
                        <span className="text-sm font-bold text-slate-800">{item.nama_tempat}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600 max-w-xs truncate" title={item.alamat}>
                      {item.alamat}
                    </td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{item.nomor_hp || '-'}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{item.pembimbing_perusahaan || '-'}</td>
                    <td className="px-6 py-4 text-sm font-medium text-slate-600">{item.pembimbing_sekolah || '-'}</td>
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
                {pkl.length === 0 && (
                  <tr>
                    <td colSpan={7} className="px-6 py-12 text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
                        <Briefcase size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-bold text-slate-600">Belum ada data PKL</p>
                      <p className="text-xs text-slate-400 mt-1">Klik tombol Tambah Data PKL untuk memulai.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
            
            {/* Pagination Controls */}
            {pkl.length > 0 && (
              <div className="px-6 py-4 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 bg-slate-50/50">
                <span className="text-sm text-slate-500 font-medium">
                  Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, pkl.length)} dari {pkl.length} data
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-extrabold text-slate-800">
                {isEditing ? 'Edit Data PKL' : 'Tambah Data PKL'}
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
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nama Tempat PKL</label>
                <input
                  type="text"
                  required
                  value={formData.nama_tempat}
                  onChange={(e) => setFormData({...formData, nama_tempat: e.target.value})}
                  placeholder="Contoh: PT. Teknologi Nusantara"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Alamat Lengkap</label>
                <textarea
                  required
                  rows={3}
                  value={formData.alamat}
                  onChange={(e) => setFormData({...formData, alamat: e.target.value})}
                  placeholder="Alamat lengkap tempat PKL"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800 resize-none"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nomor HP</label>
                <input
                  type="tel"
                  required
                  value={formData.nomor_hp}
                  onChange={(e) => setFormData({...formData, nomor_hp: e.target.value})}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nama Pembimbing Perusahaan</label>
                <input
                  type="text"
                  required
                  value={formData.pembimbing_perusahaan}
                  onChange={(e) => setFormData({...formData, pembimbing_perusahaan: e.target.value})}
                  placeholder="Nama pembimbing dari pihak perusahaan"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Nama Pembimbing Sekolah</label>
                <input
                  type="text"
                  required
                  value={formData.pembimbing_sekolah}
                  onChange={(e) => setFormData({...formData, pembimbing_sekolah: e.target.value})}
                  placeholder="Nama guru pembimbing dari sekolah"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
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
                  disabled={submitting}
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
