export const PROPOSITIONS_METADATA = {
  D: { symbol: 'D', name: 'It is dark', description: 'Ambient illumination below threshold (< 50 lux)', type: 'environmental' },
  M: { symbol: 'M', name: 'Vehicle near pole', description: 'Motion sensor at this pole detects a vehicle', type: 'sensory' },
  R: { symbol: 'R', name: 'Rain or fog present', description: 'Weather sensor detects reduced visibility', type: 'environmental' },
  P: { symbol: 'P', name: 'Peak hours', description: 'Metropolitan rush-hour window (18:00 - 21:30)', type: 'temporal' },
  E: { symbol: 'E', name: 'Emergency situation', description: 'Emergency corridor override requiring 100% light', type: 'priority' },
  F: { symbol: 'F', name: 'Lamp fault', description: 'Hardware fault / burnout detected on this pole', type: 'diagnostic' },
  N: { symbol: 'N', name: 'Vehicle at neighbour', description: 'Derived: Motion at Pole i-1 or Pole i+1', type: 'derived' },
  NF: { symbol: 'NF', name: 'Neighbour has fault', description: 'Derived: Fault at Pole i-1 or Pole i+1', type: 'derived' },
};

export const RULES = [
  {
    id: 'R1',
    ruleText: 'R1: E → HIGH',
    premise: 'E',
    consequence: 'HIGH (100%)',
    priority: 1,
    description: 'Emergency override has highest priority; ensures maximum roadway visibility.',
    evaluate: (p) => Boolean(p.E),
    result: { brightness: 100, level: 'HIGH' },
  },
  {
    id: 'R2',
    ruleText: 'R2: F → OFF + Alert',
    premise: 'F',
    consequence: 'OFF (0%) + Alert',
    priority: 2,
    description: 'Fault isolation turns off the faulty pole and triggers automated maintenance alert.',
    evaluate: (p) => Boolean(p.F),
    result: { brightness: 0, level: 'OFF', alert: true },
  },
  {
    id: 'R3',
    ruleText: 'R3: ¬D → OFF',
    premise: '¬D',
    consequence: 'OFF (0%)',
    priority: 3,
    description: 'Daylight conservation turns off all poles when natural light is sufficient.',
    evaluate: (p) => !p.D,
    result: { brightness: 0, level: 'OFF' },
  },
  {
    id: 'R4',
    ruleText: 'R4: D ∧ (M ∨ R ∨ NF) → HIGH',
    premise: 'D ∧ (M ∨ R ∨ NF)',
    consequence: 'HIGH (100%)',
    priority: 4,
    description: 'Full illumination when dark AND (vehicle present OR rain/fog OR compensating for neighbour fault).',
    evaluate: (p) => Boolean(p.D && (p.M || p.R || p.NF)),
    result: { brightness: 100, level: 'HIGH' },
  },
  {
    id: 'R5',
    ruleText: 'R5: D ∧ N ∧ ¬M → MEDIUM',
    premise: 'D ∧ N ∧ ¬M',
    consequence: 'MEDIUM (70%)',
    priority: 5,
    description: 'Anticipatory glow prepares illumination ahead of incoming vehicles at neighbouring poles.',
    evaluate: (p) => Boolean(p.D && p.N && !p.M),
    result: { brightness: 70, level: 'MEDIUM' },
  },
  {
    id: 'R6',
    ruleText: 'R6: D ∧ P → MEDIUM',
    premise: 'D ∧ P',
    consequence: 'MEDIUM (70%)',
    priority: 6,
    description: 'Moderate baseline illumination during metropolitan peak commuting hours.',
    evaluate: (p) => Boolean(p.D && p.P),
    result: { brightness: 70, level: 'MEDIUM' },
  },
  {
    id: 'R7',
    ruleText: 'R7: D → DIM',
    premise: 'D',
    consequence: 'DIM (30%)',
    priority: 7,
    description: 'Default night-time energy conservation baseline at 30% power.',
    evaluate: (p) => Boolean(p.D),
    result: { brightness: 30, level: 'DIM' },
  },
];

export function evaluateSinglePole(props) {
  // A failed luminaire must remain isolated, including during an emergency.
  const orderedRules = props.F ? [RULES[1], ...RULES.filter((rule) => rule.id !== 'R2')] : RULES;
  for (const rule of orderedRules) {
    if (rule.evaluate(props)) {
      return {
        ruleId: rule.id,
        ruleText: rule.ruleText,
        premise: rule.premise,
        consequence: rule.consequence,
        brightness: rule.result.brightness,
        level: rule.result.level,
        alertRequired: Boolean(rule.result.alert),
      };
    }
  }
  return {
    ruleId: 'R3',
    ruleText: 'R3: ¬D → OFF',
    premise: '¬D',
    consequence: 'OFF (0%)',
    brightness: 0,
    level: 'OFF',
    alertRequired: false,
  };
}

export function evaluateAllPoles(poles, globalEnv) {
  const n = poles.length;
  return poles.map((pole, idx) => {
    const N = (idx > 0 && Boolean(poles[idx - 1].M)) || (idx < n - 1 && Boolean(poles[idx + 1].M));
    const NF = (idx > 0 && Boolean(poles[idx - 1].F)) || (idx < n - 1 && Boolean(poles[idx + 1].F));

    const propositions = {
      D: Boolean(globalEnv.isDark),
      M: Boolean(pole.M),
      R: Boolean(globalEnv.isRaining),
      P: Boolean(globalEnv.isPeakHours),
      E: Boolean(globalEnv.isEmergency),
      F: Boolean(pole.F),
      N,
      NF,
    };

    const decision = evaluateSinglePole(propositions);

    return {
      ...pole,
      propositions,
      decision,
      isCompensating: !propositions.F && propositions.NF && propositions.D,
      lastUpdated: new Date().toLocaleTimeString(),
    };
  });
}
