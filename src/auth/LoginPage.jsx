import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, CakeSlice } from 'lucide-react';
import logo from '../assets/logo.png'

export default function LoginPage() {
  const navigate = useNavigate();
  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const handleLogin = (e) => {
    e.preventDefault();
    setErrorMsg('');

    // Akun dummy Admin
    if (identifier === 'admin@gmail.com' && password === 'admin123') {
      localStorage.setItem('token', 'dummy-admin-token');
      localStorage.setItem(
        'user',
        JSON.stringify({ name: 'Admin Toko', email: identifier, role: 'admin' })
      );
      navigate('/admin/dashboard');
      return;
    }

    // Akun dummy Pelanggan (bebas asal password >= 6 karakter)
    if (identifier && password.length >= 6) {
      localStorage.setItem('token', 'dummy-customer-token');
      localStorage.setItem(
        'user',
        JSON.stringify({ name: identifier, role: 'customer' })
      );
      navigate('/');
      return;
    }

    setErrorMsg('Email/No. WhatsApp atau password salah (minimal 6 karakter).');
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 md:p-8">
      {/* Kartu Utama: 2 Kolom Kiri (Mauve) & Kanan (Alabaster) */}
      <div className="w-full max-w-4xl bg-alabaster rounded-3xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-espresso/15">
        
        {/* Panel Kiri: Branding */}
        <div className="md:col-span-5 bg-mauve text-cream p-8 flex flex-col justify-between min-h-[260px] md:min-h-[500px]">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-2 text-xs text-cream/85 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Beranda
            </Link>
          </div>

          <div className="text-center space-y-4 my-8">
            <img
              src={logo}
              alt="Logo Liend's Kitchen"
              className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-cream/40 shadow-md"
            />
            <h1 className="font-serif text-3xl font-bold tracking-tight">
              Liend's Kitchen
            </h1>
            <p className="text-xs text-cream/85 leading-relaxed max-w-xs mx-auto">
              Fresh dari oven setiap pagi dengan bahan pilihan untuk menemani setiap momen spesialmu.
            </p>
          </div>

          <p className="text-[11px] text-center text-cream/70">
            &copy; 2026 Kelompok 7
          </p>
        </div>

        {/* Panel Kanan: Form Login Vertikal */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="font-serif text-3xl font-bold text-espresso">
              Selamat Datang
            </h2>
            <p className="text-xs text-espresso/65 mt-1">
              Silakan masuk ke akun Anda untuk melanjutkan
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleLogin} className="space-y-4 text-xs w-full">
            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Email atau No. WhatsApp
              </label>
              <input
                type="text"
                required
                value={identifier}
                onChange={(e) => setIdentifier(e.target.value)}
                placeholder="Masukkan email atau nomor WhatsApp"
                className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Masukkan password"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso/50 hover:text-espresso cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="w-full py-3 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer"
              >
                Masuk
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-espresso/70 mt-6">
            Belum punya akun?{' '}
            <Link
              to="/register"
              className="font-semibold text-mauve hover:text-espresso underline underline-offset-4"
            >
              Daftar Sekarang
            </Link>
          </p>

          {/* Kotak Info Akun Uji Coba di Bawah */}
          <div className="mt-6 p-3.5 rounded-xl bg-cream/80 border border-espresso/15 text-[11px] text-espresso/75 space-y-0.5">
            <p className="font-semibold text-espresso">Akun Uji Coba:</p>
            <p>
              Admin: <code className="text-mauve font-semibold">admin@gmail.com</code> / <code className="text-mauve font-semibold">admin123</code>
            </p>
            <p>Pelanggan: Isi email/WA bebas + password min. 6 karakter</p>
          </div>
        </div>

      </div>
    </div>
  );
}