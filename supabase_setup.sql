-- SQL Script untuk memperbarui tabel nilai_teori dan nilai_praktek
-- Silakan jalankan script ini di menu SQL Editor pada dashboard Supabase Anda.

-- Update nilai_teori
ALTER TABLE public.nilai_teori
ADD COLUMN IF NOT EXISTS nilai_1 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai_2 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai_3 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS rata_rata NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai NUMERIC DEFAULT 0; -- Ensure nilai column exists

-- Hapus constraint NOT NULL pada kolom lama agar tidak error saat insert
ALTER TABLE public.nilai_teori ALTER COLUMN nilai DROP NOT NULL;

-- Update nilai_praktek
ALTER TABLE public.nilai_praktek
ADD COLUMN IF NOT EXISTS nilai_1 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai_2 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai_3 NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS rata_rata NUMERIC DEFAULT 0,
ADD COLUMN IF NOT EXISTS nilai NUMERIC DEFAULT 0, -- Ensure nilai column exists
ADD COLUMN IF NOT EXISTS kompetensi TEXT DEFAULT '-'; -- Ensure kompetensi column exists

-- Hapus constraint NOT NULL pada kolom lama agar tidak error saat insert
ALTER TABLE public.nilai_praktek ALTER COLUMN nilai DROP NOT NULL;
ALTER TABLE public.nilai_praktek ALTER COLUMN kompetensi DROP NOT NULL;

-- Script untuk membuat tabel nilai_pkl jika belum ada
CREATE TABLE IF NOT EXISTS public.nilai_pkl (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    siswa_id UUID NOT NULL REFERENCES public.siswa(id) ON DELETE CASCADE,
    pkl_id UUID NOT NULL REFERENCES public.pkl(id) ON DELETE CASCADE,
    nilai NUMERIC NOT NULL,
    keterangan TEXT,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Mengaktifkan Row Level Security (RLS)
ALTER TABLE public.nilai_pkl ENABLE ROW LEVEL SECURITY;

-- Menghapus policy lama jika ada untuk menghindari duplikasi/konflik
DROP POLICY IF EXISTS "Enable all for authenticated users" ON public.nilai_pkl;
DROP POLICY IF EXISTS "Enable read access for all users" ON public.nilai_pkl;
DROP POLICY IF EXISTS "Enable insert for authenticated users only" ON public.nilai_pkl;
DROP POLICY IF EXISTS "Enable update for authenticated users only" ON public.nilai_pkl;
DROP POLICY IF EXISTS "Enable delete for authenticated users only" ON public.nilai_pkl;

-- Membuat policy baru yang mengizinkan semua operasi bagi pengguna yang login
CREATE POLICY "Enable all for authenticated users" ON public.nilai_pkl 
FOR ALL TO authenticated 
USING (true) 
WITH CHECK (true);

-- Fix RLS for other tables
ALTER TABLE public.kelas ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.kelas FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.mata_pelajaran ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.mata_pelajaran FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.pkl ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.pkl FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.siswa ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.siswa FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.nilai_teori ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.nilai_teori FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.nilai_praktek ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable all for authenticated users" ON public.nilai_praktek FOR ALL TO authenticated USING (true) WITH CHECK (true);

ALTER TABLE public.profiles ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Enable read for authenticated users" ON public.profiles FOR SELECT TO authenticated USING (true);
CREATE POLICY "Enable update for users on their own profile" ON public.profiles FOR UPDATE TO authenticated USING (auth.uid() = id);
CREATE POLICY "Enable insert for service role" ON public.profiles FOR INSERT WITH CHECK (true);

-- Create jadwal table
CREATE TABLE IF NOT EXISTS public.jadwal (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    title TEXT NOT NULL,
    description TEXT,
    time_schedule TIMESTAMP WITH TIME ZONE NOT NULL,
    color_theme TEXT DEFAULT 'blue',
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

-- Mengaktifkan Row Level Security (RLS)
ALTER TABLE public.jadwal ENABLE ROW LEVEL SECURITY;

-- Membuat policy agar semua pengguna yang terautentikasi dapat melakukan operasi CRUD
CREATE POLICY "Enable read access for all users" ON public.jadwal FOR SELECT USING (auth.role() = 'authenticated');
CREATE POLICY "Enable insert for authenticated users only" ON public.jadwal FOR INSERT WITH CHECK (auth.role() = 'authenticated');
CREATE POLICY "Enable update for authenticated users only" ON public.jadwal FOR UPDATE USING (auth.role() = 'authenticated');
CREATE POLICY "Enable delete for authenticated users only" ON public.jadwal FOR DELETE USING (auth.role() = 'authenticated');

-- Insert default data for jadwal
INSERT INTO public.jadwal (title, description, time_schedule, color_theme)
VALUES 
('Monitoring PKL', 'PT. Teknologi Nusantara', now() + interval '1 day', 'blue'),
('Rapat Evaluasi', 'Ruang Guru Utama', now() + interval '2 days', 'purple'),
('Batas Input Nilai', 'Sistem Administrasi', now() + interval '3 days', 'red')
ON CONFLICT DO NOTHING;

-- 7. Membuat tabel tahun_ajaran
CREATE TABLE IF NOT EXISTS public.tahun_ajaran (
    id UUID DEFAULT gen_random_uuid() PRIMARY KEY,
    tahun TEXT NOT NULL UNIQUE,
    semester TEXT NOT NULL CHECK (semester IN ('Ganjil', 'Genap')),
    is_active BOOLEAN DEFAULT false,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now()) NOT NULL
);

ALTER TABLE public.tahun_ajaran ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Enable all for authenticated users" ON public.tahun_ajaran;
CREATE POLICY "Enable all for authenticated users" ON public.tahun_ajaran FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- Tambahkan kolom tahun_ajaran_id ke tabel-tabel terkait
ALTER TABLE public.siswa ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;
ALTER TABLE public.kelas ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;
ALTER TABLE public.pkl ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;
ALTER TABLE public.nilai_teori ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;
ALTER TABLE public.nilai_praktek ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;
ALTER TABLE public.nilai_pkl ADD COLUMN IF NOT EXISTS tahun_ajaran_id UUID REFERENCES public.tahun_ajaran(id) ON DELETE SET NULL;

-- Insert default data for tahun_ajaran
INSERT INTO public.tahun_ajaran (tahun, semester, is_active)
VALUES ('2025/2026', 'Ganjil', true)
ON CONFLICT (tahun) DO NOTHING;
