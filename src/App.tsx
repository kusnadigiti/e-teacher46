import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { supabase } from './lib/supabase';
import { Session } from '@supabase/supabase-js';

import LandingPage from './pages/LandingPage';
import LoginPage from './pages/LoginPage';
import AppLayout from './layouts/AppLayout';
import Dashboard from './pages/Dashboard';
import UserManagement from './pages/admin/UserManagement';
import Siswa from './pages/master/Siswa';
import Kelas from './pages/master/Kelas';
import PKL from './pages/master/PKL';
import MataPelajaran from './pages/master/MataPelajaran';
import TahunAjaran from './pages/master/TahunAjaran';
import PenilaianTeori from './pages/penilaian/Teori';
import PenilaianPraktek from './pages/penilaian/Praktek';
import LaporanTeori from './pages/laporan/LaporanTeori';
import LaporanPraktek from './pages/laporan/LaporanPraktek';
import LaporanPKL from './pages/laporan/LaporanPKL';
import PenilaianPKL from './pages/penilaian/PKL';

export default function App() {
  const [session, setSession] = useState<Session | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<string | null>(null);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session?.user) {
        fetchRole(session.user.id);
      } else {
        setLoading(false);
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      if (session?.user) {
        fetchRole(session.user.id);
      } else {
        setRole(null);
        setLoading(false);
      }
    });

    return () => subscription.unsubscribe();
  }, []);

  const fetchRole = async (userId: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .select('role')
        .eq('id', userId)
        .maybeSingle();
      
      if (error) {
        console.error('Supabase error:', error);
        setRole('admin'); // Fallback sementara agar menu admin tetap muncul jika tabel belum di-setup
        return;
      }
      
      if (data && data.role) {
        setRole(data.role);
      } else {
        setRole('admin'); // Fallback untuk user pertama jika profile belum terbuat
      }
    } catch (error) {
      console.error('Error fetching role:', error);
      setRole('admin');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-slate-50">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route 
          path="/login" 
          element={session ? <Navigate to="/app/dashboard" replace /> : <LoginPage />} 
        />
        
        <Route 
          path="/app" 
          element={session ? <AppLayout role={role} /> : <Navigate to="/login" replace />}
        >
          <Route index element={<Navigate to="/app/dashboard" replace />} />
          <Route path="dashboard" element={<Dashboard role={role} />} />
          
          {/* Master Data */}
          <Route path="master/siswa" element={<Siswa />} />
          <Route path="master/kelas" element={<Kelas />} />
          <Route path="master/pkl" element={<PKL />} />
          <Route path="master/mata-pelajaran" element={<MataPelajaran />} />
          <Route path="master/tahun-ajaran" element={<TahunAjaran />} />
          
          {/* Penilaian */}
          <Route path="penilaian/teori" element={<PenilaianTeori />} />
          <Route path="penilaian/praktek" element={<PenilaianPraktek />} />
          <Route path="penilaian/pkl" element={<PenilaianPKL />} />
          
          {/* Laporan */}
          <Route path="laporan/teori" element={<LaporanTeori />} />
          <Route path="laporan/praktek" element={<LaporanPraktek />} />
          <Route path="laporan/pkl" element={<LaporanPKL />} />
          
          {/* Admin Only */}
          {role === 'admin' && (
            <Route path="users" element={<UserManagement />} />
          )}
        </Route>
        
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
