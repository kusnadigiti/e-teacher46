import React, { useState, useEffect, useRef } from 'react';
import { supabase } from '../../lib/supabase';
import { Loader2, Printer, Briefcase, Filter } from 'lucide-react';

interface Kelas {
  id: string;
  nama_kelas: string;
}

interface PKL {
  id: string;
  nama_tempat: string;
}

interface NilaiPKL {
  id: string;
  siswa_id: string;
  pkl_id: string;
  nilai: number;
  keterangan: string;
  siswa?: {
    nama: string;
    nis: string;
    kelas_id: string;
    kelas?: {
      nama_kelas: string;
    };
  };
  pkl?: {
    nama_tempat: string;
  };
}

export default function LaporanPKL() {
  const [nilaiPKL, setNilaiPKL] = useState<NilaiPKL[]>([]);
  const [kelasList, setKelasList] = useState<Kelas[]>([]);
  const [pklList, setPklList] = useState<PKL[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Filters
  const [filterKelas, setFilterKelas] = useState<string>('');
  const [filterPkl, setFilterPkl] = useState<string>('');

  const fetchData = async () => {
    try {
      setLoading(true);

      // Fetch Kelas
      const { data: kelasData } = await supabase.from('kelas').select('id, nama_kelas').order('nama_kelas');
      if (kelasData) setKelasList(kelasData);

      // Fetch PKL
      const { data: pklData } = await supabase.from('pkl').select('id, nama_tempat').order('nama_tempat');
      if (pklData) setPklList(pklData);

      // Fetch Nilai PKL
      const { data: nilaiData, error: nilaiError } = await supabase
        .from('nilai_pkl')
        .select('*, siswa(nama, nis, kelas_id, kelas(nama_kelas)), pkl(nama_tempat)')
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
          <title>Cetak Laporan Penilaian Laporan PKL</title>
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
              }, 500);
            };
          </script>
        </body>
      </html>
    `);
    printWindow.document.close();
  };

  const filteredData = nilaiPKL.filter(item => {
    if (filterKelas && item.siswa?.kelas_id !== filterKelas) return false;
    if (filterPkl && item.pkl_id !== filterPkl) return false;
    return true;
  });

  return (
    <div className="space-y-6" ref={contentRef}>
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-800 tracking-tight">Laporan Penilaian Laporan PKL</h1>
          <p className="text-sm text-slate-500 mt-1 font-medium">Rekapitulasi data penilaian laporan Praktik Kerja Lapangan</p>
        </div>
        <button 
          onClick={handlePrint}
          className="inline-flex items-center justify-center gap-2 px-5 py-2.5 bg-white border border-slate-200 text-slate-700 rounded-2xl hover:bg-slate-50 transition-all shadow-sm text-sm font-bold"
        >
          <Printer size={18} />
          Cetak Laporan
        </button>
      </div>

      {/* Filters - Hidden when printing */}
      <div className="bg-white p-4 rounded-2xl shadow-sm border border-slate-100 print:hidden flex flex-col sm:flex-row gap-4">
        <div className="flex items-center gap-2 text-slate-500 font-medium px-2">
          <Filter size={18} />
          <span className="text-sm">Filter:</span>
        </div>
        <select 
          value={filterKelas}
          onChange={(e) => setFilterKelas(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
        >
          <option value="">Semua Kelas</option>
          {kelasList.map(k => (
            <option key={k.id} value={k.id}>{k.nama_kelas}</option>
          ))}
        </select>
        <select 
          value={filterPkl}
          onChange={(e) => setFilterPkl(e.target.value)}
          className="px-4 py-2 bg-slate-50 border border-slate-200 rounded-xl focus:ring-2 focus:ring-primary-500 focus:border-primary-500 transition-all text-sm font-medium"
        >
          <option value="">Semua Tempat PKL</option>
          {pklList.map(p => (
            <option key={p.id} value={p.id}>{p.nama_tempat}</option>
          ))}
        </select>
      </div>

      {/* Print Header - Only visible when printing */}
      <div className="hidden print:block text-center mb-8">
        <h1 className="text-2xl font-bold text-black uppercase">Laporan Penilaian Laporan PKL</h1>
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
                  <th className="px-6 py-5 print:py-2 print:px-2">Siswa</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Kelas</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Tempat PKL</th>
                  <th className="px-6 py-5 print:py-2 print:px-2 text-center">Nilai</th>
                  <th className="px-6 py-5 print:py-2 print:px-2">Keterangan</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 print:divide-black/20">
                {filteredData.map((item, index) => (
                  <tr key={item.id} className="hover:bg-slate-50/50 transition-colors print:hover:bg-transparent">
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-medium text-slate-500 print:text-black">{index + 1}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2">
                      <div className="text-sm font-bold text-slate-800 print:text-black">{item.siswa?.nama}</div>
                      <div className="text-xs text-slate-500 print:text-black">{item.siswa?.nis}</div>
                    </td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.siswa?.kelas?.nama_kelas}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.pkl?.nama_tempat}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-center text-sm font-bold text-slate-800 print:text-black">{item.nilai}</td>
                    <td className="px-6 py-4 print:py-2 print:px-2 text-sm font-medium text-slate-600 print:text-black">{item.keterangan || '-'}</td>
                  </tr>
                ))}
                {filteredData.length === 0 && (
                  <tr>
                    <td colSpan={6} className="px-6 py-12 text-center print:py-4">
                      <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-slate-50 mb-4 print:hidden">
                        <Briefcase size={24} className="text-slate-400" />
                      </div>
                      <p className="text-sm font-bold text-slate-600 print:text-black">Tidak ada data ditemukan</p>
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
