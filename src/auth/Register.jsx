import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft } from 'lucide-react';
import logo from '../assets/logo.png';
import api from '../api/axios';

export default function RegisterPage() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: '',
    whatsapp: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    if (form.password.length < 6) {
      setErrorMsg('Password minimal 6 karakter.');
      return;
    }

    if (form.password !== form.confirmPassword) {
      setErrorMsg('Konfirmasi password tidak cocok.');
      return;
    }

    setIsLoading(true);
    try {
      await api.post('/register', {
        name: form.name,
        phone: form.whatsapp,
        email: form.email,
        password: form.password,
        password_confirmation: form.confirmPassword,
      });

      alert('Pendaftaran akun berhasil! Silakan masuk menggunakan email dan password Anda.');
      navigate('/login');
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal mendaftarkan akun. Periksa kembali data Anda.';
      setErrorMsg(msg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl bg-alabaster rounded-3xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-espresso/15">
        {/* Panel Kiri: Branding */}
        <div className="md:col-span-5 bg-mauve text-cream p-8 flex flex-col justify-between min-h-[260px] md:min-h-[540px]">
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
              Daftar sekarang untuk memesan kue & roti favoritmu dengan mudah, tanpa antre, dan siap diambil kapan saja.
            </p>
          </div>

          <p className="text-[11px] text-center text-cream/70">
            &copy; 2026 Linds Kitchen
          </p>
        </div>

        {/* Panel Kanan: Form Register */}
        <div className="md:col-span-7 p-8 sm:p-10 flex flex-col justify-center">
          <div className="mb-5">
            <h2 className="font-serif text-3xl font-bold text-espresso">
              Buat Akun Baru
            </h2>
            <p className="text-xs text-espresso/65 mt-1">
              Silakan lengkapi data diri Anda untuk mendaftar
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}

          <form onSubmit={handleRegister} className="space-y-3.5 text-xs w-full">
            <div>
              <label className="block font-semibold text-espresso mb-1">
                Nama Lengkap
              </label>
              <input
                type="text"
                name="name"
                required
                value={form.name}
                onChange={handleChange}
                placeholder="Masukkan nama lengkap Anda"
                className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-espresso mb-1">
                  No. WhatsApp
                </label>
                <input
                  type="tel"
                  name="whatsapp"
                  required
                  value={form.whatsapp}
                  onChange={handleChange}
                  placeholder="Contoh: 08123456789"
                  className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>

              <div>
                <label className="block font-semibold text-espresso mb-1">
                  Email
                </label>
                <input
                  type="email"
                  name="email"
                  required
                  value={form.email}
                  onChange={handleChange}
                  placeholder="nama@email.com"
                  className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block font-semibold text-espresso mb-1">
                  Password
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    name="password"
                    required
                    value={form.password}
                    onChange={handleChange}
                    placeholder="Min. 6 karakter"
                    className="w-full px-4 py-2.5 pr-9 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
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

              <div>
                <label className="block font-semibold text-espresso mb-1">
                  Konfirmasi Password
                </label>
                <div className="relative">
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    name="confirmPassword"
                    required
                    value={form.confirmPassword}
                    onChange={handleChange}
                    placeholder="Ulangi password"
                    className="w-full px-4 py-2.5 pr-9 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso/50 hover:text-espresso cursor-pointer"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer disabled:opacity-60"
              >
                {isLoading ? 'Mendaftarkan Akun...' : 'Daftar Sekarang'}
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-espresso/70 mt-5">
            Sudah punya akun?{' '}
            <Link
              to="/login"
              className="font-semibold text-mauve hover:text-espresso underline underline-offset-4"
            >
              Masuk di sini
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}