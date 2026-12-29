import { useState, useEffect } from 'react';
import {
  X,
  Search,
  Bell,
  Clock,
  ChefHat,
  CheckCircle2,
  XCircle,
  Store,
  Truck,
  PackageOpen,
  Star,
  MessageSquarePlus,
  Wallet,
  QrCode,
  Upload,
  Download,
  AlertCircle,
} from 'lucide-react';
import api from '../../api/axios';

// Pastikan path sama dengan yang ada di CartDrawer.jsx
const QRIS_IMAGE_URL = '/images/qris-dana.png';

const getStoredUser = () => {
  try {
    return JSON.parse(localStorage.getItem('user') || 'null');
  } catch {
    return null;
  }
};

export default function TrackOrderModal({ isOpen, onClose }) {
  const user = getStoredUser();

  const [myOrders, setMyOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [invoiceQuery, setInvoiceQuery] = useState('');
  const [searchedOrder, setSearchedOrder] = useState(null);
  const [searchError, setSearchError] = useState('');
  const [isSearching, setIsSearching] = useState(false);

  // State untuk form ulasan pelanggan
  const [reviewingOrderId, setReviewingOrderId] = useState(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);

  // State untuk form pelunasan DP via QRIS DANA
  const [settlingOrderId, setSettlingOrderId] = useState(null);
  const [settlementProof, setSettlementProof] = useState(null);
  const [settlementError, setSettlementError] = useState('');
  const [isSubmittingSettlement, setIsSubmittingSettlement] = useState(false);

  const fetchMyOrders = async () => {
    setIsLoading(true);
    try {
      const res = await api.get('/my-orders');
      setMyOrders(Array.isArray(res.data) ? res.data : []);
    } catch (error) {
      console.error('Gagal memuat riwayat pesanan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (!isOpen) return;
    setSearchedOrder(null);
    setSearchError('');
    setInvoiceQuery('');
    setReviewingOrderId(null);
    setRating(5);
    setComment('');
    setSettlingOrderId(null);
    setSettlementProof(null);
    setSettlementError('');

    if (user) {
      fetchMyOrders();
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handleSearchInvoice = async (e) => {
    e.preventDefault();
    if (!invoiceQuery.trim()) return;

    setIsSearching(true);
    setSearchError('');
    setSearchedOrder(null);

    try {
      const res = await api.get(
        `/orders/invoice/${encodeURIComponent(invoiceQuery.trim())}`
      );
      setSearchedOrder(res.data);
    } catch (error) {
      setSearchError(
        'Nomor invoice tidak ditemukan. Periksa kembali kode pesanan Anda.'
      );
    } finally {
      setIsSearching(false);
    }
  };

  const handleSubmitReview = async (e, orderId) => {
    e.preventDefault();
    if (!comment.trim()) return;

    setIsSubmittingReview(true);
    try {
      const res = await api.post(`/orders/${orderId}/review`, {
        rating,
        comment: comment.trim(),
      });

      const createdReview = res.data?.data || { rating, comment };

      setMyOrders((prev) =>
        prev.map((o) =>
          o.id === orderId ? { ...o, review: createdReview } : o
        )
      );
      setReviewingOrderId(null);
      setComment('');
      setRating(5);
    } catch (error) {
      alert(error.response?.data?.message || 'Gagal mengirim ulasan.');
    } finally {
      setIsSubmittingReview(false);
    }
  };

  const handleSubmitSettlement = async (e, orderId) => {
    e.preventDefault();

    if (!settlementProof) {
      setSettlementError('Bukti pembayaran pelunasan QRIS wajib diunggah.');
      return;
    }

    setSettlementError('');
    setIsSubmittingSettlement(true);

    try {
      const payload = new FormData();
      payload.append('settlement_method', 'qris');
      payload.append('settlement_proof', settlementProof);

      // Jangan set Content-Type manual agar boundary multipart dibuat otomatis oleh Axios/browser
      const res = await api.post(`/orders/${orderId}/settlement`, payload);

      const updatedOrder = res.data?.data;

      setMyOrders((prev) =>
        prev.map((o) =>
          o.id === orderId
            ? updatedOrder || {
                ...o,
                settlement_method: 'qris',
                settlement_proof: true,
              }
            : o
        )
      );

      if (
        searchedOrder &&
        (searchedOrder.id === orderId ||
          (updatedOrder?.invoice_code &&
            searchedOrder.invoice_code === updatedOrder.invoice_code))
      ) {
        setSearchedOrder(
          updatedOrder || {
            ...searchedOrder,
            settlement_method: 'qris',
            settlement_proof: true,
          }
        );
      }

      setSettlingOrderId(null);
      setSettlementProof(null);
      alert(
        res.data?.message ||
          'Bukti pelunasan QRIS berhasil dikirim, menunggu konfirmasi admin.'
      );
    } catch (error) {
      setSettlementError(
        error.response?.data?.message ||
          'Gagal mengirim bukti pelunasan QRIS. Pastikan data sudah benar.'
      );
    } finally {
      setIsSubmittingSettlement(false);
    }
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case 'selesai':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-sage/20 text-sage">
            <CheckCircle2 className="w-3 h-3" /> Selesai
          </span>
        );
      case 'diproses':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800">
            <ChefHat className="w-3 h-3" /> Sedang Diproses
          </span>
        );
      case 'batal':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-rose-100 text-rose-700">
            <XCircle className="w-3 h-3" /> Dibatalkan
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-blue-100 text-blue-700">
            <Clock className="w-3 h-3" /> Menunggu Konfirmasi
          </span>
        );
    }
  };

  const getPaymentStatusBadge = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-sage/20 text-sage">
            Lunas
          </span>
        );
      case 'dp_paid':
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-100 text-amber-800">
            DP Masuk
          </span>
        );
      default:
        return (
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-rose-50 text-rose-700 border border-rose-200">
            Belum Bayar
          </span>
        );
    }
  };

  const renderOrderCard = (order, allowActions = false) => {
    const isCompleted = order.status === 'selesai';
    const isDp = order.payment_scheme === 'dp';
    const remainingAmount = Number(
      order.payment_status === 'paid'
        ? 0
        : order.remaining_amount ?? order.total_price
    );
    const canSubmitSettlement =
      allowActions &&
      order.payment_status === 'dp_paid' &&
      (order.status === 'diproses' || order.status === 'selesai');

    const hasReview = Boolean(order.review);
    const isWritingThis = reviewingOrderId === order.id;
    const isSettlingThis = settlingOrderId === order.id;

    return (
      <div
        key={order.id ?? order.invoice_code}
        className="p-4 rounded-2xl bg-cream/80 border border-espresso/15 space-y-3 text-xs"
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <p className="font-bold text-mauve tracking-wide">
              {order.invoice_code}
            </p>
            <p className="text-[11px] text-espresso/65 mt-0.5">
              Tanggal Ambil/Kirim: <strong>{order.pickup_date}</strong>
            </p>
          </div>
          {getStatusBadge(order.status)}
        </div>

        {/* Rincian Kue */}
        <div className="space-y-1 pt-2 border-t border-espresso/10">
          {(order.items || []).map((item, idx) => (
            <div
              key={idx}
              className="flex justify-between text-[11px] text-espresso/85"
            >
              <span>
                {item.quantity}x {item.product?.name || 'Kue Pilihan'}
              </span>
              <span className="font-semibold">
                IDR{' '}
                {Number(
                  item.subtotal ??
                    Number(item.product?.price || 0) * item.quantity
                ).toLocaleString('id-ID')}
              </span>
            </div>
          ))}
        </div>

        {/* Ringkasan Pembayaran (DP / Lunas) */}
        <div className="p-2.5 rounded-xl bg-alabaster border border-espresso/10 space-y-1.5 text-[11px]">
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1 font-semibold text-espresso">
              <Wallet className="w-3.5 h-3.5 text-mauve" />
              {isDp
                ? 'Skema DP 50% (QRIS DANA)'
                : 'Skema Lunas 100% (QRIS DANA)'}
            </span>
            {getPaymentStatusBadge(order.payment_status)}
          </div>

          {isDp && (
            <div className="flex justify-between text-espresso/75">
              <span>Nominal DP (50%)</span>
              <span className="font-semibold">
                IDR {Number(order.dp_amount || 0).toLocaleString('id-ID')}
              </span>
            </div>
          )}

          {order.status !== 'batal' && order.payment_status !== 'paid' && (
            <div className="flex justify-between text-espresso">
              <span className="text-espresso/75">Sisa Tagihan</span>
              <span className="font-bold text-mauve">
                IDR {remainingAmount.toLocaleString('id-ID')}
              </span>
            </div>
          )}

          {order.payment_status === 'dp_paid' && order.settlement_proof && (
            <p className="text-[10px] text-espresso/70 pt-1 border-t border-espresso/10">
              Bukti pelunasan:{' '}
              <strong className="text-espresso">
                QRIS DANA (Menunggu konfirmasi admin)
              </strong>
            </p>
          )}
        </div>

        {/* Alasan Pembatalan */}
        {order.status === 'batal' && (
          <div className="p-2.5 rounded-xl bg-rose-50 border border-rose-200 text-[11px] text-rose-800 space-y-0.5">
            <p className="font-bold">
              Dibatalkan oleh{' '}
              {order.cancelled_by === 'admin' ? 'Admin' : 'Pelanggan'}
            </p>
            <p className="text-rose-700">
              Alasan: {order.cancel_reason || 'Tidak ada alasan tercatat.'}
            </p>
          </div>
        )}

        {/* Footer Kartu */}
        <div className="pt-2 border-t border-espresso/10 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] text-espresso/70">
            {order.fulfillment_method === 'diantar' ? (
              <>
                <Truck className="w-3.5 h-3.5 text-mauve" /> Diantar ke Rumah
              </>
            ) : (
              <>
                <Store className="w-3.5 h-3.5 text-mauve" /> Ambil di Toko
              </>
            )}
          </span>
          <span className="font-bold text-espresso">
            Total: IDR {Number(order.total_price).toLocaleString('id-ID')}
          </span>
        </div>

        {/* Bagian Pelunasan DP (QRIS DANA) */}
        {canSubmitSettlement && (
          <div className="pt-2 border-t border-espresso/10">
            {isSettlingThis ? (
              <form
                onSubmit={(e) => handleSubmitSettlement(e, order.id)}
                className="p-3 rounded-xl bg-alabaster border border-mauve/40 space-y-3"
              >
                <div className="flex items-center justify-center gap-1.5 text-[11px] font-bold text-espresso">
                  <QrCode className="w-3.5 h-3.5 text-mauve" />
                  <span>
                    Pelunasan QRIS DANA (IDR{' '}
                    {remainingAmount.toLocaleString('id-ID')})
                  </span>
                </div>

                <div className="space-y-2.5 text-center">
                  <div className="w-44 mx-auto p-2 rounded-xl border border-dashed border-mauve/40 bg-white flex items-center justify-center">
                    <img
                      src={QRIS_IMAGE_URL}
                      alt="QRIS DANA Pelunasan Linds Kit'chen"
                      className="w-full h-auto max-h-52 object-contain rounded-lg"
                    />
                  </div>

                  <a
                    href={QRIS_IMAGE_URL}
                    download="QRIS-Linds-Kitchen.png"
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full border border-espresso/20 bg-white text-[10px] font-semibold text-espresso hover:bg-cream transition"
                  >
                    <Download className="w-3 h-3 text-mauve" />
                    <span>Unduh Gambar QRIS</span>
                  </a>

                  <p className="text-[10px] text-espresso/70 leading-relaxed">
                    Scan QRIS di atas lalu masukkan nominal sisa{' '}
                    <strong>
                      IDR {remainingAmount.toLocaleString('id-ID')}
                    </strong>{' '}
                    secara tepat.
                  </p>

                  <label className="flex items-center justify-center gap-2 w-full py-2 px-3 rounded-xl border border-dashed border-mauve bg-white text-[11px] text-espresso hover:bg-cream cursor-pointer transition">
                    <Upload className="w-3.5 h-3.5 text-mauve shrink-0" />
                    <span className="truncate">
                      {settlementProof
                        ? settlementProof.name
                        : 'Upload bukti pelunasan QRIS'}
                    </span>
                    <input
                      type="file"
                      accept="image/jpeg,image/png,image/jpg,image/webp"
                      onChange={(e) => {
                        const file = e.target.files?.[0] || null;
                        if (file && file.size > 2 * 1024 * 1024) {
                          setSettlementProof(null);
                          setSettlementError('Ukuran file maksimal 2 MB.');
                          e.target.value = '';
                          return;
                        }
                        setSettlementProof(file);
                        if (file) setSettlementError('');
                      }}
                      className="hidden"
                    />
                  </label>
                </div>

                {settlementError && (
                  <p className="text-[11px] text-red-600 flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 shrink-0" />
                    <span>{settlementError}</span>
                  </p>
                )}

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setSettlingOrderId(null);
                      setSettlementProof(null);
                      setSettlementError('');
                    }}
                    className="px-3 py-1 rounded-full text-[11px] text-espresso/70 hover:text-espresso cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingSettlement}
                    className="px-3.5 py-1 rounded-full bg-espresso text-cream text-[11px] font-semibold hover:bg-mauve transition cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingSettlement
                      ? 'Mengirim...'
                      : 'Kirim Bukti Pelunasan'}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setSettlingOrderId(order.id);
                  setSettlementProof(null);
                  setSettlementError('');
                }}
                className="w-full py-2 rounded-xl bg-amber-100 text-amber-900 border border-amber-200 font-semibold text-[11px] hover:bg-amber-200 transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <QrCode className="w-3.5 h-3.5" />
                <span>
                  {order.settlement_proof
                    ? 'Unggah Ulang Bukti Pelunasan QRIS'
                    : 'Lunasi Sisa via QRIS'}
                </span>
              </button>
            )}
          </div>
        )}

        {/* Bagian Ulasan (Hanya untuk pesanan Selesai milik user yang login) */}
        {allowActions && isCompleted && (
          <div className="pt-2 border-t border-espresso/10">
            {hasReview ? (
              <div className="p-2.5 rounded-xl bg-alabaster border border-espresso/10 flex items-center justify-between">
                <span className="text-[11px] text-espresso/75">
                  Sudah diulas: &ldquo;{order.review.comment}&rdquo;
                </span>
                <div className="flex items-center text-amber-500 shrink-0 ml-2">
                  {[...Array(Number(order.review.rating || 5))].map((_, i) => (
                    <Star key={i} className="w-3 h-3 fill-amber-500" />
                  ))}
                </div>
              </div>
            ) : isWritingThis ? (
              <form
                onSubmit={(e) => handleSubmitReview(e, order.id)}
                className="p-3 rounded-xl bg-alabaster border border-mauve/40 space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-[11px] font-bold text-espresso">
                    Beri Penilaian Kue
                  </span>
                  <div className="flex items-center gap-1">
                    {[1, 2, 3, 4, 5].map((star) => (
                      <button
                        key={star}
                        type="button"
                        onClick={() => setRating(star)}
                        className="cursor-pointer p-0.5"
                      >
                        <Star
                          className={`w-4 h-4 ${
                            star <= rating
                              ? 'text-amber-500 fill-amber-500'
                              : 'text-espresso/25'
                          }`}
                        />
                      </button>
                    ))}
                  </div>
                </div>

                <textarea
                  rows="2"
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ceritakan rasa, tekstur, atau pengalaman pesan kue di Linds Kit'chen..."
                  className="w-full px-3 py-2 rounded-lg bg-white border border-espresso/20 text-xs text-espresso focus:outline-none focus:border-mauve"
                />

                <div className="flex justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => setReviewingOrderId(null)}
                    className="px-3 py-1 rounded-full text-[11px] text-espresso/70 hover:text-espresso cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingReview}
                    className="px-3.5 py-1 rounded-full bg-mauve text-cream text-[11px] font-semibold hover:bg-espresso transition cursor-pointer disabled:opacity-60"
                  >
                    {isSubmittingReview ? 'Mengirim...' : 'Kirim Ulasan'}
                  </button>
                </div>
              </form>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setReviewingOrderId(order.id);
                  setRating(5);
                  setComment('');
                }}
                className="w-full py-2 rounded-xl bg-mauve/15 text-mauve font-semibold text-[11px] hover:bg-mauve hover:text-cream transition cursor-pointer flex items-center justify-center gap-1.5"
              >
                <MessageSquarePlus className="w-3.5 h-3.5" />
                <span>Beri Ulasan untuk Pesanan Ini</span>
              </button>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div
        onClick={onClose}
        className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
      />

      <div className="relative z-10 w-full max-w-lg bg-alabaster rounded-3xl border border-espresso/15 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden">
        {/* Header */}
        <div className="px-6 py-4 bg-cream border-b border-espresso/10 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <Bell className="w-5 h-5 text-mauve" />
            <h2 className="font-serif text-xl font-bold text-espresso">
              Pantau Status Pesanan
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Modal */}
        <div className="p-6 overflow-y-auto space-y-5">
          {/* Form Cari Berdasarkan No. Invoice */}
          <form onSubmit={handleSearchInvoice} className="space-y-2">
            <label className="block text-xs font-semibold text-espresso">
              Lacak dengan Nomor Invoice
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={invoiceQuery}
                onChange={(e) => setInvoiceQuery(e.target.value)}
                placeholder="Contoh: INV-20261203-ABCD"
                className="flex-1 px-3.5 py-2 rounded-xl border border-espresso/20 bg-white text-xs text-espresso focus:outline-none focus:border-mauve"
              />
              <button
                type="submit"
                disabled={isSearching}
                className="px-4 py-2 rounded-xl bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer flex items-center gap-1.5 disabled:opacity-60"
              >
                <Search className="w-3.5 h-3.5" />
                <span>{isSearching ? 'Mencari...' : 'Lacak'}</span>
              </button>
            </div>
          </form>

          {searchError && (
            <div className="p-3 rounded-xl bg-red-50 border border-red-200 text-red-700 text-xs">
              {searchError}
            </div>
          )}

          {searchedOrder && (
            <div className="space-y-2">
              <p className="text-xs font-bold text-espresso">Hasil Pencarian:</p>
              {renderOrderCard(searchedOrder, false)}
            </div>
          )}

          {/* Riwayat Pesanan Akun Login */}
          {user && (
            <div className="space-y-3 pt-3 border-t border-espresso/10">
              <h3 className="font-serif text-base font-bold text-espresso">
                Riwayat Pesanan Anda ({user.name})
              </h3>

              {isLoading ? (
                <p className="text-xs text-espresso/60 text-center py-6">
                  Memuat riwayat pesanan...
                </p>
              ) : myOrders.length === 0 ? (
                <div className="text-center py-6 space-y-2 text-espresso/60">
                  <PackageOpen className="w-7 h-7 mx-auto text-mauve/60" />
                  <p className="text-xs">
                    Belum ada pesanan yang tercatat pada akun Anda.
                  </p>
                </div>
              ) : (
                <div className="space-y-3">
                  {myOrders.map((order) => renderOrderCard(order, true))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}