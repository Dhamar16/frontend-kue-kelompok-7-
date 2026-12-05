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
  CalendarClock,
  MessageCircle,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/axios';

// Helper menghitung tanggal minimal (YYYY-MM-DD) berdasarkan jumlah hari dari hari ini
const getMinDateString = (daysAhead) => {
  const date = new Date();
  date.setDate(date.getDate() + daysAhead);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

export default function CartDrawer({
  isOpen,
  onClose,
  cart,
  onUpdateQty,
  onRemove,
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
  const [proofError, setProofError] = useState('');
  const [orderSuccess, setOrderSuccess] = useState(null);
  const [isQrisPaid, setIsQrisPaid] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Helper agar aman baik memakai key 'qty' maupun 'quantity'
  const getItemQty = (item) => item.qty ?? item.quantity ?? 1;

  // Hitung total pcs & jenjang tenggat waktu otomatis (>50 pcs = H+5, 20-50 pcs = H+2, <20 pcs = H+1)
  const totalItemsCount = cart.reduce((sum, item) => sum + getItemQty(item), 0);
  const isBulkOrder = totalItemsCount >= 20;
  const isSuperBulkOrder = totalItemsCount > 50;
  const minLeadDays = isSuperBulkOrder ? 5 : isBulkOrder ? 2 : 1;
  const minAllowedDate = getMinDateString(minLeadDays);

  // Otomatis isi nama & no. WhatsApp jika user sudah login
  useEffect(() => {
    if (user) {
      setCustomerName(user.name || '');
      setCustomerPhone(user.whatsapp || user.phone || '');
    }
  }, [isOpen]);

  // Otomatis sesuaikan tanggal jika total item melewati batas jenjang (H+2 / H+5)
  useEffect(() => {
    if (deliveryDate && deliveryDate < minAllowedDate) {
      setDeliveryDate(minAllowedDate);
    }
  }, [minAllowedDate, deliveryDate]);

  // Polling otomatis ke API Laravel: cek apakah QRIS sudah dibayar (dari tab baru / HP)
  useEffect(() => {
    if (!orderSuccess || orderSuccess.payment_method !== 'qris' || isQrisPaid) {
      return;
    }

    const interval = setInterval(async () => {
      try {
        const res = await api.get(
          `/orders/invoice/${orderSuccess.invoice_number}`
        );
        if (res.data?.status === 'diproses' || res.data?.status === 'selesai') {
          setIsQrisPaid(true);
          clearInterval(interval);
        }
      } catch (error) {
        // Abaikan error polling sementara
      }
    }, 2000);

    return () => clearInterval(interval);
  }, [orderSuccess, isQrisPaid]);

  if (!isOpen) return null;

  const handleDeleteRow = (id) => {
    if (onRemove) return onRemove(id);
    if (onRemoveItem) return onRemoveItem(id);
  };

  const totalPrice = cart.reduce(
    (sum, item) => sum + Number(item.price) * getItemQty(item),
    0
  );

  // URL QRIS langsung saat user memilih QRIS di form checkout
  const previewQrisUrl = `${window.location.origin}/simulasi-bayar/PREVIEW-QRIS?total=${totalPrice}&nama=${encodeURIComponent(
    customerName || user?.name || 'Pelanggan'
  )}`;

  // Link konsultasi WhatsApp otomatis membawa rincian item di keranjang
  const buildBulkWhatsappUrl = () => {
    const itemLines = cart
      .map((item) => `- ${getItemQty(item)}x ${item.name}`)
      .join('\n');
    const message = `Halo Mbak/Admin Linds Kit'chen, saya ingin konsultasi pesanan jumlah besar (${totalItemsCount} pcs):\n${itemLines}\n\nEstimasi Total: IDR ${totalPrice.toLocaleString(
      'id-ID'
    )}`;
    return `https://wa.me/6281234567890?text=${encodeURIComponent(message)}`;
  };

  const handleCheckout = async (e) => {
    e.preventDefault();

    if (!user) {
      alert('Silakan login atau daftar akun terlebih dahulu untuk melanjutkan pesanan.');
      onClose();
      navigate('/login');
      return;
    }

    if (deliveryDate < minAllowedDate) {
      alert(
        isSuperBulkOrder
          ? 'Pesanan di atas 50 pcs memerlukan waktu persiapan dapur minimal H+5.'
          : isBulkOrder
          ? 'Pesanan 20–50 pcs memerlukan waktu persiapan dapur minimal H+2.'
          : 'Tanggal pengambilan minimal H+1 (besok).'
      );
      return;
    }

    // Validasi wajib bukti bayar jika memilih metode QRIS
    if (paymentMethod === 'qris' && !paymentProof) {
      setProofError(
        'Bukti pembayaran QRIS wajib diunggah sebelum mengonfirmasi pesanan.'
      );
      return;
    }
    setProofError('');

    if (cart.length === 0) return;
    setIsSubmitting(true);

    try {
      const payload = new FormData();
      payload.append('pickup_date', deliveryDate);
      payload.append(
        'fulfillment_method',
        deliveryMethod === 'delivery' ? 'diantar' : 'ambil_sendiri'
      );
      payload.append('payment_method', paymentMethod);

      if (deliveryMethod === 'delivery' && address) {
        payload.append('delivery_address', address);
      }

      const detailNotes = [
        isBulkOrder ? `[PARTAI BESAR: ${totalItemsCount} PCS]` : '',
        `Pemesan: ${customerName} (${customerPhone})`,
        `Pembayaran: ${paymentMethod.toUpperCase()}`,
        notes ? `Catatan: ${notes}` : '',
      ]
        .filter(Boolean)
        .join(' | ');
      payload.append('notes', detailNotes);

      if (paymentProof) {
        payload.append('payment_proof', paymentProof);
      }

      cart.forEach((item, index) => {
        payload.append(`items[${index}][product_id]`, item.id);
        payload.append(`items[${index}][quantity]`, getItemQty(item));
      });

      const response = await api.post('/orders', payload, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      const createdOrder = response.data?.data || response.data;
      const invoiceCode =
        createdOrder?.invoice_code ||
        `INV-${new Date().toISOString().slice(0, 10).replace(/-/g, '')}-NEW`;

      const successSummary = {
        ...createdOrder,
        invoice_number: invoiceCode,
        payment_method: paymentMethod,
        payment_status: paymentMethod === 'qris' ? 'menunggu_verifikasi' : 'cod',
        total_price: createdOrder?.total_price ?? totalPrice,
      };

      setIsQrisPaid(false);
      setOrderSuccess(successSummary);
      if (onClearCart) onClearCart();
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        'Gagal membuat pesanan. Pastikan semua data terisi dengan benar dan Anda sudah login.';
      alert(msg);
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleInstantQrisSimulate = async () => {
    if (!orderSuccess) return;
    try {
      await api.post(
        `/orders/invoice/${orderSuccess.invoice_number}/simulate-pay`
      );
      setIsQrisPaid(true);
    } catch (error) {
      alert('Gagal mensimulasikan pembayaran QRIS.');
    }
  };

  const handleCloseDrawer = () => {
    setOrderSuccess(null);
    setPaymentProof(null);
    setProofError('');
    setIsQrisPaid(false);
    onClose();
  };

  const qrisTargetUrl = orderSuccess
    ? `${window.location.origin}/simulasi-bayar/${
        orderSuccess.invoice_number
      }?total=${orderSuccess.total_price}&nama=${encodeURIComponent(
        customerName
      )}`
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
              {orderSuccess ? 'Ringkasan Pesanan' : 'Keranjang Pesanan'}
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
            /* Tampilan Hasil Checkout */
            <div className="flex flex-col items-center text-center space-y-4 py-4">
              <div className="w-14 h-14 rounded-full bg-sage/20 text-sage flex items-center justify-center">
                <CheckCircle2 className="w-8 h-8" />
              </div>

              <div>
                <h3 className="font-serif text-2xl font-bold text-espresso">
                  {orderSuccess.payment_method === 'qris'
                    ? isQrisPaid
                      ? 'Pembayaran QRIS Berhasil!'
                      : 'Pesanan & Bukti QRIS Diterima'
                    : 'Pesanan Berhasil Dibuat!'}
                </h3>
                <p className="text-xs text-espresso/70 mt-1 max-w-xs mx-auto leading-relaxed">
                  {orderSuccess.payment_method === 'qris'
                    ? isQrisPaid
                      ? 'Pembayaran telah terverifikasi. Pesanan Anda segera diproses dapur!'
                      : 'Bukti pembayaran QRIS Anda sudah terkirim dan menunggu verifikasi admin.'
                    : 'Pesanan Anda sudah tercatat di sistem. Siapkan uang pas saat pesanan diambil atau diantar.'}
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
                        : 'Menunggu Verifikasi'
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

              {/* Simulasi Verifikasi Cepat untuk Testing QRIS */}
              {orderSuccess.payment_method === 'qris' && !isQrisPaid && (
                <div className="w-full p-4 rounded-2xl bg-white border border-espresso/15 space-y-2">
                  <button
                    type="button"
                    onClick={handleInstantQrisSimulate}
                    className="w-full py-2.5 rounded-xl bg-mauve text-cream hover:bg-espresso text-xs font-semibold transition cursor-pointer"
                  >
                    Simulasi Verifikasi Pembayaran QRIS
                  </button>
                  <a
                    href={qrisTargetUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="w-full py-2 rounded-xl border border-espresso/20 text-espresso/80 hover:text-espresso hover:bg-cream text-[11px] font-medium flex items-center justify-center gap-1.5 transition"
                  >
                    <span>Buka Halaman Simulasi di Tab Baru</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}

              <button
                type="button"
                onClick={handleCloseDrawer}
                className="w-full py-3 rounded-full bg-espresso text-cream text-xs font-semibold hover:bg-mauve transition cursor-pointer"
              >
                Selesai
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
                {cart.map((item) => {
                  const qty = getItemQty(item);
                  return (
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
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, qty - 1)}
                          className="w-6 h-6 rounded-full border border-espresso/25 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer shrink-0"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <input
                          type="number"
                          min="1"
                          max="1000"
                          value={qty}
                          onChange={(e) => {
                            const val = parseInt(e.target.value, 10);
                            if (!Number.isNaN(val) && val >= 1) {
                              onUpdateQty(item.id, Math.min(1000, val));
                            }
                          }}
                          className="w-11 py-0.5 rounded-lg border border-espresso/15 bg-white text-xs font-bold text-espresso text-center focus:outline-none focus:border-mauve [appearance:textfield] [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none"
                        />
                        <button
                          type="button"
                          onClick={() => onUpdateQty(item.id, qty + 1)}
                          className="w-6 h-6 rounded-full bg-mauve text-cream flex items-center justify-center hover:bg-espresso transition cursor-pointer shrink-0"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteRow(item.id)}
                          title="Hapus item"
                          className="ml-1 text-espresso/40 hover:text-red-600 transition cursor-pointer shrink-0"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Info Otomatis Jika Pesanan Jumlah Besar */}
              {isBulkOrder && (
                <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 space-y-2 text-[11px] text-amber-900">
                  <div className="flex items-start gap-2">
                    <CalendarClock className="w-4 h-4 text-amber-700 shrink-0 mt-0.5" />
                    <p className="leading-relaxed">
                      <strong>
                        {isSuperBulkOrder
                          ? `Pesanan Skala Besar (${totalItemsCount} pcs):`
                          : `Pesanan Partai Besar (${totalItemsCount} pcs):`}
                      </strong>{' '}
                      Memerlukan waktu persiapan dapur minimal{' '}
                      <strong>H+{minLeadDays}</strong>. Anda tetap bisa checkout
                      langsung atau konsultasi paket snack box via WhatsApp.
                    </p>
                  </div>
                  <a
                    href={buildBulkWhatsappUrl()}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-600 text-white font-semibold hover:bg-emerald-700 transition"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                    <span>Konsultasi Paket / DP via WhatsApp</span>
                  </a>
                </div>
              )}

              {/* Jika Belum Login */}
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
                /* Jika Sudah Login */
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
                    <div className="flex items-center justify-between mb-1">
                      <label className="font-semibold text-espresso">
                        Tanggal Diambil / Dikirim
                      </label>
                      <span className="text-[10px] font-medium text-mauve">
                        Minimal H+{minLeadDays}
                      </span>
                    </div>
                    <input
                      type="date"
                      required
                      min={minAllowedDate}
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

                  {/* Pilihan Metode Pembayaran */}
                  <div>
                    <label className="block font-semibold text-espresso mb-1.5">
                      Metode Pembayaran
                    </label>
                    <div className="grid grid-cols-2 gap-2.5">
                      <button
                        type="button"
                        onClick={() => {
                          setPaymentMethod('cod');
                          setProofError('');
                        }}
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

                  {/* TAMPIL LANGSUNG SAAT USER MEMILIH QRIS: Gambar QR Code + Upload Bukti Wajib */}
                  {paymentMethod === 'qris' && (
                    <div className="p-4 rounded-2xl bg-white border border-mauve/30 space-y-3.5 text-center">
                      <div className="space-y-0.5">
                        <p className="text-xs font-bold text-espresso">
                          Scan QRIS Linds Kit'chen
                        </p>
                        <p className="text-[11px] text-espresso/65">
                          Nominal bayar:{' '}
                          <strong className="text-mauve">
                            IDR {totalPrice.toLocaleString('id-ID')}
                          </strong>
                        </p>
                      </div>

                      <div className="w-44 h-44 mx-auto p-3 rounded-2xl border-2 border-dashed border-mauve/40 bg-alabaster flex items-center justify-center">
                        <img
                          src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(
                            previewQrisUrl
                          )}`}
                          alt="QRIS Linds Kit'chen"
                          className="w-full h-full object-contain rounded-lg"
                        />
                      </div>

                      <p className="text-[10px] text-espresso/60 leading-relaxed">
                        Scan kode QR di atas menggunakan aplikasi M-Banking / E-Wallet Anda, lalu unggah screenshot bukti pembayarannya di bawah ini.
                      </p>

                      {/* Upload Bukti Pembayaran (WAJIB) */}
                      <div className="space-y-1.5 text-left pt-1 border-t border-espresso/10">
                        <label className="block font-semibold text-espresso">
                          Upload Bukti Pembayaran{' '}
                          <span className="text-red-600 font-bold">*</span>
                        </label>
                        <label
                          className={`flex items-center justify-center gap-2 w-full py-2.5 px-3 rounded-xl border border-dashed bg-alabaster/60 text-xs text-espresso hover:bg-cream cursor-pointer transition ${
                            proofError
                              ? 'border-red-500 bg-red-50/40'
                              : 'border-mauve'
                          }`}
                        >
                          <Upload
                            className={`w-4 h-4 shrink-0 ${
                              proofError ? 'text-red-600' : 'text-mauve'
                            }`}
                          />
                          <span className="truncate">
                            {paymentProof
                              ? paymentProof.name
                              : 'Pilih foto screenshot bukti bayar QRIS'}
                          </span>
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/jpg,image/webp"
                            onChange={(e) => {
                              const file = e.target.files?.[0] || null;
                              setPaymentProof(file);
                              if (file) setProofError('');
                            }}
                            className="hidden"
                          />
                        </label>

                        {proofError && (
                          <p className="text-[11px] font-medium text-red-600 flex items-center gap-1.5 pt-0.5">
                            <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                            <span>{proofError}</span>
                          </p>
                        )}
                      </div>
                    </div>
                  )}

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
              <span className="text-espresso/75 font-medium">
                Total Pembayaran ({totalItemsCount} pcs)
              </span>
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
                disabled={isSubmitting}
                className="w-full py-3 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer disabled:opacity-60"
              >
                {isSubmitting
                  ? 'Memproses Pesanan...'
                  : paymentMethod === 'qris'
                  ? 'Konfirmasi Pesanan (QRIS)'
                  : 'Konfirmasi Pesanan (COD)'}
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}