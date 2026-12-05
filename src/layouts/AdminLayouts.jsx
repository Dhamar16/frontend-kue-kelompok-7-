import { useState, useEffect, useRef } from 'react';
import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { Bell, X, ArrowRight, ShoppingBag } from 'lucide-react';
import Sidebar from '../components/admin/Sidebar';
import Topbar from '../components/admin/Topbar';
import api from '../api/axios';
import logo from '../assets/logo.png';

// Suara lonceng lembut menggunakan Web Audio API
const playNotificationSound = () => {
  try {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(1174.66, ctx.currentTime + 0.15);

    gain.gain.setValueAtTime(0.15, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.55);

    osc.connect(gain);
    gain.connect(ctx.destination);

    osc.start();
    osc.stop(ctx.currentTime + 0.55);
  } catch (e) {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi pertama
  }
};

// Memunculkan pop-up notifikasi sistem OS (Windows / Android / Mac)
const showSystemNotification = (order, onClickCallback) => {
  if (!('Notification' in window)) return;

  if (Notification.permission === 'granted') {
    const notif = new Notification("Ada Pesanan Baru! - Linds Kit'chen", {
      body: `${order.user?.name || 'Pelanggan'} memesan (${order.invoice_code}) - IDR ${Number(
        order.total_price || 0
      ).toLocaleString('id-ID')}`,
      icon: logo,
      tag: `order-${order.id}`,
    });

    notif.onclick = () => {
      window.focus();
      if (onClickCallback) onClickCallback();
      notif.close();
    };
  }
};

export default function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [pendingOrders, setPendingOrders] = useState([]);
  const [newOrderToast, setNewOrderToast] = useState(null);

  const knownOrderIdsRef = useRef(null);
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    navigate('/login');
  };

  // Minta izin notifikasi browser saat admin membuka dashboard
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // Cek pesanan masuk (status = menunggu) secara berkala
  useEffect(() => {
    let isMounted = true;

    const fetchPendingOrders = async () => {
      try {
        const res = await api.get('/orders', {
          params: { status: 'menunggu' },
        });
        const orders = Array.isArray(res.data)
          ? res.data
          : res.data?.data || [];

        if (!isMounted) return;

        setPendingOrders(orders);

        const currentIds = new Set(orders.map((o) => o.id));

        if (knownOrderIdsRef.current === null) {
          knownOrderIdsRef.current = currentIds;
          return;
        }

        const brandNewOrders = orders.filter(
          (o) => !knownOrderIdsRef.current.has(o.id)
        );

        if (brandNewOrders.length > 0) {
          const latestOrder = brandNewOrders[0];
          setNewOrderToast(latestOrder);
          playNotificationSound();
          showSystemNotification(latestOrder, () => navigate('/admin/orders'));
        }

        knownOrderIdsRef.current = currentIds;
      } catch (error) {
        // Abaikan error sementara saat polling
      }
    };

    fetchPendingOrders();
    const interval = setInterval(fetchPendingOrders, 10000);

    return () => {
      isMounted = false;
      clearInterval(interval);
    };
  }, [navigate]);

  return (
    <div className="min-h-screen flex bg-alabaster text-espresso">
      <Sidebar isCollapsed={!sidebarOpen} onLogout={handleLogout} />

      <div className="flex-1 flex flex-col min-w-0">
        <Topbar
          onToggleSidebar={() => setSidebarOpen((prev) => !prev)}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          pendingCount={pendingOrders.length}
        />

        {pendingOrders.length > 0 && location.pathname !== '/admin/orders' && (
          <div className="mx-6 lg:mx-8 mt-5 px-4 py-3 rounded-2xl bg-amber-50 border border-amber-200 flex flex-wrap items-center justify-between gap-3 text-xs">
            <div className="flex items-center gap-2.5 text-amber-900">
              <span className="w-7 h-7 rounded-full bg-amber-200/80 text-amber-800 flex items-center justify-center shrink-0">
                <Bell className="w-4 h-4 animate-bounce" />
              </span>
              <p>
                Ada{' '}
                <strong className="font-bold">
                  {pendingOrders.length} pesanan baru
                </strong>{' '}
                menunggu konfirmasi & verifikasi pembayaran.
              </p>
            </div>
            <button
              type="button"
              onClick={() => navigate('/admin/orders')}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-espresso text-cream font-semibold hover:bg-mauve transition cursor-pointer"
            >
              <span>Lihat Pesanan</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
          <Outlet context={{ searchQuery, pendingOrders }} />
        </main>
      </div>

      {newOrderToast && (
        <div className="fixed bottom-6 right-6 z-50 w-full max-w-sm bg-white rounded-2xl shadow-xl border border-mauve/30 p-4 text-xs">
          <div className="flex items-start justify-between gap-3">
            <div className="flex items-start gap-3">
              <div className="w-9 h-9 rounded-full bg-mauve/15 text-mauve flex items-center justify-center shrink-0 mt-0.5">
                <ShoppingBag className="w-4 h-4" />
              </div>
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className="font-bold text-espresso text-sm">
                    Pesanan Baru Masuk!
                  </span>
                  <span className="px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-bold">
                    Baru
                  </span>
                </div>
                <p className="text-espresso/75 leading-relaxed">
                  <strong>{newOrderToast.user?.name || 'Pelanggan'}</strong>{' '}
                  membuat pesanan{' '}
                  <span className="font-semibold text-mauve">
                    {newOrderToast.invoice_code}
                  </span>{' '}
                  sebesar{' '}
                  <strong>
                    IDR{' '}
                    {Number(newOrderToast.total_price || 0).toLocaleString(
                      'id-ID'
                    )}
                  </strong>
                  .
                </p>
                <div className="pt-1.5 flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewOrderToast(null);
                      navigate('/admin/orders');
                    }}
                    className="px-3 py-1.5 rounded-full bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer"
                  >
                    Proses Sekarang
                  </button>
                  <button
                    type="button"
                    onClick={() => setNewOrderToast(null)}
                    className="px-2.5 py-1.5 rounded-full text-espresso/60 hover:text-espresso cursor-pointer"
                  >
                    Tutup
                  </button>
                </div>
              </div>
            </div>

            <button
              type="button"
              onClick={() => setNewOrderToast(null)}
              className="text-espresso/40 hover:text-espresso cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}