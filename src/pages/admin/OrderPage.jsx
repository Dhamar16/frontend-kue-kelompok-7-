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
} from 'lucide-react';
import api from '../../api/axios';

const STORAGE_URL = 'http://127.0.0.1:8000/storage';

export default function OrderPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState('semua');
  const [filterDate, setFilterDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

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

  const handleStatusChange = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });

      setOrders((prev) =>
        prev.map((order) =>
          order.id === orderId ? { ...order, status: newStatus } : order
        )
      );

      if (selectedOrder && selectedOrder.id === orderId) {
        setSelectedOrder((prev) => ({ ...prev, status: newStatus }));
      }
    } catch (error) {
      alert(
        error.response?.data?.message || 'Gagal memperbarui status pesanan.'
      );
    }
  };

  const filteredOrders = orders.filter((order) => {
    const matchStatus =
      activeStatus === 'semua' ? true : order.status === activeStatus;
    const matchDate = filterDate ? order.pickup_date === filterDate : true;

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

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div>
        <h1 className="font-serif text-3xl font-bold text-espresso">
          Pesanan Masuk
        </h1>
        <p className="text-xs text-espresso/65 mt-1">
          Kelola seluruh pesanan pelanggan dan perbarui progres produksinya
        </p>
      </div>

      {/* Bar Filter Status & Tanggal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveStatus(tab.key)}
              className={`px-4 py-1.5 rounded-full text-xs font-medium transition cursor-pointer border ${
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
          <div className="relative">
            <Calendar className="w-3.5 h-3.5 text-espresso/50 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="date"
              value={filterDate}
              onChange={(e) => setFilterDate(e.target.value)}
              className="pl-9 pr-3 py-1.5 rounded-full bg-alabaster border border-espresso/15 text-xs text-espresso focus:outline-none focus:border-mauve"
            />
          </div>
          {filterDate && (
            <button
              type="button"
              onClick={() => setFilterDate('')}
              className="text-[11px] text-mauve hover:text-espresso underline cursor-pointer"
            >
              Reset
            </button>
          )}
        </div>
      </div>

      {/* Tabel Daftar Pesanan */}
      <div className="bg-alabaster rounded-3xl p-6 border border-espresso/15 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-serif text-xl font-bold text-espresso">
            Daftar Pesanan
          </h2>
          <span className="text-xs text-espresso/60">
            Menampilkan <strong>{filteredOrders.length}</strong> pesanan
          </span>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse text-xs">
            <thead>
              <tr className="border-b border-espresso/15 text-espresso/70">
                <th className="py-3 px-3 font-semibold">No. Invoice</th>
                <th className="py-3 px-3 font-semibold">Pelanggan</th>
                <th className="py-3 px-3 font-semibold">Tanggal Ambil</th>
                <th className="py-3 px-3 font-semibold">Metode</th>
                <th className="py-3 px-3 font-semibold">Total</th>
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
                filteredOrders.map((order) => (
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
                      {order.pickup_date || '-'}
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
                    <td className="py-3.5 px-3 font-bold text-espresso">
                      Rp {Number(order.total_price).toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-3">
                      <select
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value)
                        }
                        className={`px-3 py-1 rounded-full text-[11px] font-bold border cursor-pointer focus:outline-none ${getStatusStyle(
                          order.status
                        )}`}
                      >
                        <option value="menunggu">Menunggu</option>
                        <option value="diproses">Diproses</option>
                        <option value="selesai">Selesai</option>
                        <option value="batal">Batal</option>
                      </select>
                    </td>
                    <td className="py-3.5 px-3 text-center">
                      <button
                        type="button"
                        onClick={() => setSelectedOrder(order)}
                        title="Lihat Detail Pesanan"
                        className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-espresso/20 text-mauve hover:bg-mauve hover:text-cream transition cursor-pointer"
                      >
                        <Eye className="w-3.5 h-3.5" />
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal Detail Pesanan */}
      {selectedOrder && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setSelectedOrder(null)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <div className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl space-y-5 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-mauve">
                  Detail Pesanan
                </p>
                <h3 className="font-serif text-xl font-bold text-espresso">
                  {selectedOrder.invoice_code}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setSelectedOrder(null)}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Info Pelanggan */}
            <div className="p-4 rounded-2xl bg-cream space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-espresso/60">Akun Pelanggan</span>
                <span className="font-bold text-espresso">
                  {selectedOrder.user?.name || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-espresso/60 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> WhatsApp
                </span>
                <span className="font-semibold text-espresso">
                  {selectedOrder.user?.phone || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso/60">Tanggal Ambil</span>
                <span className="font-semibold text-espresso">
                  {selectedOrder.pickup_date || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso/60">Pengambilan</span>
                <span className="font-bold text-espresso">
                  {selectedOrder.fulfillment_method === 'diantar'
                    ? 'Diantar Kurir'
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
                    Lihat Bukti Pembayaran
                  </a>
                </div>
              )}
            </div>

            {/* Rincian Kue yang Dipesan */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-espresso">Rincian Kue</p>
              <div className="space-y-2 max-h-40 overflow-y-auto">
                {(selectedOrder.items || []).map((item, idx) => (
                  <div
                    key={idx}
                    className="flex justify-between items-center text-xs p-2.5 rounded-xl bg-white border border-espresso/10"
                  >
                    <div>
                      <p className="font-semibold text-espresso">
                        {item.product?.name || 'Kue Pilihan'}
                      </p>
                      <p className="text-[10px] text-espresso/60">
                        {item.quantity}x @ Rp{' '}
                        {Number(item.product?.price || 0).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <p className="font-bold text-espresso">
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

            {/* Total & Aksi Cepat */}
            <div className="pt-3 border-t border-espresso/15 flex items-center justify-between">
              <div>
                <p className="text-[10px] text-espresso/60">Total Pembayaran</p>
                <p className="text-base font-bold text-espresso">
                  Rp {Number(selectedOrder.total_price).toLocaleString('id-ID')}
                </p>
              </div>

              {selectedOrder.status !== 'selesai' && (
                <button
                  type="button"
                  onClick={() => handleStatusChange(selectedOrder.id, 'selesai')}
                  className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-sage text-white text-xs font-semibold hover:opacity-90 transition cursor-pointer"
                >
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  <span>Tandai Selesai</span>
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}