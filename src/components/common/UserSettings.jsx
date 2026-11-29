import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, ChevronRight, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function UserSettingsPage({ isAdmin = false }) {
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null') || {
    name: isAdmin ? 'Admin Toko' : 'Pelanggan',
    email: isAdmin ? 'admin@liendskitchen.com' : 'pelanggan@gmail.com',
  };

  const [displayName, setDisplayName] = useState(storedUser.name || '');
  const [email, setEmail] = useState(storedUser.email || '');
  const [language, setLanguage] = useState('Bahasa Indonesia');

  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    weekly: false,
  });

  const [passwords, setPasswords] = useState({
    current: '',
    newPass: '',
    confirm: '',
  });

  const [toastMsg, setToastMsg] = useState('');

  const showToast = (msg) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(''), 3000);
  };

  const handleUpdateGeneral = (e) => {
    e.preventDefault();
    const updated = { ...storedUser, name: displayName, email };
    localStorage.setItem('user', JSON.stringify(updated));
    showToast('Profil umum berhasil diperbarui!');
  };

  const handleChangePassword = (e) => {
    e.preventDefault();
    if (passwords.newPass !== passwords.confirm) {
      alert('Konfirmasi password baru tidak cocok.');
      return;
    }
    setPasswords({ current: '', newPass: '', confirm: '' });
    showToast('Password berhasil diubah!');
  };

  return (
    <div className={!isAdmin ? 'min-h-screen bg-cream py-10 px-4 sm:px-8' : ''}>
      <div className="max-w-5xl mx-auto space-y-6">
        {!isAdmin && (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mauve hover:text-espresso transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        )}

        {/* Breadcrumb & Header */}
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-2">
          <div className="space-y-1.5">
            <div className="flex items-center gap-1.5 text-[11px] text-espresso/60">
              <Home className="w-3.5 h-3.5" />
              <ChevronRight className="w-3 h-3" />
              <span>User</span>
              <ChevronRight className="w-3 h-3" />
              <span className="font-semibold text-espresso">Settings</span>
            </div>
            <h1 className="font-serif text-3xl font-bold text-espresso">
              User Settings
            </h1>
            <p className="text-xs text-espresso/65">
              Kelola pengaturan akun dan preferensi keamanan Anda.
            </p>
          </div>

          {toastMsg && (
            <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-sage/20 text-sage text-xs font-semibold">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {toastMsg}
            </span>
          )}
        </div>

        {/* Kartu 1: General */}
        <form
          onSubmit={handleUpdateGeneral}
          className="bg-alabaster rounded-3xl p-6 sm:p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs"
        >
          <h2 className="font-serif text-base font-bold text-espresso">
            General
          </h2>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              Display Name
            </label>
            <input
              type="text"
              required
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            />
          </div>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              Email
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            />
          </div>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              Language
            </label>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            >
              <option value="Bahasa Indonesia">Bahasa Indonesia</option>
              <option value="English">English</option>
            </select>
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer"
            >
              Update Profile
            </button>
          </div>
        </form>

        {/* Kartu 2: Notifications */}
        <div className="bg-alabaster rounded-3xl p-6 sm:p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs">
          <h2 className="font-serif text-base font-bold text-espresso">
            Notifications
          </h2>

          <div className="divide-y divide-espresso/10">
            <div className="py-2.5 flex items-center justify-between">
              <span className="text-espresso font-medium">
                Email notifications
              </span>
              <button
                type="button"
                onClick={() =>
                  setNotifications({
                    ...notifications,
                    email: !notifications.email,
                  })
                }
                className={`font-semibold cursor-pointer ${
                  notifications.email ? 'text-sage' : 'text-espresso/45'
                }`}
              >
                {notifications.email ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-espresso font-medium">
                Push notifications
              </span>
              <button
                type="button"
                onClick={() =>
                  setNotifications({
                    ...notifications,
                    push: !notifications.push,
                  })
                }
                className={`font-semibold cursor-pointer ${
                  notifications.push ? 'text-sage' : 'text-espresso/45'
                }`}
              >
                {notifications.push ? 'Enabled' : 'Disabled'}
              </button>
            </div>

            <div className="py-2.5 flex items-center justify-between">
              <span className="text-espresso font-medium">Weekly digest</span>
              <button
                type="button"
                onClick={() =>
                  setNotifications({
                    ...notifications,
                    weekly: !notifications.weekly,
                  })
                }
                className={`font-semibold cursor-pointer ${
                  notifications.weekly ? 'text-sage' : 'text-espresso/45'
                }`}
              >
                {notifications.weekly ? 'Enabled' : 'Disabled'}
              </button>
            </div>
          </div>
        </div>

        {/* Kartu 3: Security */}
        <form
          onSubmit={handleChangePassword}
          className="bg-alabaster rounded-3xl p-6 sm:p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs"
        >
          <h2 className="font-serif text-base font-bold text-espresso">
            Security
          </h2>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              Current Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={passwords.current}
              onChange={(e) =>
                setPasswords({ ...passwords, current: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            />
          </div>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              New Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={passwords.newPass}
              onChange={(e) =>
                setPasswords({ ...passwords, newPass: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            />
          </div>

          <div>
            <label className="block font-semibold text-espresso mb-1.5">
              Confirm Password
            </label>
            <input
              type="password"
              required
              placeholder="••••••••"
              value={passwords.confirm}
              onChange={(e) =>
                setPasswords({ ...passwords, confirm: e.target.value })
              }
              className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
            />
          </div>

          <div className="pt-1">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer"
            >
              Change Password
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}