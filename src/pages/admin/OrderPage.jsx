import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Eye,
  Calendar,
  X,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  Truck,
  Store,
  Image as ImageIcon,
  XCircle,
  Wallet,
} from 'lucide-react';
import api from '../../api/axios';
import { formatTanggal } from '../../utils/fotmat';

const STORAGE_URL =
  import.meta.env.VITE_STORAGE_URL || 'http://127.0.0.1:8000/storage';

const QUICK_CANCEL_REASONS = [
  'Bukti pembayaran tidak valid / belum masuk mutasi',
  'Kuota produksi di tanggal tersebut sudah penuh',
  'Stok bahan baku sedang habis',
  'Alamat pengantaran di luar jangkauan',
  'Permintaan pembatalan dari pelanggan',
];

export default function OrderPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState('semua');
  const [filterDate, setFilterDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  // State khusus pembatalan oleh admin
  const [showCancelModal, setShowCancelModal] = useState(false);
  const [cancelReason, setCancelReason] = useState('');
  const [isSubmittingCancel, setIsSubmittingCancel] = useState(false);

  // State khusus update pembayaran (DP / Lunas)
  const [isUpdatingPayment, setIsUpdatingPayment] = useState(false);

  const fetchOrders = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/orders');
      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setOrders(list);
    } catch (error) {
      console.error('Gagal mengambil daftar pesanan:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const closeDetailModal = () => {
    setSelectedOrder(null);
    setShowCancelModal(false);
    setCancelReason('');
  };

  const handleStatusChange = async (orderId, newStatus, extraPayload = {}) => {
    try {
      const response = await api.patch(`/orders/${orderId}/status`, {
        status: newStatus,
        ...extraPayload,
      });

      const updatedOrder = response.data?.data;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? updatedOrder || { ...order, status: newStatus, ...extraPayload }
            : order
        )
      );

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) =>
          updatedOrder || { ...prev, status: newStatus, ...extraPayload }
        );
      }

      return true;
    } catch (error) {
      alert(
        error.response?.data?.message || 'Gagal memperbarui status pesanan.'
      );
      return false;
    }
  };

  const handlePaymentStatusChange = async (orderId, newPaymentStatus) => {
    setIsUpdatingPayment(true);
    try {
      const response = await api.patch(`/orders/${orderId}/payment-status`, {
        payment_status: newPaymentStatus,
      });

      const updatedOrder = response.data?.data;

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId
            ? updatedOrder || { ...order, payment_status: newPaymentStatus }
            : order
        )
      );

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) =>
          updatedOrder || { ...prev, payment_status: newPaymentStatus }
        );
      }
    } catch (error) {
      alert(
        error.response?.data?.message || 'Gagal memperbarui status pembayaran.'
      );
    } finally {
      setIsUpdatingPayment(false);
    }
  };

  const handleConfirmCancelByAdmin = async (e) => {
    e.preventDefault();
    if (!selectedOrder) return;

    const trimmedReason = cancelReason.trim();
    if (!trimmedReason) {
      alert('Alasan pembatalan wajib diisi.');
      return;
    }

    setIsSubmittingCancel(true);
    const success = await handleStatusChange(selectedOrder.id, 'batal', {
      cancel_reason: trimmedReason,
    });
    setIsSubmittingCancel(false);

    if (success) {
      setShowCancelModal(false);
      setCancelReason('');
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchStatus =
      activeStatus === 'semua' ? true : order.status === activeStatus;
    const matchDate = filterDate
      ? order.pickup_date?.slice(0, 10) === filterDate
      : true;

    const invoice = (order.invoice_code || '').toLowerCase();
    const customer = (order.user?.name || '').toLowerCase();
    const q = searchQuery.toLowerCase();
    const matchSearch = invoice.includes(q) || customer.includes(q);

    return matchStatus && matchDate && matchSearch;
  });

  const statusTabs = [
    { key: 'semua', label: 'Semua' },
    { key: 'menunggu', label: 'Menunggu' },
    { key: 'diproses', label: 'Diproses' },
    { key: 'selesai', label: 'Selesai' },
    { key: 'batal', label: 'Batal' },
  ];

  const getStatusStyle = (status) => {
    switch (status) {
      case 'selesai':
        return 'bg-sage/20 text-sage border-sage/30';
      case 'diproses':
        return 'bg-amber-100 text-amber-800 border-amber-200';
      case 'batal':
        return 'bg-rose-100 text-rose-700 border-rose-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  const getPaymentStatusMeta = (paymentStatus) => {
    switch (paymentStatus) {
      case 'paid':
        return {
          label: 'Lunas',
          className: 'bg-sage/20 text-sage border-sage/30',
        };
      case 'dp_paid':
        return {
          label: 'DP Masuk',
          className: 'bg-amber-100 text-amber-800 border-amber-200',
        };
      default:
        return {
          label: 'Belum Bayar',
          className: 'bg-rose-50 text-rose-700 border-rose-200',
        };
    }
  };

  const renderStatusControl = (order) =>
    order.status === 'batal' ? (
      <span
        title={
          order.cancel_reason ||
          (order.cancelled_by === 'admin'
            ? 'Pesanan dibatalkan oleh admin'
            : 'Pesanan dibatalkan oleh pelanggan')
        }
        className={`inline-block px-3 py-1 rounded-full text-[11px] font-bold border ${getStatusStyle(
          'batal'
        )}`}
      >
        Batal
      </span>
    ) : (
      <select
        value={order.status}
        onChange={(e) => handleStatusChange(order.id, e.target.value)}
        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer focus:outline-none ${getStatusStyle(
          order.status
        )}`}
      >
        <option value="menunggu">Menunggu</option>
        <option value="diproses">Diproses</option>
        <option value="selesai">Selesai</option>
      </select>
    );

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="font-serif text-2xl sm:text-3xl font-bold text-espresso">
          Pesanan Masuk
        </h1>
        <p className="text-xs text-espresso/65 mt-1">
          Kelola seluruh pesanan pelanggan dan perbarui progres produksinya
        </p>
      </div>

      {/* Bar Filter Status & Tanggal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex items-center gap-2 overflow-x-auto pb-1 -mb-1 md:flex-wrap md:overflow-visible md:pb-0 md:mb-0">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border shrink-0 ${
                activeStatus === tab.key
                  ? 'bg-mauve text-cream border-mauve font-semibold'
                  : 'bg-alabaster text-espresso/80 border-espresso/15 hover:border-mauve'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Filter Tanggal Ambil */}
        <div className="flex items-center gap-2">
          <div className="relative flex-1 sm:flex-initial">
            <Calendar className="w-3.5 h-3.5 text-espresso/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="w-full sm:w-auto pl-9 pr-3 py-1.5 rounded-full bg-alabaster border border-espresso/15 text-xs text-espresso focus:outline-none focus:border-mauve"
            />
          </div>
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              className="text-[11px] text-mauve hover:text-espresso underline cursor-pointer shrink-0"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Kontainer Daftar Pesanan */}
      <div className="bg-alabaster rounded-3xl p-4 sm:p-6 border border-espresso/15 space-y-4">
        <div className="flex items-center justify-between gap-2">
          <h2 className="font-serif text-lg sm:text-xl font-bold text-espresso">
            Daftar Pesanan
          </h2>
          <span className="text-xs text-espresso/60 shrink-0">
            <strong>{filteredOrders.length}</strong> pesanan
          </span>
        </div>

        {/* Tampilan Kartu Khusus HP */}
        <div className="md:hidden space-y-3">
          {isLoading ? (
            <p className="py-10 text-center text-xs text-espresso/60">
              Memuat data pesanan...
            </p>
          ) : filteredOrders.length === 0 ? (
            <p className="py-10 text-center text-xs text-espresso/60">
              Tidak ada pesanan yang sesuai filter.
            </p>
          ) : (
            filteredOrders.map((order) => {
              const paymentMeta = getPaymentStatusMeta(order.payment_status);
              const isDp = order.payment_scheme === 'dp';
              const remaining = Number(order.remaining_amount ?? 0);

              return (
                <div
                  key={order.id}
                  className="bg-white rounded-2xl p-4 border border-espresso/15 shadow-xs space-y-3 text-xs"
                >
                  {/* Header Kartu: Invoice & Status */}
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="font-bold text-espresso text-sm truncate">
                        {order.invoice_code}
                      </p>
                      <p className="font-semibold text-espresso/85 mt-0.5 truncate">
                        {order.user?.name || 'Pelanggan'}
                      </p>
                      <p className="text-[11px] text-espresso/55">
                        {order.user?.phone || '-'}
                      </p>
                    </div>
                    <div className="shrink-0">{renderStatusControl(order)}</div>
                  </div>

                  {/* Info Tanggal & Metode */}
                  <div className="flex flex-wrap items-center justify-between gap-2 pt-2.5 border-t border-espresso/10">
                    <span className="inline-flex items-center gap-1.5 text-espresso/75">
                      <Calendar className="w-3.5 h-3.5 text-mauve shrink-0" />
                      {order.pickup_date ? formatTanggal(order.pickup_date) : '-'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cream border border-espresso/15 text-espresso">
                      {order.fulfillment_method === 'diantar' ? (
                        <>
                          <Truck className="w-3 h-3 text-mauve" /> Diantar
                        </>
                      ) : (
                        <>
                          <Store className="w-3 h-3 text-mauve" /> Ambil Sendiri
                        </>
                      )}
                    </span>
                  </div>

                  {/* Info Total & Pembayaran */}
                  <div className="p-3 rounded-xl bg-cream/60 border border-espresso/10 space-y-1.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-espresso/65">Total</span>
                      <span className="font-bold text-espresso text-sm">
                        Rp {Number(order.total_price).toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-white border border-espresso/10 text-espresso/80">
                        {isDp ? 'DP 50%' : 'Lunas 100%'}
                      </span>
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${paymentMeta.className}`}
                      >
                        {paymentMeta.label}
                      </span>
                    </div>
                    {order.status !== 'batal' &&
                      order.payment_status !== 'paid' &&
                      isDp &&
                      remaining > 0 && (
                        <p className="text-[10px] text-espresso/65">
                          Sisa tagihan: Rp {remaining.toLocaleString('id-ID')}
                        </p>
                      )}
                    {order.status !== 'batal' &&
                      order.payment_status === 'dp_paid' &&
                      order.settlement_proof && (
                        <p className="text-[10px] font-semibold text-mauve">
                          Pelunasan: QRIS (Menunggu cek)
                        </p>
                      )}
                  </div>

                  {/* Tombol Aksi Detail */}
                  <button
                    type="button"
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowCancelModal(false);
                      setCancelReason('');
                    }}
                    className="w-full py-2.5 rounded-full bg-espresso text-cream font-semibold inline-flex items-center justify-center gap-1.5 hover:bg-mauve transition cursor-pointer"
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Lihat Detail Pesanan</span>
                  </button>
                </div>
              );
            })
          )}
        </div>

        {/* Tampilan Tabel Khusus Tablet & Desktop */}
        <div className="hidden md:block overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-espresso/15 text-espresso/70">
                <th className="py-3 px-3 font-semibold">No. Invoice</th>
                <th className="py-3 px-3 font-semibold">Pelanggan</th>
                <th className="py-3 px-3 font-semibold">Tanggal Ambil</th>
                <th className="py-3 px-3 font-semibold">Metode</th>
                <th className="py-3 px-3 font-semibold">Total & Pembayaran</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {isLoading ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-espresso/60">
                    Memuat data pesanan...
                  </td>
                </tr>
              ) : filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-espresso/60">
                    Tidak ada pesanan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => {
                  const paymentMeta = getPaymentStatusMeta(order.payment_status);
                  const isDp = order.payment_scheme === 'dp';
                  const remaining = Number(order.remaining_amount ?? 0);

                  return (
                    <tr key={order.id} className="hover:bg-cream/60 transition">
                      <td className="py-3.5 px-3 font-bold text-espresso">
                        {order.invoice_code}
                      </td>
                      <td className="py-3.5 px-3">
                        <p className="font-semibold text-espresso">
                          {order.user?.name || 'Pelanggan'}
                        </p>
                        <p className="text-[10px] text-espresso/60">
                          {order.user?.phone || '-'}
                        </p>
                      </td>
                      <td className="py-3.5 px-3 text-espresso/80">
                        {order.pickup_date ? formatTanggal(order.pickup_date) : '-'}
                      </td>
                      <td className="py-3.5 px-3">
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-cream border border-espresso/15 text-espresso">
                          {order.fulfillment_method === 'diantar' ? (
                            <>
                              <Truck className="w-3 h-3 text-mauve" /> Diantar
                            </>
                          ) : (
                            <>
                              <Store className="w-3 h-3 text-mauve" /> Ambil Sendiri
                            </>
                          )}
                        </span>
                      </td>
                      <td className="py-3.5 px-3 space-y-1">
                        <p className="font-bold text-espresso">
                          Rp {Number(order.total_price).toLocaleString('id-ID')}
                        </p>
                        <div className="flex flex-wrap items-center gap-1">
                          <span className="text-[9px] font-semibold px-2 py-0.5 rounded-full bg-cream border border-espresso/10 text-espresso/80">
                            {isDp ? 'DP 50%' : 'Lunas 100%'}
                          </span>
                          <span
                            className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${paymentMeta.className}`}
                          >
                            {paymentMeta.label}
                          </span>
                        </div>
                        {order.status !== 'batal' &&
                          order.payment_status !== 'paid' &&
                          isDp &&
                          remaining > 0 && (
                            <p className="text-[10px] text-espresso/60">
                              Sisa: Rp {remaining.toLocaleString('id-ID')}
                            </p>
                          )}
                        {order.status !== 'batal' &&
                          order.payment_status === 'dp_paid' &&
                          order.settlement_proof && (
                            <p className="text-[10px] font-semibold text-mauve">
                              Pelunasan: QRIS (Menunggu cek)
                            </p>
                          )}
                      </td>
                      <td className="py-3.5 px-3">
                        {renderStatusControl(order)}
                      </td>
                      <td className="py-3.5 px-3 text-center">
                        <button
                          type="button"
                          onClick={() => {
                            setSelectedOrder(order);
                            setShowCancelModal(false);
                            setCancelReason('');
                          }}
                          title="Lihat Detail Pesanan"
                          className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-espresso/20 text-mauve hover:bg-mauve hover:text-cream transition cursor-pointer"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4">
          <div
            onClick={closeDetailModal}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-4 sm:p-6 border border-espresso/15 shadow-2xl space-y-4 sm:space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3 gap-2">
              <div className="min-w-0">
                <p className="text-[10px] font-bold uppercase tracking-wider text-mauve">
                  Detail Pesanan
                </p>
                <h3 className="font-serif text-lg sm:text-xl font-bold text-espresso truncate">
                  {selectedOrder.invoice_code}
                </h3>
              </div>
              <button
                type="button"
                onClick={closeDetailModal}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Pelanggan */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-cream space-y-2 text-xs">
              <div className="flex justify-between gap-2">
                <span className="text-espresso/60">Akun Pelanggan</span>
                <span className="font-bold text-espresso text-right">
                  {selectedOrder.user?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center gap-2">
                <span className="text-espresso/60 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> WhatsApp
                </span>
                <span className="font-semibold text-espresso">
                  {selectedOrder.user?.phone || '-'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-espresso/60">Tanggal Ambil</span>
                <span className="font-semibold text-espresso text-right">
                  {selectedOrder.pickup_date
                    ? formatTanggal(selectedOrder.pickup_date)
                    : '-'}
                </span>
              </div>
              <div className="flex justify-between gap-2">
                <span className="text-espresso/60">Pengambilan</span>
                <span className="font-bold text-espresso text-right">
                  {selectedOrder.fulfillment_method === 'diantar'
                    ? 'Diantar ke rumah'
                    : 'Ambil di Toko'}
                </span>
              </div>
              {selectedOrder.delivery_address && (
                <div className="pt-1.5 border-t border-espresso/10 flex items-start gap-1.5 text-espresso/80">
                  <MapPin className="w-3.5 h-3.5 text-mauve shrink-0 mt-0.5" />
                  <span>{selectedOrder.delivery_address}</span>
                </div>
              )}
              {selectedOrder.notes && (
                <div className="pt-1.5 border-t border-espresso/10 flex items-start gap-1.5 text-espresso/80">
                  <FileText className="w-3.5 h-3.5 text-mauve shrink-0 mt-0.5" />
                  <span>{selectedOrder.notes}</span>
                </div>
              )}
              {selectedOrder.payment_proof && (
                <div className="pt-1.5 border-t border-espresso/10">
                  <a
                    href={`${STORAGE_URL}/${selectedOrder.payment_proof}`}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-mauve font-semibold hover:underline"
                  >
                    <ImageIcon className="w-3.5 h-3.5" />
                    Lihat Bukti Pembayaran Awal / DP
                  </a>
                </div>
              )}
            </div>

            {/* Rincian Pembayaran (QRIS / DP / Pelunasan) */}
            <div className="p-3.5 sm:p-4 rounded-2xl bg-white border border-espresso/10 space-y-2.5 text-xs">
              <div className="flex items-center justify-between gap-2">
                <span className="font-bold text-espresso inline-flex items-center gap-1.5">
                  <Wallet className="w-3.5 h-3.5 text-mauve" />
                  Rincian Pembayaran
                </span>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    getPaymentStatusMeta(selectedOrder.payment_status).className
                  }`}
                >
                  {getPaymentStatusMeta(selectedOrder.payment_status).label}
                </span>
              </div>

              <div className="flex justify-between gap-2">
                <span className="text-espresso/60">Metode / Skema</span>
                <span className="font-semibold text-espresso text-right">
                  QRIS •{' '}
                  {selectedOrder.payment_scheme === 'dp'
                    ? 'DP 50%'
                    : 'Lunas 100%'}
                </span>
              </div>

              {selectedOrder.payment_scheme === 'dp' && (
                <div className="flex justify-between gap-2">
                  <span className="text-espresso/60">Nominal DP (50%)</span>
                  <span className="font-semibold text-espresso">
                    Rp{' '}
                    {Number(selectedOrder.dp_amount || 0).toLocaleString(
                      'id-ID'
                    )}
                  </span>
                </div>
              )}

              <div className="flex justify-between gap-2">
                <span className="text-espresso/60">Sisa Tagihan</span>
                <span className="font-bold text-espresso">
                  Rp{' '}
                  {Number(
                    selectedOrder.payment_status === 'paid'
                      ? 0
                      : selectedOrder.remaining_amount ??
                          selectedOrder.total_price
                  ).toLocaleString('id-ID')}
                </span>
              </div>

              {selectedOrder.payment_scheme === 'dp' &&
                selectedOrder.payment_status === 'dp_paid' && (
                  <div className="pt-2 border-t border-espresso/10 space-y-1.5">
                    <div className="flex justify-between items-center gap-2">
                      <span className="text-espresso/60">Pelunasan (QRIS)</span>
                      <span className="font-semibold text-espresso text-right">
                        {selectedOrder.settlement_proof
                          ? 'Bukti sudah diunggah'
                          : 'Belum diunggah'}
                      </span>
                    </div>

                    {selectedOrder.settlement_proof && (
                      <a
                        href={`${STORAGE_URL}/${selectedOrder.settlement_proof}`}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 text-mauve font-semibold hover:underline"
                      >
                        <ImageIcon className="w-3.5 h-3.5" />
                        Lihat Bukti Pelunasan QRIS
                      </a>
                    )}
                  </div>
                )}

              {selectedOrder.status !== 'batal' &&
                selectedOrder.payment_status !== 'paid' && (
                  <div className="pt-2 border-t border-espresso/10 flex flex-col sm:flex-row gap-2">
                    {selectedOrder.payment_scheme === 'dp' &&
                      selectedOrder.payment_status !== 'dp_paid' && (
                        <button
                          type="button"
                          disabled={isUpdatingPayment}
                          onClick={() =>
                            handlePaymentStatusChange(
                              selectedOrder.id,
                              'dp_paid'
                            )
                          }
                          className="flex-1 px-3 py-2 sm:py-1.5 rounded-full bg-amber-100 text-amber-800 border border-amber-200 text-[11px] font-semibold hover:bg-amber-200 disabled:opacity-60 transition cursor-pointer"
                        >
                          {isUpdatingPayment
                            ? 'Menyimpan...'
                            : 'Tandai DP Masuk'}
                        </button>
                      )}
                    <button
                      type="button"
                      disabled={isUpdatingPayment}
                      onClick={() =>
                        handlePaymentStatusChange(selectedOrder.id, 'paid')
                      }
                      className="flex-1 px-3 py-2 sm:py-1.5 rounded-full bg-sage text-white text-[11px] font-semibold hover:opacity-90 disabled:opacity-60 transition cursor-pointer"
                    >
                      {isUpdatingPayment ? 'Menyimpan...' : 'Tandai Lunas'}
                    </button>
                  </div>
                )}
            </div>

            {/* Keterangan Pembatalan (jika status batal) */}
            {selectedOrder.status === 'batal' && (
              <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-800 space-y-1">
                <p className="font-bold">
                  Dibatalkan oleh{' '}
                  {selectedOrder.cancelled_by === 'admin'
                    ? 'Admin'
                    : 'Pelanggan'}
                </p>
                <p className="text-rose-700">
                  Alasan:{' '}
                  {selectedOrder.cancel_reason || 'Tidak ada alasan tercatat.'}
                </p>
              </div>
            )}

            {/* Rincian Kue yang Dipesan */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-espresso">Rincian Kue</p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center gap-2 text-xs p-2.5 rounded-xl bg-white border border-espresso/10"
                  >
                    <div className="min-w-0">
                      <p className="font-semibold text-espresso truncate">
                        {item.product?.name || 'Kue Pilihan'}
                      </p>
                      <p className="text-[10px] text-espresso/60">
                        {item.quantity}x @ Rp{' '}
                        {Number(item.product?.price || 0).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <p className="font-bold text-espresso shrink-0">
                      Rp{' '}
                      {Number(
                        item.subtotal ??
                          Number(item.product?.price || 0) * item.quantity
                      ).toLocaleString('id-ID')}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Form Alasan Pembatalan Admin */}
            {showCancelModal && selectedOrder.status === 'menunggu' && (
              <form
                onSubmit={handleConfirmCancelByAdmin}
                className="p-3.5 sm:p-4 rounded-2xl bg-rose-50/70 border border-rose-200 space-y-3"
              >
                <p className="text-xs font-bold text-rose-800">
                  Alasan Pembatalan Pesanan
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {QUICK_CANCEL_REASONS.map((reason) => (
                    <button
                      key={reason}
                      type="button"
                      onClick={() => setCancelReason(reason)}
                      className={`px-2.5 py-1 rounded-full text-[10px] text-left border transition cursor-pointer ${
                        cancelReason === reason
                          ? 'bg-rose-600 text-white border-rose-600'
                          : 'bg-white text-rose-700 border-rose-200 hover:border-rose-400'
                      }`}
                    >
                      {reason}
                    </button>
                  ))}
                </div>
                <textarea
                  rows="2"
                  value={cancelReason}
                  onChange={(e) => setCancelReason(e.target.value)}
                  placeholder="Tulis alasan pembatalan untuk pelanggan..."
                  className="w-full rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs text-espresso focus:outline-none focus:border-rose-400"
                  required
                />
                <div className="flex items-center justify-end gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setShowCancelModal(false);
                      setCancelReason('');
                    }}
                    className="px-3 py-1.5 rounded-full text-[11px] font-semibold text-espresso/70 hover:bg-white transition cursor-pointer"
                  >
                    Batal
                  </button>
                  <button
                    type="submit"
                    disabled={isSubmittingCancel}
                    className="px-4 py-1.5 rounded-full bg-rose-600 text-white text-[11px] font-semibold hover:bg-rose-700 disabled:opacity-60 transition cursor-pointer"
                  >
                    {isSubmittingCancel
                      ? 'Membatalkan...'
                      : 'Konfirmasi Batalkan'}
                  </button>
                </div>
              </form>
            )}

            {/* Total & Aksi Cepat */}
            <div className="pt-3 border-t border-espresso/15 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <p className="text-[10px] text-espresso/60">Total Pembayaran</p>
                <p className="text-base font-bold text-espresso">
                  Rp {Number(selectedOrder.total_price).toLocaleString('id-ID')}
                </p>
              </div>

              <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-2">
                {selectedOrder.status === 'menunggu' && !showCancelModal && (
                  <button
                    type="button"
                    onClick={() => setShowCancelModal(true)}
                    className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-full bg-rose-100 text-rose-700 border border-rose-200 text-xs font-semibold hover:bg-rose-200 transition cursor-pointer"
                  >
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Tolak / Batalkan</span>
                  </button>
                )}

                {selectedOrder.status !== 'selesai' &&
                  selectedOrder.status !== 'batal' && (
                    <button
                      type="button"
                      onClick={() =>
                        handleStatusChange(selectedOrder.id, 'selesai')
                      }
                      className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      <span>Tandai Selesai</span>
                    </button>
                  )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}