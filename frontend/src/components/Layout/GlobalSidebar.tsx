"use client";

import { useState, useRef, useEffect } from "react";
import Link from "next/link";
import { Home, LifeBuoy, Terminal, ChevronLeft, ChevronRight, Settings, LogOut, User, Shield } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import { useAuth } from "@/contexts/AuthContext";
import { AnimatePresence, motion } from "framer-motion";

export function GlobalSidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const [isCollapsed, setIsCollapsed] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const { user, logout } = useAuth();
  const menuRef = useRef<HTMLDivElement>(null);

  // Hide the global sidebar entirely on authentication pages
  const PUBLIC_ROUTES = ['/login', '/register', '/forgot-password'];
  if (PUBLIC_ROUTES.includes(pathname)) {
    return null;
  }

  // Close menu on outside click
  const handleMenuToggle = () => setShowUserMenu(p => !p);

  const handleLogout = () => {
    setShowUserMenu(false);
    logout();
  };

  const navLinks = [
    { href: "/", label: "Home", icon: Home, color: "#8b5cf6" },
    { href: "/support", label: "Support", icon: LifeBuoy, color: "#b5179e" },
    { href: "/logs", label: "Logs", icon: Terminal, color: "#10b981" },
  ];

  if (user?.isAdmin) {
    navLinks.push({ href: "/admin", label: "Admin CRM", icon: Shield, color: "#ef4444" });
  }

  return (
    <div className={`transition-all duration-300 ${isCollapsed ? 'w-16' : 'w-24'} bg-[#0e0f10] border-r border-white/5 flex flex-col items-center py-6 shrink-0 z-50 h-screen sticky top-0`}>
      
      {/* BrewContent Logo */}
      <Link href="/" className="mb-10">
        <div className={`${isCollapsed ? 'w-8 h-8 text-lg' : 'w-10 h-10 text-2xl'} transition-all bg-gradient-to-br from-[#8b5cf6] to-[#b5179e] rounded-xl flex items-center justify-center shadow-[0_0_20px_rgba(139,92,246,0.4)]`}>
          <span className="text-white font-black italic leading-none">b</span>
        </div>
      </Link>

      {/* Nav Links */}
      <div className="flex flex-col gap-5 w-full px-2 flex-1">
        {navLinks.map(({ href, label, icon: Icon, color }) => {
          const isActive = pathname === href;
          return (
            <Link
              key={href}
              href={href}
              className="flex flex-col items-center gap-1 cursor-pointer group relative"
            >
              {isActive && (
                <div
                  className="absolute -left-2 top-1/2 -translate-y-1/2 w-1 h-8 rounded-r-full"
                  style={{ backgroundColor: color }}
                />
              )}
              <div
                className={`p-2 rounded-xl transition-all ${
                  isActive ? 'text-white' : 'text-neutral-500 group-hover:text-white group-hover:bg-white/5'
                }`}
                style={isActive ? { backgroundColor: `${color}25`, color } : {}}
              >
                <Icon size={22} />
              </div>
              {!isCollapsed && (
                <span
                  className="text-[10px] font-semibold transition-colors"
                  style={isActive ? { color } : { color: '#6b7280' }}
                >
                  {label}
                </span>
              )}
            </Link>
          );
        })}
      </div>

      {/* Bottom: User Avatar + Collapse */}
      <div className="flex flex-col items-center gap-3 w-full mt-auto">

        {/* User Avatar with Dropdown */}
        <div className="relative w-full flex justify-center" ref={menuRef}>
          <button
            onClick={handleMenuToggle}
            className="relative w-10 h-10 rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#b5179e] flex items-center justify-center text-white font-bold text-sm uppercase shadow-lg hover:scale-105 transition-transform overflow-hidden"
            title={user?.name || "User"}
          >
            {user?.avatarUrl ? (
              /* eslint-disable-next-line @next/next/no-img-element */
              <img src={user.avatarUrl} alt="Avatar" className="w-full h-full object-cover" />
            ) : (
              user ? user.name.charAt(0) : <User size={16} />
            )}
            <span className="absolute -bottom-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-[#0e0f10] z-10" />
          </button>

          {/* Dropdown */}
          <AnimatePresence>
            {showUserMenu && (
              <motion.div
                initial={{ opacity: 0, scale: 0.9, y: 10 }}
                animate={{ opacity: 1, scale: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.9, y: 10 }}
                transition={{ duration: 0.15 }}
                className="absolute bottom-full mb-3 left-1/2 -translate-x-1/2 w-52 bg-[#1a1c1e] border border-white/10 rounded-2xl shadow-2xl overflow-hidden z-[100]"
              >
                {/* User Info */}
                <div className="px-4 pt-4 pb-3 border-b border-white/5">
                  <p className="text-white font-bold text-sm truncate">{user?.name || "Guest"}</p>
                  <p className="text-neutral-500 text-xs truncate mt-0.5">{user?.email || ""}</p>
                </div>

                {/* Actions */}
                <div className="p-2">
                  <button
                    onClick={() => { setShowUserMenu(false); router.push('/settings'); }}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-neutral-300 hover:text-white hover:bg-white/5 rounded-xl transition-all"
                  >
                    <Settings size={15} className="shrink-0" />
                    Account Settings
                  </button>
                  <button
                    onClick={handleLogout}
                    className="w-full flex items-center gap-3 px-3 py-2.5 text-sm text-red-400 hover:text-red-300 hover:bg-red-500/10 rounded-xl transition-all mt-1"
                  >
                    <LogOut size={15} className="shrink-0" />
                    Sign Out
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Collapse Toggle */}
        <button
          onClick={() => setIsCollapsed(!isCollapsed)}
          className="p-2 rounded-xl text-neutral-600 hover:text-white hover:bg-white/5 transition-all w-full flex justify-center"
        >
          {isCollapsed ? <ChevronRight size={18} /> : <ChevronLeft size={18} />}
        </button>
      </div>
    </div>
  );
}
