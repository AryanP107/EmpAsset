import {
  BarChart3,
  ClipboardCheck,
  History,
  LogOut,
  Menu,
  Package,
  Settings,
  User,
  X
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import React, { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { cn } from '../../lib/utils';

interface LayoutProps {
  children: React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);
  const { user, logout } = useAuth();
  const location = useLocation();

  const adminLinks = [
    { name: 'Dashboard', path: '/', icon: BarChart3 },
    { name: 'Assets', path: '/assets', icon: Package },
    { name: 'Requests', path: '/admin/requests', icon: History },
    { name: 'Service', path: '/admin/service', icon: Settings },
    { name: 'Audit', path: '/admin/audit', icon: ClipboardCheck },
  ];

  const employeeLinks = [
    { name: 'Dashboard', path: '/', icon: BarChart3 },
    { name: 'All Assets', path: '/assets', icon: Package },
    { name: 'My Assets', path: '/my-assets', icon: User },
    { name: 'My Requests', path: '/my-requests', icon: History },
    { name: 'Service Log', path: '/my-service', icon: Settings },
  ];

  const links = user?.role === 'Admin' ? adminLinks : employeeLinks;

  return (
    // <div className="flex h-screen bg-gray-50 text-gray-900 font-sans">
    <div className="flex h-screen bg-black/5 backdrop-blur-sm text-gray-900 font-sans">
      {/* Sidebar */}
      <motion.aside
        initial={false}
        animate={{ width: isSidebarOpen ? 260 : 80 }}
        // className="flex flex-col border-r border-gray-200 bg-white"
        className="flex flex-col border-r border-white/20 bg-white/70 backdrop-blur-lg"
      >
        <div className="flex h-16 items-center justify-between px-6 border-b border-gray-100">
          <Link to="/" className="flex items-center gap-2 font-bold text-xl text-blue-600 overflow-hidden whitespace-nowrap">
            <Package size={28} />
            <AnimatePresence>
              {isSidebarOpen && (
                <motion.span
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                >
                  EmpAsset
                </motion.span>
              )}
            </AnimatePresence>
          </Link>
        </div>

        <nav className="flex-1 space-y-1 p-4">
          {links.map((link) => {
            const Icon = link.icon;
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={cn(
                  "flex items-center gap-3 px-4 py-3 rounded-xl font-bold transition-all group border shadow-sm",
                  isActive
                    ? "bg-blue-600 text-white border-blue-500 shadow-blue-900/20"
                    : "bg-white/50 text-gray-700 border-white/60 hover:bg-white hover:border-blue-100 hover:text-blue-600 hover:shadow-md"
                )}
              >
                <Icon size={20} className={cn("transition-colors", isActive ? "text-blue-100" : "text-gray-500 group-hover:text-blue-500")} />
                {isSidebarOpen && <span>{link.name}</span>}
              </Link>
            );
          })}
        </nav>

        {/* <div className="p-4 border-t border-gray-100 italic">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-3 py-2 rounded-lg text-red-500 hover:bg-red-50 transition-colors"
          >
            <LogOut size={20} />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div> */}

        <div className="p-4 border-t border-gray-100/50">
          <button
            onClick={logout}
            className="flex w-full items-center gap-3 px-4 py-3 rounded-xl font-bold text-red-600 bg-white/50 hover:bg-white border border-white/60 hover:border-red-100 hover:shadow-md transition-all shadow-sm"
          >
            <LogOut size={20} className="text-red-500" />
            {isSidebarOpen && <span>Logout</span>}
          </button>
        </div>
      </motion.aside>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        {/* Navbar */}
        {/* <header className="h-16 border-b border-gray-200 bg-white flex items-center justify-between px-8"> */}
        <header className="h-16 border-b border-white/20 bg-white/70 backdrop-blur-lg flex items-center justify-between px-8">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 hover:bg-gray-50 rounded-lg">
            {isSidebarOpen ? <X size={20} /> : <Menu size={20} />}
          </button>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <p className="text-sm font-medium">{user?.fullName}</p>
              <p className="text-xs text-gray-500">{user?.role}</p>
            </div>
            <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600 font-bold border-2 border-blue-200">
              {user?.fullName.charAt(0)}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto p-8">
          <div className="max-w-6xl mx-auto">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
