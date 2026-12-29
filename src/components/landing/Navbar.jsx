import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Bell, ShoppingBag, LayoutDashboard, Menu, X } from 'lucide-react';
import logo from '../../assets/logo.png';
import ProfileDropdown from '../common/ProfileDropdown';

export default function Navbar({ cartCount, onOpenCart, onOpenTrack }) {
  const user = JSON.parse(localStorage.getItem('user') || 'null');
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 40);
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { label: 'Beranda', href: '#beranda' },
    { label: 'Tentang', href: '#tentang' },
    { label: 'Fitur', href: '#fitur' },
    { label: 'Menu', href: '#menu' },
    { label: 'FAQ', href: '#testimoni' },
  ];

  return (
    <header
      className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 ${
        isScrolled
          ? 'bg-cream/95 backdrop-blur-sm border-b border-espresso/10 text-espresso shadow-xs'
          : 'bg-transparent text-white'
      }`}
    >
      <div className="relative max-w-7xl mx-auto px-5 sm:px-8 h-20 flex items-center justify-between gap-4">
        {/* Kiri: Logo */}
        <a href="#beranda" className="flex items-center gap-2.5 group shrink-0">
          <img
            src={logo}
            alt="Logo Linds Kit'chen"
            className={`w-10 h-10 rounded-full object-cover border shadow-xs shrink-0 transition ${
              isScrolled ? 'border-espresso/20' : 'border-white/50'
            }`}
          />
          <span
            className={`font-serif text-lg sm:text-xl font-bold tracking-tight transition ${
              isScrolled
                ? 'text-mauve group-hover:text-espresso'
                : 'text-white group-hover:text-cream'
            }`}
          >
            Linds Kit&apos;chen
          </span>
        </a>

        {/* Tengah: Menu Navigasi benar-benar di tengah layar */}
        <nav
          className={`hidden lg:flex items-center gap-7 text-xs font-semibold uppercase tracking-wider transition lg:absolute lg:left-1/2 lg:-translate-x-1/2 ${
            isScrolled ? 'text-espresso/80' : 'text-white/90'
          }`}
        >
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className={
                isScrolled
                  ? 'hover:text-espresso transition'
                  : 'hover:text-white transition'
              }
            >
              {item.label}
            </a>
          ))}
        </nav>

        {/* Kanan: Aksi */}
        <div className="flex items-center gap-2 sm:gap-3">
          <button
            type="button"
            onClick={onOpenTrack}
            title="Pantau Pesanan"
            className={`w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
              isScrolled
                ? 'border-espresso/20 text-espresso hover:bg-espresso/5'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            <Bell className="w-4 h-4" />
          </button>

          <button
            type="button"
            onClick={onOpenCart}
            title="Keranjang Belanja"
            className={`relative w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
              isScrolled
                ? 'border-espresso/20 text-espresso hover:bg-espresso/5'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            <ShoppingBag className="w-4 h-4" />
            {cartCount > 0 && (
              <span
                className={`absolute -top-1 -right-1 w-4 h-4 rounded-full text-[10px] font-bold flex items-center justify-center ${
                  isScrolled
                    ? 'bg-espresso text-cream'
                    : 'bg-cream text-espresso'
                }`}
              >
                {cartCount}
              </span>
            )}
          </button>

          {/* Status Login / Pill Profil Dropdown */}
          {!user ? (
            <Link
              to="/login"
              className={`hidden sm:inline-flex items-center ml-1 px-6 py-2 rounded-full text-xs font-semibold uppercase tracking-wider transition ${
                isScrolled
                  ? 'bg-mauve text-cream hover:bg-espresso'
                  : 'border border-white/80 text-white hover:bg-white hover:text-espresso'
              }`}
            >
              Masuk
            </Link>
          ) : (
            <div className="flex items-center gap-2 ml-1">
              {user.role === 'admin' && (
                <Link
                  to="/admin/dashboard"
                  title="Ke Dashboard Admin"
                  className={`px-3 py-2 rounded-full text-xs font-medium flex items-center gap-1.5 transition ${
                    isScrolled
                      ? 'bg-espresso text-cream hover:bg-mauve'
                      : 'bg-white/20 text-white border border-white/40 hover:bg-white hover:text-espresso'
                  }`}
                >
                  <LayoutDashboard className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Dashboard</span>
                </Link>
              )}

              <ProfileDropdown isAdmin={user.role === 'admin'} />
            </div>
          )}

          {/* Tombol Hamburger Mobile */}
          <button
            type="button"
            onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
            aria-label="Toggle Menu"
            className={`lg:hidden w-9 h-9 rounded-full border flex items-center justify-center transition cursor-pointer ${
              isScrolled
                ? 'border-espresso/20 text-espresso hover:bg-espresso/5'
                : 'border-white/40 text-white hover:bg-white/15'
            }`}
          >
            {isMobileMenuOpen ? (
              <X className="w-4 h-4" />
            ) : (
              <Menu className="w-4 h-4" />
            )}
          </button>
        </div>
      </div>

      {/* Dropdown Menu Mobile */}
      {isMobileMenuOpen && (
        <div className="lg:hidden mx-4 mb-4 rounded-2xl border border-white/15 bg-espresso/95 text-cream backdrop-blur-md p-5 shadow-xl space-y-3 text-sm font-medium">
          {navLinks.map((item) => (
            <a
              key={item.href}
              href={item.href}
              onClick={() => setIsMobileMenuOpen(false)}
              className="block py-1 text-cream/90 hover:text-white transition"
            >
              {item.label}
            </a>
          ))}

          {!user && (
            <div className="pt-3 border-t border-cream/15 sm:hidden">
              <Link
                to="/login"
                onClick={() => setIsMobileMenuOpen(false)}
                className="block w-full text-center py-2.5 rounded-full border border-cream/80 text-xs font-semibold uppercase tracking-wider text-cream hover:bg-cream hover:text-espresso transition"
              >
                Masuk
              </Link>
            </div>
          )}
        </div>
      )}
    </header>
  );
}