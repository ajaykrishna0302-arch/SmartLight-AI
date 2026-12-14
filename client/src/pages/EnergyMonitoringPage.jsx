import React from 'react';
import { Zap, TrendingDown } from 'lucide-react';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { useSmartLight } from '../context/SmartLightContext';

export default function EnergyMonitoringPage() {
  const { poles, kpis } = useSmartLight();

  const data = poles.map((p) => ({
    name: p.name,
    legacy: p.wattage,
    smart: Math.round((p.wattage * p.decision.brightness) / 100),
  }));

  return (
    <div className="space-y-6">
      <div className="bg-[#151F30] border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <Zap className="w-5 h-5 text-[#38BDF8]" />
            Energy Monitoring
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Real-time power consumption vs. legacy 100% continuous operation (750W).
          </p>
        </div>
        <div className="px-4 py-2 rounded-xl bg-[#22C55E]/15 border border-[#22C55E]/30 text-[#22C55E] font-mono text-sm font-bold flex items-center gap-2">
          <TrendingDown className="w-4 h-4" />
          Saving {kpis.energySavedPercent}% ({kpis.maxPowerWatts - kpis.totalPowerWatts}W)
        </div>
      </div>

      <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5">
        <h3 className="text-sm font-bold text-white mb-4">Per-Pole Wattage Comparison</h3>
        <div className="h-72">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data}>
              <XAxis dataKey="name" stroke="#94A3B8" fontSize={12} />
              <YAxis stroke="#94A3B8" fontSize={11} unit="W" />
              <Tooltip contentStyle={{ backgroundColor: '#101827', borderColor: '#334155', borderRadius: 8 }} />
              <Bar dataKey="legacy" name="Legacy (150W)" fill="#334155" radius={[4, 4, 0, 0]} />
              <Bar dataKey="smart" name="SmartLight AI (W)" fill="#38BDF8" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
