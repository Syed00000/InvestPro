import { Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useContext, useEffect, useState } from 'react';
import AuthContext from '../context/AuthContext';
import { LogOut, LayoutDashboard, Menu, X, ArrowUpRight } from 'lucide-react';
import { Button } from './ui/button';
import { cn } from '@/lib/utils';

const Layout = () => {
    const { user, logout, loading } = useContext(AuthContext);
    const navigate = useNavigate();
    const location = useLocation();
    const [isSidebarOpen, setIsSidebarOpen] = useState(false);

    useEffect(() => {
        if (!loading && !user) {
            navigate('/login');
        }
    }, [user, loading, navigate]);

    if (loading) return <div className="flex items-center justify-center h-screen bg-slate-950 text-white">Loading...</div>;
    if (!user) return null;

    return (
        <div className="flex h-screen overflow-hidden bg-transparent">
            {/* Mobile Sidebar Overlay */}
            {isSidebarOpen && (
                <div
                    className="fixed inset-0 z-40 bg-black/50 md:hidden backdrop-blur-sm"
                    onClick={() => setIsSidebarOpen(false)}
                />
            )}

            {/* Sidebar */}
            <aside className={cn(
                "fixed inset-y-0 left-0 z-50 w-64 transform bg-slate-900/90 backdrop-blur-xl border-r border-slate-800 transition-transform duration-300 ease-in-out md:static md:translate-x-0",
                isSidebarOpen ? "translate-x-0" : "-translate-x-full"
            )}>
                <div className="flex h-16 items-center px-6 border-b border-slate-800">
                    <div className="h-8 w-8 bg-gradient-to-tr from-blue-600 to-indigo-500 rounded-lg flex items-center justify-center text-white font-bold shadow-lg shadow-blue-500/30 mr-3">
                        <ArrowUpRight className="h-5 w-5" />
                    </div>
                    <span className="font-bold text-xl tracking-tight text-white">InvestPro</span>
                    <button className="ml-auto md:hidden" onClick={() => setIsSidebarOpen(false)}>
                        <X className="h-6 w-6 text-slate-400" />
                    </button>
                </div>

                <div className="p-4 space-y-2 mt-4">
                    <div
                        className="flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium bg-blue-600 text-white shadow-md shadow-blue-500/20"
                    >
                        <LayoutDashboard className="h-5 w-5" />
                        Dashboard
                    </div>
                </div>

                <div className="absolute bottom-0 left-0 right-0 p-4 border-t border-slate-800 bg-slate-900/50">
                    <div className="flex items-center gap-3 mb-4 px-2">
                        <div className="h-10 w-10 rounded-full bg-gradient-to-br from-emerald-400 to-cyan-500 flex items-center justify-center text-slate-900 font-bold text-lg">
                            {user.name.charAt(0).toUpperCase()}
                        </div>
                        <div className="overflow-hidden">
                            <p className="text-sm font-medium text-white truncate">{user.name}</p>
                            <p className="text-xs text-slate-400 truncate">{user.email}</p>
                        </div>
                    </div>
                    <Button
                        variant="destructive"
                        className="w-full justify-start gap-2 bg-red-500/10 text-red-400 hover:bg-red-500/20 hover:text-red-300 border-none"
                        onClick={() => { logout(); navigate('/login'); }}
                    >
                        <LogOut className="h-4 w-4" />
                        Sign Out
                    </Button>
                </div>
            </aside>

            {/* Main Content */}
            <div className="flex-1 flex flex-col min-w-0 overflow-hidden relative">
                {/* Mobile Header */}
                <header className="md:hidden flex items-center justify-between p-4 border-b border-slate-800 bg-slate-900/80 backdrop-blur-md">
                    <div className="flex items-center gap-2">
                        <div className="h-8 w-8 bg-blue-600 rounded-lg flex items-center justify-center text-white font-bold">IP</div>
                        <span className="font-bold text-lg">InvestPro</span>
                    </div>
                    <button onClick={() => setIsSidebarOpen(true)}>
                        <Menu className="h-6 w-6" />
                    </button>
                </header>

                <main className="flex-1 overflow-y-auto p-4 md:p-8 md:pt-10 scrollbar-thin scrollbar-thumb-slate-700 scrollbar-track-transparent">
                    <div className="max-w-7xl mx-auto space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
                        <Outlet />
                    </div>
                </main>
            </div>
        </div>
    );
};

export default Layout;
