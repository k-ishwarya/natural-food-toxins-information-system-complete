import React, { useEffect, useRef, useState } from "react";
import { Bot, Send, UserRound } from "lucide-react";
import api, { apiErrorMessage } from "../services/api";

export default function Chatbot() {
  const [messages, setMessages] = useState([
    { role: "ai", text: "Hi! I'm Food Safety AI. Ask me about foods, toxins, symptoms, prevention or safe handling." },
  ]);
  const [q, setQ] = useState("");
  const [sending, setSending] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    scrollRef.current?.scrollTo({ top: scrollRef.current.scrollHeight, behavior: "smooth" });
  }, [messages]);

  const send = async () => {
    const text = q.trim();
    if (!text || sending) return;
    setQ("");
    setMessages((m) => [...m, { role: "user", text }]);
    setSending(true);
    try {
      const res = await api.post("/chat", { message: text });
      setMessages((m) => [...m, { role: "ai", text: res.data.answer }]);
    } catch (err) {
      setMessages((m) => [...m, { role: "ai", text: apiErrorMessage(err, "I couldn't reach the assistant just now.") }]);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="mx-auto max-w-4xl px-5 py-12">
      <div className="mb-7">
        <p className="text-sm font-semibold text-leaf-700">AI assistant</p>
        <h1 className="mt-1 text-4xl font-bold">Food Safety AI</h1>
        <p className="mt-3 text-slate-600">Educational Q&A powered by the project's approved knowledge layer.</p>
      </div>
      <div className="card overflow-hidden">
        <div ref={scrollRef} className="h-[500px] space-y-5 overflow-y-auto bg-slate-50 p-5">
          {messages.map((m, i) => (
            <div key={i} className={`flex gap-3 ${m.role === "user" ? "justify-end" : ""}`}>
              <div className={`flex max-w-[85%] gap-3 rounded-2xl p-4 ${m.role === "user" ? "bg-slate-900 text-white" : "bg-white border"}`}>
                {m.role === "ai" ? <Bot className="mt-0.5 shrink-0 text-leaf-600" /> : <UserRound className="mt-0.5 shrink-0" />}
                <p className="text-sm leading-6 whitespace-pre-wrap">{m.text}</p>
              </div>
            </div>
          ))}
          {sending && (
            <div className="flex gap-3">
              <div className="flex max-w-[85%] gap-3 rounded-2xl border bg-white p-4">
                <Bot className="mt-0.5 shrink-0 text-leaf-600" />
                <p className="text-sm leading-6 text-slate-400">Thinking...</p>
              </div>
            </div>
          )}
        </div>
        <div className="border-t bg-white p-4">
          <div className="flex gap-2">
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && send()}
              className="w-full rounded-xl border px-4 py-3 outline-none focus:ring-2 focus:ring-leaf-100"
              placeholder="Ask about a food or toxin..."
            />
            <button onClick={send} disabled={sending} className="rounded-xl bg-leaf-600 px-4 text-white disabled:opacity-60">
              <Send size={18} />
            </button>
          </div>
          <p className="mt-2 text-xs text-slate-400">Educational only — not a medical diagnosis.</p>
        </div>
      </div>
    </div>
  );
}
