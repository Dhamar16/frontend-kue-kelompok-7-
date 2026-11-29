import { Link } from 'react-router-dom';
import { Bell, ShoppingBag, LayoutDashboard } from 'lucide-react';
import logo from '../../assets/logo.png';
import ProfileDropdown from '../common/ProfileDropdown';

export default function Navbar({ cartCount, onOpenCart, onOpenTrack }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');

  return (
    <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-sm border-b border-espresso/10">
      <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
        {/* Logo Gambar + Nama Usaha */}
        <a href="#beranda" className="flex items-center gap-3 group">
          <img
            src={logo}
            alt="Logo Liend's Kitchen"
            className="w-11 h-11 rounded-full object-cover border border-espresso/20 shadow-xs shrink-0"
          />
          <span className="font-serif text-xl font-bold text-mauve tracking-tight group-hover:text-espresso transition">
            Linds Kit&apos;chen
          </span>
        </a>

        {/* Menu Navigasi Tengah */}
        <nav className="hidden md:flex items-center gap-8 text-sm font-medium text-espresso/80">
          <a href="#beranda" className="hover:text-espresso transition">Beranda</a>
          <a href="#tentang" className="hover:text-espresso transition">Tentang</a>
          <a href="#fitur" className="hover:text-espresso transition">Fitur</a>
          <a href="#menu" className="hover:text-espresso transition">Menu</a>
          <a href="#testimoni" className="hover:text-espresso transition">FAQ</a>
        </nav>

        {/* Aksi Kanan */}
        <div className="flex items-center gap-3">
          <button
            onClick={onOpenTrack}
            title="Pantau Pesanan"
            className="w-9 h-9 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso/5 transition cursor-pointer"
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            onClick={onOpenCart}
            title="Keranjang Belanja"
            className="relative w-9 h-9 rounded-full border border-espresso/20 flex items-center justify-center text-espresso hover:bg-espresso/5 transition cursor-pointer"
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-espresso text-cream text-[10px] font-bold flex items-center justify-center">
                {cartCount}
              </span>
            )}
          </button>

          {/* Status Login / Pill Profil Dropdown */}
          {!user ? (
            <Link
              to="/login"
              className="ml-1 px-6 py-2 rounded-full bg-mauve text-cream text-xs font-medium hover:bg-espresso transition"
            >
              Login
            </Link>
          ) : (
            <div className="flex items-center gap-2.5 ml-1">
              {user.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  title="Ke Dashboard Admin"
                  className="px-3.5 py-2 rounded-full bg-espresso text-cream text-xs font-medium flex items-center gap-1.5 hover:bg-mauve transition"
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              )}

              <ProfileDropdown isAdmin={user.role === 'admin'} />
            </div>
          )}
        </div>
      </div>
    </header>
  );
}