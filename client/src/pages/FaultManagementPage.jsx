import React, { useState } from 'react';
import { AlertTriangle, CheckCircle, Trash2, Mail, Clock } from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

export default function FaultManagementPage() {
  const { faults, resolveFault, clearAllFaults, poles, togglePoleFault } = useSmartLight();
  const [confirmClear, setConfirmClear] = useState(false);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 bg-[#151F30] border border-slate-800 rounded-2xl p-5">
        <div>
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
            <AlertTriangle className="w-5 h-5 text-[#EF4444]" />
            Fault Management (SQLite Persistent Log)
          </h1>
          <p className="text-xs text-[#94A3B8] mt-1">
            Monitor active lamp failures, neighbour compensation, and automated Nodemailer alerts.
          </p>
        </div>

        {!confirmClear ? (
          <button
            onClick={() => setConfirmClear(true)}
            className="px-4 py-2 rounded-xl bg-[#101827] border border-slate-700 hover:border-[#EF4444] text-xs font-semibold text-[#94A3B8] hover:text-white flex items-center gap-2 cursor-pointer"
          >
            <Trash2 className="w-4 h-4" />
            Clear Fault History
          </button>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                clearAllFaults();
                setConfirmClear(false);
              }}
              className="px-3 py-1.5 rounded-lg bg-[#EF4444] text-white text-xs font-bold cursor-pointer"
            >
              Confirm Delete
            </button>
            <button
              onClick={() => setConfirmClear(false)}
              className="px-3 py-1.5 rounded-lg bg-slate-700 text-white text-xs cursor-pointer"
            >
              Cancel
            </button>
          </div>
        )}
      </div>

      {/* Quick Fault Injection */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
        {poles.map((p) => (
          <button
            key={p.id}
            onClick={() => togglePoleFault(p.id)}
            className={`p-3 rounded-xl border text-xs font-mono font-bold cursor-pointer transition ${
              p.propositions.F
                ? 'bg-[#EF4444]/20 border-[#EF4444] text-[#EF4444]'
                : 'bg-[#151F30] border-slate-800 text-white hover:border-[#EF4444]/50'
            }`}
          >
            {p.name}: {p.propositions.F ? 'FAULT ACTIVE' : 'Inject Fault'}
          </button>
        ))}
      </div>

      {/* Faults Table */}
      <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5">
        {faults.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#94A3B8]">
            No fault records in SQLite database. All 5 poles are healthy.
          </div>
        ) : (
          <div className="space-y-3">
            {faults.map((f) => (
              <div
                key={f.id}
                className="p-4 rounded-xl bg-[#101827] border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                <div className="flex flex-wrap items-center gap-2 font-mono text-sm">
                    <span className="font-bold text-white">{f.poleName}</span>
                    <span className="text-xs text-[#94A3B8]">({f.id})</span>
                    <span
                      className={`text-[10px] px-2 py-0.5 rounded font-bold ${
                        f.status === 'ACTIVE' ? 'bg-[#EF4444] text-white' : 'bg-[#22C55E]/20 text-[#22C55E]'
                      }`}
                    >
                      {f.status}
                    </span>
                  </div>
                  <p className="text-xs text-[#94A3B8]">{f.description}</p>
                  <div className="flex items-center gap-4 text-[11px] font-mono text-slate-400">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3 h-3" /> {new Date(f.reportedAt).toLocaleString()}
                    </span>
                    {f.emailDispatched ? (
                      <span className="flex items-center gap-1 text-[#22C55E]">
                        <Mail className="w-3 h-3" /> Email Alert Sent
                      </span>
                    ) : <span className="text-[#F59E0B]">Email not sent</span>}
                    {f.resolvedAt && <span>Resolved {new Date(f.resolvedAt).toLocaleString()}</span>}
                  </div>
                </div>

                {f.status === 'ACTIVE' && (
                  <button
                    onClick={() => resolveFault(f.id, f.poleId)}
                    className="px-4 py-2 rounded-xl bg-[#22C55E] hover:bg-emerald-400 text-[#080D18] text-xs font-bold flex items-center gap-1.5 cursor-pointer self-start sm:self-center"
                  >
                    <CheckCircle className="w-4 h-4" />
                    Resolve Fault
                  </button>
                )}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
