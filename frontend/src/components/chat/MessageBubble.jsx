import RiskCard from "../risk/RiskCard";

export default function MessageBubble({ message, isUser, risk }) {
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div className={`max-w-[85%] ${isUser ? "" : "w-full sm:max-w-[80%]"}`}>
        {!isUser && risk && <RiskCard risk={risk} />}
        <div
          className={`rounded-2xl px-4 py-3 text-sm leading-relaxed shadow-sm ${
            isUser
              ? "rounded-br-md bg-primary-600 text-white"
              : "rounded-bl-md border border-slate-700 bg-slate-800 text-slate-100"
          }`}
        >
          <p className="whitespace-pre-wrap break-words">{message}</p>
        </div>
      </div>
    </div>
  );
}
