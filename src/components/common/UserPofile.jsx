import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Home, ChevronRight, CheckCircle2, ArrowLeft } from 'lucide-react';

export default function UserProfilePage({ isAdmin = false }) {
  const storedUser = JSON.parse(localStorage.getItem('user') || 'null') || {
    name: isAdmin ? 'Admin Toko' : 'Pelanggan',
    email: isAdmin ? 'admin@liendskitchen.com' : 'pelanggan@gmail.com',
    role: isAdmin ? 'admin' : 'customer',
  };

  const nameParts = (storedUser.name || '').trim().split(' ');
  const initialFirst = nameParts[0] || '';
  const initialLast = nameParts.slice(1).join(' ') || '';

  const [firstName, setFirstName] = useState(storedUser.first_name || initialFirst);
  const [lastName, setLastName] = useState(storedUser.last_name || initialLast);
  const [email, setEmail] = useState(storedUser.email || '');
  const [bio, setBio] = useState(
    storedUser.bio ||
      (isAdmin
        ? 'Pengelola utama dapur & pesanan Liend’s Kitchen.'
        : 'Pecinta kue tradisional dan sajian rumahan segar.')
  );
  const [location, setLocation] = useState(
    storedUser.location || 'Genteng, Banyuwangi'
  );
  const [avatar, setAvatar] = useState(storedUser.avatar || '');
  const [savedNotice, setSavedNotice] = useState(false);

  const initials = `${firstName?.[0] || 'L'}${lastName?.[0] || 'K'}`.toUpperCase();

  const handleAvatarUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleSaveChanges = (e) => {
    e.preventDefault();
    const fullName = `${firstName} ${lastName}`.trim();
    const updatedUser = {
      ...storedUser,
      name: fullName,
      first_name: firstName,
      last_name: lastName,
      email,
      bio,
      location,
      avatar,
    };
    localStorage.setItem('user', JSON.stringify(updatedUser));
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 3000);
  };

  return (
    <div className={!isAdmin ? 'min-h-screen bg-cream py-10 px-4 sm:px-8' : ''}>
      <div className="max-w-5xl mx-auto space-y-6">
        {/* Tombol Kembali untuk Pelanggan */}
        {!isAdmin && (
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-mauve hover:text-espresso transition"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Kembali ke Beranda</span>
          </Link>
        )}

        {/* Breadcrumb & Judul Halaman */}
        <div className="space-y-1.5">
          <div className="flex items-center gap-1.5 text-[11px] text-espresso/60">
            <Home className="w-3.5 h-3.5" />
            <ChevronRight className="w-3 h-3" />
            <span>User</span>
            <ChevronRight className="w-3 h-3" />
            <span className="font-semibold text-espresso">Profile</span>
          </div>
          <h1 className="font-serif text-3xl font-bold text-espresso">
            User Profile
          </h1>
          <p className="text-xs text-espresso/65">
            Kelola informasi profil pribadi akun Anda.
          </p>
        </div>

        {/* Grid 2 Kolom (Sesuai Referensi Gambar 3) */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          {/* Kolom Kiri: Kartu Avatar */}
          <div className="lg:col-span-4 bg-alabaster rounded-3xl p-7 border border-espresso/15 flex flex-col items-center text-center space-y-4 shadow-2xs">
            {avatar ? (
              <img
                src={avatar}
                alt="Avatar"
                className="w-24 h-24 rounded-full object-cover border-2 border-mauve/30"
              />
            ) : (
              <div className="w-24 h-24 rounded-full bg-mauve/15 text-mauve font-serif text-2xl font-bold flex items-center justify-center">
                {initials}
              </div>
            )}

            <div>
              <h2 className="font-serif text-lg font-bold text-espresso">
                {`${firstName} ${lastName}`.trim() || storedUser.name}
              </h2>
              <p className="text-xs text-espresso/60 mt-0.5">{email}</p>
              <p className="text-[11px] font-medium text-mauve mt-1">
                {isAdmin ? 'Admin Pengelola Toko' : 'Pelanggan Setia'}
              </p>
            </div>

            <label className="w-full py-2.5 px-4 rounded-xl border border-espresso/20 bg-white text-xs font-semibold text-espresso hover:bg-cream transition cursor-pointer">
              Change Avatar
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Kolom Kanan: Form Bio & Info */}
          <form
            onSubmit={handleSaveChanges}
            className="lg:col-span-8 bg-alabaster rounded-3xl p-7 border border-espresso/15 space-y-4 text-xs shadow-2xs"
          >
            <div className="flex items-center justify-between">
              <h2 className="font-serif text-lg font-bold text-espresso">
                Bio &amp; Info
              </h2>
              {savedNotice && (
                <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-sage">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  Perubahan disimpan!
                </span>
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block font-semibold text-espresso mb-1.5">
                  First Name
                </label>
                <input
                  type="text"
                  required
                  value={firstName}
                  onChange={(e) => setFirstName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>

              <div>
                <label className="block font-semibold text-espresso mb-1.5">
                  Last Name
                </label>
                <input
                  type="text"
                  value={lastName}
                  onChange={(e) => setLastName(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
                />
              </div>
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
                Bio
              </label>
              <input
                type="text"
                value={bio}
                onChange={(e) => setBio(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div>
              <label className="block font-semibold text-espresso mb-1.5">
                Location
              </label>
              <input
                type="text"
                value={location}
                onChange={(e) => setLocation(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-espresso/20 bg-white text-espresso focus:outline-none focus:border-mauve"
              />
            </div>

            <div className="pt-2">
              <button
                type="submit"
                className="px-6 py-2.5 rounded-xl bg-mauve text-cream font-semibold hover:bg-espresso transition cursor-pointer"
              >
                Save Changes
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}