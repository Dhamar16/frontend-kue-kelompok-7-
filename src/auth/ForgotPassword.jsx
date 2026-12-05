import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Eye, EyeOff, ArrowLeft, CheckCircle2 } from 'lucide-react';
import logo from '../assets/logo.png';
import api from '../api/axios';

export default function ForgotPasswordPage() {
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [passwordConfirmation, setPasswordConfirmation] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [successMsg, setSuccessMsg] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleResetPassword = async (e) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (password !== passwordConfirmation) {
      setErrorMsg('Konfirmasi password baru tidak cocok.');
      return;
    }

    setIsLoading(true);

    try {
      const response = await api.post('/reset-password', {
        email,
        phone,
        password,
        password_confirmation: passwordConfirmation,
      });

      setSuccessMsg(
        response.data?.message ||
          'Password berhasil diperbarui. Mengalihkan ke halaman login...'
      );

      setTimeout(() => {
        navigate('/login');
      }, 2000);
    } catch (error) {
      const message =
        error.response?.data?.message ||
        'Gagal mereset password. Pastikan email dan nomor WhatsApp sesuai.';
      setErrorMsg(message);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4 md:p-8">
      <div className="w-full max-w-4xl bg-alabaster rounded-3xl shadow-md overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-espresso/15">
        {/* Panel Kiri: Branding */}
        <div className="md:col-span-5 bg-mauve text-cream p-8 flex flex-col justify-between min-h-[260px] md:min-h-[500px]">
          <div>
            <Link
              to="/login"
              className="inline-flex items-center gap-2 text-xs text-cream/85 hover:text-white transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Kembali ke Login
            </Link>
          </div>

          <div className="text-center space-y-4 my-8">
            <img
              src={logo}
              alt="Logo Linds Kit'chen"
              className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-cream/40 shadow-md"
            />
            <h1 className="font-serif text-3xl font-bold tracking-tight">
              Linds Kit'chen
            </h1>
            <p className="text-xs text-cream/85 leading-relaxed max-w-xs mx-auto">
              Pulihkan akses akun Anda dengan cepat menggunakan email dan nomor
              WhatsApp yang terdaftar.
            </p>
          </div>

          <p className="text-[11px] text-center text-cream/70">
            &copy; 2026 Linds Kit'chen
          </p>
        </div>

        {/* Panel Kanan: Form Reset Password */}
        <div className="md:col-span-7 p-8 sm:p-12 flex flex-col justify-center">
          <div className="mb-6">
            <h2 className="font-serif text-3xl font-bold text-espresso">
              Reset Password
            </h2>
            <p className="text-xs text-espresso/65 mt-1">
              Masukkan email dan nomor WhatsApp terdaftar untuk membuat
              password baru
            </p>
          </div>

          {errorMsg && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {errorMsg}
            </div>
          )}

          {successMsg && (
            <div className="mb-4 p-3.5 rounded-xl bg-sage/15 border border-sage/30 text-espresso text-xs flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 text-sage shrink-0" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={handleResetPassword} className="space-y-4 text-xs w-full">
            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Email Terdaftar
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="contoh@email.com"
                className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                No. WhatsApp Terdaftar
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="Contoh: 081234567890"
                className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Password Baru
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Minimal 6 karakter"
                  className="w-full px-4 py-2.5 pr-10 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-espresso/50 hover:text-espresso cursor-pointer"
                >
                  {showPassword ? (
                    <EyeOff className="w-4 h-4" />
                  ) : (
                    <Eye className="w-4 h-4" />
                  )}
                </button>
              </div>
            </div>

            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Konfirmasi Password Baru
              </label>
              <input
                type={showPassword ? 'text' : 'password'}
                required
                minLength={6}
                value={passwordConfirmation}
                onChange={(e) => setPasswordConfirmation(e.target.value)}
                placeholder="Ulangi password baru"
                className="w-full px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                disabled={isLoading || Boolean(successMsg)}
                className="w-full py-3 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer disabled:opacity-60"
              >
                {isLoading ? 'Menyimpan...' : 'Simpan Password Baru'}
              </button>
            </div>
          </form>

          <p className="text-center text-xs text-espresso/70 mt-6">
            Sudah ingat password Anda?{' '}
            <Link
              to="/login"
              className="font-semibold text-mauve hover:text-espresso underline underline-offset-4"
            >
              Masuk Sekarang
            </Link>
          </p>
        </div>
      </div>
    </div>
  );
}