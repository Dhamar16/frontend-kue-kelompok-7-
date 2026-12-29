import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import api from '../../api/axios';
import { formatRupiah, formatTanggal } from '../../utils/fotmat';
import RecentOrders from '../../components/admin/RecentOrders';

export default function DashboardPage() {
  const outletContext = useOutletContext() || {};
  const searchQuery = (outletContext.searchQuery || '').toLowerCase();

  const [orders, setOrders] = useState([]);
  const [isLoading, setIsLoading] = useState(true);

  const fetchDashboardData = async () => {
    setIsLoading(true);
    try {
      const response = await api.get('/orders');
      const list = Array.isArray(response.data)
        ? response.data
        : response.data?.data || [];
      setOrders(list);
    } catch (error) {
      console.error('Gagal memuat data dashboard:', error);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchDashboardData();
  }, []);

  // Update status langsung saat admin memilih dari menu titik tiga
  const handleChangeStatus = async (orderId, newStatus) => {
    try {
      await api.patch(`/orders/${orderId}/status`, { status: newStatus });
      setOrders((prev) =>
        prev.map((o) => (o.id === orderId ? { ...o, status: newStatus } : o))
      );
    } catch (error) {
      console.error('Gagal mengubah status:', error);
      alert(
        error.response?.data?.message ||
          'Gagal mengubah status pesanan. Periksa kolom status di database.'
      );
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'menunggu').length;
  const completedOrders = orders.filter((o) => o.status === 'selesai');
  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + Number(o.total_price || 0),
    0
  );

  // Hitung titik koordinat grafik penjualan 7 hari terakhir (viewBox 500 x 100)
  const { linePath, areaPath } = useMemo(() => {
    const days = 7;
    const totals = Array(days).fill(0);
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    orders.forEach((order) => {
      if (order.status === 'batal') return;
      const rawDate = order.created_at || order.pickup_date;
      if (!rawDate) return;

      const orderDate = new Date(rawDate);
      orderDate.setHours(0, 0, 0, 0);
      const diffDays = Math.floor((today - orderDate) / (1000 * 60 * 60 * 24));

      if (diffDays >= 0 && diffDays < days) {
        const index = days - 1 - diffDays; // 0 = 6 hari lalu, 6 = hari ini
        totals[index] += Number(order.total_price || 0);
      }
    });

    const maxVal = Math.max(...totals, 0);
    const width = 500;
    const bottomY = 88; // Posisi garis datar saat belum ada pesanan
    const topY = 15; // Posisi puncak tertinggi kurva

    const points = totals.map((val, idx) => {
      const x = Math.round((idx / (days - 1)) * width);
      const y =
        maxVal === 0
          ? bottomY
          : Math.round(bottomY - (val / maxVal) * (bottomY - topY));
      return { x, y };
    });

    let d = `M ${points[0].x} ${points[0].y}`;
    for (let i = 0; i < points.length - 1; i++) {
      const curr = points[i];
      const next = points[i + 1];
      const midX = (curr.x + next.x) / 2;
      d += ` C ${midX} ${curr.y}, ${midX} ${next.y}, ${next.x} ${next.y}`;
    }

    const area = `${d} L ${width} 95 L 0 95 Z`;
    return { linePath: d, areaPath: area };
  }, [orders]);

  // Jadwal produksi dari pesanan yang masih menunggu / diproses
  const productionQueue = orders
    .filter((o) => o.status === 'menunggu' || o.status === 'diproses')
    .slice(0, 3);

  // Filter berdasarkan kolom pencarian di Topbar
  const filteredOrders = orders.filter((o) => {
    if (!searchQuery) return true;
    const inv = (o.invoice_code || '').toLowerCase();
    const cust = (o.user?.name || '').toLowerCase();
    const itemNames = (o.items || [])
      .map((i) => i.product?.name || '')
      .join(' ')
      .toLowerCase();
    return (
      inv.includes(searchQuery) ||
      cust.includes(searchQuery) ||
      itemNames.includes(searchQuery)
    );
  });

  const formattedRecentOrders = filteredOrders.slice(0, 5).map((o) => ({
    ...o,
    invoice_number: o.invoice_code,
    customer_name: o.user?.name || 'Pelanggan',
    delivery_date: o.pickup_date,
  }));

  return (
    <div className="space-y-5 sm:space-y-7 max-w-6xl mx-auto">
      {/* Header Judul */}
      <div>
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-espresso">
          Ringkasan Usaha
        </h2>
        <p className="text-xs sm:text-sm text-espresso/75 mt-1">
          Pantau pesanan masuk dan jadwal produksi kue
        </p>
      </div>

      {/* Baris 1: 3 Kartu Statistik */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
        {/* Kartu 1: Pesanan Baru */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-espresso/10 flex flex-col justify-between min-h-[112px] sm:min-h-[125px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-espresso/80">
              Pesanan Baru
            </span>
            <span className="px-3 py-0.5 rounded-full text-[11px] font-medium bg-mauve/25 text-espresso shrink-0">
              Pending
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 mt-3">
            <div className="min-w-0">
              <p className="text-xl sm:text-2xl font-bold text-espresso">
                {isLoading ? '...' : pendingCount}
              </p>
              <p className="text-[11px] text-espresso/50 mt-1">
                Menunggu konfirmasi
              </p>
            </div>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-mauve shrink-0" />
          </div>
        </div>

        {/* Kartu 2: Pendapatan Bulan Ini */}
        <div className="bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-espresso/10 flex flex-col justify-between min-h-[112px] sm:min-h-[125px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-espresso/80">
              Pendapatan Bulan Ini
            </span>
            <span className="px-3 py-0.5 rounded-full text-[11px] font-semibold bg-emerald-200/80 text-emerald-900 shrink-0">
              Selesai
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 mt-3">
            <p className="text-xl sm:text-2xl font-bold text-espresso truncate">
              {isLoading ? '...' : formatRupiah(totalRevenue)}
            </p>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-mauve shrink-0" />
          </div>
        </div>

        {/* Kartu 3: Total Pesanan Selesai */}
        <div className="sm:col-span-2 lg:col-span-1 bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-espresso/10 flex flex-col justify-between min-h-[112px] sm:min-h-[125px]">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-medium text-espresso/80">
              Total Pesanan Selesai
            </span>
            <span className="px-3 py-0.5 rounded-full text-[11px] font-medium bg-mauve/25 text-espresso shrink-0">
              Bulan Ini
            </span>
          </div>
          <div className="flex items-end justify-between gap-2 mt-3">
            <p className="text-xl sm:text-2xl font-bold text-espresso">
              {isLoading ? '...' : completedOrders.length}
            </p>
            <span className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-mauve shrink-0" />
          </div>
        </div>
      </div>

      {/* Baris 2: Grafik Penjualan Mingguan & Jadwal Produksi */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        {/* Kartu Grafik Area */}
        <div className="lg:col-span-7 bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-espresso/10 flex flex-col justify-between">
          <p className="text-xs font-medium text-espresso/85 mb-3">
            Grafik Penjualan Mingguan
          </p>
          <div className="w-full h-32 sm:h-28 lg:h-24">
            <svg
              viewBox="0 0 500 100"
              preserveAspectRatio="none"
              className="w-full h-full overflow-visible"
            >
              <defs>
                <linearGradient id="salesGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#9c5a2b" stopOpacity="0.45" />
                  <stop offset="100%" stopColor="#9c5a2b" stopOpacity="0.03" />
                </linearGradient>
              </defs>
              <path d={areaPath} fill="url(#salesGrad)" />
              <path
                d={linePath}
                fill="none"
                stroke="#8b4513"
                strokeWidth="3"
                strokeLinecap="round"
              />
            </svg>
          </div>
        </div>

        {/* Kartu Jadwal Produksi Hari Ini */}
        <div className="lg:col-span-5 bg-white rounded-2xl p-4 sm:p-5 shadow-xs border border-espresso/10">
          <h3 className="text-xs font-bold text-espresso mb-3">
            Jadwal Produksi Hari Ini
          </h3>

          {productionQueue.length === 0 ? (
            <p className="text-xs text-espresso/55 py-4">
              Belum ada antrean produksi aktif saat ini.
            </p>
          ) : (
            <div className="relative pl-6 space-y-3.5 before:content-[''] before:absolute before:left-[7px] before:top-2 before:bottom-2 before:w-[1.5px] before:bg-mauve/40">
              {productionQueue.map((order, index) => {
                const firstItem = order.items?.[0];
                const itemSummary = firstItem
                  ? `${firstItem.product?.name || 'Kue'} (${firstItem.quantity} box)`
                  : order.invoice_code;

                return (
                  <div
                    key={order.id}
                    className="relative text-xs text-espresso leading-relaxed"
                  >
                    <span
                      className={`absolute -left-6 top-1 w-3.5 h-3.5 rounded-full border border-mauve ${
                        index === 0 ? 'bg-mauve' : 'bg-white'
                      }`}
                    />
                    <span className="font-bold">
                      {order.pickup_date ? formatTanggal(order.pickup_date) : '-'}
                    </span>{' '}
                    <span className="text-espresso/85">- {itemSummary}</span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>

      {/* Baris 3: Tabel Pesanan Terbaru */}
      <RecentOrders
        orders={formattedRecentOrders}
        onChangeStatus={handleChangeStatus}
      />
    </div>
  );
}