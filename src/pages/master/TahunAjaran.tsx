import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Loader2, ShieldAlert, Calendar, CheckCircle2, XCircle } from 'lucide-react';
import Swal from 'sweetalert2';
import { cn } from '../../lib/utils';

interface TahunAjaran {
  id: string;
  tahun: string;
  semester: string;
  is_active: boolean;
  created_at: string;
}

export default function TahunAjaran() {
  const [data, setData] = useState<TahunAjaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ tahun: '', semester: 'Ganjil', is_active: false });
  const [submitting, setSubmitting] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const { data: tahunData, error: tahunError } = await supabase
        .from('tahun_ajaran')
        .select('*')
        .order('tahun', { ascending: false });
      
      if (tahunError) throw tahunError;
      setData(tahunData || []);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (item?: TahunAjaran) => {
    if (item) {
      setIsEditing(true);
      setCurrentId(item.id);
      setFormData({ tahun: item.tahun, semester: item.semester, is_active: item.is_active });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setFormData({ tahun: '', semester: 'Ganjil', is_active: false });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      // If setting as active, deactivate others first
      if (formData.is_active) {
        await supabase.from('tahun_ajaran').update({ is_active: false }).neq('id', currentId || '');
      }

      if (isEditing && currentId) {
        const { error } = await supabase.from('tahun_ajaran').update(formData).eq('id', currentId);
        if (error) throw error;
      } else {
        const { error } = await supabase.from('tahun_ajaran').insert([formData]);
        if (error) throw error;
      }
      
      setIsModalOpen(false);
      fetchData();
      Swal.fire('Berhasil!', 'Data tahun ajaran berhasil disimpan.', 'success');
    } catch (err: any) {
      setError(err.message);
      Swal.fire('Error!', err.message, 'error');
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
        const { error } = await supabase.from('tahun_ajaran').delete().eq('id', id);
        if (error) throw error;
        fetchData();
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const handleToggleActive = async (item: TahunAjaran) => {
    try {
      setLoading(true);
      // Deactivate all
      await supabase.from('tahun_ajaran').update({ is_active: false }).neq('id', '00000000-0000-0000-0000-000000000000');
      
      // Activate this one
      const { error } = await supabase.from('tahun_ajaran').update({ is_active: !item.is_active }).eq('id', item.id);
      if (error) throw error;
      
      fetchData();
      Swal.fire('Berhasil!', `Tahun ajaran ${item.tahun} ${!item.is_active ? 'diaktifkan' : 'dinonaktifkan'}.`, 'success');
    } catch (err: any) {
      setError(err.message);
      Swal.fire('Error!', err.message, 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Data Tahun Ajaran</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Kelola periode tahun ajaran aktif sistem</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-primary-600 to-primary-500 text-white rounded-2xl hover:from-primary-700 hover:to-primary-600 transition-all shadow-lg shadow-primary-500/30 text-sm font-bold"
        >
          <Plus size={18} />
          Tambah Tahun Ajaran
        </button>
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
                  <th className="px-6 py-5">Tahun Ajaran</th>
                  <th className="px-6 py-5">Semester</th>
                  <th className="px-6 py-5">Status</th>
                  <th className="px-6 py-5 text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.map((item) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors group">
                    <td className="px-6 py-4">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center">
                          <Calendar size={18} />
                        </div>
                        <span className="text-sm font-bold text-slate-800">{item.tahun}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <span className={cn(
                        "inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border",
                        item.semester === 'Ganjil' ? "bg-amber-50 text-amber-700 border-amber-100" : "bg-blue-50 text-blue-700 border-blue-100"
                      )}>
                        {item.semester}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <button
                        onClick={() => handleToggleActive(item)}
                        className={cn(
                          "inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all",
                          item.is_active 
                            ? "bg-green-100 text-green-700 border border-green-200" 
                            : "bg-slate-100 text-slate-500 border border-slate-200 hover:bg-slate-200"
                        )}
                      >
                        {item.is_active ? <CheckCircle2 size={14} /> : <XCircle size={14} />}
                        {item.is_active ? 'Aktif' : 'Non-aktif'}
                      </button>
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
                {data.length === 0 && (
                  <tr>
                    <td colSpan={4} className="px-6 py-12 text-center">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4">
                        <Calendar size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-bold text-slate-600">Belum ada data tahun ajaran</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Modal Tambah/Edit */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-sm">
          <div className="bg-white rounded-3xl shadow-2xl w-full max-w-md overflow-hidden border border-white/20 transform transition-all">
            <div className="px-6 py-5 border-b border-slate-100 flex justify-between items-center bg-slate-50/50">
              <h3 className="text-lg font-extrabold text-slate-800">
                {isEditing ? 'Edit Tahun Ajaran' : 'Tambah Tahun Ajaran'}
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
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Tahun Ajaran</label>
                <input
                  type="text"
                  required
                  value={formData.tahun}
                  onChange={(e) => setFormData({...formData, tahun: e.target.value})}
                  placeholder="Contoh: 2025/2026"
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800"
                />
              </div>
              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Semester</label>
                <select
                  required
                  value={formData.semester}
                  onChange={(e) => setFormData({...formData, semester: e.target.value})}
                  className="w-full px-4 py-3 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all font-medium text-slate-800 bg-white"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>
              <div className="flex items-center gap-3">
                <input
                  type="checkbox"
                  id="is_active"
                  checked={formData.is_active}
                  onChange={(e) => setFormData({...formData, is_active: e.target.checked})}
                  className="w-4 h-4 text-primary-600 bg-slate-100 border-slate-300 rounded focus:ring-primary-500 cursor-pointer"
                />
                <label htmlFor="is_active" className="text-sm font-bold text-slate-700 cursor-pointer">Set sebagai Tahun Ajaran Aktif</label>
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
