import { MapPin, Phone, Clock, ArrowUp } from 'lucide-react';
import { FaWhatsapp, FaInstagram } from 'react-icons/fa';
import logo from '../../assets/logo.png';

export default function Footer() {
  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Ganti nomor & username sesuai akun asli Linds Kit'chen
  const whatsappNumber = '6281249298700';
  const whatsappMessage = encodeURIComponent(
    "Halo Linds Kit'chen, saya ingin bertanya mengenai menu dan pemesanan kue."
  );

  return (
    <footer className="bg-espresso text-cream border-t border-cream/10">
      <div className="max-w-6xl mx-auto px-6 pt-16 pb-10">
        {/* Grid Utama 4 Kolom */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-cream/15">
          {/* Kolom 1: Brand & Deskripsi Singkat */}
          <div className="md:col-span-5 space-y-4">
            <a href="#beranda" className="inline-flex items-center gap-3 group">
              <img
                src={logo}
                alt="Linds Kit'chen"
                className="w-11 h-11 rounded-full object-cover border border-cream/25"
              />
              <span className="font-serif text-2xl font-bold tracking-tight text-cream">
                Linds Kit'chen
              </span>
            </a>

            <p className="text-xs text-cream/75 leading-relaxed max-w-sm">
              Menghadirkan kue basah, kue kering, dan jajanan pasar buatan
              rumahan yang dipanggang segar setiap pagi dengan bahan-bahan
              pilihan terbaik untuk menemani momen hangat Anda.
            </p>

            {/* Tombol Sosial Media Minimalis */}
            <div className="flex flex-wrap items-center gap-2.5 pt-2">
              <a
                href={`https://wa.me/${whatsappNumber}?text=${whatsappMessage}`}
                target="_blank"
                rel="noreferrer"
                title="Hubungi via WhatsApp"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream/10 hover:bg-emerald-600 text-cream text-xs font-medium border border-cream/15 hover:border-emerald-500 transition"
              >
                <FaWhatsapp className="w-3.5 h-3.5" />
                <span>WhatsApp</span>
              </a>

              <a
                href="https://instagram.com/m3llyn"
                target="_blank"
                rel="noreferrer"
                title="Instagram Linds Kit'chen"
                className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-cream/10 hover:bg-mauve text-cream text-xs font-medium border border-cream/15 hover:border-mauve transition"
              >
                <FaInstagram className="w-3.5 h-3.5" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          {/* Kolom 2: Navigasi Cepat */}
          <div className="md:col-span-2 space-y-4">
            <h3 className="font-serif text-sm font-bold text-cream tracking-wide">
              Navigasi
            </h3>
            <ul className="space-y-2.5 text-xs text-cream/75">
              <li>
                <a href="#beranda" className="hover:text-white transition">
                  Beranda
                </a>
              </li>
              <li>
                <a href="#tentang" className="hover:text-white transition">
                  Tentang Kami
                </a>
              </li>
              <li>
                <a href="#fitur" className="hover:text-white transition">
                  Keunggulan
                </a>
              </li>
              <li>
                <a href="#menu" className="hover:text-white transition">
                  Katalog Kue
                </a>
              </li>
              <li>
                <a href="#testimoni" className="hover:text-white transition">
                  Ulasan Pelanggan
                </a>
              </li>
            </ul>
          </div>

          {/* Kolom 4: Kontak & Lokasi */}
          <div className="md:col-span-3 space-y-4">
            <h3 className="font-serif text-sm font-bold text-cream tracking-wide">
              Hubungi Kami
            </h3>
            <ul className="space-y-3 text-xs text-cream/75">
              <li className="flex items-start gap-2.5">
                <MapPin className="w-4 h-4 text-mauve shrink-0 mt-0.5" />
                <span className="leading-relaxed">
                  Jl. Meliwis. Genteng Sawahan, Banyuwangi, Jawa Timur
                </span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="w-4 h-4 text-mauve shrink-0" />
                <a
                  href={`https://wa.me/${whatsappNumber}`}
                  target="_blank"
                  rel="noreferrer"
                  className="hover:text-white transition"
                >
                  +62-812-4929-8700
                </a>
              </li>
            </ul>
          </div>
        </div>

        {/* Baris Bawah: Copyright & Tombol Kembali ke Atas */}
        <div className="pt-6 flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] text-cream/60">
          <p>&copy; 2026 Linds Kitchen. Hak Cipta Dilindungi.</p>

          <button
            type="button"
            onClick={scrollToTop}
            className="inline-flex items-center gap-1.5 text-cream/75 hover:text-white transition cursor-pointer"
          >
            <span>Kembali ke atas</span>
            <span className="w-6 h-6 rounded-full bg-cream/10 flex items-center justify-center">
              <ArrowUp className="w-3.5 h-3.5" />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}