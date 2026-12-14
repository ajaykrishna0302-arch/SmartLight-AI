import React from 'react';
import { Bell, AlertTriangle, Clock } from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

export default function AlertsPage() {
  const { alerts } = useSmartLight();

  return (
    <div className="space-y-6">
      <div className="bg-[#151F30] border border-slate-800 rounded-2xl p-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Bell className="w-5 h-5 text-[#F59E0B]" />
          Alert Centre
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Real-time system alerts and automated maintenance notifications.
        </p>
      </div>

      <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5 space-y-3">
        {alerts.length === 0 ? (
          <div className="text-center py-12 text-xs font-mono text-[#94A3B8]">
            No alerts recorded yet. Inject a fault on any pole to generate an alert.
          </div>
        ) : (
          alerts.map((a) => (
            <div key={a.id} className="p-4 rounded-xl bg-[#101827] border border-slate-800 flex items-start gap-3">
              <AlertTriangle className="w-5 h-5 text-[#EF4444] flex-shrink-0 mt-0.5" />
              <div className="flex-1">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-bold text-white">{a.title}</h3>
                  <span className="text-[11px] font-mono text-[#94A3B8] flex items-center gap-1">
                    <Clock className="w-3 h-3" /> {new Date(a.created_at).toLocaleString()}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8] mt-1">{a.message}</p>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
