import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { 
  LayoutDashboard, 
  Users, 
  GraduationCap, 
  Briefcase, 
  BookOpenCheck,
  ClipboardList,
  FileBarChart,
  LogOut,
  Menu,
  X,
  BookOpen,
  ShieldCheck,
  Calendar
} from 'lucide-react';
import { cn } from '../lib/utils';
import { motion } from 'motion/react';

interface AppLayoutProps {
  role: string | null;
}

export default function AppLayout({ role }: AppLayoutProps) {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const navigate = useNavigate();

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate('/login');
  };

  const navigation = [
    { name: 'Dashboard', href: '/app/dashboard', icon: LayoutDashboard },
    {
      name: 'Data Master',
      icon: Users,
      children: [
        { name: 'Siswa', href: '/app/master/siswa', icon: GraduationCap },
        { name: 'Kelas', href: '/app/master/kelas', icon: BookOpen },
        { name: 'Mata Pelajaran', href: '/app/master/mata-pelajaran', icon: BookOpen },
        { name: 'PKL', href: '/app/master/pkl', icon: Briefcase },
        { name: 'Tahun Ajaran', href: '/app/master/tahun-ajaran', icon: Calendar },
      ],
    },
    {
      name: 'Penilaian',
      icon: BookOpenCheck,
      children: [
        { name: 'Nilai Teori', href: '/app/penilaian/teori', icon: ClipboardList },
        { name: 'Nilai Praktek', href: '/app/penilaian/praktek', icon: ClipboardList },
        { name: 'Nilai PKL', href: '/app/penilaian/pkl', icon: ClipboardList },
      ],
    },
    {
      name: 'Laporan',
      icon: FileBarChart,
      children: [
        { name: 'Laporan Teori', href: '/app/laporan/teori', icon: FileBarChart },
        { name: 'Laporan Praktek', href: '/app/laporan/praktek', icon: FileBarChart },
        { name: 'Laporan Penilaian Laporan PKL', href: '/app/laporan/pkl', icon: FileBarChart },
      ],
    },
  ];

  if (role === 'admin') {
    navigation.push({
      name: 'User Management',
      href: '/app/users',
      icon: ShieldCheck,
    } as any);
  }

  return (
    <div className="min-h-screen bg-[#f3f4f6] flex p-4 sm:p-6 gap-6 font-sans print:bg-white print:p-0">
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 z-40 bg-slate-900/40 backdrop-blur-sm lg:hidden rounded-3xl m-4"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Floating Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-4 left-4 z-50 w-72 bg-white/90 backdrop-blur-xl rounded-3xl shadow-xl border border-white/60 transform transition-all duration-300 ease-in-out lg:translate-x-0 lg:static lg:flex-shrink-0 flex flex-col overflow-hidden print:hidden",
          sidebarOpen ? "translate-x-0" : "-translate-x-[120%]"
        )}
      >
        <div className="h-20 flex items-center px-8 border-b border-slate-100/50 bg-white/50">
          <div className="flex items-center gap-3 text-primary-600">
            <div className="bg-gradient-to-br from-primary-500 to-primary-600 p-2 rounded-xl text-white shadow-md shadow-primary-500/20">
              <BookOpen size={20} />
            </div>
            <span className="text-xl font-extrabold text-slate-800 tracking-tight">AdminGuru</span>
          </div>
          <button 
            onClick={() => setSidebarOpen(false)}
            className="ml-auto lg:hidden text-slate-400 hover:text-slate-700 bg-slate-100 p-2 rounded-full"
          >
            <X size={16} />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto py-6 px-4 space-y-2 custom-scrollbar">
          {navigation.map((item) => (
            <div key={item.name}>
              {item.children ? (
                <div className="mb-4">
                  <div className="px-4 py-2 text-[11px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                    {item.name}
                  </div>
                  <div className="mt-1 space-y-1 pl-2">
                    {item.children.map((child) => (
                      <NavLink
                        key={child.name}
                        to={child.href}
                        onClick={() => setSidebarOpen(false)}
                        className={({ isActive }) =>
                          cn(
                            "group flex items-center px-4 py-3 text-sm font-semibold rounded-2xl transition-all duration-300",
                            isActive
                              ? "bg-primary-500 text-white shadow-md shadow-primary-500/20 translate-x-1"
                              : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1"
                          )
                        }
                      >
                        <child.icon
                          className={cn(
                            "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                            "text-inherit opacity-80"
                          )}
                          aria-hidden="true"
                        />
                        {child.name}
                      </NavLink>
                    ))}
                  </div>
                </div>
              ) : (
                <NavLink
                  to={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    cn(
                      "group flex items-center px-4 py-3 text-sm font-semibold rounded-2xl transition-all duration-300 mb-2",
                      isActive
                        ? "bg-primary-500 text-white shadow-md shadow-primary-500/20 translate-x-1"
                        : "text-slate-500 hover:bg-slate-50 hover:text-slate-900 hover:translate-x-1"
                    )
                  }
                >
                  <item.icon
                    className={cn(
                      "mr-3 flex-shrink-0 h-5 w-5 transition-colors",
                      "text-inherit opacity-80"
                    )}
                    aria-hidden="true"
                  />
                  {item.name}
                </NavLink>
              )}
            </div>
          ))}
        </div>
        
        <div className="p-4 bg-white/50 border-t border-slate-100/50">
          <div className="px-4 py-4 bg-gradient-to-br from-slate-50 to-slate-100 rounded-2xl border border-slate-200/50 flex items-center justify-between">
            <div>
              <p className="text-[10px] text-slate-400 font-bold uppercase tracking-widest mb-0.5">Akses Login</p>
              <p className="text-sm font-extrabold text-slate-800 capitalize">{role || 'User'}</p>
            </div>
            <div className="w-8 h-8 rounded-full bg-primary-100 text-primary-600 flex items-center justify-center font-bold text-xs">
              {role ? role.charAt(0).toUpperCase() : 'U'}
            </div>
          </div>
        </div>
      </aside>

      {/* Main content area */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative z-10 print:overflow-visible print:bg-white">
        {/* Floating Header */}
        <header className="bg-white/80 backdrop-blur-xl border border-white/60 shadow-sm rounded-3xl h-20 flex items-center justify-between px-6 mb-6 print:hidden">
          <div className="flex items-center gap-4">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-slate-500 hover:text-slate-800 focus:outline-none bg-slate-100 p-2.5 rounded-xl transition-colors"
            >
              <Menu size={20} />
            </button>
            <div className="hidden sm:block">
              <h2 className="text-slate-800 font-bold text-lg">Sistem Administrasi</h2>
              <p className="text-slate-400 text-xs font-medium">Tahun Ajaran 2025/2026</p>
            </div>
          </div>
          
          <div className="flex items-center gap-4">
            <button
              onClick={handleLogout}
              className="flex items-center gap-2 px-5 py-2.5 text-sm font-bold text-red-600 bg-red-50 border border-red-100 rounded-2xl hover:bg-red-600 hover:text-white transition-all duration-300 shadow-sm"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Keluar</span>
            </button>
          </div>
        </header>

        {/* Main scrollable content inside a card */}
        <main className="flex-1 overflow-y-auto bg-white rounded-3xl shadow-sm border border-slate-100 p-6 sm:p-8 relative print:overflow-visible print:p-0 print:m-0 print:border-none print:shadow-none print:rounded-none">
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.4 }}
            className="max-w-7xl mx-auto h-full print:max-w-none"
          >
            <Outlet />
          </motion.div>
        </main>
      </div>
    </div>
  );
}
