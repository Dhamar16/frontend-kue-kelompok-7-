import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import {
  Home,
  ChevronRight,
  CheckCircle2,
  ArrowLeft,
  ShoppingBag,
  Calendar,
  MapPin,
  Store,
  AlertTriangle,
  X,
  XCircle,
  Clock,
  Send,
  ShieldCheck,
} from 'lucide-react';
import api from '../../api/axios';

export default function UserProfilePage({ isAdmin = false }) {
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null') || {
    name: isAdmin ? 'Admin Toko' : 'Pelanggan',
    email: isAdmin ? 'admin@gmail.com' : 'pelanggan@gmail.com',
    phone: '',
    role: isAdmin ? 'admin' : 'pelanggan',
    phone_verified_at: null,
  };

  const nameParts = (storedUser.name || '').trim().split(' ');
  const initialFirst = nameParts[0] || '';
  const initialLast = nameParts.slice(1).join(' ') || '';

  const [currentUser, setCurrentUser] = useState(storedUser);
  const [firstName, setFirstName] = useState(initialFirst);
  const [lastName, setLastName] = useState(initialLast);
  const [email, setEmail] = useState(storedUser.email || '');
  const [phone, setPhone] = useState(storedUser.phone || '');
  const [isSaving, setIsSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  // State Verifikasi OTP WhatsApp
  const [otpSent, setOtpSent] = useState(false);
  const [otpCode, setOtpCode] = useState('');
  const [isSendingOtp, setIsSendingOtp] = useState(false);
  const [isVerifyingOtp, setIsVerifyingOtp] = useState(false);
  const [otpFeedback, setOtpFeedback] = useState(null); // { type: 'success' | 'error', message }
  const [cooldown, setCooldown] = useState(0);

  // State Riwayat Pesanan & Modal Pembatalan (Khusus Pelanggan)
  const [orders, setOrders] = useState([]);
  const [isLoadingOrders, setIsLoadingOrders] = useState(false);
  const [orderToCancel, setOrderToCancel] = useState(null);
  const [isCancelling, setIsCancelling] = useState(false);

  const initials = `${firstName?.[0] || 'L'}${lastName?.[0] || 'K'}`.toUpperCase();
  const isPhoneVerified = Boolean(currentUser?.phone_verified_at);

  // Sinkronkan data user terbaru dari server (agar status verifikasi WA selalu up-to-date)
  useEffect(() => {
    let isMounted = true;

    const fetchCurrentUser = async () => {
      try {
        const res = await api.get('/user');
        if (!isMounted || !res.data) return;

        setCurrentUser(res.data);
        localStorage.setItem('user', JSON.stringify(res.data));

        const parts = (res.data.name || '').trim().split(' ');
        setFirstName(parts[0] || '');
        setLastName(parts.slice(1).join(' ') || '');
        setEmail(res.data.email || '');
        setPhone(res.data.phone || '');
      } catch (err) {
        // Abaikan jika gagal memuat sementara
      }
    };

    fetchCurrentUser();
    return () => {
      isMounted = false;
    };
  }, []);

  // Hitung mundur cooldown tombol kirim ulang OTP
  useEffect(() => {
    if (cooldown <= 0) return;
    const timer = setInterval(() => {
      setCooldown((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => clearInterval(timer);
  }, [cooldown]);

  // Ambil daftar pesanan pelanggan & sinkronkan status otomatis tiap 10 detik
  useEffect(() => {
    if (isAdmin) return;

    let isMounted = true;

    const fetchMyOrders = async (showLoader = false) => {
      if (showLoader) setIsLoadingOrders(true);
      try {
        const res = await api.get('/my-orders');
        const list = Array.isArray(res.data) ? res.data : res.data?.data || [];
        if (isMounted) setOrders(list);
      } catch (err) {
        // Abaikan jika gagal memuat sementara
      } finally {
        if (isMounted && showLoader) setIsLoadingOrders(false);
      }
    };

    fetchMyOrders(true);
    const interval = setInterval(() => fetchMyOrders(false), 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [isAdmin]);

  const handleSaveChanges = async (e) => {
    e.preventDefault();
    setIsSaving(true);
    setErrorMsg('');
    setSavedNotice(false);
    setOtpFeedback(null);

    const fullName = `${firstName} ${lastName}`.trim();

    try {
      const res = await api.put('/profile', {
        name: fullName,
        email,
        phone,
      });

      const updatedUser = res.data.user || {
        ...currentUser,
        name: fullName,
        email,
        phone,
      };

      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));

      // Jika nomor berubah sehingga verifikasi di-reset, reset juga form OTP
      if (!updatedUser.phone_verified_at) {
        setOtpSent(false);
        setOtpCode('');
      }

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (error) {
      setErrorMsg(
        error.response?.data?.message || 'Gagal menyimpan perubahan profil.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  // Kirim kode OTP ke WhatsApp pelanggan
  const handleSendOtp = async () => {
    setIsSendingOtp(true);
    setOtpFeedback(null);

    try {
      const res = await api.post('/otp/send');
      setOtpSent(true);
      setCooldown(60);
      setOtpFeedback({
        type: 'success',
        message:
          res.data?.message || 'Kode OTP berhasil dikirim ke WhatsApp Anda.',
      });
    } catch (error) {
      setOtpFeedback({
        type: 'error',
        message:
          error.response?.data?.message || 'Gagal mengirim kode OTP WhatsApp.',
      });
    } finally {
      setIsSendingOtp(false);
    }
  };

  // Verifikasi 6 digit kode OTP
  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    if (otpCode.length !== 6) {
      setOtpFeedback({
        type: 'error',
        message: 'Masukkan 6 digit kode OTP.',
      });
      return;
    }

    setIsVerifyingOtp(true);
    setOtpFeedback(null);

    try {
      const res = await api.post('/otp/verify', { code: otpCode });
      const updatedUser = res.data?.user || {
        ...currentUser,
        phone_verified_at: new Date().toISOString(),
      };

      setCurrentUser(updatedUser);
      localStorage.setItem('user', JSON.stringify(updatedUser));
      setOtpSent(false);
      setOtpCode('');
      setCooldown(0);
      setOtpFeedback({
        type: 'success',
        message:
          res.data?.message || 'Nomor WhatsApp berhasil diverifikasi!',
      });
    } catch (error) {
      setOtpFeedback({
        type: 'error',
        message:
          error.response?.data?.message || 'Kode OTP tidak valid atau kedaluwarsa.',
      });
    } finally {
      setIsVerifyingOtp(false);
    }
  };

  // Eksekusi pembatalan pesanan setelah pelanggan konfirmasi di pop-up
  const handleConfirmCancelOrder = async () => {
    if (!orderToCancel) return;
    setIsCancelling(true);

    try {
      await api.patch(`/orders/${orderToCancel.id}/cancel`);

      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderToCancel.id ? { ...item, status: 'batal' } : item
        )
      );
      setOrderToCancel(null);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Pesanan tidak dapat dibatalkan karena sudah diproses dapur.'
      );
      setOrderToCancel(null);
    } finally {
      setIsCancelling(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'menunggu':
        return {
          label: 'Menunggu Konfirmasi',
          className: 'bg-amber-100 text-amber-800 border-amber-200',
        };
      case 'diproses':
        return {
          label: 'Sedang Diproses Dapur',
          className: 'bg-blue-100 text-blue-800 border-blue-200',
        };
      case 'selesai':
        return {
          label: 'Selesai',
          className: 'bg-sage/20 text-sage border-sage/30',
        };
      case 'batal':
        return {
          label: 'Dibatalkan',
          className: 'bg-red-100 text-red-700 border-red-200',
        };
      default:
        return {
          label: status,
          className: 'bg-espresso/10 text-espresso border-espresso/15',
        };
    }
  };

  return (
    <div className={!isAdmin ? 'min-h-screen bg-cream py-10 px-4 sm:px-8' : ''}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Tombol Kembali untuk Pelanggan */}
        {!isAdmin && (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mauve hover:text-espresso transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        )}

        {/* Breadcrumb & Judul Halaman */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-espresso/60">
            <Home className="w-3.5 h-3.5" />
            <ChevronRight className="w-3 h-3" />
            <span>User</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-espresso">Profile</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-espresso">
            User Profile
          </h1>
          <p className="text-xs text-espresso/65">
            Kelola informasi profil pribadi akun Anda.
          </p>
        </div>

        {/* Grid 2 Kolom */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Kartu Identitas */}
          <div className="lg:col-span-4 bg-alabaster rounded-3xl p-7 border border-espresso/15 flex flex-col items-center text-center space-y-4 shadow-2xs">
            <div className="w-24 h-24 rounded-full bg-mauve/15 text-mauve font-serif text-2xl font-bold flex items-center justify-center">
              {initials}
            </div>

            <div>
              <h2 className="font-serif text-lg font-bold text-espresso">
                {`${firstName} ${lastName}`.trim() || currentUser.name}
              </h2>
              <p className="text-xs text-espresso/60 mt-0.5">{email}</p>
              {phone && (
                <p className="text-xs text-espresso/60 mt-0.5">{phone}</p>
              )}
              <p className="text-[11px] font-medium text-mauve mt-1.5">
                {isAdmin ? 'Admin Pengelola Toko' : 'Pelanggan'}
              </p>
            </div>
          </div>

          {/* Kolom Kanan: Form Informasi Akun + Verifikasi WA */}
          <div className="lg:col-span-8 space-y-5">
            <form
              onSubmit={handleSaveChanges}
              className="bg-alabaster rounded-3xl p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs"
            >
              <div className="flex items-center justify-between">
                <h2 className="font-serif text-lg font-bold text-espresso">
                  Informasi Pribadi
                </h2>
                {savedNotice && (
                  <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Tersimpan ke database!
                  </span>
                )}
              </div>

              {errorMsg && (
                <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
                  {errorMsg}
                </div>
              )}

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold text-espresso mb-1.5">
                    Nama Depan
                  </label>
                  <input
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-espresso mb-1.5">
                    Nama Belakang
                  </label>
                  <input
                    type="text"
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-espresso mb-1.5">
                  Email
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5">
                  <label className="block font-semibold text-espresso">
                    Nomor Telepon / WhatsApp
                  </label>

                  {!isAdmin && (
                    isPhoneVerified ? (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
                        <CheckCircle2 className="w-3 h-3" />
                        Terverifikasi
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-semibold bg-amber-100 text-amber-800 border border-amber-200">
                        <Clock className="w-3 h-3" />
                        Belum Diverifikasi
                      </span>
                    )
                  )}
                </div>

                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="Contoh: 081234567890"
                  className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="pt-2">
                <button
                  type="submit"
                  disabled={isSaving}
                  className="px-6 py-2.5 rounded-xl bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer disabled:opacity-60"
                >
                  {isSaving ? 'Menyimpan...' : 'Save Changes'}
                </button>
              </div>
            </form>

            {/* Bagian Verifikasi OTP WhatsApp (Khusus Pelanggan) */}
            {!isAdmin && (
              <div className="bg-alabaster rounded-3xl p-6 sm:p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2.5">
                    <div
                      className={`w-9 h-9 rounded-full flex items-center justify-center ${
                        isPhoneVerified
                          ? 'bg-emerald-100 text-emerald-700'
                          : 'bg-amber-100 text-amber-700'
                      }`}
                    >
                      <ShieldCheck className="w-4 h-4" />
                    </div>
                    <div>
                      <h3 className="font-serif text-base font-bold text-espresso">
                        Verifikasi Nomor WhatsApp
                      </h3>
                      <p className="text-[11px] text-espresso/60">
                        {isPhoneVerified
                          ? `Nomor ${currentUser.phone} sudah terverifikasi via OTP.`
                          : 'Pastikan nomor WhatsApp sudah disimpan, lalu kirim kode OTP 6 digit.'}
                      </p>
                    </div>
                  </div>

                  {!isPhoneVerified && (
                    <button
                      type="button"
                      onClick={handleSendOtp}
                      disabled={isSendingOtp || cooldown > 0 || !currentUser.phone}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-espresso text-cream font-semibold hover:bg-mauve transition cursor-pointer disabled:opacity-50"
                    >
                      <Send className="w-3.5 h-3.5" />
                      <span>
                        {isSendingOtp
                          ? 'Mengirim...'
                          : cooldown > 0
                          ? `Kirim Ulang (${cooldown}d)`
                          : otpSent
                          ? 'Kirim Ulang OTP'
                          : 'Kirim OTP'}
                      </span>
                    </button>
                  )}
                </div>

                {otpFeedback && (
                  <div
                    className={`p-3 rounded-xl border text-xs ${
                      otpFeedback.type === 'success'
                        ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                        : 'bg-red-50 border-red-200 text-red-700'
                    }`}
                  >
                    {otpFeedback.message}
                  </div>
                )}

                {!isPhoneVerified && otpSent && (
                  <form
                    onSubmit={handleVerifyOtp}
                    className="flex flex-wrap items-center gap-3 pt-1"
                  >
                    <input
                      type="text"
                      inputMode="numeric"
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) =>
                        setOtpCode(e.target.value.replace(/\D/g, '').slice(0, 6))
                      }
                      placeholder="Masukkan 6 digit OTP"
                      className="flex-1 min-w-[180px] px-4 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso tracking-[0.25em] font-semibold text-center focus:outline-none focus:border-mauve"
                    />
                    <button
                      type="submit"
                      disabled={isVerifyingOtp || otpCode.length !== 6}
                      className="px-5 py-2.5 rounded-xl bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer disabled:opacity-50"
                    >
                      {isVerifyingOtp ? 'Memverifikasi...' : 'Verifikasi'}
                    </button>
                  </form>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Bagian Riwayat Pesanan Pelanggan */}
        {!isAdmin && (
          <div className="bg-alabaster rounded-3xl p-7 border border-espresso/15 space-y-5 shadow-2xs">
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-espresso/10 pb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-full bg-mauve/15 text-mauve flex items-center justify-center">
                  <ShoppingBag className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-serif text-lg font-bold text-espresso">
                    Riwayat Pesanan Saya
                  </h2>
                  <p className="text-[11px] text-espresso/60">
                    Pesanan hanya dapat dibatalkan selama status masih{' '}
                    <strong>Menunggu Konfirmasi</strong>.
                  </p>
                </div>
              </div>
            </div>

            {isLoadingOrders ? (
              <p className="text-xs text-espresso/60 py-6 text-center">
                Memuat riwayat pesanan...
              </p>
            ) : orders.length === 0 ? (
              <div className="text-center py-8 space-y-2">
                <p className="text-xs text-espresso/65">
                  Anda belum memiliki riwayat pesanan.
                </p>
                <Link
                  to="/"
                  className="inline-block px-4 py-2 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition"
                >
                  Mulai Pesan Kue
                </Link>
              </div>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const badge = getStatusBadge(order.status);
                  return (
                    <div
                      key={order.id}
                      className="p-4 sm:p-5 rounded-2xl bg-white border border-espresso/12 space-y-3 text-xs"
                    >
                      {/* Header Kartu Pesanan */}
                      <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-espresso/10">
                        <div className="flex items-center gap-2.5">
                          <span className="font-bold text-mauve tracking-wide">
                            {order.invoice_code}
                          </span>
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${badge.className}`}
                          >
                            {badge.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-3 text-[11px] text-espresso/65">
                          <span className="inline-flex items-center gap-1">
                            <Calendar className="w-3.5 h-3.5 text-mauve" />
                            Ambil/Kirim: <strong>{order.pickup_date}</strong>
                          </span>
                          <span className="inline-flex items-center gap-1">
                            {order.fulfillment_method === 'diantar' ? (
                              <>
                                <MapPin className="w-3.5 h-3.5 text-mauve" />
                                Diantar
                              </>
                            ) : (
                              <>
                                <Store className="w-3.5 h-3.5 text-mauve" />
                                Ambil di Toko
                              </>
                            )}
                          </span>
                        </div>
                      </div>

                      {/* Daftar Item Kue */}
                      <div className="space-y-1.5">
                        {(order.items || []).map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between text-espresso/85"
                          >
                            <span>
                              {item.quantity}x{' '}
                              <strong>
                                {item.product?.name || 'Produk Kue'}
                              </strong>
                            </span>
                            <span className="text-espresso/70">
                              IDR{' '}
                              {Number(item.subtotal || 0).toLocaleString(
                                'id-ID'
                              )}
                            </span>
                          </div>
                        ))}
                      </div>

                      {/* Footer Kartu: Total & Tombol Batal (Hanya Muncul Saat Status = 'menunggu') */}
                      <div className="pt-2.5 border-t border-espresso/10 flex flex-wrap items-center justify-between gap-3">
                        <div>
                          <span className="text-espresso/60">Total Bayar: </span>
                          <span className="font-bold text-sm text-espresso">
                            IDR{' '}
                            {Number(order.total_price || 0).toLocaleString(
                              'id-ID'
                            )}
                          </span>
                        </div>

                        {order.status === 'menunggu' && (
                          <button
                            type="button"
                            onClick={() => setOrderToCancel(order)}
                            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-red-200 bg-red-50 text-red-700 font-semibold hover:bg-red-600 hover:text-white transition cursor-pointer"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Batalkan Pesanan</span>
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Pop-up Konfirmasi Pembatalan Pesanan */}
      {orderToCancel && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => !isCancelling && setOrderToCancel(null)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />

          <div className="relative z-10 w-full max-w-sm bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl text-center space-y-4">
            <button
              type="button"
              disabled={isCancelling}
              onClick={() => setOrderToCancel(null)}
              className="absolute right-4 top-4 w-7 h-7 rounded-full border border-espresso/15 flex items-center justify-center text-espresso/60 hover:text-espresso cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>

            <div className="w-12 h-12 rounded-full bg-red-100 text-red-600 mx-auto flex items-center justify-center">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="space-y-1.5">
              <h3 className="font-serif text-xl font-bold text-espresso">
                Yakin membatalkan pesanan?
              </h3>
              <p className="text-xs text-espresso/70 leading-relaxed">
                Pesanan{' '}
                <strong className="text-mauve">
                  {orderToCancel.invoice_code}
                </strong>{' '}
                senilai{' '}
                <strong>
                  IDR{' '}
                  {Number(orderToCancel.total_price || 0).toLocaleString(
                    'id-ID'
                  )}
                </strong>{' '}
                akan dibatalkan dan tidak dapat dikembalikan.
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2.5 pt-2 text-xs">
              <button
                type="button"
                disabled={isCancelling}
                onClick={() => setOrderToCancel(null)}
                className="py-2.5 rounded-full border border-espresso/20 bg-white text-espresso font-semibold hover:bg-cream transition cursor-pointer disabled:opacity-50"
              >
                Tidak, Kembali
              </button>
              <button
                type="button"
                disabled={isCancelling}
                onClick={handleConfirmCancelOrder}
                className="py-2.5 rounded-full bg-red-600 text-white font-semibold hover:bg-red-700 transition cursor-pointer disabled:opacity-50"
              >
                {isCancelling ? 'Membatalkan...' : 'Ya, Batalkan'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}