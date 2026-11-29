import { Link, useLocation } from 'react-router-dom';
import { LayoutDashboard, ShoppingBag, Cake, Tags, LogOut, X } from 'lucide-react';

export default function Sidebar({ isOpen, onClose, onLogOut }) {
    const location = useLocation();

    const menus = [
        { name: 'Ringkasan', path: '/admin/dashboard', icon: LayoutDashboard },
        { name: 'Pesanan Masuk', path: '/admin/orders', icon: ShoppingBag },
        { name: 'Daftar Kue', path: '/admin/products', icon: Cake },
        { name: 'Kategori Kue', path: '/admin/categories', icon: Tags },
  ];

  return (
    <>
        {isOpen && (
            <div 
            onClick={onClose}
            className='fixed inset-0 z-30 bg-black-40 lg:hidden'
            />
        )}

        <aside
        className={`fixed lg:static inset-y-0 left-0 z-40 w-64 bg-espresso text-alabaster flex flex-col justify-between p-6 transition-transform duration-200 ${
            isOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
        >
            <div>
                <div className='flex items-center justify-between mb-10'>
                    <div>
                        <h1 className='text-2xl font-serif sont-bold tracking-wide'>Dapur Kue</h1>
                        <p className='text-xs text-sand-70 mt-1'>Panel Kelola Usaha</p>
                    </div>
                    <button
                    onClick={onClose}
                    className='lg:hidden p-1.5 rounded-lg text-sand-80 hover:bg-white-10'
                    >
                        <X size={20} />
                    </button>
                </div>

                <nav className='space-y-2'>
                    {menus.map((menu) => {
                        const Icon = menu.icon;
                        const isActive = location.pathname === menu.path;
                        return (
                            <Link
                            key={menu.path}
                            to={menu.path}
                            onClick={onClose}
                            className={`flex items-center gap-3 px-4 py-3 rounded-xl text-base font-medium transition ${
                                isActive
                                ? 'bg-alabaster text-espresso shadow-sm'
                                : 'text-sand-80 hocer:bg-white-10 hover:text-white'
                            }`}
                            >
                                <Icon size={20} />
                                <span>{menu.name}</span>
                            </Link>
                        )
                    })}
                </nav>
            </div>

            <button
            onClick={onLogOut}
            className='flex items-center gap-3 px-4 py-3 rounded-xl text-sand-80 hover:bg-red-500/20 hover:text-red-200 transition cursor-pointer'
            >
                <LogOut size={20} />
                <span>Keluar</span>
            </button>
        </aside>
    </>
  )
}