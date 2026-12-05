import { Menu, Search } from 'lucide-react';
import ProfileDropdown from '../common/ProfileDropdown';

export default function Topbar({ onToggleSidebar, searchQuery, onSearchChange }) {
  return (
    <header className="bg-alabaster/95 backdrop-blur-sm border-b border-espresso/10 px-6 py-4 flex items-center justify-between gap-4 sticky top-0 z-20">
      <div className="flex items-center gap-4 flex-1 max-w-xl">
        {/* Tombol Burger */}
        <button
          onClick={onToggleSidebar}
          title="Buka / Tutup Menu"
          className="p-2 rounded-xl text-espresso hover:bg-espresso/5 transition cursor-pointer shrink-0"
        >
          <Menu size={22} />
        </button>

        {/* Kolom Pencarian */}
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-espresso/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari pesanan, kue, atau pelanggan..."
            className="w-full pl-10 pr-4 py-2 rounded-full bg-white border border-espresso/20 text-xs text-espresso placeholder:text-espresso/45 focus:outline-none focus:border-mauve"
          />
        </div>
      </div>

      {/* Kanan: Pill Profil Admin (Tetap seperti sebelumnya) */}
      <ProfileDropdown isAdmin={true} />
    </header>
  );
}