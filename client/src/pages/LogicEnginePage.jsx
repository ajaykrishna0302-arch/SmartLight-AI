import React, { useState } from 'react';
import { Binary, ShieldCheck } from 'lucide-react';
import { RULES, PROPOSITIONS_METADATA, evaluateSinglePole } from '../logic/engine';
import { useSmartLight } from '../context/SmartLightContext';

export default function LogicEnginePage() {
  const { hardware } = useSmartLight();
  const [useHardwareDarkness, setUseHardwareDarkness] = useState(false);
  const [testProps, setTestProps] = useState({
    D: true,
    M: false,
    R: false,
    P: false,
    E: false,
    F: false,
    N: false,
    NF: false,
  });

  const logicProps = { ...testProps, D: useHardwareDarkness && hardware.sensorOnline ? hardware.isDark : testProps.D };
  const decision = evaluateSinglePole(logicProps);

  return (
    <div className="space-y-6">
      <div className="bg-[#151F30] border border-slate-800 rounded-2xl p-5">
        <h1 className="text-xl font-bold text-white flex items-center gap-2">
          <Binary className="w-5 h-5 text-[#38BDF8]" />
          Propositional Logic Engine
        </h1>
        <p className="text-xs text-[#94A3B8] mt-1">
          Sequential priority evaluation of the 7 formal propositional rules (R1 → R7).
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-7 space-y-3">
          {RULES.map((rule) => {
            const active = decision.ruleId === rule.id;
            return (
              <div
                key={rule.id}
                className={`p-4 rounded-xl border transition ${
                  active ? 'bg-[#38BDF8]/10 border-[#38BDF8]' : 'bg-[#151F30] border-slate-800'
                }`}
              >
                <div className="flex items-center justify-between font-mono text-sm font-bold text-white">
                  <span>{rule.ruleText}</span>
                  <span className="text-xs px-2 py-0.5 rounded bg-[#101827] text-[#38BDF8]">
                    Priority {rule.priority}
                  </span>
                </div>
                <p className="text-xs text-[#94A3B8] mt-1.5">{rule.description}</p>
              </div>
            );
          })}
        </div>

        <div className="lg:col-span-5">
          <div className="rounded-2xl bg-[#151F30] border border-slate-800 p-5 space-y-4 sticky top-20">
            <h3 className="text-sm font-bold text-white flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#22C55E]" />
              Interactive Truth-Value Sandbox
            </h3>

            <label className="flex cursor-pointer items-start gap-2 rounded-lg border border-[#263449] bg-[#0F172A] p-3 text-xs">
              <input type="checkbox" checked={useHardwareDarkness} onChange={(event) => setUseHardwareDarkness(event.target.checked)} className="mt-0.5 accent-sky-400" />
              <span><span className="block font-semibold text-white">Use Arduino LDR for D</span><span className="mt-0.5 block text-[#94A3B8]">{hardware.sensorOnline ? `Physical source live · D=${hardware.isDark ? 1 : 0} · LDR ${hardware.ldrValue}` : `Physical source unavailable · D=${testProps.D ? 1 : 0} is still the simulation input.`}</span></span>
            </label>

            <div className="grid grid-cols-2 gap-2">
              {Object.keys(testProps).map((sym) => (
                <button
                  key={sym}
                  onClick={() => setTestProps((p) => ({ ...p, [sym]: !p[sym] }))}
                  disabled={sym === 'D' && useHardwareDarkness && hardware.sensorOnline}
                  aria-pressed={testProps[sym]}
                  aria-label={`${sym}: ${PROPOSITIONS_METADATA[sym].name}, ${testProps[sym] ? 'true' : 'false'}`}
                  className={`p-2.5 rounded-xl border text-left font-mono text-xs cursor-pointer transition ${
                    logicProps[sym]
                      ? 'bg-[#38BDF8]/15 border-[#38BDF8] text-white'
                      : 'bg-[#101827] border-slate-800 text-[#94A3B8]'
                  }`}
                >
                  <div className="flex justify-between font-bold">
                    <span>{sym}</span>
                    <span>{logicProps[sym] ? '1' : '0'}{sym === 'D' && useHardwareDarkness && hardware.sensorOnline ? ' · Arduino' : ''}</span>
                  </div>
                  <div className="text-[10px] truncate mt-0.5">{PROPOSITIONS_METADATA[sym].name}</div>
                </button>
              ))}
            </div>

            <div className="p-4 rounded-xl bg-[#101827] border border-slate-800 font-mono">
              <div className="text-xs text-[#94A3B8]">Evaluated Output</div>
              <div className="text-2xl font-extrabold text-[#38BDF8] mt-1">
                {decision.level} ({decision.brightness}%)
              </div>
              <div className="text-xs text-white mt-1">Triggered: {decision.ruleText}</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
