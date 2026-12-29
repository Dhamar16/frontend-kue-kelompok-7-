import { useState, useEffect, useMemo } from 'react';
import { useOutletContext } from 'react-router-dom';
import {
  Search,
  ShieldBan,
  ShieldCheck,
  CheckCircle2,
  Clock,
  RefreshCw,
  Users,
  Mail,
  Phone,
} from 'lucide-react';
import api from '../../api/axios';

const INACTIVE_DAYS_THRESHOLD = 3;

const getAccountStatus = (customer) => {
  if (customer.is_blocked) {
    return {
      label: 'Diblokir',
      className: 'bg-rose-100 text-rose-800',
    };
  }

  if (!customer.last_seen_at) {
    return {
      label: 'Tidak Aktif',
      className: 'bg-stone-200 text-stone-700',
    };
  }

  const lastSeen = new Date(customer.last_seen_at);
  const diffDays = (Date.now() - lastSeen.getTime()) / (1000 * 60 * 60 * 24);

  if (diffDays >= INACTIVE_DAYS_THRESHOLD) {
    return {
      label: 'Tidak Aktif',
      className: 'bg-stone-200 text-stone-700',
    };
  }

  return {
    label: 'Aktif',
    className: 'bg-emerald-100 text-emerald-800',
  };
};

export default function CustomersPage() {
  const outletContext = useOutletContext() || {};
  const globalSearch = outletContext.searchQuery || '';

  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [localSearch, setLocalSearch] = useState('');
  const [processingId, setProcessingId] = useState(null);
  const [feedback, setFeedback] = useState(null);

  const fetchCustomers = async () => {
    setLoading(true);
    setError('');
    try {
      const res = await api.get('/users');
      const data = Array.isArray(res.data) ? res.data : res.data?.data || [];
      setCustomers(data);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Gagal memuat daftar pelanggan.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCustomers();
  }, []);

  const handleToggleBlock = async (customer) => {
    const actionText = customer.is_blocked ? 'membuka blokir' : 'memblokir';
    const confirmed = window.confirm(
      `Yakin ingin ${actionText} akun "${customer.name}" (${customer.email})?`
    );
    if (!confirmed) return;

    setProcessingId(customer.id);
    setFeedback(null);
    try {
      const res = await api.patch(`/users/${customer.id}/block`);
      const updatedUser = res.data?.user;

      setCustomers((prev) =>
        prev.map((item) =>
          item.id === customer.id
            ? { ...item, is_blocked: updatedUser?.is_blocked ?? !item.is_blocked }
            : item
        )
      );

      setFeedback({
        type: 'success',
        message:
          res.data?.message ||
          `Berhasil ${actionText} akun ${customer.name}.`,
      });
    } catch (err) {
      setFeedback({
        type: 'error',
        message:
          err.response?.data?.message || `Gagal ${actionText} akun pelanggan.`,
      });
    } finally {
      setProcessingId(null);
    }
  };

  const keyword = (localSearch || globalSearch).trim().toLowerCase();

  const filteredCustomers = useMemo(() => {
    if (!keyword) return customers;
    return customers.filter((c) => {
      const name = (c.name || '').toLowerCase();
      const email = (c.email || '').toLowerCase();
      const phone = (c.phone || '').toLowerCase();
      return (
        name.includes(keyword) ||
        email.includes(keyword) ||
        phone.includes(keyword)
      );
    });
  }, [customers, keyword]);

  const blockedCount = customers.filter((c) => c.is_blocked).length;

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4">
        <div>
          <h1 className="text-2xl font-bold text-espresso flex items-center gap-2.5">
            <Users className="w-6 h-6 text-mauve shrink-0" />
            <span>Kelola Pelanggan</span>
          </h1>
          <p className="text-xs sm:text-sm text-espresso/65 mt-1">
            Total {customers.length} pelanggan terdaftar
            {blockedCount > 0 ? ` (${blockedCount} diblokir)` : ''}.
          </p>
        </div>

        <button
          type="button"
          onClick={fetchCustomers}
          disabled={loading}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-4 py-2 rounded-full border border-mauve/30 bg-white text-xs sm:text-sm font-medium text-espresso hover:bg-mauve/10 transition disabled:opacity-50 cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span>Muat Ulang</span>
        </button>
      </div>

      {/* Pencarian */}
      <div className="relative w-full sm:max-w-md">
        <Search className="w-4 h-4 text-espresso/45 absolute left-3.5 top-1/2 -translate-y-1/2" />
        <input
          type="text"
          value={localSearch}
          onChange={(e) => setLocalSearch(e.target.value)}
          placeholder="Cari nama, email, atau nomor WhatsApp..."
          className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-mauve/25 bg-white text-xs sm:text-sm text-espresso focus:outline-none focus:ring-2 focus:ring-mauve/40"
        />
      </div>

      {/* Feedback */}
      {feedback && (
        <div
          className={`px-4 py-3 rounded-xl text-xs sm:text-sm border ${
            feedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
              : 'bg-rose-50 border-rose-200 text-rose-800'
          }`}
        >
          {feedback.message}
        </div>
      )}

      {error && (
        <div className="px-4 py-3 rounded-xl text-xs sm:text-sm border bg-rose-50 border-rose-200 text-rose-800">
          {error}
        </div>
      )}

      {/* Tampilan Kartu Khusus HP */}
      <div className="md:hidden space-y-3">
        {loading ? (
          <div className="bg-white rounded-2xl border border-mauve/20 py-10 text-center text-xs text-espresso/55">
            Memuat data pelanggan...
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="bg-white rounded-2xl border border-mauve/20 py-10 px-4 text-center text-xs text-espresso/55">
            {keyword
              ? 'Tidak ada pelanggan yang cocok dengan pencarian.'
              : 'Belum ada pelanggan terdaftar.'}
          </div>
        ) : (
          filteredCustomers.map((customer) => {
            const status = getAccountStatus(customer);

            return (
              <div
                key={customer.id}
                className={`rounded-2xl p-4 border shadow-xs space-y-3 text-xs ${
                  customer.is_blocked
                    ? 'bg-rose-50/50 border-rose-200'
                    : 'bg-white border-mauve/20'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <p className="font-bold text-sm text-espresso truncate min-w-0">
                    {customer.name}
                  </p>
                  <span
                    className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-semibold shrink-0 ${status.className}`}
                    title={
                      customer.last_seen_at
                        ? `Terakhir aktif: ${new Date(customer.last_seen_at).toLocaleString('id-ID')}`
                        : 'Belum ada riwayat aktivitas'
                    }
                  >
                    {status.label}
                  </span>
                </div>

                <div className="space-y-1.5 text-espresso/80">
                  <p className="flex items-center gap-2 min-w-0">
                    <Mail className="w-3.5 h-3.5 text-mauve shrink-0" />
                    <span className="truncate">{customer.email}</span>
                  </p>
                  <p className="flex items-center gap-2">
                    <Phone className="w-3.5 h-3.5 text-mauve shrink-0" />
                    <span>{customer.phone || '-'}</span>
                  </p>
                </div>

                <div className="pt-2.5 border-t border-mauve/15 flex items-center justify-between gap-2">
                  {customer.phone_verified_at ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-emerald-100 text-emerald-800">
                      <CheckCircle2 className="w-3.5 h-3.5" />
                      WA Terverifikasi
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-medium bg-amber-100 text-amber-800">
                      <Clock className="w-3.5 h-3.5" />
                      Belum Verifikasi
                    </span>
                  )}

                  <button
                    type="button"
                    disabled={processingId === customer.id}
                    onClick={() => handleToggleBlock(customer)}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50 cursor-pointer shrink-0 ${
                      customer.is_blocked
                        ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                        : 'bg-rose-600 text-white hover:bg-rose-700'
                    }`}
                  >
                    {customer.is_blocked ? (
                      <>
                        <ShieldCheck className="w-3.5 h-3.5" />
                        <span>Buka Blokir</span>
                      </>
                    ) : (
                      <>
                        <ShieldBan className="w-3.5 h-3.5" />
                        <span>Blokir</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Tabel Khusus Tablet & Desktop */}
      <div className="hidden md:block bg-white rounded-2xl border border-mauve/20 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="bg-alabaster/80 text-espresso/70 uppercase text-xs tracking-wide border-b border-mauve/15">
              <tr>
                <th className="px-5 py-3.5 font-semibold">Nama</th>
                <th className="px-5 py-3.5 font-semibold">Email</th>
                <th className="px-5 py-3.5 font-semibold">No. WhatsApp</th>
                <th className="px-5 py-3.5 font-semibold">Verifikasi WA</th>
                <th className="px-5 py-3.5 font-semibold">Status Akun</th>
                <th className="px-5 py-3.5 font-semibold text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-mauve/10">
              {loading ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-espresso/55"
                  >
                    Memuat data pelanggan...
                  </td>
                </tr>
              ) : filteredCustomers.length === 0 ? (
                <tr>
                  <td
                    colSpan="6"
                    className="px-5 py-10 text-center text-espresso/55"
                  >
                    {keyword
                      ? 'Tidak ada pelanggan yang cocok dengan pencarian.'
                      : 'Belum ada pelanggan terdaftar.'}
                  </td>
                </tr>
              ) : (
                filteredCustomers.map((customer) => {
                  const status = getAccountStatus(customer);

                  return (
                    <tr
                      key={customer.id}
                      className={`hover:bg-alabaster/50 transition ${
                        customer.is_blocked ? 'bg-rose-50/40' : ''
                      }`}
                    >
                      <td className="px-5 py-4 font-semibold text-espresso whitespace-nowrap">
                        {customer.name}
                      </td>
                      <td className="px-5 py-4 text-espresso/80 whitespace-nowrap">
                        {customer.email}
                      </td>
                      <td className="px-5 py-4 text-espresso/80 whitespace-nowrap">
                        {customer.phone || '-'}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        {customer.phone_verified_at ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-100 text-emerald-800">
                            <CheckCircle2 className="w-3.5 h-3.5" />
                            Terverifikasi
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-100 text-amber-800">
                            <Clock className="w-3.5 h-3.5" />
                            Belum
                          </span>
                        )}
                      </td>
                      <td className="px-5 py-4 whitespace-nowrap">
                        <span
                          className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold ${status.className}`}
                          title={
                            customer.last_seen_at
                              ? `Terakhir aktif: ${new Date(customer.last_seen_at).toLocaleString('id-ID')}`
                              : 'Belum ada riwayat aktivitas'
                          }
                        >
                          {status.label}
                        </span>
                      </td>
                      <td className="px-5 py-4 text-right whitespace-nowrap">
                        <button
                          type="button"
                          disabled={processingId === customer.id}
                          onClick={() => handleToggleBlock(customer)}
                          className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-semibold transition disabled:opacity-50 cursor-pointer ${
                            customer.is_blocked
                              ? 'bg-emerald-600 text-white hover:bg-emerald-700'
                              : 'bg-rose-600 text-white hover:bg-rose-700'
                          }`}
                        >
                          {customer.is_blocked ? (
                            <>
                              <ShieldCheck className="w-3.5 h-3.5" />
                              <span>Buka Blokir</span>
                            </>
                          ) : (
                            <>
                              <ShieldBan className="w-3.5 h-3.5" />
                              <span>Blokir</span>
                            </>
                          )}
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}