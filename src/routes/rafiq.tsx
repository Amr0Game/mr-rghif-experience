import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { Bot, Send, User } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Badge } from "@/components/ui/badge";
import { DemoNotice } from "@/components/DemoNotice";
import { RAFIQ_QUICK_PROMPTS, getScriptedRafiqReply } from "@/data/experiences";
import { useAppStore } from "@/lib/app-store";

interface ChatMessage {
  id: string;
  role: "assistant" | "user";
  text: string;
}

export const Route = createFileRoute("/rafiq")({
  head: () => ({
    meta: [
      { title: "رفيق — المساعد التجريبي | مستر رغيف" },
      { name: "description", content: "محادثة تجريبية مع رفيق مستر رغيف للإجابة عن ساعات العمل وخدمة السيارات والتثبيت." },
      { property: "og:title", content: "رفيق — المساعد التجريبي | مستر رغيف" },
      { property: "og:description", content: "محادثة تجريبية مع رفيق مستر رغيف للإجابة عن ساعات العمل وخدمة السيارات والتثبيت." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RafiqPage,
});

function RafiqPage() {
  const { lang } = useAppStore();
  const [input, setInput] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "assistant",
      text:
        lang === "ar"
          ? "يا هلا! أنا رفيق مستر رغيف (وضع محاكاة تجريبي). اختر أحد الأسئلة السريعة أدناه أو اكتب استفسارك."
          : "Welcome! I'm Rafiq, MR RGHIF's scripted demo assistant. Pick a quick prompt below or type your question.",
    },
  ]);

  const sendPrompt = (text: string) => {
    const clean = text.trim();
    if (!clean) return;
    const reply = getScriptedRafiqReply(clean, lang);
    setMessages((prev) => [
      ...prev,
      { id: `u-${Date.now()}`, role: "user", text: clean },
      { id: `a-${Date.now() + 1}`, role: "assistant", text: reply },
    ]);
    setInput("");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    sendPrompt(input);
  };

  return (
    <div className="mx-auto max-w-3xl space-y-5 px-4 py-6 sm:px-6 sm:py-8">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div>
          <Badge variant="outline" className="demo-pill gap-1.5">
            <Bot className="size-3.5" />
            {lang === "ar" ? "ردود جاهزة تجريبية (بدون ذكاء اصطناعي حي)" : "Scripted Demo (No Live AI Backend)"}
          </Badge>
          <h1 className="mt-2 text-3xl font-extrabold text-foreground">
            {lang === "ar" ? "رفيق مستر رغيف" : "Rafiq Assistant"}
          </h1>
        </div>
      </div>

      <DemoNotice
        title={lang === "ar" ? "مساعد تجريبي مبرمج مسبقاً" : "Scripted Demo Assistant"}
        body={
          lang === "ar"
            ? "تعمل هذه المحادثة بردود جاهزة محلية للعرض فقط. تفعيل الذكاء الاصطناعي المباشر يتطلب ربط واجهة برمجية (API) وخادم خلفي في مرحلة الإنتاج."
            : "This chat uses local scripted responses for demonstration. Enabling live AI requires configuring an API and backend server."
        }
      />

      <div className="flex flex-wrap gap-2">
        {RAFIQ_QUICK_PROMPTS.map((q) => (
          <Button
            key={q.id}
            type="button"
            variant="secondary"
            size="sm"
            onClick={() => sendPrompt(q.label[lang])}
            className="rounded-full text-xs"
          >
            {q.label[lang]}
          </Button>
        ))}
      </div>

      <div className="surface-card flex min-h-[360px] flex-col justify-between p-4 sm:p-5">
        <div className="max-h-[420px] space-y-3 overflow-y-auto pe-1">
          {messages.map((msg) => (
            <div
              key={msg.id}
              className={`flex items-start gap-2.5 ${msg.role === "user" ? "flex-row-reverse" : ""}`}
            >
              <div
                className={`flex size-8 shrink-0 items-center justify-center rounded-full ${
                  msg.role === "assistant"
                    ? "bg-primary text-primary-foreground"
                    : "bg-secondary text-secondary-foreground"
                }`}
              >
                {msg.role === "assistant" ? <Bot className="size-4" /> : <User className="size-4" />}
              </div>
              <div
                className={`max-w-[82%] rounded-2xl px-4 py-3 text-sm leading-relaxed ${
                  msg.role === "assistant"
                    ? "bg-secondary/70 text-foreground"
                    : "bg-primary text-primary-foreground"
                }`}
              >
                {msg.text}
              </div>
            </div>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="mt-4 flex gap-2 border-t border-border pt-3">
          <Input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={200}
            placeholder={lang === "ar" ? "اكتب سؤالك لرفيق..." : "Ask Rafiq a question..."}
            aria-label={lang === "ar" ? "رسالتك لرفيق" : "Message to Rafiq"}
          />
          <Button type="submit" size="icon" aria-label={lang === "ar" ? "إرسال" : "Send"}>
            <Send className="size-4" />
          </Button>
        </form>
      </div>
    </div>
  );
}