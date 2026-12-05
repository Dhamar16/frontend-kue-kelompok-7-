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
} from 'lucide-react';
import api from '../../api/axios';

export default function TrackOrderModal({ isOpen, onClose }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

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

  const renderOrderCard = (order, allowReview = false) => {
    const isCompleted = order.status === 'selesai';
    const hasReview = Boolean(order.review);
    const isWritingThis = reviewingOrderId === order.id;

    return (
      <div
        key={order.id}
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

        {/* Footer Kartu */}
        <div className="pt-2 border-t border-espresso/10 flex items-center justify-between">
          <span className="inline-flex items-center gap-1 text-[11px] text-espresso/70">
            {order.fulfillment_method === 'diantar' ? (
              <>
                <Truck className="w-3.5 h-3.5 text-mauve" /> Diantar Kurir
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

        {/* Bagian Ulasan (Hanya untuk pesanan Selesai milik user yang login) */}
        {allowReview && isCompleted && (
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