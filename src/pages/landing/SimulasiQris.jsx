import { useState, useEffect } from 'react';
import { useParams, useNavigate, useSearchParams } from 'react-router-dom';
import { CheckCircle2, QrCode, ArrowLeft, ShieldCheck } from 'lucide-react';
import logo from '../../assets/logo.png';
import api from '../../api/axios';

export default function SimulasiQris() {
  const { invoice } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const [orderData, setOrderData] = useState(null);
  const [isPaid, setIsPaid] = useState(false);
  const [isPaying, setIsPaying] = useState(false);

  // Ambil detail tagihan asli dari Laravel berdasarkan invoice_code
  useEffect(() => {
    const fetchInvoice = async () => {
      try {
        const res = await api.get(`/orders/invoice/${invoice}`);
        const data = res.data;
        setOrderData(data);
        if (data?.status === 'diproses' || data?.status === 'selesai') {
          setIsPaid(true);
        }
      } catch (error) {
        console.error('Gagal memuat detail invoice:', error);
      }
    };

    if (invoice) fetchInvoice();
  }, [invoice]);

  const displayTotal =
    orderData?.total_price ?? Number(searchParams.get('total') || 0);
  const displayName =
    orderData?.user?.name || searchParams.get('nama') || 'Pelanggan';

  const handleSimulatePay = async () => {
    setIsPaying(true);
    try {
      await api.post(`/orders/invoice/${invoice}/simulate-pay`);
      setIsPaid(true);
    } catch (error) {
      alert(
        error.response?.data?.message ||
          'Gagal memproses simulasi pembayaran QRIS.'
      );
    } finally {
      setIsPaying(false);
    }
  };

  return (
    <div className="min-h-screen bg-cream flex items-center justify-center p-4">
      <div className="w-full max-w-sm bg-alabaster rounded-3xl p-6 sm:p-8 shadow-lg border border-espresso/15 flex flex-col items-center text-center space-y-5">
        {/* Logo & Badge */}
        <div className="flex flex-col items-center space-y-2.5">
          <div className="w-16 h-16 rounded-full bg-cream border border-espresso/15 flex items-center justify-center overflow-hidden shadow-xs">
            <img
              src={logo}
              alt="Liend's Kitchen"
              className="w-full h-full object-cover"
            />
          </div>
          <span className="inline-flex items-center gap-1.5 text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full bg-amber-100 text-amber-800">
            <QrCode className="w-3 h-3" />
            Mode Simulasi Pembayaran
          </span>
        </div>

        {/* Judul & Nomor Invoice */}
        <div className="space-y-1">
          <h1 className="font-serif text-2xl font-bold text-espresso">
            QRIS Liend's Kitchen
          </h1>
          <p className="text-xs text-espresso/65">
            No. Invoice:{' '}
            <span className="font-bold text-mauve">{invoice}</span>
          </p>
        </div>

        {/* Kotak Ringkasan Tagihan */}
        <div className="w-full p-4 rounded-2xl bg-cream border border-espresso/10 space-y-2">
          <p className="text-[11px] text-espresso/60">Total Tagihan</p>
          <p className="text-2xl font-bold text-espresso">
            IDR {Number(displayTotal).toLocaleString('id-ID')}
          </p>
          <div className="pt-2 border-t border-espresso/10 flex items-center justify-between text-xs">
            <span className="text-espresso/60">Pemesan</span>
            <span className="font-semibold text-espresso truncate max-w-[180px]">
              {displayName}
            </span>
          </div>
        </div>

        {/* Tombol Bayar / Notifikasi Sukses */}
        {!isPaid ? (
          <div className="w-full space-y-2.5">
            <button
              type="button"
              disabled={isPaying}
              onClick={handleSimulatePay}
              className="w-full py-3.5 rounded-full bg-espresso text-cream font-semibold text-xs hover:bg-mauve transition cursor-pointer shadow-xs disabled:opacity-60"
            >
              {isPaying ? 'Memverifikasi Pembayaran...' : 'Bayar Sekarang'}
            </button>
            <p className="text-[10px] text-espresso/55 flex items-center justify-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-sage shrink-0" />
              <span>Simulasi pembayaran otomatis tanpa saldo asli</span>
            </p>
          </div>
        ) : (
          <div className="w-full p-4 rounded-2xl bg-sage/15 border border-sage/30 flex flex-col items-center space-y-1.5">
            <CheckCircle2 className="w-8 h-8 text-sage" />
            <p className="text-sm font-bold text-espresso">
              Pembayaran Berhasil!
            </p>
            <p className="text-[11px] text-espresso/70 leading-relaxed">
              Status pesanan otomatis terverifikasi Lunas dan masuk antrean dapur.
            </p>
          </div>
        )}

        {/* Link Kembali */}
        <button
          type="button"
          onClick={() => navigate('/')}
          className="inline-flex items-center gap-1.5 text-xs font-medium text-mauve hover:text-espresso transition cursor-pointer pt-1"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          <span>Kembali ke Beranda</span>
        </button>
      </div>
    </div>
  );
}