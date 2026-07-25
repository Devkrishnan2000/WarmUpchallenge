import { useEffect, useRef, useState } from "react";
import { sendChatMessage } from "../api/chat";
import ChatInput from "../components/chat/ChatInput";
import MessageBubble from "../components/chat/MessageBubble";
import EmergencyBanner from "../components/emergency/EmergencyBanner";
import EmergencyButton from "../components/EmergencyButton";

function createMessage(text, sender, risk = null) {
  return {
    id: crypto.randomUUID(),
    text,
    sender,
    risk,
  };
}

export default function ChatPage() {
  const [messages, setMessages] = useState([
    createMessage(
      "You're not alone. Share what's on your mind, and let your AI recovery companion support you, one conversation at a time.",
      "assistant",
    ),
  ]);
  const [input, setInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState(null);
  const [activeEmergencyRisk, setActiveEmergencyRisk] = useState(null);
  const [showEmergencyHelpPrompt, setShowEmergencyHelpPrompt] = useState(false);
  const [isEmergencyModalOpen, setIsEmergencyModalOpen] = useState(false);
  const messagesEndRef = useRef(null);

  const lastUserMessage =
    [...messages].reverse().find((m) => m.sender === "user")?.text || "";

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async () => {
    const trimmed = input.trim();
    if (!trimmed || isSending) {
      return;
    }

    setError(null);
    setInput("");
    setMessages((prev) => [...prev, createMessage(trimmed, "user")]);
    setIsSending(true);

    try {
      const data = await sendChatMessage(trimmed);
      setMessages((prev) => [
        ...prev,
        createMessage(data.reply, "assistant", data.risk),
      ]);

      const riskLevel = (data.risk?.risk || data.risk?.risk_level || "").toUpperCase();

      // Trigger full-width Emergency Banner for EMERGENCY level
      if (
        data.risk?.emergency ||
        riskLevel === "EMERGENCY"
      ) {
        setActiveEmergencyRisk(data.risk);
      }

      // Automatically display "🚨 Emergency Assistance Available" prompt for HIGH or EMERGENCY risk
      if (riskLevel === "HIGH" || riskLevel === "EMERGENCY" || data.risk?.emergency) {
        setShowEmergencyHelpPrompt(true);
      }
    } catch (err) {
      const message =
        err.response?.data?.error ||
        err.response?.data?.message ||
        err.message ||
        "Unable to reach the backend service.";
      setError(message);
      setMessages((prev) => [
        ...prev,
        createMessage(
          "Sorry, I could not connect to the server. Please try again.",
          "assistant",
        ),
      ]);
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="relative flex min-h-screen w-full flex-col bg-slate-950 text-slate-100">
      {/* Full-Width Red Emergency Banner */}
      <EmergencyBanner
        risk={activeEmergencyRisk}
        onContinue={() => setActiveEmergencyRisk(null)}
      />

      {/* Floating Emergency Button Component */}
      <EmergencyButton
        lastUserMessage={lastUserMessage}
        isOpen={isEmergencyModalOpen}
        onClose={() => setIsEmergencyModalOpen(false)}
        onOpen={() => setIsEmergencyModalOpen(true)}
      />

      <div className="mx-auto flex w-full max-w-3xl flex-1 flex-col px-4 py-6">
        <header className="mb-4 rounded-2xl border border-slate-800 bg-slate-900/70 p-5 shadow-lg backdrop-blur">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary-100">
            RecuvaHealth
          </p>
          <h1 className="mt-2 text-2xl font-bold text-white">AI Chat</h1>
          <p className="mt-1 text-sm text-slate-400">
            AI Chat with Real-time Risk Detection & Crisis Intervention.
          </p>
        </header>

        {/* Automatic Non-Interruptive Emergency Assistance Prompt for HIGH/EMERGENCY Risk */}
        {showEmergencyHelpPrompt && (
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-red-800/80 bg-red-950/80 p-4 text-red-100 shadow-xl backdrop-blur">
            <div className="flex items-center gap-2.5 font-bold text-white text-sm sm:text-base">
              <span className="text-xl">🚨</span>
              <span>Emergency Assistance Available</span>
            </div>
            <button
              onClick={() => setIsEmergencyModalOpen(true)}
              type="button"
              className="rounded-xl bg-red-600 px-4 py-2 text-xs font-bold text-white shadow-lg transition hover:bg-red-500 active:scale-95 sm:text-sm"
            >
              Open Emergency Help
            </button>
          </div>
        )}

        <section className="flex min-h-[60vh] flex-1 flex-col overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl backdrop-blur">
          <div className="flex-1 space-y-4 overflow-y-auto p-4 sm:p-6">
            {messages.map((message) => (
              <MessageBubble
                key={message.id}
                message={message.text}
                isUser={message.sender === "user"}
                risk={message.risk}
              />
            ))}
            <div ref={messagesEndRef} />
          </div>

          {error && (
            <div className="border-t border-red-900/40 bg-red-950/40 px-4 py-2 text-sm text-red-300">
              {error}
            </div>
          )}

          <ChatInput
            value={input}
            onChange={setInput}
            onSend={handleSend}
            disabled={isSending}
          />
        </section>
      </div>
    </div>
  );
}
