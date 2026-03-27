import { Link } from 'react-router-dom';
import { BookOpen, Users, FileText, ArrowRight, ShieldCheck, Sparkles, CheckCircle2 } from 'lucide-react';
import { motion } from 'motion/react';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#f3f4f6] font-sans text-slate-900 overflow-hidden relative">
      {/* Background decorative elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden -z-10">
        <div className="absolute -top-[20%] -right-[10%] w-[70%] h-[70%] rounded-full bg-gradient-to-b from-primary-200/40 to-transparent blur-3xl"></div>
        <div className="absolute top-[40%] -left-[10%] w-[50%] h-[50%] rounded-full bg-gradient-to-t from-blue-200/40 to-transparent blur-3xl"></div>
      </div>

      {/* Navbar */}
      <nav className="fixed top-6 left-1/2 -translate-x-1/2 w-[95%] max-w-7xl bg-white/80 backdrop-blur-xl border border-white/60 shadow-sm rounded-3xl z-50">
        <div className="px-6 sm:px-8">
          <div className="flex justify-between h-20 items-center">
            <div className="flex items-center gap-3">
              <div className="bg-gradient-to-br from-primary-500 to-primary-600 p-2.5 rounded-2xl text-white shadow-lg shadow-primary-500/30">
                <BookOpen size={24} />
              </div>
              <span className="font-extrabold text-2xl tracking-tight text-slate-800">AdminGuru</span>
            </div>
            <div>
              <Link 
                to="/login"
                className="inline-flex items-center justify-center px-8 py-3 border border-transparent text-sm font-bold rounded-2xl text-white bg-slate-900 hover:bg-slate-800 shadow-lg shadow-slate-900/20 transition-all hover:scale-105 active:scale-95"
              >
                Masuk Portal
              </Link>
            </div>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <main className="pt-40 pb-16 sm:pt-48 sm:pb-24 lg:pb-32 relative z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            
            {/* Left Column: Text */}
            <div className="text-left">
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5 }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-white border border-slate-200 shadow-sm mb-8"
              >
                <Sparkles size={16} className="text-amber-500" />
                <span className="text-sm font-bold text-slate-600">Sistem Informasi Akademik v2.0</span>
              </motion.div>
              
              <motion.h1 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.1 }}
                className="text-5xl sm:text-6xl lg:text-7xl font-black tracking-tight text-slate-900 mb-8 leading-[1.1]"
              >
                Kelola Administrasi <br />
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary-600 to-teal-400">
                  Lebih Cerdas.
                </span>
              </motion.h1>
              
              <motion.p 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.2 }}
                className="text-lg sm:text-xl text-slate-600 mb-10 font-medium leading-relaxed max-w-xl"
              >
                Platform terpadu untuk guru mengelola data siswa, kelas, PKL, hingga penilaian teori dan praktek tanpa ribet.
              </motion.p>
              
              <motion.div 
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.5, delay: 0.3 }}
                className="flex flex-col sm:flex-row gap-4"
              >
                <Link 
                  to="/login"
                  className="inline-flex items-center justify-center px-8 py-4 border border-transparent text-base font-bold rounded-2xl text-white bg-gradient-to-r from-primary-600 to-primary-500 hover:from-primary-700 hover:to-primary-600 shadow-xl shadow-primary-500/30 transition-all hover:scale-105 active:scale-95"
                >
                  Mulai Sekarang
                  <ArrowRight className="ml-2 -mr-1 h-5 w-5" />
                </Link>
              </motion.div>

              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.5, delay: 0.5 }}
                className="mt-10 flex items-center gap-6 text-sm font-bold text-slate-500"
              >
                <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary-500"/> Real-time Sync</div>
                <div className="flex items-center gap-2"><CheckCircle2 size={18} className="text-primary-500"/> Aman & Terenkripsi</div>
              </motion.div>
            </div>

            {/* Right Column: Visual / Bento Grid */}
            <motion.div 
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.6, delay: 0.2 }}
              className="grid grid-cols-2 gap-4 relative"
            >
              {/* Decorative blur behind cards */}
              <div className="absolute inset-0 bg-gradient-to-tr from-primary-400/20 to-blue-400/20 blur-3xl -z-10 rounded-full"></div>
              
              <div className="space-y-4">
                <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-xl border border-white/60 transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-blue-500 to-cyan-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-blue-500/30 mb-6">
                    <Users size={28} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-2">Data Master</h3>
                  <p className="text-slate-500 font-medium text-sm">Kelola siswa & kelas terpusat.</p>
                </div>
                
                <div className="bg-slate-900 p-8 rounded-[2rem] shadow-xl border border-slate-800 transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-14 h-14 bg-slate-800 rounded-2xl flex items-center justify-center text-primary-400 mb-6">
                    <ShieldCheck size={28} />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">Multi Role</h3>
                  <p className="text-slate-400 font-medium text-sm">Akses khusus Admin, Guru & Siswa.</p>
                </div>
              </div>

              <div className="space-y-4 pt-8">
                <div className="bg-gradient-to-br from-primary-500 to-teal-400 p-8 rounded-[2rem] shadow-xl shadow-primary-500/20 transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-14 h-14 bg-white/20 backdrop-blur-md rounded-2xl flex items-center justify-center text-white mb-6">
                    <BookOpen size={28} />
                  </div>
                  <h3 className="text-xl font-black text-white mb-2">Penilaian</h3>
                  <p className="text-primary-50 font-medium text-sm">Input nilai teori & praktek mudah.</p>
                </div>

                <div className="bg-white/90 backdrop-blur-xl p-8 rounded-[2rem] shadow-xl border border-white/60 transform hover:-translate-y-2 transition-transform duration-300">
                  <div className="w-14 h-14 bg-gradient-to-br from-amber-500 to-orange-400 rounded-2xl flex items-center justify-center text-white shadow-lg shadow-amber-500/30 mb-6">
                    <FileText size={28} />
                  </div>
                  <h3 className="text-xl font-black text-slate-800 mb-2">Laporan</h3>
                  <p className="text-slate-500 font-medium text-sm">Generate laporan otomatis.</p>
                </div>
              </div>
            </motion.div>

          </div>
        </div>
      </main>
    </div>
  );
}
