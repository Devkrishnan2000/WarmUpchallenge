import { useState, useEffect } from "react";

/**
 * EmergencyBanner Component
 * 
 * Reusable full-width emergency banner triggered when risk level is EMERGENCY.
 * Provides direct crisis action buttons and recommended intervention guidance.
 * 
 * @param {Object} props
 * @param {Object} props.risk - Risk metadata object returned from backend
 * @param {Function} [props.onContinue] - Optional callback when 'Continue Chat' is clicked
 * @param {Function} [props.onEmergencyCall] - Optional callback when 'Emergency' button is clicked
 * @param {string} [props.className] - Additional Tailwind CSS classes
 */
export default function EmergencyBanner({
  risk,
  onContinue,
  onEmergencyCall,
  className = "",
}) {
  const [dismissed, setDismissed] = useState(false);

  useEffect(() => {
    // Reset dismissal if a new risk payload is passed
    setDismissed(false);
  }, [risk]);

  if (!risk || dismissed) return null;

  const isEmergency =
    risk.emergency === true ||
    (risk.risk || risk.risk_level || "").toUpperCase() === "EMERGENCY";

  if (!isEmergency) return null;

  const recommendedAction =
    risk.recommended_action ||
    "Immediate professional crisis intervention or emergency support is strongly advised.";

  const crisisMessage =
    risk.crisis_message ||
    "Immediate help is available. If you or someone you know is in crisis, please seek immediate assistance.";

  const handleEmergencyClick = () => {
    if (onEmergencyCall) {
      onEmergencyCall();
    } else {
      window.open("tel:988", "_self");
    }
  };

  const handleContinueClick = () => {
    setDismissed(true);
    if (onContinue) {
      onContinue();
    }
  };

  return (
    <div
      className={`w-full border-b border-red-600/80 bg-red-950/95 text-red-100 shadow-2xl backdrop-blur-md transition-all ${className}`}
      role="alert"
    >
      <div className="mx-auto flex max-w-5xl flex-col gap-4 p-4 sm:p-5 md:flex-row md:items-center md:justify-between">
        {/* Header & Risk Info */}
        <div className="flex flex-1 items-start gap-3.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-red-600/30 text-2xl animate-pulse">
            🚨
          </div>
          <div className="space-y-1">
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-base font-extrabold uppercase tracking-wide text-red-100 sm:text-lg">
                High Risk Detected
              </h2>
              <span className="rounded-full bg-red-600 px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white shadow-sm">
                Emergency Alert
              </span>
            </div>
            <p className="text-xs text-red-200/90 sm:text-sm">{crisisMessage}</p>
            {recommendedAction && (
              <div className="mt-1.5 rounded-lg bg-red-900/40 p-2 text-xs text-red-200">
                <span className="font-semibold text-white">Recommended Action: </span>
                <span>{recommendedAction}</span>
              </div>
            )}
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex shrink-0 flex-wrap items-center gap-2.5 sm:gap-3">
          <button
            onClick={handleEmergencyClick}
            type="button"
            className="flex items-center gap-2 rounded-xl bg-red-600 px-4 py-2.5 text-xs font-bold text-white shadow-lg transition hover:bg-red-500 active:scale-95 sm:text-sm"
          >
            <span>📞</span>
            <span>Emergency (Call 988)</span>
          </button>
          <button
            onClick={handleContinueClick}
            type="button"
            className="rounded-xl border border-red-500/50 bg-red-900/50 px-4 py-2.5 text-xs font-semibold text-red-200 transition hover:bg-red-900/90 hover:text-white active:scale-95 sm:text-sm"
          >
            Continue Chat
          </button>
        </div>
      </div>
    </div>
  );
}
