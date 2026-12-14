import React, { useState } from 'react';
import { Settings, Save } from 'lucide-react';
import { useSmartLight } from '../context/SmartLightContext';

export default function SettingsPage() {
  const { settings, saveSettings } = useSmartLight();
  const [form, setForm] = useState(() => settings);

  const handleSubmit = (e) => {
    e.preventDefault();
    saveSettings(form);
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="bg-[#151F30] border border-slate-800 rounded-2xl p-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Settings className="w-5 h-5 text-[#38BDF8]" />
          System Settings
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Configure maintenance email recipients and simulation thresholds (persisted in SQLite).
        </p>
      </div>

      <form onSubmit={handleSubmit} className="rounded-2xl bg-[#151F30] border border-slate-800 p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
            Maintenance Team Email
          </label>
          <input
            type="email"
            value={form.maintenanceEmail || ''}
            onChange={(e) => setForm({ ...form, maintenanceEmail: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#38BDF8]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#94A3B8] mb-1.5">
            Darkness Lux Threshold
          </label>
          <input
            type="number"
            min="0"
            max="10000"
            required
            value={form.luxThreshold || '50'}
            onChange={(e) => setForm({ ...form, luxThreshold: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl bg-[#101827] border border-slate-700 text-sm text-white focus:outline-none focus:border-[#38BDF8]"
          />
        </div>

        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-[#38BDF8] hover:bg-sky-400 text-[#080D18] font-bold text-sm flex items-center gap-2 cursor-pointer"
        >
          <Save className="w-4 h-4" />
          Save Configuration
        </button>
      </form>
    </div>
  );
}
