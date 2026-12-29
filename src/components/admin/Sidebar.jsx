import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Cake,
  Users,
  LogOut,
  X,
} from 'lucide-react';
import logo from '../../assets/logo.png';

export default function Sidebar({
  isCollapsed,
  isMobileOpen,
  onCloseMobile,
  onLogout,
}) {
  const navItems = [
    {
      to: '/admin/dashboard',
      label: 'Dashboard',
      icon: LayoutDashboard,
    },
    {
      to: '/admin/orders',
      label: 'Pesanan Masuk',
      icon: ShoppingBag,
    },
    {
      to: '/admin/categories',
      label: 'Kategori Kue',
      icon: Layers,
    },
    {
      to: '/admin/products',
      label: 'Daftar Kue',
      icon: Cake,
    },
    {
      to: '/admin/customer',
      label: 'Pelanggan',
      icon: Users,
    },
  ];

  // Saat dibuka sebagai drawer di HP, label teks selalu ditampilkan
  const showLabels = isMobileOpen || !isCollapsed;

  return (
    <>
      {/* Backdrop gelap khusus tampilan HP saat drawer terbuka */}
      {isMobileOpen && (
        <div
          onClick={onCloseMobile}
          className="fixed inset-0 bg-black/50 backdrop-blur-[1px] z-40 md:hidden transition-opacity"
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 md:sticky md:top-0 md:z-30 h-screen bg-espresso text-cream flex flex-col justify-between transition-all duration-300 shrink-0 overflow-y-auto ${
          isMobileOpen
            ? 'translate-x-0 w-64 p-6 shadow-2xl'
            : '-translate-x-full md:translate-x-0'
        } ${
          isCollapsed
            ? 'md:w-20 md:items-center md:py-6 md:px-2'
            : 'md:w-64 md:p-6'
        }`}
      >
        {/* Bagian Atas: Logo & Menu */}
        <div className="w-full flex flex-col items-center">
          {/* Logo Bulat + Tombol Tutup di HP */}
          <div
            className={`flex items-center w-full ${
              showLabels
                ? 'justify-between md:justify-start gap-3 mb-8 md:mb-10'
                : 'justify-center mb-8'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              <img
                src={logo}
                alt="Linds Kit'chen"
                className="w-11 h-11 md:w-12 md:h-12 rounded-full object-cover bg-cream p-0.5 shrink-0"
              />
              {showLabels && (
                <div className="min-w-0">
                  <h1 className="font-serif text-lg font-bold tracking-wide leading-tight truncate">
                    Linds Kit'chen
                  </h1>
                  <p className="text-[11px] text-cream/65">Panel Admin</p>
                </div>
              )}
            </div>

            {/* Tombol X hanya muncul di HP */}
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label="Tutup menu"
              className="md:hidden p-1.5 rounded-xl text-cream/75 hover:bg-white/10 hover:text-cream transition cursor-pointer shrink-0"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Navigasi Menu */}
          <nav className="space-y-2 w-full">
            {navItems.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  onClick={onCloseMobile}
                  title={!showLabels ? item.label : ''}
                  className={({ isActive }) =>
                    `flex items-center rounded-2xl text-xs font-medium transition ${
                      showLabels ? 'gap-3 px-4 py-3' : 'justify-center p-3'
                    } ${
                      isActive
                        ? 'bg-mauve text-cream font-semibold shadow-xs'
                        : 'text-cream/80 hover:bg-white/10 hover:text-cream'
                    }`
                  }
                >
                  <Icon className="w-5 h-5 shrink-0" />
                  {showLabels && <span>{item.label}</span>}
                </NavLink>
              );
            })}
          </nav>
        </div>

        {/* Bagian Bawah: Tombol Keluar */}
        <button
          type="button"
          onClick={() => {
            onCloseMobile?.();
            onLogout();
          }}
          title={!showLabels ? 'Keluar' : ''}
          className={`flex items-center rounded-2xl text-xs font-medium text-cream/80 hover:bg-white/10 hover:text-cream transition cursor-pointer w-full mt-6 ${
            showLabels ? 'gap-3 px-4 py-3' : 'justify-center p-3'
          }`}
        >
          <LogOut className="w-5 h-5 shrink-0" />
          {showLabels && <span>Keluar</span>}
        </button>
      </aside>
    </>
  );
}