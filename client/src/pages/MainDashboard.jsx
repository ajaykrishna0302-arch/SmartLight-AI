import React from 'react';
import {
  Lightbulb,
  Zap,
  AlertTriangle,
  TrendingDown,
  Bell,
  Activity,
  Moon,
  Sun,
  CloudRain,
  ShieldAlert,
  Car,
} from 'lucide-react';
import {
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Tooltip,
  AreaChart,
  Area,
  XAxis,
  YAxis,
} from 'recharts';
import { useSmartLight } from '../context/SmartLightContext';

export default function MainDashboard() {
  const { kpis, poles, env, setEnv, togglePoleMotion, togglePoleFault } = useSmartLight();

  const summaryCards = [
    { label: 'Total Poles', value: kpis.totalPoles, icon: Lightbulb, color: 'text-[#38BDF8]' },
    { label: 'Active Poles', value: `${kpis.activePoles} / 5`, icon: Activity, color: 'text-[#22C55E]' },
    { label: 'Faulty Poles', value: kpis.faultyPoles, icon: AlertTriangle, color: kpis.faultyPoles > 0 ? 'text-[#EF4444]' : 'text-[#94A3B8]' },
    { label: 'Total Power Consumption', value: `${kpis.totalPowerWatts} W`, icon: Zap, color: 'text-[#38BDF8]' },
    { label: 'Energy Saved', value: `${kpis.energySavedPercent}%`, icon: TrendingDown, color: 'text-[#22C55E]' },
    { label: 'Active Alerts', value: kpis.activeAlertsCount, icon: Bell, color: kpis.activeAlertsCount > 0 ? 'text-[#F59E0B]' : 'text-[#94A3B8]' },
  ];

  const brightnessDist = [
    { name: 'HIGH (100%)', value: poles.filter((p) => p.decision.level === 'HIGH').length, color: '#38BDF8' },
    { name: 'MEDIUM (70%)', value: poles.filter((p) => p.decision.level === 'MEDIUM').length, color: '#22C55E' },
    { name: 'DIM (30%)', value: poles.filter((p) => p.decision.level === 'DIM').length, color: '#F59E0B' },
    { name: 'OFF (0%)', value: poles.filter((p) => p.decision.level === 'OFF').length, color: '#EF4444' },
  ].filter((d) => d.value > 0);
  const energySeries = [{ time: 'Current', legacy: kpis.maxPowerWatts, smart: kpis.totalPowerWatts }];

  return (
    <div className="space-y-6">
      {/* Top Environment Quick Bar */}
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#151F30] border border-slate-800 rounded-2xl p-4">
        <div>
          <h1 className="text-xl font-bold text-white">Control Room Overview</h1>
          <p className="text-xs text-[#94A3B8]">Real-time propositional logic monitoring across 5 simulated streetlight poles</p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <button
            onClick={() => setEnv((e) => ({ ...e, isDark: !e.isDark }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
              env.isDark ? 'bg-[#38BDF8]/15 border-[#38BDF8]/40 text-[#38BDF8]' : 'bg-amber-500/15 border-amber-500/40 text-amber-300'
            }`}
          >
            {env.isDark ? <Moon className="w-3.5 h-3.5" /> : <Sun className="w-3.5 h-3.5" />}
            {env.isDark ? 'Night (D=1)' : 'Daylight (D=0)'}
          </button>
          <button
            onClick={() => setEnv((e) => ({ ...e, isRaining: !e.isRaining }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
              env.isRaining ? 'bg-[#38BDF8]/15 border-[#38BDF8]/40 text-[#38BDF8]' : 'bg-[#101827] border-slate-700 text-[#94A3B8]'
            }`}
          >
            <CloudRain className="w-3.5 h-3.5" />
            {env.isRaining ? 'Rain/Fog (R=1)' : 'Clear (R=0)'}
          </button>
          <button
            onClick={() => setEnv((e) => ({ ...e, isEmergency: !e.isEmergency }))}
            className={`px-3 py-1.5 rounded-lg text-xs font-semibold border flex items-center gap-1.5 cursor-pointer transition ${
              env.isEmergency ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]' : 'bg-[#101827] border-slate-700 text-[#94A3B8]'
            }`}
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            {env.isEmergency ? 'EMERGENCY (E=1)' : 'Normal (E=0)'}
          </button>
        </div>
      </div>

      {/* 6 Summary KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-4">
        {summaryCards.map((c, idx) => {
          const Icon = c.icon;
          return (
            <div key={idx} className="rounded-xl bg-[#151F30] border border-slate-800 p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs text-[#94A3B8] font-medium">{c.label}</span>
                <Icon className={`w-4 h-4 ${c.color}`} />
              </div>
              <div className="text-2xl font-extrabold text-white font-mono">{c.value}</div>
            </div>
          );
        })}
      </div>

      {/* 5 Individual Streetlight Pole Cards */}
      <div>
        <h2 className="text-base font-bold text-white mb-3">Live Streetlight Pole Monitoring (Pole 01 – Pole 05)</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-5 gap-4">
          {poles.map((pole) => {
            const { brightness, level, ruleId, ruleText } = pole.decision;
            const isFault = pole.propositions.F;

            const glowColor = isFault
              ? '#EF4444'
              : level === 'HIGH'
              ? '#38BDF8'
              : level === 'MEDIUM'
              ? '#22C55E'
              : level === 'DIM'
              ? '#F59E0B'
              : '#475569';

            return (
              <div
                key={pole.id}
                className={`rounded-2xl bg-[#151F30] border p-4 flex flex-col justify-between transition ${
                  isFault
                    ? 'border-[#EF4444]/60'
                    : pole.isCompensating
                    ? 'border-[#F59E0B]/60'
                    : 'border-slate-800'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="font-bold text-sm text-white font-mono">{pole.name}</span>
                    <span
                      className="text-[10px] font-mono font-bold px-2 py-0.5 rounded"
                      style={{
                        backgroundColor: `${glowColor}20`,
                        color: glowColor,
                      }}
                    >
                      {isFault ? 'FAULT' : level}
                    </span>
                  </div>

                  {/* Streetlight Illustration */}
                  <div className="h-28 rounded-xl bg-[#080D18] border border-slate-800/80 relative flex flex-col items-center justify-end pb-2 overflow-hidden mb-3">
                    {brightness > 0 && !isFault && (
                      <div
                        className="absolute top-3 w-24 h-24 pointer-events-none transition-all duration-500"
                        style={{
                          opacity: brightness / 100,
                          background: `radial-gradient(ellipse at top, ${glowColor}80 0%, transparent 75%)`,
                          clipPath: 'polygon(50% 0%, 5% 100%, 95% 100%)',
                        }}
                      />
                    )}
                    <div
                      className="w-3.5 h-3.5 rounded-full mb-1 z-10 transition-all duration-500"
                      style={{
                        backgroundColor: glowColor,
                        boxShadow: brightness > 0 && !isFault ? `0 0 16px ${glowColor}` : 'none',
                      }}
                    />
                    <div className="w-1.5 h-14 bg-slate-600 rounded-t z-10" />
                  </div>

                  {/* Telemetry Details */}
                  <div className="space-y-1.5 text-xs font-mono">
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Power:</span>
                      <span className="text-white font-bold">{brightness}% ({Math.round((pole.wattage * brightness) / 100)}W)</span>
                    </div>
                    <div className="flex justify-between">
                      <span className="text-[#94A3B8]">Rule:</span>
                      <span className="text-[#38BDF8] font-bold">{ruleId}</span>
                    </div>
                    <div className="text-[10px] text-[#94A3B8] truncate" title={ruleText}>
                      {ruleText}
                    </div>
                    <div className="text-[10px] text-slate-400">
                    Inputs: D={pole.propositions.D ? 1 : 0} M={pole.propositions.M ? 1 : 0} R={pole.propositions.R ? 1 : 0} E={pole.propositions.E ? 1 : 0} F={pole.propositions.F ? 1 : 0}
                    </div>
                    <div className="text-[10px] text-slate-500">
                      Updated: {pole.lastUpdated}
                    </div>
                  </div>
                </div>

                {/* Quick Pole Actions */}
                <div className="mt-3 pt-3 border-t border-slate-800 flex gap-2">
                  <button
                    onClick={() => togglePoleMotion(pole.id)}
                    aria-label={`${pole.propositions.M ? 'Clear' : 'Trigger'} motion for ${pole.name}`}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                      pole.propositions.M
                        ? 'bg-[#38BDF8] text-[#080D18]'
                        : 'bg-[#101827] text-[#94A3B8] hover:text-white'
                    }`}
                  >
                    <Car className="w-3 h-3" />
                    M={pole.propositions.M ? 1 : 0}
                  </button>
                  <button
                    onClick={() => togglePoleFault(pole.id)}
                    aria-label={`${isFault ? 'Clear' : 'Inject'} fault for ${pole.name}`}
                    className={`flex-1 py-1.5 rounded-lg text-[11px] font-mono font-bold flex items-center justify-center gap-1 cursor-pointer transition ${
                      isFault
                        ? 'bg-[#EF4444] text-white'
                        : 'bg-[#101827] text-[#94A3B8] hover:text-[#EF4444]'
                    }`}
                  >
                    <AlertTriangle className="w-3 h-3" />
                    F={isFault ? 1 : 0}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5">
          <h3 className="text-sm font-bold text-white mb-4">Brightness Distribution</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={brightnessDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={55} outerRadius={80} paddingAngle={4}>
                  {brightnessDist.map((entry, idx) => (
                    <Cell key={idx} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip contentStyle={{ backgroundColor: '#101827', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5">
          <h3 className="text-sm font-bold text-white mb-4">Energy Consumption (Legacy vs. SmartLight AI)</h3>
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={energySeries}>
                <XAxis dataKey="time" stroke="#94A3B8" fontSize={11} />
                <YAxis stroke="#94A3B8" fontSize={11} unit="W" />
                <Tooltip contentStyle={{ backgroundColor: '#101827', borderColor: '#334155', borderRadius: 8, fontSize: 12 }} />
                <Area type="monotone" dataKey="legacy" name="Installed capacity (W)" stroke="#94A3B8" fill="#94A3B8" fillOpacity={0.10} />
                <Area type="monotone" dataKey="smart" name="SmartLight AI (W)" stroke="#38BDF8" fill="#38BDF8" fillOpacity={0.25} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
