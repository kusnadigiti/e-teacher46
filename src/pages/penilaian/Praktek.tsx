import React, { useState, useEffect } from 'react';
import { supabase } from '../../lib/supabase';
import { Plus, Edit2, Trash2, Loader2, ShieldAlert, BookOpen, Search } from 'lucide-react';
import Swal from 'sweetalert2';

interface Siswa {
  id: string;
  nama: string;
  nis: string;
  kelas?: {
    nama_kelas: string;
  };
}

interface MataPelajaran {
  id: string;
  nama_mapel: string;
}

interface NilaiPraktek {
  id: string;
  siswa_id: string;
  mata_pelajaran_id: string;
  nilai_1: number;
  nilai_2: number;
  nilai_3: number;
  rata_rata: number;
  semester: string;
  siswa?: Siswa;
  mata_pelajaran?: MataPelajaran;
}

export default function PenilaianPraktek() {
  const [nilaiPraktek, setNilaiPraktek] = useState<NilaiPraktek[]>([]);
  const [siswaList, setSiswaList] = useState<Siswa[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [formData, setFormData] = useState({ 
    siswa_id: '', 
    mata_pelajaran_id: '', 
    nilai_1: '', 
    nilai_2: '', 
    nilai_3: '', 
    semester: 'Ganjil' 
  });
  const [submitting, setSubmitting] = useState(false);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [searchTerm, setSearchTerm] = useState('');
  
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

      // Fetch Mata Pelajaran for dropdown
      const { data: mapelData, error: mapelError } = await supabase
        .from('mata_pelajaran')
        .select('id, nama_mapel')
        .order('nama_mapel');
      if (mapelError) throw mapelError;
      setMapelList(mapelData || []);

      // Fetch Nilai Praktek
      const { data: nilaiData, error: nilaiError } = await supabase
        .from('nilai_praktek')
        .select('*, siswa(id, nama, nis, kelas(nama_kelas)), mata_pelajaran(id, nama_mapel)')
        .order('created_at', { ascending: false });
      if (nilaiError) throw nilaiError;
      setNilaiPraktek(nilaiData || []);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleOpenModal = (n?: NilaiPraktek) => {
    if (n) {
      setIsEditing(true);
      setCurrentId(n.id);
      setFormData({ 
        siswa_id: n.siswa_id, 
        mata_pelajaran_id: n.mata_pelajaran_id, 
        nilai_1: n.nilai_1?.toString() || '0',
        nilai_2: n.nilai_2?.toString() || '0',
        nilai_3: n.nilai_3?.toString() || '0',
        semester: n.semester
      });
    } else {
      setIsEditing(false);
      setCurrentId(null);
      setFormData({ 
        siswa_id: siswaList.length > 0 ? siswaList[0].id : '', 
        mata_pelajaran_id: mapelList.length > 0 ? mapelList[0].id : '', 
        nilai_1: '',
        nilai_2: '',
        nilai_3: '',
        semester: 'Ganjil'
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    // Validasi duplikasi: satu siswa hanya boleh punya satu nilai per mapel dan semester
    const isDuplicate = nilaiPraktek.some((n) => {
      const isSameStudent = n.siswa_id === formData.siswa_id;
      const isSameMapel = n.mata_pelajaran_id === formData.mata_pelajaran_id;
      const isSameSemester = n.semester === formData.semester;
      const isNotCurrent = isEditing ? n.id !== currentId : true;
      return isSameStudent && isSameMapel && isSameSemester && isNotCurrent;
    });

    if (isDuplicate) {
      Swal.fire('Peringatan!', 'Siswa ini sudah memiliki nilai untuk mata pelajaran dan semester yang dipilih.', 'warning');
      setSubmitting(false);
      return;
    }

    try {
      const n1 = parseFloat(formData.nilai_1) || 0;
      const n2 = parseFloat(formData.nilai_2) || 0;
      const n3 = parseFloat(formData.nilai_3) || 0;
      const rata_rata = (n1 + n2 + n3) / 3;

      const payload = {
        siswa_id: formData.siswa_id,
        mata_pelajaran_id: formData.mata_pelajaran_id,
        semester: formData.semester,
        nilai_1: n1,
        nilai_2: n2,
        nilai_3: n3,
        rata_rata: parseFloat(rata_rata.toFixed(2))
      };

      if (isEditing && currentId) {
        const { error } = await supabase.from('nilai_praktek').update(payload).eq('id', currentId);
        if (error) throw error;
        Swal.fire('Berhasil!', 'Data nilai berhasil diperbarui.', 'success');
      } else {
        const { error } = await supabase.from('nilai_praktek').insert([payload]);
        if (error) throw error;
        Swal.fire('Berhasil!', 'Data nilai berhasil ditambahkan.', 'success');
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
        const { error } = await supabase.from('nilai_praktek').delete().eq('id', id);
        if (error) throw error;
        fetchData();
        Swal.fire('Terhapus!', 'Data berhasil dihapus.', 'success');
      } catch (err: any) {
        setError(err.message);
        Swal.fire('Error!', err.message, 'error');
      }
    }
  };

  const filteredData = nilaiPraktek.filter(item => {
    const searchLower = searchTerm.toLowerCase();
    return (
      item.siswa?.nama?.toLowerCase().includes(searchLower) ||
      item.siswa?.nis?.toLowerCase().includes(searchLower) ||
      item.mata_pelajaran?.nama_mapel?.toLowerCase().includes(searchLower)
    );
  });

  const totalPages = Math.ceil(filteredData.length / itemsPerPage);
  const paginatedData = filteredData.slice((currentPage - 1) * itemsPerPage, currentPage * itemsPerPage);
  const currentPageIds = paginatedData.map(item => item.id);
  const isAllCurrentPageSelected = currentPageIds.length > 0 && currentPageIds.every(id => selectedIds.includes(id));

  useEffect(() => {
    if (currentPage > totalPages && totalPages > 0) {
      setCurrentPage(totalPages);
    }
  }, [filteredData.length, currentPage, totalPages]);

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
        const { error } = await supabase.from('nilai_praktek').delete().in('id', selectedIds);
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
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Penilaian Praktek</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Kelola data nilai praktek siswa</p>
        </div>
        <div className="flex flex-col sm:flex-row gap-3">
          <div className="relative">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-4 w-4 text-slate-400" />
            </div>
            <input
              type="text"
              placeholder="Cari siswa, NIS, atau mapel..."
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                setCurrentPage(1);
              }}
              className="pl-10 pr-4 py-2.5 w-full sm:w-64 border border-slate-200 rounded-2xl focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all text-sm font-medium text-slate-700"
            />
          </div>
          <button 
            onClick={() => handleOpenModal()}
            className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-primary-600 text-white rounded-2xl hover:bg-primary-700 transition-all shadow-sm hover:shadow text-sm font-bold"
          >
            <Plus size={18} />
            Tambah Nilai
          </button>
        </div>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-start gap-3">
          <ShieldAlert className="text-red-500 mt-0.5" size={20} />
          <div>
            <h3 className="text-sm font-bold text-red-800">Terjadi Kesalahan</h3>
            <p className="text-sm text-red-600 mt-1">{error}</p>
            {error.includes('nilai_praktek') && (
              <p className="text-sm text-red-600 mt-2 font-medium">
                Pastikan tabel "nilai_praktek" sudah diperbarui dengan kolom nilai_1, nilai_2, nilai_3, dan rata_rata.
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
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Mata Pelajaran</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider">Semester</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Nilai 1</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Nilai 2</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Nilai 3</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-center">Rata-rata</th>
                <th className="p-4 text-xs font-bold text-slate-500 uppercase tracking-wider text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                <tr>
                  <td colSpan={9} className="p-8 text-center">
                    <Loader2 className="animate-spin mx-auto text-primary-500 mb-3" size={32} />
                    <p className="text-slate-500 text-sm font-medium">Memuat data...</p>
                  </td>
                </tr>
              ) : paginatedData.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-12 text-center">
                    <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
                      <BookOpen className="text-slate-400" size={24} />
                    </div>
                    <p className="text-slate-600 font-bold">
                      {searchTerm ? 'Data tidak ditemukan' : 'Belum ada data nilai'}
                    </p>
                    {!searchTerm && <p className="text-slate-400 text-sm mt-1">Mulai tambahkan nilai praktek siswa</p>}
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
                      <div className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 text-xs font-bold border border-blue-100">
                        <BookOpen size={12} />
                        {item.mata_pelajaran?.nama_mapel}
                      </div>
                    </td>
                    <td className="p-4">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-bold ${
                        item.semester === 'Ganjil' 
                          ? 'bg-amber-100 text-amber-800' 
                          : 'bg-emerald-100 text-emerald-800'
                      }`}>
                        {item.semester}
                      </span>
                    </td>
                    <td className="p-4 text-center">
                      <div className="font-bold text-slate-700">{item.nilai_1 ?? '-'}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="font-bold text-slate-700">{item.nilai_2 ?? '-'}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="font-bold text-slate-700">{item.nilai_3 ?? '-'}</div>
                    </td>
                    <td className="p-4 text-center">
                      <div className="font-bold text-primary-700 text-lg bg-primary-50 px-2 py-1 rounded-lg inline-block">{item.rata_rata ?? '-'}</div>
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
              Menampilkan {((currentPage - 1) * itemsPerPage) + 1} - {Math.min(currentPage * itemsPerPage, filteredData.length)} dari {filteredData.length} data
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
                {isEditing ? 'Edit Nilai Praktek' : 'Tambah Nilai Praktek'}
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
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Mata Pelajaran</label>
                <select 
                  required
                  value={formData.mata_pelajaran_id}
                  onChange={(e) => setFormData({...formData, mata_pelajaran_id: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                >
                  {mapelList.map(m => (
                    <option key={m.id} value={m.id}>{m.nama_mapel}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-bold text-slate-700 mb-1.5">Semester</label>
                <select 
                  required
                  value={formData.semester}
                  onChange={(e) => setFormData({...formData, semester: e.target.value})}
                  className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                >
                  <option value="Ganjil">Ganjil</option>
                  <option value="Genap">Genap</option>
                </select>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Nilai 1</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.nilai_1}
                    onChange={(e) => setFormData({...formData, nilai_1: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Nilai 2</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.nilai_2}
                    onChange={(e) => setFormData({...formData, nilai_2: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                    placeholder="0"
                  />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-700 mb-1.5">Nilai 3</label>
                  <input 
                    type="number" 
                    required
                    min="0"
                    max="100"
                    step="0.01"
                    value={formData.nilai_3}
                    onChange={(e) => setFormData({...formData, nilai_3: e.target.value})}
                    className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
                    placeholder="0"
                  />
                </div>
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
