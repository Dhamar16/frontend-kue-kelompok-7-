import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  ShieldCheck,
  ChevronDown,
  User,
  Settings,
  LogOut,
} from 'lucide-react';

export default function ProfileDropdown({ isAdmin = false }) {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);
  const navigate = useNavigate();

  const user = JSON.parse(localStorage.getItem('user') || 'null') || {
    name: isAdmin ? 'Admin Toko' : 'Pelanggan',
    email: isAdmin ? 'admin@liendskitchen.com' : 'pelanggan@gmail.com',
    role: isAdmin ? 'admin' : 'customer',
  };

  // Ambil inisial nama (misal: "Dhamar Cahya" -> "DC")
  const getInitials = (fullName) => {
    if (!fullName) return 'LK';
    const parts = fullName.trim().split(' ');
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return (parts[0][0] + parts[1][0]).toUpperCase();
  };

  // Tutup dropdown jika klik di luar area
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleSignOut = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setIsOpen(false);
    navigate('/login');
  };

  const roleLabel =
    isAdmin || user.role === 'admin' ? 'Admin' : 'Pelanggan';

  const profilePath = isAdmin ? '/admin/profile' : '/profile';
  const settingsPath = isAdmin ? '/admin/settings' : '/settings';

  return (
    <div className="relative" ref={dropdownRef}>
      {/* Tombol Pill Profil (Sesuai Referensi Gambar 1) */}
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full bg-alabaster border border-espresso/15 hover:border-mauve/50 shadow-2xs transition cursor-pointer"
      >
        {/* Kotak Rounded Avatar / Inisial */}
        {user.avatar ? (
          <img
            src={user.avatar}
            alt={user.name}
            className="w-8 h-8 rounded-xl object-cover shrink-0"
          />
        ) : (
          <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-mauve to-espresso text-cream font-bold text-xs flex items-center justify-center shrink-0">
            {getInitials(user.name)}
          </div>
        )}

        {/* Nama & Role Badge Centang Hijau */}
        <div className="text-left hidden sm:block">
          <p className="text-xs font-bold text-espresso leading-tight max-w-[120px] truncate">
            {user.name}
          </p>
          <p className="flex items-center gap-1 text-[10px] font-medium text-espresso/65 mt-0.5">
            <ShieldCheck className="w-3 h-3 text-emerald-600 shrink-0" />
            <span>{roleLabel}</span>
          </p>
        </div>

        <ChevronDown
          className={`w-3.5 h-3.5 text-espresso/60 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {/* Menu Dropdown (Sesuai Referensi Gambar 2, Tanpa Lock Screen) */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-2xl bg-alabaster border border-espresso/15 shadow-xl py-2 z-50 text-xs">
          {/* Header Nama & Email */}
          <div className="px-4 py-2.5 border-b border-espresso/10">
            <p className="font-bold text-espresso truncate">{user.name}</p>
            <p className="text-[11px] text-espresso/60 truncate mt-0.5">
              {user.email}
            </p>
          </div>

          {/* Menu Navigasi */}
          <div className="py-1.5">
            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate(profilePath);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-2.5 text-espresso/85 hover:bg-cream hover:text-espresso transition cursor-pointer"
            >
              <User className="w-4 h-4 text-espresso/60" />
              <span className="font-medium">My Profile</span>
            </button>

            <button
              type="button"
              onClick={() => {
                setIsOpen(false);
                navigate(settingsPath);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-2.5 text-espresso/85 hover:bg-cream hover:text-espresso transition cursor-pointer"
            >
              <Settings className="w-4 h-4 text-espresso/60" />
              <span className="font-medium">Account Settings</span>
            </button>
          </div>

          {/* Sign Out */}
          <div className="pt-1 border-t border-espresso/10">
            <button
              type="button"
              onClick={handleSignOut}
              className="w-full px-4 py-2.5 flex items-center gap-2.5 text-red-600 hover:bg-red-50 transition cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              <span className="font-semibold">Sign Out</span>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}