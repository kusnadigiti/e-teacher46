import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Printer, Filter, BookOpen } from 'lucide-react';

interface Kelas {
  id: string;
  nama_kelas: string;
}

interface MataPelajaran {
  id: string;
  nama_mapel: string;
}

interface NilaiTeori {
  id: string;
  siswa_id: string;
  mata_pelajaran_id: string;
  nilai_1: number;
  nilai_2: number;
  nilai_3: number;
  rata_rata: number;
  semester: string;
  siswa?: {
    nama: string;
    nis: string;
    kelas_id: string;
    kelas?: {
      nama_kelas: string;
    };
  };
  mata_pelajaran?: {
    nama_mapel: string;
  };
}

export default function LaporanTeori() {
  const [nilaiTeori, setNilaiTeori] = useState<NilaiTeori[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [mapelList, setMapelList] = useState<MataPelajaran[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterKelas, setFilterKelas] = useState<string>('');
  const [filterMapel, setFilterMapel] = useState<string>('');
  const [filterSemester, setFilterSemester] = useState<string>('');

  const fetchData = async () => {
    try {
      setLoading(true);
      
      // Fetch Kelas
      const { data: kelasData } = await supabase.from('kelas').select('id, nama_kelas').order('nama_kelas');
      if (kelasData) setKelasList(kelasData);

      // Fetch Mapel
      const { data: mapelData } = await supabase.from('mata_pelajaran').select('id, nama_mapel').order('nama_mapel');
      if (mapelData) setMapelList(mapelData);

      // Fetch Nilai Teori
      const { data: nilaiData, error: nilaiError } = await supabase
        .from('nilai_teori')
        .select('*, siswa(nama, nis, kelas_id, kelas(nama_kelas)), mata_pelajaran(nama_mapel)')
        .order('created_at', { ascending: false });
      
      if (nilaiError) throw nilaiError;
      setNilaiTeori(nilaiData || []);
      
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const contentRef = useRef<HTMLDivElement>(null);

  const handlePrint = () => {
    const printWindow = window.open('', '_blank');
    if (!printWindow) {
      alert('Mohon izinkan pop-up browser Anda untuk mencetak laporan.');
      return;
    }

    const content = contentRef.current?.innerHTML;
    if (!content) return;

    const styles = Array.from(document.querySelectorAll('style, link[rel="stylesheet"]'))
      .map(node => node.outerHTML)
      .join('\n');

    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
        <head>
          <title>Cetak Laporan Nilai Teori</title>
          ${styles}
          <style>
            @media print {
              @page { margin: 2cm; }
              body { 
                -webkit-print-color-adjust: exact; 
                print-color-adjust: exact; 
                background-color: white !important;
              }
              .print\\:hidden { display: none !important; }
            }
          </style>
        </head>
        <body class="bg-white text-black">
          ${content}
          <script>
            window.onload = () => {
              setTimeout(() => {
                window.print();
                // Optional: window.close() after print
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  // Apply filters
  const filteredData = nilaiTeori.filter(item => {
    const matchKelas = filterKelas ? item.siswa?.kelas_id === filterKelas : true;
    const matchMapel = filterMapel ? item.mata_pelajaran_id === filterMapel : true;
    const matchSemester = filterSemester ? item.semester === filterSemester : true;
    return matchKelas && matchMapel && matchSemester;
  });

  return (
    <div className="space-y-6" ref={contentRef}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Laporan Nilai Teori</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Rekapitulasi nilai teori siswa</p>
        </div>
        <button 
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 transition-all shadow-sm text-sm font-bold"
        >
          <Printer size={18} />
          Cetak Laporan
        </button>
      </div>

      {/* Filter Section - Hidden when printing */}
      <div className="bg-white p-5 rounded-3xl shadow-sm border border-slate-100 print:hidden">
        <div className="flex items-center gap-2 mb-4 text-slate-800 font-bold">
          <Filter size={18} className="text-primary-500" />
          <h3>Filter Laporan</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Kelas</label>
            <select
              value={filterKelas}
              onChange={(e) => setFilterKelas(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-medium text-slate-700"
            >
              <option value="">Semua Kelas</option>
              {kelasList.map(k => (
                <option key={k.id} value={k.id}>{k.nama_kelas}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Mata Pelajaran</label>
            <select
              value={filterMapel}
              onChange={(e) => setFilterMapel(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-medium text-slate-700"
            >
              <option value="">Semua Mata Pelajaran</option>
              {mapelList.map(m => (
                <option key={m.id} value={m.id}>{m.nama_mapel}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs font-bold text-slate-500 uppercase tracking-wider mb-1.5">Semester</label>
            <select
              value={filterSemester}
              onChange={(e) => setFilterSemester(e.target.value)}
              className="w-full px-4 py-2.5 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-medium text-slate-700"
            >
              <option value="">Semua Semester</option>
              <option value="Ganjil">Ganjil</option>
              <option value="Genap">Genap</option>
            </select>
          </div>
        </div>
      </div>

      {/* Print Header - Only visible when printing */}
      <div className="hidden print:block text-center mb-8">
        <h1 className="text-2xl font-bold text-black uppercase">Laporan Nilai Teori Siswa</h1>
        <p className="text-sm text-black mt-1">
          {filterKelas ? `Kelas: ${kelasList.find(k => k.id === filterKelas)?.nama_kelas}` : 'Semua Kelas'} | 
          {filterMapel ? ` Mata Pelajaran: ${mapelList.find(m => m.id === filterMapel)?.nama_mapel}` : ' Semua Mata Pelajaran'} | 
          {filterSemester ? ` Semester: ${filterSemester}` : ' Semua Semester'}
        </p>
        <hr className="border-black mt-4 border-2" />
      </div>

      {/* Table Section */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden print:border-none print:shadow-none print:rounded-none">
        {loading ? (
          <div className="p-12 flex justify-center print:hidden">
            <Loader2 className="animate-spin text-primary-500" size={32} />
          </div>
        ) : error ? (
          <div className="p-6 text-center text-red-500 font-medium print:hidden">{error}</div>
        ) : (
          <div className="overflow-x-auto print:overflow-visible">
            <table className="w-full text-left border-collapse print:text-sm">
              <thead>
                <tr className="bg-slate-50/50 border-b border-slate-100 text-xs font-bold text-slate-500 uppercase tracking-widest print:bg-transparent print:text-black print:border-black">
                  <th className="px-6 py-5 print:py-2 print:px-2 w-16 text-center">No</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">NIS</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Nama Siswa</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Kelas</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Mata Pelajaran</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Semester</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Nilai 1</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Nilai 2</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Nilai 3</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Rata-rata</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 print:divide-black/20">
                {filteredData.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors print:hover:bg-transparent">
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-500 print:text-black">{index + 1}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.siswa?.nis}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-bold text-slate-800 print:text-black">{item.siswa?.nama}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.siswa?.kelas?.nama_kelas}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.mata_pelajaran?.nama_mapel}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-600 print:text-black">{item.semester}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-600 print:text-black">{item.nilai_1 ?? '-'}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-600 print:text-black">{item.nilai_2 ?? '-'}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-600 print:text-black">{item.nilai_3 ?? '-'}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center">
                      <span className={`inline-flex items-center px-2.5 py-1 rounded-lg text-xs font-bold border print:border-none print:p-0 print:text-sm ${
                        item.rata_rata >= 80 ? 'bg-emerald-50 text-emerald-700 border-emerald-200 print:text-black' : 
                        item.rata_rata >= 60 ? 'bg-amber-50 text-amber-700 border-amber-200 print:text-black' : 
                        'bg-red-50 text-red-700 border-red-200 print:text-black'
                      }`}>
                        {item.rata_rata ?? '-'}
                      </span>
                    </td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={10} className="px-6 py-12 text-center print:py-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4 print:hidden">
                        <BookOpen size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-bold text-slate-600 print:text-black">Tidak ada data ditemukan</p>
                      <p className="text-xs text-slate-400 mt-1 print:hidden">Coba sesuaikan filter pencarian Anda.</p>
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </div>
      
      {/* Print Footer - Only visible when printing */}
      <div className="hidden print:block mt-12 text-right text-sm text-black">
        <p>Dicetak pada: {new Date().toLocaleDateString('id-ID', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</p>
        <br /><br /><br />
        <p className="font-bold">( .......................................... )</p>
        <p>Tanda Tangan</p>
      </div>
    </div>
  );
}
