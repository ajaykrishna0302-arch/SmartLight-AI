import React, { useMemo, useState } from 'react';
import { Activity, Cable, Cpu, Lightbulb, Wifi, WifiOff, AlertTriangle, Sun, Moon, Clock3 } from 'lucide-react';
import { Area, AreaChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { useSmartLight } from '../context/SmartLightContext';
import { evaluateSinglePole } from '../logic/engine';

const PANEL = 'rounded-xl border border-[#263449] bg-[#151E2E]';

export default function HardwareIntegrationPage() {
  const {
    hardware, hardwareReadings, hardwareLogs,
    connectHardware, disconnectHardware, addToast,
  } = useSmartLight();
  const [busy, setBusy] = useState(false);
  const [connectionError, setConnectionError] = useState('');
  const serialSupported = typeof navigator !== 'undefined' && 'serial' in navigator;

  const chartData = useMemo(() => hardwareReadings.map((reading) => ({
    ...reading,
    time: new Date(reading.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' }),
  })), [hardwareReadings]);
  const physicalDecision = hardware.sensorOnline && hardware.isDark !== null
    ? evaluateSinglePole({ D: hardware.isDark, M: false, R: false, P: false, E: false, F: false, N: false, NF: false })
    : null;
  const statusTone = hardware.connectionStatus === 'Connected'
    ? 'text-[#22C55E] border-[#22C55E]/30 bg-[#22C55E]/10'
    : hardware.connectionStatus === 'Connecting'
      ? 'text-[#F59E0B] border-[#F59E0B]/30 bg-[#F59E0B]/10'
      : hardware.connectionStatus === 'Error'
        ? 'text-[#EF4444] border-[#EF4444]/30 bg-[#EF4444]/10'
        : 'text-[#94A3B8] border-[#263449] bg-[#0F172A]';

  const handleConnect = async () => {
    setBusy(true);
    setConnectionError('');
    try {
      await connectHardware();
      addToast('Arduino Connected', 'The browser opened the selected USB serial port at 9600 baud.', 'success');
    } catch (error) {
      setConnectionError(error.message);
      addToast('Connection Failed', error.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  const handleDisconnect = async () => {
    setBusy(true);
    setConnectionError('');
    try {
      await disconnectHardware();
      addToast('Arduino Disconnected', 'The serial port was closed.', 'info');
    } catch (error) {
      addToast('Disconnect Failed', error.message, 'danger');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-5">
      <section className={`${PANEL} p-5`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex items-center gap-2 text-[#38BDF8] text-xs font-semibold uppercase tracking-wider"><Cpu size={15} /> Physical prototype</div>
            <h1 className="mt-2 text-xl font-semibold text-[#F1F5F9]">Hardware Integration</h1>
            <p className="mt-1 max-w-3xl text-sm text-[#94A3B8]">Monitor one Arduino-controlled streetlight using real LDR readings. This device is separate from the five-pole software simulation.</p>
          </div>
          <span className={`inline-flex items-center gap-2 rounded-md border px-3 py-2 text-xs font-semibold ${statusTone}`}>
            <span className={`h-2 w-2 rounded-full ${hardware.connectionStatus === 'Connected' ? 'bg-[#22C55E]' : hardware.connectionStatus === 'Error' ? 'bg-[#EF4444]' : 'bg-[#94A3B8]'}`} />
            {hardware.connectionStatus}
          </span>
        </div>
      </section>

      <section className={`${PANEL} p-5`}>
        <div className="mb-4 flex items-center gap-2"><Cable size={17} className="text-[#38BDF8]" /><h2 className="font-semibold">Serial connection</h2></div>
        <div className="flex flex-wrap items-center gap-3">
          {hardware.connected ? (
            <button type="button" onClick={handleDisconnect} disabled={busy} className="h-10 rounded-md bg-[#EF4444] px-4 text-sm font-semibold text-white disabled:opacity-50">{busy ? 'Disconnecting…' : 'Disconnect Arduino'}</button>
          ) : (
            <button type="button" onClick={handleConnect} disabled={busy || !serialSupported} className="h-10 rounded-md bg-[#38BDF8] px-4 text-sm font-semibold text-[#0B1120] disabled:opacity-50">{busy || hardware.connectionStatus === 'Connecting' ? 'Connecting…' : 'Connect Arduino'}</button>
          )}
          <span className="text-xs text-[#94A3B8]">Select the Arduino in the browser prompt · 9600 baud</span>
        </div>
        {!serialSupported && <div role="status" className="mt-3 rounded-md border border-[#F59E0B]/30 bg-[#F59E0B]/10 p-3 text-xs text-[#FBBF24]">Web Serial requires Chrome or Edge in a secure context (HTTPS or localhost). Open this page in a supported browser to connect.</div>}
        {connectionError && <div role="alert" className="mt-3 rounded-md border border-[#EF4444]/30 bg-[#EF4444]/10 p-3 text-xs text-[#FCA5A5]">{connectionError}</div>}
        <div className="mt-3 text-xs text-[#64748B]">Connect directly from this browser. Close the Arduino IDE Serial Monitor before connecting; only one application can use the COM port at a time.</div>
      </section>

      <section className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-4">
        <div className={`${PANEL} p-4`}>
          <div className="flex items-center justify-between text-xs text-[#94A3B8]"><span>LDR reading</span><Activity size={15} className="text-[#38BDF8]" /></div>
          <div className="mt-2 text-3xl font-semibold tabular-nums">{hardware.sensorOnline ? hardware.ldrValue : '—'}<span className="ml-2 text-sm font-normal text-[#94A3B8]">/ 1</span></div>
          <div className="mt-1 text-xs text-[#64748B]">{hardware.sensorOnline ? 'Live Arduino input' : 'No live sensor data'}</div>
        </div>
        <div className={`${PANEL} p-4`}>
          <div className="text-xs text-[#94A3B8]">Ambient condition</div>
          <div className="mt-2 flex items-center gap-2 text-xl font-semibold">{hardware.sensorOnline && hardware.isDark ? <Moon size={19} className="text-[#38BDF8]" /> : <Sun size={19} className="text-[#F59E0B]" />}{hardware.sensorOnline ? (hardware.isDark ? 'Darkness detected' : 'Daylight detected') : 'Awaiting sensor'}</div>
          <div className="mt-1 text-xs text-[#64748B]">{hardware.sensorOnline ? `LDR ${hardware.ldrValue} · LED ${hardware.ledState}` : 'Physical LDR proposition D'}</div>
        </div>
        <div className={`${PANEL} p-4`}>
          <div className="text-xs text-[#94A3B8]">Sensor communication</div>
          <div className="mt-2 flex items-center gap-2 text-xl font-semibold">{hardware.sensorOnline ? <Wifi size={18} className="text-[#22C55E]" /> : <WifiOff size={18} className="text-[#F59E0B]" />}{hardware.sensorOnline ? 'Live' : hardware.sensorCommunication}</div>
          <div className="mt-1 text-xs text-[#64748B]">{hardware.selectedPort || 'No port selected'}</div>
        </div>
        <div className={`${PANEL} p-4`}>
          <div className="text-xs text-[#94A3B8]">Last received</div>
          <div className="mt-2 flex items-center gap-2 text-sm font-medium"><Clock3 size={16} className="text-[#38BDF8]" />{hardware.lastUpdated ? new Date(hardware.lastUpdated).toLocaleString() : 'No message received'}</div>
          <div className="mt-1 text-xs text-[#64748B]">{hardware.sensorOnline ? 'Current data stream' : 'Last value is not live'}</div>
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-[minmax(0,1.5fr)_minmax(280px,0.8fr)]">
        <div className={`${PANEL} p-5`}>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2"><div><h2 className="font-semibold">Live LDR history</h2><p className="mt-1 text-xs text-[#94A3B8]">Digital readings received from the selected Arduino · latest {hardwareReadings.length} samples</p></div><span className="text-xs text-[#64748B]">Values: 0 or 1</span></div>
          <div className="h-64 w-full">
            {chartData.length ? <ResponsiveContainer width="100%" height="100%"><AreaChart data={chartData} margin={{ top: 8, right: 12, bottom: 0, left: -12 }}>
              <defs><linearGradient id="ldrFill" x1="0" y1="0" x2="0" y2="1"><stop offset="0%" stopColor="#38BDF8" stopOpacity={0.24} /><stop offset="100%" stopColor="#38BDF8" stopOpacity={0} /></linearGradient></defs>
              <CartesianGrid stroke="#263449" strokeDasharray="3 3" vertical={false} />
              <XAxis dataKey="time" minTickGap={32} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={{ stroke: '#263449' }} tickLine={false} />
              <YAxis domain={[0, 1]} ticks={[0, 1]} tick={{ fill: '#94A3B8', fontSize: 10 }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ background: '#0F172A', border: '1px solid #263449', borderRadius: 6, color: '#F1F5F9', fontSize: 12 }} labelStyle={{ color: '#94A3B8' }} />
              <Area type="monotone" dataKey="ldrValue" name="LDR reading" stroke="#38BDF8" strokeWidth={2} fill="url(#ldrFill)" isAnimationActive={false} dot={false} />
            </AreaChart></ResponsiveContainer> : <div className="flex h-full flex-col items-center justify-center gap-2 text-sm text-[#94A3B8]"><Activity size={22} className="text-[#475569]" />No Arduino readings received yet.</div>}
          </div>
        </div>

        <div className={`${PANEL} p-5`}>
          <div className="flex items-center justify-between"><div><h2 className="font-semibold">Physical LED</h2><p className="mt-1 text-xs text-[#94A3B8]">State reported by Arduino firmware</p></div><Lightbulb size={18} className={hardware.sensorOnline && hardware.ledState === 'ON' ? 'text-[#F59E0B]' : 'text-[#64748B]'} /></div>
          <div className="my-7 flex h-36 items-center justify-center rounded-lg border border-[#263449] bg-[#0F172A]">
            <div className={`h-14 w-14 rounded-full border-4 transition-colors duration-300 ${hardware.sensorOnline && hardware.ledState === 'ON' ? 'border-amber-200 bg-amber-300 shadow-[0_0_18px_5px_rgba(245,158,11,0.45)]' : 'border-slate-600 bg-slate-700'}`} aria-label={hardware.sensorOnline ? `Physical LED ${hardware.ledState}` : 'LED status unavailable'} />
          </div>
          <div className={`flex items-center justify-between border-t border-[#263449] pt-4 text-sm ${hardware.sensorOnline && hardware.ledState === 'ON' ? 'text-[#F59E0B]' : 'text-[#94A3B8]'}`}><span>Arduino-reported output</span><strong>{hardware.sensorOnline ? hardware.ledState : 'UNKNOWN'}</strong></div>
          {!hardware.sensorOnline && <p className="mt-3 flex items-start gap-2 text-xs text-[#F59E0B]"><AlertTriangle size={14} className="mt-0.5 shrink-0" />LED state is retained as historical data and is not presented as live.</p>}
        </div>
      </section>

      <section className="grid grid-cols-1 gap-4 xl:grid-cols-2">
        <div className={`${PANEL} p-5`}>
          <div className="mb-3 flex items-center justify-between"><div><h2 className="font-semibold">Physical input to logic engine</h2><p className="mt-1 text-xs text-[#94A3B8]">Single-pole interpretation using live LDR value for D; other propositions are false.</p></div><span className="rounded border border-[#263449] px-2 py-1 text-[10px] uppercase tracking-wider text-[#94A3B8]">Hardware source</span></div>
          {physicalDecision ? <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-[#263449] bg-[#0F172A] p-4"><div><div className="text-xs text-[#94A3B8]">D = {hardware.isDark ? 'TRUE' : 'FALSE'} · source: Arduino LDR</div><div className="mt-1 text-lg font-semibold">{physicalDecision.level} · {physicalDecision.brightness}%</div></div><div className="text-right"><div className="text-sm font-medium text-[#38BDF8]">{physicalDecision.ruleText}</div><div className="mt-1 text-xs text-[#94A3B8]">{physicalDecision.premise} matched</div></div></div> : <div className="rounded-md border border-[#263449] bg-[#0F172A] p-4 text-sm text-[#94A3B8]">Connect the Arduino and receive a valid reading to evaluate hardware-sourced D.</div>}
          <p className="mt-3 text-xs text-[#64748B]">This is an explanation of the physical sensor input. Arduino continues to control its LED independently; this page does not send output commands.</p>
        </div>
        <div className={`${PANEL} p-5`}>
          <h2 className="mb-3 font-semibold">Hardware event log</h2>
          <div className="max-h-64 space-y-2 overflow-y-auto">
            {hardwareLogs.length ? [...hardwareLogs].reverse().slice(0, 30).map((log, index) => <div key={`${log.id || log.createdAt}-${index}`} className="flex gap-3 border-b border-[#263449] pb-2 last:border-0"><span className="w-20 shrink-0 font-mono text-[10px] text-[#64748B]">{new Date(log.createdAt).toLocaleTimeString()}</span><div className="min-w-0"><div className="text-[10px] font-semibold uppercase tracking-wide text-[#38BDF8]">{log.eventType.replaceAll('_', ' ')}</div><div className="text-xs text-[#CBD5E1]">{log.description}</div></div></div>) : <div className="py-8 text-center text-sm text-[#94A3B8]">No hardware events recorded.</div>}
          </div>
        </div>
      </section>
    </div>
  );
}
