import React from 'react';
import { Lightbulb, Car, AlertTriangle, RotateCcw, MapPin } from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

export default function PolesManagementPage() {
  const { poles, togglePoleMotion, togglePoleFault, resetSimulation } = useSmartLight();

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#151F30] border border-slate-800 rounded-2xl p-5">
        <div>
          <h1 className="text-xl font-bold text-white">Streetlight Management</h1>
          <p className="text-xs text-[#94A3B8]">Inspect and control individual poles, simulated motion sensors, and hardware faults.</p>
        </div>
        <button
          onClick={resetSimulation}
          className="px-4 py-2 rounded-xl bg-[#101827] border border-slate-700 hover:border-[#38BDF8] text-xs font-semibold text-white flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" />
          Reset All Poles
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 2xl:grid-cols-3 gap-5">
        {poles.map((pole) => (
          <div key={pole.id} className="rounded-2xl bg-[#151F30] border border-slate-800 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="p-2 rounded-lg bg-[#38BDF8]/10 text-[#38BDF8]">
                  <Lightbulb className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-white font-mono">{pole.name}</h3>
                  <p className="text-[11px] text-[#94A3B8] flex items-center gap-1">
                    <MapPin className="w-3 h-3" /> {pole.location}
                  </p>
                </div>
              </div>
              <span className="text-xs font-mono font-bold px-2.5 py-1 rounded bg-[#101827] text-[#38BDF8]">
                {pole.decision.level} ({pole.decision.brightness}%)
              </span>
            </div>

            <div className="p-3 rounded-xl bg-[#101827] border border-slate-800 text-xs font-mono space-y-1">
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Triggered Rule:</span>
                <span className="text-[#38BDF8] font-bold">{pole.decision.ruleText}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Neighbour Motion (N):</span>
                <span className="text-white">{pole.propositions.N ? 'TRUE' : 'FALSE'}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-[#94A3B8]">Neighbour Fault (NF):</span>
                <span className={pole.propositions.NF ? 'text-[#F59E0B] font-bold' : 'text-white'}>
                  {pole.propositions.NF ? 'TRUE (Compensating)' : 'FALSE'}
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => togglePoleMotion(pole.id)}
                aria-label={`${pole.propositions.M ? 'Clear' : 'Trigger'} motion for ${pole.name}`}
                className={`flex-1 py-2 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-1.5 cursor-pointer ${
                  pole.propositions.M ? 'bg-[#38BDF8] text-[#080D18]' : 'bg-[#101827] text-[#94A3B8] hover:text-white'
                }`}
              >
                <Car className="w-3.5 h-3.5" />
                {pole.propositions.M ? 'Vehicle Near (M=1)' : 'Trigger Motion (M=0)'}
              </button>
              <button
                onClick={() => togglePoleFault(pole.id)}
                aria-label={`${pole.propositions.F ? 'Clear' : 'Inject'} fault for ${pole.name}`}
                className={`flex-1 py-2 rounded-xl text-xs font-bold font-mono flex items-center justify-center gap-1.5 cursor-pointer ${
                  pole.propositions.F ? 'bg-[#EF4444] text-white' : 'bg-[#101827] text-[#EF4444] border border-[#EF4444]/30'
                }`}
              >
                <AlertTriangle className="w-3.5 h-3.5" />
                {pole.propositions.F ? 'Clear Fault (F=1)' : 'Inject Fault (F=0)'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
