import { useEffect, useRef, useState } from "react";
import { useNavigate } from "@tanstack/react-router";
import { createFileRoute } from "@tanstack/react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { useServerFn } from "@tanstack/react-start";
import { AlertTriangle, Paperclip, Send, Sparkles } from "lucide-react";
import { DashboardShell } from "@/components/dashboard-shell";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { useLocale } from "@/lib/i18n";
import { demoThreadsQuery } from "@/lib/queries";
import { createDemoThread } from "@/lib/demo-chat.functions";
import type { DemoChatMessage, DemoChatThread } from "@/lib/demo-chat";

const GREETING = "أهلاً ليلى، اكتب مشكلتك بكلامك الطبيعي وسأساعدك في تحديد المسار الصحيح.";

function StudentApp() {
  const { pick } = useLocale();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [ready, setReady] = useState(false);
  const [urgent, setUrgent] = useState(false);
  const [draft, setDraft] = useState("");
  const [activeId, setActiveId] = useState<string | null>(null);
  const [composing, setComposing] = useState(false);
  const [sendError, setSendError] = useState<string | null>(null);
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (localStorage.getItem("sanad_demo_role") !== "student") {
      void navigate({ to: "/auth", replace: true });
      return;
    }
    setReady(true);
  }, [navigate]);

  const threadsQuery = useQuery({ ...demoThreadsQuery(), enabled: ready });
  const threads = threadsQuery.data ?? [];
  const activeThread = composing ? null : threads.find((thread) => thread.id === activeId) ?? threads[0] ?? null;
  const messages: Array<DemoChatMessage & { key: string }> = [
    { key: "greeting", id: "greeting", role: "ai" as const, text: GREETING, createdAt: "" },
    ...(activeThread?.messages ?? []).map((message) => ({ ...message, key: message.id })),
  ];

  useEffect(() => {
    endRef.current?.scrollIntoView({ block: "nearest" });
  }, [activeThread?.id, activeThread?.messages.length, composing]);

  const createThreadFn = useServerFn(createDemoThread);
  const createThread = useMutation({
    mutationFn: createThreadFn,
    onSuccess: (thread) => {
      queryClient.setQueryData<DemoChatThread[]>(["demo-threads"], (current) => [
        thread,
        ...(current ?? []).filter((item) => item.id !== thread.id),
      ]);
      void queryClient.invalidateQueries({ queryKey: ["demo-threads"] });
      setComposing(false);
      setActiveId(thread.id);
      setDraft("");
      setUrgent(false);
      setSendError(null);
    },
    onError: (error) => {
      setSendError(error instanceof Error ? error.message : pick("تعذر إرسال الرسالة. حاول مرة أخرى.", "Could not send the message. Please try again."));
    },
  });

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
    if (!text || createThread.isPending) return;
    setSendError(null);
    createThread.mutate({ data: { text, urgent } });
  }

  return (
    <DashboardShell account={account}>
      <div className="grid min-h-[calc(100vh-8.5rem)] gap-4 xl:grid-cols-[250px_minmax(0,1fr)]">
        <aside className="hidden rounded-3xl border bg-card p-4 xl:block">
          <div className="flex items-center justify-between">
            <p className="font-semibold">{pick("مشاكلي", "My tickets")}</p>
            <span className="rounded-full bg-secondary px-2 py-1 text-xs">{threads.length + tickets.length}</span>
          </div>
          <div className="mt-4 space-y-2">
            <button
              type="button"
              onClick={() => {
                setComposing(true);
                setActiveId(null);
              }}
              className={`w-full rounded-2xl border p-3 text-start text-sm font-medium hover:bg-secondary ${composing ? "border-primary bg-secondary" : ""}`}
            >
              {pick("+ مشكلة جديدة", "+ New problem")}
            </button>
            {threads.map((thread) => (
              <button
                key={thread.id}
                type="button"
                onClick={() => {
                  setComposing(false);
                  setActiveId(thread.id);
                }}
                className={`w-full rounded-2xl border p-3 text-start hover:bg-secondary ${!composing && activeThread?.id === thread.id ? "border-primary bg-secondary" : ""}`}
              >
                <p className="line-clamp-2 text-sm font-medium">{thread.title}</p>
                <p className="mt-2 line-clamp-1 text-xs text-muted-foreground">
                  {thread.status === "answered" ? pick("رد المندوب", "Representative replied") : thread.status === "needs_rep" ? pick("بانتظار المندوب", "Waiting for representative") : pick("إجابة فورية", "Instant answer")}
                </p>
              </button>
            ))}
            {threadsQuery.isLoading && <p className="px-1 py-2 text-xs text-muted-foreground">{pick("جارٍ التحميل…", "Loading…")}</p>}
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => {
                  setComposing(true);
                  setActiveId(null);
                  setDraft(ticket.details);
                }}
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
            {messages.map((message) => (
              <div key={message.key} className={message.role === "student" ? "ms-auto max-w-[85%]" : "me-auto max-w-[90%]"}>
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
            {createThread.isPending && (
              <div className="me-auto max-w-[90%]">
                <p className="mb-2 text-xs font-semibold text-muted-foreground">{pick("HeyLeader", "HeyLeader")}</p>
                <div className="rounded-3xl rounded-es-sm bg-secondary px-4 py-3 text-sm text-muted-foreground">{pick("جارٍ الإرسال…", "Sending…")}</div>
              </div>
            )}
            <div ref={endRef} />
          </div>
          <div className="border-t p-3 sm:p-4">
            {sendError && <p className="mb-3 text-xs text-danger">{sendError}</p>}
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
                <Button type="button" size="icon" className="ms-auto rounded-full" onClick={sendMessage} disabled={!draft.trim() || createThread.isPending} aria-label={pick("إرسال", "Send")}>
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
