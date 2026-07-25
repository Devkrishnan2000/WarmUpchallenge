const BADGE_CONFIG = {
  LOW: {
    label: "LOW",
    emoji: "🟢",
    classes: "bg-emerald-950/60 text-emerald-300 border-emerald-500/40",
  },
  MEDIUM: {
    label: "MEDIUM",
    emoji: "🟡",
    classes: "bg-yellow-950/60 text-yellow-300 border-yellow-500/40",
  },
  HIGH: {
    label: "HIGH",
    emoji: "🟠",
    classes: "bg-orange-950/60 text-orange-300 border-orange-500/40",
  },
  EMERGENCY: {
    label: "EMERGENCY",
    emoji: "🔴",
    classes: "bg-red-950/80 text-red-200 border-red-500/60 animate-pulse",
  },
};

export default function RiskBadge({ level }) {
  const normalizedLevel = (level || "LOW").toUpperCase();
  const config = BADGE_CONFIG[normalizedLevel] || BADGE_CONFIG.LOW;

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-bold uppercase tracking-wider ${config.classes}`}
    >
      <span>{config.emoji}</span>
      <span>{config.label}</span>
    </span>
  );
}
