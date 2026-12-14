import React from 'react';
import { FileBarChart2, Download } from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

export default function ReportsPage() {
  const { poles, faults, kpis } = useSmartLight();

  const exportReport = (format) => {
    const report = {
      generatedAt: new Date().toISOString(),
      kpis,
      poles: poles.map((p) => ({
        name: p.name,
        brightness: p.decision.brightness,
        level: p.decision.level,
        rule: p.decision.ruleId,
      })),
      faults,
    };
    const csvCell = (value) => `"${String(value ?? '').replaceAll('"', '""')}"`;
    const content = format === 'csv'
      ? [
          ['Pole', 'Brightness percent', 'Level', 'Matched rule', 'Wattage', 'Fault proposition'].map(csvCell).join(','),
          ...poles.map((pole) => [pole.name, pole.decision.brightness, pole.decision.level, pole.decision.ruleId, Math.round(pole.wattage * pole.decision.brightness / 100), pole.propositions.F].map(csvCell).join(',')),
        ].join('\n')
      : JSON.stringify(report, null, 2);
    const blob = new Blob([content], { type: format === 'csv' ? 'text/csv;charset=utf-8' : 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `smartlight-report-${Date.now()}.${format}`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <div className="bg-[#151F30] border border-slate-800 rounded-2xl p-5 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <FileBarChart2 className="w-5 h-5 text-[#38BDF8]" />
            Reports & Analytics
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Exportable telemetry, propositional logic audit trail, and fault summary.
          </p>
        </div>
        <button
          onClick={() => exportReport('json')}
          className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-sky-400 text-[#080D18] text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export JSON Report
        </button>
        <button
          onClick={() => exportReport('csv')}
          className="px-4 py-2 rounded-xl bg-[#151E2E] hover:bg-[#1B2638] border border-[#263449] text-white text-xs font-bold flex items-center gap-2 cursor-pointer"
        >
          <Download className="w-4 h-4" />
          Export Pole CSV
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="p-5 rounded-2xl bg-[#151F30] border border-slate-800">
          <div className="text-xs text-[#94A3B8]">Total Recorded Faults</div>
          <div className="text-3xl font-extrabold text-white font-mono mt-1">{faults.length}</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#151F30] border border-slate-800">
          <div className="text-xs text-[#94A3B8]">Current Grid Power</div>
          <div className="text-3xl font-extrabold text-[#38BDF8] font-mono mt-1">{kpis.totalPowerWatts} W</div>
        </div>
        <div className="p-5 rounded-2xl bg-[#151F30] border border-slate-800">
          <div className="text-xs text-[#94A3B8]">Energy Efficiency</div>
          <div className="text-3xl font-extrabold text-[#22C55E] font-mono mt-1">{kpis.energySavedPercent}%</div>
        </div>
      </div>
    </div>
  );
}
