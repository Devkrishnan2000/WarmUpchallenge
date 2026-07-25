import RiskBadge from "./RiskBadge";

export default function RiskCard({ risk }) {
  if (!risk) return null;

  const level = (risk.risk || risk.risk_level || "LOW").toUpperCase();
  const confidencePercent = Math.round(
    ((risk.confidence !== undefined ? risk.confidence : risk.score) || 0) * 100
  );

  const containerStyles = {
    LOW: "border-emerald-800/40 bg-emerald-950/20 text-emerald-200/90",
    MEDIUM: "border-yellow-800/40 bg-yellow-950/20 text-yellow-200/90",
    HIGH: "border-orange-800/50 bg-orange-950/30 text-orange-200/90",
    EMERGENCY: "border-red-700/60 bg-red-950/40 text-red-100",
  };

  const currentStyle = containerStyles[level] || containerStyles.LOW;

  return (
    <div
      className={`mb-2.5 w-full rounded-xl border p-3.5 text-xs shadow-sm backdrop-blur ${currentStyle}`}
    >
      {/* Header with Risk Badge and Confidence Percentage */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-white/10 pb-2">
        <div className="flex items-center gap-2">
          <span className="font-medium text-slate-400">Risk Level:</span>
          <RiskBadge level={level} />
        </div>
        <div className="font-mono text-slate-400">
          Confidence: <span className="font-bold text-white">{confidencePercent}%</span>
        </div>
      </div>

      {/* Reason display */}
      {risk.reason && (
        <div className="mt-2.5">
          <span className="font-semibold text-slate-300">Reason: </span>
          <span className="text-slate-200">{risk.reason}</span>
        </div>
      )}

      {/* Recommended Action display */}
      {risk.recommended_action && (
        <div className="mt-1.5">
          <span className="font-semibold text-slate-300">Recommended Action: </span>
          <span className="text-slate-200">{risk.recommended_action}</span>
        </div>
      )}

      {/* Crisis / Emergency Banner */}
      {risk.emergency && risk.crisis_message && (
        <div className="mt-3 rounded-lg border border-red-500/60 bg-red-900/60 p-3 text-xs text-white shadow-md">
          <div className="flex items-center gap-1.5 font-bold uppercase tracking-wider text-red-200">
            <span>🚨</span>
            <span>Crisis Intervention Alert</span>
          </div>
          <div className="mt-1 font-medium leading-relaxed text-red-100">
            {risk.crisis_message}
          </div>
        </div>
      )}
    </div>
  );
}
