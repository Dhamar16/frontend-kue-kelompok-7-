import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard,
  ShoppingBag,
  Layers,
  Cake,
  LogOut,
} from 'lucide-react';
import logo from '../../assets/logo.png';

export default function Sidebar({ isCollapsed, onLogout }) {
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
  ];

  return (
    <aside
      className={`bg-espresso text-cream min-h-screen flex flex-col justify-between transition-all duration-300 shrink-0 ${
        isCollapsed ? 'w-20 items-center py-6 px-2' : 'w-64 p-6'
      }`}
    >
      {/* Bagian Atas: Logo & Menu */}
      <div className="w-full flex flex-col items-center">
        {/* Logo Bulat */}
        <div
          className={`flex items-center w-full ${
            isCollapsed ? 'justify-center mb-8' : 'gap-3 mb-10'
          }`}
        >
          <img
            src={logo}
            alt="Linds Kit'chen"
            className="w-12 h-12 rounded-full object-cover bg-cream p-0.5 shrink-0"
          />
          {!isCollapsed && (
            <div>
              <h1 className="font-serif text-lg font-bold tracking-wide leading-tight">
                Linds Kit'chen
              </h1>
              <p className="text-[11px] text-cream/65">Panel Admin</p>
            </div>
          )}
        </div>

        {/* Navigasi Menu: Icon tetap tampil saat isCollapsed, teks disembunyikan */}
        <nav className="space-y-2 w-full">
          {navItems.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                title={isCollapsed ? item.label : ''}
                className={({ isActive }) =>
                  `flex items-center rounded-2xl text-xs font-medium transition ${
                    isCollapsed
                      ? 'justify-center p-3'
                      : 'gap-3 px-4 py-3'
                  } ${
                    isActive
                      ? 'bg-mauve text-cream font-semibold shadow-xs'
                      : 'text-cream/80 hover:bg-white/10 hover:text-cream'
                  }`
                }
              >
                <Icon className="w-5 h-5 shrink-0" />
                {!isCollapsed && <span>{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>
      </div>

      {/* Bagian Bawah: Tombol Keluar (Icon tetap tampil saat isCollapsed) */}
      <button
        type="button"
        onClick={onLogout}
        title={isCollapsed ? 'Keluar' : ''}
        className={`flex items-center rounded-2xl text-xs font-medium text-cream/80 hover:bg-white/10 hover:text-cream transition cursor-pointer w-full ${
          isCollapsed ? 'justify-center p-3' : 'gap-3 px-4 py-3'
        }`}
      >
        <LogOut className="w-5 h-5 shrink-0" />
        {!isCollapsed && <span>Keluar</span>}
      </button>
    </aside>
  );
}   