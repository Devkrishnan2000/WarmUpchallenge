import { useState } from "react";
import apiClient from "../api/client";

/**
 * EmergencyButton Component
 * 
 * Floating Emergency Button (bottom-right fixed position) that triggers an Emergency Assistance modal.
 * Can be controlled internally or via parent state (e.g. ChatPage).
 * 
 * @param {Object} props
 * @param {string} [props.lastUserMessage] - Text of the latest user message from chat state
 * @param {boolean} [props.isOpen] - Controlled modal visibility state
 * @param {Function} [props.onClose] - Callback when modal is closed
 * @param {Function} [props.onOpen] - Callback when modal is opened
 */
export default function EmergencyButton({
  lastUserMessage = "",
  isOpen: externalIsOpen,
  onClose: externalOnClose,
  onOpen: externalOnOpen,
}) {
  const [internalIsOpen, setInternalIsOpen] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [emergencyPlan, setEmergencyPlan] = useState(null);
  const [error, setError] = useState(null);

  const isModalOpen =
    externalIsOpen !== undefined ? externalIsOpen : internalIsOpen;

  const handleOpenModal = () => {
    if (externalOnOpen) {
      externalOnOpen();
    }
    setInternalIsOpen(true);
    setError(null);
  };

  const handleCloseModal = () => {
    if (externalOnClose) {
      externalOnClose();
    }
    setInternalIsOpen(false);
  };

  const handleGeneratePlan = async () => {
    setIsLoading(true);
    setError(null);

    const messagePayload =
      lastUserMessage && lastUserMessage.trim()
        ? lastUserMessage.trim()
        : "I need immediate emergency coping support and assistance.";

    try {
      const response = await apiClient.post("/api/emergency", {
        message: messagePayload,
      });

      if (response.data?.success && response.data?.plan) {
        setEmergencyPlan(response.data.plan);
      } else {
        setError(
          response.data?.error || "Failed to generate emergency coping plan."
        );
      }
    } catch (err) {
      const errorMsg =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unable to generate emergency coping plan. Please try again.";
      setError(errorMsg);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      {/* Floating Emergency Button */}
      <button
        onClick={handleOpenModal}
        type="button"
        aria-label="Emergency Assistance"
        className="fixed bottom-6 right-6 z-50 flex h-14 w-14 animate-pulse items-center justify-center rounded-full bg-red-600 text-2xl text-white shadow-2xl shadow-red-950/80 transition-all hover:scale-105 hover:bg-red-500 active:scale-95 border-2 border-red-400/50"
      >
        🚨
      </button>

      {/* Emergency Assistance Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-sm">
          <div className="relative w-full max-w-lg rounded-2xl border border-red-800/60 bg-slate-900 p-6 shadow-2xl text-slate-100 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <h2 className="text-xl font-bold text-red-400 flex items-center gap-2">
                <span>🚨</span>
                <span>Emergency Assistance</span>
              </h2>
              <button
                onClick={handleCloseModal}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-800 hover:text-white transition"
              >
                ✕
              </button>
            </div>

            {/* Modal Subtext */}
            <div className="mt-4">
              <p className="text-base font-semibold text-white">
                You are not alone.
              </p>
              <p className="mt-1 text-sm text-slate-400">
                Choose an option below.
              </p>
            </div>

            {/* Primary Action Button */}
            <div className="mt-5">
              <button
                onClick={handleGeneratePlan}
                disabled={isLoading}
                className="w-full flex items-center justify-center gap-2 rounded-xl bg-red-600 px-5 py-3 text-sm font-bold text-white shadow-lg transition hover:bg-red-500 disabled:opacity-50 active:scale-[0.99]"
              >
                {isLoading ? (
                  <>
                    <svg
                      className="h-5 w-5 animate-spin text-white"
                      xmlns="http://www.w3.org/2000/svg"
                      fill="none"
                      viewBox="0 0 24 24"
                    >
                      <circle
                        className="opacity-25"
                        cx="12"
                        cy="12"
                        r="10"
                        stroke="currentColor"
                        strokeWidth="4"
                      ></circle>
                      <path
                        className="opacity-75"
                        fill="currentColor"
                        d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                      ></path>
                    </svg>
                    <span>Generating Emergency Coping Plan...</span>
                  </>
                ) : (
                  <span>Generate Emergency Coping Plan</span>
                )}
              </button>
            </div>

            {/* Error Banner */}
            {error && (
              <div className="mt-4 rounded-xl border border-red-500/40 bg-red-950/60 p-3 text-xs text-red-200">
                {error}
              </div>
            )}

            {/* Response Card for Emergency Plan */}
            {emergencyPlan && (
              <div className="mt-5 rounded-xl border border-red-500/50 bg-red-950/30 p-4 shadow-inner">
                <div className="flex items-center gap-2 font-bold text-red-300 text-xs uppercase tracking-wider mb-2">
                  <span>📋</span>
                  <span>Personalized Emergency Coping Plan</span>
                </div>
                <p className="text-sm leading-relaxed text-slate-200 whitespace-pre-wrap">
                  {emergencyPlan}
                </p>
              </div>
            )}

            {/* Additional Placeholder Emergency Action Buttons */}
            <div className="mt-6 space-y-2.5 border-t border-slate-800 pt-5">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                Emergency Resources
              </p>
              <button
                type="button"
                onClick={() => window.open("tel:988", "_self")}
                className="w-full flex items-center justify-start gap-3 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition"
              >
                <span className="text-base">📞</span>
                <span>Call Trusted Contact</span>
              </button>
              <button
                type="button"
                className="w-full flex items-center justify-start gap-3 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition"
              >
                <span className="text-base">🏥</span>
                <span>Find Nearby Rehab Centers</span>
              </button>
              <button
                type="button"
                onClick={() => window.open("tel:988", "_self")}
                className="w-full flex items-center justify-start gap-3 rounded-xl border border-slate-700 bg-slate-800/80 px-4 py-2.5 text-xs font-medium text-slate-200 hover:border-slate-600 hover:bg-slate-800 transition"
              >
                <span className="text-base">☎</span>
                <span>Emergency Helplines</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
