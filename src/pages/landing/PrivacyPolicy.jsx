import { Link } from 'react-router-dom';
import { ArrowLeft, ShieldCheck } from 'lucide-react';

export default function PrivacyPolicy() {
  return (
    <div className="min-h-screen bg-cream text-espresso py-12 px-5 sm:px-8">
      <div className="max-w-3xl mx-auto">
        <Link
          to="/"
          className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-mauve hover:text-espresso transition mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Kembali ke Beranda
        </Link>

        <div className="bg-white/85 border border-espresso/10 rounded-3xl p-6 sm:p-10 shadow-sm space-y-8">
          {/* Header */}
          <div className="space-y-3 border-b border-espresso/10 pb-6">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mauve/10 text-mauve text-xs font-semibold">
              <ShieldCheck className="w-3.5 h-3.5" />
              Kebijakan Privasi
            </div>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold text-espresso">
              Privacy Policy — Linds Kit&apos;chen
            </h1>
            <p className="text-xs text-espresso/60">
              Terakhir diperbarui: 29 Desember 2026
            </p>
          </div>

          {/* Konten */}
          <div className="space-y-6 text-sm sm:text-base text-espresso/85 leading-relaxed">
            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                1. Informasi yang Kami Kumpulkan
              </h2>
              <p>
                Saat Anda mendaftar, masuk (termasuk melalui akun Google), atau melakukan
                pemesanan di <strong>Linds Kit&apos;chen</strong>, kami dapat mengumpulkan
                informasi dasar seperti:
              </p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-espresso/80">
                <li>Nama lengkap dan alamat email dari akun yang Anda gunakan.</li>
                <li>Nomor telepon atau alamat pengiriman yang Anda berikan saat memesan.</li>
                <li>Riwayat pesanan dan status transaksi Anda di toko kami.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                2. Penggunaan Informasi
              </h2>
              <p>Data yang dikumpulkan digunakan semata-mata untuk:</p>
              <ul className="list-disc pl-5 space-y-1 text-sm text-espresso/80">
                <li>Memproses autentikasi dan menjaga keamanan akun Anda.</li>
                <li>Memproses, mengonfirmasi, dan mengirimkan pesanan Anda.</li>
                <li>Memberikan pembaruan status pesanan serta layanan pelanggan.</li>
              </ul>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                3. Perlindungan Data &amp; Pihak Ketiga
              </h2>
              <p>
                Kami tidak menjual, menyewakan, atau membagikan data pribadi Anda kepada
                pihak ketiga untuk keperluan pemasaran. Informasi login Google Anda hanya
                digunakan untuk memverifikasi identitas akun Anda di Linds Kit&apos;chen.
              </p>
            </section>

            <section className="space-y-2">
              <h2 className="font-serif text-xl font-semibold text-espresso">
                4. Hak Pengguna &amp; Kontak
              </h2>
              <p>
                Anda berhak meminta pembaruan atau penghapusan data akun Anda kapan saja
                dengan menghubungi kami melalui informasi kontak resmi yang tersedia di
                halaman utama website <strong>Linds Kit&apos;chen</strong>.
              </p>
            </section>
          </div>
        </div>
      </div>
    </div>
  );
}