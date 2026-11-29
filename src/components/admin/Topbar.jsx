import { Menu } from 'lucide-react';
import { formatTanggal } from '../../utils/fotmat';
import ProfileDropdown from '../common/ProfileDropdown';

export default function Topbar({ onOpenSidebar }) {
  const today = new Date().toISOString().split('T')[0];

  return (
    <header className="bg-white/80 backdrop-blur-sm border-b border-sand px-6 py-4 flex items-center justify-between sticky top-0 z-20">
      <div className="flex items-center gap-3">
        <button
          onClick={onOpenSidebar}
          className="lg:hidden p-2 rounded-xl border border-sand text-espresso hover:bg-alabaster cursor-pointer"
        >
          <Menu size={20} />
        </button>
        <span className="text-sm text-espresso/70 hidden sm:inline">
          {formatTanggal(today)}
        </span>
      </div>

      {/* Kanan: Pill Profil Admin + Dropdown */}
      <ProfileDropdown isAdmin={true} />
    </header>
  );
}