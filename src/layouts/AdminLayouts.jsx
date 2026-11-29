import { useState } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Sidebar from "../components/admin/Sidebar";
import Topbar from "../components/admin/Topbar";

export default function AdminLayout() {
    const [sidebarOpen, setSidebarOpen] = useState(false);
    const navigate = useNavigate();

    const handleLogout = () => {
        locaclStorage.removeItem('token');
        navigate('/admin/login');
    };

    return (
        <div className="min-h-screen flex bg-alabaster text-espresso">
            <Sidebar
            isOpen={sidebarOpen}
            onClose={() => setSidebarOpen(false)}
            onLogout={handleLogout}
            />

            <div className="flex-1 flex flex-col min-w-0">
                <Topbar onOpenSidebar={() => setSidebarOpen(true)} />
                    <main className="flex-1 p-6 lg:p-8 overflow-y-auto">
                        <Outlet />
                    </main>
            </div>
        </div>
    )
}