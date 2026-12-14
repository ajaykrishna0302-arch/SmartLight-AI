import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  Zap,
  ShieldCheck,
  AlertTriangle,
  ArrowRight,
  Binary,
  Mail,
  Database,
  Server,
  Code2,
  Lightbulb,
  CheckCircle2,
  Activity,
  Layers,
  TrendingDown,
  Wrench,
} from 'lucide-react';

const HERO_POLES = [
  { id: '01', level: 'DIM', pct: 30, color: '#F59E0B', glow: 'rgba(245, 158, 11, 0.35)' },
  { id: '02', level: 'MEDIUM', pct: 70, color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.45)' },
  { id: '03', level: 'HIGH', pct: 100, color: '#38BDF8', glow: 'rgba(56, 189, 248, 0.75)' },
  { id: '04', level: 'OFF', pct: 0, color: '#EF4444', glow: 'rgba(239, 68, 68, 0.25)' },
  { id: '05', level: 'HIGH', pct: 100, color: '#22C55E', glow: 'rgba(34, 197, 94, 0.65)' },
];

const WORKFLOW_STEPS = [
  { title: 'Simulated Sensor Input', desc: 'Virtual LDR, PIR motion, rain/fog, peak clock, and fault shunt signals.' },
  { title: 'Propositional Formulation', desc: 'Inputs mapped to atomic propositions: D, M, R, P, E, F, N, NF.' },
  { title: 'Rule Evaluation', desc: 'Sequential priority evaluation from R1 (Emergency) through R7 (Night DIM).' },
  { title: 'Brightness Decision', desc: 'Deterministic output assigned: OFF (0%), DIM (30%), MEDIUM (70%), HIGH (100%).' },
  { title: 'Fault Handling', desc: 'Faulty pole isolated OFF; neighbouring poles immediately elevated to HIGH.' },
  { title: 'Alert & Fault Logging', desc: 'Timestamped incident stored in SQLite & email alert sent via Nodemailer.' },
];

const FEATURES = [
  { icon: Lightbulb, title: 'Intelligent Brightness Control', desc: 'Dynamically scales luminaire power between 0%, 30%, 70%, and 100%.' },
  { icon: Binary, title: 'Seven-Rule Logical Engine', desc: 'Transparent, auditable propositional logic with strict priority ordering.' },
  { icon: Layers, title: 'Five-Pole Simulation', desc: 'Interactive smart-city roadway visualizing real-time lamp intensities.' },
  { icon: AlertTriangle, title: 'Automatic Fault Detection', desc: 'Instantaneous isolation of failed lamps (Rule R2: F → OFF).' },
  { icon: ShieldCheck, title: 'Neighbour Compensation', desc: 'Adjacent poles boost to 100% HIGH to eliminate unsafe dark gaps.' },
  { icon: Mail, title: 'Email Notifications', desc: 'Automated maintenance team alerts dispatched via Nodemailer.' },
  { icon: Database, title: 'Fault History', desc: 'Persistent timestamped incident records stored in SQLite.' },
  { icon: TrendingDown, title: 'Energy Monitoring', desc: 'Real-time wattage tracking and savings analytics vs. legacy grids.' },
];

const TECH_STACK = [
  { name: 'React.js', role: 'Component UI & State', icon: Code2 },
  { name: 'Tailwind CSS', role: 'Utility-First Styling', icon: Layers },
  { name: 'Node.js', role: 'Runtime Environment', icon: Server },
  { name: 'Express.js', role: 'REST API Architecture', icon: Activity },
  { name: 'SQLite', role: 'Persistent Fault Storage', icon: Database },
  { name: 'Nodemailer', role: 'Automated Email Alerts', icon: Mail },
  { name: 'Propositional Logic', role: 'Discrete Math Engine', icon: Binary },
];

export default function LandingPage() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen bg-[#080D18] text-[#F8FAFC]">
      {/* Sticky Navigation Bar */}
      <nav className="sticky top-0 z-50 border-b border-slate-800/80 bg-[#080D18]/90 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <a href="#home" className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#38BDF8] to-blue-600 flex items-center justify-center shadow-lg shadow-[#38BDF8]/20">
              <Zap className="w-5 h-5 text-white" />
            </div>
            <span className="font-bold text-lg tracking-tight text-white">
              SmartLight <span className="text-[#38BDF8]">AI</span>
            </span>
          </a>

          <div className="hidden md:flex items-center gap-7 text-sm text-[#94A3B8]">
            <a href="#home" className="hover:text-[#38BDF8] transition">Home</a>
            <a href="#about" className="hover:text-[#38BDF8] transition">About</a>
            <a href="#how-it-works" className="hover:text-[#38BDF8] transition">How It Works</a>
            <a href="#features" className="hover:text-[#38BDF8] transition">Features</a>
            <a href="#technology" className="hover:text-[#38BDF8] transition">Technology</a>
            <a href="#contact" className="hover:text-[#38BDF8] transition">Contact</a>
          </div>

          <button
            onClick={() => navigate('/dashboard')}
            className="px-4 py-2 rounded-xl bg-[#38BDF8] hover:bg-sky-400 text-[#080D18] font-bold text-sm transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-[#38BDF8]/20"
          >
            Launch Dashboard
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section id="home" className="relative pt-16 pb-24 px-6 overflow-hidden">
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top,_var(--tw-gradient-stops))] from-[#38BDF8]/10 via-transparent to-transparent pointer-events-none" />
        <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="lg:col-span-6 space-y-6"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#151F30] border border-[#38BDF8]/30 text-xs font-mono text-[#38BDF8]">
              <span className="w-2 h-2 rounded-full bg-[#22C55E] animate-pulse" />
              Academic Capstone • Discrete Mathematics & IoT
            </div>

            <h1 className="text-4xl sm:text-5xl font-extrabold tracking-tight text-white leading-tight">
              Intelligent Street Lighting.{' '}
              <span className="text-[#38BDF8]">Powered by Logic.</span>
            </h1>

            <p className="text-lg font-semibold text-slate-200">
              A Rule-Based Smart Street Lighting Control System Using Propositional Logic.
            </p>

            <p className="text-sm text-[#94A3B8] leading-relaxed max-w-xl">
              An intelligent lighting simulation that adapts to traffic, environmental conditions and
              emergencies while improving energy efficiency and fault response.
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={() => navigate('/dashboard')}
                className="px-6 py-3 rounded-xl bg-[#38BDF8] hover:bg-sky-400 text-[#080D18] font-bold text-sm transition flex items-center gap-2 cursor-pointer shadow-lg shadow-[#38BDF8]/25"
              >
                Explore Dashboard
                <ArrowRight className="w-4 h-4" />
              </button>
              <a
                href="#how-it-works"
                className="px-6 py-3 rounded-xl bg-[#151F30] hover:bg-[#1e2c44] border border-slate-700 text-white font-semibold text-sm transition"
              >
                Discover How It Works
              </a>
            </div>
          </motion.div>

          {/* 5-Pole Smart City Night Illustration */}
          <motion.div
            initial={{ opacity: 0, scale: 0.97 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.6 }}
            className="lg:col-span-6"
          >
            <div className="rounded-2xl bg-[#101827] border border-slate-800 p-6 shadow-2xl relative overflow-hidden">
              <div className="flex items-center justify-between mb-6 text-xs font-mono text-[#94A3B8]">
                <span>LIVE 5-POLE NIGHT SIMULATION PREVIEW</span>
                <span className="text-[#22C55E]">● RULE ENGINE ACTIVE</span>
              </div>

              <div className="h-64 rounded-xl bg-gradient-to-b from-[#060A14] to-[#0F172A] border border-slate-800/80 relative flex items-end justify-between px-6 pb-10 overflow-hidden">
                {HERO_POLES.map((pole) => (
                  <div key={pole.id} className="flex flex-col items-center relative z-10 w-1/5">
                    {/* Light Cone */}
                    {pole.pct > 0 && (
                      <div
                        className="absolute top-6 w-24 h-36 pointer-events-none transition-all duration-700"
                        style={{
                          background: `radial-gradient(ellipse at top, ${pole.glow} 0%, transparent 75%)`,
                          clipPath: 'polygon(50% 0%, 5% 100%, 95% 100%)',
                        }}
                      />
                    )}
                    {/* Lamp Head */}
                    <div
                      className="w-4 h-4 rounded-full border border-white/20 mb-1 transition-all"
                      style={{
                        backgroundColor: pole.pct === 0 ? '#EF4444' : pole.color,
                        boxShadow: pole.pct > 0 ? `0 0 18px ${pole.color}` : '0 0 10px rgba(239,68,68,0.6)',
                      }}
                    />
                    {/* Pole Mast */}
                    <div className="w-1.5 h-28 bg-slate-600 rounded-t" />
                    {/* Label */}
                    <div className="mt-2 text-center font-mono">
                      <div className="text-[10px] text-white font-bold">P{pole.id}</div>
                      <div className="text-[9px]" style={{ color: pole.color }}>
                        {pole.level} ({pole.pct}%)
                      </div>
                    </div>
                  </div>
                ))}
                {/* Roadway */}
                <div className="absolute bottom-0 left-0 right-0 h-8 bg-slate-900 border-t border-slate-700 flex items-center justify-around px-4">
                  {Array.from({ length: 8 }).map((_, i) => (
                    <div key={i} className="w-6 h-0.5 bg-amber-400/60" />
                  ))}
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* About Section */}
      <section id="about" className="py-20 px-6 bg-[#101827] border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="max-w-2xl mb-12">
            <h2 className="text-3xl font-bold text-white mb-3">Why Conventional Street Lighting Fails</h2>
            <p className="text-sm text-[#94A3B8]">
              Traditional municipal lighting relies on manual switches or rigid timers, creating severe operational inefficiencies and safety hazards.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {[
              { title: 'Daylight Wastage', desc: 'Lights frequently remain ON during bright daylight hours.' },
              { title: 'High Energy Cost', desc: '100% power draw even on empty roads at midnight.' },
              { title: 'Rigid Timers', desc: 'Fixed schedules cannot adapt to rain, fog, or emergencies.' },
              { title: 'Delayed Fault Detection', desc: 'Burned-out lamps go unnoticed until citizens report them.' },
              { title: 'Unsafe Dark Gaps', desc: 'Neighbouring poles do not compensate when a lamp fails.' },
            ].map((item, idx) => (
              <div key={idx} className="p-5 rounded-xl bg-[#151F30] border border-slate-800">
                <AlertTriangle className="w-5 h-5 text-[#F59E0B] mb-3" />
                <h3 className="font-bold text-white text-sm mb-1.5">{item.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Project Objectives */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-10 text-center">Project Objectives</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {[
              '1. Automatic brightness control based on real-time conditions.',
              '2. Five-pole streetlight simulation with live visual feedback.',
              '3. Instantaneous lamp fault detection and isolation.',
              '4. Propositional logic-based deterministic decision-making.',
              '5. Neighbouring pole compensation to eliminate dark gaps.',
              '6. Automated maintenance alerts via email and SQLite logging.',
            ].map((obj, i) => (
              <div key={i} className="p-5 rounded-xl bg-[#151F30] border border-slate-800 flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-[#22C55E] flex-shrink-0 mt-0.5" />
                <span className="text-sm text-slate-200 font-medium">{obj}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="py-20 px-6 bg-[#101827] border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">How It Works</h2>
            <p className="text-sm text-[#94A3B8]">
              End-to-end deterministic pipeline from virtual sensor telemetry to automated maintenance dispatch.
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {WORKFLOW_STEPS.map((step, idx) => (
              <div key={idx} className="p-6 rounded-xl bg-[#151F30] border border-slate-800 relative">
                <span className="text-xs font-mono font-bold text-[#38BDF8] mb-2 block">
                  STEP 0{idx + 1}
                </span>
                <h3 className="text-base font-bold text-white mb-2">{step.title}</h3>
                <p className="text-xs text-[#94A3B8] leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <div className="text-center max-w-2xl mx-auto mb-14">
            <h2 className="text-3xl font-bold text-white mb-3">Platform Features</h2>
            <p className="text-sm text-[#94A3B8]">
              Engineered as a complete smart-city monitoring and control suite.
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {FEATURES.map((f, idx) => {
              const Icon = f.icon;
              return (
                <div key={idx} className="p-5 rounded-xl bg-[#151F30] border border-slate-800 hover:border-[#38BDF8]/40 transition">
                  <div className="w-10 h-10 rounded-lg bg-[#38BDF8]/10 text-[#38BDF8] flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="text-sm font-bold text-white mb-1.5">{f.title}</h3>
                  <p className="text-xs text-[#94A3B8] leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Technology Stack */}
      <section id="technology" className="py-20 px-6 bg-[#101827] border-y border-slate-800/80">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-10 text-center">Technology Stack</h2>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-7 gap-4">
            {TECH_STACK.map((t, idx) => {
              const Icon = t.icon;
              return (
                <div key={idx} className="p-4 rounded-xl bg-[#151F30] border border-slate-800 text-center flex flex-col items-center">
                  <Icon className="w-6 h-6 text-[#38BDF8] mb-2.5" />
                  <div className="text-sm font-bold text-white">{t.name}</div>
                  <div className="text-[11px] text-[#94A3B8] mt-1">{t.role}</div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Project Impact */}
      <section className="py-20 px-6">
        <div className="max-w-7xl mx-auto">
          <h2 className="text-3xl font-bold text-white mb-10 text-center">Project Impact</h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div className="p-6 rounded-xl bg-[#151F30] border border-slate-800">
              <TrendingDown className="w-7 h-7 text-[#22C55E] mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">Energy Efficiency</h3>
              <p className="text-sm text-[#94A3B8]">
                Adaptive dimming (DIM 30% / MEDIUM 70%) and daylight shutoff reduce municipal electricity consumption by up to 60%.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-[#151F30] border border-slate-800">
              <ShieldCheck className="w-7 h-7 text-[#38BDF8] mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">Public Safety</h3>
              <p className="text-sm text-[#94A3B8]">
                Emergency overrides, weather boosts, and neighbour fault compensation ensure roadways never suffer dangerous dark zones.
              </p>
            </div>
            <div className="p-6 rounded-xl bg-[#151F30] border border-slate-800">
              <Wrench className="w-7 h-7 text-[#F59E0B] mb-3" />
              <h3 className="text-lg font-bold text-white mb-2">Easier Maintenance</h3>
              <p className="text-sm text-[#94A3B8]">
                Automated SQLite fault logging and instant Nodemailer email alerts eliminate manual inspection delays.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer id="contact" className="py-12 px-6 bg-[#101827] border-t border-slate-800">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div>
            <div className="font-bold text-white text-base">
              SmartLight <span className="text-[#38BDF8]">AI</span>
            </div>
            <p className="text-xs text-[#94A3B8] mt-1">
              Development of a Rule-Based Smart Street Lighting Control System Using Propositional Logic
            </p>
            <p className="text-xs text-slate-500 mt-1">
              Academic Capstone Project • SIMATS Engineering • K Ajay (1965260063)
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-xs text-[#94A3B8]">
            <a href="#home" className="hover:text-white">Home</a>
            <a href="#about" className="hover:text-white">About</a>
            <a href="#how-it-works" className="hover:text-white">How It Works</a>
            <a href="#features" className="hover:text-white">Features</a>
            <button onClick={() => navigate('/dashboard')} className="text-[#38BDF8] font-semibold hover:underline cursor-pointer">
              Launch Dashboard
            </button>
          </div>
        </div>
      </footer>
    </div>
  );
}
