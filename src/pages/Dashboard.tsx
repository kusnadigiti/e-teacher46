import { useState, useEffect } from 'react';
import { Users, GraduationCap, BookOpen, Briefcase, TrendingUp, Calendar, Library } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabase';

export default function Dashboard({ role }: { role: string | null }) {
  const [totalSiswa, setTotalSiswa] = useState(0);
  const [totalKelas, setTotalKelas] = useState(0);
  const [totalPKL, setTotalPKL] = useState(0);
  const [totalGuru, setTotalGuru] = useState(0);
  const [totalMapel, setTotalMapel] = useState(0);
  const [recentActivities, setRecentActivities] = useState<any[]>([]);
  const [upcomingSchedules, setUpcomingSchedules] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        
        // Fetch counts
        const [
          { count: siswaCount },
          { count: kelasCount },
          { count: pklCount },
          { count: mapelCount }
        ] = await Promise.all([
          supabase.from('siswa').select('*', { count: 'exact', head: true }),
          supabase.from('kelas').select('*', { count: 'exact', head: true }),
          supabase.from('pkl').select('*', { count: 'exact', head: true }),
          supabase.from('mata_pelajaran').select('*', { count: 'exact', head: true })
        ]);

        setTotalSiswa(siswaCount || 0);
        setTotalKelas(kelasCount || 0);
        setTotalPKL(pklCount || 0);
        setTotalMapel(mapelCount || 0);

        // Fetch users from API to count gurus
        try {
          const res = await fetch('/api/users');
          if (res.ok) {
            const users = await res.json();
            const guruCount = users.filter((u: any) => u.role === 'guru').length;
            setTotalGuru(guruCount);
          }
        } catch (e) {
          console.error("Failed to fetch users", e);
        }

        // Fetch recent activities (e.g., from nilai_teori, nilai_praktek, nilai_pkl)
        const [
          { data: recentTeori },
          { data: recentPraktek },
          { data: recentPKL }
        ] = await Promise.all([
          supabase
            .from('nilai_teori')
            .select('id, created_at, siswa(nama), mata_pelajaran(nama_mapel)')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('nilai_praktek')
            .select('id, created_at, siswa(nama), mata_pelajaran(nama_mapel)')
            .order('created_at', { ascending: false })
            .limit(3),
          supabase
            .from('nilai_pkl')
            .select('id, created_at, siswa(nama), pkl(nama_tempat)')
            .order('created_at', { ascending: false })
            .limit(3)
        ]);

        const activities = [];
        if (recentTeori) {
          activities.push(...recentTeori.map((item: any) => ({
            id: `teori-${item.id}`,
            type: 'Teori',
            title: `Penilaian Teori: ${item.mata_pelajaran?.nama_mapel || 'Mapel'}`,
            desc: `Nilai teori baru diinput untuk siswa ${item.siswa?.nama || 'Siswa'}.`,
            date: new Date(item.created_at)
          })));
        }
        
        if (recentPraktek) {
          activities.push(...recentPraktek.map((item: any) => ({
            id: `praktek-${item.id}`,
            type: 'Praktek',
            title: `Penilaian Praktek: ${item.mata_pelajaran?.nama_mapel || 'Mapel'}`,
            desc: `Nilai praktek baru diinput untuk siswa ${item.siswa?.nama || 'Siswa'}.`,
            date: new Date(item.created_at)
          })));
        }

        if (recentPKL) {
          activities.push(...recentPKL.map((item: any) => ({
            id: `pkl-${item.id}`,
            type: 'PKL',
            title: `Penilaian PKL: ${item.pkl?.nama_tempat || 'Tempat PKL'}`,
            desc: `Nilai PKL baru diinput untuk siswa ${item.siswa?.nama || 'Siswa'}.`,
            date: new Date(item.created_at)
          })));
        }

        // Sort by date descending
        activities.sort((a, b) => b.date.getTime() - a.date.getTime());
        setRecentActivities(activities.slice(0, 5));

        // Fetch Upcoming Schedules
        const { data: jadwalData } = await supabase
          .from('jadwal')
          .select('*')
          .gte('time_schedule', new Date().toISOString())
          .order('time_schedule', { ascending: true })
          .limit(4);

        if (jadwalData) {
          setUpcomingSchedules(jadwalData);
        }

      } catch (error) {
        console.error("Error fetching dashboard data:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchDashboardData();
  }, []);

  const stats = [
    { name: 'Total Siswa', value: loading ? '...' : totalSiswa.toString(), icon: Users, color: 'from-blue-500 to-cyan-400', shadow: 'shadow-blue-500/30' },
    { name: 'Total Kelas', value: loading ? '...' : totalKelas.toString(), icon: BookOpen, color: 'from-emerald-500 to-teal-400', shadow: 'shadow-emerald-500/30' },
    { name: 'Mata Pelajaran', value: loading ? '...' : totalMapel.toString(), icon: Library, color: 'from-indigo-500 to-blue-400', shadow: 'shadow-indigo-500/30' },
    { name: 'Data PKL', value: loading ? '...' : totalPKL.toString(), icon: Briefcase, color: 'from-amber-500 to-orange-400', shadow: 'shadow-amber-500/30' },
    { name: 'Guru', value: loading ? '...' : totalGuru.toString(), icon: GraduationCap, color: 'from-purple-500 to-pink-400', shadow: 'shadow-purple-500/30' },
  ];

  // Helper to format time ago
  const timeAgo = (date: Date) => {
    const seconds = Math.floor((new Date().getTime() - date.getTime()) / 1000);
    let interval = seconds / 31536000;
    if (interval > 1) return Math.floor(interval) + " tahun yang lalu";
    interval = seconds / 2592000;
    if (interval > 1) return Math.floor(interval) + " bulan yang lalu";
    interval = seconds / 86400;
    if (interval > 1) return Math.floor(interval) + " hari yang lalu";
    interval = seconds / 3600;
    if (interval > 1) return Math.floor(interval) + " jam yang lalu";
    interval = seconds / 60;
    if (interval > 1) return Math.floor(interval) + " menit yang lalu";
    return Math.floor(seconds) + " detik yang lalu";
  };

  return (
    <div className="space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 bg-gradient-to-r from-primary-50 to-white p-8 rounded-3xl border border-primary-100">
        <div>
          <h1 className="text-3xl font-extrabold text-slate-800 tracking-tight mb-2">Dashboard Overview</h1>
          <p className="text-slate-500 font-medium">
            Selamat datang kembali, <span className="font-bold text-primary-600 capitalize">{role}</span>. Berikut adalah ringkasan data hari ini.
          </p>
        </div>
        <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-xl shadow-sm border border-slate-100">
          <Calendar size={16} className="text-slate-400" />
          <span className="text-sm font-bold text-slate-600">Semester Genap 2025/2026</span>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-5">
        {stats.map((stat, index) => (
          <motion.div
            key={stat.name}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4, delay: index * 0.1 }}
            className="bg-white rounded-3xl shadow-sm border border-slate-100 p-6 relative overflow-hidden group hover:shadow-md transition-all"
          >
            <div className={`absolute -right-6 -top-6 w-24 h-24 bg-gradient-to-br ${stat.color} rounded-full opacity-10 group-hover:scale-150 transition-transform duration-500`}></div>
            <div className={`inline-flex p-3 rounded-2xl bg-gradient-to-br ${stat.color} text-white shadow-lg ${stat.shadow} mb-4`}>
              <stat.icon size={24} />
            </div>
            <div>
              <p className="text-3xl font-black text-slate-800 mb-1">{stat.value}</p>
              <p className="text-sm font-bold text-slate-400 uppercase tracking-wider">{stat.name}</p>
            </div>
          </motion.div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-slate-800">Aktivitas Terbaru</h2>
            <button className="text-sm font-bold text-primary-600 hover:text-primary-700">Lihat Semua</button>
          </div>
          <div className="space-y-6">
            {loading ? (
              <div className="text-center py-4 text-slate-500">Memuat aktivitas...</div>
            ) : recentActivities.length === 0 ? (
              <div className="text-center py-4 text-slate-500">Belum ada aktivitas terbaru.</div>
            ) : (
              recentActivities.map((activity) => (
                <div key={activity.id} className="flex items-start gap-4 group">
                  <div className="w-10 h-10 rounded-2xl bg-slate-50 border border-slate-100 flex items-center justify-center flex-shrink-0 group-hover:bg-primary-50 group-hover:border-primary-100 transition-colors">
                    <TrendingUp size={18} className="text-slate-400 group-hover:text-primary-500" />
                  </div>
                  <div className="flex-1 pb-6 border-b border-slate-50 group-last:border-0 group-last:pb-0">
                    <p className="text-base font-bold text-slate-800">{activity.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{activity.desc}</p>
                    <p className="text-xs font-bold text-slate-400 mt-2 uppercase tracking-wider">{timeAgo(activity.date)}</p>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>
        
        <div className="bg-white rounded-3xl shadow-sm border border-slate-100 p-8">
          <h2 className="text-xl font-extrabold text-slate-800 mb-6">Jadwal Mendatang</h2>
          <div className="space-y-4">
            {loading ? (
              <div className="text-center py-4 text-slate-500">Memuat jadwal...</div>
            ) : upcomingSchedules.length === 0 ? (
              <div className="text-center py-4 text-slate-500">Belum ada jadwal mendatang.</div>
            ) : (
              upcomingSchedules.map((item) => {
                const scheduleDate = new Date(item.time_schedule);
                const isToday = new Date().toDateString() === scheduleDate.toDateString();
                
                // Format time string
                const timeString = scheduleDate.toLocaleTimeString('id-ID', { hour: '2-digit', minute: '2-digit' });
                const dateString = isToday ? `Hari ini, ${timeString}` : scheduleDate.toLocaleDateString('id-ID', { weekday: 'long', day: 'numeric', month: 'short' }) + `, ${timeString}`;
                
                return (
                  <div key={item.id} className="p-5 rounded-2xl bg-slate-50 border border-slate-100 hover:shadow-md transition-shadow">
                    <div className={`inline-block px-3 py-1 rounded-lg text-xs font-bold mb-3 border bg-${item.color_theme}-50 text-${item.color_theme}-600 border-${item.color_theme}-100`}>
                      {dateString}
                    </div>
                    <p className="text-base font-bold text-slate-800">{item.title}</p>
                    <p className="text-sm text-slate-500 mt-1">{item.description}</p>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
