import { useState, useEffect } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Plus,
  Eye,
  Calendar,
  X,
  Phone,
  MapPin,
  FileText,
  CheckCircle2,
  QrCode,
  Banknote,
} from 'lucide-react';
import { dummyOrders } from '../../data/dummyData';

export default function OrderPage() {
  const { searchQuery = '' } = useOutletContext() || {};

  const [orders, setOrders] = useState([]);
  const [activeStatus, setActiveStatus] = useState('semua');
  const [filterDate, setFilterDate] = useState('');
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);

  // State form tambah pesanan manual (dari kasir/WA)
  const [newOrderForm, setNewOrderForm] = useState({
    customer_name: '',
    customer_phone: '',
    delivery_date: '',
    payment_method: 'cod',
    items_summary: '',
    total_price: '',
    notes: '',
  });

  // Muat pesanan dari localStorage (hasil checkout landing page) + dummyOrders
  useEffect(() => {
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    setOrders([...savedOrders, ...dummyOrders]);
  }, []);

  // Simpan perubahan status ke localStorage jika pesanan berasal dari checkout pelanggan
  const handleStatusChange = (orderId, newStatus) => {
    const updatedAll = orders.map((order) =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    setOrders(updatedAll);

    // Update juga di localStorage agar sinkron dengan Dashboard & Pantau Pesanan
    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updatedSaved = savedOrders.map((order) =>
      order.id === orderId ? { ...order, status: newStatus } : order
    );
    localStorage.setItem('orders', JSON.stringify(updatedSaved));

    if (selectedOrder && selectedOrder.id === orderId) {
      setSelectedOrder({ ...selectedOrder, status: newStatus });
    }
  };

  // Tambah pesanan manual oleh admin
  const handleCreateManualOrder = (e) => {
    e.preventDefault();
    const randomCode = Math.random().toString(36).substring(2, 6).toUpperCase();
    const today = new Date().toISOString().slice(0, 10).replace(/-/g, '');

    const created = {
      id: Date.now(),
      invoice_number: `INV-${today}-${randomCode}`,
      customer_name: newOrderForm.customer_name,
      customer_phone: newOrderForm.customer_phone,
      delivery_date: newOrderForm.delivery_date,
      payment_method: newOrderForm.payment_method,
      payment_status: newOrderForm.payment_method === 'qris' ? 'lunas' : 'cod',
      address: 'Pesanan Manual / Kasir Toko',
      notes: newOrderForm.notes,
      total_price: Number(newOrderForm.total_price),
      status: 'pending',
      items: [
        {
          id: 1,
          product: { name: newOrderForm.items_summary },
          quantity: 1,
          price: Number(newOrderForm.total_price),
        },
      ],
    };

    const savedOrders = JSON.parse(localStorage.getItem('orders') || '[]');
    localStorage.setItem('orders', JSON.stringify([created, ...savedOrders]));
    setOrders([created, ...orders]);
    setIsAddModalOpen(false);
    setNewOrderForm({
      customer_name: '',
      customer_phone: '',
      delivery_date: '',
      payment_method: 'cod',
      items_summary: '',
      total_price: '',
      notes: '',
    });
  };

  // Filter daftar pesanan berdasarkan tab status, tanggal, dan search bar atas
  const filteredOrders = orders.filter((order) => {
    const matchStatus =
      activeStatus === 'semua' ? true : order.status === activeStatus;
    const matchDate = filterDate ? order.delivery_date === filterDate : true;
    const matchSearch =
      order.invoice_number.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer_name.toLowerCase().includes(searchQuery.toLowerCase());

    return matchStatus && matchDate && matchSearch;
  });

  const statusTabs = [
    { key: 'semua', label: 'Semua' },
    { key: 'pending', label: 'Baru' },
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
        return 'bg-red-100 text-red-700 border-red-200';
      default:
        return 'bg-blue-100 text-blue-700 border-blue-200';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Halaman */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-espresso">
            Pesanan Masuk
          </h1>
          <p className="text-xs text-espresso/65 mt-1">
            Kelola pesanan pelanggan dari website maupun pesanan manual toko
          </p>
        </div>

        <button
          type="button"
          onClick={() => setIsAddModalOpen(true)}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-mauve text-cream text-xs font-semibold hover:bg-espresso transition cursor-pointer self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Pesanan</span>
        </button>
      </div>

      {/* Bar Filter Status & Tanggal */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
        {/* Tab Filter Status */}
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
                <th className="py-3 px-3 font-semibold">Pembayaran</th>
                <th className="py-3 px-3 font-semibold">Total</th>
                <th className="py-3 px-3 font-semibold">Status</th>
                <th className="py-3 px-3 font-semibold text-center">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-espresso/10">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan="7" className="py-10 text-center text-espresso/60">
                    Tidak ada pesanan yang sesuai filter.
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr key={order.id} className="hover:bg-cream/60 transition">
                    <td className="py-3.5 px-3 font-bold text-espresso">
                      {order.invoice_number}
                    </td>
                    <td className="py-3.5 px-3">
                      <p className="font-semibold text-espresso">
                        {order.customer_name}
                      </p>
                      <p className="text-[10px] text-espresso/60">
                        {order.customer_phone || '-'}
                      </p>
                    </td>
                    <td className="py-3.5 px-3 text-espresso/80">
                      {order.delivery_date || '-'}
                    </td>
                    <td className="py-3.5 px-3">
                      <div className="flex flex-col items-start gap-1">
                        <span className="uppercase text-[10px] font-bold px-2 py-0.5 rounded bg-cream border border-espresso/15 text-espresso">
                          {order.payment_method || 'COD'}
                        </span>
                        {order.payment_method === 'qris' && (
                          <span
                            className={`text-[10px] font-semibold ${
                              order.payment_status === 'lunas'
                                ? 'text-sage'
                                : 'text-amber-700'
                            }`}
                          >
                            {order.payment_status === 'lunas'
                              ? '● Lunas'
                              : '● Menunggu'}
                          </span>
                        )}
                      </div>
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
                        <option value="pending">Baru</option>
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
          <div className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl space-y-5">
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider text-mauve">
                  Detail Pesanan
                </p>
                <h3 className="font-serif text-xl font-bold text-espresso">
                  {selectedOrder.invoice_number}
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
                <span className="text-espresso/60">Nama Pelanggan</span>
                <span className="font-bold text-espresso">
                  {selectedOrder.customer_name}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-espresso/60 flex items-center gap-1">
                  <Phone className="w-3 h-3" /> WhatsApp
                </span>
                <span className="font-semibold text-espresso">
                  {selectedOrder.customer_phone || '-'}
                </span>
              </div>
              <div className="flex justify-between">
                <span className="text-espresso/60">Tanggal Ambil</span>
                <span className="font-semibold text-espresso">
                  {selectedOrder.delivery_date || '-'}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-espresso/60 flex items-center gap-1">
                  {selectedOrder.payment_method === 'qris' ? (
                    <QrCode className="w-3 h-3" />
                  ) : (
                    <Banknote className="w-3 h-3" />
                  )}{' '}
                  Metode Bayar
                </span>
                <span className="font-bold uppercase text-espresso">
                  {selectedOrder.payment_method || 'COD'}{' '}
                  {selectedOrder.payment_status === 'lunas' ? '(Lunas)' : ''}
                </span>
              </div>
              {selectedOrder.address && (
                <div className="pt-1.5 border-t border-espresso/10 flex items-start gap-1.5 text-espresso/80">
                  <MapPin className="w-3.5 h-3.5 text-mauve shrink-0 mt-0.5" />
                  <span>{selectedOrder.address}</span>
                </div>
              )}
              {selectedOrder.notes && (
                <div className="flex items-start gap-1.5 text-espresso/80">
                  <FileText className="w-3.5 h-3.5 text-mauve shrink-0 mt-0.5" />
                  <span>Catatan: {selectedOrder.notes}</span>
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
                        {Number(item.price || 0).toLocaleString('id-ID')}
                      </p>
                    </div>
                    <p className="font-bold text-espresso">
                      Rp{' '}
                      {(
                        Number(item.price || 0) * Number(item.quantity || 1)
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

      {/* Modal Tambah Pesanan Manual */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
          <div
            onClick={() => setIsAddModalOpen(false)}
            className="fixed inset-0 bg-espresso/45 backdrop-blur-xs"
          />
          <form
            onSubmit={handleCreateManualOrder}
            className="relative z-10 w-full max-w-md bg-alabaster rounded-3xl p-6 border border-espresso/15 shadow-2xl space-y-4 text-xs"
          >
            <div className="flex items-center justify-between border-b border-espresso/10 pb-3">
              <h3 className="font-serif text-xl font-bold text-espresso">
                Tambah Pesanan Manual
              </h3>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="w-8 h-8 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso hover:text-cream transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block font-semibold mb-1">Nama Pelanggan</label>
                <input
                  type="text"
                  required
                  value={newOrderForm.customer_name}
                  onChange={(e) =>
                    setNewOrderForm({ ...newOrderForm, customer_name: e.target.value })
                  }
                  placeholder="Contoh: Ibu Ani"
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">No. WhatsApp</label>
                  <input
                    type="tel"
                    required
                    value={newOrderForm.customer_phone}
                    onChange={(e) =>
                      setNewOrderForm({
                        ...newOrderForm,
                        customer_phone: e.target.value,
                      })
                    }
                    placeholder="0812..."
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Tanggal Ambil</label>
                  <input
                    type="date"
                    required
                    value={newOrderForm.delivery_date}
                    onChange={(e) =>
                      setNewOrderForm({
                        ...newOrderForm,
                        delivery_date: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold mb-1">Detail Kue Dipesan</label>
                <input
                  type="text"
                  required
                  value={newOrderForm.items_summary}
                  onChange={(e) =>
                    setNewOrderForm({ ...newOrderForm, items_summary: e.target.value })
                  }
                  placeholder="Contoh: 2 Box Nastar Premium, 1 Lapis Legit"
                  className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold mb-1">Total Harga (Rp)</label>
                  <input
                    type="number"
                    required
                    value={newOrderForm.total_price}
                    onChange={(e) =>
                      setNewOrderForm({ ...newOrderForm, total_price: e.target.value })
                    }
                    placeholder="150000"
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  />
                </div>
                <div>
                  <label className="block font-semibold mb-1">Metode Bayar</label>
                  <select
                    value={newOrderForm.payment_method}
                    onChange={(e) =>
                      setNewOrderForm({
                        ...newOrderForm,
                        payment_method: e.target.value,
                      })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-espresso/20 bg-white focus:outline-none focus:border-mauve"
                  >
                    <option value="cod">COD / Tunai</option>
                    <option value="qris">QRIS</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="pt-2 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="px-4 py-2 rounded-full border border-espresso/20 text-espresso hover:bg-cream cursor-pointer"
              >
                Batal
              </button>
              <button
                type="submit"
                className="px-5 py-2 rounded-full bg-espresso text-cream font-semibold hover:bg-mauve transition cursor-pointer"
              >
                Simpan Pesanan
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}