import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Lightbulb,
  Binary,
  AlertTriangle,
  Zap,
  Bell,
  FileBarChart2,
  Settings,
  Cpu,
  Menu,
  X,
  Clock,
  Home,
  User,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

const SIDEBAR_LINKS = [
  { to: '/dashboard', label: 'Main Dashboard', icon: LayoutDashboard, end: true },
  { to: '/dashboard/poles', label: 'Streetlight Management', icon: Lightbulb },
  { to: '/dashboard/logic', label: 'Propositional Logic', icon: Binary },
  { to: '/dashboard/faults', label: 'Fault Management', icon: AlertTriangle },
  { to: '/dashboard/energy', label: 'Energy Monitoring', icon: Zap },
  { to: '/dashboard/alerts', label: 'Alert Centre', icon: Bell },
  { to: '/dashboard/reports', label: 'Reports & Analytics', icon: FileBarChart2 },
  { to: '/dashboard/settings', label: 'Settings', icon: Settings },
  { to: '/dashboard/hardware', label: 'Hardware Integration', icon: Cpu },
];

export default function DashboardLayout() {
  const { kpis, apiStatus, databaseStatus, backendError, toasts } = useSmartLight();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [now, setNow] = useState(new Date());
  const navigate = useNavigate();

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(t);
  }, []);

  return (
    <div className="min-h-screen bg-[#080D18] text-[#F8FAFC] flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:static inset-y-0 left-0 z-50 w-64 bg-[#101827] border-r border-slate-800 flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div>
          <div className="h-16 px-5 border-b border-slate-800 flex items-center justify-between">
            <div
              onClick={() => navigate('/')}
              className="flex items-center gap-2.5 cursor-pointer"
            >
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#38BDF8] to-blue-600 flex items-center justify-center">
                <Zap className="w-4 h-4 text-white" />
              </div>
              <span className="font-bold text-base text-white">
                SmartLight <span className="text-[#38BDF8]">AI</span>
              </span>
            </div>
            <button
              onClick={() => setSidebarOpen(false)}
              aria-label="Close navigation"
              className="lg:hidden text-[#94A3B8] hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="p-3 space-y-1">
            {SIDEBAR_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setSidebarOpen(false)}
                  className={({ isActive }) =>
                    `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-medium transition ${
                      isActive
                        ? 'bg-[#38BDF8]/15 text-[#38BDF8] border border-[#38BDF8]/30'
                        : 'text-[#94A3B8] hover:text-white hover:bg-[#151F30]'
                    }`
                  }
                >
                  <span className="flex items-center gap-3">
                    <Icon className="w-4 h-4" />
                    {item.label}
                  </span>
                  {item.to === '/dashboard/faults' && kpis.activeAlertsCount > 0 && (
                    <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold rounded-full bg-[#EF4444] text-white">
                      {kpis.activeAlertsCount}
                    </span>
                  )}
                </NavLink>
              );
            })}
          </nav>
        </div>

        <div className="p-4 border-t border-slate-800 space-y-3">
          <button
            onClick={() => navigate('/')}
            className="w-full py-2 px-3 rounded-xl bg-[#151F30] hover:bg-slate-800 text-xs font-semibold text-[#94A3B8] hover:text-white flex items-center justify-center gap-2 transition cursor-pointer"
          >
            <Home className="w-3.5 h-3.5" />
            Back to Landing Page
          </button>
          <div className="space-y-1.5 text-xs font-mono text-[#94A3B8]" aria-live="polite" title={backendError || 'Backend health checks are passing.'}>
            <div className="flex items-center justify-between">
              <span>API</span>
              <span className={apiStatus === 'ONLINE' ? 'text-[#22C55E]' : apiStatus === 'CHECKING' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}>● {apiStatus}</span>
            </div>
            <div className="flex items-center justify-between">
              <span>SQLite</span>
              <span className={databaseStatus === 'ONLINE' ? 'text-[#22C55E]' : databaseStatus === 'CHECKING' || databaseStatus === 'UNKNOWN' ? 'text-[#F59E0B]' : 'text-[#EF4444]'}>● {databaseStatus}</span>
            </div>
            {backendError && <p className="break-words font-sans text-[10px] leading-relaxed text-[#FCA5A5]">{backendError}</p>}
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top Header */}
        <header className="min-h-16 bg-[#0F172A] border-b border-[#263449] px-4 sm:px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              aria-label="Open navigation"
              className="lg:hidden p-2 rounded-lg bg-[#151F30] text-[#94A3B8] hover:text-white"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 text-xs font-mono">
              <span
                className={`w-2.5 h-2.5 rounded-full ${
                  kpis.faultyPoles === 0 ? 'bg-[#22C55E]' : 'bg-[#EF4444] animate-pulse'
                }`}
              />
              <span className="text-[#94A3B8] hidden sm:inline">System Status:</span>
              <span className="font-bold text-white">
                {kpis.faultyPoles === 0 ? 'OPERATIONAL' : `${kpis.faultyPoles} FAULT ACTIVE`}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="hidden md:flex items-center gap-2 text-xs font-mono text-[#94A3B8] bg-[#151F30] px-3 py-1.5 rounded-lg border border-slate-800">
              <Clock className="w-3.5 h-3.5 text-[#38BDF8]" />
              <span>{now.toLocaleDateString()}</span>
              <span>•</span>
              <span className="text-white font-semibold">{now.toLocaleTimeString()}</span>
            </div>

            <button
              onClick={() => navigate('/dashboard/alerts')}
              className="relative p-2 rounded-lg bg-[#151F30] border border-slate-800 text-[#94A3B8] hover:text-white cursor-pointer"
              title="Alert Centre"
            >
              <Bell className="w-4 h-4" />
              {kpis.activeAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 w-4 h-4 rounded-full bg-[#EF4444] text-[10px] font-bold text-white flex items-center justify-center">
                  {kpis.activeAlertsCount}
                </span>
              )}
            </button>

            <div className="flex items-center gap-2 pl-2 border-l border-slate-800">
              <div className="w-8 h-8 rounded-full bg-[#38BDF8]/20 border border-[#38BDF8]/40 flex items-center justify-center text-[#38BDF8]">
                <User className="w-4 h-4" />
              </div>
              <div className="hidden sm:block text-xs">
                <div className="font-semibold text-white">K. Ajay</div>
                <div className="text-[10px] text-[#94A3B8]">Operator</div>
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1 p-4 sm:p-6 overflow-x-hidden min-w-0">
          <Outlet />
        </main>
      </div>

      {/* Toast Notifications */}
      <div className="fixed bottom-5 right-5 z-50 space-y-2 max-w-[calc(100vw-2.5rem)] sm:max-w-sm" role="status" aria-live="polite" aria-atomic="false">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`p-3.5 rounded-xl border shadow-xl backdrop-blur-md flex items-start gap-3 text-xs ${
              t.type === 'danger'
                ? 'bg-red-950/90 border-[#EF4444]/50 text-red-100'
                : t.type === 'success'
                ? 'bg-emerald-950/90 border-[#22C55E]/50 text-emerald-100'
                : 'bg-[#151F30]/95 border-[#38BDF8]/40 text-slate-100'
            }`}
          >
            {t.type === 'danger' ? (
              <XCircle className="w-4 h-4 text-[#EF4444] flex-shrink-0 mt-0.5" />
            ) : (
              <CheckCircle2 className="w-4 h-4 text-[#38BDF8] flex-shrink-0 mt-0.5" />
            )}
            <div>
              <div className="font-bold">{t.title}</div>
              <div className="text-[11px] opacity-90 mt-0.5">{t.message}</div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
