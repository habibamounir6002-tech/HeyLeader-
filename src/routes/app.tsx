import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { AlertTriangle, Paperclip, Send, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/lib/i18n";

type ChatMessage = {
  id: number;
  role: "student" | "ai" | "rep";
  text: string;
};

type DemoThread = {
  id: string;
  title: string;
  details: string;
  urgent: boolean;
  status: "ai_answered" | "needs_rep" | "answered";
  messages: ChatMessage[];
};

const DEMO_THREADS_KEY = "sanad_demo_threads";

function readDemoThreads(): DemoThread[] {
  try {
    const value = JSON.parse(localStorage.getItem(DEMO_THREADS_KEY) ?? "[]") as DemoThread[];
    return Array.isArray(value) ? value : [];
  } catch {
    return [];
  }
}

function writeDemoThreads(threads: DemoThread[]): void {
  localStorage.setItem(DEMO_THREADS_KEY, JSON.stringify(threads));
  window.dispatchEvent(new StorageEvent("storage", { key: DEMO_THREADS_KEY }));
}

function isKnownDemoQuestion(text: string): boolean {
  return /تظلم|درجات|درجة|control|grade|appeal|نتيجة|قواعد البيانات|database|مجموعة|group|schedule|جدول/.test(text.toLowerCase());
}

function getDemoAiReply(text: string, urgent: boolean): string {
  const normalized = text.toLowerCase();
  if (urgent || /طوارئ|إغماء|تعبان|دمي|emergency|fainted|unwell/.test(normalized)) {
    return "تم تصعيد الحالة للعناية الفورية ومندوب الدفعة. لو الموضوع صحي أو خطر مباشر، توجه للوحدة الطبية الآن ولا تنتظر الرد.";
  }
  if (/تظلم|درجات|درجة|control|grade|appeal/.test(normalized)) {
    return "هذا الإجراء موثّق: اذهب للكنترول، الدور الثاني، مكتب 204، املأ طلب التظلم واحتفظ بإثبات الاستلام.";
  }
  if (/نتيجة|قواعد البيانات|grades|database/.test(normalized)) {
    return "شغالين على حل مشكلة ظهور النتيجة وهنبلغك عند تحديث الحالة. اتأكد من الصفحة خلال ساعات العمل الرسمية.";
  }
  if (/مجموعة|group|schedule|جدول/.test(normalized)) {
    return "تغيير المجموعة يحتاج مراجعة مندوب الدفعة. وصلت مشكلتك للصندوق وهتظهر له للمتابعة.";
  }
  return "وصلت مشكلتك وأنا محتاج تفاصيل أطول لأقدر أحدد القرار الصح. اذكر اسم المادة أو الجهة التي تتعامل معها وما الخطوة التي ظهرت لك.";
}

function StudentApp() {
  const { pick } = useLocale();
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [draft, setDraft] = useState("");
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 1,
      role: "ai",
      text: "أهلاً ليلى، اكتب مشكلتك بكلامك الطبيعي وسأساعدك في تحديد المسار الصحيح.",
    },
  ]);
  const [threads, setThreads] = useState<DemoThread[]>([]);
  const endRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (localStorage.getItem("sanad_demo_role") !== "student") {
      void navigate({ to: "/auth", replace: true });
      return;
    }
    setReady(true);
    const initialThreads = readDemoThreads();
    setThreads(initialThreads);
    setMessages((current) => {
      const repMessages = initialThreads.flatMap((thread) => thread.messages).filter((message) => message.role === "rep");
      const missing = repMessages.filter((message) => !current.some((currentMessage) => currentMessage.id === message.id));
      return missing.length ? [...current, ...missing] : current;
    });
    const refresh = () => {
      const nextThreads = readDemoThreads();
      setThreads(nextThreads);
      setMessages((current) => {
        const repMessages = nextThreads.flatMap((thread) => thread.messages).filter((message) => message.role === "rep");
        const missing = repMessages.filter((message) => !current.some((currentMessage) => currentMessage.id === message.id));
        return missing.length ? [...current, ...missing] : current;
      });
    };
    window.addEventListener("storage", refresh);
    return () => window.removeEventListener("storage", refresh);
  }, [navigate]);
  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages]);
  if (!ready) return null;
  const account = {
    id: "demo-student",
    fullName: pick("ليلى حسن", "Layla Hassan"),
    cohortId: "demo-cohort",
    cohortName: pick("دفعة تجريبية", "Demo cohort"),
    role: "student" as const,
    isDemo: true,
    preferredLanguage: "ar" as const,
  };
  const tickets = [
    { id: "1", title: pick("نتيجة قواعد البيانات لسه مظهرتش", "Database grades have not appeared yet"), details: pick("النتيجة غير موجودة في صفحتي حتى الآن.", "The grade is not available in my page yet."), status: "in_progress" as const },
    { id: "2", title: pick("أين أقدم تظلم درجات؟", "Where do I appeal a grade?"), details: pick("أريد مراجعة درجة مادة قواعد البيانات.", "I want to appeal my database course grade."), status: "triaged" as const },
  ];

  function sendMessage() {
    const text = draft.trim();
    if (!text) return;
    const now = Date.now();
    const studentMessage: ChatMessage = { id: Date.now(), role: "student", text };
    const known = isKnownDemoQuestion(text);
    const reply: ChatMessage = {
      id: now + 1,
      role: "ai",
      text: known
        ? getDemoAiReply(text, urgent)
        : "حاضر، هوصل طلبك لمناديب الدفعة. استناني شوية وهيردوا عليك هنا.",
    };
    setMessages((current) => [...current, studentMessage, reply]);
    const thread: DemoThread = {
      id: `demo-${now}`,
      title: text.length > 60 ? `${text.slice(0, 57)}…` : text,
      details: text,
      urgent,
      status: known ? "ai_answered" : "needs_rep",
      messages: [studentMessage, reply],
    };
    const nextThreads = [thread, ...threads];
    setThreads(nextThreads);
    writeDemoThreads(nextThreads);
    setDraft("");
    setUrgent(false);
  }

  return (
    <DashboardShell account={account}>
      <div className="grid min-h-[calc(100vh-8.5rem)] gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden rounded-3xl border bg-card p-4 xl:block">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{pick("مشاكلي", "My tickets")}</p>
            <span className="rounded-full bg-secondary px-2 py-1 text-xs">{tickets.length}</span>
          </div>
          <div className="mt-4 space-y-2">
            {threads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => setMessages((current) => [
                  current[0]!,
                  ...thread.messages.filter((message) => message.role !== "ai" || message.text !== current[0]?.text),
                ])}
                className="w-full rounded-2xl border p-3 text-start hover:bg-secondary"
              >
                <p className="line-clamp-2 text-sm font-medium">{thread.title}</p>
                <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">
                  {thread.status === "answered" ? pick("رد المندوب", "Representative replied") : thread.status === "needs_rep" ? pick("بانتظار المندوب", "Waiting for representative") : pick("إجابة فورية", "Instant answer")}
                </p>
              </button>
            ))}
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => setDraft(ticket.details)}
                className="w-full rounded-2xl border p-3 text-start hover:bg-secondary"
              >
                <p className="line-clamp-2 text-sm font-medium">{ticket.title}</p>
                <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">{ticket.details}</p>
              </button>
            ))}
          </div>
        </aside>
        <section className="flex min-h-[620px] flex-col overflow-hidden rounded-3xl border bg-card">
          <header className="flex items-center gap-3 border-b px-5 py-4">
            <span className="grid size-10 place-items-center rounded-full bg-lime text-lime-foreground"><Sparkles className="size-5" /></span>
            <div>
              <h1 className="font-semibold">{pick("مساعد HeyLeader الذكي", "HeyLeader AI assistant")}</h1>
              <p className="text-xs text-success">{pick("متاح للمساعدة", "Available")}</p>
            </div>
          </header>
          <div className="flex-1 space-y-4 overflow-y-auto px-4 py-6 sm:px-6" aria-live="polite">
            {messages.map((message, index) => (
              <div key={`${message.role}-${message.id}-${index}`} className={message.role === "student" ? "ms-auto max-w-[85%]" : "me-auto max-w-[90%]"}>
                {message.role === "ai" && <p className="mb-2 text-xs font-semibold text-muted-foreground">{pick("HeyLeader", "HeyLeader")}</p>}
                {message.role === "rep" && <p className="mb-2 text-xs font-semibold text-muted-foreground">{pick("مندوب الدفعة", "Cohort representative")}</p>}
                <div className={message.role === "student"
                  ? "rounded-3xl rounded-ee-sm bg-primary px-4 py-3 text-sm leading-7 text-primary-foreground"
                  : message.role === "rep"
                    ? "rounded-3xl rounded-es-sm bg-lime px-4 py-3 text-sm leading-7 text-lime-foreground"
                    : "rounded-3xl rounded-es-sm bg-secondary px-4 py-3 text-sm leading-7"}
                >
                  {message.text}
                </div>
              </div>
            ))}
            <div ref={endRef} />
          </div>
          <div className="border-t p-3 sm:p-4">
            {urgent && (
              <div className="mb-3 flex items-center gap-2 rounded-xl bg-danger/10 px-3 py-2 text-xs text-danger">
                <AlertTriangle className="size-4" />
                {pick("تم وضع الحالة كحالة عاجلة", "Marked as urgent")}
              </div>
            )}
            <div className="rounded-2xl border bg-background p-2 focus-within:border-ring">
              <Textarea
                value={draft}
                onChange={(event) => setDraft(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter" && !event.shiftKey) {
                    event.preventDefault();
                    sendMessage();
                  }
                }}
                placeholder={pick("اسأل أو اكتب مشكلتك…", "Ask or describe your problem…")}
                className="min-h-20 resize-none border-0 shadow-none focus-visible:ring-0"
                maxLength={4000}
                aria-label={pick("رسالة للمساعد الذكي", "Message for the AI assistant")}
              />
              <div className="flex items-center gap-2 px-1 pb-1">
                <Button type="button" variant="ghost" size="icon" aria-label={pick("إرفاق ملف", "Attach file")}><Paperclip /></Button>
                <Button
                  type="button"
                  variant={urgent ? "destructive" : "ghost"}
                  size="sm"
                  className="rounded-full"
                  onClick={() => setUrgent((current) => !current)}
                  aria-pressed={urgent}
                >
                  <AlertTriangle className="size-4" />
                  {pick("عاجل", "Urgent")}
                </Button>
                <Button type="button" size="icon" className="ms-auto rounded-full" onClick={sendMessage} disabled={!draft.trim()} aria-label={pick("إرسال", "Send")}>
                  <Send className="size-4 rtl-flip" />
                </Button>
              </div>
            </div>
          </div>
        </section>
        </div>
    </DashboardShell>
  );
}

export const Route = createFileRoute("/app")({
  ssr: false,
  component: StudentApp,
});
