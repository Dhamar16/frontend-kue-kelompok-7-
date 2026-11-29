import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  X,
  Plus,
  Minus,
  Trash2,
  ShoppingBag,
  Lock,
  CheckCircle2,
  MapPin,
  Store,
  QrCode,
  Banknote,
  Upload,
  ExternalLink,
} from 'lucide-react';

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemoveItem,
  onClearCart,
}) {
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [deliveryMethod, setDeliveryMethod] = useState('pickup'); // 'pickup' | 'delivery'
  const [paymentMethod, setPaymentMethod] = useState('cod'); // 'cod' | 'qris'
  const [deliveryDate, setDeliveryDate] = useState('');
  const [address, setAddress] = useState('');
  const [notes, setNotes] = useState('');
  const [paymentProof, setPaymentProof] = useState(null);
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [isQrisPaid, setIsQrisPaid] = useState(false);

  // 1. Otomatis isi nama & no. WhatsApp jika user sudah login
  useEffect(() => {
    if (user) {
      setCustomerName(user.name || '');
      setCustomerPhone(user.whatsapp || '');
    }
  }, [isOpen]);

  // 2. Polling otomatis: cek setiap 1 detik apakah QRIS sudah ter-scan / dibayar
  useEffect(() => {
    if (!orderSuccess || orderSuccess.payment_method !== 'qris' || isQrisPaid) {
      return;
    }

    const interval = setInterval(() => {
      const orders = JSON.parse(localStorage.getItem('orders') || '[]');
      const current = orders.find(
        (o) => o.invoice_number === orderSuccess.invoice_number
      );
      if (current && current.payment_status === 'lunas') {
        setIsQrisPaid(true);
        clearInterval(interval);
      }
    }, 1000);

    return () => clearInterval(interval);
  }, [orderSuccess, isQrisPaid]);

  if (!isOpen) return null;

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price) * item.quantity,
    0
  );

  const handleCheckout = (e) => {
    e.preventDefault();

    // Proteksi wajib login sebelum checkout
    if (!user) {
      alert('Silakan login atau daftar akun terlebih dahulu untuk melanjutkan pesanan.');
      onClose();
      navigate('/login');
      return;
    }

    if (cart.length === 0) return;

    // Generate nomor invoice
    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const invoiceNumber = `INV-${today}-${randomCode}`;

    const newOrder = {
      id: Date.now(),
      invoice_number: invoiceNumber,
      customer_name: customerName,
      customer_phone: customerPhone,
      delivery_method: deliveryMethod,
      payment_method: paymentMethod,
      payment_status: paymentMethod === 'qris' ? 'menunggu_verifikasi' : 'cod',
      delivery_date: deliveryDate,
      address:
        deliveryMethod === 'delivery'
          ? address
          : 'Ambil di Toko (Genteng, Banyuwangi)',
      notes,
      total_price: totalPrice,
      status: 'pending',
      items: cart.map((item) => ({
        id: item.id,
        product: { name: item.name },
        quantity: item.quantity,
        price: item.price,
      })),
    };

    // Simpan ke localStorage agar bisa dicek di Pantau Pesanan & Dashboard Admin
    const existingOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    localStorage.setItem('orders', JSON.stringify([newOrder, ...existingOrders]));

    setIsQrisPaid(false);
    setOrderSuccess(newOrder);
    if (onClearCart) onClearCart();
  };

  // Fungsi simulasi instan di layar
  const handleInstantQrisSimulate = () => {
    if (!orderSuccess) return;
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updated = orders.map((o) =>
      o.invoice_number === orderSuccess.invoice_number
        ? { ...o, payment_status: 'lunas', status: 'diproses' }
        : o
    );
    localStorage.setItem('orders', JSON.stringify(updated));
    setIsQrisPaid(true);
  };

  const handleCloseDrawer = () => {
    setOrderSuccess(null);
    setPaymentProof(null);
    setIsQrisPaid(false);
    onClose();
  };

  const qrisTargetUrl = orderSuccess
    ? `${window.location.origin}/simulasi-bayar/${orderSuccess.invoice_number}`
    : '';

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      {/* Backdrop Gelap */}
      <div
        onClick={handleCloseDrawer}
        className="fixed inset-0 bg-espresso/40 backdrop-blur-xs transition-opacity"
      />

      {/* Panel Drawer Kanan */}
      <div className="relative z-10 w-full max-w-md bg-alabaster h-full shadow-2xl flex flex-col justify-between border-l border-espresso/15">
        {/* Header Drawer */}
        <div className="px-6 py-5 bg-cream border-b border-espresso/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShoppingBag className="w-5 h-5 text-mauve" />
            <h2 className="font-serif text-xl font-bold text-espresso">
              {orderSuccess ? 'Instruksi Pembayaran' : 'Keranjang Pesanan'}
            </h2>
          </div>
          <button
            type="button"
            onClick={handleCloseDrawer}
            className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Drawer */}
        <div className="flex-1 overflow-y-auto p-6">
          {orderSuccess ? (
            /* Tampilan Hasil Checkout (Beda Tampilan Antara COD dan QRIS) */
            <div className="flex flex-col items-center text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-full bg-sage/20 text-sage flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-espresso">
                  {orderSuccess.payment_method === 'qris'
                    ? isQrisPaid
                      ? 'Pembayaran QRIS Berhasil!'
                      : 'Selesaikan Pembayaran QRIS'
                    : 'Pesanan Berhasil Dibuat!'}
                </h3>
                <p className="text-xs text-espresso/70 mt-1 max-w-xs mx-auto leading-relaxed">
                  {orderSuccess.payment_method === 'qris'
                    ? isQrisPaid
                      ? 'Pembayaran telah terverifikasi otomatis. Pesanan Anda segera diproses dapur!'
                      : 'Silakan scan kode QRIS di bawah ini menggunakan kamera HP atau klik tombol simulasi.'
                    : 'Siapkan uang pas saat pesanan diambil di toko atau diantar oleh kurir kami.'}
                </p>
              </div>

              {/* Kartu Ringkasan Invoice */}
              <div className="w-full p-4 rounded-2xl bg-cream border border-espresso/15 space-y-2 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-espresso/60">No. Invoice</span>
                  <span className="font-bold text-mauve tracking-wide">
                    {orderSuccess.invoice_number}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-espresso/60">Metode Bayar</span>
                  <span className="font-bold uppercase text-espresso">
                    {orderSuccess.payment_method === 'qris'
                      ? 'QRIS'
                      : 'COD (Bayar di Tempat)'}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-espresso/60">Status Bayar</span>
                  <span
                    className={`font-bold text-[11px] px-2.5 py-0.5 rounded-full ${
                      orderSuccess.payment_method === 'qris'
                        ? isQrisPaid
                          ? 'bg-sage/20 text-sage'
                          : 'bg-amber-100 text-amber-800'
                        : 'bg-blue-100 text-blue-700'
                    }`}
                  >
                    {orderSuccess.payment_method === 'qris'
                      ? isQrisPaid
                        ? 'Lunas'
                        : 'Menunggu Scan'
                      : 'Bayar Saat Terima'}
                  </span>
                </div>
                <div className="pt-2 border-t border-espresso/10 flex justify-between items-center text-espresso">
                  <span className="font-medium">Total Tagihan</span>
                  <span className="text-sm font-bold text-espresso">
                    IDR {Number(orderSuccess.total_price).toLocaleString('id-ID')}
                  </span>
                </div>
              </div>

              {/* Jika Metode QRIS: Tampilkan Simulasi QR & Upload Bukti */}
              {orderSuccess.payment_method === 'qris' && (
                <div className="w-full p-5 rounded-2xl bg-white border border-espresso/15 space-y-4">
                  {!isQrisPaid ? (
                    <>
                      <div className="space-y-1">
                        <p className="text-xs font-bold text-espresso">
                          QRIS Liend's Kitchen
                        </p>
                        <p className="text-[11px] text-espresso/60">
                          Scan pakai kamera HP atau gunakan simulasi uji coba
                        </p>
                      </div>

                      {/* Gambar QR mengarah ke halaman simulasi */}
                      <div className="w-44 h-44 mx-auto p-3 rounded-2xl border-2 border-dashed border-mauve/40 bg-alabaster flex flex-col items-center justify-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                            qrisTargetUrl
                          )}`}
                          alt="QRIS Liend's Kitchen"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>

                      <p className="text-[11px] text-amber-800 bg-amber-50 py-1.5 px-3 rounded-lg font-medium animate-pulse">
                        Menunggu konfirmasi pembayaran otomatis...
                      </p>

                      {/* Tombol Simulasi Scan & Buka Tab Baru */}
                      <div className="space-y-2">
                        <button
                          type="button"
                          onClick={handleInstantQrisSimulate}
                          className="w-full py-2.5 rounded-xl bg-mauve text-cream hover:bg-espresso text-xs font-semibold transition cursor-pointer"
                        >
                          Simulasi Scan & Bayar Berhasil
                        </button>

                        <a
                          href={qrisTargetUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="w-full py-2 rounded-xl border border-espresso/20 text-espresso/80 hover:text-espresso hover:bg-cream text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                        >
                          <span>Buka Halaman Scan di Tab Baru</span>
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      </div>

                      {/* Upload Bukti Pembayaran (Opsional) */}
                      <div className="text-left space-y-1.5 pt-3 border-t border-espresso/10">
                        <label className="block text-[11px] font-semibold text-espresso">
                          Atau Upload Bukti Pembayaran{' '}
                          <span className="text-espresso/45 font-normal">(Opsional)</span>
                        </label>
                        <label className="flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed border-mauve bg-cream/60 text-xs text-espresso hover:bg-cream cursor-pointer transition">
                          <Upload className="w-4 h-4 text-mauve" />
                          <span className="truncate">
                            {paymentProof
                              ? paymentProof.name
                              : 'Pilih foto screenshot bukti bayar'}
                          </span>
                          <input
                            type="file"
                            accept="image/*"
                            onChange={(e) => setPaymentProof(e.target.files[0])}
                            className="hidden"
                          />
                        </label>
                      </div>
                    </>
                  ) : (
                    /* Tampilan Otomatis Muncul Begitu Ter-scan / Lunas */
                    <div className="py-3 space-y-2 text-center">
                      <div className="w-12 h-12 rounded-full bg-sage/20 text-sage mx-auto flex items-center justify-center">
                        <CheckCircle2 className="w-7 h-7" />
                      </div>
                      <h4 className="font-serif text-lg font-bold text-espresso">
                        Terverifikasi Otomatis!
                      </h4>
                      <p className="text-xs text-espresso/70">
                        Terima kasih! Pembayaran diterima dan pesananmu langsung masuk antrean dapur.
                      </p>
                    </div>
                  )}
                </div>
              )}

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mauve transition cursor-pointer"
              >
                {orderSuccess.payment_method === 'qris'
                  ? 'Konfirmasi & Selesai'
                  : 'Selesai'}
              </button>
            </div>
          ) : cart.length === 0 ? (
            /* Keranjang Kosong */
            <div className="h-full flex flex-col items-center justify-center text-center space-y-3 py-12">
              <div className="w-14 h-14 rounded-full bg-cream flex items-center justify-center text-mauve">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <p className="font-serif text-lg font-bold text-espresso">
                Keranjang Masih Kosong
              </p>
              <p className="text-xs text-espresso/60 max-w-xs">
                Yuk pilih kue basah, kue kering, atau jajanan pasar favoritmu terlebih dahulu!
              </p>
            </div>
          ) : (
            /* Daftar Item & Form Checkout */
            <form id="checkout-form" onSubmit={handleCheckout} className="space-y-5">
              {/* List Produk di Keranjang */}
              <div className="space-y-3">
                {cart.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-2xl bg-cream/80 border border-espresso/10 flex items-center justify-between gap-3"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="text-xs font-bold text-espresso truncate">
                        {item.name}
                      </h4>
                      <p className="text-[11px] text-mauve font-semibold mt-0.5">
                        IDR {Number(item.price).toLocaleString('id-ID')}
                      </p>
                    </div>

                    {/* Kontrol Jumlah */}
                    <div className="flex items-center gap-2">
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.quantity - 1)}
                        className="w-6 h-6 rounded-full border border-espresso/25 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold text-espresso w-5 text-center">
                        {item.quantity}
                      </span>
                      <button
                        type="button"
                        onClick={() => onUpdateQty(item.id, item.quantity + 1)}
                        className="w-6 h-6 rounded-full bg-mauve text-cream flex items-center justify-center hover:bg-espresso transition cursor-pointer"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                      <button
                        type="button"
                        onClick={() => onRemoveItem(item.id)}
                        title="Hapus item"
                        className="ml-1 text-espresso/40 hover:text-red-600 transition cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {/* Jika Belum Login: Tampilkan Peringatan */}
              {!user ? (
                <div className="p-4 rounded-2xl bg-cream border border-mauve/30 text-center space-y-2">
                  <div className="w-9 h-9 rounded-full bg-mauve/15 text-mauve mx-auto flex items-center justify-center">
                    <Lock className="w-4 h-4" />
                  </div>
                  <p className="text-xs font-bold text-espresso">
                    Login Diperlukan untuk Checkout
                  </p>
                  <p className="text-[11px] text-espresso/70 leading-relaxed">
                    Silakan masuk atau daftar akun pelanggan terlebih dahulu agar pesananmu tercatat dan bisa dipantau.
                  </p>
                </div>
              ) : (
                /* Jika Sudah Login: Form Detail & Metode Pembayaran */
                <div className="space-y-3.5 pt-2 border-t border-espresso/10 text-xs">
                  <h3 className="font-serif text-base font-bold text-espresso">
                    Detail Pesanan & Pembayaran
                  </h3>

                  <div>
                    <label className="block font-semibold text-espresso mb-1">
                      Nama Pemesan
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Nama lengkap pemesan"
                      className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-espresso mb-1">
                      No. WhatsApp Aktif
                    </label>
                    <input
                      type="tel"
                      required
                      value={customerPhone}
                      onChange={(e) => setCustomerPhone(e.target.value)}
                      placeholder="Contoh: 081234567890"
                      className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-espresso mb-1">
                      Tanggal Diambil / Dikirim
                    </label>
                    <input
                      type="date"
                      required
                      value={deliveryDate}
                      onChange={(e) => setDeliveryDate(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                    />
                  </div>

                  {/* Pilihan Metode Pengambilan */}
                  <div>
                    <label className="block font-semibold text-espresso mb-1.5">
                      Metode Pengambilan
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('pickup')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          deliveryMethod === 'pickup'
                            ? 'bg-mauve text-cream border-mauve'
                            : 'bg-white text-espresso border-espresso/20'
                        }`}
                      >
                        <Store className="w-3.5 h-3.5" />
                        <span>Ambil di Toko</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeliveryMethod('delivery')}
                        className={`py-2.5 px-3 rounded-xl border text-xs font-medium flex items-center justify-center gap-1.5 cursor-pointer transition ${
                          deliveryMethod === 'delivery'
                            ? 'bg-mauve text-cream border-mauve'
                            : 'bg-white text-espresso border-espresso/20'
                        }`}
                      >
                        <MapPin className="w-3.5 h-3.5" />
                        <span>Diantar Kurir</span>
                      </button>
                    </div>
                  </div>

                  {deliveryMethod === 'delivery' && (
                    <div>
                      <label className="block font-semibold text-espresso mb-1">
                        Alamat Lengkap Pengiriman
                      </label>
                      <textarea
                        rows="2"
                        required
                        value={address}
                        onChange={(e) => setAddress(e.target.value)}
                        placeholder="Masukkan alamat lengkap beserta patokan..."
                        className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                      />
                    </div>
                  )}

                  {/* Pilihan Metode Pembayaran: COD atau QRIS */}
                  <div>
                    <label className="block font-semibold text-espresso mb-1.5">
                      Metode Pembayaran
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                          paymentMethod === 'cod'
                            ? 'bg-mauve text-cream border-mauve'
                            : 'bg-white text-espresso border-espresso/20 hover:border-mauve'
                        }`}
                      >
                        <Banknote className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-xs">COD</p>
                          <p
                            className={`text-[10px] leading-tight mt-0.5 ${
                              paymentMethod === 'cod'
                                ? 'text-cream/85'
                                : 'text-espresso/60'
                            }`}
                          >
                            Bayar tunai saat ambil / diantar
                          </p>
                        </div>
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMethod('qris')}
                        className={`p-3 rounded-xl border text-left transition cursor-pointer flex items-start gap-2.5 ${
                          paymentMethod === 'qris'
                            ? 'bg-mauve text-cream border-mauve'
                            : 'bg-white text-espresso border-espresso/20 hover:border-mauve'
                        }`}
                      >
                        <QrCode className="w-4 h-4 shrink-0 mt-0.5" />
                        <div>
                          <p className="font-bold text-xs">QRIS</p>
                          <p
                            className={`text-[10px] leading-tight mt-0.5 ${
                              paymentMethod === 'qris'
                                ? 'text-cream/85'
                                : 'text-espresso/60'
                            }`}
                          >
                            Scan QR E-Wallet / M-Banking
                          </p>
                        </div>
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="block font-semibold text-espresso mb-1">
                      Catatan Tambahan{' '}
                      <span className="text-espresso/45 font-normal">(Opsional)</span>
                    </label>
                    <input
                      type="text"
                      value={notes}
                      onChange={(e) => setNotes(e.target.value)}
                      placeholder="Contoh: Tambah kartu ucapan ulang tahun"
                      className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                    />
                  </div>
                </div>
              )}
            </form>
          )}
        </div>

        {/* Footer Drawer: Total & Tombol Aksi */}
        {!orderSuccess && cart.length > 0 && (
          <div className="p-6 bg-cream border-t border-espresso/10 space-y-4">
            <div className="flex items-center justify-between text-xs">
              <span className="text-espresso/75 font-medium">Total Pembayaran</span>
              <span className="text-base font-bold text-espresso">
                IDR {totalPrice.toLocaleString('id-ID')}
              </span>
            </div>

            {!user ? (
              <button
                type="button"
                onClick={() => {
                  onClose();
                  navigate('/login');
                }}
                className="w-full py-3 rounded-full bg-mauve text-cream font-semibold text-xs flex items-center justify-center gap-2 hover:bg-espresso transition cursor-pointer"
              >
                <Lock className="w-3.5 h-3.5" />
                <span>Login untuk Melanjutkan Checkout</span>
              </button>
            ) : (
              <button
                type="submit"
                form="checkout-form"
                className="w-full py-3 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer"
              >
                {paymentMethod === 'qris'
                  ? 'Lanjut ke Pembayaran QRIS'
                  : 'Konfirmasi Pesanan (COD)'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}